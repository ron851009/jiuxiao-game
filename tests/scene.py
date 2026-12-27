"""V17.6.49 事件、結果、出關、主線信件與確認視窗。從儲存庫根目錄執行 python tests/scene.py"""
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
    check(g == ['一階凝露草', '+2', '心境', '+5'], f'得失合併列出 {g}')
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
    char("S.pets=[{u:'p1',sp:'wolf',st:0,fm:0,lv:5,xp:0,loy:24,age:36,fed:S.m,life:480}];S.pets[0].sp=PETS.wolf?'wolf':Object.keys(PETS)[0];S.org={t:'sect',sid:'qingyun',r:0,guest:0,c:5,m0:0,joined:0,strike:0,best:0,earned:0,paid:0};S.stones=0;S.flags.dues1=null")
    out = "modal(`<h3>出關</h3><p>閉關十年，修為增長1592。</p><h4>故人與支線</h4><ul class='steps'><li>青石村傳來消息。</li></ul><div class='row'><button data-m='ocave' data-id='120'>繼續閉關（十年）</button><button class='go' data-m='close'>出關</button></div>`)"
    go(out)
    check('+1592' in txt('#card .pg-gain') and '青石村傳來消息' in txt() and '忠誠剩 24' in txt() and '年貢還差 10' in txt(), '出關摘要齊全')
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
    tap('#card [data-m=place][data-id=valley]')
    tap('#card [data-m=area][data-i="0"]')
    check(ev('S.m') == a[0] and ev('S.day') == 1 and ev('!S.tpNext'), '選好傳送陣出發：一日來回')
    ev('curEv=null;S.armed=null;closeModal();0')
    ev('h2On=false;S.stones=5;0')
    go('areaModal()')
    tap('#card [data-m=tpn]')
    check(ev(title) == '外出歷練' and '靈石不足' in txt('#card .tp-warn'), '舊版首頁同樣留在面板')
    ev('h2On=true;closeModal();0')

    # 兜售靈材：寫的數量、價錢和實際入帳一致
    n = 0
    for i in ev("EVENTS.map((e,i)=>e.tp==='mat_sell'?i:-1).filter(i=>i>=0)")[:40]:
        for j in (0, 1):
            r = ev(f"""(()=>{{S.bag={{}};S.stones=99999;S.wx=99;const e=EVENTS[{i}],id=Object.keys(ITEMS).filter(k=>e.t.includes(ITEMS[k].n)).sort((a,b)=>ITEMS[b].n.length-ITEMS[a].n.length)[0],nm=ITEMS[id].n,l=e.ch[{j}],pr={j}?null:+l.t.match(/花 (\\d+) 靈石買下 1 份/)[1],x=l.r();return [S.bag[id]||0,99999-S.stones,pr,x,pgSplit(x).G.map(g=>[g.n,g.v]),nm]}})()""")
            if not r[0] and r[1] == 0:
                continue  # 沒談成
            n += 1
            assert r[0] == 1 and (r[2] is None or r[1] == r[2]) and [r[5], 1] in r[4] and ['靈石', -r[1]] in r[4], r
    check(n > 40, f'兜售靈材 {n} 筆，文字、入帳、扣款一致')

    # 年貢：預估與實扣一致，寫明貢獻與靈石，年底只有一筆結算
    for c, st, paid in ((23, 800, 0), (500, 800, 0), (0, 800, 5), (10, 30, 0)):
        char(f"S.stage=1;S.xw=10;S.m=120;S.age=360;S.stones={st};S.useStone=false;S.flags.dues1=null;S.org={{t:'sect',sid:'tianjian',r:1,guest:0,c:{c},m0:12,joined:12,strike:0,best:0,earned:300,paid:{paid}}}")
        go('secxY=1;secxModal()')
        s = [x for x in txt().split('\n') if '靈石' in x or '貢獻' in x or '繳' in x]
        s = '・'.join(s)
        f = ev('duesForecast(12,false)')
        a = ev('[S.org.c,S.stones]')
        ev('closeModal();for(let k=0;k<4&&S.m<132;k++)seclude(132-S.m);0')  # 不夠繳時年底前會被叫醒一次
        b = ev('[S.org.c,S.stones]')
        logs = [x for x in ev('S.log.slice(0,12).map(x=>x.s)') if x.startswith('年底結算')]
        check(a[0] - b[0] == f['cUsed'] and a[1] - b[1] == f['sUsed'] and len(logs) == 1, f'年貢預估＝實扣（貢獻 {f["cUsed"]}、靈石 {f["sUsed"]}）：{logs[0]}')
        if not f['short']:
            check((f'貢獻 {f["cUsed"]}' in s or not f['cUsed']) and (f'{f["sUsed"]} 靈石' in s or not f['sUsed']), f'自訂閉關寫明「{s}」')
        ev('curEv=null;closeModal();0')

    # 說明「？」：連續開合、換頁再回來都能展開
    char()
    go('alchModal()')
    for i in range(6):
        tap('#card .pg-q')
        check(p.locator('#card .pg-help').is_visible() == (i % 2 == 0), f'說明第 {i + 1} 次點擊')
    ev("pgHelp='dan';$('card').querySelector('.pg-help').hidden=true;0")
    tap('#card .pg-q')
    check(p.locator('#card .pg-help').is_visible(), '狀態不同步時也一次就展開')
    ev('closeModal();0')

    # 首頁指引進任務頁，返回首頁或指引；從江湖進去仍回江湖
    char('S.flags.xt={}')
    tap('#h2 [data-h=line]')
    check(ev(title) == '任務' and txt('#card .pg-ft') == '返回', '首頁領獎進任務頁')
    tap('#card .pg-ft button')
    check(not ev("$('modal').open") and not ev('h2Open'), '返回首頁')
    char('S.realm=1;S.flags.xt={xt1:1}')
    tap('#h2 [data-h=line]')
    tap('#h2Sheet [data-h=mq]')
    tap('#card .tabs button:nth-child(3)')
    tap('#card .pg-ft button')
    check(not ev('h2Open') and ev("$('h2Sheet').hidden") and not ev("$('modal').open"), '從指引看里程碑，返回直接回首頁')
    ev('h2Hide();0')
    tap('#h2 [data-t=world]')
    tap('#h2Sheet [data-h=quest]')
    check(txt('#card .pg-ft') == '返回江湖', '從江湖進去寫返回江湖')
    tap('#card .pg-ft button')
    check(ev('h2Open') == 'world', '返回江湖')
    ev('h2Hide();0')

    # 天賦、任務：內容少時高度跟著內容，沒有大片空白
    gap = "(()=>{const c=$('card'),f=c.querySelector('.pg-ft'),p=f.previousElementSibling;return f.getBoundingClientRect().top-p.getBoundingClientRect().bottom})()"
    char("S.talent=['tongling'];S.realm=1;S.flags.xt={};for(const x of XIANTU_STEPS)if(x.req<=1)S.flags.xt[x.id]=1;S.quests=[{id:Object.keys(QDEF)[0],due:S.m+9}]")
    go("h2Go('talent')")
    check(ev(gap) < 40 and 'fit' in cls(), f'天賦頁下方空白 {ev(gap):.0f}')
    ev('closeModal();0')
    go("questModal('guide')")
    for k in (1, 3, 2, 1, 3):
        tap(f'#card .tabs button:nth-child({k})')
        check(ev(gap) < 40, f'任務頁籤 {k} 下方空白 {ev(gap):.0f}')
        b = p.locator('#card .pg-ft button').bounding_box()
        check(b['y'] + b['height'] <= height, '返回鍵在畫面內')
    ev('closeModal();0')

    # 年貢：每一處的「還差」都是淨差（扣掉帳上貢獻與靈石）
    for c, st, paid in ((7, 0, 0), (0, 0, 0), (3, 8, 2), (500, 0, 0), (0, 900, 0)):
        char(f"S.realm=1;S.stage=1;S.m=121;S.stones={st};S.flags.dues1=null;S.org={{t:'sect',sid:'qingyun',r:1,guest:0,c:{c},m0:0,joined:0,strike:0,best:0,earned:300,paid:{paid}}}")
        net = max(0, ev('quota()') - paid - c - st // 3)
        left = ev('quota()') - paid
        check(ev('duesShort()') == net and ev('duesLeft()') == left, f'淨差 {net}（未繳 {left}、貢獻 {c}、靈石 {st}）')
        seen = {}
        ev("h2Show('sect');0")
        seen['宗門選單'] = p.locator('#h2Sheet').inner_text()
        ev('h2Hide();0')
        for k, js in (('貢獻堂', 'OH.oshop()'), ('報備', 'baoModal()')):
            go(js)
            seen[k] = txt()
            ev('closeModal();0')
        go("modal(`<h3>出關</h3><p>閉關九個月，修為增長10。</p><p class='warn'>今年的年貢還差 ${duesShort()}，帳上的貢獻與靈石都不夠補。</p><ul class='steps'></ul><div class='row'><button class='go' data-m='close'>出關</button></div>`)")
        s = txt('#card .pg-list') if p.locator('#card .pg-list').count() else txt()
        ev('closeModal();0')
        check((f'今年年貢還差 {net}' in s) == (net > 0), '出關頁按鈕與內文同一個數字')
        for k, v in seen.items():
            nums = re.findall(r'(?:年貢|今年)還差 (\d+)', v)
            check(all(int(x) == net for x in nums) and (nums or not net), f'{k}：還差 {nums or "（帳上足夠）"}')

    # 行囊、法寶、上繳：內容少時貼齊內容
    char("S.realm=1;S.stage=1;S.bag={herb:3,qi:2,huo:1,iron:2};S.org={t:'sect',sid:'qingyun',r:0,guest:0,c:7,m0:0,joined:0,strike:0,best:0,earned:0,paid:0}")
    for name, js in (('行囊', 'bagModal()'), ('法寶', 'artModal()'), ('上繳', 'OH.oturn()')):
        go(js)
        n = max(1, p.locator('#card .tabs button').count())
        for k in range(n):
            if n > 1:
                tap(f'#card .tabs button:nth-child({k + 1})')
            if name == '上繳' and ev("$('card').scrollHeight>$('card').clientHeight+1"):  # 收購目錄較長，矮螢幕可捲動
                check(height < 760, '上繳只在矮螢幕捲動')
                continue
            check('fit' in cls() and ev(gap) < 40, f'{name} 第 {k + 1} 頁下方空白 {ev(gap):.0f}')
            b = p.locator('#card .pg-ft button').first.bounding_box()
            check(b['y'] + b['height'] <= height, f'{name} 返回鍵在畫面內')
        ev('closeModal();0')
    ev("for(const k of Object.keys(ITEMS))S.bag[k]=2;0")
    go('OH.oturn()')
    check('fit' not in cls() and ev("$('card').scrollHeight>$('card').clientHeight"), '東西多時仍是整頁、可捲動')
    ev('closeModal();0')
    check('百草谷' in ev('CHAR_ARCS.huamian[0].s()') and '百花谷' not in ev('CHAR_ARCS.huamian[0].s()'), '花眠第一段故事在百草谷')

    # 所有整頁：放得下就貼齊內容，放不下就整頁捲動，兩者都沒有大片空白
    full = "(()=>{const c=$('card');return c.classList.contains('fit')?c.scrollHeight<=c.clientHeight+1:c.scrollHeight>c.clientHeight-64})()"
    org = "S.org={t:'sect',sid:'qingyun',r:0,guest:0,c:7,m0:0,joined:0,strike:0,best:0,earned:0,paid:0}"
    pages = [('宗門任務', 'OH.otask()'), ('貢獻堂', 'OH.oshop()'), ('宗門洞府', 'OH.ocavem()'), ('上繳', 'OH.oturn()'), ('報備', 'baoModal()'), ('煉丹', 'alchModal()'), ('制符', 'talModal()'),
             ('煉器', "pgQi='make';qiModal()"), ('修復強化', "pgQi='fix';qiModal()"), ('坐騎法寶', "pgQi='ride';qiModal()"), ('陣法', 'zhenModal()'), ('坊市買', "shopTab='buy';shopModal()"),
             ('坊市賣', "shopTab='sell';shopModal()"), ('委託板', 'wtModal()'), ('靈田', "dfTab='field';dfModal()"), ('靈寵', "dfTab='pet';dfModal()"), ('坐騎', "dfTab='mount';dfModal()"),
             ('功法', 'gfModal()'), ('行囊', 'bagModal()'), ('法寶', 'artModal()'), ('身世', "h2Go('life')"), ('個人', "h2Go('me')"), ('存檔', "h2Go('save')"), ('版本', "h2Go('ver')")]
    for few in (1, 0):
        char(f"S.realm={1 if few else 3};S.stage=1;S.stones={50 if few else 90000};S.bag={{herb:3}};" + ('' if few else 'for(const k of Object.keys(ITEMS))S.bag[k]=3;') + org)
        fit = []
        for name, js in pages:
            go(js)
            check('pg' in cls() and ev(full) and ev(gap) < 64, f'{name}（{"東西少" if few else "東西多"}）空白 {ev(gap):.0f}{"・貼齊" if "fit" in cls() else "・整頁"}')
            fit.append('fit' in cls())
            b = p.locator('#card .pg-ft button').first.bounding_box()
            check(b['y'] >= 0 and b['y'] + b['height'] <= height, f'{name} 返回鍵在畫面內')
            ev("closeModal();h2Hide();shopTab='buy';pgQi='make';0")
        check(any(fit), '有頁面貼齊內容')

    # 版號：測試站首頁、選單、版本說明都有 -test 後綴，正式站沒有
    ver = ev("document.querySelector('.foot .jx-release').textContent")
    for on in (0, 1):
        ev(f"document.documentElement.classList.toggle('jx-test',{'true' if on else 'false'});render();h2Show('menu');0")
        s = p.locator('#h2Sheet').inner_text()
        ev('h2Hide();0')
        h = p.locator('#h2 .h2-top').inner_text()
        ev("h2Go('ver');0")
        v = txt()
        ev('closeModal();0')
        m = re.search(re.escape(ver) + r'-test\.\d+', h)
        check(bool(m) == bool(on) and all((m.group() if on else ver) in x for x in (s, v)), f'{"測試站" if on else "正式站"}版號 {m.group() if m else ver}')
        check(on or '-test' not in h + s + v, '正式站不出現測試字樣')
        check(ev('document.documentElement.scrollWidth<=innerWidth'), '版號不超寬')
    ev("document.documentElement.classList.remove('jx-test');render();0")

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

    # 戰鬥：底排固定、重擊提醒、連按保護
    fight = ("curArea=AREAS[1];curEv=EVENTS.find(e=>e.beast&&inArea(e,AREAS[1])&&e.w>0&&okEv(e));renderEvent();"
             "startBattle(curEv.ch.findIndex(c=>/勝算/.test(typeof c.t==='function'?c.t():c.t)),{e:lvl()});BT.intent={k:'atk',d:'作勢撲擊'};renderBattle()")
    char("for(const k of ['huo','lei','tl','fy','zp1','zp2','zp3','zp4','dun','heal'])S.bag[k]=2")
    go(fight)
    check('pg-scene' in cls(), '戰鬥是整頁')
    fits('戰鬥（道具最多）')
    ids = lambda q: ev(f"[...$('card').querySelectorAll('{q} button')].map(b=>b.dataset.id)")
    check(ids('.pg-bt>.main') == ['atk', 'skill', 'def'], '出招列是攻擊、鬥技、防禦')
    check(set(ids('.du-view')) == {'flee','dun','pill','z:zp1','z:zp2','z:zp3','z:zp4','t:huo','t:lei','t:tl','t:fy'} and ids('.pg-bt>.esc')[-1]=='quick', '撤退與九個道具選項全保留，首回合有速戰')
    for cat in ['talisman','pill','pan','flee','log']:
        before = ev('JSON.stringify([BT,S.bag])')
        tap('#card [data-du='+cat+']')
        check(p.locator('.du-sheet').is_visible(), cat+' 展開')
        tap('#card .du-sheet header button')
        check(ev('JSON.stringify([BT,S.bag])')==before, cat+' 返回不動戰況或背包')
    check(p.locator('#card .main .go').get_attribute('data-id') == 'atk', '平常攻擊是金色')
    box = p.locator('#card [data-id=atk]').bounding_box()
    ev("for(const k of ['huo','lei','tl','fy','zp1','zp2','zp3','zp4','dun','heal'])delete S.bag[k];0")
    go("BT.intent={k:'smash',d:'重擊即將落下！'};BT.turn=1;renderBattle()")
    check(p.locator('#card .main .go').get_attribute('data-id') == 'def', '重擊將落時防禦變金色')
    check(p.locator('#card [data-id=atk]').bounding_box() == box, '道具用完，攻擊的位置不變')
    fits('戰鬥（沒有道具）')
    t = ev('BT.turn')
    art()
    check(ev('BT.turn') == t and ev("$('modal').open"), '戰鬥中點山水沒有反應')
    go("BT.hp=100;BT.ehp=1;BT.intent={k:'guard',d:'縮身'};renderBattle()")
    m = ev('S.m')
    p.locator('#card [data-id=atk]').tap()
    if not ev('!!BT'):
        go_btn = p.locator('#card .pg-dock .go').bounding_box()
        p.touchscreen.tap(go_btn['x'] + go_btn['width'] / 2, go_btn['y'] + 20)
        check(ev('S.m') == m and ev("$('modal').open"), '打完連按不會誤觸繼續歷練')
        p.wait_for_timeout(500)
        tap('#card [data-m=close]')
        check(not ev("$('modal').open"), '稍後按鈕恢復正常')
    ev('BT=null;curEv=null;closeModal();0')

    # 渡劫：受傷預估與實際相符
    char('S.realm=4;S.stage=3;S.xw=need();S.bag.hus=2;S.bag.huo=2;S.bag.heal=2')
    go('startTrib()')
    fits('渡劫')
    check(p.locator('#card .pg-pips i').count() == 3 and p.locator('#card .pg-pips .now').count() == 1, '三道天雷進度')
    for k in ('guard', 'hus', 't:huo', 'pill', 'raw'):
        go('TB.n=0;TB.hp=118;TB.mp=100;renderTrib()')
        b = p.locator(f'#card [data-id="{k}"]')
        est = int(''.join(c for c in b.locator('em').inner_text() if c.isdigit()))
        r = ev(f"(()=>{{const o=[];for(let i=0;i<30;i++){{S.bag.hus=2;S.bag.huo=2;S.bag.heal=2;TB.n=0;TB.hp=60;TB.mp=100;tribAct('{k}');o.push(+TB.log[TB.log.length-1].match(/受到(\\d+)點/)[1])}}return [Math.min(...o),Math.max(...o)]}})()")
        check(r[0] >= est * .88 - 1 and r[1] <= est * 1.12 + 1, f'{k} 預估 {est}，實際 {r}')
    go('TB.n=1;TB.hp=20;renderTrib()')
    check('可能撐不住' in txt('#card [data-id=raw]'), '撐不住時提醒')
    n = ev('TB.n')
    art()
    check(ev('TB.n') == n, '渡劫中點天雷圖沒有反應')
    ev('TB=null;closeModal();0')

    # 衝關：各境界都有成功率與兩顆按鈕
    for r in range(1, 6):
        char(f'S.realm={r};S.stage=3;S.xw=need();S.base=10;S.bag.calm=1;S.fate={{id:"free",done:true}}')
        go('preBreak()')
        if not ev("$('modal').open"):
            continue
        fits(f'衝關 {r}')
        check('%' in txt('#card .pg-odds') and p.locator('#card .pg-dock button').count() == (2 if r == 1 else 3), f'衝關 {r}：{txt("#card .pg-odds")}'.replace(chr(10), ' '))
        tap('#card .items button:enabled')
        check('pg-scene' in cls() and ev('!!S.qx||true'), '服用後留在衝關頁')
        ev('closeModal();0')

    # 手動控火：真的按住，溫度會升
    char()
    go('dkOpen(0)')
    check(p.locator('#card .pg-q4>div').count() == 4 and '穩定 40%' in txt(), '控火說明四個品級')
    tap('#card [data-m=dkgo]')
    check('pg-play' in cls(), '控火是整頁')
    fits('控火')
    b = p.locator('#dkfire').bounding_box()
    check(b['height'] >= 84 and b['y'] + b['height'] < p.locator('#card [data-m=dkquit]').bounding_box()['y'] + 1, '升火鍵夠大，放棄在下面')
    h0 = ev('DKS.heat')
    p.mouse.move(b['x'] + 60, b['y'] + 40)
    p.mouse.down()
    p.wait_for_timeout(350)
    h1 = ev('DKS.heat')
    p.mouse.up()
    p.wait_for_timeout(300)
    check(h1 > h0 and ev('!DKS.active||DKS.heat') is not None and ev('DKS.heat') < h1, f'按住升溫、放開降溫 {h0:.0f}→{h1:.0f}→{ev("DKS.heat"):.0f}')
    check('火候' in txt('#dktmp') and float(txt('#dktime')) > 0, '火候提示與倒數照常')
    ev("DKS.active&&dkEnd('quit');0")
    p.wait_for_timeout(60)
    check('pg-ask' in cls() and p.locator('#card [data-m=alch]').is_visible(), '煉製結果從底部展開')
    ev('closeModal();0')

    # 手動描符：真的描完
    char("S.tal.known.push(TAL[0].id);S.bag[GPAPER[TAL[0].g]]=3;S.bag.ink=3")
    go('fuOpen(TAL[0].id)')
    check(p.locator('#card .pg-q4>div').count() == 3, '描符說明三個品級')
    tap('#card [data-m=fugo]')
    fits('描符')
    strokes = ev('FUS.d.strokes')
    check(p.locator('#fux .pg-pips i').count() == len(strokes), '筆畫進度')
    for i, st in enumerate(strokes):
        r = p.locator('#fuboard').bounding_box()
        pt = lambda q: (r['x'] + q[0] * r['width'] / 320, r['y'] + q[1] * r['height'] / 360)
        p.mouse.move(*pt(st[0]))
        p.mouse.down()
        for q in st[1:]:
            p.mouse.move(*pt(q), steps=8)
        p.mouse.up()
        if i < len(strokes) - 1:
            check(p.locator('#fux .pg-pips .on').count() == i + 1 and ev('S.drawing.pen') == 0, f'第 {i + 1} 筆畫成')
    p.wait_for_timeout(80)
    check('成符' in txt() and 'pg-ask' in cls(), '描完成符')
    ev('closeModal();0')

    # 坐化
    char('S.realm=3;S.fails=2')
    go("die('戰死')")
    fits('坐化')
    check('享年' in txt('#card .pg-gain') and '2 次' in txt('#card .pg-gain') and p.locator('#card .pg-mark').count() == 1, '坐化摘要與印記')
    art()
    check(ev("$('modal').open"), '坐化點山水沒有反應')
    p.wait_for_timeout(460)
    tap('#card [data-m=reborn]')
    check(ev('creating'), '再入輪迴照常')
    ev('creating=false;inherit=null;0')
    char()

    # 奇藥救親最後煉丹：寫明還差什麼、丹方看得到
    cure = "S.realm=3;S.stage=1;S.fate={id:'cure',phase:41,gumuGot:1,sleep:1,coffinUntil:S.m+300,hist:[],mail:null,nextDailyM:9e9};S.bag.gumu=1;S.bag.lingzhi=1;"
    char(cure + 'S.bag.lotus=1;S.alch.xp=0')
    check('丹道先修到三品丹師' in ev('h2Line().t'), '丹道不足寫明')
    ev('h2Go("fate");0'); p.wait_for_timeout(300)
    tap('#card [data-id=cure]')
    check(p.locator('#card .pg-chips [data-m=alsel]').first.is_visible() and '九陽續髓丹' in p.locator('#card .pg-chips [data-m=alsel]').first.inner_text(), '未學會也看得到九陽續髓丹')
    tap('#card .pg-chips [data-m=alsel] >> nth=0')
    check('目前丹道學徒' in txt(), '寫明目前丹道')
    char(cure + 'S.bag.lotus=0;S.alch.xp=9999')
    check('還缺千年雪蓮' in ev('h2Line().t'), '缺藥材寫明')
    char(cure + 'S.bag.lotus=1;S.alch.xp=9999')
    ev('h2Go("fate");0'); p.wait_for_timeout(300)
    tap('#card [data-id=cure]')
    check(p.locator('#card [data-m=dkman]:enabled').inner_text() == '親手控火', '條件齊全可直接控火')
    # 化神準備清單：參悟法則可以點過去
    god = "S.realm=5;S.stage=3;S.xw=need();S.law={};S.stones=9999;S.flags.explored=1;"
    char(god + 'S.lw=[]')
    ev("h2Show('goal');0"); p.wait_for_timeout(300)
    check('還沒有天地靈物' in ev("$('h2Sheet').innerText"), '沒有靈物時寫明')
    char(god + "S.lw=[{id:'beidou',r:12,c:'star',p:0,need:9}]")
    ev("h2Show('goal');0"); p.wait_for_timeout(300)
    tap('#h2Sheet [data-h=gp-law]')
    check(p.locator('#card [data-m=lawgo][data-id=star]:enabled').count() == 1, '直接到參悟法則')

    # 開場、創角、入道、擇定執念：貼齊底部
    def low(label):
        p.wait_for_timeout(450)
        b = p.locator('#card').bounding_box()
        check('sht' in cls() and abs(b['y'] + b['height'] - height) < 2 and b['y'] >= 0, f'{label}貼齊底部 {b}')
    ev('closeModal();localStorage.clear();0')
    p.reload(); p.wait_for_timeout(500)
    low('開場')
    tap('#card [data-m=introok]'); low('創角')
    tap('#card [data-m=begin]'); p.wait_for_timeout(500)
    check(ev("!$('modal').open&&S.fate.id==='free'&&!S.needMode"), '創角後直接進首頁，不再問入道方式')
    ev('FATE_OPEN=true;openModePick();0'); tap('#card [data-m=mode_select][data-id=fate]'); tap('#card [data-m=mode_confirm]'); low('擇定執念'); ev('FATE_OPEN=false;0')
    ev("S.fate={id:'free',done:true};closeModal();0")
    char()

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
