"""V17.6.65 地點頁：八地版型、導覽、守關者。從儲存庫根目錄執行 python tests/places.py"""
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
        if ev("!!curEv&&!BT&&!LW_ART[curEv.id.slice(3)]&&$('card').classList.contains('pg-scene')"):
            check(f'place/{id}.webp' in ev("$('card').querySelector('.pg-art').style.backgroundImage"), f'{id} 事件用當地場景圖')
        ev('curEv=null;BT=null;closeModal();0')
    # 氛圍句隨境界換；境界不足紅字；未開放不能進
    char('S.realm=0;S.stage=0;S.m=228;S.unl=null')
    L = ev("Object.keys(PLACE).map(id=>[...new Set([1,3,5].map(r=>PLACE[id].say[r<3?0:r<5?1:2]))].length)")
    check(L == [3] * 8, '每地三種氛圍句')
    check(ev("[...Object.values(PLACE)].every(P=>P.say.every(s=>s.length<=21))"), '氛圍句都在一行內')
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

    # V17.6.66 守關者
    gear = ("S.realm=3;S.stage=2;S.gf='qingyun';S.gfs.push('qingyun');S.m=228;S.stones=9999;S.arts=[mkArt('jian',3,1,'',['攻'],{lv:5,u:'w'}),mkArt('jia',3,1,'',['守'],{lv:5,u:'a'})];"
            "S.eq={wpn:'w',arm:'a',acc:null};S.bag={honey:4,star:2};S.wx=6;")
    def choose_btn(n):
        p.wait_for_timeout(500)
        p.locator('#card [data-m=ch]').nth(n).click()

    def village():
        # V17.6.71 青石村：進村、對話、選難度都在劇情裡
        ev('BT=null;curEv=null;closeModal();0')
        for ahe in (0, 1):
            for a in range(3):
                for b in range(2):
                    char(gear + f"S.fame=0;S.karma=0;S.fate={'{id:`cure`,done:1,hist:[]}' if ahe else 'null'}")
                    go("placeModal('home')")
                    tap('#card [data-m=gdopen]')
                    check(ev('curEv?.gd?.id') == 'home' and p.locator('#card [data-m=ch]').count() == 4 and '勢均力敵' not in card() and '火把' in card(), '青石村先進劇情，不直接選難度')
                    check(('阿禾' in card()) == bool(ahe) and ('村長拄著拐杖' in card()) != bool(ahe), '阿禾還在才由他出面，否則是村長')
                    check(ev("$('card').scrollWidth<=$('card').clientWidth+1"), '不超出畫面')
                    w0 = ev("gdOdds('home',1,S.gd.cur.m).win")
                    choose_btn(a)
                    check(ev('S.gd.cur.st') == 1 and '每戶一石糧' in card() and p.locator('#card [data-m=ch]').count() == 3, '頭目開口要糧')
                    p.reload()
                    p.wait_for_timeout(300)
                    check(ev('S.gd.cur.st') == 1 and '每戶一石糧' in card(), '劇情中途重新載入接得回來')
                    choose_btn(b)
                    t = card()
                    check(all(x in t for x in ('勢均力敵', '險勝', '九死一生', '謝禮')) and t.count('預估') == 3, '難度與謝禮在劇情裡選')
                    w = ev("gdOdds('home',1,S.gd.cur.m).win")
                    check(w - w0 == (6 if a == 0 else 0) + (4 if b == 1 else 0), f'抉擇的勝算加成與文字相同 {w0}→{w}')
                    choose_btn(1)
                    check(ev('[BT.gd.t,Math.round(BT.sp*100)]') == [1, w], '選了就開打，照預估的勝算')
                    ev("BT.ehp=1;Math.random=()=>.5;battleAct('atk');0")
                    check(ev('S.gd.cur?.won') == 1 and p.locator('#card [data-m=ch]').count() == 3, '打贏後怎麼收謝禮')
                    choose_btn(2)
                    check(ev("[S.fame,S.karma>0,S.gd.hm,S.gd.b.home.w]") == [10 if a == 2 else 8, True, 2, 1] and 'undefined' not in card(), '名聲、因果、村裡記得的事')
                    ev("S.m+=12;S.gd.b.home.cd=0;gdGo('home',0);0")
                    check('那一夜' in card(), '下一次圍村會提起上回')
                    ev('curEv=null;S.gd.cur=null;closeModal();0')
        # 花錢打發、抱拳退走
        char(gear + "S.stones=1000")
        ev("gdGo('home',0);choose(0);choose(2);0")
        check(ev("[S.stones,S.gd.cur,S.gd.b.home.cd-S.m,S.gd.b.home.w||0]") == [650, None, 3, 0], '花錢打發：扣靈石、不算勝場')
        char(gear + "S.stones=1")
        ev("gdGo('home',0);choose(0);0")
        check(p.locator('#card [data-m=ch]:enabled').count() == 2, '靈石不夠不能打發')
        ev('curEv=null;S.gd.cur=null;0')
        char(gear)
        ev("gdGo('home',0);choose(3);0")
        check(ev('[S.gd.cur,S.inj||0]') == [None, 0] and '回青石村' in card(), '也可以退走')
        ev('closeModal();0')

    GD = [g for g in AREAS + TOURS if ev(f"!!GUARD['{g}']")]
    check(set(AREAS) <= set(GD), f'歷練五地都有守關者 {GD}')
    for id in GD:
        char(gear)
        go(f"placeModal('{id}')")
        n = ev(f"GUARD['{id}'].n")
        check(('回鄉救援' if id == 'home' else n) in card() and '首勝獎勵未領' in card(), f'{id} 地點頁寫明守關者')
        if id == 'home':
            village()
            continue
        tap('#card [data-m=gdopen]')
        t = card()
        check(all(x in t for x in ('勢均力敵', '險勝', '九死一生', '金丹後期', '金丹巔峰', '元嬰後期', '首勝')) and t.count('勝算') >= 3, f'{id} 三檔寫明對方境界、勝算、獎勵')
        w = ev(f"[0,1,2].map(t=>gdOdds('{id}',t).win)")
        check(all(a <= x <= b for x, a, b in zip(w, (50, 35, 15), (75, 60, 40))), f'{id} 三檔勝算在目標區間 {w}')
        box = ev("(()=>{const c=$('card'),r=c.querySelector('.row').getBoundingClientRect();return [c.scrollHeight-c.clientHeight,c.scrollWidth-c.clientWidth,innerHeight-r.bottom,c.querySelector('.pl-art').offsetHeight]})()")
        check(max(box[:2]) <= 1 and abs(box[2]) < 2 and box[3] >= 90, f'{id} 選單一頁看完 {box}')
        y = ev("(()=>{const e=$('card').querySelector('.pl-art'),h=e.clientHeight,ih=Math.max(h,e.clientWidth*4/3);return [parseFloat(e.style.backgroundPosition.split(',')[1].trim().split(' ')[1]),h,ih]})()")
        f = {'lake': .27, 'mist': .36, 'valley': .29}.get(id, .18) * y[2] + y[0]
        check(0 < f < y[1] * .7 and y[0] <= 0 and y[0] + y[2] >= y[1] - 1, f'{id} 選單看得到對方的臉（高 {y[1]}，臉在 {f:.0f}）')
        p.wait_for_timeout(120)
        check(p.evaluate(f"fetch('./img/boss/{id}.webp').then(r=>r.status)") == 200, f'{id} 畫像存在')
        tap('#card [data-m=close]')
        check(ev("$('card').classList.contains('pg-place')&&!$('card').classList.contains('pg-guard')"), f'{id} 取消回到地點頁')
        # 進場、存讀檔、抉擇、戰鬥
        m0 = ev('S.m*30+(S.day||0)')
        ev(f"gdGo('{id}',0);save();0")
        check(ev('curEv?.gd?.id') == id and ev('S.m*30+(S.day||0)') > m0, f'{id} 出發並扣路程')
        check(f'守關者・{ev(f"PLACE[{json.dumps(id)}].n")}' in card(), f'{id} 右上角標守關者與地點')
        p.reload()
        p.wait_for_timeout(300)
        check(ev('curEv?.gd?.id') == id and n in card(), f'{id} 重新載入回到開打前')
        if ev('curEv.ch.length') == 3 and ev('!curEv.ch[1].c||curEv.ch[1].c()'):
            ev("(()=>{const R=Math.random;Math.random=()=>0;choose(1);Math.random=R;save()})();0")
            check(ev('curEv?.gd?.id') == id and ev('curEv.ch.length') == 2 and ev('!!S.gd.cur.pre'), f'{id} 抉擇只能用一次，回到迎戰')
        x = ev("(()=>{const o=gdOdds(S.gd.cur.id,S.gd.cur.t,S.gd.cur.m);choose(0);return [o.win,Math.round(BT.sp*100),BT.ehp,o.hp,BT.atk,o.atk,BT.boss]})()")
        check(x[0] == x[1] and x[2] == x[3] and x[4] == x[5] and x[6], f'{id} 戰鬥照選單的勝算與強度 {x}')
        p.wait_for_timeout(60)
        check(p.locator('#card [data-id=gx]').count() == 1 and ' ／ 守關者' in card(), f'{id} 戰鬥有專屬招')
        tap('#card [data-du=gx]')
        tap('#card [data-m=ba][data-id=gx]')
        check(ev('!BT||BT.gd.used===1'), f'{id} 專屬招每戰一次')
        if ev('!!BT'):
            p.reload()
            p.wait_for_timeout(300)
            check(ev('!!BT&&BT.gd.id') == id and p.locator('#card [data-id=gx]').count() == 0, f'{id} 戰鬥中重新載入，專屬招不重置')
            ev("BT=null;0")
        # 首勝與重複勝
        r = ev(f"(()=>{{curEv=gdEvent('{id}',1);curArea=gdArea2('{id}');S.gd.cur={{id:'{id}',t:1,m:{{}}}};S.bag={{}};S.arts=S.arts.slice(0,2);const L=gdLoot('{id}',1);forcedFight=true;const t=gdEnd('{id}',1,fight(9));const ok=Object.entries(L).every(([k,n])=>S.bag[k]>=n);const cd=S.gd.b['{id}'].cd-S.m;return [ok,cd,S.gd.b['{id}'].w,t]}})()")
        check(r[0] and r[1] == 6 and r[2] == 1 and 'undefined' not in r[3], f'{id} 首勝給獎，半年後可再戰')
        r2 = ev(f"(()=>{{S.gd.cur={{id:'{id}',t:1,m:{{}}}};const f=GD_FIRST['{id}'];const s=JSON.stringify([S.gd.yl,S.flags.yaoCr]);S.bag={{}};const n=S.arts.length;const t=gdEnd('{id}',1,true);return [t,S.gd.b['{id}'].w,S.arts.length===n,JSON.stringify([S.gd.yl,S.flags.yaoCr])===s]}})()")
        check(r2[1] == 2 and r2[2] and r2[3] and len(r2[0]) < len(r[3]), f'{id} 首勝獎勵只給一次')
        go(f"curEv=null;closeModal();placeModal('{id}')")
        check(p.locator('#card [data-m=gdopen]').is_disabled() and '再等 6 個月' in card(), f'{id} 休養中不能挑戰')
        # 敗北：受傷不死不掉裝；九死一生
        r = ev(f"(()=>{{S.inj=0;S.m+=6;S.bag={{core1:1}};S.gd.cur={{id:'{id}',t:2,m:{{}}}};const a=S.arts.length;gdEnd('{id}',2,false);return [S.dead||false,S.inj,S.arts.length===a,S.bag.core1,S.gd.b['{id}'].cd-S.m]}})()")
        check(not r[0] and 1 <= r[1] <= 14 and r[2] and r[3] == 1 and r[4] == 3, f'{id} 敗了只受傷 {r}')
        ev(f"S.inj=0;S.gd.b['{id}'].cd=0;gdGo('{id}',0);choose(0);BT.hp=.01;BT.intent={{k:'smash',d:''}};Math.random=()=>.5;battleAct('atk');0")
        p.wait_for_timeout(750)
        check(ev("[...$('card').querySelectorAll('.row button')].map(b=>b.textContent)") == ['回地點清單', '回' + ev(f"PLACE['{id}'].n")] and ev('S.inj>0'), f'{id} 敗北結算只回地點頁或清單')
        p.mouse.click(width // 2, 4)
        if ev("!$('card').classList.contains('pg-place')"):
            tap('#card [data-m=place]')
        check(ev("$('card').classList.contains('pg-place')&&!$('card').classList.contains('pg-guard')"), f'{id} 結算返回地點頁')
        ev(f"closeModal();S.inj=0;S.gd.b['{id}'].cd=0;gdGo('{id}',0);choose(0);BT.hp=.01;BT.intent={{k:'smash',d:''}};battleAct('atk');0")
        tap('#card [data-m=gdareas],#card [data-m=gdtours]')
        check(title().startswith('下山遊歷' if id in TOURS else '外出歷練'), f'{id} 結算也能回清單')
    # V17.6.67 遊歷三地：贏了之後的抉擇、懸賞榜、年節、阿禾、里程碑
    for id in TOURS:
        n = ev(f"GUARD['{id}'].after.ch.length")
        for k in range(n):
            char(gear + "S.fame=0;S.karma=0;S.xj=50")
            ev(f"gdGo('{id}',0);if(S.gd.cur.st===0)choose(0),choose(0),choose(0);else choose(0);BT.ehp=1;Math.random=()=>.5;battleAct('atk');0")
            check(ev('S.gd.cur?.won') == 1 and ev('curEv.ch.length') == n and ev('!BT'), f'{id} 打贏後出現處置選項')
            p.reload()
            p.wait_for_timeout(300)
            check(ev('S.gd.cur?.won') == 1 and p.locator('#card [data-m=ch]').count() == n, f'{id} 重新載入仍停在處置選項')
            s0 = ev('S.stones')
            ev(f'choose({k});0')
            r = ev(f"[S.stones-{s0},S.fame,S.karma,S.gd.b['{id}'].w,S.gd.cur,S.inj||0]")
            check(r[0] >= 0 and r[1] + r[2] > 0 and r[3] == 1 and r[4] is None and r[5] == 0, f'{id} 處置 {k + 1}：靈石、名聲或因果，勝場只算一次 {r}')
            check('undefined' not in card() and 'NaN' not in card() and ev("!Object.keys(S.bag).some(k=>/^core[45]|dscale|star$/.test(k)&&S.bag[k]>2)"), f'{id} 不給新材料，文字正常')
    # 年節
    for m, ok in ((0, 1), (4, 1), (7, 1), (11, 1), (2, 0), (9, 0)):
        char(gear + f"S.m=240+{m}")
        go("placeModal('home')")
        check(p.locator('#card [data-m=gdopen]').is_enabled() == bool(ok), f'{m + 1} 月圍村 {bool(ok)}')
        if not ok:
            check('年節才下山，下次' in card() and p.locator('#card [data-m=tourgo]').is_enabled(), '寫明下次年節，照常遊歷')
    # 阿禾依身世與存亡換說法
    T = ev("[{id:'free'},{id:'revenge'},{id:'cure',aheDead:1},{id:'cure',done:1},{id:'cure',sleep:1},{id:'cure',sick:30}].map(f=>{S.fate=f;return [gdAhe(0),gdAhe(1)]})")
    check(all('阿禾' not in x for x in T[0] + T[1]) and all('阿禾' in ''.join(x) for x in T[2:]) and '墳' in T[2][1] and '玉棺' in T[4][0] and len({json.dumps(x, ensure_ascii=False) for x in T}) == 5, '阿禾只在奇藥救親出現，生病、沉睡、醒來、已逝說法不同')
    # 懸賞榜
    char(gear + "S.wt=null;wtS()")
    go("wtModal()")
    tap('#card [data-m=pgwt][data-id=bty]')
    check(p.locator('#card [data-m=gdgoto]').count() == 3 and '江匪頭目' in card() and ev("$('card').scrollWidth<=$('card').clientWidth+1"), '委託板有懸賞榜三張')
    tap('#card [data-m=gdgoto][data-id=east]')
    check('勢均力敵' in card() and ev("[0,1,2].map(gdPay)") == [700, 1260, 2450], '接榜直接選難度，懸賞分三級')
    tap('#card [data-m=close]')
    check('懸賞榜' in card(), '返回回到委託板')
    go("closeModal();h2Switch(false)")
    go("wtModal()")
    check(p.locator('#card [data-m=gdgoto]').count() == 3, '舊版首頁的委託板也有懸賞榜')
    go("closeModal();h2Switch(true)")
    # 里程碑
    char(gear + "S.gd={b:{valley:{w:1,cd:0},east:{w:2,cd:0}}};S.flags.xt={};for(const x of XIANTU_STEPS)S.flags.xt[x.id]=1;S.bag={}")
    check(ev("[xtClaimable().map(x=>x.id),GD_STEPS.length>=8,XIANTU_STEPS.length]") == [['gd_valley', 'gd_east'], True, 14], '首勝各一條里程碑，仙途指引仍是 14 階')
    check(ev("GD_STEPS.map(x=>{S.gd.b[x.id.slice(3)]={w:1,cd:0};const k=XIANTU_STEPS.map(y=>y.id);for(const y of GD_STEPS)S.flags.xt[y.id]=1;delete S.flags.xt[x.id];S.realm=Math.max(3,x.req);render();const b=$('h2').querySelector('.h2-line b');return b.scrollWidth<=b.clientWidth+1&&b.textContent.includes('首勝')}).every(Boolean)") or width < 360, '首頁可領獎的字不截斷')
    char(gear + "S.gd={b:{valley:{w:1,cd:0},east:{w:2,cd:0}}};S.flags.xt={};for(const x of XIANTU_STEPS)S.flags.xt[x.id]=1;S.bag={}")
    go("questModal('guide')")
    check('2 項可領獎' in card(), '里程碑頁可以領首勝獎勵')
    ev("OH.xtclaim('gd_valley');OH.xtclaim('gd_valley');OH.xtall();OH.xtall();0")
    check(ev("[S.bag.core3,S.bag.meteor||0,xtClaimable().length]") == [2, 0, 0], '每條只能領一次')
    L = ev("GD_STEPS.map(x=>x.rw)")
    check(len(set(L)) == len(L) and 'undefined' not in ''.join(L), f'里程碑每條獎勵不同 {L[:8]}')
    check(ev("GD_STEPS.map(x=>x.d+x.stage).join().match(/黑霧林|古修洞府|墜星谷/)") is None and ev("GD_STEPS.slice(0,8).every(x=>x.d.includes(PLACE[x.id.slice(3)].n))"), '里程碑用現行地名')
    char(gear + "S.flags.xt={};for(const x of XIANTU_STEPS)S.flags.xt[x.id]=1")
    check(ev("!xtClaimable().length&&h2Mile()===null"), '沒打守關者不會一直提醒')
    # 商路太平
    char("S.realm=3;S.m=240")
    a0 = ev("MSHOP.map(mprice).reduce((a,b)=>a+b)")
    check(ev("(S.flags.northSafe=S.m+12,MSHOP.map(mprice).reduce((a,b)=>a+b))") < a0 and ev("(S.m+=12,MSHOP.map(mprice).reduce((a,b)=>a+b))") == a0, '打退馬賊後坊市一年內較便宜，期滿恢復')
    # 主線的歷練次數照算
    char(gear + "S.fate={id:'revenge',phase:1,advCnt:3,hist:[]}")
    ev("gdGo('east',0);0")
    check(ev('S.fate.advCnt') == 4, '挑戰守關者也算一趟')
    ev('curEv=null;S.gd.cur=null;closeModal();0')
    # V17.6.69 境界守關：五位，只在該境界巔峰期
    PK = {'zhuji': 2, 'jindan': 3, 'yuanying': 4, 'huashen': 5, 'lianxu': 6}
    pkc = gear + "S.stage=3;S.xj=80;S.flags.xt={};for(const x of XIANTU_STEPS)S.flags.xt[x.id]=1;S.stones=99999;S.laws={};"
    LAW = "lawAny=()=>'fire';"
    for id, r in PK.items():
        char(pkc + f"S.realm={r};S.xw=need()")
        check(ev('peakNow()') == id and ev(f"gdReady('{id}')"), f'{id} 巔峰期可挑戰')
        check(ev(f"(()=>{{S.stage=2;const a=peakNow();S.stage=3;S.realm={r - 1};const b=peakNow();S.realm={r};return [a,b!=='{id}']}})()") == ['', True], f'{id} 只限該境界巔峰')
        go('render()')
        check('可挑戰境界守關' in ev("$('h2').querySelector('.h2-line').textContent"), f'{id} 首頁指引提示')
        if id == 'lianxu':
            check(p.locator('#h2 [data-h=peak]').count() == 1 and ev('!canBreak()'), '煉虛入口在首頁')
            tap('#h2 [data-h=peak]')
            check('這次衝關 +5%' not in card(), '煉虛沒有衝關加成的說明')
        else:
            if r == 5:
                ev('window.__la=lawAny;' + 'lawAny=()=>1;0')
            go('preBreak()')
            b = p.locator('#card [data-m=gdopen]')
            check(b.count() == 1 and b.is_enabled() and p.locator('#card [data-m=btgo]').is_enabled(), f'{id} 衝關面板兩顆並列')
            y = ev("['gdopen','btgo'].map(m=>$('card').querySelector('[data-m='+m+']').getBoundingClientRect()).map(r=>[Math.round(r.top),Math.round(r.height)])")
            check(y[0][0] == y[1][0] and y[0][1] >= 56, f'{id} 兩顆同一排、一樣大 {y}')
            tap('#card [data-m=gdopen]')
            check('這次衝關 +5%' in card(), f'{id} 寫明打贏的好處')
        n = ev(f"GUARD['{id}'].n")
        box = ev("(()=>{const c=$('card'),r=c.querySelector('.row').getBoundingClientRect();return [c.scrollHeight-c.clientHeight,c.scrollWidth-c.clientWidth,innerHeight-r.bottom]})()")
        check(n in card() and '境界守關' in card() and max(box[:2]) <= 1 and abs(box[2]) < 2, f'{id} 選單一頁看完，角標境界守關 {box}')
        check(p.evaluate(f"fetch('./img/boss/peak-{id}.webp').then(r=>r.status)") == 200, f'{id} 畫像存在')
        tap('#card [data-m=gdout]')
        check(ev("$('modal').open") == (id != 'lianxu') and (id == 'lianxu' or p.locator('#card [data-m=btgo]').count() == 1), f'{id} 返回回衝關面板或首頁')
        go('closeModal()')
        ev(f"gdGo('{id}',1);save();0")
        p.reload()
        p.wait_for_timeout(300)
        check(ev('curEv?.gd?.id') == id and '境界守關・' in card(), f'{id} 重新載入接回來')
        c0 = ev("(()=>{const x=chance();S.gd.buf=S.realm;const y=chance();delete S.gd.buf;return [x,y]})()")
        t = ev(f"(()=>{{S.bag={{}};const L=gdLoot('{id}',1);S.gd.cur={{id:'{id}',t:1,m:{{}}}};const t=gdEnd('{id}',1,true);curEv=null;closeModal();return [t,Object.entries(L).every(([k,v])=>S.bag[k]===v),S.gd.buf||0,S.gd.b['{id}'].w,S.log.some(x=>x.s.includes('【境界守關】'))]}})()")
        check(t[1] and t[3] == 1 and t[4] and 'undefined' not in t[0], f'{id} 首勝給材料、記進紀事')
        check((t[2] == r) == (id != 'lianxu') and (id == 'lianxu' or c0[1] - c0[0] == 5 or c0[1] == 95), f'{id} 加成 +5% {c0}')
        ev(f"S.flags.xt={{...S.flags.xt}};0")
        check(ev(f"xtClaimable().map(x=>x.id).includes('gd_{id}')"), f'{id} 首勝可領里程碑')
        L = ev(f"[0,1,2].map(t=>Object.values(gdLoot('{id}',t)).reduce((a,b)=>a+b))")
        check(L[0] < L[1] < L[2], f'{id} 難度越高掉越多 {L}')
        if r == 5:
            ev('if(window.__la)lawAny=window.__la;0')
    # 失敗損失減半，只限一次；成功也用掉
    def fail(r, buf, trib):
        char(pkc + f"S.realm={r};S.xw=need();S.xj=80;S.demon=0;S.rf=0;S.half=1;S.gd={{b:{{}},{'buf:' + str(r) if buf else ''}}}")
        ev('window.__la=lawAny;lawAny=()=>1;0')
        return ev(f"(()=>{{const R=Math.random;Math.random=()=>.9999;const x=S.xw;{'S._trib=1;' if trib else ''}breakThrough();Math.random=R;lawAny=window.__la;return [x-S.xw,S.realm,S.gd.buf??null,$('card').innerText]}})()")
    for r, tr in ((2, 0), (3, 0), (4, 1), (5, 0), (5, 1)):
        a0, b0 = fail(r, 0, tr), fail(r, 1, tr)
        check(a0[1] == b0[1] == r and a0[0] > 0 and abs(b0[0] - a0[0] / 2) <= 1 and b0[2] is None and '境界守關' in b0[3] and '境界守關' not in a0[3], f'境界 {r} 失敗修為少損一半並用掉加成 {a0[0]}→{b0[0]}')
    char(pkc + "S.realm=2;S.xw=need();S.gd={b:{},buf:2}")
    ev("(()=>{const R=Math.random;Math.random=()=>0;breakThrough();Math.random=R})();0")
    check(ev('[S.realm,S.gd.buf??null]') == [3, None], '衝關成功後加成消失')
    char(pkc + "S.realm=2;S.xw=need();S.gd={b:{},buf:2}")
    ev("(()=>{gdEnd('zhuji',0,true);gdEnd('zhuji',0,true)})();0")
    x = ev("(()=>{const y=chance();delete S.gd.buf;return y-chance()})()")
    check(x == 5, '多打幾次也不累積')
    # 天劫失敗也減半
    a0, b0 = [ (char(pkc + f"S.realm=4;S.xw=need();S.gd={{b:{{}}{b}}};S.ysUsed=1"), ev("(()=>{const R=Math.random;const x=S.xw;startTrib();TB.hp=1;Math.random=()=>.9;tribAct('raw');Math.random=R;return [x-S.xw,S.gd.buf??null,S.dead||false]})()"))[1] for b in ('', ',buf:4') ]
    check(not a0[2] and abs(b0[0] - a0[0] / 2) <= 1 and b0[1] is None, f'天劫失敗也少損一半 {a0[0]}→{b0[0]}')
    # 指引只提示一次；不打也能衝關
    char(pkc + "S.realm=3;S.xw=need()")
    tap('#h2 [data-h=line]')
    tap('#h2Sheet [data-xtgo=peak]')
    check('丹劫守衛' in card(), '指引直接進境界守關')
    tap('#card [data-m=gdout]')
    go('closeModal()')
    check('可挑戰境界守關' not in ev("$('h2').textContent"), '看過就不再提示')
    char(pkc + "S.realm=3;S.stage=1;S.xw=9")
    check(ev("!gdPeakBtn()&&!xtPeak()"), '還沒到巔峰沒有入口')
    go("guardModal('jindan')")
    check(ev("!$('modal').open||!$('card').textContent.includes('丹劫守衛')"), '條件不到不能硬開')

    # 逃走、退走
    char(gear)
    ev("gdGo('mist',0);choose(0);BT.yin=3;battleAct('flee');0")
    check(ev("[S.gd.b.mist.cd-S.m,S.gd.cur,S.gd.b.mist.w]") == [1, None, 0], '中途脫身等一個月')
    check('回黑霧山脈' in card(), '結果頁可以回地點頁')
    # 靈泉之氣自選
    char(gear + "S.gd={b:{valley:{w:1,cd:0}},yl:1};S.yl={cult:1}")
    go("placeModal('valley')")
    check('靈泉之氣待使用' in card() and ev("$('card').scrollHeight<=$('card').clientHeight+1"), '百草谷顯示靈泉之氣待使用')
    tap('#card [data-m=gdyl]')
    check(p.locator('#card [data-id=cult]').is_disabled(), '已有一份的不能重複選')
    tap('#card [data-m=gdylgo][data-id=pet]')
    check(ev("[S.yl.pet,S.gd.yl??null]") == [1, None] and ev("$('card').classList.contains('pg-place')"), '選完回到百草谷，只能用一次')
    # 掉落跟境界走、上限
    L = ev("[1,2,3,4,5,6].map(r=>{S.realm=r;return ['valley','beast','ruin'].map(id=>[0,2].map(t=>Object.keys(gdLoot(id,t))[0]))})")
    check(L[0][0] == ['core1', 'core2'] and L[5][0] == ['core4', 'core4'] and L[5][1] == ['core5', 'core5'] and L[1][2] == ['copper', 'meteor'] and L[4][2] == ['star', 'star'], f'妖丹與礦石跟著境界，不超過該地上限 {L}')
    # 顯示的勝算就是實際勝率（重擊防禦、有靈力放招、專屬招用一次）
    if width == 390:
        for nm, st in (('煉氣無裝', "S.realm=1;S.gf='tuna';S.arts=[];S.eq={}"), ('金丹地階', ''), ('煉虛道階', "S.realm=6;S.gf='daoyi';S.arts=[mkArt('jian',6,1,'',['攻'],{lv:10,u:'w'}),mkArt('jia',6,1,'',['守'],{lv:10,u:'a'})]")):
            for id in ('mist', 'valley', 'east', 'ruin'):
                char(gear + st)
                r = ev("(()=>{const rb=renderBattle,sv=save,eb=endBattle,sy=syncJudBT;let R=0;renderBattle=()=>{};save=()=>{};syncJudBT=()=>{};endBattle=o=>{BT=null;R=o===true?1:0};const out=[];"
                       "for(const t of [0,1,2]){S.talent=[];S.gd={b:{},cur:{id:'%s',t,m:{}}};curArea=gdArea2('%s');curEv=gdEvent('%s',t);const w=gdOdds('%s',t).win;let n=0;for(let i=0;i<2000;i++){S.talent=[];R=0;startBattle(0,{e:lvl()+GD_K[t]});let k=0;"
                       "while(BT&&k++<200){const b=BT,a=GUARD[b.gd.id].act.k,h=/charge|smash/.test(b.intent.k);battleAct(!b.gd.used&&(a==='break'||a==='yin'?h:b.mp<30&&b.intent.k!=='guard')?'gx':b.intent.k==='smash'?'def':b.mp>=30&&b.intent.k!=='guard'?'skill':'atk')}n+=R}out.push([w,Math.round(n/20)])}"
                       "renderBattle=rb;save=sv;endBattle=eb;syncJudBT=sy;return out})()" % ((id,) * 4))
                check(all(abs(a - b) <= 5 for a, b in r), f'{nm}・{id} 顯示勝算＝實際勝率 {r}')
    # 加成打七折、上限與帶傷
    char(gear)
    r = ev("(()=>{const o=()=>[0,1,2].map(t=>gdOdds('mist',t).win),a=o(),b0=gdBonus,x=gdPower('mist');S.inj=3;const h=o();S.inj=0;const m=gdOdds('mist',0,{w:10}).win;S.arts=['jian','jia','jie'].map((k,i)=>mkArt(k,6,2,'',['攻'],{lv:10,u:'x'+i}));S.eq={wpn:'x0',arm:'x1',acc:'x2'};const y=gdPower('mist'),c=o();return [a,h,m,c,x,y]})()")
    check(all(abs(a - b - 8) <= 1 for a, b in zip(r[0], r[1])) and r[2] == r[0][0] + 10, f'帶傷扣 8，抉擇加減直接反映 {r}')
    check(r[5] > r[4] + 60 and all(a <= b for a, b in zip(r[0], r[3])) and r[3][0] <= 75 and r[3][1] <= 60 and r[3][2] <= 40, f'裝備疊滿也不超過 75／60／40 {r[3]}')
    # V17.6.73 途中的一般戰鬥：顯示＝手動實際勝率，速戰速決再 +5%
    if width == 390:
        for nm, st, el in (('無裝備', 'S.arts=[];S.eq={}', ''), ('劍甲 +5', '', ''), ('有同伴', "AL={n:'甲',v:'打向'}", ''), ('屬性相剋', "S.gf='chiyang'", '寒')):
            char(gear)
            r = ev("(()=>{let AL=null;" + st + ";const rb=renderBattle,sv=save,eb=endBattle,sy=syncJudBT;let R=0;renderBattle=()=>{};save=()=>{};syncJudBT=()=>{};endBattle=o=>{BT=null;R=o===true?1:0};"
                   "const out=[];curArea=AREAS[1];curEv={ch:[]};curEl='';for(const d of [0,1,2]){const fe={e:lvl()+d,el:'%s',ally:AL};let n=0,q=0,w;for(let i=0;i<2000;i++){S.talent=[];R=0;startBattle(0,fe);w=Math.round(BT.sp*100);let k=0;"
                   "while(BT&&k++<200){const b=BT;battleAct(b.intent.k==='smash'?'def':b.mp>=30&&b.intent.k!=='guard'?'skill':'atk')}n+=R;S.talent=[];R=0;startBattle(0,fe);battleAct('quick');q+=R}out.push([w,Math.round(n/20),Math.round(q/20)])}"
                   "renderBattle=rb;save=sv;endBattle=eb;syncJudBT=sy;return out})()" % el)
            check(all(abs(a - b) <= 4 and abs(min(95, a + 5) - q) <= 4 for a, b, q in r), f'一般戰鬥 {nm} 顯示＝實際，速戰 +5% {r}')
        w = []
        for arts in ('', "mkArt('jian',3,1,'',['攻'],{lv:0,u:'w'})", "mkArt('jian',3,1,'',['攻'],{lv:7,u:'w'})", "mkArt('jian',3,1,'',['攻'],{lv:7,u:'w'}),mkArt('jia',3,1,'',['守'],{lv:0,u:'a'})", "mkArt('jian',3,1,'',['攻'],{lv:7,u:'w'}),mkArt('jia',3,1,'',['守'],{lv:7,u:'a'})"):
            char(gear + f"S.gg=2;S.arts=[{arts}];S.eq={{wpn:S.arts[0]?'w':null,arm:S.arts[1]?'a':null,acc:null}}")
            ev("curArea=AREAS[1];curEv={n:'試',t:'一頭妖獸攔在路上。',foe:'試妖',ch:[{t:()=>`迎戰（勝算${odds(lvl()+1)}%）`,r:()=>{fight(lvl()+1);return '完。'}},{t:'走開',r:()=>'走了。'}]};renderEvent();0")
            t = card()
            n = int(re.search(r'勝算\s*(\d+)%', t).group(1))
            ev('choose(0);0')
            check(ev('Math.round(BT.sp*100)') == n and f'這一戰的勝算約{n}%' in card(), f'選項與開打後是同一個數字 {n}')
            ev('BT=null;curEv=null;closeModal();0')
            w.append(n)
        check(all(a < b for a, b in zip(w, w[1:])), f'武器、防具、強化都會提高顯示的勝算 {w}')
    # V17.6.74 宗門任務難度只算一次：選項的難度與開打的難度相同
    if width == 390:
        char(gear + "S.arts=[];S.eq={}")
        r = ev("(()=>{const out=[],ot=curTask;curEv={n:'試',t:'任務。',foe:'試妖',ch:[]};curEl='';for(const lv of [-1,0,1,2,4]){curArea={n:'任務',org:1};curTask={lv,tb:0};const a=odds(lvl()),f={...lastOdds};startBattle(0,f);out.push([lv,a,Math.round(BT.p*100),Math.round(BT.sp*100),lastOdds.e-lvl()]);BT=null}"
               "curArea=AREAS[1];curTask={lv:4,tb:0};const a=odds(lvl()),f={...lastOdds};startBattle(0,f);out.push([9,a,Math.round(BT.p*100),0,9]);BT=null;curTask=ot;curEv=null;closeModal();return out})()")
        check(all(x[1] == x[2] for x in r) and [x[4] for x in r[:5]] == [-1, 0, 1, 2, 4], f'宗門任務難度只算一次 {r}')
        w = [x[3] for x in r[:5]]
        check(w == sorted(w, reverse=True) and w[0] > w[4], f'任務越難勝算越低 {w}')
    # 結算後進地點頁：返回先回清單，再回首頁
    for id in AREAS[:1] + TOURS:
        char(gear + "S.m=240")
        ev(f"gdGo('{id}',0);choose(curEv.ch.length-1);0")
        p.wait_for_timeout(500)
        tap('#card [data-m=place]')
        check(ev("$('card').classList.contains('pg-place')"), f'{id} 結算回地點頁')
        tap('#card [data-m=close]')
        check(title().startswith('下山遊歷' if id in TOURS else '外出歷練'), f'{id} 再按返回，回到{"遊歷" if id in TOURS else "歷練"}清單')
        go("navExit()?.click()")
        check(ev("!$('modal').open"), f'{id} 清單關閉後回首頁')
    # 妖市信用
    char("S.stones=999999;S.flags.yaoCr=1;S.xsBk={y:year(),L:[{k:'dr_jia',p:90000}]}")
    go("shopTab='black';shopModal()")
    check('九折' in card() and '妖市信用' in ev("$('card').textContent"), '妖市信用：寶物九折、巡查減半')
    ev("blackRisk=()=>{};OH.xsbk('dr_jia');0")
    check(ev('S.stones') == 999999 - 81000, '照九折扣款')
    # 不擋歷練
    char(gear + "S.gd={b:{valley:{w:0,cd:999}}}")
    go("placeModal('valley')")
    check(p.locator('#card [data-m=area]').is_enabled(), '守關者休養時照常歷練')

    check(not errors, f'沒有錯誤 {errors}')
    ctx.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w, h in ((390, 844), (360, 740), (320, 568)):
        run(b, w, h)
    b.close()
