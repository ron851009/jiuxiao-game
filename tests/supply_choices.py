"""python tests/supply_choices.py [上一版的 index.html]。手機走遊歷原入口，使用瀏覽器隔離的合成存檔。"""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'https://jiuxiao-test.pages.dev/'


def bundle(path):
    return path.read_text().replace('var COVER_ON=true', 'var COVER_ON=false').replace(
        'function startBattle(j,fe){', 'window.access=x=>eval(x);function startBattle(j,fe){', 1)


latest = bundle(root / 'index.html')
previous = bundle(Path(sys.argv[1])) if len(sys.argv) > 1 else latest
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    html = latest
    p = browser.new_page(service_workers='block', viewport=dict(width=390, height=844),
                         is_mobile=True, has_touch=True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(25000)
    p.add_init_script("localStorage.setItem('jx_home','old')")
    p.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8')
            if r.request.resource_type == 'document' else r.abort())

    def js(code):
        return p.evaluate("s=>access('(()=>{'+s+'})()')", code)

    def tap(selector):
        p.locator(selector).first.tap()

    def card():
        return p.locator('#card').inner_text()

    p.goto(url)
    tap('[data-m=introok]')
    p.fill('#nmIn', '聽舟')
    tap('[data-m=begin]')
    p.wait_for_timeout(550)
    js('closeModal();save();localStorage.setItem("beforeTrip",JSON.stringify(S))')
    # 合成填滿同地其他單次，保留原生抽選、進場、選擇與存讀檔。固定亂數避開舊的隨機機緣。
    setup = """
        closeModal();S=JSON.parse(localStorage.getItem('beforeTrip'));
        const [a,id,race]=%s;
        Object.assign(S,{realm:3,stage:3,race,rc:3,m:351,day:0,age:360,stones:9000,xw:5,xj:55,
          flags:{explored:1},fate:{id:'free'},bag:{},evDone:{},tn:{},pets:[],inj:0,
          evT:{[a]:{step:15,turn:3,byEnd:1,n:0,i:{},c:{},w:-99}}});
        S.storyCompleted={};
        for(const [k,row] of Object.entries(TNP))if(row.a===a)S.storyCompleted[k]=S.m-1;
        const keep=new Set([id,...(EV_TWIN[id]||[])]);
        for(const e of EVENTS)if(e.a===a&&!e.tnId&&!keep.has(e.id)&&(evCls(e)==='o'||e.family||tripKeepsakeOnly.has(e.id)))S.evDone[e.id]=1;
        Math.random=()=>.99999;render();save();
    """
    for area, key, race, pos, expected in [
        ('east', 'tv_east_mo3', 'mo', 2, {}),
        ('east', 'tv_east_yao3', 'yao', 0, {}),
        ('east', 'tv_east_yao3', 'yao', 1, {}),
        ('home', 'tv_home_34', 'ren', 2, {}),
        ('home', 'tv_home_yao10', 'yao', 2, {}),
        ('north', '一隊押送糧草的士兵陷', 'ren', 1, {}),
        ('east', 'tv_east_mo4', 'mo', 0, {'mojing': 1}),
        ('east', 'tv_east_mo3', 'mo', 0, {'fz2': 1}),
        ('home', 'tv_home_34', 'ren', 1, {'ginseng': 1}),
        ('north', '一隊押送糧草的士兵陷', 'ren', 0, {'copper': 1}),
    ]:
        if key == 'tv_east_mo3' and pos == 2:
            html = previous
            p.reload()
        js(setup % json.dumps([area, key, race]))
        tap('[data-a=tour]')
        tap('[data-m=place][data-id=' + area + ']')
        tap('[data-m=tourgo]')
        actual = js("return [curEv?.id,readSlotData(curSlot)?.pendingTour?.event]")
        assert actual == [key, key], (key, actual, card(), errors)
        if html is previous:
            html = latest
            p.reload()
        assert js('return curEv?.id') == key, (key, card())
        js('Math.random=()=>.99999;window.atChoice=S.xj;window.atIns=S.ins||0')
        if key == 'tv_east_yao3':
            # 持續擲低值，確保原定心境不會被通用機緣替換成物品。
            js('Math.random=()=>.001')
        tap('[data-m=ch][data-i="%d"]' % pos)
        snapshot = 'return [S.bag,!!S.evDone[%s],S.evT.%s.turn,S.xj,S.ins||0]' % (json.dumps(key), area)
        state = js(snapshot)
        assert state[:3] == [expected, True, 4], (key, pos, card(), state, errors)
        if key == 'tv_east_mo3' and pos == 2:
            assert state[3] == js('return atChoice-3'), (state, card())
        if key == 'tv_east_yao3':
            assert ('桂花糕' if pos == 0 else '你娘留下的畫像') in card(), card()
            assert state[3:] == js('return [atChoice+3,atIns+3]' if pos else 'return [atChoice+4,atIns]'), state
        supply = js('return tripSupply[%s][0]' % json.dumps(area))
        assert (supply in card()) == (bool(expected) and 'mojing' not in expected), card()
        for item in expected:
            assert js('return ITEMS.%s.n' % item) in card(), card()
        js('curArea=TOURS.find(a=>a.id==="%s");curEv=EVENTS.find(e=>e.id===%s);choose(0);save()'
           % (area, json.dumps(key)))
        p.reload()
        assert js(snapshot) == state, (key, state, js(snapshot))
        print('PASS 四處走走、讀檔、重按與輪次', key, pos, state)

    # 同境四段走歷練入口，實際抽選、判定、存檔、舊進度接回與末段重按。
    # 只讓時間與傷勢跨過三個月，不手動寫入選擇旗標或結局。
    for old, fail, path, final, flag, bag in [
        (False, True, 0, 4, 'fa', {}),
        (False, False, 0, 0, 'a', {'core3': 1}),
        (False, False, 1, 3, 'w', {}),
        (True, True, 0, 4, 'fa', {}),
    ]:
        if old:
            html = previous
            p.reload()
        js(setup % json.dumps(['beast', 'v2_storm', 'ren']) + """
            delete S.storyCompleted.v2_storm;
            S.realm=4;S.evT.beast.turn=0;S.evT.beast.step=19;
            render();save();
        """)
        for n, pos in enumerate((0, 0, path, final), 1):
            if n == 4 and old:
                html = latest
                p.reload()
            js('closeModal();S.m+=3;S.inj=0;Math.random=()=>.99999;render();save()')
            tap('[data-a=explore]')
            tap('[data-m=place][data-id=beast]')
            tap('[data-m=area]')
            key = 'tn_v2_storm_' + str(n)
            assert js('return curEv?.id') == key, (key, js('return curEv?.id'), card(), errors)
            if n == 3 and not old:
                assert ('從半山接應' if fail else '守完整段撤離路') in card(), card()
                assert ('守完整段撤離路' in card()) != fail, card()
            if n == 2 and not fail:
                js('Math.random=()=>{Math.random=()=>.99999;return .001}')
            tap('[data-m=ch][data-i="%d"]' % pos)
            assert js('return S.tn.v2_storm.s') == n, (key, card())
            if n == 2:
                assert js('return [S.tn.v2_storm.f,S.inj]') == (['f', 3] if fail else ['', 0]), card()
            if n == 3 and fail:
                assert '嶺口' in card() and '⟦' not in card(), card()
        if fail:
            assert '上半程' in card() and '沒能把牠送到底' not in card(), card()
        assert ('三階妖丹' in card()) == bool(bag), card()
        snap = 'return [S.tn.v2_storm.f,S.tn.v2_storm.x,S.bag,S.evT.beast.turn,S.xw,S.xj]'
        state = js(snap)
        assert state[:4] == [flag, 1, bag, 1], (state, card(), errors)
        js("curArea=AREAS.find(a=>a.id==='beast');curEv=svSeg('v2_storm',4);choose(%d);save()" % final)
        p.reload()
        assert js(snap) == state, (state, js(snap))
        print('PASS 萬妖嶺四段、舊檔接回' if old else 'PASS 萬妖嶺四段', state)

    # 核對每個固定 ID、每個原始選項位置。正例也涵蓋動作含「離開」或「繞開」的救人路線。
    print(js("""
        const areas=AREAS.concat(TOURS), registry=new Map(EVENTS.map(e=>[e.id,e]));
        let choices=0, eligible=0, checked=0;
        for(const e of EVENTS){
          const a=areas.find(a=>a.id===e.a), b=tripInventory(a,e);
          if(!b||e.tnId&&e.tnSeg!==TNP[e.tnId].segs)continue;
          const slots=tripSupplyChoices.get(e.id);
          if(!slots||slots.some((j,k)=>!e.ch[j]||j<=slots[k-1]))throw Error('補給清冊錯位 '+e.id);
          checked++;choices+=e.ch.length;eligible+=slots.length;
          for(const [j,c] of e.ch.entries()){
            if(tripChoiceCompleted(b,e,c,j,false,'戰敗')||tripChoiceCompleted(b,e,c,j,true,'  ')||
                tripChoiceCompleted(b,e,{pause:1},j,true,'未結案'))throw Error('未完成也領取 '+e.id);
            tvLastOk=false;
            if(e.tv&&tripChoiceCompleted(b,e,c,j,null,'未能完成'))throw Error('判定失敗 '+e.id);
          }
        }
        tvLastOk=true;
        if(checked!==tripSupplyChoices.size||checked!==1332||choices!==3504)throw Error([checked,choices]);
        for(const id of tripSupplyChoices.keys())if(!registry.has(id))throw Error('未知 ID '+id);
        for(const [id,j] of [['tn_nt_home_s23_3',1],['tn_nt_mist_b02_3',2],['tn_jx_s127_2',0]]){
          const e=registry.get(id),a=areas.find(a=>a.id===e.a);
          if(!tripChoiceCompleted(tripInventory(a,e),e,e.ch[j],j,true,'救援成功'))throw Error(id);
        }
        if(tripChoiceCompleted({},{id:'new'}, {},0,true,'新事件'))throw Error('未核定');
        return ['PASS 清冊、失敗、暫停、空結果與未登記選項',checked,choices,eligible];
    """))
    print(js("""
        const areas=AREAS.concat(TOURS), registry=new Map(EVENTS.map(e=>[e.id,e]));
        const virgin=localStorage.getItem('beforeTrip');
        let count=0;
        function play(id,j,want,rand=.99999,won=null,rename=false){
          closeModal();S=JSON.parse(virgin);
          Object.assign(S,{race:'yao',realm:5,stage:2,m:351,day:0,age:360,xw:1,xj:55,inj:0,
            stones:5000,bag:{},tn:{},evT:{},evDone:{},flags:{explored:1},fate:{id:'free'}});
          const e=registry.get(id),a=areas.find(a=>a.id===e.a);
          if(!e.ch[j])throw Error('缺選項 '+id);
          const copy=rename?{...e,ch:e.ch.map(c=>({...c,t:'重新潤飾後的選項'}))}:e;
          Math.random=()=>.99999;
          evTripMark(a,copy);showEvent(a,copy);
          if(id==='hv母親還住在村尾那'&&!$('card').innerText.includes('一雙布鞋'))throw Error('未提鞋');
          forcedFight=won;
          Math.random=()=>{Math.random=()=>.99999;return rand};
          choose(j,true);forcedFight=null;
          const text=$('card').innerText;
          if(id==='hv母親還住在村尾那'&&j===0&&!text.includes('鞋尖'))throw Error('未提針腳');
          if(text.includes(tripSupply[a.id][0])!==want||Object.values(S.bag).reduce((n,v)=>n+v,0)!==+want)
            throw Error([id,j,JSON.stringify(S.bag),text]);
          count++;
        }
        for(const [key,j] of [
          ['古松下擺著一局殘棋，',1],['一名年輕散修攔住你，',1],['jx_1o3ah58',2],['tv_valley_3',2],
          ['山腰的獵戶小屋還亮著',1],['三名散修在分一株百年',2],['tv_mist_1',2],
          ['tv_ruin_1',1],['遺跡深處有一座劍塚，',1],
          ['tv_beast_1',2],['天劫雷雲在萬妖嶺上空',2],
          ['tv_east_6',1],['tv_east_mo1',0],['tv_east_mo12',0],['tv_east_yao13',0],['tv_east_49',2],
          ['tv_north_20',1],['tv_north_66',1],['tv_north_4',2],['tv_north_2',2],['tv_home_34',2],
        ])play(key,j,false);
        for(const id of ['hv母親還住在村尾那','tv_home_yao10','tv_home_yao15',
                         'tv_home_106','tv_home_109','tv_home_mo13','tv_home_101'])
          registry.get(id).ch.forEach((_,j)=>play(id,j,false));
        for(const [id,j] of [['tv_home_60',1],['tv_valley_8',2],['一處山洞裡劍氣森然，',0],['墓道牆上的壁畫褪了色',0],
                              ['山谷裡有一口溫泉，泉',0],['tv_east_mo3',0],['tv_home_34',1],
                              ['一隊押送糧草的士兵陷',0]])play(id,j,true);
        for(const id of ['tv_east_yao3','tv_home_yao12','tn_v2_seed_1','tn_v2_seed_2','tn_v2_seed_3','tn_v2_seed_4'])
          if(!registry.get(id).fixedReward)throw Error('不應額外抽機緣 '+id);
        play('tv_east_yao3',1,false);
        play('tv_east_yao3',1,false,.001,null,true);
        play('tv_home_yao12',1,false,.001);
        play('tv_north_yao13',2,false,.99999,true);
        play('tv_north_yao13',0,true,.001);
        play('tv_home_yao6',0,false);
        play('tv_home_yao6',1,true);
        play('tv_east_mo3',2,false,.99999,null,true);
        play('tv_east_mo13',1,false);
        play('tv_east_mo13',1,true,.001);
        play('tv_east_mo3',0,true,.99999,null,true);
        play('tv_ruin_2',0,false);
        play('tv_ruin_2',0,true,.001);
        play('一面石壁刻滿模糊的劍',0,false);
        play('古松下擺著一局殘棋，',0,false);
        play('古松下擺著一局殘棋，',0,true,.001);
        play('石壁上嵌著幾張殘符，',0,false);
        play('tv_north_yao3',1,false,.99999,false);
        play('tv_home_yao2',0,false,.001);
        // 從頭走到結局，兩界家書和梳頭回憶都保留原本的心境與修為。
        for(const [id,realm] of [['jx_vp405',4],['jx_ep616',6]])for(const pos of [0,1]){
          closeModal();S=JSON.parse(virgin);
          Object.assign(S,{realm,stage:0,xw:0,xj:55,m:351,day:0,age:360,bag:{},tn:{},
            evT:{},evDone:{},storyCompleted:{},flags:{explored:1},fate:{id:'free'}});
          Math.random=()=>.99999;
          for(let i=1;i<=3;i++){
            closeModal();S.m+=3;
            const e=registry.get('tn_'+id+'_'+i),a=areas.find(a=>a.id===e.a);
            evTripMark(a,e);showEvent(a,e);choose(pos,true);
            if(S.tn[id]?.s!==i||Object.keys(S.bag).length||$('card').innerText.includes(tripSupply[a.id][0]))
              throw Error([e.id,pos,JSON.stringify(S.tn[id]),$('card').innerText]);
          }
          if(!S.tn[id].x||S.xj!==55+(pos?2:3)||!!S.xw!==!!pos)throw Error([id,pos,S.xj,S.xw]);
          count++;
        }
        return ['PASS 七地選擇、布鞋、原標記、同文不同結果及失敗',count];
    """))
    assert not errors, errors
    browser.close()
