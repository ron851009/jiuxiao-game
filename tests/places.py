"""V17.6.65 地點頁：八地版型、導覽、守關者。從儲存庫根目錄執行 python tests/places.py"""
import json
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
    html = (ROOT / 'index.html').read_text(encoding='utf8')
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

    def ev(s):
        return json.loads(p.evaluate('s=>{const r=window.__ev(s);return JSON.stringify(r===undefined?null:r)}', s))

    def char(x=''):
        ev("S=Object.assign(newChar('甲'),{sex:'m',race:'ren'});S.fate={id:'free'};creating=false;delete S.needMode;log('入山修行');curEv=null;pgInj=null;h2Hide();"
           "S.realm=2;S.stage=1;S.xw=2400;S.m=600;S.age=66*12;S.stones=860;S.flags.explored=1;S.flags.su=1;S.bag.huo=3;S.bag.herb=6;"
           + x + ";closeModal();render();0")

    def go(js):
        ev(js + ';0')
        p.wait_for_timeout(50)

    def tap(q):
        p.locator(q).first.tap()
        p.wait_for_timeout(50)


    card = lambda: p.locator('#card').inner_text()
    title = lambda: ev("$('modal').open?$('card').querySelector('h3')?.textContent||'(無標題)':h2Open?'選單:'+h2Open:'首頁'")
    AREAS = ['valley', 'mist', 'ruin', 'beast', 'lake']
    TOURS = ['east', 'north', 'home']

    # 八地共用版型：一頁放完、圖片存在、返回回清單
    for id in AREAS + TOURS:
        tour = id in TOURS
        char("S.realm=4;S.stage=1;S.m=120;S.inj=5;S.stones=99999")
        ev('S.m=12*(year()+(10-year()%10)%10-year())+S.m;render();0')
        check(ev('lakeOpen()'), '墜星湖開啟年')
        tap(f"#h2 [data-h={'tour' if tour else 'explore'}]")
        tap(f'#card [data-m=place][data-id={id}]')
        check(ev("$('card').classList.contains('pg-place')"), f'{id} 開啟地點頁')
        box = ev("(()=>{const c=$('card'),a=c.querySelector('.pl-art').getBoundingClientRect(),b=[...c.querySelectorAll('.pl-pick>button')].map(x=>x.getBoundingClientRect().height),r=c.querySelector('.row').getBoundingClientRect();return [c.scrollHeight-c.clientHeight,c.scrollWidth-c.clientWidth,a.height/innerHeight,b.length,Math.min(...b),innerHeight-r.bottom]})()")
        check(box[0] <= 1 and box[1] <= 1, f'{id} 一頁看完不捲動')
        check(box[2] > (.24 if height < 700 else .4), f'{id} 場景圖占 {box[2]:.0%}')
        check(box[3] == 2 and box[4] >= 60 and abs(box[5]) < 2, f'{id} 兩顆大按鈕，返回固定在底部')
        check(ev(f"new Promise(r=>{{const i=new Image();i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src='./img/place/{id}.webp'}}).then(w=>window.__w=w)&&0") == 0, '載入場景圖')
        p.wait_for_function('window.__w!==undefined')
        check(p.evaluate('window.__w') > 700, f'{id} 場景圖存在')
        p.evaluate('delete window.__w')
        t = card()
        check('建議境界' in t and ('四處走走' if tour else '深入歷練') in t and '傷勢未癒，還要 5 個月' in t, f'{id} 文字齊全')
        tap('#card [data-m=close]')
        check(title().startswith('下山遊歷' if tour else '外出歷練'), f'{id} 返回回到清單（{title()}）')
        tap(f'#card [data-m=place][data-id={id}]')
        m = ev('[S.m,S.day||0]')
        tap(f"#card [data-m={'tourgo' if tour else 'area'}]")
        check(ev('!!curEv||S.dead||[S.m,S.day||0].join()!=="%s"' % ','.join(map(str, m))), f'{id} 照舊出發')
        ev('curEv=null;BT=null;closeModal();0')
    # 氛圍句隨境界換；境界不足紅字；未開放不能進
    char('S.realm=0;S.stage=0;S.m=228;S.unl=null')
    L = ev("Object.keys(PLACE).map(id=>[...new Set([1,3,5].map(r=>PLACE[id].say[r<3?0:r<5?1:2]))].length)")
    check(L == [3] * 8, '每地三種氛圍句')
    check(ev("[...Object.values(PLACE)].every(P=>P.say.every(s=>s.length<=27))"), '氛圍句都在一行上下')
    go("placeModal('valley')")
    check(ev("!!$('card').querySelector('.pl-art span.warn')"), '境界不足時建議境界用紅字')
    go("closeModal();placeModal('beast')")
    check(title().startswith('外出歷練'), '未開放的地點回到清單')
    # 傳送陣選擇帶進地點頁
    char("S.realm=4;S.stage=1;S.stones=99999;S.tpNext=1")
    go("placeModal('valley')")
    check('一日來回' in card(), '傳送時寫一日來回')
    # 舊版首頁也能用
    go('closeModal()')
    go("h2Switch(false);areaModal()")
    tap('#card [data-m=place][data-id=valley]')
    check('深入歷練' in card(), '舊版首頁也能進地點頁')
    tap('#card [data-m=close]')
    check('外出歷練' in card(), '舊版首頁返回回清單')
    go('closeModal();h2Switch(true)')

    check(not errors, f'沒有錯誤 {errors}')
    ctx.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w, h in ((390, 844), (360, 740), (320, 568)):
        run(b, w, h)
    b.close()
