"""V17.6.79 執念入道關閉入口、匯出存檔提醒、封面與加到主畫面教學。從儲存庫根目錄執行 python tests/tips.py"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://ron851009.github.io/jiuxiao-game/'
ANCHOR = 'function startBattle(j,fe){'
IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
LINE = IOS + ' Line/14.0.0'
AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
errors = []


def check(ok, label):
    if not ok:
        raise AssertionError(label)
    print('PASS', label, flush=True)


def opened(browser, ua, w=390, h=844, app=False, clock=True, enter=True):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, user_agent=ua, has_touch=True, is_mobile=ua != PC, service_workers='block')
    html = (ROOT / 'index.html').read_text(encoding='utf8').replace(ANCHOR, 'window.__ev=s=>eval(s);' + ANCHOR)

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
    if app:
        ctx.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
    p = ctx.new_page()
    p.set_default_timeout(5000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    if clock:
        p.clock.install()
    p.goto(URL)
    p.clock.run_for(600) if clock else p.wait_for_timeout(600)
    if enter:
        p.locator('#cover [data-cv=go]').click()
    return p, (lambda s: p.evaluate('s=>window.__ev(s)', s))


def again(p):
    """重新開啟，按進入遊戲"""
    p.reload()
    p.clock.run_for(800)
    p.locator('#cover [data-cv=go]').click()


def new_role(p, clock=True):
    """照玩家的走法開新角色，選自由問道"""
    go = (lambda: p.clock.run_for(700)) if clock else (lambda: p.wait_for_timeout(700))
    p.locator('[data-m=introok]').click()
    go()
    p.fill('#nmIn', '青禾')
    p.locator('[data-m=begin]').click()
    go()
    f = p.locator('[data-m=mode_select][data-id=fate]')
    check(f.is_disabled() and '執念入道・重新製作中，敬請期待' in f.inner_text(), '執念入道不可選，寫重新製作中')
    check(p.locator('#modeConfirmBtn').is_disabled(), '還沒選就不能確定')
    f.click(force=True)
    p.evaluate("document.querySelector('[data-m=mode_select][data-id=fate]').disabled=false")
    f.click()
    p.locator('#modeConfirmBtn').click()
    go()
    check(p.locator('[data-m=fate_select]').count() == 0 and p.locator('#modeConfirmBtn').is_visible(), '硬點也進不了執念')
    p.locator('[data-m=mode_select][data-id=free]').click()
    p.locator('#modeConfirmBtn').click()
    go()


def main(b):
    # 一、封面：還沒開始玩就先教加到主畫面，按進入遊戲才進去
    for ua, w, h, words in ((IOS, 390, 844, ['先加到主畫面，再開始玩', '分享', '加入主畫面', '全螢幕', '不易被清除', '存檔是分開的']), (IOS, 320, 568, ['分享']), (AND, 390, 844, ['右上角的選單', '加到主畫面', '全螢幕', '不易被清除']), (AND, 320, 568, ['右上角的選單']),
                            (LINE, 390, 844, ['先用 Safari 開啟這一頁', '加入主畫面']), (LINE, 320, 568, ['先用 Safari'])):
        p, ev = opened(b, ua, w, h, enter=False)
        c = p.locator('#cover')
        t = c.inner_text()
        check(c.is_visible() and '九霄修仙錄' in t and '進入遊戲' in t and all(x in t for x in words), f'封面有加到主畫面的教學 {words}')
        r = ev("(e=>[e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth])(document.querySelector('.cv-in'))")
        go = c.locator('[data-cv=go]').bounding_box()
        check(r[0] <= 1 and r[1] <= 1 and go['y'] + go['height'] <= h, f'{w}×{h} 封面一頁放得下 {r}')
        check(p.locator('[data-m=introok]').evaluate("e=>{const b=e.getBoundingClientRect(),x=document.elementFromPoint(b.x+b.width/2,Math.min(innerHeight-5,b.y+b.height/2));return !!x.closest('#cover')}"), '還沒按進入遊戲，碰不到後面的畫面')
        p.keyboard.press('Escape')
        check(c.is_visible(), '返回鍵不會略過封面')
        c.locator('[data-cv=go]').click()
        check(c.count() == 0 and p.locator('[data-m=introok]').is_visible(), '按進入遊戲才開始')
        p.context.close()
    p, ev = opened(b, IOS, enter=False)
    p.locator('[data-cv=no]').click()
    check(p.locator('.cv-tip').count() == 0 and p.locator('[data-cv=go]').is_visible(), '不再提示：教學收起，封面還在')
    p.reload()
    p.clock.run_for(600)
    check(p.locator('#cover').is_visible() and p.locator('.cv-tip').count() == 0, '之後的封面不再教')
    p.context.close()
    for ua, app, n in ((PC, False, '電腦'), (IOS, True, '從主畫面開啟')):
        p, ev = opened(b, ua, app=app, enter=False)
        check(p.locator('#cover [data-cv=go]').is_visible() and p.locator('.cv-tip').count() == 0, f'{n} 只有封面，沒有教學')
        p.context.close()
    # 已經有存檔：封面寫角色與境界，先教匯出
    p, ev = opened(b, IOS)
    new_role(p)
    ev("S.realm=2;S.stage=1;S.flags.bakR=2;save();0")
    p.reload()
    p.clock.run_for(800)
    t = p.locator('#cover').inner_text()
    check('青禾・築基中期' in t and '存檔是分開的' in t and '先匯出存檔碼' in t, '已有存檔時先教匯出')
    p.locator('[data-cv=code]').click()
    p.clock.run_for(500)
    r = ev("(e=>{const b=e.getBoundingClientRect();return [e.value.startsWith('JXXL1:'),b.top>=0&&b.bottom<=innerHeight]})($('exTx'))")
    check(p.locator('#cover').count() == 0 and r == [True, True], f'先匯出存檔碼：直接到存檔頁的備份區 {r}')
    # 坐化畫面這種讀檔就跳的視窗，也要在封面後面
    ev("S.dead=true;S.cause='壽元耗盡';save();0")
    p.reload()
    p.clock.run_for(900)
    check(p.evaluate("!!document.elementFromPoint(195,800).closest('#cover')"), '讀檔跳出的視窗不會蓋住封面')
    p.locator('[data-cv=go]').click()
    check(p.locator('[data-m=reborn]').is_visible(), '進入後照常是坐化畫面')
    p.context.close()

    # 二、備份提醒
    for w, h in ((390, 844), (320, 568)):
        p, ev = opened(b, PC, w, h)
        new_role(p)
        tip = p.locator('.tip-card')
        p.clock.run_for(60_000)
        check(tip.count() == 0, '沒升境界不提醒')
        ev("S.realm=0;S.stage=R().st.length-1;S.xw=need();Math.random=()=>.001;breakThrough();save();render();0")
        p.clock.run_for(5_000)
        check(ev("navOpen()&&/晉入/.test($('card').innerText)") and tip.count() == 0, '突破畫面看完之前不跳')
        ev('closeModal();h2Hide();0')
        p.clock.run_for(3_000)
        check(tip.count() == 1 and '進度只存在這台裝置，建議匯出存檔碼備份，換手機才帶得走。' in tip.inner_text(), '升境界後提醒一次')
        x = tip.bounding_box()
        check(x['x'] >= 0 and x['x'] + x['width'] <= w and x['y'] >= 0 and x['y'] + x['height'] < h, '提示在畫面內')
        tip.get_by_text('之後再說').click()
        p.clock.run_for(600_000)
        check(tip.count() == 0, '關掉後同一境界不再跳')
        again(p)
        p.clock.run_for(120_000)
        check(tip.count() == 0 and ev('S.flags.bakR') == 1, '重新開啟也不重複')
        ev("S.realm=2;S.stage=0;save();render();0")
        p.clock.run_for(3_000)
        check(tip.count() == 1, '再升一境再提醒')
        tip.get_by_text('立即匯出').click()
        p.clock.run_for(600)
        r = ev("(e=>{const b=e.getBoundingClientRect();return [e.value.startsWith('JXXL1:'),b.top>=0&&b.bottom<=innerHeight]})($('exTx'))")
        check(ev("$('card').querySelector('.pg-hd h2').textContent") == '存檔' and r == [True, True] and tip.count() == 0, f'立即匯出跳到存檔頁的備份區 {r}')
        ev("OH.svback();0")
        p.clock.run_for(500)
        check(not ev('navOpen()'), '存檔頁返回回到首頁')
        ev("S.realm=1;0")
        p.clock.run_for(60_000)
        ev("S.realm=2;0")
        p.clock.run_for(60_000)
        check(tip.count() == 0, '境界掉了再升回來不重複')
        p.clock.fast_forward(7 * 86400_000 - 200_000)
        p.clock.run_for(5_000)
        check(tip.count() == 0, '未滿 7 天不提醒')
        p.clock.fast_forward(200_000)
        p.clock.run_for(5_000)
        check(tip.count() == 1, '滿 7 天再提醒一次')
        tip.get_by_text('之後再說').click()
        p.clock.run_for(300_000)
        check(tip.count() == 0, '之後重新算 7 天')
        # 舊存檔第一次進來不補跳
        ev("S.realm=5;delete S.flags.bakR;save();0")
        p.clock.run_for(60_000)
        check(tip.count() == 0 and ev('S.flags.bakR===undefined'), '舊存檔不補跳，也不改存檔內容')
        ev("S.realm=6;0")
        p.clock.run_for(3_000)
        check(tip.count() == 1 and ev('S.flags.bakR') == 6, '舊存檔之後升境照樣提醒')
        p.context.close()

    # 三、舊的執念存檔：讀檔照常玩，首頁有提示
    for route in ('revenge', 'cure'):
        p, ev = opened(b, PC)
        new_role(p)
        ev(f"initFate('{route}');0")
        for _ in range(5):
            p.clock.run_for(500)
            p.locator('[data-m=mail_select]').first.click()
            p.locator('[data-m=mail_confirm]').click()
        p.clock.run_for(500)
        again(p)
        p.clock.run_for(800)
        note = p.locator('.h2-fnote')
        check(note.is_visible() and note.inner_text() == '執念入道重新製作中，此存檔可繼續遊玩', f'{route} 首頁有一行提示')
        check(ev('S.fate.phase') == 1 and not ev('navOpen()') and ev("document.documentElement.scrollHeight<=innerHeight+1"), f'{route} 讀檔進首頁，不捲動')
        m = ev('S.m')
        ev("closeModal();seclude(1);save();render();0")
        check(ev('S.m') == m + 1 and bool(ev('fateCurrentGuide().txt')), f'{route} 可以閉關，主線提示還在')
        ev("S.xw=need();Math.random=()=>.001;breakThrough();save();render();0")
        p.clock.run_for(500)
        ev('closeModal();0')
        check(ev('S.realm') == 1 and ev("S.fate.mail?S.fate.mail.key:S.fate.phase") is not None, f'{route} 突破後劇情照走')
        code = ev('enc(JSON.stringify(gameSnapshot()))')
        ev('saveModal();0')
        p.fill('#imTx', code)
        ev('OH.imgo();0')
        ev('OH.imok();0')
        p.clock.run_for(800)
        check(ev('S.fate.id') == route and ev('S.realm') == 1, f'{route} 匯入舊執念存檔也能進')
        p.context.close()
    # 建好角色、還沒選入道方式就關掉的存檔
    p, ev = opened(b, PC)
    p.locator('[data-m=introok]').click()
    p.clock.run_for(700)
    p.fill('#nmIn', '青禾')
    p.locator('[data-m=begin]').click()
    p.clock.run_for(700)
    again(p)
    p.clock.run_for(900)
    ev("navOpen()?0:$('h2').querySelector('[data-h=line]').click();0")
    p.clock.run_for(500)
    check(p.locator('[data-m=mode_select][data-id=fate]').is_disabled(), '重開後仍停在入道方式，只能選自由問道')
    raw = (ROOT / 'index.html').read_text(encoding='utf8')
    t = raw[raw.index('<li><b>入道方式</b>') - 20000:raw.index('<b>加到主畫面</b>（手機）') + 3000]
    check('執念入道重新製作中，暫未開放' in t and not any(w in t for w in ('悔婚雪恥', '奇藥救親', '阿禾', '青雲台', '續髓丹')), '玩法說明不再介紹執念內容')
    check(ev("!!getFateDefs().revenge&&!!getFateDefs().cure&&typeof buildCureIntro==='function'"), '執念的資料與流程保留')
    p.context.close()
    check(not errors, f'沒有錯誤 {errors[:3]}')


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        main(b)
        b.close()
