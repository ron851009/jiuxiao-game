"""戰鬥沉浸版。python tests/battle_ui.py [--screens <空目錄>]。只在隔離頁設定合成角色。"""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://jiuxiao-test.pages.dev/'
ANCHOR = 'function startBattle(j,fe){'
SUPPLIES = 'huo:2,lei:2,tl:2,fy:2,dun:3,heal:3'
PET = "S.pets=[{sp:'fox',u:'fox',act:1,st:0,lv:2,loy:95,y:1}]"
PAN = "Object.assign(S.bag,{zp1:2,zp2:2,zp3:2,zp4:2,zp5:1})"


def run(browser, screens):
    html = (ROOT/'index.html').read_text()
    assert html.count(ANCHOR) == 1
    html = html.replace('var COVER_ON=true', 'var COVER_ON=false').replace(ANCHOR, 'window.qa=s=>eval(s);'+ANCHOR)
    ctx = browser.new_context(viewport=dict(width=390, height=844), device_scale_factor=2,
                              has_touch=True, is_mobile=True, service_workers='block')
    def serve(r):
        u = r.request.url.split('?')[0]
        f = ROOT / u[len(URL):]
        if u == URL:
            r.fulfill(body=html, content_type='text/html; charset=utf-8')
        elif u.startswith(URL) and f.is_file():
            r.fulfill(path=str(f))
        else:
            r.abort()
    ctx.route('**/*', serve)
    p = ctx.new_page()
    errors = []
    p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',str(e))))
    p.set_default_timeout(7000)
    p.set_default_navigation_timeout(50000)
    p.add_locator_handler(p.get_by_role('dialog', name='備份提醒'), lambda d:d.get_by_text('之後再說').click())
    p.add_init_script('let seed=27;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)')
    p.goto(URL)
    def ev(expr):
        return p.evaluate('s=>qa(s)',expr)
    def do(expr):
        ev(expr+';0')
    def check(ok,msg):
        assert ok, (msg, errors, p.locator('#card').inner_text()[:220])
        print('PASS',msg,flush=True)
    def tap(q):
        # 合成角色直接切場時同樣遵守原有的戰後防連按時間。
        p.wait_for_function("qa('Date.now()-pgLock>450')")
        p.locator(q).first.tap()
    def select(key):
        tap('#card [data-du="'+key+'"]')
        expect(p.locator('.du-sheet')).to_be_visible()
    def back():
        tap('.du-sheet header button')
        expect(p.locator('.du-sheet')).not_to_be_visible()
    def act(key):
        tap('#card [data-m=ba][data-id="'+key+'"]')
    def setup(extra=''):
        do("BT=TB=curEv=curArea=null;closeModal();S=Object.assign(newChar('雲霽'),{race:'ren',sex:'m',realm:2,stage:1,stones:8000,m:600,age:792,xw:20,fate:{id:'free'},flags:{explored:1,su:1},gd:{b:{}},bag:{"+SUPPLIES+"}});creating=false;delete S.needMode;delete S.unl;S.gf='qingyuan';log('遊歷山川');h2Hide();"+extra+";render();save()")
    def bear(extra=''):
        setup(extra)
        tap('#h2 [data-h=explore]')
        tap('#card [data-m=place][data-id=valley]')
        tap('#card [data-m=gdopen]')
        tap('#card [data-m=gdgo][data-id="valley:0"]')
        tap('#card [data-m=ch]')
        expect(p.locator('.duel .main')).to_be_visible()
    def snap(name):
        if screens:
            p.wait_for_timeout(500)
            p.screenshot(path=screens/(name+'.png'))
    def box():
        return ev("""(()=>{const c=$('card'),r=q=>c.querySelector(q).getBoundingClientRect();
            const a=r('.pg-hd'),b=r('.du-intent'),d=r('.pg-dock');
            return [c.clientWidth>=c.scrollWidth-1,c.clientHeight>=c.scrollHeight-1,
            a.bottom<b.top,d.top>=0,d.bottom<=innerHeight+1,r('.pg-hd .foe').width>=a.width*.78,
            ...[...c.querySelectorAll('.pg-dock button')].map(x=>{
              const t=x.getBoundingClientRect();return t.height>=43&&t.width>=43&&t.top>=0&&t.left>=0&&t.right<=innerWidth+1&&t.bottom<=innerHeight+1&&x.scrollWidth<=x.clientWidth+1})]})()""")
    def fit(label):
        v=box()
        if not all(v):
            print('layout',ev("[...document.querySelectorAll('.pg-dock button')].map(x=>[x.className||x.dataset.id||x.dataset.du,x.clientWidth,x.scrollWidth,x.offsetHeight,x.getBoundingClientRect().y])"))
        check(all(v),label+' 畫面、戰況及操作區 '+str([i for i,x in enumerate(v) if not x]))
    def viewport(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(90)
    # 先從歷練入口開啟、檢查選單不花費、重開後回到同一戰況。
    bear()
    check(ev("BT.turn===0&&BT.gd.id==='valley'&&!!document.querySelector('[data-id=quick]')"),'從百草谷進場')
    fit('390×844')
    snap('01-基礎')
    before=ev("JSON.stringify([S.bag,BT,localStorage])")
    for cat in ['log','gx','flee','pill','talisman']:
        select(cat)
        if cat=='gx':
            snap('02-守關技')
        if cat=='log':
            expect(p.locator('.du-sheet .blog')).to_contain_text('勝算')
        back()
        check(before==ev("JSON.stringify([S.bag,BT,localStorage])"),cat+' 開關不扣回合、不花材料、不寫檔')
    select('gx')
    act('gx')
    check(ev("BT.turn===1&&BT.gd.used===1&&!document.querySelector('[data-id=quick]')"),'守關技與首回合速戰收起')
    p.reload()
    expect(p.locator('[data-du=gx]')).to_be_disabled()
    check(ev('BT.turn===1&&BT.gd.used===1'),'存讀檔保留守關技已用')
    # 真實出擊與消耗
    bear(PET)
    snap('03-靈寵')
    select('pet')
    act('pet')
    expect(p.locator('[data-du=pet]')).to_be_disabled()
    check(ev('BT.petUsed===1&&BT.turn===1'),'靈寵一次')
    p.reload()
    expect(p.locator('[data-du=pet]')).to_be_disabled()
    check(ev('BT.petUsed===1&&BT.turn===1'),'讀檔不重置靈寵')
    bear(PAN)
    select('pan')
    check(p.locator('[data-id="z:zp5"]').count()==0,'非禁制不顯示破禁陣')
    act('z:zp3')
    check(ev("BT.turn===1&&BT.shou===2&&S.bag.zp3===1"),'守陣與實際回合')
    snap('04-守陣')
    bear(PET+';'+PAN)
    do("BT.intent={k:'charge',d:fk().ints[1]};renderBattle()")
    def advice(action,phrase):
        check(ev("document.querySelector('.main .go').dataset.id")==action and
              phrase in p.locator('.du-intent').inner_text(),phrase+' 推薦 '+action)
    advice('atk','下回合重擊')
    snap('08-蓄力')
    before=ev("JSON.stringify([S.bag,BT,localStorage])")
    for cat in ['pan','pet','pill','talisman','gx']:
        select(cat)
        back()
        check(before==ev("JSON.stringify([S.bag,BT,localStorage])"),cat+' 返回不動背包、戰況及存檔')
    select('pan')
    act('z:zp2')
    check(ev('BT.sha===3&&S.bag.zp2===1'),'殺陣一回合')
    check(ev("BT.intent.k==='smash'&&BT.hp===100&&BT.turn===1"),'蓄力不扣血，次回合才重擊')
    advice('def','本回合重擊將至')
    expect(p.locator('.du-line')).to_contain_text('上回戰報')
    snap('05-靈寵與陣法')
    viewport(320,568)
    fit('窄版重擊')
    snap('09-窄螢幕')
    viewport(844,390)
    fit('橫向重擊')
    snap('10-橫向')
    viewport(390,844)
    select('log')
    expect(p.locator('.du-report')).to_contain_text('殺陣運轉')
    snap('06-戰報')
    back()
    # 固定後續測試的血量，避免殺陣或符籙會心一擊提前結束戰鬥。
    do('BT.ehp=BT.emhp=1000;BT.hp=100;renderBattle()')
    select('talisman')
    act('t:huo')
    check(ev("BT.turn===2&&BT.sha===2&&S.bag.huo===1"),'符籙只扣一張')
    for key,stun,action,phrase in [('charge',0,'atk','下回合重擊'),('smash',0,'def','本回合重擊將至'),
                                  ('smash',1,'atk','困敵陣'),('guard',0,'atk','正在防守'),('atk',0,'atk','即將進攻')]:
        do("BT.stun="+str(stun)+";BT.intent={k:'"+key+"',d:''};renderBattle()")
        advice(action,phrase)
    # 長招式、相剋、全部陣法、同行者、窄螢幕、橫向、無動態和高對比。
    do("S.gf='chiyang';BT.el=KE.火;BT.ally={n:'柳青禾',v:'揮劍',hits:0};Object.assign(BT,{shou:2,sha:3,yin:2,stun:1,mp:16});renderBattle()")
    expect(p.locator('.main [data-id=skill]')).to_be_disabled()
    check('赤陽焚天掌' in p.locator('.main').inner_text() and '柳青禾' in p.locator('.du-self').inner_text(),'鬥技名稱與同行者')
    select('pan')
    check('守陣 2 回合' in p.locator('.du-sheet').inner_text(),'陣法多開可查各自回合')
    back()
    for w,h in [(320,568),(568,320),(844,390),(390,844),(360,740),(430,932)]:
        viewport(w,h)
        fit(str((w,h)))
    viewport(390,844)
    p.emulate_media(reduced_motion='reduce',contrast='more')
    do("Object.assign(BT,{intent:{k:'smash',d:fk().smash},stun:0,mp:60,sha:0,yin:0});renderBattle()")
    check(ev("document.querySelector('.main .go').dataset.id==='def'&&matchMedia('(prefers-reduced-motion:reduce)').matches"),'重擊建議防禦與低動態')
    for w,h in [(390,844),(844,390),(320,568),(568,320)]:
        viewport(w,h)
        do("document.documentElement.style.cssText+=';--safe-top:'+ (innerWidth<380?'10px':'26px')+';--safe-bot:16px;--safe-l:20px;--safe-r:20px;font-size:20px'")
        fit('安全區 '+str((w,h)))
    do("document.documentElement.removeAttribute('style')")
    p.emulate_media(reduced_motion='reduce',contrast='no-preference')
    viewport(390,844)
    # 撤退、速戰、普通怪、大比和不可逃跑。
    select('flee')
    act('dun')
    check(ev('!BT&&S.bag.dun===2'),'遁地符成功')
    bear()
    act('quick')
    check(ev('!BT'),'速戰完成')
    setup()
    do("curArea=AREAS.find(a=>a.id==='mist');curEv=EVENTS.find(e=>e.a==='mist'&&String(e.t).includes('三頭妖狼'));startBattle(0,{e:3})")
    snap('07-普通妖狼')
    check(ev("document.querySelector('.duel .pg-art').style.backgroundImage.includes('mist.webp')"),'一般戰鬥保留黑霧場景')
    do("curEv={...curEv,noDun:1};renderBattle()")
    check(p.locator('[data-id=flee],[data-id=dun],[data-id=yield],[data-du=flee]').count()==0,'禁止逃跑無法撤退')
    do("BT.name='地宮禁制';S.bag.zp5=1;renderBattle()")
    select('pan')
    expect(p.locator('[data-id="z:zp5"]')).to_be_visible()
    back()
    for org,loc in [('sect','宗門大比'),('academy','書院大賽')]:
        setup("S.org={t:'"+org+"',sid:'qingyun',r:1,guest:0,c:900,m0:0,joined:0,strike:0,best:0,earned:500,paid:20,db:{r:0}};dabiRound()")
        tap('#card [data-m=ch]')
        check(loc in p.locator('.pg-hd').inner_text() and p.locator('[data-id=flee],[data-id=dun],[data-id="t:fy"]').count()==0,loc+' 禁遁禁封妖')
        act('yield')
        check(ev('!BT&&S.org.db.done===1&&S.bag.dun===3'),loc+' 認輸')
    # 守關技長名原會蓋到速戰。用實際觸控測試，瀏覽器有時會把空白點位吸到旁邊的按鈕。
    for guard,realm,route in [
        ('huashen',5,['#h2 [data-h=break]']),
        ('ruin',3,['#h2 [data-h=explore]','#card [data-m=place][data-id=ruin]'])
    ]:
        viewport(360,740)
        setup(PET+';'+PAN+f";S.realm={realm};S.stage=3;S.xj=80;S.law={{fire:1}};S.xw=need();S.stones=99999")
        for target in route+['#card [data-m=gdopen]',f'#card [data-m=gdgo][data-id="{guard}:0"]','#card [data-m=ch]']:
            tap(target)
        expect(p.locator('.duel .main')).to_be_visible()
        check(ev(f"BT.gd.id==='{guard}'&&BT.turn===0"),guard+' 進入第一難度')
        before=ev("JSON.stringify([S.bag,BT,localStorage])")
        for y in [703,709]:
            p.touchscreen.tap(306,y)
            p.wait_for_timeout(150)
            check(before==ev("JSON.stringify([S.bag,BT,localStorage])") and not p.locator('.du-sheet').is_visible(),guard+f' 舊誤觸點 306,{y}')
        for w,h in [(360,740),(320,568),(568,320),(320,480),(480,320)]:
            viewport(w,h)
            fit(guard+str((w,h)))
            rect=p.locator('[data-du=gx]').bounding_box()
            quick=p.locator('[data-id=quick]').bounding_box()
            assert quick['y']>=rect['y']+rect['height']+6
            p.touchscreen.tap(rect['x']+rect['width']/2,rect['y']+rect['height']-3)
            for field in ['t','s']:
                expect(p.locator('.du-sheet [data-id=gx]')).to_contain_text(ev('GUARD[BT.gd.id].act.'+field))
            back()
        select('talisman')
        for w,h in [(320,480),(480,320),(320,568),(568,320)]:
            viewport(w,h)
            check(p.locator('.du-sheet').evaluate("""sheet=>{
                const view=sheet.querySelector('.du-view:not([hidden])');
                view.scrollTop=view.scrollHeight;
                const btn=view.lastElementChild,r=btn.getBoundingClientRect();
                return Math.abs(sheet.getBoundingClientRect().bottom-innerHeight)<1 &&
                  document.elementFromPoint(r.x+r.width/2,r.bottom-3)?.closest('button')===btn;
            }"""),guard+str((w,h))+' 面板貼底、末項可點')
        back()
        check(before==ev("JSON.stringify([S.bag,BT,localStorage])"),guard+' 旋轉與返回不費回合')
        select('gx')
        act('gx')
        expect(p.locator('[data-du=gx]')).to_be_disabled()
        check(ev("BT.turn===1&&BT.gd.used===1&&!document.querySelector('[data-id=quick]')"),guard+' 出招一次、收起速戰')
        fit(guard+' 守關技已用')
    viewport(390,844)
    # 耗材、傷勢與舊存檔：重開活動中的戰局，依結算後的角色資料比對。
    for w,h in [(360,640),(390,844),(640,360)]:
        viewport(w,h)
        bear("S.bag={fy:1,heal:1,zp3:1}")
        do("BT.ehp=180;BT.eMax=180;BT.intent.k='charge';renderBattle()")
        def slots():return p.locator('.its button,.main button').evaluate_all('arr=>arr.map(b=>{let r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})')
        initial=slots()
        select('talisman');act('t:fy')
        expect(p.locator('[data-du=talisman]')).to_be_disabled()
        check(initial==slots() and ev("BT.log.some(x=>x.includes('造成'+(180-BT.ehp)+'點傷害'))"),'封妖符與按鈕位置 '+str(w))
        do("BT.intent.k='charge';BT.hp=99.7;renderBattle()")
        select('pill');act('pill')
        check(ev("BT.log.some(x=>x.includes('回復0點生命'))") and slots()==initial,'回春丹滿血及位置')
        do("BT.intent.k='charge';renderBattle()")
        select('pan');act('z:zp3')
        check(initial==slots(),'陣盤運轉仍保留格')
        p.reload();expect(p.locator('[data-du=talisman]')).to_be_disabled()
        check(initial==slots(),'重開後位置')
        fit('用盡')
    do("window.pre111Random=Math.random;Math.random=()=>.61")
    bear("S.bag={heal:1};")
    check(ev("""(()=>{for(let i=0;i<50;i++){
        const hp=90.02+i/100;BT.hp=hp;BT.intent.k='atk';BT.log=[];battleAct('def');
        const shown=Math.round(hp)-Math.round(BT.hp);
        if(shown&&!BT.log.some(t=>t.includes('受到'+shown+'點傷害')))return false;
    }return true})()"""),'連續50回合敵方傷害與血條差額一致')
    for old in [0,1]:
        setup("S.m=24;S.age=216;S.realm=1;S.stage=0;S.inj=0;S.tn={v2_mason:{s:1,m:23,d:svClock()-9,x:0,h:[],f:'a'}};S.evT={home:{n:1,thread:'v2_mason',turn:0,i:{},c:{}}};S.rc=1")
        tap('#h2 [data-h=tour]');tap('#card [data-m=place][data-id=home]');tap('#card [data-m=tourgo]')
        check(ev("curEv.id==='tn_v2_mason_2'"),'石匠後山')
        tap('#card [data-m=ch][data-i="0"]')
        if old:do("delete BT.injBefore;save()")
        p.reload()
        expect(p.locator('.duel .main')).to_be_visible()
        do("Math.random=()=>.9999")
        act('quick')
        inj=ev("S.inj")

        check(inj>0 and ('要養 '+str(inj)+' 個月') in p.locator('#card').inner_text(),'戰中重開負傷 '+str(old))
        p.reload();check(ev("!BT&&S.inj")==inj,'重讀不重算')
    check(not errors,'無腳本錯誤')
    ctx.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--screens',type=Path)
    args=ap.parse_args()
    if args.screens:
        args.screens.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch()
        run(b,args.screens)
        b.close()
