"""V17.6.77 橫式場景圖：九幽主線、仙道階靈物、法則。從儲存庫根目錄執行 python tests/scene_art.py"""
import json
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://ron851009.github.io/jiuxiao-game/'
ANCHOR = 'function startBattle(j,fe){'


def check(ok, label):
    if not ok:
        raise AssertionError(label)
    print('PASS', label, flush=True)


def run(browser, width, height):
    print(f'--- {width}x{height} ---', flush=True)
    html = (ROOT / 'index.html').read_text(encoding='utf8').replace('var COVER_ON=true', 'var COVER_ON=false')
    assert html.count(ANCHOR) == 1
    html = html.replace(ANCHOR, 'window.__ev=s=>eval(s);' + ANCHOR)
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, service_workers='block')

    def serve(route):
        u = route.request.url
        f = ROOT / u.replace(URL, '')
        if u == URL:
            route.fulfill(body=html, content_type='text/html; charset=utf-8')
        elif u.startswith(URL) and f.is_file():
            route.fulfill(path=str(f))
        else:
            route.abort()
    ctx.route('**/*', serve)
    ctx.add_init_script('let seed=11;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);')
    p = ctx.new_page()
    p.set_default_timeout(5000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)
    p.wait_for_timeout(400)
    ev = lambda js: p.evaluate('js=>window.__ev(js)', js)
    ART = "($('card').querySelector('.pg-art.ls')?.style.getPropertyValue('--ls').match(/img\\/(.+)\\.jpg/)||[])[1]||''"

    def go(js):
        ev(js + ';0')
        p.wait_for_timeout(40)

    def char(extra=''):
        ev("mileQ=[];mileBack=null;BT=TB=null;creating=false;closeModal();S=newChar('測');Object.assign(S,{sex:'m',race:'ren',realm:6,stage:2,gg:9,xj:95,stones:99999,m:600,age:400,bag:{calm:2,hus:2,heal:3},law:{star:1},base:3});"
           "S.fate={id:'free',done:true,mail:null,hist:[],nextDailyM:9999999};Object.assign(S.flags,{explored:1,jyHeart:1,jyHeartGone:1,jyHeart2:'t'});"
           "for(const [t,s] of [['jian','wpn'],['jia','arm']]){const a=mkArt(t,6,0);a.lv=9;S.arts.push(a);S.eq[s]=a.u}"
           "Object.assign(getJy(),{act:3,clues:['stele','scroll','key']});" + extra + ';render();0')

    def fits(label, scroll=False):
        r = ev("""(()=>{const c=$('card'),q=s=>c.querySelector(s)?.getBoundingClientRect(),a=q('.pg-art i'),h=q('.pg-hd h2'),d=q('.pg-dock'),y=c.querySelector('.pg-say');
          return {img:a&&a.width>=innerWidth-1&&a.top<=0&&a.height>=56,hp:Math.round(a.height/innerHeight*100),over:a&&h&&(c.classList.contains("duel")?h.top>=a.top&&h.bottom<=a.bottom&&h.bottom<y.getBoundingClientRect().top:a.bottom<=h.top+30),dock:d&&Math.abs(d.bottom-innerHeight)<2,in:h&&h.left>=0&&h.right<=innerWidth+1,x:c.scrollWidth<=c.clientWidth+1,s:c.scrollHeight-c.clientHeight,t:y.scrollHeight-y.clientHeight}})()""")
        check(r['hp'] <= 62 and r['img'] and r['over'] and r['dock'] and r['in'] and r['x'] and r['s'] <= 1 and (scroll or r['t'] <= 1), f'{label} 圖滿寬、標題在正確區域、按鈕在底部、不捲動 {r}')

    def art(want, label):
        got = ev(ART)
        check(got == want, f'{label}：{want or "照舊"}（{got}）')
        if want:
            check((ROOT / 'img' / (want + '.jpg')).is_file(), f'{label} 圖檔存在')

    at = lambda a: f"AREAS.find(x=>x.id==='{a}')"
    FL = {'jy_yinbing': 'a'}
    story = lambda t, n: f"(S.tn??={{}}).{t}={{s:{n - 1},x:0,f:'{FL.get(t, str())}',h:[],m:S.m,d:0,v:0}};S.jyTrip={{L:4,pre:[],lowXj:false}};showEvent({at('jiuyou')},EVENTS.find(e=>e.id==='tn_{t}_{n}'))"

    # 九幽
    char()
    go(f"jyEntryModal(AREAS.indexOf({at('jiuyou')}))")
    art('jiuyou/01-jiuyou-gate', '九幽選路頁')
    fits('九幽選路頁')
    check(ev("$('card').querySelectorAll('.pg-dock [data-m=jygo]').length") == 2, '選路按鈕都在底部')
    go("OH.jyt('calm')")
    check(ev("jyOpt.calm") == 1 and '已選' in ev("$('card').innerText"), '出發準備可以切換')
    art('jiuyou/01-jiuyou-gate', '切換後')
    go("$('card').querySelector('[data-m=area0]').click()")
    check(ev("$('card').querySelector('.pg-art.ls')===null"), '回去後不留圖')
    W = {('jy_youming', 1): '01-jiuyou-gate', ('jy_youming', 2): '02-youming-city', ('jy_youming', 3): '02-youming-city', ('jy_youming', 4): '02-youming-city',
         ('jy_jiexin', 1): '04-jiexin-heart', ('jy_jiexin', 2): '04-jiexin-heart', ('jy_jiexin', 3): '04-jiexin-heart',
         ('jy_boss', 1): '10-lord-hall', ('jy_boss', 2): '10-lord-hall', ('jy_boss', 3): '11-lord-defeated',
         ('jy_lord', 1): '17-three-generals', ('jy_lord', 2): '18-sect-army', ('jy_lord', 3): '19-guide-lantern', ('jy_lord', 4): '20-city-crowd',
         **{('jy_cunzi', i): '12-broken-stele' for i in (1, 2, 3, 4)}, **{('jy_canbei', i): '12-broken-stele' for i in (1, 2, 3)},
         **{('jy_yinbing', i): '13-bone-field' for i in (1, 2, 3)}, **{('jy_mojiang', i): '13-bone-field' for i in (1, 2, 3)}, **{('jy_shoumen', i): '13-bone-field' for i in (1, 2, 3, 4)}}
    for (t, n), w in W.items():
        char()
        go(story(t, n))
        art(w and 'jiuyou/' + w, f'{t} 第 {n} 段')
        if w:
            fits(f'{t} 第 {n} 段')
    for i in ev("EVENTS.filter(e=>e.a==='jiuyou'&&!e.tnId&&!e.gd&&e.L).map(e=>[e.id,e.L])"):
        char()
        go(f"showEvent({at('jiuyou')},EVENTS.find(e=>e.id==='{i[0]}'))")
        if ev("!!curEv"):
            art({1: 'jiuyou/12-broken-stele', 2: 'jiuyou/13-bone-field', 3: 'jiuyou/02-youming-city'}[i[1]], f'九幽事件 {i[0]}（第 {i[1]} 層）')
    char()
    go(story('jy_boss', 2))
    go("choose(0)")
    check(ev("!!BT"), '決戰進入戰鬥')
    art('jiuyou/06-final-battle', '決戰戰鬥頁')
    fits('決戰戰鬥頁')
    for k, (key, w) in enumerate([('seal', '07-ending-seal'), ('break', '08-ending-destroy'), ('lord', '09-ending-throne')]):
        char()
        go(story('jy_boss', 3))
        art('jiuyou/11-lord-defeated', '抉擇頁')
        go(f'choose({k})')
        check(ev('S.flags.jyEnd') == key, f'結局 {key}')
        art('jiuyou/' + w, f'結局 {key}')
        fits(f'結局 {key}')
        check(ev("!!$('card').querySelector('.pg-dock [data-m=jystay]')&&!!$('card').querySelector('.pg-dock [data-m=yuanask]')"), '兩個結局按鈕都在')
        go("$('card').querySelector('[data-m=yuanask]').click()")
        check(ev("!S.dead&&!!$('card').querySelector('[data-m=yuanman]')&&/無法復原/.test($('card').innerText)"), '坐化前先確認')
        go("$('card').querySelector('[data-m=yuanno]').click()")
        check(ev("!S.dead&&!!S.jyPend&&!!$('card').querySelector('.pg-dock [data-m=jystay]')&&!!$('card').querySelector('.pg-dock [data-m=yuanask]')"), '再想想回到結局，什麼都沒變')
        art('jiuyou/' + w, f'返回結局 {key}')
        go("$('card').querySelector('[data-m=jystay]').click()")
        go(f"showEvent({at('valley')},EVENTS.find(e=>e.a==='valley'&&!e.beast&&!e.tnId&&!e.gd))")
        art('', '下一個事件不沿用結局圖')
    # 任務「九幽之謎」的三種終局
    for key, w in (('seal', '14-ascend-gate'), ('devour', '15-demon-form'), ('dao', '16-companion-star')):
        char("S.karma=0;S.org=null")
        ev("window.__ok=JIUYOU_ENDINGS.map(e=>[e,e.ok]);for(const e of JIUYOU_ENDINGS)e.ok=()=>true;0")
        go('jiuyouFinaleModal()')
        check(ev(f"!!$('card').querySelector('[data-m=jyend][data-id={key}]')"), f'終局 {key} 可以選')
        go(f"OH.jyend('{key}')")
        ev("for(const [e,f] of window.__ok)e.ok=f;0")
        art('jiuyou/' + w, f'終局 {key}')
        fits(f'終局 {key}')
        check(ev("!!$('card').querySelector('.pg-dock [data-m=jystay]')&&!!$('card').querySelector('.pg-dock [data-m=yuanask]')"), '兩個結局按鈕都在')
    for a in ['beast', 'ruin']:
        char("Object.assign(getJy(),{act:2,clues:['stele','scroll']})")
        go(f"showEvent({at(a)},mkJyEv('{a}',3))")
        art('jiuyou/03-jiexin-key', f'{a} 奪界心鑰')
        go('choose(0)')
        check(ev("getJy().clues.includes('key')"), '拿到界心鑰')
        art('jiuyou/03-jiexin-key', f'{a} 奪鑰結果')
        fits(f'{a} 奪鑰結果')

    # 靈物
    LW = {'taichu': 'taichu-xingsui', 'zhulong': 'zhulong-canpo', 'jixie': 'jimie-heilei', 'chixiao': 'chixiao-zhenhuo', 'beiming': 'beiming-bingsui', 'tianshu': 'tianshu-xinghe'}
    check(ev('Object.keys(LW_ART)') == ev('LW.filter(x=>x.r<=6).map(x=>x.id)'), '有圖的正好是榜上前六')
    for x, f in LW.items():
        char()
        go(f"showEvent({at('lake')},EVENTS.find(e=>e.id==='lw_{x}'))")
        art('lingwu/lingwu-' + f, f'{x} 遇到時')
        ev("window.__r=Math.random;Math.random=()=>.001;0")
        go('choose(0)')
        ev("Math.random=window.__r;0")
        check(ev(f"S.lw.some(y=>y.id==='{x}')"), f'{x} 收服')
        art('lingwu/lingwu-' + f, f'{x} 收服結果')
        fits(f'{x} 收服結果', True)
        char()
        go(f"showEvent({at('lake')},EVENTS.find(e=>e.id==='lw_{x}'))")
        ev("Math.random=()=>.97;0")
        go('choose(0)')
        ev("Math.random=window.__r;0")
        if not ev('!!S.dead'):
            art('lingwu/lingwu-' + f, f'{x} 反噬')
        char(f"S.lw=[{{...lwOf('{x}'),p:0,need:1}}]")
        go('seclude(1);save();render()')
        art('lingwu/lingwu-' + f, f'{x} 煉化完成')
        fits(f'{x} 煉化完成')
        check('煉化完成' in ev("$('card').innerText") and ev("$('card').querySelectorAll('.pg-dock button').length") == 1, '完成頁只有繼續')
        go('OH.mileok()')
        check(not ev('navOpen()'), '看完回主畫面')
    for x in ev('LW.filter(x=>x.r>6).map(x=>x.id)'):
        char(f"S.lw=[{{...lwOf('{x}'),p:0,need:1}}]")
        go('seclude(1)')
        check(not ev('navOpen()') and ev('S.lw[0].p') == 1, f'{x} 不出圖，照舊記紀事')

    # 法則
    for k in ['fire', 'thunder', 'ice', 'soul', 'star']:
        for lv, n in enumerate(['小成', '大成', '圓滿']):
            char(f"S.law={{{k}:{lv}}};S.lawStudy={{k:'{k}',p:119}};S._lawk=1")
            go('seclude(1)')
            check(ev(f'S.law.{k}') == lv + 1 and n in ev("$('card').querySelector('.pg-hd h2').textContent"), f'{k} {n}')
            art('law/faze-' + k, f'{k} {n}')
            fits(f'{k} {n}')
        char('S.law={};S.lawPick=1')
        go("dfTab='lw';dfModal()")
        go(f"OH.lawpk('{k}')")
        art('law/faze-' + k, f'{k} 玉簡小成')
        fits(f'{k} 玉簡小成')
        go(f"OH.lawpk('{k}')")
        check(ev(f'S.law.{k}') == 1 and ev('S.lawPick') == 0, '玉簡只用一次')
        go('OH.mileok()')
        check(ev("navOpen()&&!$('card').querySelector('[data-m=mileok]')&&/法則/.test($('card').innerText)"), '看完回靈物錄')
    # 閉關滿十年：領悟頁不會被出關頁關掉，多件依序顯示，最後才是出關
    for rep in ('false', 'true'):
        char("S.law={};S.org=null;S.realm=5;S.stage=1;S.lw=['taichu','tianshu'].map(id=>({...lwOf(id),p:0,need:3}));S.lawStudy={k:'fire',p:0};S._lawk=1")
        ev('window.__r=Math.random;Math.random=()=>.97;0')
        go(f'caveRepeat={rep};seclude(120)')
        ev('Math.random=window.__r;caveRepeat=false;0')
        seen = []
        while ev("navOpen()&&!!$('card').querySelector('[data-m=mileok]')") and len(seen) < 6:
            seen.append(ev(ART).split('/')[-1])
            go('OH.mileok()')
        check(seen == ['lingwu-taichu-xingsui', 'lingwu-tianshu-xinghe', 'faze-fire'], f'十年閉關三頁依序顯示 {seen}')
        check(ev("navOpen()?$('card').querySelector('.pg-hd')?.innerText.includes('出關'):true") and (rep == 'false' or ev('navOpen()')), '最後才是出關頁')
    # 事件結果途中領悟：先看領悟，再回到原本的結果
    char("S.law={};S.lawStudy={k:'ice',p:100}")
    go(f"curArea={at('valley')};showResult('你得到一段感悟。'+lawAddMo('any',30))")
    art('law/faze-ice', '事件途中領悟')
    go('OH.mileok()')
    check(ev("$('card').innerText.includes('你得到一段感悟')&&!!$('card').querySelector('.pg-dock [data-m=close]')"), '回到原本的結果頁')
    # 換存檔或坐化不會看到上一個角色的
    char("S.law={};S.lawStudy={k:'ice',p:119};lawProgress(1);S.dead=true")
    p.wait_for_timeout(40)
    check(ev('mileQ.length') == 0, '坐化就不再顯示')
    # 滿版比例、轉場遮罩：文字短的頁面圖佔 55～60%；整頁場景的底是實色，看不到首頁
    if height >= 844:
        for js, n in ((story('jy_youming', 1), '初到幽冥城'), ("S.law={ice:1};S.lawStudy={k:'ice',p:119};S._lawk=1;seclude(1)", '冰之法則大成'), (f"showEvent({at('lake')},EVENTS.find(e=>e.id==='lw_beiming'))", '遇到北冥冰髓')):
            char()
            go(js)
            r = ev("(b=>[b.width/innerWidth,b.top,b.height/innerHeight])($('card').querySelector('.pg-art i').getBoundingClientRect())")
            check(r[0] >= .999 and r[1] <= 0 and .55 <= r[2] <= .6, f'{n} 圖滿寬、從最上面開始、高 {r[2]:.0%}')
    char()
    go(story('jy_youming', 1))
    check(ev("getComputedStyle($('modal'),'::backdrop').backgroundColor") == 'rgb(13, 15, 14)', '整頁場景的底是實色遮罩，首頁文字不透出')
    p.wait_for_timeout(500)
    check(ev("getComputedStyle($('card').querySelector('.pg-art i')).opacity") == '1' and not ev("$('card').querySelector('.pg-art').classList.contains('wait')"), '圖載入後淡入')
    ev('closeModal();confirmReset();0')
    check(ev("getComputedStyle($('modal'),'::backdrop').backgroundColor") == 'rgba(0, 0, 0, 0)', '底部彈層照舊看得到後面的頁面')
    check(not errors, f'沒有錯誤 {errors[:3]}')
    ctx.close()


