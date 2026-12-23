"""V17.6.49 事件、結果、出關、主線信件與確認視窗。從儲存庫根目錄執行 python tests/scene.py"""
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

    def art():
        p.wait_for_timeout(650)
        p.touchscreen.tap(width / 2, 24)
        p.wait_for_timeout(60)

    def fits(label):
        check(ev("(()=>{const c=$('card');return c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth})()"), label + '：整頁不捲動、不超寬')
        check(ev("[...$('card').querySelectorAll('.pg-dock button')].every(b=>{const r=b.getBoundingClientRect();return r.height>=43&&r.right<=innerWidth})"), label + '：按鈕夠大')

    def cls():
        return ev("$('card').className")
    title = "$('modal').open?$('card').querySelector('h3')?.textContent||'':''"
    txt = lambda q='#card': p.locator(q).first.inner_text()

    # 事件
    char()
    go("curArea=AREAS[1];curEv=EVENTS.find(e=>typeof e.t==='string'&&e.t.startsWith('三名劫修'));renderEvent()")
    check('pg-scene' in cls(), '事件是整頁')
    fits('事件')
    check('勝算 ' in txt('#card .pick') and '（' not in txt('#card .pick'), '勝算移到右側')
    check('−430' in txt('#card .pick em.warn'), '會失去的靈石是紅字')
    t = ev("$('card').textContent")
    art()
    check(ev("$('card').textContent") == t and ev("$('modal').open"), '事件進行中點山水沒有反應')
    tap('#card [data-m=arm]')
    check(ev("!!S.armed&&$('card').className.includes('pg-scene')") and p.locator('#card .talbar .on').count() == 1, '祭符可以選，版面不變')
    tap('#card .pick button:has-text("交出")')
    check(ev('S.stones') == 430 and p.locator('#card .pg-dock [data-m=area2]').count() == 1, '選項照常生效')

    # 結果：得失、金色按鈕、點山水
    char()
    go("pgInj=0;curArea=AREAS[1];notes=['得凝露草×2。','心境+3。','心境+2。'];showResult('你在石縫裡翻找半日。')")
    check(txt('#card .pg-say p') == '你在石縫裡翻找半日。' and p.locator('#card .pg-say>p').count() == 1, '得失從文字移走')
    g = txt('#card .pg-gain').split()
    check(g == ['凝露草', '+2', '心境', '+5'], f'得失合併列出 {g}')
    check(p.locator('#card .pg-dock .go').inner_text() == '繼續歷練', '沒受傷時金色是繼續歷練')
    check('心境+3' in ev('S.log[0].s'), '紀事保留完整文字')
    fits('結果')
    art()
    check(not ev("$('modal').open"), '點山水等於回洞府')
    char()
    go("pgInj=0;S.inj=6;curArea=AREAS[1];notes=['心境−4。'];showResult('狼妖一爪拍來。')")
    check(p.locator('#card .pg-dock .go').inner_text() == '回洞府', '受傷時金色是回洞府')
    check('要養 6 個月' in txt('#card .pg-gain .bad') and '−4' in txt('#card .pg-gain b.warn >> nth=0') + txt('#card .pg-gain'), '受傷與損失紅字')
    tap('#card [data-m=area2]')
    check(ev("$('modal').open"), '受傷仍可繼續歷練')

    # 拆解規則：引號內、認不得的不動
    cases = {'他說：「心境+3。」': ('他說：「心境+3。」', 0), '你走進石室，得寒鐵×2、心境−1。': ('你走進石室。', 2), '你買下了千年雪蓮。': ('你買下了千年雪蓮。', 0),
             '重傷之下，修為散失120。': ('', 1), '因果+1、心境+5。': ('', 2), '對方拗不過你，以40靈石成交。': ('對方拗不過你，以40靈石成交。', 0)}
    for a, (b, n) in cases.items():
        r = ev(f'pgSplit({json.dumps(a)})')
        check(r['text'] == b and len(r['G']) == n, f'拆解「{a}」→「{r["text"]}」{len(r["G"])} 項')

    # 文字很長：只有中間捲動
    char()
    go("curArea=AREAS[1];showResult(Array(16).fill('你在山道上走了很久，雨一直沒有停，前面的路被落石堵住，只能繞過去。').join('\\n'))")
    fits('長結果')
    check(ev("(()=>{const s=$('card').querySelector('.pg-say');return s.scrollHeight>s.clientHeight})()"), '長文字在中間捲動')
    b = p.locator('#card .pg-dock .go').bounding_box()
    check(b['y'] + b['height'] <= height, '按鈕固定在畫面內')
    ev('closeModal();0')

    # 出關：要處理的事點過去再回來
    char("S.pets=[{u:'p1',sp:'wolf',st:0,fm:0,lv:5,xp:0,loy:24,age:36,fed:S.m,life:480}];S.pets[0].sp=PETS.wolf?'wolf':Object.keys(PETS)[0];S.org={t:'sect',sid:'qingyun',r:0,guest:0,c:5,m0:0,joined:0,strike:0,best:0,earned:0,paid:0}")
    out = "modal(`<h3>出關</h3><p>閉關十年，修為增長1592。</p><h4>故人與支線</h4><ul class='steps'><li>青石村傳來消息。</li></ul><div class='row'><button data-m='ocave' data-id='120'>繼續閉關（十年）</button><button class='go' data-m='close'>出關</button></div>`)"
    go(out)
    check('+1592' in txt('#card .pg-gain') and '青石村傳來消息' in txt() and '忠誠剩 24' in txt() and '年貢還差' in txt(), '出關摘要齊全')
    check('再閉十年' in txt('#card .pg-ft'), '可以再閉一次')
    tap('#card [data-m=pgtodo][data-id=pet]')
    check(ev("$('card').textContent").find('24') > 0 and ev(title) != '出關', '點過去餵養')
    tap('#card [data-m=h2back]')
    check(ev(title) == '出關' and 'pg' in cls(), '返回出關頁')
    tap('#card .pg-ft [data-m=close]')
    check(not ev("$('modal').open"), '回洞府')

    # 主線信件
    char("S.realm=0;S.stage=0;S.xw=0;S.fate={id:'revenge',phase:0,flaw:0,hist:[]};S.fate.mail=buildIntroMail(1,S.fate)")
    go('openFateModal()')
    fits('主線信件')
    check(p.locator('#mailConfirmBtn').is_disabled(), '沒選之前不能確定')
    tap('#card .fate-opt')
    tap('#mailConfirmBtn')
    check(ev('S.fate.phase') == -4 and 'pg-scene' in cls(), '選完進下一封')
    ev('closeModal();0')

    # 確認視窗
    char()
    go('confirmReset()')
    bs = ev("[...$('card').querySelectorAll('.row button')].map(b=>[b.textContent,b.className])")
    check(bs[0] == ['確定重來', 'risk'] and bs[1] == ['再想想', 'go'], f'危險按鈕紅色在左、再想想金色 {bs}')
    check('sht' in cls(), '確認從底部展開')
    p.wait_for_timeout(650)
    p.touchscreen.tap(width / 2, 60)
    p.wait_for_timeout(60)
    check(not ev("$('modal').open") and ev('!!S'), '點空白等於再想想')
    char("S.org={t:'sect',sid:'qingyun',r:0,guest:0,c:5,m0:0,joined:0,strike:0,best:0,earned:0,paid:0}")
    go('leaveModal()')
    check(p.locator('#card .risk').count() == 2, '退宗與叛逃是紅色')

    # 傳送陣：付不起時留在原面板並用紅字說明，付得起就切換，兩者都不關面板
    for k, name in (('explore', '外出歷練'), ('tour', '下山遊歷')):
        char('S.stones=5')
        tap(f'#h2 [data-h={k}]')
        a = ev('[S.m,S.day||0,S.stones]')
        for _ in range(2):
            tap('#card [data-m=tpn]')
            cost = ev('TP_COST()')
            w = txt('#card .tp-warn')
            check(ev(title).startswith(name) and '靈石不足' in w and str(cost) in w and '只有 5' in w, f'{name}：靈石不足留在面板「{w}」')
            check(ev('[S.m,S.day||0,S.stones]') == a and not ev('S.tpNext'), f'{name}：不扣靈石、不耗時間、沒有選上')
        b = p.locator('#card .tp-warn').bounding_box()
        check(b['y'] + b['height'] <= height, '提示在畫面內')
        tap('#card [data-m=close]')
        tap(f'#h2 [data-h={k}]')
        check(p.locator('#card .tp-warn').count() == 0, '重新打開面板不殘留提示')
        ev('S.stones=TP_COST();closeModal();h2Hide();render();0')
        tap(f'#h2 [data-h={k}]')
        tap('#card [data-m=tpn]')
        check(ev(title).startswith(name) and ev('S.tpNext') == 1 and ev('S.stones===TP_COST()'), f'{name}：剛好付得起可以選，留在面板')
        tap('#card [data-m=tpn]')
        check(ev(title).startswith(name) and not ev('S.tpNext'), f'{name}：再點一次取消')
        # 選好之後靈石花掉了：重開面板會取消並說明，不會默默改成步行
        ev('S.tpNext=1;S.stones=0;closeModal();render();0')
        tap(f'#h2 [data-h={k}]')
        check(not ev('S.tpNext') and '只有 0' in txt('#card .tp-warn'), f'{name}：選好後靈石不夠會取消並說明')
        ev('closeModal();0')
    char('S.stones=1000')
    tap('#h2 [data-h=explore]')
    tap('#card [data-m=tpn]')
    a = ev('[S.m,S.stones-TP_COST()]')
    tap('#card [data-m=area][data-i="0"]')
    check(ev('S.m') == a[0] and ev('S.day') == 1 and ev('!S.tpNext'), '選好傳送陣出發：一日來回')
    ev('curEv=null;S.armed=null;closeModal();0')
    ev('h2On=false;S.stones=5;0')
    go('areaModal()')
    tap('#card [data-m=tpn]')
    check(ev(title) == '外出歷練' and '靈石不足' in txt('#card .tp-warn'), '舊版首頁同樣留在面板')
    ev('h2On=true;closeModal();0')

    # 大境界、小喜訊
    char('S.realm=3')
    go("big('win','晉入金丹期','壽元增至500年。')")
    check('rise' in cls() and 'jindan' in ev("$('card').querySelector('.pg-art').style.backgroundImage"), '晉升顯示新境界插圖')
    fits('晉升')
    tap('#card [data-m=close]')
    check(not ev("$('modal').open"), '晉升按繼續關閉')

    # 逃亡、執法堂
    char('S.org=null;S.flee={step:1,need:5,heat:60,kills:0,friend:0}')
    go("fleeModal('警鐘響了。')")
    fits('逃亡')
    check(p.locator('#card .pg-dock [data-m=fr]').count() >= 3, '逃亡選項齊全')
    char('S.org=null;S.flee=null;S.jud={sev:50,plea:0,back:0}')
    go('jdModal()')
    fits('執法堂')

    # 戰鬥、手動控火維持原樣；舊版首頁不套用
    char()
    go("curArea=AREAS[1];curEv=EVENTS.find(e=>typeof e.t==='string'&&e.t.startsWith('三名劫修'));renderEvent()")
    tap('#card .pick button:has-text("力戰")')
    check(p.locator('#card [data-m=ba]').count() > 3 and 'pg' not in cls().split() and 'sht' not in cls(), '戰鬥維持原樣')
    ev('BT=null;curEv=null;0')
    char()
    go('dkOpen(0)')
    tap('#card [data-m=dkgo]')
    check(ev("!!$('card').querySelector('.dkplay')"), '手動控火照常開始')
    ev("dkEnd('quit');0")
    p.wait_for_timeout(60)
    check('pg-ask' in cls() and p.locator('#card [data-m=alch]').is_visible(), '煉製結果從底部展開')
    ev('closeModal();h2On=false;0')
    go("curArea=AREAS[1];showResult('測試。心境+3。')")
    check(cls().strip() == 'card' and '心境+3' in txt(), '舊版首頁維持原樣')
    ev('h2On=true;closeModal();0')
    check(not errors, f'無未捕捉腳本錯誤 {errors}')
    ctx.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for w, h in ((360, 740), (395, 797)):
            run(b, w, h)
        b.close()
