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
    acts = ("[...$('card').querySelectorAll('button[data-m]')].filter(b=>!['h2back','pghelp','pgall','pgshop','pgq','pgwt','close','sqty','org','futab','pgallt','pgqi','pgzhen','pgtask'].includes(b.dataset.m))"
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
    # 第二批：制符、煉器、陣法、宗門任務、貢獻堂、洞府閉關
    org = "S.org={t:'sect',sid:'qingyun',r:1,guest:0,c:320,m0:0,joined:0,strike:0,best:0,earned:500,paid:20};"
    rich = "S.realm=4;S.stones=90000;for(const k in ITEMS)S.bag[k]=9;S.tal={xp:60,runes:[...RUNES],known:TAL.map(t=>t.id),book:0,ash:3};S.qi={xp:60,jue:5,scrap:4};S.arts=[mkArt('jian',1,1,'',[]),mkArt('jia',2,1,'',[])];S.arts[0].dur=40;zInit();S.zhen.xp=99;S.zhen.tu=Object.keys(ZTU);S.zhen.szl=['qingyun'];"
    forge = ("pgQi='fix';qiModal()", "pgQi='ride';qiModal()", "pgQi='make'")
    zhen = tuple(f"pgZhen='{k}';zhenModal()" for k in ('pan', 'sect', 'tu', 'arr'))
    task = ("pgTask='call';boardModal()", "pgTask='hall';boardModal()", "pgTask=''")
    acad = "S.org={t:'acad',r:0,guest:0,c:320,m0:0,joined:0,strike:0,best:0,earned:0,paid:0};"
    for tag, st in (('平常', ''), ('空手', "S.bag={};S.stones=0;"), ('齊全', rich)):
        for realm in (1, 3, 5):
            pre = org + st + f"S.realm={realm};board();"
            for name, call, extra in (
                    ('制符', 'talModal()', ('FUS.pick=1;talModal()',)), ('煉器', 'qiModal()', forge), ('陣法', 'zhenModal()', zhen),
                    ('宗門任務', 'boardModal()', task), ('洞府閉關', 'caveModal()', ()),
                    ('洞府閉關・帶傷', 'S.inj=5;caveModal()', ()), ('散修閉關', 'S.org=null;caveModal()', ())):
                lost, more, ok = pages(pre, call, extra)
                check(not lost and not more and all(ok), f'{name}・{tag}・境界 {realm} 一致 {sorted(lost)[:4]} {sorted(more)[:4]} {ok}')
            for cat in ('pill', 'mat', 'gf', 'art'):
                for aff in ('true', 'false'):
                    lost, more, ok = pages(pre, f"exTab='{cat}';exAff={aff};shopModal2()")
                    check(not lost and more <= {'opay|||false', 'opay|||true'} and all(ok), f'貢獻堂 {cat}・{tag}・境界 {realm} 一致 {sorted(lost)[:4]} {sorted(more)[:4]} {ok}')
    for z in ('pan', 'arr'):
        lost, more, ok = pages(rich, f"S.org=null;pgZhen='{z}';zhenModal()", zhen)
        check(not lost and not more and all(ok), f'散修陣法 {z} 一致 {sorted(lost)[:3]} {sorted(more)[:3]}')
    lost, more, ok = pages(acad, 'boardModal()', task)
    check(not lost and not more and all(ok), f'書院委託一致 {sorted(lost)[:3]} {sorted(more)[:3]}')
    lost, more, ok = pages(acad, "exTab='';shopModal2()")
    check(not lost and not more and all(ok), '院值殿一致')
    # 第三批：洞府五頁、行囊、法寶、功法、人際、人物、任務
    skip = ('pglw', 'pgbag', 'pgrel', 'rlist', 'wnlist', 'tnlist', 'h2go')
    drop = lambda x: {b.replace('pgnatal|', 'natal|') for b in x if b.split('|')[0] not in skip}
    life = ("S.bag.sd_gin=1;S.bag.sd_herb=3;S.bag.huo=2;S.bag.petegg=1;S.arts=[mkArt('jian',1,1,'',['攻']),mkArt('jia',1,1,'',[]),mkArt('jie',2,1,'',[])];S.eq={wpn:S.arts[0].u,arm:S.arts[1].u};S.arts[0].dur=60;S.qi.scrap=4;"
            "S.field={n:3,p:[{s:'sd_herb',t:0},{s:'sd_gin',t:599},null]};S.alch.dregs=2;addMount('horse',{},1);addMount('boat',{},1);S.mount=S.mounts[0].u;S.mounts[1].dur=40;adopt('wolf','x');S.pets[0].lv=12;adopt('fox','x');S.pets[1].u='px2';petOpen.clear();"
            "S.lw=LW.slice(3,6).map(e=>({id:e.id,p:30,need:24,r:e.r,c:e.c,n:e.n}));S.gfs=['tuna','qingyun'];S.gfp={qingyun:1};S.gf='qingyun';S.flags.su=1;S.flags.lin={s:'saved'};S.fav.su=90;S.fav.lin=-20;romOf('su').stg=3;romOf('su').tr=80;S.tgot=['摸索者'];")
    poor = "S.flags.su=1;S.fav.su=35;"
    for tag, st in (('齊全', life), ('空手', poor + 'S.bag={};S.stones=0;')):
        for realm in (1, 3, 5, 6):
            pre = org + st + f'S.realm={realm};'
            for name, call, extra in (
                    ('靈田', "dfTab='field';dfModal()", ()), ('靈寵', "dfTab='pet';dfModal()", ()),
                    ('靈寵・展開', "(S.pets||[]).forEach(p=>petOpen.add(p.u));dfTab='pet';dfModal()", ()),
                    ('大陣', "dfTab='zhen';dfModal()", ()), ('坐騎', "dfTab='mount';dfModal()", ()),
                    ('靈物錄', "dfTab='lw';dfModal()", ("pgLw='law';dfModal()", "pgLw='rank';dfModal()", "pgLw='mine'")),
                    ('靈物錄・融合', "fuseSel=[0,1];dfTab='lw';dfModal()", ("pgLw='law';dfModal()", "pgLw='mine';fuseSel=[]")),
                    ('行囊', 'bagModal()', tuple(f"pgBagTab='{k}';bagModal()" for k in ('pills', 'tal', 'book', 'ore', 'mat')) + ('H2_GO.life()',)),
                    ('法寶', 'artModal()', ()), ('功法', 'gfModal()', ()), ('人際', 'relModal()', ()),
                    ('江湖過客', 'wnList()', ()), ('人間故人', 'tnList()', ()),
                    *((f'人物 {n}', f"relDetail('{n}')", (f"pgRelTab='like';relDetail('{n}')", f"pgRelTab='past';relDetail('{n}')", "pgRelTab='talk'")) for n in ('su', 'lin')),
                    ('里程碑', "questModal('guide')", ()), ('里程碑・展開', "['early','later','got'].forEach(k=>xtOpen.add(k));questModal('guide')", ('xtOpen.clear()',)),
                    ('九幽之謎', "questModal('jiuyou')", ()), ('支線', "questModal('side')", ())):
                lost, more, ok = pages(pre, call, extra)
                lost, more = drop(lost), drop(more)
                lost, more = lost - more, more - lost
                if name == '法寶':
                    more = {b for b in more if b.split('|')[0] not in ('enh', 'rep', 'repScrap', 'matsrc')}
                if name in ('靈寵', '靈寵・展開', '大陣', '坐騎', '靈物錄', '靈物錄・融合'):
                    lost = {b for b in lost if not b.startswith('ylopen')}
                check(not lost and not more and all(ok), f'{name}・{tag}・境界 {realm} 一致 {sorted(lost)[:4]} {sorted(more)[:4]} {ok}')
            # 任務指引的跳轉按鈕也要一個不少
            char(base + ';' + pre)
            go = "[...$('card').querySelectorAll('[data-xtgo]')].map(b=>b.dataset.xtgo).sort()"
            ev("questModal('guide');0")
            a1 = ev(go)
            ev("h2On=false;questModal('guide');0")
            a2 = ev(go)
            ev('h2On=true;closeModal();0')
            check(a1 == a2, f'任務指引・{tag}・境界 {realm} 跳轉一致 {a1} {a2}')
    # 第四批：宗門主頁、拜入、任務詳情、上繳、報備、照料、療傷、自訂閉關、存檔、小視窗
    skip4 = ('pgsect', 'pgpeek', 'pgintro', 'pgturn', 'pgturnq', 'rlist', 'tnlist', 'wnlist', 'obaob', 'pcareb', 'svback', 'pgbag')
    d4 = lambda x: {b.replace('pgturngo|', 'oti|') for b in x if b.split('|')[0] not in skip4}
    ppl = ("adopt('wolf','x');addMount('horse',{},1);const w=WN.valley[0];S.wn={[w.id]:{k:2,f:17,q:1}};"
           "const t=Object.keys(TNP).find(k=>!TNP[k].main&&TNP[k].a==='east');S.tn={[t]:{s:2,h:['一','二']}};")
    turns = tuple(f"pgTurn={{id:'{k}',n:1}};if(has('{k}'))turnModal()" for k in ('herb', 'honey', 'ginseng', 'lingzhi', 'lotus', 'star', 'core1', 'core2', 'core3', 'iron', 'copper', 'meteor', 'leimu'))
    peeks = "Object.keys(SECTS).forEach(k=>{pgPeek(k);window.__pk=(window.__pk||[]).concat([...$('card').querySelectorAll('[data-m=ojoin]')].map(b=>'ojoin|'+b.dataset.id+'||'+b.disabled))})"
    for realm in (0, 1, 3, 5):
        for r in (0, 1, 2, 3):
            pre = org.replace('r:1', f'r:{r}') + ppl + f'S.realm={realm};S.org.strike={r % 2};S.org.pre={3 if r == 1 else 0};board();'
            for name, call, extra in (('宗門介紹', 'sectIntro()', ()), ('任務詳情', 'teamSel=[];taskDetail(0)', ()),
                                      ('組隊任務', 'taskDetail(7)', ()), ('上繳', 'turnModal()', turns), ('報備', 'baoModal()', ()),
                                      ('照料', 'careOpen=null;careCtx=null;careModal()', ()), ('照料・已託付', "S.stones=9999;if(!careOn(S.mounts[0]))careBuyOne('m:0',10);careOpen='m:0';careModal()", ()),
                                      ('照料・閉關提醒', "careOpen=null;careCtx={n:12};careModal()", ('careCtx=null',)),
                                      ('療傷', 'S.inj=30;healModal()', ()), ('自訂閉關', 'secxY=3;secxModal()', ()), ('離宗', 'leaveModal()', ()),
                                      ('過客', 'wnDetail(Object.keys(S.wn)[0])', ()), ('故人', 'tnDetail(Object.keys(S.tn)[0])', ()), ('存檔', 'saveModal()', ())):
                lost, more, ok = pages(pre, call, extra)
                lost, more = d4(lost), d4(more)
                lost, more = lost - more, more - lost
                if name.startswith('照料'):
                    lost = {b for b in lost if not b.startswith(('pcopen', 'pcarey', 'pcy1'))}
                    more = {b for b in more if not b.startswith(('pcy1', 'pcopen'))}
                if name == '宗門介紹':
                    more = {b for b in more if not b.startswith('oleave')}
                if name in ('任務詳情', '組隊任務', '離宗'):
                    lost = {b for b in lost if not b.startswith('otask')}
                if name == '自訂閉關':
                    lost, more = {b for b in lost if not b.startswith('secq')}, more - {'pcare|||false'}
                check(not lost and not more and all(ok), f'{name}・境界 {realm}・職位 {r} 一致 {sorted(lost)[:4]} {sorted(more)[:4]} {ok}')
        # 底部宗門選單要涵蓋舊宗門主頁的每個功能，能不能按也一致
        for tag, st in [(f'職位 {r}', org.replace('r:1', f'r:{r}') + x) for r in range(4) for x in ('', 'S.org.c=9000;S.org.best=3;', 'S.org.c=0;', 'S.m=604*12/12+48;S.org.mY=year();')] + [('書院', acad), ('客卿', org.replace('guest:0', 'guest:1'))]:
            char(base + ';' + st + f'S.realm={realm};')
            ev("orgModal();0")
            check(ev("h2Open") == 'sect' and not ev("$('modal').open"), f'{tag}・境界 {realm} 直接開宗門選單')
            check(ev("$('h2Sheet').scrollWidth<=$('h2Sheet').clientWidth+1"), '宗門選單不橫向溢出')
            new = set(ev("[...$('h2Sheet').querySelectorAll('[data-h]')].filter(b=>!b.disabled).map(b=>b.dataset.h)")) - {'x'}
            ev("h2Hide();h2On=false;orgModal();0")
            old = set(ev("[...$('card').querySelectorAll('.pick [data-m],.seg [data-m]')].filter(b=>!b.disabled).map(b=>b.dataset.m+(b.dataset.m==='olec'?'-'+b.dataset.id:''))"))
            ev("h2On=true;closeModal();0")
            old = {{'otask': 'task', 'oshop': 'trade', 'ocavem': 'hall', 'omcrisis': 'crisis'}.get(b, b) for b in old} - {'oleave'}
            check(old == new, f'宗門選單・{tag}・境界 {realm} 一致 {sorted(old - new)} {sorted(new - old)}')
        for tag, st in (('散修', 'S.org=null;'), ('客卿邀請', 'S.org=null;S.flags.sectInvite=1;'), ('叛徒', 'S.org=null;S.flags.traitor=1;')):
            char(base + ';' + st + f'S.realm={realm};')
            ev("window.__pk=[];orgModal();0")
            got = set(ev(acts))
            check(all(ev(layout)), f'{tag}・境界 {realm} 不溢出')
            if tag in ('散修', '客卿邀請', '叛徒'):
                ev("pgSect='acad';orgModal();0")
                got |= set(ev(acts))
                ev(peeks + ';0')
                got |= set(ev('window.__pk'))
            ev('h2On=false;orgModal();0')
            old = {b for b in ev(acts) if b != 'ojoin|sect||true'}
            ev("h2On=true;pgSect='good';closeModal();0")
            got = {b for b in d4(got) if b.split('|')[0] != 'undefined'}
            check(d4(old) == got, f'宗門・{tag}・境界 {realm} 一致 {sorted(d4(old) - got)[:4]} {sorted(got - d4(old))[:4]}')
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
            # 懸賞榜在新版是另一個分頁
            bty = {b for b in lost if b.startswith('gdgoto|')}
            lost -= bty
            ev("pgWt='bty';wtModal();0")
            check(len(bty) == 3 and bty <= set(ev(acts)) and all(ev(layout)), f'懸賞榜分頁・境界 {realm} 一致')
            ev("pgWt='';0")
            check(not lost and not more and all(ok), f'委託板可接・境界 {realm} 一致 {sorted(lost)[:3]} {sorted(more)[:3]}')
            n = ev('S.wt?S.wt.cards.length:0')
            for i in range(n):
                lost, more, ok = pages(s + f";const c=S.wt.cards[{i}];S.wt.cards.splice({i},1);S.wt.acc.push({{k:c.k,amt:wtQuote(c).amt,m0:S.m,st:0,v:c.v,sec:0}})", "pgWt='acc';wtModal()", ("pgWt='new';wtModal()", "pgWt='bty';wtModal()"))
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
    check(p.locator('#card h2').inner_text() == '制符', '切到制符')
    close()
    # 第二批實際操作
    char(base + ';' + org + "S.realm=3;S.tal={xp:7,runes:[...RUNES].slice(0,6),known:['huo','qx'],book:0};S.bag.fz1=4;S.bag.ink=5")
    tap('#h2 [data-t=craft]')
    tap('#h2Sheet [data-h=tal]')
    m = ev('S.m')
    tap('#card .pg-ft [data-m=draw]')
    check(ev('S.m') == m + 1 and ev('S.bag.fz1') == 3, '繪製耗一個月與材料')
    tap('#buyPopOk')
    tap('#card [data-fold=pg-rune] summary')
    for i in range(3):
        p.locator('#card [data-m=rune]').nth(i).tap()
    check(p.locator('#card [data-m=tryr]').is_enabled(), '摸索新符選三道靈紋後可試畫，收合狀態不跳掉')
    tap('#card [data-m=futab][data-id=book]')
    check(p.locator('#card h2').inner_text() == '符譜', '打開符譜')
    tap('#card .pg-ft [data-m=futab]')
    check(p.locator('#card h2').inner_text() == '制符', '符譜返回制符')
    tap('#card [data-m=fum]')
    check('手動描符' in title(), '可進手動描符')
    tap('#card [data-m=tal]')
    tap('#card [data-m=tab-qi]')
    m = ev('S.m')
    tap('#card .pg-ft [data-m=forge]')
    check(ev('S.m') == m + 1 and ev('S.bag.iron') < 4, f"開爐耗一個月與材料 {m} {ev('S.m')} {ev('S.bag.iron')} {title()}")
    tap('#buyPopOk')
    tap('#card [data-m=pgqi][data-id=ride]')
    check(p.locator('#card [data-m=mcraft]').count() == 2, '坐騎法寶分頁')
    tap('#card [data-m=tab-zhen]')
    ev('S.bag.iron=5;zhenModal();0')
    m = ev('S.m')
    tap('#card [data-m=zbuild]')
    check(ev('S.m') == m + 1, '佈陣耗一個月')
    if p.locator('#buyPopOk').is_visible():
        tap('#buyPopOk')
    tap('#card [data-m=h2back]')
    check(ev('h2Open') == 'craft', '陣法返回百藝')
    char(base)
    ev("xtGo('plans');0")
    check('陣圖' in p.locator('#card .pg-chips .on').inner_text(), '指引直接開到陣圖分頁')
    close()
    char(base + ';' + org + 'S.realm=3')
    tap('#h2 [data-t=sect]')
    tap('#h2Sheet [data-h=trade]')
    check(ev('exAff') is False, '貢獻堂預設顯示全部')
    left = ev('duesLeft()')
    if left:
        tap('#card [data-m=opay]')
        check(ev('duesLeft()') == 0 and p.locator('#card h2').inner_text() == '貢獻堂', '繳年貢後留在貢獻堂')
    c = ev('S.org.c')
    p.locator('#card [data-m=obuy]:enabled').first.tap()
    check(ev('S.org.c') < c, '兌換扣貢獻')
    if p.locator('#buyPopOk').is_visible():
        tap('#buyPopOk')
    tap('#card [data-m=exaff]')
    check(ev("exAff&&localStorage.getItem('jx_exaff')") == '1' and p.locator('#card [data-m=obuy]:disabled').count() == 0, '只看換得起的可切換並記住')
    tap('#card [data-m=exaff]')
    tap('#card [data-m=h2back]')
    check(ev('h2Open') == 'sect', '貢獻堂返回宗門')
    tap('#h2Sheet [data-h=task]')
    tap('#card [data-m=pgtask][data-id=hall]')
    p.locator('#card [data-m=otk]:enabled').first.tap()
    tap('#card [data-m=h2back]')
    check('任務堂' in p.locator('#card .tabs .on').inner_text(), '任務詳情返回原分頁')
    tap('#card [data-m=h2back]')
    tap('#h2Sheet [data-h=hall]')
    tap('#card [data-m=ostone]')
    check(ev('S.useStone') is True and p.locator('#card .pg-sw.on').count() == 1, '靈石輔修開關')
    tap('#card [data-m=obao]')
    tap('#card [data-m=h2back]')
    check(p.locator('#card h2').inner_text() == '宗門洞府', '閉關報備返回洞府')
    m = ev('S.m')
    tap('#card [data-m=ocave][data-id="1"]')
    check(ev('S.m') == m + 1, '閉關一月')
    close()
    char(base)
    tap('#h2 [data-t=world]')
    tap('#h2Sheet [data-h=wt]')
    p.locator('#card [data-m=wtacc]:enabled').first.tap()
    check(ev('S.wt.acc.length') == 1 and '已接 1' in p.locator('#card .tabs .on').inner_text(), '接單後切到已接')
    tap('#card [data-m=wtdrop]')
    close()
    # 第三批實際操作
    char(base + ';' + org + life + 'S.realm=3')
    tap('#h2 [data-t=cave]')
    tap('#h2Sheet [data-h=df-field]')
    h = ev('S.bag.herb')
    tap('#card [data-m=fharv]:enabled')
    check(ev('S.bag.herb') > h, '靈田收成')
    p.locator('#card [data-m=fplant]:enabled').first.tap()
    check(ev('!!S.field.p[0]'), '靈田播種')
    tap('#card [data-m=dft][data-id=pet]')
    p.locator('#card [data-m=pmore]').first.tap()
    check(p.locator('#card [data-m=pfree]').count() == 1, '靈寵更多可展開')
    p.locator('#card [data-m=pmore]').first.tap()
    tap('#card [data-m=pcare]')
    tap('#card [data-m=pcareb]')
    check(p.locator('#card h2').inner_text() == '靈寵', '託人照料返回靈寵')
    tap('#card [data-m=dft][data-id=lw]')
    tap('#card [data-m=pglw][data-id=law]')
    check(p.locator('#card [data-m=lawgo]').count() == 5, '五道法則')
    tap('#card [data-m=h2back]')
    check(ev('h2Open') == 'cave', '洞府頁返回洞府選單')
    ev('h2Hide();0')
    tap('#h2 [data-t=bag]')
    tap('#h2Sheet [data-h=art]')
    lv = ev('S.arts[1].lv')
    tap(f"#card [data-m=enh][data-id=\"{ev('S.arts[1].u')}\"]")
    p.wait_for_timeout(380)
    tap('#enhAskOk')
    check(p.locator('#card h2').inner_text() == '法寶' and p.locator('#buyPopOv').is_visible(), '法寶頁強化後留在法寶頁')
    tap('#buyPopOk')
    tap('#card [data-m=rep]')
    check(ev('S.arts[0].dur') == 100, '法寶頁修復')
    tap('#buyPopOk')
    p.locator('#card [data-m=pgnatal]').first.tap()
    tap('#card [data-m=close]')
    check(p.locator('#card h2').inner_text() == '法寶' and not ev('S.arts.some(a=>a.natal)'), '祭煉前先確認，取消不生效')
    p.locator('#card [data-m=pgnatal]').first.tap()
    tap('#card [data-m=natal]')
    check(ev('S.arts.some(a=>a.natal)') and p.locator('#card h2').inner_text() == '法寶', '確定祭煉')
    tap('#card [data-m=h2back]')
    tap('#h2Sheet [data-h=bag]')
    tap('#card [data-m=pgbag][data-id=mat]')
    n = ev('S.bag.herb')
    tap('#card [data-m=use][data-id=herb]')
    check(ev('S.bag.herb') == n - 1 and '藥材' in p.locator('#card .tabs .on').inner_text(), '使用物品後留在同一類')
    close()
    tap('#h2 [data-h=me]')
    tap('#card [data-id=life]')
    if ev("$('card').querySelector('details[data-fold=titles]').open") is False:
        tap('#card details[data-fold=titles] summary')
    if p.locator('#card [data-m=title]').count():
        p.locator('#card [data-m=title]').first.tap()
        check(bool(ev('S.title')) and p.locator('#card h2').inner_text() == '身世', '在身世頁掛稱號')
    tap('#card [data-m=h2back]')
    check(title() == '甲', '身世返回個人頁')
    close()
    tap('#h2 [data-t=world]')
    tap('#h2Sheet [data-h=rel]')
    tap('#card [data-m=wnlist]')
    tap('#card [data-m=rlist]')
    tap('#card [data-m=rd][data-id=su]')
    tap('#card .tabs [data-id="like:su"]')
    check('喜歡' in p.locator('#card').inner_text(), '人物喜好分頁')
    tap('#card [data-m=h2back]')
    check(p.locator('#card h2').inner_text() == '人際', '人物返回人際')
    tap('#card [data-m=h2back]')
    check(ev('h2Open') == 'world', '切過分頁後人際仍一次返回江湖')
    tap('#h2Sheet [data-h=quest]')
    st = ev('S.stones')
    tap('#card [data-m=xtall]')
    check(ev('S.stones') > st, '全部領取')
    close()
    # 第四批實際操作
    char(base + ';S.realm=1;S.org=null')
    tap('#h2 [data-t=sect]')
    tap('#card [data-m=pgpeek][data-id=tianjian]')
    check(p.locator('#card h2').inner_text() == '天劍門', '點宗門先看介紹')
    tap('#card [data-m=h2back]')
    check(p.locator('#card h2').inner_text() == '拜入宗門', '介紹返回清單')
    tap('#card [data-m=pgpeek][data-id=qingyun]')
    tap('#card .pg-ft [data-m=ojoin]')
    check(ev('!!S.org&&sid0()') == 'qingyun', '拜入青雲宗')
    ev('S.org.c=88;0')
    m = ev('S.m')
    tap('#card [data-m=close]')
    check(ev("h2Open") == 'sect' and not ev("$('modal').open"), '拜入後按繼續直接進宗門選單')
    check('拜入' not in p.locator('#h2Sheet').inner_text(), '宗門選單沒有拜入按鈕')
    ev("OH.ojoin('qingyun');OH.ojoin('tianjian');OH.ojoin('acad');0")
    check(ev('S.m') == m and ev('S.org.c') == 88 and ev('sid0()') == 'qingyun', '已有宗門時重複拜入無效，不耗時間、貢獻不歸零')
    ev("pgPeek('tianjian');0")
    check(p.locator('#card [data-m=ojoin]').count() == 0, '已有宗門時介紹頁沒有拜入')
    close()
    # 點空白關掉結果也一樣；書院入學同樣直接進選單
    char(base + ';S.realm=1;S.org=null')
    tap('#h2 [data-t=sect]')
    tap('#card [data-m=pgpeek][data-id=baihua]')
    tap('#card .pg-ft [data-m=ojoin]')
    p.wait_for_timeout(700)
    y = ev("$('card').getBoundingClientRect().top/2")
    p.touchscreen.tap(width / 2, y)
    p.wait_for_timeout(100)
    check(ev('h2Open') == 'sect', '拜入後點空白也進宗門選單')
    ev('h2Hide();0')
    char(base + ';S.realm=1;S.org=null;S.stones=99999')
    tap('#h2 [data-t=sect]')
    tap('#card [data-m=pgsect][data-id=acad]')
    tap('#card [data-m=ojoin][data-id=acad]')
    tap('#card [data-m=close]')
    check(ev("h2Open") == 'sect' and ev('inAcad()'), '書院入學後直接進書院選單')
    ev('h2Hide();0')
    close()
    char(base + ';' + org + ppl + 'S.realm=3')
    tap('#h2 [data-t=sect]')
    c, n = ev('S.org.c'), ev('S.bag.herb')
    tap('#h2Sheet [data-h=oturn]')
    tap('#card [data-m=pgturn][data-id=herb]')
    tap('#card [data-m=pgturnq][data-id="1"]')
    tap('#card [data-m=pgturngo]')
    check(ev('S.bag.herb') == n - 2 and ev('S.org.c') == c + 2 * ev("upVal('herb')"), '一次上繳兩個')
    tap('#card [data-m=h2back]')
    tap('#h2Sheet [data-h=task]')
    tap('#card [data-m=pgtask][data-id=hall]')
    p.locator('#card [data-m=otk]:enabled').last.tap()
    p.locator('#card [data-m=otm]').first.tap()
    check('隊友 1／3' in p.locator('#card').inner_text(), '任務組隊')
    tap('#card [data-m=h2back]')
    check('任務堂' in p.locator('#card .tabs .on').inner_text(), '任務詳情返回清單')
    tap('#card [data-m=h2back]')
    tap('#h2Sheet [data-h=ointro]')
    tap('#card [data-m=oleave]')
    check(ev("$('modal').classList.contains('sht')"), '離宗從底部展開')
    tap('#card [data-m=close]')
    check(p.locator('#card h2').inner_text() == '青雲宗', '再想想返回宗門介紹')
    tap('#card [data-m=h2back]')
    check(ev('h2Open') == 'sect', '宗門介紹返回宗門選單')
    left = ev('duesLeft()')
    if left:
        tap('#h2Sheet [data-h=opay]')
        check(ev('duesLeft()') == 0 and ev('h2Open') == 'sect', '在宗門選單繳年貢')
    ev('S.org.c=0;S.org.paid=0;render();h2Draw();0')
    if ev('duesLeft()'):
        tap('#h2Sheet .h2-org [data-h=task]')
        check(p.locator('#card h2').inner_text() == '宗門任務', '沒有貢獻時帶去做任務')
        tap('#card [data-m=h2back]')
    close()
    ev('secxOpen();0')
    tap('#card [data-m=secxy][data-id="5"]')
    check(p.locator('#card .pg-ft .go').inner_text() == '閉關 5 年', '自訂閉關選年數')
    p.fill('#secxIn', '2')
    p.locator('#secxIn').blur()
    check(p.locator('#card .pg-ft .go').inner_text() == '閉關 2 年', '自訂閉關可直接輸入')
    tap('#card [data-m=secxy][data-id="5"]')
    if p.locator('#card [data-m=pcare]').count():
        tap('#card [data-m=pcare]')
        p.locator('#card [data-m=pcy1]').first.tap()
        check(ev('careOn(S.pets[0])||careOn(S.mounts[0])'), '直接點年數託付')
        tap('#card [data-m=pcareb]')
        check(p.locator('#card h2').inner_text() == '自訂閉關', '照料返回自訂閉關')
    m = ev('S.m')
    close()
    char(base + ';S.realm=2;S.inj=5')
    tap('#h2 [data-h=me]')
    tap('#card [data-id=heal]')
    check(ev("$('modal').classList.contains('sht')"), '療傷從底部展開')
    m = ev('S.m')
    p.locator('#card [data-m=healgo]').first.tap()
    check(ev('S.m') > m and ev('S.inj') == 0, '閉關到痊癒')
    close()
    ev('saveModal();0')
    tap('#card details[data-fold=pg-slots] summary')
    check(p.locator('#card [data-m=slnew]').count() == 4, '空槽可展開')
    tap('#card [data-m=excopy]')
    p.wait_for_timeout(300)
    check(p.locator('#card h2').inner_text() == '存檔', '匯出後留在存檔頁')
    char(base)
    ev('saveModal();0')
    p.fill('#imTx', ev("$('exTx').value"))
    tap('#card [data-m=imgo]')
    check('確認匯入' in p.locator('#card').inner_text(), '匯入先確認 ' + p.locator('#card').inner_text()[:120])
    tap('#card [data-m=svopen]')
    check(p.locator('#card h2').inner_text() == '存檔', '取消匯入返回存檔')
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
    tap('#card [data-m=place][data-id=valley]')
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