def preview(browser):
    """測試站的「場景圖驗收」：每個情境都打得開，圖正確"""
    url = 'https://jiuxiao-test.pages.dev/'
    html = (ROOT / 'index.html').read_text(encoding='utf8').replace('var COVER_ON=true', 'var COVER_ON=false').replace(ANCHOR, 'window.__ev=s=>eval(s);' + ANCHOR)
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block')

    def serve(route):
        u = route.request.url.split('?')[0]
        f = ROOT / u.replace(url, '')
        if u == url:
            route.fulfill(body=html, content_type='text/html; charset=utf-8')
        elif u.startswith(url) and f.is_file():
            route.fulfill(path=str(f))
        else:
            route.abort()
    ctx.route('**/*', serve)
    p = ctx.new_page()
    p.set_default_timeout(8000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(url)
    law = {k: 'law/faze-' + k for k in ('fire', 'thunder', 'ice', 'soul', 'star')}
    want = {'jyDoor': 'jiuyou/01-jiuyou-gate', 'jyArrive': 'jiuyou/01-jiuyou-gate', 'jyCity': 'jiuyou/02-youming-city', 'jyKey': 'jiuyou/03-jiexin-key', 'jyCore': 'jiuyou/04-jiexin-heart',
            'jyLord': 'jiuyou/10-lord-hall', 'jyFight': 'jiuyou/10-lord-hall', 'jyEnds': 'jiuyou/11-lord-defeated', 'jyOuter': 'jiuyou/12-broken-stele', 'jyMiddle': 'jiuyou/13-bone-field', 'jyFin': '',
            'jyLord1': 'jiuyou/17-three-generals', 'jyLord2': 'jiuyou/18-sect-army', 'jyLord3': 'jiuyou/19-guide-lantern', 'jyLord4': 'jiuyou/20-city-crowd', 'jadeHave': '', 'jadeNone': '', 'lwDoneA': 'lingwu/lingwu-taichu-xingsui', 'lwDoneB': 'lingwu/lingwu-chixiao-zhenhuo', 'lawJade': '',
            **{f'{a}_{k}': v for k, v in law.items() for a in ('lawUp', 'lawMax')}, **{'lwGet_' + k: 'lingwu/lingwu-' for k in ('taichu', 'zhulong', 'jixie', 'chixiao', 'beiming', 'tianshu')}}
    ids = p.evaluate("window.__ev('artScenes')")
    check(sorted(ids) == sorted(want), '試玩清單齊全')
    for k in ids:
        p.evaluate('document.querySelector(".acts [data-preview] button").click()')
        p.locator('[data-group=e]').click()
        check(p.locator(f'[data-scene={k}]').count() == 1, f'試玩 {k} 有按鈕')
        with p.expect_navigation():
            p.locator(f'[data-scene={k}]').click()
        p.wait_for_timeout(350)
        got = p.evaluate("()=>window.__ev(\"navOpen()?($('card').querySelector('.pg-art.ls')?.style.getPropertyValue('--ls')||''):'沒有開啟'\")")
        check(want[k] in got if want[k] else got == '', f'試玩 {k} 開啟 {got[-50:]}')
    check(not errors, f'試玩沒有錯誤 {errors[:3]}')
    ctx.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(**({'executable_path': '/opt/pw-browsers/chromium'} if Path('/opt/pw-browsers/chromium').is_file() else {}))
        for w, h in ((390, 844), (430, 932), (375, 667), (320, 568)):
            run(b, w, h)
        preview(b)
        b.close()
