"""V17.6.81 封面與選存檔；V17.6.79 執念入道關閉入口、匯出存檔提醒、封面與加到主畫面教學。從儲存庫根目錄執行 python tests/tips.py"""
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
        ev0 = p.locator('#cover [data-cv=ok].go')
        if ev0.count():
            ev0.click()
        p.locator('#cover [data-cv=free]').click();p.locator('#cover [data-cv=mortal]').click()
    return p, (lambda s: p.evaluate('s=>window.__ev(s)', s))


def again(p):
    """重新開啟，按進入遊戲"""
    p.reload()
    p.clock.run_for(800)
    p.locator('#cover [data-cv=go]').click()


def new_role(p, clock=True):
    """照玩家的走法開新角色：封面選過自由問道，創角後直接進首頁"""
    go = (lambda: p.clock.run_for(700)) if clock else (lambda: p.wait_for_timeout(700))
    p.locator('[data-m=introok]').click()
    go()
    p.fill('#nmIn', '青禾')
    p.locator('[data-m=begin]').click()
    go()
    check(p.evaluate("!document.getElementById('modal').open") and p.locator('[data-m=mode_select]').count() == 0 and p.evaluate("window.__ev('S.fate.id')") == 'free', '創角後直接進首頁，不再問入道方式')


def main(b):
    # 一、封面
    seen = "(e=>{const b=e.getBoundingClientRect();return [b.top>=0,b.bottom<=innerHeight+.5,b.left>=0,b.right<=innerWidth+.5].every(Boolean)})"
    fit = "(e=>{const b=e.getBoundingClientRect();return e.scrollHeight-e.clientHeight<=1&&e.scrollWidth-e.clientWidth<=1&&b.top>=0&&b.bottom<=innerHeight+.5})(document.querySelector('.cv-st'))"
    for ua, w, h, words in ((IOS, 390, 844, ['先加到主畫面，再開始玩', '分享', '加入主畫面', '全螢幕', '不易被清除', '存檔是分開的']), (IOS, 390, 664, ['分享']), (IOS, 430, 932, ['分享']), (IOS, 320, 568, ['分享']),
                            (AND, 390, 844, ['右上角的選單', '加到主畫面', '全螢幕', '不易被清除']), (AND, 320, 568, ['右上角的選單']), (LINE, 390, 844, ['先用 Safari 開啟這一頁', '加入主畫面']), (LINE, 320, 568, ['先用 Safari'])):
        p, ev = opened(b, ua, w, h, enter=False)
        c, st = p.locator('#cover'), p.locator('.cv-st')
        t = st.inner_text()
        check(all(x in t for x in words) and ev(fit), f'{w}×{h} 第一次打開先教加到主畫面，一頁放得下 {words}')
        p.mouse.click(w // 2, 5)
        check(st.count() == 0 and c.is_visible(), '點空白收起教學，封面還在')
        p.wait_for_function("document.querySelector('.cv-art img').naturalWidth>0&&document.fonts.check('300 40px \"JX Cover\"','九霄修仙錄')")
        # 塔頂（圖高 12%）到腳底（78.1%）都露出來，腳底貼齊遊戲名
        r = ev("(()=>{const i=document.querySelector('.cv-art img').getBoundingClientRect(),t=document.querySelector('.cv-in h1').getBoundingClientRect();return [i.width/i.height,i.top+i.height*.12,i.top+i.height*.781-t.top,i.width*.5625/innerWidth]})()")
        check(abs(r[0] - 1) < .01 and r[1] >= 0 and -4 <= r[2] <= 6 and r[3] <= 1.01, f'{w}×{h} 塔與人物完整、不變形，腳在遊戲名上 {r}')
        check(ev(f"[...document.querySelectorAll('#cover h1,#cover .cv-c,#cover .cv-b button,#cover .cv-v')].every({seen})&&document.querySelector('#cover').scrollHeight<=innerHeight+1") and ev("(e=>e.scrollWidth<=e.clientWidth+1)(document.querySelector('.cv-in'))"), f'{w}×{h} 封面一頁看完')
        t = c.inner_text()
        check('一世修仙' in t and '選擇道途' in t and '待開放・敬請期待' in t and not any(x in t for x in ('悔婚', '奇藥', '繼續遊戲')) and '匯入存檔' in t, '文字正確，沒有存檔就沒有繼續遊戲')
        r = ev("[...document.querySelectorAll('.cv-c')].map(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return [b.width,b.height,b.left,c.borderRadius].join()})")
        check(len(r) == 2 and r[0] == r[1], f'兩張道途卡一樣大 {r}')
        o = p.locator('.cv-c.off').bounding_box()
        p.mouse.click(o['x'] + 50, o['y'] + 20)
        check(c.is_visible() and st.count() == 0 and not ev("!!S&&!creating"), '點執念入道沒有反應')
        p.keyboard.press('Escape')
        check(c.is_visible(), '返回鍵不會略過封面')
        c.locator('[data-cv=free]').click();p.locator('#cover [data-cv=mortal]').click()
        check(c.count() == 0 and p.locator('[data-m=introok]').is_visible(), '自由問道：沒有存檔從凡塵開始')
        check(ev("getComputedStyle(document.body,'::before').backgroundImage.includes('cover.webp')"), '介紹頁後面接著封面圖，不是全黑')
        p.wait_for_function("!document.getElementById('coverOut')")
        p.locator('[data-m=introok]').click()
        p.clock.run_for(600)
        check(p.locator('#nmIn').is_visible() and not ev("document.body.classList.contains('cv-bg')"), '進到選角')
        p.context.close()
    p, ev = opened(b, IOS, enter=False)
    p.locator('[data-cv=ok].go').click()
    p.reload()
    p.clock.run_for(600)
    check(p.locator('#cover').is_visible() and p.locator('.cv-st').count() == 0, '教過一次就不再跳')
    p.locator('[data-cv=tip]').click()
    check('加入主畫面' in p.locator('.cv-st').inner_text(), '右下角可以再看')
    p.keyboard.press('Escape')
    check(p.locator('.cv-st').count() == 0 and p.locator('#cover').is_visible(), '返回鍵收起教學')
    p.locator('[data-cv=imp]').click()
    p.clock.run_for(500)
    check(ev("(e=>{const b=e.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight})($('imTx'))"), '第一次玩也能直接匯入存檔')
    ev('OH.svback();0')
    p.clock.run_for(500)
    check(p.locator('#nmIn').is_visible(), '匯入頁返回到選角，不會空白')
    p.context.close()
    for ua, app, n in ((PC, False, '電腦'), (IOS, True, '從主畫面開啟')):
        p, ev = opened(b, ua, app=app, enter=False)
        check(p.locator('#cover [data-cv=free]').is_visible() and p.locator('.cv-st').count() == 0 and p.locator('[data-cv=tip]').count() == 0, f'{n} 只有封面，沒有教學')
        p.context.close()

    # 介紹頁還開著就直接讀進存檔（試玩情境）：背景圖不能留下來蓋住首頁
    p, ev = opened(b, IOS)
    ev("(()=>{const c=newChar('青禾');c.sex='m';c.race='ren';c.fate={id:'free',done:true};closeModal();start({S:c})})();0")
    p.clock.run_for(500)
    p.wait_for_function("!document.getElementById('coverOut')")
    check(not ev("document.body.classList.contains('cv-bg')") and p.evaluate("!!document.elementFromPoint(195,300).closest('#h2')"), '讀進存檔後介紹頁背景移除')
    p.context.close()

    # 淡出：封面的字先全部消失，後面的畫面才露出來
    p, ev = opened(b, IOS, clock=False, enter=False)
    p.locator('[data-cv=ok].go').click()
    ev("(()=>{const f=Element.prototype.animate;window.__a=[];Element.prototype.animate=function(){const x=f.apply(this,arguments);x.pause();window.__a.push(x);return x}})();0")
    p.locator('[data-cv=free]').click();p.locator('#cover [data-cv=mortal]').click()
    for t in range(0, 600, 30):
        r = ev(f"(()=>{{for(const a of window.__a)a.currentTime=Math.min({t},a.effect.getTiming().duration-.01);const g=$('coverOut');return [+getComputedStyle(g).opacity,Math.max(...[...g.children].map(c=>+getComputedStyle(c).opacity))]}})()")
        check(r[0] == 1 or r[1] < .01, f'{t} 毫秒 新舊文字不疊在一起 {r}')
    ev("window.__a.forEach(a=>a.finish());0")
    p.wait_for_function("!document.getElementById('coverOut')")
    check(p.locator('[data-m=introok]').is_visible(), '淡出後影像移除')
    p.context.close()

    # 一之二、選存檔
    K = "(()=>{const o={};for(let i=1;i<=5;i++){const d=readSlotData(i);if(d)o[i]=d.name}return o})()"
    for w, h in ((390, 844), (390, 664), (320, 568)):
        p, ev = opened(b, IOS, w, h)
        new_role(p)
        ev("S.realm=2;S.stage=1;S.flags.bakR=2;save();writeSlot(3,Object.assign(gameSnapshot(),{name:'沈無咎',realm:3,stage:0,race:'yao',gen:2}));0")
        old3 = ev("localStorage.getItem(slotKey(3))")
        p.reload()
        p.clock.run_for(800)
        t = p.locator('#cover').inner_text()
        check('繼續遊戲' in t and '青禾・築基中期' in t, '繼續遊戲寫角色名與境界')
        p.locator('[data-cv=free]').click();p.locator('#cover [data-cv=mortal]').click()
        t = p.locator('.cv-st').inner_text()
        check(all(x in t for x in ('青禾', '築基中期', '沈無咎', '第二世', '半妖', '創新角色', '還有 3 格空位')) and ev(fit), f'{w}×{h} 列出所有存檔與創新角色')
        p.locator('[data-cv=load][data-k="3"]').click()
        p.clock.run_for(500)
        check(ev('S.name') == '沈無咎' and ev('curSlot') == 3 and p.locator('#cover').count() == 0, '選哪個就進哪個')
        check(ev("readSlotData(1).name+readSlotData(1).realm") == '青禾2', '換角色不動到另一個存檔')
        p.reload()
        p.clock.run_for(800)
        check('沈無咎' in p.locator('[data-cv=go]').inner_text(), '下次繼續的是上次玩的角色')
        p.locator('[data-cv=go]').click()
        check(p.locator('#cover').count() == 0 and ev('S.name') == '沈無咎', '繼續遊戲直接進去')
        # 新角色放到空槽；創到一半關掉可以接著創
        p.reload()
        p.clock.run_for(800)
        p.locator('[data-cv=free]').click();p.locator('#cover [data-cv=mortal]').click()
        p.locator('[data-cv=new]').click()
        p.clock.run_for(500)
        check(p.locator('#nmIn').is_visible() and ev('curSlot') == 2, '創新角色用第一個空槽')
        p.fill('#nmIn', '新人')
        p.reload()
        p.clock.run_for(800)
        check('繼續創角' in p.locator('[data-cv=go]').inner_text(), '創到一半關掉，封面可以接著創')
        p.locator('[data-cv=go]').click()
        check(p.locator('#nmIn').input_value() == '新人', '草稿還在')
        p.locator('[data-m=begin]').click()
        p.clock.run_for(700)
        check(ev(K) == {'1': '青禾', '2': '新人', '3': '沈無咎'} and ev('S.fate.id') == 'free', f'三個角色都在 {ev(K)}')
        # 五格都滿
        ev("for(const i of [4,5])writeSlot(i,Object.assign(gameSnapshot(),{name:'滿'+i}));0")
        p.reload()
        p.clock.run_for(800)
        p.locator('[data-cv=free]').click();p.locator('#cover [data-cv=mortal]').click()
        check('五格都滿了，要選一格取代' in p.locator('.cv-st').inner_text() and p.locator('[data-cv=new]').count() == 0 and ev(fit), f'{w}×{h} 五格都滿也放得下')
        p.locator('[data-cv=full]').click()
        check(p.locator('[data-cv=rep]').count() == 5 and ev(fit), '選一格取代')
        p.locator('[data-cv=rep][data-k="4"]').click()
        t = p.locator('.cv-st').inner_text()
        check('取代「滿4」？' in t and '無法復原' in t and ev(fit) and ev("dec(document.querySelector('.cv-st textarea').value).name") == '滿4', '取代前再確認，可以先複製存檔碼')
        p.locator('[data-cv=copy]').click()
        p.wait_for_function("document.querySelector('[data-cv=copy]').textContent!=='複製存檔碼'")
        check(p.locator('[data-cv=copy]').inner_text() in ('已複製', '請長按上面的文字拷貝'), '複製有回應')
        p.locator('.cv-st [data-cv=full]').click()
        p.locator('.cv-st [data-cv=mortal]').click();p.locator('.cv-st [data-cv=free]').click()
        p.locator('.cv-st [data-cv=ok]').click()
        check(p.locator('.cv-st').count() == 0 and ev(K)['4'] == '滿4', '一路返回，什麼都沒變')
        p.locator('[data-cv=free]').click();p.locator('#cover [data-cv=mortal]').click()
        p.locator('[data-cv=full]').click()
        p.locator('[data-cv=rep][data-k="4"]').click()
        p.locator('.cv-st [data-cv=new]').click()
        p.clock.run_for(500)
        check(ev(K)['4'] == '滿4' and ev('curSlot') == 4, '還沒入山修行，舊角色還在')
        p.fill('#nmIn', '取代者')
        p.locator('[data-m=begin]').click()
        p.clock.run_for(700)
        check(ev(K) == {'1': '青禾', '2': '新人', '3': '沈無咎', '4': '取代者', '5': '滿5'}, '只取代選的那一格')
        check(ev("JSON.parse(localStorage.getItem(slotKey(3))).realm") == 3 and bool(old3), '其他存檔內容不變')
        p.context.close()

    # 已經有存檔、第一次看到教學：先教匯出
    p, ev = opened(b, IOS)
    new_role(p)
    ev("S.realm=2;S.stage=1;S.flags.bakR=2;save();localStorage.removeItem('jx_tip_home');0")
    p.reload()
    p.clock.run_for(800)
    t = p.locator('.cv-st').inner_text()
    check('存檔是分開的' in t and '先匯出存檔碼' in t, '已有存檔時先教匯出')
    p.locator('[data-cv=code]').click()
    p.clock.run_for(500)
    r = ev("(e=>{const b=e.getBoundingClientRect();return [e.value.startsWith('JXXL1:'),b.top>=0&&b.bottom<=innerHeight]})($('exTx'))")
    check(p.locator('#cover').count() == 0 and r == [True, True], f'先匯出存檔碼：直接到存檔頁的備份區 {r}')
    # 坐化畫面這種讀檔就跳的視窗，也要在封面後面
    ev("S.dead=true;S.cause='壽元耗盡';save();0")
    p.reload()
    p.clock.run_for(900)
    check(p.evaluate("!!document.elementFromPoint(195,800).closest('#cover')") and '已坐化' in p.locator('[data-cv=go]').inner_text(), '讀檔跳出的視窗不會蓋住封面')
    p.locator('[data-cv=free]').click();p.locator('#cover [data-cv=mortal]').click()
    check('已坐化' in p.locator('.cv-st').inner_text(), '選存檔標出已坐化')
    p.keyboard.press('Escape')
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
    new_role(p)
    ev("S.needMode=1;delete S.fate;save();0")
    again(p)
    p.clock.run_for(900)
    check(ev("S.fate.id==='free'&&!S.needMode&&!navOpen()&&readSlotData(1).fate.id==='free'"), '重開後補成自由問道，直接進首頁')
    # 更早、連標記都沒有的存檔：讀檔不改，點了主線才補
    ev("delete S.fate;save();0")
    again(p)
    p.clock.run_for(900)
    check(ev('!S.fate') and ev('!navOpen()'), '很舊的存檔讀檔時不動')
    ev("$('h2').querySelector('[data-h=line]').click();0")
    p.clock.run_for(500)
    check(ev("S.fate.id==='free'&&!navOpen()"), '點主線那行就是自由問道')
    raw = (ROOT / 'index.html').read_text(encoding='utf8')
    t = raw[raw.index('<li><b>入道方式</b>') - 20000:raw.index('<b>加到主畫面</b>（手機）') + 3000]
    check('執念入道重新製作中，暫未開放' in t and not any(w in t for w in ('悔婚雪恥', '奇藥救親', '阿禾', '青雲台', '續髓丹')), '玩法說明不再介紹執念內容')
    check(ev("!!getFateDefs().revenge&&!!getFateDefs().cure&&typeof buildCureIntro==='function'"), '執念的資料與流程保留')
    p.context.close()
    check(not errors, f'沒有錯誤 {errors[:3]}')


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM_PATH'))
        main(b)
        b.close()
