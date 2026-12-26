"""Isolated touch tests on the test branch origin. No network or player saves."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
url='https://jiuxiao-test.pages.dev/'
html=Path('index.html').read_text().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.inspectGame=s=>eval(s);function startBattle(j,fe){',1)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport=dict(width=375,height=812),is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(3500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)) or print(e))
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html;charset=utf-8') if r.request.url==url else r.abort())
    p.add_init_script("try{localStorage.setItem('jx_home','old')}catch{}")
    p.goto(url)
    def tap(q): p.locator(q).first.tap()
    def ev(s): return p.evaluate("s=>window.inspectGame(s)",s)
    # 回音案例已走過青石優先親情線。新角色的優先順序另由 night_villages 驗證。
    def past_family():
        ev("if(curArea?.id==='home'){(S.evDone??={}).jx_j00px2=1;for(const id of ['hn_tiedan','hn_xinger'])(S.tn??={})[id]={s:5,x:1}}")
    tap('[data-m=introok]')
    p.fill('#nmIn','初行')
    for k in ['begin']: tap('[data-m='+k+']')
    p.wait_for_timeout(500)
    # 境界守關與強化材料的指引卡各提示一次，另在 places.py、enhance.py 測；這裡先標成看過
    ev("S.flags.xtPk={zhuji:1,jindan:1,yuanying:1,huashen:1,lianxu:1};S.flags.xtMatSeen=1;closeModal();render()")
    def panel(k,t):
        snap="JSON.stringify([S.m,S.day,S.bag,S.stones,S.inj,S.xw])"
        before=ev(snap)
        tap('#xtAdvice [data-xtgo='+k+']')
        assert t in p.inner_text('#card'),p.inner_text('#card')[:120]
        assert ev(snap)==before
    # 3B: advance existing objectives via the same controls used by players.
    ev("window.pre3b=JSON.stringify(S);window.rng3b=Math.random;S.realm=2;S.flags.explored=1;S.stones=0;S.bag={};render()")
    panel('field','外出歷練')
    ev("closeModal();learnGf('liuyun');S.gf='liuyun';S.stones=500;render()")
    panel('gearShop','清河坊市')
    assert p.locator('[data-shop=gear][open]').count()
    ev("closeModal();S.stones=0;S.bag={iron:3,core1:1};render()")
    panel('forgeArt','煉器')
    ev("closeModal();S.arts=[mkArt('jian',1,0)];render()")
    panel('equip','法寶')
    tap('[data-m=eq]')
    assert ev("!!S.eq.wpn")
    ev('closeModal();render()')
    tap('[data-xtgo=zhujiSkip]')
    ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))))")
    assert not ev('xtZhuji()')
    tap('[data-a=quest]')
    tap('[data-m=mqtab][data-id=guide]')
    tap('[data-xt=xt4c] summary')
    tap('#card [data-xtgo=manuals]')
    assert p.locator('[data-m=canwu]').is_enabled()
    ev('Math.random=()=>.01')
    tap('[data-m=canwu]')
    assert ev("S.gfp.liuyun===2&&!xtZhuji('xt4c')")
    ev("Math.random=rng3b;closeModal();S.flags.xtZhujiSkip=0;S.gfp.liuyun=1;S.visits=[{state:'waiting'}]")
    assert not ev('xtZhuji()')
    assert ev("S.visits=[];S.flags.xt={xt4c:1};S.flags.ruinVisited=1;!xtZhuji()")
    print('PASS 3B guide')
    def answer3b(person,choice):
        ev("closeModal();render()")
        tap('[data-a=rel]')
        tap('[data-m=rd][data-id='+person+']')
        tap('[data-m=romm][data-id='+person+']')
        tap(f'[data-m=romc][data-i="{choice}"]')
    ev("delete S.flags.ruinVisited;S.m=108;render()")
    assert '今年墜星湖開啟' in p.inner_text('#xtAdvice')
    panel('field','墜星湖')
    ev("closeModal();S.m=120;render()")
    assert '今年未開' in p.inner_text('#xtAdvice')
    panel('field','古修遺跡')
    ev("closeModal();S.flags.lakeVisited=1;S.stage=R().st.length-1;S.xw=need()*.79;S.bag={};S.stones=0;render()")
    assert ev("!xtZhuji()&&!xtJindan()")
    ev("S.xw=need()*.8;render()")
    panel('field','外出歷練')
    ev("closeModal();S.stones=price('jcd');render()")
    panel('foundationShop','降塵丹')
    ev("closeModal();S.stones=0;S.alch.xp=ALV[2];Object.assign(S.bag,RECIPES.find(r=>r.id==='jcd').mat);render()")
    panel('danPill','降塵丹')
    ev("closeModal();S.bag.jcd=1;render()")
    panel('bag','降塵丹')
    ev("closeModal();S.jcd=1;S.xw=need();render()")
    panel('break','結丹')
    ev("closeModal();S.inj=12;render()")
    panel('heal','療傷')
    ev("closeModal();render()")
    tap('#xtAdvice [data-xtgo=danSkip]')
    ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));questModal('guide')")
    assert p.locator('#card [data-xtgo=heal]').count() and not ev('xtJindan()')
    print('PASS 3C guide')
    # 3D: real actions from a synthetic golden core state, including missing legacy fields.
    ev("closeModal();loadSave(JSON.parse(pre3b));S.realm=3;S.flags.xt={};S.inj=0;S.bag={iron:3,core1:1};S.stones=0;delete S.zhen;render()")
    assert ev("!S.zhen&&xtGold('xt6b').includes('靈石尚不足')")
    panel('forgeArt','煉器')
    ev("closeModal();S.arts=[mkArt('jian',2,0)];render()")
    panel('equip','裝備')
    tap('[data-m=eq]')
    ev('closeModal();render()')
    assert '無法更改' in p.inner_text('#xtAdvice')
    panel('equip','本命法寶')
    assert not ev("S.arts[0].natal")
    tap('[data-m=natal]')
    assert ev("S.arts[0].natal&&!xtGold('xt6a')")
    ev('closeModal();S.inj=10;render()')
    panel('heal','療傷')
    ev('closeModal();S.inj=0;render()')
    panel('field','百草谷')
    assert ev("EVENTS.some(e=>e.lw&&e.a==='valley'&&e.c())")
    ev("closeModal();S.lw=[{id:'canglang',r:22,c:'soul',p:0,need:6}];S.stones=300;render()")
    assert not ev("xtGold('xt6')")
    panel('arrays','聚靈陣')
    assert p.locator('[data-zhen=arr][open] [data-m=zbuild][data-id=juling]').is_enabled()
    ev("closeModal();S.zhen.arr.juling=2;render()")
    panel('plans','已學陣圖')
    assert p.locator('[data-zhen=tu][open]').count()
    ev("closeModal();learnZ('yangling');render()")
    assert '品級' in p.inner_text('#xtAdvice')
    ev('S.zhen.xp=ZLV[1];render()')
    assert '材料尚未備齊' in p.inner_text('#xtAdvice')
    ev('S.bag.herb=5;render()')
    assert '養靈陣' in p.inner_text('#xtAdvice')
    panel('arrays','養靈陣')
    assert p.locator('[data-m=zbuild][data-id=yangling]').is_enabled()
    ev("closeModal();S.visits=[{state:'waiting'}];render()")
    assert not ev("xtGold()")
    ev("S.visits=[];render()")
    tap('#xtAdvice [data-xtgo=goldSkip]')
    ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));render()")
    assert not ev("xtGold()")
    tap('[data-a=quest]')
    tap('[data-m=mqtab][data-id=guide]')
    tap('[data-xt=xt6b] summary')
    tap('#card [data-xtgo=arrays]')
    assert p.locator('[data-zhen=arr][open]').count()
    assert ev("S.zhen.arr.yangling=1;!xtGold('xt6b')")
    assert ev("delete S.flags.xtGoldSkip;S.zhen.arr={};S.flags.xt.xt6b=1;!xtGold()")
    ev("closeModal();loadSave(JSON.parse(pre3b));render()")
    print('PASS 3D guide')
    # 3E: guide uses actual game panels, never consumes a pill or starts a breakthrough.
    ev("closeModal();loadSave(JSON.parse(pre3b));S.realm=3;S.stage=R().st.length-1;S.xw=need()*.79;S.bag={};S.stones=0;S.xj=80;S.demon=0;S.talent=[];S.karma=0;S.flags.xt={};render()")
    assert not ev("xtYing()")
    ev("S.xw=need()*.8;S.xj=35;S.bag.calm=1;render()")
    assert '清心丹' in p.inner_text('#xtAdvice')
    panel('yingTour','下山遊歷')
    ev("closeModal();S.talent=['calm'];render()")
    assert '靜心' in p.inner_text('#xtAdvice')
    ev('S.xj=80;S.demon=2;render()')
    assert '化解心魔' in p.inner_text('#xtAdvice')
    panel('yingTour','下山遊歷')
    ev('closeModal();S.demon=0;S.bag={dhf:1};render()')
    panel('yingTalisman','定魂符')
    ev('closeModal();S.bag={dhd:1};render()')
    panel('bag','定魂丹')
    ev("closeModal();S.bag={};S.stones=price('dhd')-1;render()")
    panel('rest','閉關')
    ev('closeModal();S.stones++;render()')
    panel('foundationShop','定魂丹')
    ev("closeModal();S.stones=0;S.xw=need();Object.assign(S.bag,RECIPES.find(r=>r.id==='dhd').mat);render()")
    assert '並非必需' in p.inner_text('#xtAdvice')
    ev("S.alch.xp=ALV[3];render()")
    panel('yingPill','定魂丹')
    assert ev("RECIPES[alSel].id==='dhd'") and p.locator('[data-m=brew]').first.is_enabled()
    ev("closeModal();S.bag={dhd:1};render()")
    panel('break','心魔關')
    assert '定魂丹' in p.inner_text('#card')
    ev("closeModal();S.dh=15;render()")
    assert '定魂加成' in p.inner_text('#xtAdvice') and str(ev('chanceTotal3()'))+'%' in p.inner_text('#xtAdvice')
    ev("S.dh=50;render()")
    assert '已達上限' in p.inner_text('#xtAdvice')
    ev("S.dh=0;S.rf=1;S.xw=need()*.6;S.inj=18;render()")
    panel('heal','療傷')
    ev('closeModal();S.inj=0;S.useStone=1;render()')
    assert '輔修已開' in p.inner_text('#xtAdvice')
    panel('rest','閉關')
    ev("closeModal();S.visits=[{state:'waiting'}];render()")
    assert ev("!xtYing()&&!!xtYing(true)")
    ev("S.visits=[];S.xw=need();S.race='mo';render()")
    assert '鍛魂' in p.inner_text('#xtAdvice') and '成嬰' not in p.inner_text('#xtAdvice')
    tap('#xtAdvice [data-xtgo=yingSkip]')
    ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));questModal('guide')")
    assert p.locator('#card [data-xtgo=break]').count() and not ev('xtYing()')
    ev("closeModal();S.race='ren';S.realm=4;S.stage=0;S.rf=0;S.xw=0;render()")
    panel('soul','元神可出竅一次')
    ev('closeModal();S.ysUsed=1;render()')
    assert '已用過' in p.inner_text('#xtAdvice')
    tap('#xtAdvice [data-xtgo=soulSkip]')
    assert ev('!xtYing()&&!!xtYing(true)')
    assert ev("delete S.flags.xtSoulSkip;window.coins=S.stones;OH.xtclaim('xt7');OH.xtclaim('xt7');S.stones===coins+350&&!xtYing()&&!!xtYing(true)&&XIANTU_STEPS.length===14")
    ev("closeModal();loadSave(JSON.parse(pre3b));render()")
    for race in ('ren','mo','yao'):
        for win in (False,True):
            ev(f"""closeModal();loadSave(JSON.parse(pre3b));S.realm=3;S.race='{race}';S.stage=R().st.length-1;S.xw=need();
               S.m=14;S.bag={{dhd:1,calm:1}};S.flags.xt={{}};S.stones=0;S.xj=80;S.demon=0;S.dh=0;S.karma=0;S.inj=0;render()""")
            panel('break','心魔關')
            tap('[data-m=btuse][data-id=dhd]')
            assert ev("!has('dhd')&&S.dh>0&&has('calm')&&S.m===14")
            ev('Math.random=()=>'+('0.15' if win else '0.99'))
            tap('[data-m=btgo]')
            ev('Math.random=rng3b')
            if win:
                assert ev("S.realm===4&&!S.ysUsed")
                tap('#card [data-m=close]')
                panel('soul','元神可出竅一次')
                tap('#card [data-m=close]')
                ev("questModal('guide')")
                tap('[data-m=xtclaim][data-id=xt7]')
                assert ev("S.flags.xt.xt7&&!xtYing()")
                ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));window.balance3e=S.stones;OH.xtclaim('xt7')")
                assert ev("balance3e===S.stones&&!xtYing()")
            else:
                assert ev("S.realm===3&&S.rf===1&&hurt()&&S.xw<need()")
                tap('[data-m=heal]')
                tap('[data-m=healgo]')
                tap('#card [data-m=close]')
                assert ev('!hurt()')
                assert '補回修為' in p.inner_text('#xtAdvice')
                panel('rest','閉關')
    ev("closeModal();loadSave(JSON.parse(pre3b));render()")
    print('PASS 3E guide')
    # 3G: real choices and field returns, including both versions of the manuscript.
    for tale,seg,flags,choice,ok in [
        ('v2_chain',3,'','用側索慢慢修',True),('v2_chain',3,'','加快速度搶修',False),
        ('v2_scroll',4,'o','把殘卷放回原處',True),('v2_scroll',4,'','把抄本放回原處',True),('v2_scroll',4,'o','賣給坊市書商',False),
        ('v2_chart',4,'b','把標好的航道圖',True),('v2_chart',4,'b','只留下礁標',False),('v2_chart',4,'a','收下船主祖傳',False)]:
        ev(f"""closeModal();loadSave(JSON.parse(pre3b));S.realm=3;S.m=108;S.day=0;S.flags.explored=1;S.tn={{}};S.echoBook={{}};
          window.sid='{tale}';S.tn[sid]={{s:{seg-1},x:0,f:'{flags}',h:[],m:107,d:3210}};
          curArea=AREAS.find(a=>a.id===SV2[sid].a);touring=false;Math.random=()=>.01;curEv=svSeg(sid,{seg});renderEvent()""")
        p.locator('[data-m=ch]').filter(has_text=choice).tap()
        assert bool(p.locator('[data-m=echo]').count())==ok,(tale,flags,choice,p.inner_text('#card')[:120])
        if ok:
            tap('[data-m=echo]')
            assert ev("!$('card').innerText.includes(ECHOES[sid].text)&&$('card').innerText.includes(S.echoBook[sid].choice)")
            tap('[data-m=echoBack]')
        if seg==3:
            assert not ev("echoReady(sid)")
            ev("curEv=svSeg(sid,4);renderEvent()")
            tap('[data-m=ch]:visible')
        assert ev("svSt(sid).x&&curArea.ok()")
        assert not ev("S.day=6;echoReady(sid)")
        assert ev("S.day=7;!!echoReady(sid)")==ok
        if not ok:continue
        assert ev("!echoFor(curArea,{pri:true})&&!echoFor(curArea,{tnSeg:2})&&!echoFor({...curArea,tour:true},null)")
        assert ev("S.storyFollow={};!echoFor(curArea,null)")
        assert ev("S.storyFollow=null;echoFor(curArea,null)===sid")
        ev("""closeModal();for(const [k,t] of Object.entries(TNP))if(t.main&&t.a===curArea.id)S.tn[k]={s:t.segs,x:1};
           Math.random=()=>.99;explore(AREAS.indexOf(curArea));Math.random=rng3b""")
        assert '已補記回音' in p.inner_text('#card'),(tale,p.inner_text('#card')[:100])
        tap('[data-m=echo]')
        assert ev("$('card').innerText.includes(ECHOES[sid].text)")
        tap('[data-m=echoBack]')
        assert ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!echoReady(sid)&&Object.keys(S.echoBook).length===1")
        assert ev("delete S.echoBook;!echoReady(sid)")
    ev("Math.random=rng3b;closeModal();loadSave(JSON.parse(pre3b));render()")
    print('PASS 3G field echoes, alternate labels, priority, day seven, reload')
    # 3F: the other outcomes also get actual choice results, never a fabricated echo.
    for story,options in [('v2_sib',(1,0,2)),('v2_salvage',(1,0,2)),('v2_escort',(4,0,1,2))]:
        for variant,j in enumerate(options):
            ev(f"""closeModal();loadSave(JSON.parse(pre3b));S.realm=3;S.flags.explored=1;S.m=100;S.day=0;S.bag={{heal:1}};S.storyFollow=null;
               window.sid='{story}';S.tn={{}};S.storyCompleted={{}};S.echoBook={{}};curArea=[...AREAS,...TOURS].find(a=>a.id===SV2[sid].a);touring=!!curArea.tour""")
            if story=='v2_escort':
                past_family()
                flag='xabc'[variant]
                ev(f"S.tn[sid]={{s:3,x:0,f:'{flag}',h:[],m:99,d:2970}}")
            else:
                ev("S.tn[sid]={s:2,x:0,f:'',h:[],m:99,d:2970}")
            ev("curEv=svSeg(sid,ECHOES[sid].segment);renderEvent()")
            tap(f'[data-m=ch][data-i="{j}"]')
            assert bool(p.locator('[data-m=echo]').count())==(variant==0)
            if variant==0:
                tap('[data-m=echo]')
                assert ev("!$('card').innerText.includes(ECHOES[sid].text)")
                tap('[data-m=echoBack]')
            if story!='v2_escort':
                assert not ev('echoReady(sid)')
                ev("curEv=svSeg(sid,4);renderEvent()")
                tap('[data-m=ch]:visible')
            assert ev("!!svSt(sid).x")
            assert ev("S.day+=6;!echoReady(sid)")
            assert ev("S.day++;!!echoReady(sid)")== (variant==0)
            if variant:continue
            assert ev("!echoFor(curArea,{pri:1})&&!echoFor(curArea,CHILDEV)&&!echoFor(curArea,{tnSeg:2})")
            assert ev("S.storyFollow={};!echoFor(curArea,null)")
            assert ev("S.storyFollow=null;S.pendJ=1;!echoFor(curArea,null)")
            assert ev("S.pendJ=0;echoFor(curArea,null)===sid")
            if story=='v2_sib':
                assert ev("S.stRun=0;S.tn.xm_zhang={s:1,x:0,m:-99,f:'',h:[],v:0};echoFor(curArea,null)===sid&&(S.tn.xm_zhang.v=1,!echoFor(curArea,null))")
                ev("Math.random=()=>.99;explore(AREAS.indexOf(curArea));Math.random=rng3b")
                assert ev("curEv.tnId==='xm_zhang'&&echoReady(sid)")
                tap('[data-m=ch][data-i="2"]')
                assert ev("S.tn.xm_zhang.s>1&&echoReady(sid)")
                # Same pending entry once the valley's main stories have ended.
                ev("closeModal();S.storyFollow=null;for(const [k,t] of Object.entries(TNP))if(t.main&&t.a==='valley')S.tn[k]={s:t.segs,x:1};Math.random=()=>.99;explore(0);Math.random=rng3b")
            else:
                ev('Math.random=()=>.99;S.shxFree=1;tourGo(TOURS.indexOf(curArea));Math.random=rng3b')
            assert '已補記回音' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert ev("$('card').innerText.includes(ECHOES[sid].text)")
            assert ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!echoReady(sid)&&Object.keys(S.echoBook).length===1")
            assert ev("delete S.echoBook;!echoReady(sid)")
    ev("closeModal();loadSave(JSON.parse(pre3b));render()")
    print('PASS 3F valley, salvage and escort, alternate endings, priority and reload')
    # 3F: advice must open a panel without spending supplies or starting a tribulation.
    ev("""closeModal();loadSave(JSON.parse(pre3b));S.realm=4;S.stage=R().st.length-1;S.xw=need()*.79;
       S.bag={};S.stones=0;S.flags.xt={xt7:1};S.tal.known=[];S.arts=[];S.eq={};S.rf=0;S.inj=0;render()""")
    assert not ev("xtLateGuide()")
    ev("S.xw=need()*.8;render()")
    panel('rest','閉關')
    ev("closeModal();S.bag={'hus~1':1};render()")
    assert '可能失手' in p.inner_text('#xtAdvice')
    panel('yingTalisman','護身符')
    ev("closeModal();S.bag={fz2:1,ink:1};S.tal.known=['hus'];render()")
    panel('ward','護身符')
    assert p.locator('[data-m=draw][data-id=hus]').is_enabled()
    ev("closeModal();S.bag={};S.stones=mprice(FSHOP.find(t=>t.id==='hus'));S.mstock={y:year()-1,hus:1};render()")
    assert ev("S.mstock.y===year()-1")
    panel('wardShop','護身符')
    assert p.locator('[data-shop=talismans][open]').count()
    ev("closeModal();S.mstock.hus=1;S.xw=need();render()")
    assert '運功護體' in p.inner_text('#xtAdvice')
    panel('break','三道天雷')
    ev("closeModal();S.stones=0;S.bag.heal=1;render()")
    assert '回春丹' in p.inner_text('#xtAdvice')
    ev("S.bag={};S.arts=[mkArt('jie',3,0),mkArt('jia',3,0)];render()")
    panel('equip','玄鐵甲')
    ev("closeModal();S.eq.arm=S.arts[1].u;S.arts[1].natal=1;render()")
    assert '不耗耐久' in p.inner_text('#xtAdvice')
    assert ev("S.arts[1].dur=0;S.visits=[{state:'waiting'}];!xtLateGuide()&&xtLateGuide(true).includes('運功護體')")
    ev("S.visits=[];S.inj=24;S.rf=1;S.xw=need()*.5;render()")
    panel('heal','療傷')
    ev("closeModal();S.inj=0;render()")
    assert '補回修為' in p.inner_text('#xtAdvice')
    tap('#xtAdvice [data-xtgo=tribSkip]')
    ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));questModal('guide')")
    assert not ev("xtLateGuide()") and p.locator('#card [data-xtgo=rest]').count()
    ev("closeModal();delete S.flags.xtTribSkip;S.rf=0;S.xw=need();S.bag={hus:3};S.xj=95;S.gg=9;S.race='ren';S.m=14;render()")
    assert '七成傷害' in p.inner_text('#xtAdvice')
    panel('break','三道天雷')
    ev('Math.random=()=>.1')
    tap('[data-m=btgo]')
    for strike in range(3):
        assert ev('TB.n')==strike
        tap('[data-m=tb][data-id=hus]')
    ev('Math.random=rng3b')
    assert ev('S.realm===5&&!has("hus")&&XIANTU_STEPS.length===14')
    tap('[data-m=close]')
    panel('field','外出歷練')
    ev("closeModal();S.lw=[{...lwOf('canglang'),p:0,need:6}];S.stones=0;render()")
    assert '尚不足' in p.inner_text('#xtAdvice')
    panel('laws','參悟法則')
    assert p.locator('[data-fold=law][open]').count() and not ev('S.lawStudy')
    ev("closeModal();S.stones=LAWCOST[0];render()")
    assert '無須先煉化' in p.inner_text('#xtAdvice')
    panel('laws','參悟法則')
    assert not ev('S.lawStudy')
    ev("closeModal();S.lawPick=1;render()")
    assert '玉簡' in p.inner_text('#xtAdvice')
    tap('#xtAdvice [data-xtgo=lawSkip]')
    assert ev("!xtLateGuide()&&!!xtLateGuide(true)")
    assert ev("S.law={fire:1};!xtLateGuide(true)")
    ev("closeModal();loadSave(JSON.parse(pre3b));render()")
    print('PASS 3F guide, three strikes, stock, quality, law and skips')
    # 3G: no law bypass, no fees until the player confirms, no automatic second fusion.
    ev("closeModal();loadSave(JSON.parse(pre3b));S.realm=5;S.stage=3;S.m=14;S.xw=need();S.law={};S.bag={};S.stones=0;S.inj=0;S.rf=0;render()")
    assert not ev("canBreak()") and '天地靈物' in p.inner_text('#xtAdvice')
    ev("S.law={ice:1};S.flags.xtLawSkip=1;S.xw=need()*.79;render()")
    assert not ev("xtLateGuide()")
    ev("S.xw=need()*.8;render()")
    panel('rest','閉關')
    ev("closeModal();S.xw=need();S.inj=12;render()")
    panel('heal','療傷')
    ev("closeModal();S.inj=0;S.bag={'poxu~1':1};render()")
    panel('voidPill','破虛渡厄丹')
    assert p.locator('[data-bag][open] [data-m=use][data-id="poxu~1"]').is_visible()
    ev("closeModal();S.pxd={d:10,t:15};S.bag.hus=5;S.xj=95;S.gg=9;render()")
    assert '已生效' in p.inner_text('#xtAdvice')
    tap('#xtAdvice [data-xtgo=voidSkip]')
    assert ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!xtLateGuide()&&xtLateGuide(true).includes('心魔關')")
    ev("delete S.flags.xtVoidSkip;render()")
    panel('break','五道天雷')
    ev("Math.random=()=>.01")
    tap('[data-m=btgo]')
    for strike in range(5):
        assert ev('TB.n')==strike
        tap('[data-m=tb][data-id=hus]')
    ev("Math.random=rng3b")
    assert ev("S.realm===6&&!has('hus')&&!S.pxd&&XIANTU_STEPS.length===14")
    tap('[data-m=close]')
    panel('laws','參悟法則')
    ev("closeModal();S.law={fire:2,ice:2};S.stones=FUSE_COST-1;render()")
    assert '尚不足' in p.inner_text('#xtAdvice')
    panel('fusion','法則融合')
    assert not p.locator('[data-m=fusego]:enabled').count()
    ev("closeModal();S.stones=FUSE_COST;render()")
    panel('fusion','冰火同源')
    assert p.locator('[data-m=fusego]:enabled').count()==1 and not ev('S.lawStudy')
    ev("closeModal();S.stones=0;S.lawStudy={k:'fuse:fire+ice',p:239};render()")
    assert '239' in p.inner_text('#xtAdvice')
    panel('fusion','繼續融合')
    tap('[data-m=fusego]:enabled')
    assert ev("S.lawFuse==='fire+ice'&&!S.stones&&!xtLateGuide(true)")
    ev("closeModal();S.lawFuse=null;S.visits=[{state:'waiting'}];render()")
    assert not ev("xtLateGuide()") and ev("!!xtLateGuide(true)")
    ev("S.visits=[];render()")
    tap('#xtAdvice [data-xtgo=fuseSkip]')
    assert ev("!xtLateGuide()&&!!xtLateGuide(true)")
    ev("closeModal();loadSave(JSON.parse(pre3b));render()")
    print('PASS 3G five strikes, recovery, fusion cost, continuation and skips')
    # 3H: approach the cap, actually seclude, then use the original xt8 reward.
    for race in ['ren','yao','mo']:
        ev(f"""closeModal();loadSave(JSON.parse(pre3b));S.race='{race}';S.realm=6;S.stage=3;S.m=108;S.xw=need()*.79;
          S.flags.xt=Object.fromEntries(XIANTU_STEPS.filter(x=>x.id!=='xt8').map(x=>[x.id,1]));
          S.talent=[];S.lawFuse='fire+ice';S.law={{fire:2,ice:2}};S.stones=0;S.fate=null;S.base=0;S.xj=99;render()""")
        assert not ev("xtLateGuide()")
        ev("S.xw=need()*.8;S.useStone=1;render()")
        assert '靈石輔修已開' in p.inner_text('#xtAdvice')
        panel('rest','自訂閉關')
        ev("closeModal();S.xw=need();S.useStone=0;S.base=9.5;S.visits=[{state:'waiting'}];render()")
        assert ev("!xtLateGuide()&&xtLateGuide(true).includes('6 個月')")
        ev("S.visits=[];S.lawStudy={k:'soul',p:40};S.lawFuse=null;render()")
        assert '正在參悟' in p.inner_text('#xtAdvice')
        ev("S.lawStudy=null;S.flags.xtFuseSkip=1;render()")
        assert '6 個月' in p.inner_text('#xtAdvice')
        tap('#xtAdvice [data-xtgo=summitSkip]')
        ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));render()")
        assert not ev("xtLateGuide()")
        tap('#mqBar')
        assert not p.locator('#card [data-xtgo=summitSkip]').count()
        tap('#card [data-xtgo=rest]')
        assert '打磨根基' in p.inner_text('#card')
        assert ev('S.base===9.5&&S.m===108&&S.stones===0')
        ev("Math.random=()=>.99")
        tap('[data-m=secxgo]')
        ev("Math.random=rng3b;closeModal();render()")
        assert ev("capDone()&&S.m===114&&S.stones===0&&!S.flags.xt.xt8&&xtClaimable().length===1&&!xtLateGuide()")
        tap('#mqBar')
        ev('window.lastReward=[S.m,S.ssB||0,S.stones]')
        tap('[data-m=xtall]' if race=='yao' else '[data-m=xtclaim][data-id=xt8]')
        assert ev("S.flags.xt.xt8&&S.flags.xtDone&&S.stones===lastReward[2]+50&&S.ssB===lastReward[1]+20&&S.m===lastReward[0]")
        assert ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));OH.xtclaim('xt8');OH.xtall();S.stones===lastReward[2]+50&&S.ssB===lastReward[1]+20&&XIANTU_STEPS.length===14")
    ev("closeModal();delete S.flags.xtSummitSkip;S.base=0;render()")
    assert '九霄圓滿' not in p.inner_text('#xtAdvice')
    ev("delete S.flags.xt.xt8;delete S.flags.xtDone;S.base=9.99;S.age=life()*12-10;render()")
    panel('bag','行囊')
    ev("closeModal();S.age=200;render()")
    assert '1 個月' in p.inner_text('#xtAdvice')
    ev("S.base=9;S.age=life()*12-15;S.talent=['dao'];render()")
    assert '6 個月' in p.inner_text('#xtAdvice')
    ev("closeModal();loadSave(JSON.parse(pre3b));render()")
    print('PASS 3H summit, all races, time, manual return, lifespan and rewards')
    for person,sex,arc,flag in [('lu','f',3,'askedSeaTrip'),('xu','m',2,'wroteBlankPage')]:
        for choice in (1,0):
            ev(f"loadSave(JSON.parse(pre3b));S.sex='{sex}';S.realm=2;S.flags.{person}=1;S.fav.{person}=65;S.rom={{{person}:{{arc:{arc},stg:2,tr:66,f:{{}}}}}}")
            assert not ev("visitDeliver()")
            answer3b(person,choice)
            assert ev(f"!!S.rom.{person}.f.{flag}")==(choice==0)
            assert ev("!!visitDeliver()")== (choice==0)
        assert ev("S.day+=30;visitSync();S.visits[0].state==='letter'")
    print('PASS 3C choices')
    # 3D / 3E / 3F / 3G / 3H first visits require the real reply. No gift-only, same-sex or other-spouse delivery.
    for person,arc,flag,answer in [('ying',1,'sharedRack',0),('han',3,'taughtKnot',1),
                                     ('helian',1,'respectedPride',0),('aman',0,'pettedWolf',0),
                                     ('guyan',1,'woreGuyanTalisman',0),('yuejian',0,'quietLake',0),
                                     ('hongxiao',0,'honeySecret',0),('fangcun',0,'praisedLotus',0),
                                     ('xieqx',0,'sharedRaincoat',0),('wuming',0,'blankPlaque',0)]:
        sex,other=('m','f') if person in ('helian','aman','hongxiao') else ('f','m')
        for choice in (0,1,2):
            ev(f"closeModal();loadSave(JSON.parse(pre3b));S.sex='{sex}';S.realm=3;S.flags.{person}=1;S.fav.{person}=75;S.rom={{{person}:{{arc:{arc},stg:2,tr:66,f:{{}}}}}}")
            ev(f"window.cost3e=arcReq(CHAR_ARCS.{person}[{arc}].ch[{choice}].l);if(cost3e?.it)S.bag[cost3e.it]=1;if(cost3e?.st)S.stones=cost3e.st")
            assert not ev("visitDeliver()")
            answer3b(person,choice)
            assert ev(f"!!S.rom.{person}.f.{flag}")== (choice==answer)
            assert ev(f"S.sex='{other}';!visitDeliver()")
            assert ev(f"S.sex='{sex}';S.dao={{id:'lu'}};!visitDeliver()")
            assert ev(f"delete S.dao;S.rom.{person}.stg=1;!visitDeliver()")
            assert ev(f"S.rom.{person}.stg=2;!!visitDeliver()")== (choice==answer)
            if choice==answer:
                assert ev("S.day+=29;visitSync();S.visits[0].state==='waiting'")
                assert ev("S.day++;visitSync();S.visits[0].state==='letter'")
                assert ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!visitDeliver()&&S.visits.length===1")
                stats='JSON.stringify([S.bag,S.stones,S.rom,S.fav,S.xw,S.m,S.day])'
                before=ev(stats)
                assert ev("visitRead(false,visitKey(S.visits[0]))")
                assert ev(stats)==before
                assert ev("S.visits[0].readVia==='letter'&&!visitDeliver()")
    for person,first,second,sex in [('lu','cloudSea','freeDay','f'),('xu','river','firstHill','m'),
                                    ('ying','swordRack','quietDay','f'),('han','tassel','safeReturn','f'),
                                    ('helian','myTurn','fiveSteps','m'),('aman','whiteWolf','ownTrail','m'),
                                    ('guyan','lastStroke','signature','f'),('yuejian','warmTea','stoneSeat','f'),
                                    ('hongxiao','honeyShare','myShare','m'),('fangcun','slowPetal','twoStools','f'),
                                    ('xieqx','restDay','freeMorning','f'),('wuming','twoKnocks','openDoor','f')]:
        ev(f"closeModal();loadSave(JSON.parse(pre3b));S.sex='{sex}';S.realm=3;S.flags.{person}=1;S.rom={{{person}:{{stg:3,tr:75,f:{{}}}}}};S.m=100;S.day=0;S.visits=[{{id:'{person}',event:'{first}',state:'letter',sent:0}}]")
        assert ev("!visitDeliver()&&visitRead(false,visitKey(S.visits[0]))")
        assert ev("S.m+=2;S.day=29;!visitDeliver()")
        assert ev(f"S.day++;S.rom.{person}.stg=2;!visitDeliver()")
        assert ev(f"S.dao={{id:'{person}'}};!!visitDeliver()&&S.visits[1].event==='{second}'")
        assert ev("visitRead(true);!visitDeliver()&&S.visits.length===2")
    # The first visit's delivery date is not its reading date, including on a legacy save.
    for who,first in [('ying','swordRack'),('han','tassel'),('helian','myTurn'),('aman','whiteWolf'),
                      ('guyan','lastStroke'),('yuejian','warmTea'),
                      ('hongxiao','honeyShare'),('fangcun','slowPetal'),
                      ('xieqx','restDay'),('wuming','twoKnocks')]:
        sex,other=('m','f') if who in ('helian','aman','hongxiao') else ('f','m')
        ev(f"closeModal();loadSave(JSON.parse(pre3b));S.sex='{sex}';S.realm=3;S.flags.{who}=1;S.rom={{{who}:{{stg:3}}}};S.visits=[{{id:'{who}',event:'{first}',state:'read',sent:0}}];S.m=100;S.day=0")
        assert ev('!visitDeliver()&&S.visits[0].confirmedDay===svClock()&&!S.visits[0].readDay')
        assert ev(f"S.m+=3;S.sex='{other}';!visitDeliver()")
        assert ev(f"S.sex='{sex}';!!visitDeliver()&&S.visits.length===2")
    # 3H: a genuine earlier qualification wins even when the catalogue order differs.
    ev("""closeModal();loadSave(JSON.parse(pre3b));S.realm=4;S.sex='f';S.m=100;S.day=0;
        S.flags.wuming=S.flags.xieqx=S.flags.fangcun=1;
        S.rom={wuming:{stg:2,f:{blankPlaque:1}},fangcun:{stg:3},xieqx:{stg:1,f:{sharedRaincoat:1}}};
        S.visits=[{id:'fangcun',event:'slowPetal',state:'read',readDay:svClock()-89,readVia:'letter'}]""")
    assert ev("!!visitDeliver()&&S.visits[1].event==='twoKnocks'")
    assert ev("S.day++;!visitDeliver()&&S.visits[2].event==='twoStools'")
    assert ev("S.day++;S.rom.xieqx.stg=2;!visitDeliver()&&S.visits[3].event==='restDay'")
    assert ev("S.m++;S.day=0;!!visitDeliver()&&S.visits[1].state==='letter'&&S.visits[2].state==='waiting'")
    assert ev("S.m++;!!visitDeliver()&&S.visits[3].state==='waiting'&&visitPending().length===3")
    assert ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!visitDeliver()&&visitRead(true)")
    assert ev("visitRead(false,'wuming:twoKnocks')&&visitRead(false,'fangcun:twoStools')&&!visitDeliver()&&S.visits.length===4")
    assert ev("new Set(visitEvents.map(v=>v.id)).size===18&&new Set(visitEvents.map(visitKey)).size===36")
    print('PASS 3H three visitors in order and 18 characters / 36 visits')
    # A returning visitor and a new eligible visitor can each leave a letter.
    ev("""closeModal();loadSave(JSON.parse(pre3b));S.sex='f';S.realm=4;S.m=108;S.day=0;
        S.flags.guyan=S.flags.fangcun=1;S.rom={guyan:{stg:3},fangcun:{stg:2,f:{praisedLotus:1}}};
        S.visits=[{id:'guyan',event:'lastStroke',state:'read',readDay:svClock()-90,readVia:'meet'}]""")
    assert ev("!!visitDeliver()&&S.visits[1].event==='signature'&&!visitDeliver()&&S.visits[2].state==='queued'")
    assert ev("S.m++;!!visitDeliver()&&S.visits[2].event==='slowPetal'&&S.visits[1].state==='letter'")
    assert ev("S.m++;visitSync();save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));visitPending().length===2")
    assert ev("visitRead(false,'fangcun:slowPetal')&&visitRead(false,'guyan:signature')&&!visitDeliver()&&!visitPending().length&&S.visits.length===3")
    ev("closeModal();loadSave(JSON.parse(pre3b));S.sex='m';S.realm=3;S.flags.aman=S.flags.helian=1;S.rom={aman:{stg:2,f:{pettedWolf:1}},helian:{stg:1,f:{respectedPride:1}}};visitSync();S.rom.helian.stg=2")
    assert ev("!!visitDeliver()&&S.visits[0].id==='aman'&&!visitDeliver()&&S.visits[1].state==='queued'")
    assert ev("S.m++;!!visitDeliver()&&S.visits[1].id==='helian'&&S.visits[0].state==='letter'")
    assert ev("S.m++;visitSync();save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));visitPending().length===2")
    assert ev("visitRead(false,'helian:myTurn')&&visitRead(false,'aman:whiteWolf')&&!visitDeliver()&&!visitPending().length&&S.visits.length===2")
    ev('closeModal();loadSave(JSON.parse(pre3b));render()')
    print('PASS 3D / 3E / 3F / 3G / 3H / 3I eligibility, letters, spouse, 89/90 days and no extra rewards')
    # 3I: full catalogue regression.
    # Exercise both ways of reading every visit, with a saved first reading and a later return.
    flags={'huamian':'plantedSeeds','mowen':'visitedGrave','su':'healedCold','lin':'tendedLamp',
           'lian':'drankNightTea','qin':'quietTea','lu':'askedSeaTrip','xu':'wroteBlankPage',
           'ying':'sharedRack','han':'taughtKnot','helian':'respectedPride','aman':'pettedWolf',
           'guyan':'woreGuyanTalisman','yuejian':'quietLake','hongxiao':'honeySecret','fangcun':'praisedLotus',
           'xieqx':'sharedRaincoat','wuming':'blankPlaque'}
    stats='JSON.stringify([S.stones,S.bag,S.xw,S.ssB,S.fav,S.rom,S.m,S.day,S.karma,S.xj])'
    counts=0
    for who,flag in flags.items():
        sex='m' if who in ('huamian','su','lian','qin','xu','helian','aman','hongxiao') else 'f'
        sequence=ev(f"visitEvents.filter(v=>v.id==='{who}').map(visitKey)")
        assert len(sequence)==2,who
        for letter in (False,True):
            ev(f"""closeModal();loadSave(JSON.parse(pre3b));S.realm=4;S.m=100;S.day=0;S.visits=[];delete S.dao;
                window.who='{who}';S.flags={{[who]:1,lin:{{s:'saved'}},su:{{ok:1}},oldman:{{q:2}},lian2:1}};
                S.fav={{[who]:90}};S.rom={{[who]:{{stg:3,tr:80,f:{{}}}}}};S.sex='{sex}'""")
            assert ev("romOk(who)&&!isSameSex(who)&&!visitDeliver()"),who
            assert ev(f"S.rom[who].f.{flag}=1;S.sex=npcSex(who);!visitDeliver()"),who
            assert ev(f"S.sex='{sex}';S.dao={{id:who==='lu'?'su':'lu'}};!visitDeliver()"),who
            ev("delete S.dao")
            for pos,key in enumerate(sequence):
                if pos:
                    assert ev('S.m+=2;S.day=29;!visitDeliver()'),who
                    ev('S.m++;S.day=0')
                assert ev("!!visitDeliver()&&!visitDeliver()"),key
                assert ev("visitPending().map(visitKey)")==[key],key
                if letter:
                    assert ev("S.day=29;visitPending()[0].state==='waiting'"),who
                    assert ev("S.m++;S.day=0;visitPending()[0].state==='letter'"),who
                    ev("S.m+=8")
                assert ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!visitDeliver()&&visitPending().length===1"),key
                before=ev(stats)
                assert ev("visitRead(false,visitKey(visitPending()[0]))" if letter else "visitRead(true)"),key
                assert ev(stats)==before,key
                assert ev("S.visits.at(-1).readDay===svClock()&&visitPending().length===0&&!visitDeliver()"),key
                assert ev("S.visits.at(-1).readVia")==('letter' if letter else 'meet')
                assert ev("$('card').innerText.length>28&&!$('card').innerText.includes('undefined')"),key
                counts+=1
                assert ev("closeModal();save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!visitDeliver()"),key
            assert ev("S.m+=12;!visitDeliver()&&S.visits.every(v=>v.state==='read')"),who
    assert counts==72
    ev('closeModal();loadSave(JSON.parse(pre3b));render()')
    print('PASS 18 people, 36 visits, meet and letter, 72 readings')
    # Compare all fourteen rewards one at a time, in bulk and after restoring a partial claim.
    ev("""closeModal();loadSave(JSON.parse(pre3b));S.realm=6;S.stage=3;S.xw=need();S.m=108;S.day=0;S.base=10;
        S.title='';S.flags={explored:1,lakeVisited:1};S.qdone={a:1,b:1,c:1};S.practice={task:1,craft:1,sec:0};
        S.stones=S.ssB=0;S.bag={};S.arts=[mkArt('jian',2,0)];S.arts[0].natal=1;S.eq.wpn=S.arts[0].u;
        S.lw=[{...lwOf('canglang'),p:0,need:6}];S.zhen??={};S.zhen.arr={juling:1,yangling:1};
        const book=Object.keys(GF).find(k=>GF[k].gr>=2);learnGf(book);S.gfp={[book]:2};render();
        window.fullGuide=JSON.stringify(S)""")
    ids='xt1 xt2 xt2b xt3 xt3b xt4 xt4b xt4c xt5 xt6a xt6 xt6b xt7 xt8'.split()
    rewards=[80,80,80,100,100,140,140,160,180,220,250,250,350,50]
    checkGuide='[S.stones,S.ssB,S.practice.sec,S.m,S.day,S.bag,S.flags.xt,S.flags.xtDone,S.title]'
    rewardSet=None
    for take in (14,0,5):
        ev('closeModal();loadSave(JSON.parse(fullGuide));xtOpen.clear();render()')
        assert ev('xtClaimable().map(t=>t.id)')==ids,ev('xtClaimable().map(t=>t.id)')
        tap('#mqBar')
        for i,k in enumerate(ids[:take]):
            tap(f'[data-m=xtclaim][data-id={k}]')
            assert ev('S.stones')==sum(rewards[:i+1])
            ev(f"OH.xtclaim('{k}')")
            assert ev('S.stones')==sum(rewards[:i+1])
        if take<14:
            ev('closeModal();save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));render()')
            tap('#mqBar')
            assert p.locator('[data-m=xtclaim]').count()==14-take
            tap('[data-m=xtall]')
        assert not p.locator('[data-m=xtclaim],[data-m=xtall]').count()
        tap('[data-m=xtfold][data-id=got]')
        assert p.locator('.mq-item.done').count()==14
        assert ev("S.stones===2180&&S.ssB===33&&S.practice.sec===72&&S.flags.xtDone&&S.m===108&&S.day===0&&has('heal',3)&&has('calm',4)&&has('nyd')&&has('qi')&&has('pei')&&has('hus~3')"),ev(checkGuide)
        result=ev(checkGuide)
        if rewardSet is None:rewardSet=result
        assert result==rewardSet
        ev("closeModal();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));XIANTU_STEPS.forEach(t=>OH.xtclaim(t.id));OH.xtall()")
        assert ev(checkGuide)==result
    ev('closeModal();loadSave(JSON.parse(pre3b));render()')
    print('PASS 14 rewards, single, all, partial reload, history and no repeats')
    # Check every recorded echo at the day boundary, then read the original entry and restore.
    echoes=ev("Object.keys(ECHOES).concat('linLamp')")
    assert len(echoes)==20
    for sid in echoes:
        ev(f"""closeModal();loadSave(JSON.parse(pre3b));S.m=108;S.day=0;S.realm=4;S.tn={{}};delete S.echoBook;
            window.eid='{sid}';window.eLamp=eid==='linLamp';window.eCase=eLamp?LAMP_ECHO:ECHOES[eid];
            curArea=eLamp?AREAS[1]:[...AREAS,...TOURS].find(a=>a.id===SV2[eid].a);touring=!!curArea.tour;
            if(!eLamp)S.tn[eid]={{s:4,x:1,d:svClock(),f:'',h:[]}}""")
        assert ev("S.day=7;!echoReady(eid)&&!S.echoBook"),sid
        ev("""S.day=0;S.echoBook={[eid]:{choice:eLamp?'林口的長明燈':eCase.choice,day:svClock()}};
           window.eHere=()=>eLamp?lampReady(curArea):echoFor(curArea,null)===eid""")
        assert ev('S.day=6;!eHere()&&!echoReady(eid)'),sid
        assert ev('S.day=7;S.storyFollow={};!eHere()'),sid
        assert ev('S.storyFollow=null;S.pendJ=1;!eHere()'),sid
        assert ev("S.pendJ=0;eHere()"),sid
        if sid!='linLamp':
            assert ev("!echoFor(curArea,{pri:true})&&!echoFor(curArea,{tnSeg:2})"),sid
        ev("OH.echo(eid)")
        assert ev("!$('card').innerText.includes(eCase.text)&&S.echoBook[eid].seen==null"),sid
        stats='JSON.stringify([S.stones,S.bag,S.xw,S.fav,S.karma,S.m,S.day])'
        prev=ev(stats)
        ev('closeModal();echoShow(curArea,eid)')
        assert p.locator('.echo-view').inner_text()=='查看'
        tap('.echo-view')
        assert ev("$('card').innerText.includes(eCase.text)"),sid
        tap('[data-m=echoBack]')
        assert ev(stats)==prev and ev("!eHere()&&S.echoBook[eid].seen===svClock()&&Object.keys(S.echoBook).length===1"),sid
        assert ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!echoReady(eid)&&S.echoBook[eid].seen===svClock()"),sid
    ev("closeModal();loadSave(JSON.parse(pre3b));render()")
    print('PASS 20 echoes, day seven, priority, read, return, no reward or replay')
    for i in range(3):
        ev("loadSave(JSON.parse(pre3b));S.sex='m';S.flags.lin={s:'saved',m:0};S.flags.explored=1;S.realm=1;S.rom={lin:{stg:2,tr:70,f:{}}};S.fav.lin=65")
        answer3b('lin',i)
        assert ev("!!S.echoBook?.linLamp")==(i==2)
        assert not ev('visitDeliver()')
    assert ev("S.day+=6;!lampReady(AREAS[1])")
    assert ev("S.day++;lampReady(AREAS[1])&&!lampReady(AREAS[0])")
    assert ev("S.stRun=0;S.tn={v2_bell:{s:1,x:0,d:-99,v:1}};!lampReady(AREAS[1])")
    ev("S.tn={xm_deng:{s:1,x:0,m:-99,f:'',h:[],v:1}};save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();Math.random=()=>.99")
    tap('[data-a=explore]')
    tap('[data-m=place][data-id=mist]')
    tap('[data-m=area][data-i="1"]')
    assert ev("curEv.pri&&S.echoBook.linLamp.seen==null")
    ev("closeModal();for(const k of ['xm_deng','xm_lang','xm_kuang'])S.tn[k]={s:4,x:1,h:[]};S.flags.ying=1;render()")
    tap('[data-a=explore]')
    tap('[data-m=place][data-id=mist]')
    tap('[data-m=area][data-i="1"]')
    assert '已補記回音' in p.inner_text('#card'),p.inner_text('#card')
    tap('[data-m=echo]')
    assert '月牙' in p.inner_text('#card')
    tap('[data-m=echoBack]')
    ev("Math.random=rng3b;closeModal();save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))))")
    assert not ev("lampReady(AREAS[1])")
    tap('[data-a=rel]')
    tap('[data-m=rd][data-id=lin]')
    tap('[data-m=echo][data-id=linLamp]')
    assert '已親眼看到回音' in p.inner_text('#card')
    assert ev("delete S.echoBook;!lampReady(AREAS[1])")
    print('PASS 3B lamp')
    for person,i in [('lian',0),('qin',1)]:
        ev("loadSave(JSON.parse(pre3b));S.sex='m';S.realm=2;S.flags={oldman:{q:2},lian2:1,qin:1,explored:1};S.rom={lian:{stg:2,tr:68,f:{}},qin:{stg:2,tr:68,f:{}}};S.fav.lian=65;S.fav.qin=65")
        assert not ev('visitDeliver()')
        answer3b(person,i)
        if person=='lian':
            assert ev("S.flags.oldman.q=-3;!visitDeliver()")
            ev('S.flags.oldman.q=2')
        assert ev("S.sex='f';!visitDeliver()")
        assert ev(f"S.sex='m';!!visitDeliver()&&S.visits[0].id==='{person}'")
        assert ev("S.day+=30;visitSync();S.visits[0].state==='letter'")
    for person,event,second,sex in [('su','tea','dayOff','m'),('lin','lamp','homeward','f'),('lian','porridge','solo','m'),('qin','spar','fear','m'),('lu','cloudSea','freeDay','f'),('xu','river','firstHill','m')]:
        ev(f"""loadSave(JSON.parse(pre3b));S.sex='{sex}';S.realm=2;S.flags={{lin:{{s:'saved'}},su:{{ok:1}},oldman:{{q:2}},lian2:1,qin:1,lu:1,xu:1}};S.rom={{{person}:{{stg:2,tr:65,f:{{}}}}}};S.visits=[{{id:'{person}',event:'{event}',state:'read',sent:0}}];S.m=100;S.day=0""")
        assert ev("!visitDeliver()&&S.visits[0].confirmedDay===svClock()")
        assert ev(f"S.rom.{person}.stg=3;S.m+=2;S.day+=29;!visitDeliver()")
        assert ev(f"S.day++;!!visitDeliver()&&S.visits[1].event==='{second}'"),ev("[svClock(),S.visits,S.rom]")
        assert ev("visitRead(true);save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!visitDeliver()&&S.visits.length===2")
    ev('closeModal();loadSave(JSON.parse(pre3b));render()')
    assert not errors,errors
    print('PASS 3B visits')
    # 3A: normal opening, synthetic late qi, real menu actions and failed breakthrough.
    ev("window.realRandom=Math.random;window.start3a=JSON.stringify(S);S.realm=1;S.stage=R().st.length-1;S.flags.explored=1;S.flags.xtPathSeen=1;S.xw=need()*.79;S.bag={};S.stones=0;render()")
    assert not ev('xtFoundation()')
    ev("S.xw=need();S.alch.xp=ALV[1];render()")
    panel('foundationSource','黑霧山脈')
    tap('#card [data-xtgo=field]')
    assert '百草谷' in p.inner_text('#card')
    ev("closeModal();S.stones=price('zjd');render()")
    panel('foundationShop','清河坊市')
    assert p.locator('[data-shop=pills][open]').count()
    ev("closeModal();S.stones=0;Object.assign(S.bag,RECIPES.find(r=>r.id==='zjd').mat);render()")
    panel('foundationPill','築基丹')
    ev("closeModal();S.bag.zjd=1;render()")
    panel('bag','築基丹')
    ev("closeModal();S.xj=15;Math.random=()=>.9999;render()")
    tap('#bBreak')
    tap('[data-m=btgo]')
    assert '無丹也能再試' in p.inner_text('#card')
    ev("closeModal();render()")
    panel('heal','療傷')
    ev('closeModal();render()')
    tap('[data-xtgo=foundationSkip]')
    assert ev("!xtFoundation()&&!!xtFoundation(true)")
    ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));questModal('guide')")
    assert p.locator('#card [data-xtgo=heal]').count() and not ev('xtFoundation()')
    ev("closeModal();S.inj=0;S.rf=0;S.visits=[];S.tn={};S.echoBook={}")
    print('PASS 3A guide')
    for j in range(4):
        ev("S.tn.v2_well={s:2,x:0,f:'d',h:[],d:svClock()-10};S.storyFollow=null;curArea=TOURS.find(a=>a.id==='north');curEv=svSeg('v2_well',3);renderEvent()")
        tap(f'[data-m=ch][data-i="{j}"]')
        assert ev("!!S.echoBook.v2_well")==(j==3)
    ev("curEv=svSeg('v2_well',4);renderEvent()")
    tap('[data-m=ch]:visible')
    assert ev("S.day+=6;!echoFor(curArea,null)")
    assert ev("S.day++;!echoFor(curArea,{pri:1})&&!echoFor(curArea,{tnSeg:2})")
    assert ev("S.tn.v2_school={s:3,x:0};!echoFor(curArea,null)")
    ev("S.tn.v2_school={s:4,x:1,d:svClock()-10};S.echoBook.v2_school={choice:ECHOES.v2_school.choice};S.shxFree=1")
    for n in (1,2):
        ev("tourGo(TOURS.indexOf(curArea))")
        assert ev("Object.values(S.echoBook).filter(v=>v.seen!=null).length")==n
        ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));curArea=TOURS.find(a=>a.id==='north')")
    assert not ev("echoFor(curArea,null)")
    print('PASS 3A well and school')
    ev("S.sex='f';S.flags.mowen=1;S.flags.lin={s:'saved',m:0};S.flags.su={ok:1};S.rom={mowen:{stg:3},lin:{stg:2,f:{praisedLamp:1}},su:{stg:2,f:{healedCold:1}}};S.visits=[{id:'mowen',event:'rain',state:'read',sent:0}]")
    assert ev("!visitDeliver()&&S.visits[0].confirmedDay===svClock()")
    assert ev("S.m+=2;S.day+=29;!visitDeliver()")
    assert ev("S.day++;!!visitDeliver()&&S.visits[1].event==='journey'")
    assert ev("S.rom.lin.f.tendedLamp=1;!visitDeliver()&&S.visits[2].event==='lamp'")
    assert ev("S.m++;!!visitDeliver()&&S.visits[1].state==='letter'")
    assert ev("S.m++;S.sex='m';!!visitDeliver()&&S.visits[3].event==='tea'")
    assert ev("S.m++;visitSync();save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));visitPending().length===3")
    for key in ['lin:lamp','su:tea','mowen:journey']:
        assert ev(f"visitRead(false,'{key}')")
    assert ev("!visitDeliver()&&!visitPending().length")
    ev("closeModal();Math.random=realRandom;loadSave(JSON.parse(start3a));render()")
    print('PASS 3A letters and queue')
    panel('rest','閉關')
    ev('closeModal();window.tmpR=Math.random;Math.random=()=>.9;seclude(120);Math.random=tmpR;render()')
    panel('break','衝關')
    ev('window.random0=Math.random;Math.random=()=>0.01')
    tap('[data-m=btgo]')
    ev('Math.random=random0;closeModal();render()')
    assert ev('S.realm')==1
    # Keep the event draw repeatable, but tap actual travel, choice and return buttons.
    ev('Math.random=()=>.9')
    tap('[data-a=tour]')
    tap('[data-m=place][data-id=east]')
    tap('[data-m=tourgo][data-i="0"]')
    tap('[data-m=ch]')
    tap('[data-m=close]')
    assert ev('S.practice.field>0&&!S.flags.explored&&!S.flags.xtPrep')
    ev('window.afterTour=JSON.stringify(S)')
    for claim in [None,'xtclaim','xtall']:
        if claim:
            ev('loadSave(JSON.parse(afterTour));closeModal();render()')
            assert ev('S.qdone={a:1,b:1,c:1};XIANTU_STEPS[1].ok()')
            tap('#mqBar')
            tap('[data-m=xtclaim][data-id=xt2]' if claim=='xtclaim' else '[data-m=xtall]')
            tap('#card [data-m=close]')
            ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
            assert ev('xtClaimed().xt2&&!S.flags.explored&&!!xtAdvice()')
        panel('field','外出歷練')
        tap('[data-m=close]')
        tap('[data-a=explore]')
        tap('[data-m=place][data-id=valley]')
        tap('[data-m=area][data-i="0"]')
        tap('[data-m=ch]')
        tap('[data-m=close]')
        assert ev("S.flags.explored&&S.flags.xtPrep&&!S.flags.xtTripPending&&!!$('xtAdvice').querySelector('[data-xtgo=skip]')")
    ev("Math.random=random0;S.qdone={}")
    ev("S.inj=5;S.bag={heal:1};render()")
    panel('bag','丹藥・靈果')
    assert p.locator('[data-bag=pills][open]').count()
    ev('closeModal();S.bag={};render()')
    panel('heal','痊癒')
    ev('S.stones=0;S.bag={herb:2}')
    tap('[data-m=healgo]')
    tap('[data-m=close]')
    assert ev('!hurt()&&S.flags.xtPrep')
    panel('pill','聚氣丹')
    assert p.locator('[data-m=brew]').first.is_enabled()
    ev('closeModal();S.bag={};render()')
    panel('rest','閉關')
    ev('closeModal();render()')
    tap('#xtAdvice [data-xtgo=skip]')
    ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
    assert not ev('xtAdvice()') and ev('!!xtAdvice(true)')
    tap('#mqBar')
    tap('#card [data-xtgo=field]')
    assert '外出歷練' in p.inner_text('#card')
    ev('closeModal();render()')
    assert not ev('xtAdvice()')
    for rng in [.99,.01]:
        ev("S.flags.xtPrep=true;S.bag={herb:2};S.stones=0;S.inj=0;render()")
        panel('pill','聚氣丹')
        ev(f'Math.random=()=>{rng}')
        tap('[data-m=brew]')
        ev('Math.random=random0')
        msg=p.inner_text('#buyPopMsg')
        assert ('炸爐' if rng>.5 else '成丹') in msg and '準備好了' not in msg, msg
        assert ev('!S.stones&&!has("herb")&&S.alch.xp>0')
        tap('#buyPopOk')
        tap('#card [data-m=close]')
        assert ev('!xtAdvice()&&S.alch.xp>0&&(pqCount("qi")>0)')==(rng<.5)
        assert not ev('xtAdvice()')
    assert not errors,errors
    print('PASS A')
    ev("closeModal();S.flags.xt={};S.qdone={};S.org=null;delete S.flags.xtPathSeen;render()")
    assert ev("XIANTU_STEPS.length===14&&!!xtPath()&&!xtAdvice()")
    tap('#xtAdvice [data-xtgo=pathSkip]')
    assert ev('!xtPath()&&!!xtPath(true)')
    for k,t in [('sect','宗門・書院'),('tour','下山遊歷')]:
        tap('#mqBar')
        tap('#card .xt-path summary')
        before=ev('JSON.stringify([S.stones,S.m,S.day,S.bag,S.qdone])')
        tap('#card [data-xtgo='+k+']')
        assert t in p.inner_text('#card') and before==ev('JSON.stringify([S.stones,S.m,S.day,S.bag,S.qdone])')
        tap('[data-m=close]')
        assert not ev("$('modal').open")  # V17.6.71：從指引進的頁面，關閉直接回首頁
    ev('delete S.flags.xtPathSeen;render()')
    p.locator('#xtAdvice .xt-path').scroll_into_view_if_needed()
    p.wait_for_function("window.inspectGame('!!S.flags.xtPathSeen')")
    ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
    assert ev('!xtPath()&&!!xtPath(true)')
    assert ev('S.qdone={a:1,b:1,c:1};!xtPath(true)')
    assert ev("S.qdone={};S.realm=2;!xtPath(true)")
    assert ev("S.realm=1;S.flags.xt.xt2=1;!xtPath(true)")
    assert ev("S.flags.xt={};S.flags.xtPrep=true;!xtPath(true)")
    ev('delete S.flags.xtPrep')
    print('PASS A2')
    echo3e={'v2_flood':(3,4),'v2_relief':(3,0),'v2_annals':(2,0,1)}
    echo3d={**echo3e,'v2_turtle':(1,0),'v2_salt':(1,0,2),'v2_coffin':(0,1,2)}
    for story in ['v2_school','v2_ferry','v2_lamp','v2_locust','v2_watch',*echo3d]:
        for variant in reversed(range(len(echo3d.get(story,(0,1))))):
            yes=variant==0
            ev(f"window.sid='{story}';S.tn={{}};S.storyCompleted={{}};S.echoBook={{}};S.stones=100;S.storyFollow=null;curArea=TOURS.find(a=>a.id===SV2[sid].a)")
            for n in range(1,5):
                ev(f'curEv=svSeg(sid,{n});renderEvent()')
                j=1 if yes and ev('ECHOES[sid].segment')==n else 0
                if story in ('v2_lamp','v2_locust','v2_watch'):
                    j={'v2_lamp':int(not yes),'v2_locust':int(yes),'v2_watch':1 if yes else 2}[story] if n==3 else 0
                    if n==4:j=int(p.locator('[data-m=ch]:visible').first.get_attribute('data-i'))
                if story in echo3d:
                    if n==2 and story in echo3e:j=1
                    if n==3:j=echo3d[story][variant]
                    if n==4:j=int(p.locator('[data-m=ch]:visible').first.get_attribute('data-i'))
                if story=='v2_ferry' and n==4: j=int(yes)
                tap(f'[data-m=ch][data-i="{j}"]')
                recorded=yes and n==ev('ECHOES[sid].segment')
                assert bool(p.locator('#card [data-m=echo]').count())==recorded
                if recorded:
                    result=p.inner_text('#card')
                    assert '已記入因果簿：'+ev('ECHOES[sid].choice') in result
                    tap('[data-m=echo]')
                    assert '未了' in p.inner_text('#card') and not ev("$('card').innerText.includes(ECHOES[sid].text)")
                    tap('[data-m=echoBack]')
                    assert result==p.inner_text('#card')
            assert ev('!!S.echoBook[sid]')==yes
            if not yes:
                assert ev('S.day+=7;!echoReady(sid)')
                continue
            assert ev('S.day+=6;!echoReady(sid)')
            assert ev('S.day++;echoReady(sid)&&!echoFor(curArea,{pri:1})&&!echoFor(curArea,{tnSeg:2})')
            past_family()
            ev('S.evT={};Math.random=()=>.99;S.shxFree=1;tourGo(TOURS.indexOf(curArea));Math.random=random0;save()')
            assert ev('Object.keys(S.echoBook).length===1&&S.echoBook[sid].seen!=null')
            assert '已補記回音' in p.inner_text('#card') and '已記入因果簿' not in p.inner_text('#card')
            ev('loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));tnDetail(sid)')
            tap('[data-m=echo]')
            assert ev("!echoReady(sid)&&$('card').innerText.includes(ECHOES[sid].text)")
            ev('closeModal()')
    assert not errors,errors
    print('PASS B')
    for flag,j,last in [('a',0,0),('a',1,1),('h',3,0),('h',2,2)]:
        ev(f"""window.sid='v2_mason';S.storyCompleted={{}};S.tn={{v2_mason:{{s:2,x:0,f:'{flag}',h:[],d:svClock()-10}}}};S.echoBook={{}};S.storyFollow=null;curArea=TOURS.find(a=>a.id==='home');Math.random=()=>.99;curEv=svSeg(sid,3);renderEvent()""")
        tap(f'[data-m=ch][data-i="{j}"]')
        assert not ev('S.echoBook[sid]')
        ev("curEv=svSeg(sid,4);renderEvent()")
        tap(f'[data-m=ch][data-i="{last}"]')
        assert ev('!!S.echoBook[sid]')==(last==2)
        assert bool(p.locator('[data-m=echo]').count())==(last==2)
    tap('[data-m=echo]')
    assert '石紋' not in p.inner_text('#card')
    tap('[data-m=echoBack]')
    assert ev("S.day+=6;!echoFor(curArea,null)")
    assert ev("S.day++;!echoFor(curArea,{pri:1})&&!echoFor(curArea,{tnSeg:2})")
    assert ev("S.stRun=0;S.tn.v2_locust={s:1,x:0,d:-99,v:1};!echoFor(curArea,null)")
    past_family()
    assert ev("delete S.tn.v2_locust;echoFor(curArea,null)===sid")
    snap='JSON.stringify([S.bag,S.xw,S.stones,S.karma,S.fame])'
    before=ev(snap)
    ev("S.shxFree=1;tourGo(TOURS.indexOf(curArea));Math.random=random0;save()")
    assert before==ev(snap) and '石紋' in p.inner_text('#card')
    tap('[data-m=echo]')
    assert '已親眼看到回音' in p.inner_text('#card')
    ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal()")
    assert ev("Object.keys(S.echoBook).length===1&&!echoReady(sid)")
    ev("delete S.echoBook;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal()")
    assert not ev("echoReady(sid)")
    print('PASS B2')
    ev("S.sex='m';S.flags.huamian=1;S.fav.huamian=90;curArea=AREAS[0];S.storyFollow=null;notes=[]")
    for sex,stage,flags,reason in [('f',2,3,''),('m',1,3,''),('m',2,0,''),('m',2,1,'sprout'),('m',3,2,'moon'),('m',3,3,'sprout')]:
        ev(f"curArea=AREAS[0];S.sex='{sex}';S.visits=[];S.rom??={{}};S.rom.huamian={{tr:80,stg:{stage},f:{{plantedSeeds:{flags&1},moonWatch:{flags&2}}}}};visitSync()")
        ev("showResult('主線',{main:true})")
        assert '口信' not in p.inner_text('#card')
        ev("showResult('歷練');save()")
        assert ev("S.visits[0]?.reason||''")==reason
        if not reason: continue
        assert '洞府外有人留了口信' in p.inner_text('#card')
        ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));curArea=AREAS[0];showResult('繼續')")
        assert '口信' not in p.inner_text('#card')
        snap="JSON.stringify([S.rom,S.fav,S.stones,S.xw,S.bag])"
        before=ev(snap)
        if flags==2:
            ev('S.m++;relModal()')
            tap('[data-m=visitRead]')
            assert '好好睡' in p.inner_text('#card')
        else:
            tap('[data-m=close]')
            assert '嫩芽' in p.inner_text('#card')
        assert before==ev(snap)
        ev('save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))))')
        assert ev("S.visits.length===1&&S.visits[0].state==='read'&&!visitDeliver()")
    assert ev("S.visits=[{id:'fixture',event:'prior',state:'waiting',sent:svClock()}];!visitDeliver()&&S.visits.length===2")
    assert ev("S.m++;!!visitDeliver()&&S.visits[0].state==='letter'")
    ev("propose('huamian')")
    assert ev("S.dao?.id==='huamian'")
    assert not errors,errors
    print('PASS C')
    ev("closeModal();S.visits=[];S.rom.huamian.f={plantedSeeds:1};visitDeliver();S.day+=4;visitRead(true);closeModal()")
    assert ev("S.visits[0].readDay===svClock()&&S.visits[0].readVia==='meet'&&S.visits[0].sent===svClock()-4")
    assert ev("S.m+=2;!visitDeliver()&&S.visits.length===1")
    assert ev("S.day+=29;!visitDeliver();S.visits.length===1")
    assert ev("S.day++;!!visitDeliver()&&S.visits[1].reason==='bud'&&!visitDeliver()")
    before=ev(snap)
    ev('visitRead(true)')
    assert '藥廬' in p.inner_text('#card') and '嫩芽' in p.inner_text('#card')
    assert before==ev(snap)
    ev("closeModal();S.dao=null;S.rom.huamian.stg=3;S.m+=5;save()")
    assert ev("!visitDeliver()&&S.visits.length===2")
    for via,reason in [('meet','moon'),('letter','sprout'),('unknown','sprout')]:
        ev(f"""S.visits=[{{id:'huamian',event:'spring',reason:'{reason}',state:'read',sent:svClock()-999}}];
            if('{via}'!=='unknown')Object.assign(S.visits[0],{{readDay:svClock(),readVia:'{via}'}});
            loadSave(JSON.parse(JSON.stringify(S)));closeModal()""")
        assert ev('!visitDeliver()')
        if via=='unknown':
            assert ev("S.visits[0].confirmedDay===svClock()&&!('readDay' in S.visits[0])&&!('readVia' in S.visits[0])")
        assert ev("S.m+=2;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));!visitDeliver()")
        assert ev("S.m++;!!visitDeliver()&&S.visits[1].reason==='season'")
        ev("visitRead(true)")
        assert '藥廬' in p.inner_text('#card') and not any(x in p.inner_text('#card') for x in ['嫩芽','花開','任命'])
        ev('closeModal()')
    ev("S.visits=[];S.rom.huamian.stg=1;S.flags.mowen=1;S.rom.mowen={stg:2,tr:60,f:{visitedGrave:1}}")
    assert ev("!visitDeliver();S.visits.length===0")
    assert ev("S.sex='f';S.rom.mowen.f={};!visitDeliver()")
    assert ev("S.rom.mowen.f.visitedGrave=1;S.rom.mowen.stg=1;!visitDeliver()")
    ev("S.rom.mowen.stg=2;loadSave(JSON.parse(JSON.stringify(S)));closeModal()")
    assert ev("S.visits.length===1&&S.visits[0].id==='mowen'&&!!visitDeliver()")
    before=ev(snap)
    ev('visitRead(true)')
    assert '下次下雨，換我撐傘' in p.inner_text('#card') and before==ev(snap)
    # 異性條件互斥，以合成的已送達來訪驗跨角色遞補；不修改資格函式。
    ev("closeModal();S.visits=[{id:'huamian',event:'spring',state:'waiting',sent:svClock(),reason:'sprout'}];visitSync()")
    assert ev("S.visits[1].id==='mowen'&&S.visits[1].state==='queued'&&!visitDeliver()")
    assert ev("S.day+=29;!visitDeliver()")
    assert ev("S.day++;!!visitDeliver()&&S.visits[0].state==='letter'&&S.visits[1].state==='waiting'")
    ev("S.m+=3;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));relModal()")
    assert p.locator('[data-m=visitRead]').count()==2
    before=ev(snap)
    for key,word in [('mowen:rain','撐傘'),('huamian:spring','嫩芽')]:
        tap(f'[data-m=visitRead][data-id="{key}"]')
        assert word in p.inner_text('#card')
        tap('[data-m=rlist]')
    assert before==ev(snap)
    assert ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));S.visits.length===2&&S.visits.every(v=>v.state==='read'&&v.readVia==='letter')&&!visitDeliver()")
    ev("S.sex='m';S.rom.huamian.stg=3;closeModal()")
    print('PASS C2')
    # Reopen the guide after a skip, and verify existing claim records survive.
    ev("closeModal();S.org=null;S.flags.xt={};S.flags.explored=1;S.qdone={};S.inj=0;OH.xtclaim('xt1')")
    assert ev("!XIANTU_STEPS[1].ok()&&!!$('card').querySelector('[data-xtgo=field]')")
    assert ev("window.coins=S.stones;OH.xtclaim('xt1');S.stones===coins")
    ev("closeModal();S.qdone={a:1,b:1,c:1};S.flags.xt.xt2=1;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));render()")
    assert ev("!xtAdvice()&&!$('mqTxt').innerText.includes('宗門試煉')&&xtClaimed().xt1&&XIANTU_STEPS[1].ok()")
    ev("delete S.flags.explored;delete S.flags.xtTripPending;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
    assert ev("xtClaimed().xt2&&!xtAdvice()")
    ev("delete S.echoBook;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));tnDetail('v2_ferry')")
    assert ev("!S.echoBook&&!$('card').innerText.includes('相關往事')")
    ev("S.echoBook={v2_ferry:{choice:ECHOES.v2_ferry.choice,day:1}};S.flags.xtPrep=true;S.dead=true;deathModal()")
    tap('[data-m=reborn]')
    tap('[data-m=begin]')
    assert ev('!S.visits&&!S.echoBook&&!S.flags.xtPrep&&!S.flags.xt?.xt1')
    assert not errors,errors
    print('PASS legacy claims, no inferred choice, rebirth')
