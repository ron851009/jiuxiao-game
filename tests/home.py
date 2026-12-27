"""V17.6.41 新首頁：版面、入口、執念期間收起的功能、切換舊版。從儲存庫根目錄執行 python tests/home.py"""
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
    p.set_default_timeout(5000)
    # 模擬突破後回首頁，遇到一次性備份提醒就像玩家一樣先按「之後再說」。
    p.add_locator_handler(p.get_by_role('dialog', name='備份提醒'),
                          lambda dialog: dialog.get_by_text('之後再說').click())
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

    # 版面：不橫向溢出；一般狀態不用捲動；七境界插畫都在
    for r in range(7):
        char(f"S.realm={r};S.stage=0;S.xw=10")
        check(ev("document.documentElement.scrollWidth<=innerWidth"), f'境界 {r} 不橫向溢出')
        p.wait_for_function("document.querySelector('#h2Art').complete&&document.querySelector('#h2Art').naturalWidth>0")
    if height >= 740:
        for x in ("S.realm=1;S.xw=24;S.inj=2",
                  "S.realm=4;S.stage=R().st.length-1;S.xw=need();S.demon=2;S.ins=38;S.stones=4911",
                  "S.realm=1;S.stage=1;S.xw=210;S.fate={id:'cure',phase:13,advCnt:7,advSnap:0,flaw:1,sick:28,hist:[]}"):
            char(x)
            check(ev("document.documentElement.scrollHeight<=innerHeight+1"), '首頁不用捲動')
    check(ev("[...document.querySelectorAll('#h2 button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<36).length") == 0, '按鈕高度足夠')

    # 自由問道：每個入口都開得到正確頁面
    base = "S.realm=2;S.xw=24;S.flags.explored=1;S.stones=9999"
    pages = {'craft': {'alch': '煉丹', 'tal': '符', 'qi': '器', 'zhen': '陣'},
             'world': {'wt': '委託', 'shop': '坊市', 'quest': '任務', 'rel': '人際'},
             'cave': {'df-field': '靈田', 'df-pet': '靈寵', 'array': '洞府大陣', 'df-lw': '靈物錄', 'df-mount': '坐騎'},
             'bag': {'bag': '行囊', 'art': '法寶', 'talent': '天賦'}}
    for t, items in pages.items():
        for k, want in items.items():
            char(base)
            tap(f'#h2 [data-t={t}]')
            tap(f'#h2Sheet [data-h={k}]')
            check(want in title(), f'{t} → {k} 開啟「{title()}」')
            close()
    for k, want in (('explore', '歷練'), ('tour', '遊歷'), ('me', '甲'), ('log', '紀事'), ('realm', '')):
        char(base)
        p.locator(f'#h2 [data-h={k}]').first.tap()
        check(title() and want in title(), f'首頁 → {k} 開啟「{title()}」')
        close()
    char(base)
    tap('#h2 [data-t=sect]')
    check('宗門' in title(), '沒加入宗門直接看清單')
    close()
    org = base + ";S.org={t:'sect',r:1,guest:0,c:300,m0:S.m,joined:S.m,strike:0,best:0}"
    for k in ('ointro', 'oturn', 'task', 'trade', 'hall'):
        char(org)
        tap('#h2 [data-t=sect]')
        tap(f'#h2Sheet [data-h={k}]')
        check(bool(title()), f'宗門 → {k} 開啟「{title()}」')
        close()

    # 閉關：六格、時間與修為都照原規則推進
    for realm, first in ((1, ['一月', '一年', '三年', '五年', '十年', '自訂']), (5, ['一月', '一年', '十年', '五十年', '百年', '自訂'])):
        char(f"S.realm={realm};S.xw=0;S.age=20*12")
        tap('#h2 [data-h=sec]')
        check(ev("[...document.querySelectorAll('.h2-six button')].map(b=>b.textContent)") == first, f'閉關六格 {first}')
    char("S.realm=1;S.xw=0;S.stage=0")
    m, xw = ev('S.m'), ev('S.xw')
    tap('#h2 [data-h=sec]')
    tap('#h2 [data-h=mo-1]')
    tap('#h2 [data-h=start]')
    check(ev('S.m') == m + 1 and ev('S.xw') > xw, '閉關一月推進一個月並增加修為')
    close()
    char("S.realm=1;S.xw=0;S.age=life()*12-20")
    tap('#h2 [data-h=sec]')
    tap('#h2 [data-h=mo-120]')
    check('壽元' in p.locator('#h2Sheet').inner_text(), '壽元不足時面板有紅字')
    m = ev('S.m')
    tap('#h2 [data-h=start]')
    check('壽元提醒' in title() and ev('S.m') == m, '壽元不足先提醒，時間不動')
    close()

    # 突破與圓滿坐化
    char("S.realm=1;S.stage=R().st.length-1;S.xw=need()")
    tap('#h2 [data-h=break]')
    check(bool(title()) and ev('S.realm') == 1, f'突破先開啟「{title()}」')
    close()
    char("S.realm=6;S.stage=R().st.length-1;S.xw=need();S.base=10")
    tap('#h2 [data-h=cap]')
    check('圓滿坐化' in title() and not ev('!!S.dead'), '圓滿坐化先跳確認')
    close()

    # 紅框順序：受傷最先，其餘收到全部狀態
    char("S.realm=2;S.inj=3;S.guilt=2;S.org={t:'sect',r:1,c:0,m0:S.m,joined:S.m,strike:1,best:0}")
    t = p.locator('.h2-warn').inner_text()
    check('傷勢未癒' in t and '還有 2' in t and ev("h2Alert().map(a=>a[0].slice(0,4)).join()") == '傷勢未癒,已被記過,心中有愧', '紅條先受傷，其餘收進還有 2')
    tap('#h2 [data-h=all]')
    a = p.locator('#modal').inner_text()
    check('傷勢未癒' in a or '傷' in a, '全部狀態列得出傷勢')
    check('記過' in a and '愧' in a, '收起來的提醒在全部狀態都找得到')
    close()

    # 緊湊首頁：最多兩條、各一行、主圖比例不變、按鈕區不被底部蓋住
    many = "S.realm=1;S.stage=3;S.xw=need();S.demon=2;S.ins=32;S.inj=5;S.flags.explored=1;S.org={t:'sect',r:1,c:0,m0:S.m,joined:S.m,strike:1,best:0};S.fate={id:'cure',phase:11,sick:%d,hist:[],nextDailyM:9e9,flaw:0}"
    for sick, first, name in ((30, '阿禾只剩', '快到期'), (60, '傷勢未癒', '還早')):
        char(many % sick)
        check(p.locator('#h2Main .h2-low>.h2-box:not(.h2-act)').count() == 2, f'阿禾{name}：最多兩條')
        check(p.locator('.h2-warn').inner_text().startswith(first), f'阿禾{name}：第一條是{first}')
        check(ev("[...document.querySelectorAll('.h2-warn,.h2-line')].every(e=>e.offsetHeight<=48)"), '提醒與指引各一行')
        tap('#h2 [data-h=all]')
        check('阿禾' in p.locator('#modal').inner_text() and '記過' in p.locator('#modal').inner_text(), '全部狀態有阿禾與記過')
        close()
        if height >= 640:
            check(ev("document.documentElement.scrollHeight<=innerHeight+1"), '最多提醒時也不用捲動')
            check(ev("document.querySelector('.h2-act').getBoundingClientRect().bottom<=$('h2Nav').getBoundingClientRect().top"), '按鈕區沒被底部五格蓋住')
        if height >= 740:
            check(ev("document.querySelector('.h2-realm').getBoundingClientRect().top>=innerHeight*.32"), '主圖至少露出三成二')
        check(ev("(()=>{const i=$('h2Art');return Math.abs(i.offsetWidth/i.offsetHeight-i.naturalWidth/i.naturalHeight)<.01})()"), '主圖比例不變')
    char("S.realm=5;S.stage=R().st.length-1;S.xw=5;S.demon=3;S.ins=40;S.law={};S.flags.explored=1")
    check(ev("(()=>{const h=document.querySelector('.h2-act .h2-hd');return h.scrollWidth<=h.clientWidth})()") and '法則未小成' in p.locator('.h2-act .h2-hd').inner_text(), '條件再多，標題列也不超寬')
    check(ev("[h2Short('煉築基丹還缺百年紫參×1、二階妖丹×1。',14),h2Short('煉築基丹還缺百年紫參×1、二階妖丹×1。',12),h2Short('煉築基丹還缺百年紫參×1、二階妖丹×1、凝露草×2。',14),h2Short('煉築基丹還缺二階妖丹×1。',14)]")
          == ['缺百年紫參×1、二階妖丹×1', '築基丹還缺 2 種材料', '築基丹還缺 3 種材料', '築基丹缺二階妖丹×1'], '缺材料的指引不截字尾')
    check(ev("h2Short('煉氣小任務全數完成！閉關衝擊築基，觸發大任務',13)") == '閉關衝擊築基，觸發大任務', '指引縮短後保留要做的事')
    char((many % 60).replace('S.inj=5;', '').replace('strike:1', 'strike:0'))
    check('阿禾還能撐' in p.locator('.h2-ahe').inner_text(), '沒有其他提醒時直接顯示阿禾')

    # 執念期間：委託板、任務、人際收起；主線頁保留支線、里程碑、章回；了結後開放一次
    fate = "S.realm=1;S.stage=1;S.xw=10;S.fate={id:'cure',phase:13,advCnt:7,advSnap:0,flaw:1,sick:28,hist:['第 1 年・測試']}"
    # 改版前就開始的存檔（沒有 S.unl、S.nq）：執念進行中也有江湖，任務、人際照常
    for f in (fate, "S.realm=3;S.fate={id:'revenge',phase:3,flaw:0,hist:[]}"):
        char(f + ';S.flags.h2fate=1;S.flags.su=1')
        nav = p.locator('#h2Nav').inner_text()
        check('江湖' in nav and '坊市' not in nav, '舊存檔執念進行中，第二格是江湖')
        check(p.locator('#h2Sheet').is_hidden() and not ev('!!S.flags.h2fate'), '舊存檔不會誤跳執念了結')
        for k, want in (('quest', '任務'), ('rel', '人際'), ('wt', '委託'), ('shop', '坊市')):
            tap('#h2 [data-t=world]')
            tap(f'#h2Sheet [data-h={k}]')
            check(want in title(), f'舊存檔 江湖 → {k} 開啟「{title()}」')
            tap('#modal [data-m=h2back]')
            check(ev('h2Open') == 'world', f'{k} 返回江湖')
            ev('h2Hide();0')
        tap('#h2 [data-h=line]')
        check('主線' in title() or ev('!!S.fate.mail') and bool(title()), f'舊存檔主線入口照常「{title()}」')
        close()
    fate += ';S.nq=1'
    char(fate)
    nav = p.locator('#h2Nav').inner_text()
    check('坊市' in nav and '江湖' not in nav, '執念期間第二格是坊市')
    tap('#h2 [data-t=world]')
    check('坊市' in title(), '坊市直接進入')
    close()
    check('主線 +1' in p.locator('.h2-three').inner_text() and '最多 2 年' in p.locator('.h2-three').inner_text(), '按鈕提示主線與閉關上限')
    for k, want in (('side', '支線'), ('miles', '里程碑'), ('hist', '章回')):
        tap('#h2 [data-h=line]')
        check('主線' in title(), '主線頁')
        p.locator(f'#modal [data-m=h2go][data-id={k}]').tap()
        check(want in title() and '九幽之謎' not in p.locator('#modal').inner_text(), f'主線頁 → {want}')
        p.locator('#modal [data-m=close],#modal [data-m=h2back]').tap()
        check('主線' in title(), f'{want}可返回主線')
        close()
    ev("give('ginseng');openFateModal();0")
    p.locator('#modal [data-m=cure_give][data-id=ginseng]').tap()
    check(ev('S.fate.sick') == 52 and '主線' in title(), '主線頁可送藥續命')
    close()
    check(ev('visitDeliver()') == '' and ev('visitPending().length') == 0, '執念期間訪客與口信先不來')
    char(fate + ";S.org={t:'sect',r:1,guest:0,c:0,m0:S.m,joined:S.m,strike:0,best:0};S.flags.shen=1;(S.npc??={})[masterId()]={rl:4,alive:1,st:1,inj:3,age:3000}")
    tap('#h2 [data-t=sect]')
    tap('#h2Sheet [data-h=mentor]')
    check('送丹相救' in p.locator('#modal').inner_text(), '師尊重傷可從宗門頁送丹')
    close()
    char(fate)
    ev('S.fate.done=true;S.fate.mail=null;render();0')
    check('執念了結' in p.locator('#h2Sheet').inner_text() and '江湖' in p.locator('#h2Nav').inner_text(), '了結後跳一次新開放')
    tap('#h2Sheet [data-h=x]')
    ev('render();0')
    check(p.locator('#h2Sheet').is_hidden(), '新開放只跳一次')

    # 分階段開放：第一世新角色
    new = "S.unl={}"
    char(new)
    for k in ('craft', 'world', 'cave'):
        tap(f'#h2 [data-t={k}]')
        check(p.locator('#h2Sheet').is_hidden() and '開放' in p.locator('#h2Tip').inner_text(), f'凡人點 {k} 只說明開放條件')
    for k in ('explore', 'tour'):
        tap(f'#h2 [data-h={k}]')
        check(not title(), f'凡人不能{k}')
    tap('#h2 [data-t=sect]')
    check('煉氣後才能拜入' in p.locator('#modal').inner_text() and p.locator('#modal [data-m=ojoin]:enabled').count() == 0, '凡人可逛宗門、不能拜入')
    ev("OH.ojoin('qingyun');0")
    check(ev('!S.org'), '直接呼叫也不能拜入')
    close()
    tap('#h2 [data-t=bag]')
    check(p.locator('#h2Sheet [data-h=art]').get_attribute('class').endswith('lock'), '凡人法寶未開放')
    tap('#h2Sheet [data-h=bag]')
    check('行囊' in title(), '凡人可看行囊')
    close()
    tap('#h2 [data-h=sec]')
    tap('#h2Sheet [data-h=gf]')
    check('功法' in title(), '凡人可看功法')
    close()
    ev('S.realm=1;S.xw=0;render();0')
    check('踏入煉氣期' in p.locator('#h2Sheet').inner_text(), '踏入煉氣跳新開放')
    tap('#h2Sheet [data-h=x]')
    ev('render();0')
    check(p.locator('#h2Sheet').is_hidden(), '踏入煉氣只跳一次')
    check(ev("!h2Lock('explore')&&!h2Lock('shop')&&!!h2Lock('craft')&&!!h2Lock('cave')"), '煉氣開歷練江湖，百藝洞府仍鎖')
    ev('S.flags.explored=1;render();0')
    check(ev("!h2Lock('craft')&&!h2Lock('cave')&&!!h2Lock('zhen')&&!!h2Lock('df-lw')&&!!h2Lock('df-mount')"), '首次歷練回來開百藝洞府，陣法、靈物錄、坐騎仍鎖')
    ev("give('zpu');render();0")
    check(ev("!h2Lock('zhen')"), '得到陣譜開陣法')
    ev("addMount('horse',{},1);(S.lwSeen??=[]).push('x');render();0")
    check(ev("!h2Lock('df-lw')&&!h2Lock('df-mount')"), '遇到才開靈物錄與坐騎')
    ev("S.bag={};S.mounts=[];S.lwSeen=[];S.realm=0;S.stage=0;render();0")
    check(ev("!h2Lock('explore')&&!h2Lock('zhen')&&!h2Lock('df-mount')"), '廢去修為或用掉後不再鎖回')
    char("S.realm=0")
    check(ev("['explore','craft','zhen','rel','df-lw'].every(k=>!h2Lock(k))"), '舊存檔與第二世全開')
    char(new + ";S.fate={id:'cure',phase:1,flaw:0,sick:70,hist:[]}")
    tap('#h2 [data-h=line]')
    check('踏入煉氣' in p.locator('#modal').inner_text() and p.locator('#modal [data-m=cure_give]').count() == 0, '救親凡人期不顯示送藥')
    close()
    ev('S.realm=1;render();0')
    check('送藥回鄉' in p.locator('#h2Sheet').inner_text(), '踏入煉氣提醒送藥')
    ev('S.fate.mail=null;S.fate.phase=11;0')
    tap('#h2Sheet [data-h=x]')
    tap('#h2 [data-h=line]')
    check(p.locator('#modal [data-m=cure_give]').count() == 3, '煉氣後可送藥')
    close()

    # 指引：沒完成的里程碑一直顯示；仙途指引排在委託前面；都完成才顯示委託，再來是下一個大境界
    line = "(()=>{const l=h2Line();return l.tag+'|'+l.t})()"
    q1 = "S.realm=1;S.stage=1;S.xw=69;S.flags.explored=1;S.flags.xt={xt1:1}"
    char(q1)
    for k in ('org', 'tour'):
        check(ev(line) == '指引|初入仙門', '顯示未完成的里程碑')
        tap('#h2 [data-h=line]')
        tap(f'#h2Sheet .h2-btns [data-h={k}]')
        check(bool(title()), f'初入仙門 → {k} 開啟「{title()}」')
        close()
    check(ev(line) == '指引|初入仙門', '只是看過，指引還在')
    ev("const w=wtS();const c=w.cards[0];OH.wtacc(c.k||c,{target:document.body});closeModal();render();0")
    if ev('S.wt.acc.length'):
        check(ev(line) == '指引|初入仙門', '接了委託，仙途指引仍排前面')
        ev('S.wt.acc[0].st=2;render();0')
        check(ev("!!document.querySelector('#h2Nav [data-t=world] u')"), '委託可以交付時，江湖有紅點')
        tap('#h2 [data-t=world]')
        check('可以交付' in p.locator('#h2Sheet').inner_text(), '江湖選單標出可以交付')
        ev('h2Hide();S.wt.acc=[];render();0')
    check(ev(line) == '指引|初入仙門', '指引還在')
    ev("S.org={t:'sect',r:0,guest:0,c:0,m0:S.m,joined:S.m,strike:0,best:0};render();0")
    check('領獎' in p.locator('.h2-line').inner_text(), '達成後變成領獎')
    ev("S.flags.xt.xt2=1;render();0")
    check(ev(line) == '指引|宗門試煉', '領完換下一項')
    tap('#h2 [data-h=line]')
    tap('#h2Sheet [data-h=mskip]')
    check(ev(line) == '指引|聚靈輔修', '略過後換下一項')
    tap('#h2 [data-h=line]')
    tap('#h2Sheet [data-h=sec]')
    check('修煉' in p.locator('#h2Sheet').inner_text(), '聚靈輔修可直接到閉關')
    close()
    ev("for(const x of XIANTU_STEPS)S.flags.xt[x.id]=1;render();0")
    check(ev(line) == '下一步|準備衝擊築基' and '煉氣巔峰' in ev('h2Line().s'), '里程碑都完成，提示下一個大境界')
    ev("const c2=wtS().cards[0];OH.wtacc(c2.k||c2,{target:document.body});closeModal();render();0")
    if ev('S.wt.acc.length'):
        check(ev(line).startswith('委託|'), '里程碑都完成後，才顯示已接的委託')
        ev('S.wt.acc=[];render();0')
    # 下一個大境界：各境界都說得清楚、按得過去，沒有「本月有新的江湖委託」
    for r, nx in ((1, '築基'), (2, '金丹'), (3, '元嬰'), (4, '化神'), (5, '煉虛')):
        done = "S.flags.explored=1;S.flags.xt={};for(const x of XIANTU_STEPS)S.flags.xt[x.id]=1;S.flags.xtZhujiSkip=S.flags.xtGoldSkip=S.flags.xtFoundationSkip=S.flags.xtDanSkip=1"
        char(f"S.realm={r};S.stage=1;S.inj=5;{done}")
        ev("$('xtAdvice').innerHTML='';h2Render();0")
        check(ev(line) == f'下一步|準備衝擊{nx}', f'境界 {r}：{ev(line)}・{ev("h2Line().s")}')
        ev("h2Show('goal');0")
        s = p.locator('#h2Sheet').inner_text()
        check('成功率' in s and '還要 5 個月' in s and 'undefined' not in s and 'NaN' not in s, f'境界 {r} 準備清單')
        check(ev("(()=>{const b=$('h2Sheet').querySelector('.h2-body');return b.scrollHeight<=b.clientHeight+1&&b.scrollWidth<=b.clientWidth+1})()"), f'境界 {r} 清單不捲動')
        for g in ev("[...$('h2Sheet').querySelectorAll('[data-h^=gp-]')].map(b=>b.dataset.h)"):
            ev("h2Show('goal');0")
            tap(f'#h2Sheet [data-h={g}]')
            check(bool(title()), f'境界 {r} {g} 開啟「{title()}」')
            close()
        char(f"S.realm={r};S.stage=3;S.xw=need();S.lawP={{}};{done}")
        ev("$('xtAdvice').innerHTML='';h2Render();0")
        if ev('canBreak()'):
            check(ev(line) == f'下一步|可以衝擊{nx}' and '%' in ev('h2Line().s'), f'境界 {r} 修滿：{ev("h2Line().s")}')
            ev("h2Go('line');0")
            check('衝擊' in title(), '點了進衝關頁')
            close()
    char(q1 + ";for(const x of XIANTU_STEPS)S.flags.xt[x.id]=1")
    for r in (2, 3, 4, 5, 6):
        char(f"S.realm={r};S.flags.explored=1;S.flags.xt={{}};for(const x of XIANTU_STEPS)if(x.req<{r}||x.ok())S.flags.xt[x.id]=1;S.flags.xtZhujiSkip=S.flags.xtGoldSkip=1")
        seen = []
        for _ in range(6):
            t = ev("h2Mile()?.n")
            if not t or ev("h2Line().go") != 'mile':
                break
            seen.append(t)
            tap('#h2 [data-h=line]')
            tap('#h2Sheet [data-h=mskip]')
        check(len(set(seen)) == len(seen), f'境界 {r} 里程碑可逐項略過 {seen}')

    # 重開讀檔：救親凡人期、執念煉氣期都不出錯，開放狀態保留
    for x in ("S.realm=0;S.fate={id:'cure',phase:1,flaw:0,sick:70,hist:[],nextDailyM:9999}", "S.realm=1;S.unl={lq:1};S.fate={id:'revenge',phase:11,flaw:0,hist:[],nextDailyM:9999}"):
        char(new + ';' + x)
        unl = ev('save();S.unl')
        p.reload()
        p.wait_for_timeout(200)
        check(not errors and ev('S.unl') == unl and ev("!!h2Lock('craft')"), f'重開後開放狀態保留、無錯誤 {errors}')

    # 快突破光效
    cls = "document.querySelector('#h2Bg').className"
    for r in range(7):
        char(f"S.realm={r};S.stage=R().st.length-1;S.xw=need()*.5")
        check('fx' not in p.evaluate(cls), f'境界 {r} 修為一半無光效')
        ev('S.xw=need()*.92;render();0')
        check('fx' in p.evaluate(cls) and 'full' not in p.evaluate(cls), f'境界 {r} 九成淡漩渦')
        o = "parseFloat(getComputedStyle(document.querySelector('.h2-bg>.fx-vortex')).opacity)"
        lo = ev(o)
        ev("S.xw=need();render();0")
        hi = ev(o)
        ev("S.xw=Math.ceil(need()*.92);render();0")
        check(lo >= .4 and hi > lo, f'境界 {r} 九成就看得出漩渦，修滿更亮 {lo}→{hi}')
        mk = ev("(()=>{const c=getComputedStyle($('h2Fig'));return c.maskImage||c.webkitMaskImage})()")
        check(('radial-gradient' in mk) == (r in (3, 4, 5)) and 'figure_mask' in mk, f'境界 {r} 頭頂的金丹、元嬰、法相在漩渦前面')
        ev('S.xw=need();render();0')
        check('full' in p.evaluate(cls), f'境界 {r} 修滿全亮')
        check(p.evaluate("getComputedStyle(document.querySelector('#h2Bolt')).display") == ('block' if r == 4 else 'none'), f'境界 {r} 天雷{"有" if r == 4 else "無"}')
    char("S.realm=1;S.stage=0;S.xw=need()")
    check('fx' not in p.evaluate(cls), '小階段之間不放光效')
    p.emulate_media(reduced_motion='reduce')
    char("S.realm=4;S.stage=R().st.length-1;S.xw=need()")
    check(p.evaluate("document.querySelector('#h2Bg').getAnimations({subtree:true}).length") == 0, '減少動態效果時靜止')
    p.emulate_media(reduced_motion='no-preference')

    # V17.6.73 主圖依種族、性別、境界切換
    sets = {('ren', 'f'): 'human-female', ('yao', 'm'): 'half-fox-male', ('yao', 'f'): 'half-cat-female', ('mo', 'm'): 'ancient-male', ('mo', 'f'): 'ancient-female'}
    names = ['mortal', 'lianqi', 'zhuji', 'jindan', 'yuanying', 'huashen', 'lianxu']
    src = "$('h2Art').getAttribute('src')"
    loaded = "(()=>{const i=document.querySelector('#h2Art');return i.complete&&i.naturalWidth>0})()"
    for (rc, sx), pre in sets.items():
        for r, nm in enumerate(names):
            char(f"S.race='{rc}';S.sex='{sx}';S.realm={r};S.stage=R().st.length-1;S.xw=need()")
            p.wait_for_function(loaded)
            check(ev(src) == f'./img/art/{pre}-{nm}.jpg' and ev("$('h2Bg').classList.contains('own')"), f'{pre} {nm} 用自己的圖')
            check((ROOT / f'img/art/{pre}-{nm}-mask.webp').is_file() and f'{pre}-{nm}-mask' in ev("(()=>{const c=getComputedStyle($('h2Fig'));return c.maskImage||c.webkitMaskImage})()"), f'{pre} {nm} 人物站在漩渦前面')
            check(ev("document.documentElement.scrollWidth<=innerWidth") and (height < 740 or ev("document.documentElement.scrollHeight<=innerHeight+1")), f'{pre} {nm} 版面不變、不捲動')
        char(f"S.race='{rc}';S.sex='{sx}';S.realm=0;S.stage=0;S.xw=need()")
        a0 = ev(src)
        ev("(()=>{const R=Math.random;Math.random=()=>0;breakThrough();Math.random=R;closeModal();render()})();0")
        check(ev('S.realm') == 1 and a0.endswith('-mortal.jpg') and ev(src).endswith(f'{pre}-lianqi.jpg'), f'{pre} 凡人升煉氣自動換圖')
    for why, x in (('人族男性', "S.race='ren';S.sex='m'"), ('舊存檔缺種族', "S.sex='f';delete S.race"), ('舊存檔缺性別', "S.race='yao';delete S.sex")):
        for r in (0, 4):
            char(x + f";S.realm={r};S.stage=0;S.xw=1")
            p.wait_for_function(loaded)
            check(ev(src) == f'./img/art/{names[r]}.webp' and not ev("$('h2Bg').classList.contains('own')"), f'{why}用現有預設圖')
    char("S.race='mo';S.sex='f';S.realm=5;S.stage=0;S.xw=1")
    ev("$('h2Art').onerror();0")
    p.wait_for_function(loaded)
    check(ev(src) == './img/art/huashen.webp', '圖載不到時退回預設圖，不破圖')
    ev('artBad.clear();0')
    for go2, fg in (("S.realm=2;S.stage=3;S.xw=need();S.flags.explored=1;render();preBreak()", 1), ("S.realm=4;S.stage=3;S.xw=need();S.flags.explored=1;startTrib()", 0)):
        char("S.race='yao';S.sex='f'")
        ev(go2 + ';0')
        check('half-cat-female-' in ev("$('card').querySelector('.pg-art').style.backgroundImage") and ev("$('card').querySelectorAll('.pg-fg').length") == fg, '突破、渡劫頁也用自己的圖')
        ev('TB=null;closeModal();0')

    # 切回舊版，再切回來，重開仍記得
    char(base)
    tap('#h2 [data-h=menu]')
    tap('#h2Sheet [data-h=old]')
    check(p.locator('.acts [data-a=explore]').is_visible() and p.locator('#h2').is_hidden(), '可切回舊版首頁')
    ev('save();0')
    p.reload()
    check(p.locator('#h2').is_hidden(), '重開後記得舊版選擇')
    p.locator('#bNewHome').tap()
    check(p.locator('#h2').is_visible() and p.locator('.wrap').is_hidden(), '可換回新版首頁')
    check(not errors, f'無未捕捉腳本錯誤 {errors}')
    ctx.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for w, h in ((360, 740), (390, 844), (430, 932), (375, 667)):
            run(b, w, h)
        b.close()
