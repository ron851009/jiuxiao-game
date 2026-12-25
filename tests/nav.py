"""V17.6.43 關閉回上一頁、點空白關閉。從儲存庫根目錄執行 python tests/nav.py"""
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
    p = ctx.new_page()
    p.set_default_timeout(4000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)

    def ev(s):
        return json.loads(p.evaluate('s=>{const r=window.__ev(s);return JSON.stringify(r===undefined?null:r)}', s))

    def title():
        return ev("$('modal').open?$('card').querySelector('h3')?.textContent||'(無標題)':h2Open?'選單:'+h2Open:'首頁'")

    def go(js):
        ev(js + ';0')
        p.wait_for_timeout(60)

    def tap(q):
        p.locator(q).first.tap()
        p.wait_for_timeout(60)

    def close():
        tap('#card [data-m=close],#card [data-m=h2back],#card [data-m=svback]')

    def blank():
        if ev("!!$('card').querySelector('.pg-art')"):  # 事件與結果頁：點上方山水
            p.wait_for_timeout(650)
            p.touchscreen.tap(width / 2, 24)
            return p.wait_for_timeout(60)
        if ev("$('modal').classList.contains('pg')"):  # 整頁樣式沒有外側空白，用底部返回鍵
            return close()
        p.wait_for_timeout(650)
        y = ev("(()=>{const r=$('card').getBoundingClientRect();return r.top>8?r.top/2:innerHeight-(innerHeight-r.bottom)/2})()")
        p.touchscreen.tap(width / 2, y)
        p.wait_for_timeout(80)

    def new(x=''):
        go("S=Object.assign(newChar('甲'),{sex:'m',race:'ren'});S.fate={id:'free'};creating=false;curEv=null;delete S.needMode;log('入山修行');"
           "S.realm=3;S.stage=1;S.xw=2400;S.m=600;S.age=66*12;S.stones=50000;S.flags.explored=1;S.flags.su=1;S.fav.su=35;"
           "for(const [k,n] of Object.entries({herb:9,ginseng:2,core1:3,iron:4,ink:5,fz1:4,heal:2,qi:3}))S.bag[k]=n;"
           "S.org={t:'sect',sid:'qingyun',r:1,guest:0,c:900,m0:0,joined:0,strike:0,best:0,earned:500,paid:20};S.wt=null;wtS();"
           + x + ";h2Hide();closeModal();render()")

    def sheet(t, h):
        tap(f'#h2 [data-t={t}]')
        tap(f'#h2Sheet [data-h={h}]')

    # 指引彈層 → 全部里程碑 → 返回：直接回首頁，彈層不再跳出
    for k in ('guide', 'mile'):
        for how in (close, blank):
            new()
            go(f"h2Show('{k}')")
            if ev("$('h2Sheet').hidden"):
                raise AssertionError(k + ' 彈層沒打開')
            tap('#h2Sheet [data-h=mq]')
            check(ev("$('modal').open"), f'{k} 打開全部里程碑')
            how()
            check(ev("!$('modal').open&&$('h2Sheet').hidden&&$('h2Dim').hidden&&!h2Open"), f'{k} 看完里程碑返回，彈層一併關閉')

    # 任務面板裡的指引按鈕：進任何頁面，關閉都直接回首頁
    for k in ('field', 'equip', 'laws', 'matsrc', 'arrays', 'wardShop', 'ward', 'yingTour', 'manuals', 'forgeArt', 'soul', 'yingPill'):
        for how in (close, blank):
            new('S.realm=5')
            go("questModal('guide');$('card').querySelector('.pg-list').insertAdjacentHTML('afterbegin','<button id=tq style=min-height:44px data-xtgo=%s>x</button>')" % k)
            tap('#tq')
            check(ev("$('modal').open") and title() != '任務', f'指引 {k} 開啟 {title()}')
            p.wait_for_timeout(620 if how is blank else 60)
            how()
            check(title() == '首頁', f'指引 {k} 關閉直接回首頁（{title()}）')

    # 指引彈層 → 煉丹、坊市等頁面 → 返回：同樣直接回首頁
    for js, q in (("S.realm=1;S.stage=3;S.xw=need();S.org=null;S.stones=0;S.bag={ginseng:1,core2:1,herb:2};S.alch={...S.alch,xp:99}", '[data-xtgo=foundationPill]'),
                  ("S.realm=1;S.stage=3;S.xw=need();S.org=null;S.stones=9999;S.bag={}", '[data-xtgo=foundationShop]'),
                  ("S.realm=2;S.stage=0;S.gfs=['tuna'];S.gf='tuna'", '[data-xtgo=field]')):
        for how in (close, blank):
            new(js)
            go("S.flags.xtFoundationSkip=0;h2Show('guide')")
            if not ev(f"!!$('h2Sheet').querySelector('{q}')"):
                raise AssertionError(q + ' 不在指引彈層 ' + ev("$('h2Sheet').innerText"))
            tap('#h2Sheet ' + q)
            check(ev("$('modal').open"), f'指引 {q} 開啟「{title()}」')
            how()
            check(ev("!$('modal').open&&$('h2Sheet').hidden&&!h2Open"), f'指引 {q} 返回直接回首頁（{title()}）')

    # 底部選單 → 頁面 → 關閉，回到同一個選單
    new()
    for t, hs in {'craft': ['alch', 'tal', 'qi', 'zhen'], 'world': ['wt', 'shop', 'quest', 'rel'],
                  'cave': ['df-field', 'df-pet', 'array', 'df-lw'], 'sect': ['task', 'trade', 'hall', 'oturn', 'ointro'],
                  'bag': ['bag', 'art', 'talent']}.items():
        for h in hs:
            new()
            sheet(t, h)
            a = title()
            check(not a.startswith(('選單', '首頁')), f'{t}→{h} 開啟「{a}」')
            n = ev("[...$('card').querySelectorAll('.row')].pop()?[...[...$('card').querySelectorAll('.row')].pop().querySelectorAll('button')].filter(b=>/^(關閉|返回.*)$/.test(b.textContent.trim())).length:0")
            check(n <= 1, f'{h} 底部只有一顆返回或關閉 {n}')
            close()
            check(title() == '選單:' + t, f'{h} 關閉回到選單 {t}（{title()}）')
            if ev("$('h2Sheet').querySelector('[data-h=" + h + "]')?1:0") and h not in ('alch', 'wt', 'shop'):
                tap(f'#h2Sheet [data-h={h}]')
                blank()
                check(title() == '選單:' + t, f'{h} 點空白回到選單 {t}（{title()}）')

    # 歷練、遊歷選地點
    for k in ('explore', 'tour'):
        new()
        p.locator(f'#h2 [data-h={k}]').first.tap()
        check(ev("$('modal').open"), f'{k} 選地點開啟')
        blank()
        check(title() == '首頁', f'{k} 點空白關閉回首頁（{title()}）')

    # 多層：人際 → 人物 → 返回 → 返回；捲動位置要留著
    new("for(const k of ['lin','ying','qin','lian','xu'])if(NPC[k])S.flags[k]=S.flags[k]||1")
    sheet('world', 'rel')
    ev("$('card').scrollTop=60;0")
    y = ev("$('card').scrollTop")
    tap('#card [data-m=rd]')
    check(ev("navStack.map(e=>e.k).length") == 2, '人物疊在人際上')
    ev("$('card').scrollTop=9999;0")
    close()
    check(title().startswith('人際'), f'人物返回人際（{title()}）')
    p.wait_for_timeout(80)
    check(abs(ev("$('card').scrollTop") - y) <= 2, '人際捲動位置還原')
    tap('#card [data-m=wnlist]')
    check(ev('navStack.length') == 1, '人際三個分頁算同一層')
    close()
    check(title() == '選單:world', '江湖過客分頁返回江湖選單')

    # 個人頁 → 天賦／全部狀態／境界表 → 個人頁
    for k in ('life', 'realm'):
        new()
        p.locator('#h2 [data-h=me]').first.tap()
        tap(f'#card [data-id={k}]')
        check(title() != '甲', f'個人頁打開 {k}（{title()}）')
        close()
        check(title() == '甲', f'{k} 返回個人頁（{title()}）')
        close()
        check(title() == '首頁', '個人頁返回首頁')

    # 百藝四房互切：關閉一次就回選單
    new()
    sheet('craft', 'alch')
    tap('#card [data-m=tab-tal],#card .tabs button:nth-child(2)')
    check(title() == '洞府符房', f'切到符房（{title()}）')
    close()
    check(title() == '選單:craft', '符房關閉回百藝')

    # 宗門：貢獻堂、介紹、離宗確認
    new()
    sheet('sect', 'ointro')
    a = title()
    tap('#card [data-m=oleave]')
    check(title() != a, f'介紹 → 離宗（{title()}）')
    blank()
    check(title() == a, f'離宗點空白回介紹（{title()}）')
    check(ev('!!S.org'), '離宗確認點空白不會離宗')
    # 結果視窗回到原頁，剛出現時不接受空白
    ev("big('win','測試結果','內容');0")
    r = ev("$('card').getBoundingClientRect().top")
    p.touchscreen.tap(width / 2, r / 2)
    p.wait_for_timeout(40)
    check(title() == '測試結果', '結果剛出現時點空白不會消失')
    blank()
    check(title() == a, '結果視窗點空白回原頁')
    close()
    check(title() == '選單:sect', '宗門關閉回選單')

    # 任務詳情與執念舊紀錄、選單
    for h in ('save', 'ver', 'reset'):
        new()
        sheet_btn = '#h2 [data-h=menu]'
        p.locator(sheet_btn).first.tap()
        tap(f'#h2Sheet [data-h={h}]')
        check(ev("$('modal').open"), f'選單 → {h}')
        blank()
        check(title() == '選單:menu', f'{h} 點空白回選單（{title()}）')
    check(ev("S.name") == '甲', '重新開始點空白不會執行')
    tap('#h2Sheet [data-h=help]')
    p.locator('#hcard [data-h=x]').tap()
    p.wait_for_timeout(60)
    check(title() == '選單:menu', f'玩法說明關閉回選單（{title()}）')

    # 從別處打開坊市：底部鍵只寫返回，並回到來處
    new()
    p.locator('#h2 [data-h=me]').first.tap()
    go('shopModal()')
    check(ev("$('card').querySelector('.pg-ft [data-m=h2back]').textContent") == '返回', '從別頁進坊市時寫返回')
    close()
    check(title() == '甲', '坊市返回來處')

    # 進行中的視窗：點空白無效
    new()
    go("areaModal()")
    p.wait_for_timeout(300)
    tap('#card [data-m=place]:enabled')
    tap('#card [data-m=area]:enabled')
    for _ in range(60):
        if not ev("!!$('card').querySelector('[data-m=ch],[data-m=ba]')"):
            break
        a = title()
        t = ev("$('card').textContent")
        blank()
        check(ev("$('card').textContent") == t and ev("$('modal').open"), f'歷練進行中點空白無效（{a}）')
        p.locator('#card [data-m=ch]:enabled,#card [data-m=ba]:enabled').first.tap()
        p.wait_for_timeout(40)
        if ev('S.dead'):
            break
    if not ev('S.dead') and ev("$('modal').open"):
        for _ in range(4):
            if not ev("$('modal').open"):
                break
            blank()
        check(title() == '首頁', f'歷練結束回首頁（{title()}）')

    new('S.realm=2;S.stage=1')


    go("modal('<h3>渡劫</h3><div class=\"row\"><button data-m=\"tb\">硬扛</button></div>')")
    blank()
    check(title() == '渡劫', '渡劫中點空白無效')
    go('S.dead=1;deathModal()')
    a = title()
    blank()
    check(title() == a, '坐化點空白無效')

    # 創角：點空白無效；創角中開存檔，點空白回創角
    go('S=null;creating=true;closeModal();creation()')
    a = title()
    blank()
    check(title() == a, f'創角點空白無效（{a}）')
    tap('#card [data-m=svopen]')
    check(title() == '存檔', '創角打開存檔')
    if ev("(()=>{const r=$('card').getBoundingClientRect();return r.top>8||innerHeight-r.bottom>8})()"):
        blank()
        check(title() == a, f'存檔點空白回創角（{title()}）')

    # 閉關結束回首頁
    new()
    sheet('sect', 'hall')
    go('S.life=9e9;closeModal();seclude(1)')
    for _ in range(3):
        if not ev("$('modal').open"):
            break
        blank()
    check(title() == '首頁', f'閉關結束回首頁（{title()}）')
    check(errors == [], f'無腳本錯誤 {errors}')
    ctx.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    run(b, 360, 740)
    run(b, 395, 797)
    b.close()
print('全部通過')
