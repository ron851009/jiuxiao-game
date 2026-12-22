"""V17.6.42 第二層頁面新樣式：與舊版逐頁比對按鈕，並實際操作。從儲存庫根目錄執行 python tests/pages.py"""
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
    p = ctx.new_page()
    p.set_default_timeout(5000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)

    def ev(s):
        return json.loads(p.evaluate('s=>{const r=window.__ev(s);return JSON.stringify(r===undefined?null:r)}', s))

    def char(x):
        ev("S=Object.assign(newChar('甲'),{sex:'m',race:'ren'});S.fate={id:'free'};creating=false;delete S.needMode;log('入山修行');h2Hide();"
           + x + ";closeModal();render();0")

    def tap(q):
        p.locator(q).tap()

    def title():
        return ev("$('modal').open?$('card').querySelector('h3,h2')?.textContent||$('card').innerText.slice(0,12):''")

    def close():
        ev('closeModal();h2Hide();render();0')

    base = ("S.realm=2;S.stage=1;S.xw=2400;S.m=600;S.age=66*12;S.stones=5000;S.flags.explored=1;"
            "for(const [k,n] of Object.entries({herb:9,ginseng:2,core1:3,core2:2,iron:4,ink:5,fz1:4,heal:2,qi:3,honey:4}))S.bag[k]=n;S.wt=null;wtS()")
    layout = "[document.documentElement.scrollWidth<=innerWidth,$('card').scrollWidth<=$('card').clientWidth+1]"
    acts = ("[...$('card').querySelectorAll('button[data-m]')].filter(b=>!['h2back','pghelp','pgall','pgshop','pgq','pgwt','close','sqty'].includes(b.dataset.m))"
            ".map(b=>[b.dataset.m,b.dataset.id||'',b.dataset.m==='buy'||b.dataset.m==='mbuy'?'':b.dataset.i||'',b.disabled].join('|'))")

    # 新舊版逐頁比對：同一個按鈕、同樣能不能按
    def pages(setup, call, extra=()):
        char(base + ';' + setup)
        ev(call + ';0')
        new = set(ev(acts))
        ok = ev(layout)
        for e in extra:
            ev(e + ';0')
            new |= set(ev(acts))
        ev('h2On=false;' + call + ';0')
        old = set(ev(acts))
        ev('h2On=true;closeModal();0')
        return old - new, new - old, ok
    qty = "for(const id of [...new Set([...$('card').querySelectorAll('[data-m=pgq]')].map(b=>b.dataset.id))]){pgQty=id;shopModal();window.__q=(window.__q||[]).concat(1)}"
    for name, setup, call in (
            ('外出歷練', '', 'areaModal()'), ('外出歷練・化神', 'S.realm=5', 'areaModal()'), ('下山遊歷', '', 'tourModal()'),
            ('煉丹', 'alSel=0', 'alchModal()'), ('煉丹・未學會', 'alSel=4', 'alchModal()'), ('煉丹・缺材料', 'S.bag={};alSel=0', 'alchModal()'),
            ('煉丹・九陽續髓丹', "S.fate={id:'cure',phase:41,gumuGot:1,flaw:3,sick:60,hist:[],nextDailyM:99999};alSel=RECIPES.findIndex(r=>r.cure)", 'alchModal()'),
            ('坊市・賣物', '', "shopTab='sell';shopModal()"), ('坊市・代煉', '', "shopTab='dai';shopModal()"),
            ('坊市・拍賣', '', "shopTab='auc';shopModal()"), ('坊市・黑市', '', "shopTab='black';shopModal()")):
        lost, more, ok = pages(setup, call)
        check(not lost and not more and all(ok), f'{name}：按鈕與舊版一致 {sorted(lost)[:4]} {sorted(more)[:4]} {ok}')
    # 買物四家店：每件都買得到，價格與可買狀態一致
    char(base)
    ev("h2On=false;shopTab='buy';shopModal();0")
    old = set(ev(acts))
    ev('h2On=true;closeModal();0')
    got = set()
    for k in ('pills', 'herbs', 'talismans', 'gear'):
        ev(f"pgShop='{k}';shopTab='buy';shopModal();0")
        ids = ev("[...$('card').querySelectorAll('.shop-buy details:not([hidden]) [data-m=pgq]')].map(b=>b.dataset.id)")
        got |= set(ev(acts.replace("('button[data-m]')", "('.shop-buy details:not([hidden]) button[data-m],.tabs button')")))
        for i in ids:
            ev(f"OH.pgq('{i}');0")
            got |= set(ev(acts.replace("('button[data-m]')", "('.shop-buy li.open button[data-m]')")))
        check(all(ev(layout)), f'{k} 不溢出')
    check(got == old, f'坊市買物四家店與舊版一致 {sorted(old - got)[:4]} {sorted(got - old)[:4]}')
    # 委託板：可接與已接
    for fame in range(3):
        for realm in range(1, 7):
            s = f"S.realm={realm};S.fame={fame * 6};S.wt=null;S.m={600 + realm + fame * 7};wtS()"
            lost, more, ok = pages(s, 'wtModal()')
            check(not lost and not more and all(ok), f'委託板可接・境界 {realm} 一致 {sorted(lost)[:3]} {sorted(more)[:3]}')
            n = ev('S.wt?S.wt.cards.length:0')
            for i in range(n):
                lost, more, ok = pages(s + f";const c=S.wt.cards[{i}];S.wt.cards.splice({i},1);S.wt.acc.push({{k:c.k,amt:wtQuote(c).amt,m0:S.m,st:0,v:c.v,sec:0}})", "pgWt='acc';wtModal()", ("pgWt='new';wtModal()",))
                check(not lost and not more and all(ok), f'委託板已接・境界 {realm} 第 {i + 1} 張一致 {sorted(lost)[:3]} {sorted(more)[:3]}')

    # 實際操作
    def open_shop(k='pills'):
        char(base)
        tap('#h2 [data-t=world]')
        tap('#h2Sheet [data-h=shop]')
        tap(f'#card [data-m=pgshop][data-id={k}]')
    open_shop()
    st, n = ev('S.stones'), ev("S.bag.heal||0")
    tap('#card [data-m=pgq][data-id=heal]')
    tap('#card li.open [data-m=sqty][data-i="1"]')
    tap('#card li.open [data-m=buy]')
    check(ev("S.bag.heal") == n + 2 and ev('S.stones') == st - 2 * ev("price('heal')"), '購買兩顆回春丹，靈石與數量正確')
    check(p.locator('#card li.open').count() == 0, '買完收起數量')
    tap('#buyPopOk')
    tap('#card [data-m=stab][data-id=sell]')
    tap('#card [data-m=sell][data-id=qi]')
    check(ev('S.bag.qi') == 2, '賣物正常')
    tap('#card [data-m=h2back]')
    check(ev("h2Open") == 'world', '返回江湖')
    char(base + ";S.wt.acc=[{k:'h2',amt:22,m0:S.m,st:0}]")
    ev("OH.wtnxgo('h2');0")
    tap('#card [data-m=pgshop][data-id=herbs]')
    p.wait_for_timeout(100)
    check(ev('S.wt.acc[0].st') == 2, '委託「看藥材行牌價」可完成')
    for k, want in (('foundationShop', 'pills'), ('gearShop', 'gear'), ('wardShop', 'talismans')):
        char(base)
        ev(f"pgShop='herbs';xtGo('{k}');0")
        p.wait_for_timeout(150)
        check(ev("$('card').querySelector('.shop-buy details:not([hidden])').dataset.shop") == want, f'指引 {k} 直接到對的店')
    char(base + ';alSel=0')
    tap('#h2 [data-t=craft]')
    tap('#h2Sheet [data-h=alch]')
    m = ev('S.m')
    tap('#card .pg-ft [data-m=brew]')
    check(ev('S.m') == m + 1 and ev('S.bag.herb') == 7, '煉製耗一個月與材料')
    check(p.locator('#buyPopOv').is_visible(), '煉製後顯示結果')
    tap('#buyPopOk')
    tap('#card [data-m=dklog]')
    check('煉丹紀錄' in title(), '煉丹紀錄可開')
    tap('#card [data-m=alch]')
    tap('#card [data-m=pghelp]')
    check(p.locator('#card .pg-help').is_visible(), '說明可展開')
    tap('#card [data-m=pgall]')
    check(ev("[...$('card').querySelectorAll('.pg-chips button')].filter(b=>!b.hidden).length") == ev("RECIPES.filter(r=>!r.cure).length"), '可看全部丹方')
    tap('#card [data-m=tab-tal]')
    check('符' in title() and not ev("$('modal').classList.contains('pg')"), '切到制符，舊頁樣式不受影響')
    close()
    char(base)
    tap('#h2 [data-t=world]')
    tap('#h2Sheet [data-h=wt]')
    p.locator('#card [data-m=wtacc]:enabled').first.tap()
    check(ev('S.wt.acc.length') == 1 and '已接 1' in p.locator('#card .tabs .on').inner_text(), '接單後切到已接')
    tap('#card [data-m=wtdrop]')
    close()
    # 只看不出發：不耗坐騎、不扣天數
    char(base + ";addMount('boat',{},1);S.mount=S.mounts[0].u;mInit()")
    a = ev('[S.mounts[0].dur,S.rides||0,S.m,S.day]')
    ev('areaModal();closeModal();tourModal();0')
    check(ev('[S.mounts[0].dur,S.rides||0,S.m,S.day]') == a, '打開出行頁不磨損坐騎')
    close()
    char(base)
    tap('#h2 [data-h=explore]')
    m = ev('S.m')
    tap('#card [data-m=area][data-i="0"]')
    check(ev('S.m') == m + 1 and bool(title()), '從歷練頁出發')
    check(not ev("$('modal').classList.contains('sht')"), '事件頁不受影響')
    close()
    check(not errors, f'無未捕捉腳本錯誤 {errors}')
    ctx.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for w, h in ((360, 740), (395, 797)):
            run(b, w, h)
        b.close()
