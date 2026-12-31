import math
"""V17.6.15 修正的重現案例：靈泉之氣忠誠已滿不扣、入宗未滿一年的年底不誤報年貢。
從儲存庫根目錄執行 python tests/fixes.py [index.html 路徑]。使用合成角色，攔截所有網路請求。"""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright
URL = 'https://ron851009.github.io/jiuxiao-game/'
ROOT = Path(__file__).resolve().parents[1]
html = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').read_bytes().replace(b'var COVER_ON=true', b'var COVER_ON=false')
a = b'function startBattle(j,fe){'
html = html.replace(a, b'window.__ev=s=>eval(s);' + a)
fails = []
def check(ok, label):
    print('PASS' if ok else 'FAIL', label); ok or fails.append(label)
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 390, 'height': 812}, service_workers='block')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
    pg.add_init_script("try{localStorage.setItem('jx_home','old')}catch{} let seed=7;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);")
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn', '檢查')
    pg.locator('[data-m=begin]').click(); pg.wait_for_timeout(500);
    ev = lambda s: json.loads(pg.evaluate('s=>JSON.stringify(window.__ev(s))', s))
    # 物品改名只動顯示，灰、赭同為一階，妖丹不重複套用物品標籤。
    check(ev("['herb','ginseng','lingzhi','lotus','star','tgy','dscale'].map(k=>itCard(k).replace(/<[^>]*>/g,'').slice(0,2))") ==
          ['一階', '一階', '二階', '三階', '四階', '五階', '六階'], '七種原色依序顯示六階')
    check(ev("[1,2,3,4,5].map(i=>itCard('core'+i).replace(/<[^>]*>/g,''))") ==
          ['一階妖丹', '二階妖丹', '三階妖丹', '四階妖丹', '五階妖丹'], '妖丹不加第二個階級')
    # 靈泉之氣：忠誠已滿不扣，未滿才扣
    r = ev("""(()=>{const sp=Object.keys(PETS)[0];S.pets=[{u:1,sp,lv:1,exp:0,st:0,loy:98,fed:0}];S.yl={pet:1};give('herb',2);dfMsg='';
      feed(1,'herb');const a={loy:S.pets[0].loy,kept:!!S.yl.pet,msg:dfMsg};
      S.pets[0].loy=50;dfMsg='';feed(1,'herb');const b={loy:S.pets[0].loy,kept:!!S.yl?.pet,msg:dfMsg,bonus:ylLoy()};return {a,b}})()""")
    check(r['a']['loy'] == 100 and r['a']['kept'], f"忠誠滿時保留靈泉之氣 {r['a']}")
    check('。牠的忠誠已滿' in r['a']['msg'], '忠誠滿訊息有句號分隔')
    check(not r['b']['kept'] and r['b']['loy'] == 55 + r['b']['bonus'], f"忠誠未滿時才用掉並加成 {r['b']}")
    check('。靈泉之氣讓牠' in r['b']['msg'], '加成訊息有句號分隔')
    # 入宗第一年：年初入宗，當年第 10~12 月不警告也不叫醒；第二年 10 月起照常警告
    r = ev("""(()=>{S.m=13;S.org={t:'sect',sid:'qingyun',r:0,guest:0,c:0,m0:13,joined:13,strike:0,best:0,paid:0};S.stones=0;S.wake=null;
      const n0=document.querySelectorAll('#log li').length;const out=[];secluding=true;
      for(let m=14;m<=12+24;m++){S.m=m;S.org.warnY=S.org.warnY;S.wake=null;orgMonth();out.push([m%12,Math.floor(m/12),S.wake])}
      secluding=false;return out})()""")
    first = [x for x in r if x[1] == 1]
    second = [x for x in r if x[1] == 2 and x[0] >= 9]
    check(all(x[2] is None for x in first), '年初（二月）入宗，第一個年底不結算、不叫醒')
    check(any(x[2] == 'dues' for x in second), '第二年年底前照常警告叫醒')
    # 年中入宗：入宗未滿 12 個月的年底也不警告
    r = ev("""(()=>{S.m=12+6;S.org.m0=18;S.org.warnY=0;const out=[];secluding=true;
      for(let m=19;m<=23;m++){S.m=m;S.wake=null;orgMonth();out.push(S.wake)}secluding=false;return out})()""")
    check(all(x is None for x in r), '年中入宗的第一個年底不警告')
    # ===== V17.6.16：閉關流程 =====
    q = lambda sel: pg.locator(sel)
    title = lambda: pg.evaluate("()=>document.querySelector('#modal[open] h3')?.textContent||''")
    base = """S.dead=0;S.realm=2;S.stage=0;S.xw=0;S.inj=0;S.base=0;S.quests=[];S.pets=[];S.mounts=[];S.useStone=false;S.m=12*40+3;S.age=S.m+192;S._lawk=0;S.lawStudy=null;
      S.org={t:'sect',sid:'qingyun',r:0,guest:0,c:40,m0:12*30,joined:12*30,strike:0,best:0,paid:0};S.stones=260;S.wake=null;closeModal();render();"""
    def run(code):
        out = ev('(()=>{' + base + code + '})()')
        pg.wait_for_timeout(450)  # 等前一個淡出關閉的視窗計時結束
        return out
    # 中文長度
    r = ev("[1,12,36,120,360,600,1200,55].map(secDurTxt)")
    check(r == ['一月', '一年', '三年', '十年', '三十年', '五十年', '百年', '四年七個月'], f'閉關長度中文 {r}')
    # 年貢預估：貢獻 40＋靈石 260，每年 15，閉十年第 9 年起不足
    r = run("const F=duesForecast(120,false);return {k:F.k,short:F.short.map(x=>[x.y,x.short]),q:F.q}")
    check(r['k'] == 10 and r['short'] and r['short'][0] == [49, 9], f'年貢預估逐年扣法 {r}')
    # 預估和實際年底結算一致：記過次數＝不足年數
    r = run("""const F=duesForecast(120,false);let strikes=0;for(let i=1;i<=120;i++){S.m++;if(S.m%12===0){const s0=S.org?.strike||0;orgYear();if(!S.org)break;if((S.org.strike||0)>s0||S.org.r<0)strikes++}}
      return {fc:F.short.length,strikes,c:S.org?.c,st:S.stones}""")
    check(r['fc'] == r['strikes'] == 2 and r['c'] == 0, f'預估不足年數與實際記過一致 {r}')
    # 入宗未滿一年：閉關一年期間的年底不結算，不列入
    r = run("S.org.m0=S.m-2;S.org.c=0;S.stones=0;const F=duesForecast(12,false);return F.k")
    check(r == 0, f'入宗第一年的年底不列入年貢預估（舊版會多算一年） {r}')
    # 同一年最多叫醒一次
    r = run("""S.org.c=0;S.stones=0;secluding=true;const w=[];for(const m of [12*41+9,12*41+10,12*41+11,12*42+9,12*42+10]){S.m=m;S.wake=null;orgMonth();w.push(S.wake)}secluding=false;return w""")
    check(r == ['dues', None, None, 'dues', None], f'繳不齊時同一年只叫醒一次 {r}')
    # 部分扣款記過文字
    r = run("S.org.c=5;S.stones=0;S.m=12*41;orgYear();return S.log[0].s")
    check('5／15' in r and '已扣的不退' in r, f'部分扣款仍記過的提示 {r}')
    # 年貢提醒：繳得起不跳，繳不齊才跳
    r = run("S.org.c=300;const m0=S.m;const shown=secludeWithDuesCheck(120,false);return {shown,t:document.querySelector('#modal[open] h3')?.textContent||'',moved:S.m-m0}")
    check(not r['shown'] and r['t'] != '年貢提醒' and r['moved'] > 0, f'年貢繳得起時直接閉關不跳提醒 {r}')
    r = run("const m0=S.m;const shown=secludeWithDuesCheck(120,false);return {shown,t:document.querySelector('#modal[open] h3')?.textContent||'',moved:S.m-m0,html:$('card').innerHTML.includes('49 年起繳不齊')}")
    check(r['shown'] and r['t'] == '年貢提醒' and r['moved'] == 0 and r['html'], f'會繳不齊時才跳年貢提醒並列出年份 {r}')
    # 壽元提醒：快捷鍵閉關十年、剩 4 年 7 個月
    run("S.org=null;S.age=life()*12-55;render();return 0")
    (q('.acts [data-a=secx]').click(), q('#modal [data-m=secq][data-id=c120]').click())

    check('改閉關四年' in q('#modal [data-m=lifecut]').inner_text(), '壽元提醒提供改閉關四年')
    q('#modal [data-m=lifecut]').click()
    r = ev("({m:S.m-(12*40+3),dead:!!S.dead})")
    check(r['m'] == 48 and not r['dead'], f'改閉關四年後照常出關 {r}')
    # 仍要閉關：要再確認一次，確認後坐化
    run("S.org=null;S.age=life()*12-20;render();return 0")
    (q('.acts [data-a=secx]').click(), q('#modal [data-m=secq][data-id=c120]').click()); q('#modal [data-m=lifego]').click()
    check(title() == '確定閉關到坐化？' and not ev("!!S.dead"), '選仍要閉關會再確認一次')
    q('#modal [data-m=close]').click()
    check(not ev("!!S.dead") and ev("S.m") == 12*40+3, '再想想就不閉關')
    (q('.acts [data-a=secx]').click(), q('#modal [data-m=secq][data-id=c120]').click()); q('#modal [data-m=lifego]').click(); q('#modal [data-m=lifego2]').click()
    check(ev("!!S.dead"), '確定後閉關到壽元耗盡坐化')
    pg.evaluate("()=>document.querySelectorAll('#modal[open],dialog[open]').forEach(d=>d.close())")
    # 閉關療傷也會提醒
    r = run("S.org=null;S.inj=200;S.age=life()*12-10;healGo(60);return {t:document.querySelector('#modal[open] h3')?.textContent,m:S.m-(12*40+3)}")
    check(r['t'] == '壽元提醒' and r['m'] == 0, f'閉關療傷會壽盡時也先提醒 {r}')
    # 自訂閉關：主畫面入口、壽元上限、送出、繼續閉關
    run("S.org=null;S.age=life()*12-55;render();return 0")
    q('.acts [data-a=secx]').click()
    check(title() == '自訂閉關', '主畫面「自訂閉關」打開面板')
    pg.set_viewport_size({'width': 390, 'height': 600}); ev("closeModal();0"); pg.wait_for_timeout(450)
    pg.evaluate("()=>{const f=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(o){return f.call(this)}}")  # 模擬 iPhone 不理會 preventScroll
    q('.acts [data-a=secx]').click(); pg.wait_for_timeout(200)
    r = pg.evaluate("()=>{const c=document.getElementById('card'),h=c.querySelector('h3').getBoundingClientRect(),b=c.getBoundingClientRect();return {st:c.scrollTop,sh:c.scrollHeight,ch:c.clientHeight,top:h.top>=b.top}}")
    check(r['st'] == 0 and r['sh'] > r['ch'] and r['top'], f'自訂閉關打開時停在頂部（內容比畫面長） {r}')
    pg.set_viewport_size({'width': 390, 'height': 812})
    r = ev("({max:secxMax(),dis:[...document.querySelectorAll('#modal .seg button')].map(b=>b.disabled)})")
    check(r['max'] == 4 and r['dis'] == [False, False, True, True], f'剩 4 年 7 個月只能選到 4 年 {r}')
    pg.fill('#secxIn', '9'); pg.locator('#secxIn').dispatch_event('change')
    check(ev("secxY") == 4, '輸入超過上限會壓回 4 年')
    q('#modal .seg [data-m=secxy][data-id="3"]').click()
    q('#modal [data-m=secxgo]').click()
    r = ev("({m:S.m-(12*40+3),dead:!!S.dead})")
    check(r['m'] == 36 and not r['dead'], f'自訂閉關三年 {r}')
    check('繼續閉關（三年）' in q('#modal').inner_text(), '出關後可照同樣長度繼續閉關')
    q('#modal [data-m=ocave]').click()
    check(title() == '壽元提醒' and ev("S.m") == 12*40+3+36, '繼續閉關剩不到三年壽元時也先提醒')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 化神前上限 10 年、化神後 100 年；快選
    r = run("S.org=null;S.age=200*12;const a=[secxMax(),secxQuick()];S.realm=5;S.age=200*12;const b=[secxMax(),secxQuick()];S.realm=2;return [a,b]")
    check(r[0] == [10, [1, 3, 5, 10]] and r[1][0] == min(100, r[1][0]) and r[1][1] == [10, 30, 50, 100], f'境界上限與快選 {r}')
    # 面板的年貢與到期提示
    r = run("S.quests=[{id:'scholar',step:0,due:S.m+20}];secxY=10;secxOpen();secxSet(10);return $('card').innerText")
    check('49 年起繳不齊' in r and '書生求藥' in r and '這次會' in r, '自訂面板列出年貢不足年份、到期支線與頓悟')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # test.3：確認按鈕在年數正下方、第一個畫面就按得到；「年」在框內置中
    run("S.org.c=0;S.stones=16;secxY=8;secxOpen();return 0")
    r = pg.evaluate("""()=>{const c=document.getElementById('card'),go=c.querySelector('[data-m=secxgo]').getBoundingClientRect(),h=[...c.querySelectorAll('h4')].find(x=>x.textContent==='修為').getBoundingClientRect(),
      box=c.querySelector('.secx-box'),bb=box.getBoundingClientRect(),inp=box.querySelector('input').getBoundingClientRect(),yr=box.querySelector('span').getBoundingClientRect();
      const mid=(inp.left+yr.right)/2,bm=(bb.left+bb.right)/2;return {above:go.bottom<=h.top,visible:go.bottom<=innerHeight,inBox:yr.right<=bb.right&&yr.left>=bb.left,off:Math.abs(mid-bm)}}""")
    check(r['above'] and r['visible'], f'「閉關 N 年」在修為上面、一打開就看得到 {r}')
    check(r['inBox'] and r['off'] < 4, f'「年」在框內且數字＋年置中 {r}')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # test.4：警告清單項目實際顯示成紅字，被逐出提示排在年貢那段第一行
    run("S.org.c=0;S.stones=16;secxY=8;secxOpen();return 0")
    r = pg.evaluate("""()=>{const c=document.getElementById('card'),L=[...c.querySelectorAll('li.warn')];const red=e=>{const m=getComputedStyle(e).color.match(/\\d+/g).map(Number);return m[0]>180&&m[1]<140&&m[2]<130};
      const h=[...c.querySelectorAll('h4')].find(x=>x.textContent.startsWith('宗門年貢'));const first=h.nextElementSibling.querySelector('li');
      return {n:L.length,allRed:L.every(red),first:first.textContent.slice(0,12)}}""")
    check(r['n'] >= 2 and r['allRed'], f'自訂閉關的警告清單項目都是紅字 {r}')
    check(r['first'].startswith('外門弟子連續三年'), f'被逐出提示排在年貢第一行 {r}')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 外門弟子：預估寫出哪一年被逐出，和實際年底結算一致
    r = run("""S.org.c=0;S.stones=16;const F=duesForecast(96,false);const ex=F.rows.find(x=>x.expel)?.y;let real=0;
      for(let i=1;i<=96&&S.org;i++){S.m++;if(S.m%12===0){orgYear();if(!S.org)real=S.m/12}}
      return {ex,real,k:F.k,html:duesFcHtml(F,true).includes(ex+' 年底就會被逐出')}""")
    check(r['ex'] and r['ex'] == r['real'] and r['k'] == 3 and r['html'], f'預估被逐出的年份與實際一致 {r}')
    # 內門弟子：連續兩年不足降級，之後照外門年貢算
    r = run("""S.org.r=1;S.org.c=0;S.stones=0;const F=duesForecast(60,false);const d=F.rows.find(x=>x.demote);let real=0;
      for(let i=1;i<=60&&S.org;i++){S.m++;if(S.m%12===0){const r0=S.org.r;orgYear();if(S.org&&S.org.r<r0&&!real)real=S.m/12}}
      return {d:d&&[d.y,d.demote,d.newQ],real,next:F.rows[F.rows.indexOf(d)+1]?.q,ex:F.rows.find(x=>x.expel)?.y,html:duesFcHtml(F,true).includes('會被降為外門弟子')}""")
    check(r['d'] and r['d'][0] == r['real'] and r['d'][1] == '外門弟子' and r['next'] == 15 and r['html'], f'預估降級年份、降級後年貢與實際一致 {r}')
    ev("closeModal();0")
    # ===== V17.6.17：少捲動、少按幾下 =====
    navok = """()=>{const c=document.getElementById('card'),cb=c.getBoundingClientRect();const out=[];for(const pos of [0,.5,1]){c.scrollTop=Math.floor((c.scrollHeight-c.clientHeight)*pos);
      const nav=[...c.querySelectorAll('button')].filter(b=>/^(關閉|返回)$/.test(b.textContent.trim()));out.push(nav.length>0&&nav.every(b=>{const r=b.getBoundingClientRect();return r.bottom<=cb.bottom+1&&r.top>=cb.top-1}))}c.scrollTop=0;return out}"""
    # 貢獻堂
    run("S.realm=3;S.org.r=1;S.org.c=520;S.org.sid='qingyun';exTab='';exAff=true;shopModal2();return 0")
    r = ev("""(()=>{const L=shopList(),c=$('card');const ids=[...c.querySelectorAll('[data-m=obuy]')].map(b=>+b.dataset.i);
      return {tabs:[...c.querySelectorAll('.ex-tabs button')].map(b=>b.textContent),n:ids.length,ok:ids.every(i=>exOk(L[i])),tab:exTab,cat:ids.every(i=>exCat(L[i])===exTab)}})()""")
    check(len(r['tabs']) >= 3 and r['n'] > 0 and r['ok'] and r['cat'], f'貢獻堂分頁、預設只看換得起 {r}')
    check(all(pg.evaluate(navok)), '貢獻堂捲到上中下，返回與關閉都在下方')
    q('#modal [data-m=exaff]').click(); pg.wait_for_timeout(150)
    r2 = ev("[...$('card').querySelectorAll('[data-m=obuy]')].length")
    check(r2 > r['n'], f'取消只看換得起後看得到全部 {r2}>{r["n"]}')
    q('#modal [data-m=extab][data-id=gf]').click(); pg.wait_for_timeout(150)
    r = ev("(()=>{const li=$('card').querySelector('ul.items li');return {short:!li.textContent.includes('進化：'),det:!!li.querySelector('[data-m=exdet]')}})()")
    q('#modal [data-m=exdet]').first.click(); pg.wait_for_timeout(150)
    r['open'] = ev("$('card').querySelector('ul.items li').textContent.includes('進化：')")
    check(r['short'] and r['det'] and r['open'], f'功法一行、點詳情展開 {r}')
    q('#modal [data-m=exaff]').click(); q('#modal [data-m=extab][data-id=pill]').click(); pg.wait_for_timeout(150)
    r = ev("(()=>{const b=$('card').querySelector('[data-m=obuy]:not([disabled])');const i=+b.dataset.i,x=shopList()[i],c0=S.org.c,n0=S.bag[x.k]||0;b.click();return {paid:c0-S.org.c,cost:x.c,got:(S.bag[x.k]||0)-n0,still:$('card').querySelector('h3').textContent}})()")
    check(r['paid'] == r['cost'] and r['got'] == 1 and r['still'] == '貢獻堂', f'分頁裡兌換照常扣貢獻、拿到東西 {r}')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 靈寵：每隻三顆、全部餵養
    r = run("""const live=Object.keys(MOUNT).find(k=>MOUNT[k].live);S.alch=S.alch||{};S.alch.dregs=2;for(const k of ['herb','honey','core1','core2','core3'])delete S.bag[k];S.bag.herb=1;
      S.pets=[{u:'p1',sp:'fox',lv:3,exp:0,st:0,loy:60,fed:S.m-30,age:24},{u:'p2',sp:'snake',lv:2,exp:0,st:0,loy:50,fed:S.m-30,age:24},{u:'p3',sp:'snake',lv:1,exp:0,st:0,loy:40,fed:S.m-30,age:24}];
      S.mounts=[{u:'m1',k:live,loy:50,fed:S.m-30}];petOpen.clear();dfTab='pet';dfModal();
      const c=$('card'),rows=[...c.querySelectorAll('ul.items>li')];return {seg:rows.map(li=>li.querySelectorAll('.seg button').length),all:c.querySelector('[data-m=pfeedall]')?.innerText||''}""")
    check(all(n <= 3 for n in r['seg']) and '藥渣×2' in r['all'] and '凝露草×1' in r['all'] and '還有 1 隻沒得吃' in r['all'], f'靈寵每隻最多三顆、全部餵養寫明用掉什麼 {r}')
    check(all(pg.evaluate(navok)), '靈寵頁捲到上中下，關閉都在下方')
    q('#modal [data-m=pmore][data-id=p2]').click(); pg.wait_for_timeout(150)
    check(ev("!!$('card').querySelector('[data-m=pfree][data-id=p2]')&&!$('card').querySelector('[data-m=pfree][data-id=p1]')"), '按更多只展開那一隻，放生等收在裡面')
    q('#modal [data-m=pfeedall]').click(); pg.wait_for_timeout(150)
    r = ev("({fed:S.pets.map(p=>p.fed===S.m),dregs:S.alch.dregs,herb:S.bag.herb||0,loy:S.pets.map(p=>p.loy),mfed:S.mounts[0].fed===S.m})")
    check(r['fed'] == [True, True, True] and r['dregs'] == 0 and r['herb'] == 0 and r['loy'] == [65, 55, 45] and not r['mfed'], f'全部餵養：三隻都餵到、飼料照計畫扣 {r}')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 仙途指引：全部領取、其他收起
    r = run("""S.realm=3;S.stage=0;const cl=xtClaimed();for(const k in cl)delete cl[k];questModal('guide');const c=$('card');
      const can=XIANTU_STEPS.filter(st=>xtUnlocked(st)&&st.ok()).length;return {can,btn:c.querySelector('[data-m=xtall]')?.innerText||'',items:c.querySelectorAll('.mq-list>.mq-item').length,folds:c.querySelectorAll('.mq-fold').length,st0:S.stones}""")
    check(r['can'] >= 1 and f"全部領取（{r['can']}）" in r['btn'] and r['folds'] >= 1, f'仙途：可領獎置頂、全部領取、其他收成一行 {r}')
    q('#modal [data-m=xtall]').click(); pg.wait_for_timeout(150)
    r2 = ev("({left:XIANTU_STEPS.filter(st=>!xtClaimed()[st.id]&&xtUnlocked(st)&&st.ok()).length,got:Object.keys(xtClaimed()).length,btn:!!$('card').querySelector('[data-m=xtall]'),st:S.stones})")
    check(r2['left'] == 0 and r2['got'] == r['can'] and not r2['btn'] and r2['st'] > r['st0'], f'全部領取一次領完 {r2}')
    q('#modal .mq-fold').first.click(); pg.wait_for_timeout(150)
    check(ev("$('card').querySelector('.mq-fold').innerText.includes('收起')"), '點收起的那行會展開')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 功法：已學功法一行、詳情
    run("const ks=Object.keys(GF).filter(k=>GF[k].gr>=1&&GF[k].gr<=4).slice(0,6);S.gfs=[...new Set([...(S.gfs||[]),...ks])];gfOpen='';gfModal();return 0")
    r = ev("(()=>{const h=[...$('card').querySelectorAll('h4')].find(x=>x.textContent==='已學功法');const li=h.nextElementSibling.querySelector('li');return {short:!li.textContent.includes('上限：'),det:!!li.querySelector('[data-m=gfdet]')}})()")
    q('#modal [data-m=gfdet]').first.click(); pg.wait_for_timeout(150)
    r['open'] = ev("[...$('card').querySelectorAll('h4')].find(x=>x.textContent==='已學功法').nextElementSibling.querySelector('li').textContent.includes('上限：')")
    check(r['short'] and r['det'] and r['open'], f'已學功法一行、點詳情展開 {r}')
    check(all(pg.evaluate(navok)), '功法頁捲到上中下，關閉都在下方')
    ev("closeModal();0")
    # ===== V17.6.18：收合長畫面、賣物固定排序 =====
    # 靈物錄：依五類收合，只展開已收服的；化神前參悟法則收起
    run("S.realm=3;S.lw=[{id:LW[20].id,n:LW[20].n,r:LW[20].r,c:LW[20].c,p:3,need:12}];for(const k in FOLD)delete FOLD[k];dfTab='lw';dfModal();return 0")
    r = ev("(()=>{const D=[...$('card').querySelectorAll('details.fold[data-fold^=lw-]')];const law=$('card').querySelector('details[data-fold=law]');return {n:D.length,open:D.filter(d=>d.open).map(d=>d.dataset.fold),want:'lw-'+LW[20].c,law:law&&!law.open,lawTxt:law?.querySelector('summary').textContent||''}})()")
    check(r['n'] == 5 and r['open'] == [r['want']] and r['law'] and '才能參悟' in r['lawTxt'], f'靈物錄五類收合、只展開已收服的、化神前法則收起 {r}')
    check(all(pg.evaluate(navok)), '靈物錄捲到上中下，關閉都在下方')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 坊市買物：分類寫幾種、點開購買
    run("shopTab='buy';shopModal();return 0")
    r = ev("[...$('card').querySelectorAll('.shop-buy summary')].map(s=>s.textContent)")
    check(len(r) == 4 and all('種・點開購買' in x for x in r), f'買物分類標題寫幾種、點開購買 {r}')
    # 代煉：材料夠的／不夠的，記住收合狀態
    ev("(()=>{for(const k of ['herb','ginseng','lingzhi','lotus'])S.bag[k]=6;shopTab='dai';shopModal();return 0})()"); pg.wait_for_timeout(150)
    r = ev("(()=>{const ok=$('card').querySelector('[data-fold=dai-ok]'),no=$('card').querySelector('[data-fold=dai-no]');return {okOpen:ok.open,noOpen:no.open,okAll:[...ok.querySelectorAll('[data-m=dai]')].every(b=>!b.disabled),noAll:[...no.querySelectorAll('[data-m=dai]')].every(b=>b.disabled),nOk:ok.querySelectorAll('li').length}})()")
    check(r['okOpen'] and not r['noOpen'] and r['okAll'] and r['noAll'] and r['nOk'] > 0, f'代煉分材料夠／不夠，預設只開夠的 {r}')
    pg.locator('#modal [data-fold=dai-no] > summary').click(); pg.wait_for_timeout(100)
    q('#modal [data-fold=dai-ok] [data-m=dqty][data-i="1"]:not([disabled])').first.click(); pg.wait_for_timeout(150)
    check(ev("$('card').querySelector('[data-fold=dai-no]').open"), '點開的分類在調整份數後仍保持展開')
    # 賣物：固定排序、賣完的列留著
    ev("(()=>{S.bag.herb=1;S.bag.honey=2;shopTab='sell';sellKeep=null;shopModal();return 0})()"); pg.wait_for_timeout(150)
    order0 = ev("[...$('card').querySelectorAll('ul.items')[0].querySelectorAll('li b')].map(b=>b.textContent)")
    q('#modal [data-m=sell][data-id=herb]').click(); pg.wait_for_timeout(150)
    r = ev("(()=>{const L=[...$('card').querySelectorAll('ul.items')[0].querySelectorAll('li')];return {order:L.map(li=>li.querySelector('b').textContent),sold:L.filter(li=>li.classList.contains('sold')).map(li=>li.querySelector('b').textContent)}})()")
    check(r['order'] == order0 and r['sold'] == ['一階' + ev("ITEMS.herb.n")], f'賣完的列留著顯示已賣完，順序不變 {r["sold"]}')
    q('#modal [data-m=stab][data-id=buy]').click(); q('#modal [data-m=stab][data-id=sell]').click(); pg.wait_for_timeout(150)
    check(ev("![...$('card').querySelectorAll('li.sold')].length"), '換分頁再回來，賣完的列才消失')
    # 黑市：兩段收合，收購同樣固定排序
    ev("(()=>{S.bag.honey=1;shopTab='black';bkKeep=null;shopModal();return 0})()"); pg.wait_for_timeout(150)
    r = ev("({buy:$('card').querySelector('[data-fold=bk-buy]').open,sell:$('card').querySelector('[data-fold=bk-sell]').open,warn:$('card').querySelector('p.warn')?.compareDocumentPosition($('card').querySelector('[data-fold=bk-buy]'))===4})")
    check(r['buy'] and not r['sell'] and r['warn'], f'黑市貨、收購兩段收合，紅字警告在最上面 {r}')
    pg.locator('#modal [data-fold=bk-sell] > summary').click(); pg.wait_for_timeout(100)
    pg.evaluate("()=>{Math.random=()=>0.99}")
    q('#modal [data-m=bks][data-id=honey]').click(); pg.wait_for_timeout(150)
    check(ev("[...$('card').querySelectorAll('[data-fold=bk-sell] li.sold b')].some(b=>b.textContent.endsWith(ITEMS.honey.n))"), '黑市收購賣完的列也留著')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 洞府閉關：說明收合，閉關按鈕在第一屏
    run("caveModal();return 0")
    r = ev("(()=>{const d=$('card').querySelector('[data-fold=cave-help]');const b=$('card').querySelector('[data-m=ocave]').getBoundingClientRect();return {closed:!d.open,has:d.textContent.includes('閉關時會發生的事'),btn:b.bottom<=innerHeight}})()")
    check(r['closed'] and r['has'] and r['btn'], f'洞府閉關說明收成一行 {r}')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 行囊稱號：收成一行
    run("bagModal();return 0")
    r = ev("(()=>{const d=$('card').querySelector('[data-fold=titles]');return {closed:!d.open,sum:d.querySelector('summary').textContent}})()")
    check(r['closed'] and '已得' in r['sum'] and '未得' in r['sum'], f'行囊稱號收成一行 {r}')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # 任務清單：每則一行標題＋一行獎勵
    run("boardModal();return 0")
    r = ev("[...$('card').querySelectorAll('.task-one')].map(b=>Math.round(b.getBoundingClientRect().height))")
    check(len(r) > 0 and max(r) <= 72, f'任務清單每則固定兩行高 {r}')
    ev("closeModal();0")
    # V17.6.19 衝關連敗保底
    def bt(setup, rnd):
        ev("(()=>{closeModal();"+setup+";S.stage=R().st.length-1;S.xw=need();S.demon=0;S.half=1;S.qx=0;S.base=0;S.dh=0;S.ins=0;let i=0;const q=%s;Math.random=()=>q[Math.min(i++,q.length-1)];window.__n0=need();breakThrough();return 0})()" % rnd)
        pg.wait_for_timeout(150)
        return ev("({xj:S.xj,xw:S.xw,n:window.__n0,inj:S.inj,rf:S.rf,realm:S.realm,txt:$('card').innerText})")
    r = bt("S.realm=3;S.rf=2;S.xj=34;S.inj=30", "[.99]")
    check(r['realm'] == 3 and r['xj'] == 30 and r['xw'] == int(r['n']*.9) and r['inj'] == 36 and '第 3 敗起修為只損一成' in r['txt'] and '修為只散失一成' in r['txt'], f"金丹心魔關第3敗：心境保底30、修為只損一成、傷勢封頂36 {dict((k,r[k]) for k in ('xj','xw','n','inj'))}")
    r = bt("S.realm=3;S.rf=0;S.xj=35;S.inj=0", "[.99]")
    check(r['xj'] == 30 and r['xw'] == int(r['n']*.85) and '連敗保底：心境不低於 30。' in r['txt'] and '第 3 敗起' not in r['txt'], f"金丹心魔關第1敗：修為照舊損15%、保底提示只寫心境 {r['xj']},{r['xw']}")
    r = bt("S.realm=3;S.rf=0;S.xj=25;S.inj=0", "[.99]")
    check(r['xj'] == 25 and '心境已在保底' in r['txt'], f"心境已低於30不再扣 {r['xj']}")
    r = bt("S.realm=3;S.rf=2;S.xj=60;S.inj=0", "[0,.99]")
    check(r['xj'] == 52 and r['xw'] == int(r['n']*.9) and '修為只損一成（連敗保底' in r['txt'] and '第 3 敗起' in r['txt'], f"擲骰失敗第3敗：只損一成 {r['xj']},{r['xw']}")
    r = bt("S.realm=3;S.rf=0;S.xj=33;S.inj=0", "[0,.99]")
    check(r['xj'] == 30 and r['xw'] == int(r['n']*.7), f"擲骰失敗第1敗：回到七成、心境保底 {r['xj']},{r['xw']}")
    r = bt("S.realm=2;S.rf=2;S.xj=20;S.inj=0", "[.99]")
    check(r['xj'] == 12 and r['xw'] == int(r['n']*.7) and '連敗保底' not in r['txt'], f"築基失敗不適用保底 {r['xj']},{r['xw']}")
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # V17.6.20 同行參戰、拍賣
    def qin(rnd, quick=False):
        ev("(()=>{closeModal();S.realm=2;S.stage=1;S.flags.qin=1;S.hp=100;let sd=5;Math.random=()=>((sd=Math.imul(1664525,sd)+1013904223>>>0)/4294967296);const e=SEV.find(e=>e.foe==='赤鱗妖蟒');showEvent(AREAS.find(a=>a.id==='sect')||{id:'sect',n:'宗門'},e);return 0})()")
        pg.wait_for_timeout(150)
        return ev("(()=>{return {fe:!!curFe[0],ally:curFe[0]?.ally?.n}})()")
    r = qin(0)
    check(r['fe'] and r['ally'] == '秦霜', f'秦霜一戰的選項帶同伴 {r}')
    ev("(()=>{choose(0);return 0})()"); pg.wait_for_timeout(150)
    r = ev("({ally:BT?.ally?.n,line:$('card').innerText.includes('同行：秦霜・每回合約三成機會出手')})")
    check(r['ally'] == '秦霜' and r['line'], f'戰鬥畫面顯示同行 {r}')
    ev("(()=>{Math.random=()=>0.2;BT.intent={k:'atk',d:''};battleAct('atk');return 0})()"); pg.wait_for_timeout(150)
    r = ev("({hits:BT?.ally?.hits,log:BT?.log.slice(-2).join('|'),gold:!!$('card').querySelector('.blog p.gold')})")
    check(r['hits'] == 1 and '秦霜一劍刺向赤鱗妖蟒' in r['log'] and r['gold'], f'秦霜出手、戰報金色 {r}')
    ev("(()=>{Math.random=()=>0.5;BT.ehp=1;BT.intent={k:'atk',d:''};battleAct('atk');return 0})()"); pg.wait_for_timeout(200)
    txt = ev("$('card').innerText")
    check('她一劍斬下蟒首' in txt, '同伴有出手：打贏文字寫她斬下蟒首')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    qin(0); ev("(()=>{choose(0);Math.random=()=>0.01;battleAct('quick');return 0})()"); pg.wait_for_timeout(200)
    txt = ev("$('card').innerText")
    check('趁隙斬下蟒首' in txt and '她一劍斬下蟒首' not in txt, '速戰速決同伴沒出手：文字改成你斬下蟒首')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    r = ev("(()=>{let sd=5;Math.random=()=>((sd=Math.imul(1664525,sd)+1013904223>>>0)/4294967296);let dup=0;for(let y=0;y<300;y++){S.auc=null;const ids=aucLots().filter(l=>l.k==='i').map(l=>l.id);if(new Set(ids).size<ids.length)dup++}return dup})()")
    check(r == 0, f'同一年一般拍品不重複（300 年重複 {r} 次）')
    run("S.stones=99999;shopTab='auc';shopModal();return 0")
    r = ev("[...$('card').querySelectorAll('[data-m=bid] .bid-p')].slice(0,3).map(x=>x.textContent)")
    check(r == ['幾乎拍不到','約三成','約八成'], f'出價鈕標出拍下機率 {r}')
    ev("closeModal();0"); pg.wait_for_timeout(450)
    # V17.6.21 衝煉虛按鈕照實際順序寫
    def btlabel(realm):
        ev(f"(()=>{{closeModal();S.realm={realm};S.stage=REALMS[{realm}].st.length-1;S.xw=1e15;S.law=Object.assign(S.law||{{}},{{fire:1}});preBreak();return 0}})()"); pg.wait_for_timeout(150)
        out = ev("$('card').querySelector('[data-m=btgo]')?.textContent")
        ev("closeModal();0"); pg.wait_for_timeout(450)
        return out
    r = [btlabel(5), btlabel(4), btlabel(3)]
    check(r == ['闖心魔關・迎天劫', '迎戰天劫・衝關', '開始衝關'], f'衝關按鈕：化神寫心魔關＋天劫，元嬰、金丹不變 {r}')
    # ===== V17.6.22 江湖委託板、下一步、閉關合併、靈寵丙案、絕境標題 =====
    ev("(()=>{closeModal();S.dead=0;S.realm=1;S.stage=0;S.xw=0;S.inj=0;S.m=12*50;S.stones=100;S.fame=0;S.karma=0;delete S.wt;render();return 0})()"); pg.wait_for_timeout(450)
    r = ev("[...document.querySelectorAll('.acts .grid button')].filter(b=>b.offsetParent).slice(0,3).map(b=>b.firstChild.textContent.trim())")
    check(r == ['閉關', '委託板', '未接委託'], f'主畫面第一行：閉關／委託板／下一步（未接委託）{r}')
    r = ev("({cap:S.wt.cards.reduce((s,c)=>s+c.amt,0),n:S.wt.cards.length,hw:S.wt.cards.filter(c=>c.k[0]==='h').map(c=>c.k),hi:S.wt.cards.filter(c=>c.slot===4).length})")
    check(r['n'] == 3 and r['cap'] <= 132 and r['hw'] == ['h1'] and r['hi'] == 1, f'煉氣：教學三格保留（只先出採藥），總額不超 132、高價一張 {r}')
    r = ev("(()=>{const a=S.wt.cards.map(c=>c.k).join();S.m++;wtS();S.m--;S.wt.m=null;wtS();return a===S.wt.cards.map(c=>c.k).join()})()")
    check(r, '同一個月重抽結果固定（不靠遊戲亂數）')
    ev("OH.wtacc('h1');0"); pg.wait_for_timeout(450)
    r = ev("[$('bNext').firstChild.textContent,$('nextSub').textContent]")
    check(r == ['百草谷採藥', '下一步・0/3'], f'下一步大字寫要做的事、小字寫進度 {r}')
    ev("closeModal();areaModal();0"); pg.wait_for_timeout(450)
    check(ev("!!$('card').querySelector('[data-m=wtgo][data-id=h1]')"), '外出歷練視窗出現委託入口')
    ev("OH.wtgo('h1');0"); pg.wait_for_timeout(450)
    ev("(()=>{choose(0);return 0})()"); pg.wait_for_timeout(300)
    r = ev("({st:wtAccOf('h1')?.st,btn:$('card').innerText.includes('回委託板'),next:(render(),$('bNext').firstChild.textContent)})")
    check(r['st'] == 2 and r['btn'] and r['next'] == '回板交付', f'谷口採集完成、結果有回委託板、下一步改回板交付 {r}')
    r = ev("(()=>{const s0=S.stones;OH.wtpay('h1');const s1=S.stones;OH.wtpay('h1');return [s1-s0,S.stones-s1,!!S.wt.done.h1]})()")
    check(r == [20, 0, True], f'交付拿 20 靈石、連點只領一次 {r}')
    r = ev("(()=>{S.m++;wtS();return S.wt.cards.map(c=>c.k)})()")
    check('h1' not in r and 'h2' in r, f'做完的不再出現、下個月輪到坊市看價 {r}')
    ev("closeModal();OH.wtacc('h2');closeModal();shopTab='buy';shopModal();0"); pg.wait_for_timeout(450)
    ev("(()=>{const d=$('card').querySelector('details[data-shop=herbs]');d.open=true;return 0})()"); pg.wait_for_timeout(200)
    check(ev("wtAccOf('h2')?.st") == 2, '坊市看價：點開藥材行就算看過')
    ev("closeModal();OH.wtpay('h2');S.m++;wtS();OH.wtacc('h3');0"); pg.wait_for_timeout(450)
    ev("closeModal();secxOpen();0"); pg.wait_for_timeout(450)
    r = ev("[...$('card').querySelectorAll('[data-m=secq]')].map(b=>b.querySelector('b').textContent)")
    check(r == ['一月', '一年', '十年'], f'閉關面板有一月／一年／十年 {r}')
    ev("(()=>{$('card').querySelector('[data-m=secq][data-id=c1]').click();return 0})()"); pg.wait_for_timeout(600)
    ev("closeModal();0"); pg.wait_for_timeout(450)
    check(ev("wtAccOf('h3')?.st") == 2, '閉關一月：真的閉滿一個月才完成')
    r = ev("(()=>{const a=wtAccOf('h3');const m0=a.m0;S.m=m0+2;wtS();return !wtAccOf('h3')})()")
    check(r, '接單當月與下個月都沒交，第三個月失效')
    # 骨架戰鬥：迎戰輸了＝委託失效、不扣修為；繞路拿八成
    r = ev("""(()=>{closeModal();S.realm=2;S.stage=0;S.m+=1;delete S.wt;wtS();const k='2-1';S.wt.cards=[{k,slot:2,amt:70}];OH.wtacc(k);const a=wtAccOf(k),d=wtDef(k);
      curArea={id:'wt',n:'x'};const e=wtEvent(a,d);const xw0=S.xw;forcedFight=false;const t=e.ch[1].r();const gone=!wtAccOf(k);
      S.wt.cards=[{k,slot:2,amt:70}];OH.wtacc(k);const a2=wtAccOf(k);e.ch.length&&wtEvent(a2,d).ch[0].r();return {gone,xw:S.xw===xw0,amt:a2.amt,st:a2.st}})()""")
    check(r['gone'] and r['xw'] and r['amt'] == 56 and r['st'] == 2, f'護送：戰敗委託失效不扣修為，繞路拿八成 {r}')
    r = ev("""(()=>{closeModal();delete S.wt;S.realm=3;wtS();const k='3-3';S.wt.cards=[{k,slot:1,amt:194}];OH.wtacc(k+':m');const a=wtAccOf(k);return [a.amt,a.mat]})()""")
    check(r == [155, 'core1'], f'修復百藝選材料：155 靈石＋一階妖丹 {r}')
    # 靈寵乙案：同類型只能帶一隻、不同類型全額
    r = ev("""(()=>{closeModal();S.realm=3;const mk=(sp,u,act=true)=>({u,sp,st:2,fm:0,lv:35,exp:0,loy:80,age:0,fed:S.m,act});
      S.pets=[mk('wolf','a'),mk('turtle','b'),mk('fox','c')];const three=[petB(),petArm(),+petQy().toFixed(4),actPet().u];
      const ex=[Math.round(petFightRaw(S.pets[0])),Math.round(petArmRaw(S.pets[1])),+(petPow(S.pets[2])/200).toFixed(4),'a'];
      S.pets=[mk('wolf','a'),mk('snake','b',false)];OH.pact('b');const sw=S.pets.map(p=>p.act);
      S.pets=[mk('wolf','a'),mk('snake','b')];const old=[actPets().map(p=>p.u),petB()===Math.round(petFightRaw(S.pets[0]))];closeModal();S.pets=[];return {three,ex,sw,old}})()""")
    check(r['three'] == r['ex'] and r['sw'] == [False, True] and r['old'] == [['a'], True], f'靈寵乙案：三型全額、同型換人、舊檔同型兩隻只算一隻 {r}')
    check(ev("DN[5]") == '絕境', '絕境任務標題不再是 undefined')
    # V17.6.24：下一步先開說明視窗、挑來得及辦的、三個提示修正
    r = ev("""(()=>{closeModal();S.realm=1;S.m=12*180;S.day=0;delete S.wt;wtS();render();const nb=[$('bNext').firstChild.textContent,$('nextSub').textContent];$('bNext').getAnimations().forEach(a=>a.finish());const gold0=[$('bNext').className,$('bNext').matches(':hover')?'hover':getComputedStyle($('bNext')).borderColor];
      wtNextGo();const t0=$('card').innerText;const go0=!!$('card').querySelector('[data-m=wtnxgo]');closeModal();
      OH.wtacc('h1');closeModal();render();const gold1=$('bNext').classList.contains('nextb');const s1=$('nextSub').textContent;wtNextGo();const t1=$('card').innerText;const steps=$('card').querySelectorAll('.nx-steps li').length,now=$('card').querySelector('.nx-steps li.now')?.innerText||'';
      OH.wtnxgo('h1');const opened=$('card').innerText.includes('江湖委託')&&!!$('card').querySelector('[data-m=wtgo][data-id=h1]');closeModal();
      wtAccOf('h1').st=2;render();wtNextGo();const t2=$('card').innerText;closeModal();delete S.wt;return {nb,gold0,gold1,t0,go0,s1,t1:t1.slice(0,60),steps,now,opened,t2:t2.includes('去委託板交付')&&t2.includes('可領 20 靈石')}})()""")
    check(r['nb'] == ['未接委託', '還未接取江湖委託'] and '幫幫江湖中人！每月委託板都有新的委託' in r['t0'] and r['go0'], f'未接委託：按鈕寫未接委託，視窗只寫幫幫江湖中人 {r}')
    check('nextb' not in r['gold0'][0] and r['gold0'][1]!='rgb(216, 178, 106)' and r['gold1'], f'未接委託不亮金框，接了委託才亮 {r}')
    check(r['s1'] == '下一步・0/3' and r['steps'] == 3 and '百草谷' in r['now'] and r['opened'] and r['t2'], f'已接：視窗列三步、現在這步寫去哪，按去做這一步才跳到入口；辦完後寫去交付與可領 {r}')
    r = ev("""(()=>{closeModal();S.realm=3;S.m=12*181;delete S.wt;wtS();S.wt.cards=[];S.wt.acc=[{k:'3-0',m0:S.m,amt:137,st:0},{k:'3-2',m0:S.m,amt:152,st:0}]; // 舊版同時接了兩件
      const a=wtAccOf('3-0');S.m=a.m0+1;S.day=19;S.tpNext=0;S.mounts=[];render();const pick=wtPick().k,big=$('bNext').firstChild.textContent;
      S.m=a.m0;S.day=0;const due1=wtDueTxt(a);S.m=a.m0+1;S.day=19;OH.wtgo('3-0');const lateTxt=$('card').innerText;closeModal();
      delete S.wt;S.realm=6;wtS();S.wt.cards=[{k:'h12',slot:0,amt:2250,v:'a'}];OH.wtacc('h12');closeModal();const h=wtAccOf('h12');S.m=h.m0+1;S.day=29;wtModal();const fin=$('card').innerText.includes('來不及');closeModal();delete S.wt;
      return {pick,big,due1,late:lateTxt.includes('本月底前要交')&&!lateTxt.includes('下個月底前要交'),fin}})()""")
    check(r['pick'] == '3-2' and r['due1'] == '下個月底前要交' and r['late'] and not r['fin'], f'三個提示：下一步挑來得及辦的、來不及視窗照實寫本月底、九幽終局那張不誤判來不及 {r}')
    # 夢夢 16:27：選了傳送但付不起，要照騎乘／步行天數判斷
    r = ev("""(()=>{closeModal();S.realm=3;const run=(stones,day,mount,own)=>{S.m=12*170;delete S.wt;wtS();S.wt.cards=[{k:'3-0',slot:2,amt:137}];OH.wtacc('3-0');closeModal();const a=wtAccOf('3-0');
        S.m=a.m0+1;S.day=day;S.mounts=[];S.mount=null;if(mount){addMount('horse',{loy:90,fed:S.m},true);S.mount=S.mounts[0].u}S.zhen??={};S.zhen.arr??={};if(own)S.zhen.arr.chuansong=1;else delete S.zhen.arr.chuansong;
        S.tpNext=1;S.stones=stones;const snap=JSON.stringify([S.m,S.day,S.tpNext,S.stones,S.mounts,S.rides||0,S.wt]);OH.wtgo('3-0');const txt=$('card').innerText;
        const blocked=txt.includes('來不及在期限內辦完'),same=snap===JSON.stringify([S.m,S.day,S.tpNext,S.stones,S.mounts,S.rides||0,S.wt]);closeModal();const went=!blocked&&wtAccOf('3-0')?.st===0&&curEv;
        const out={blocked,same,why:txt.includes('靈石不夠')||txt.includes('身上只有')};S.mounts=[];S.mount=null;S.tpNext=0;delete S.zhen.arr.chuansong;return out};
      const c=TP_COST();return {c,poorMount:run(c-1,19,1,0),poorWalk:run(c-1,19,0,0),rich:run(c,28,0,0),own:run(0,28,0,1)}})()""")
    check(r['poorMount']['blocked'] and r['poorMount']['same'] and r['poorMount']['why'] and r['poorWalk']['blocked'] and r['poorWalk']['same'],
          f'選了傳送但靈石差 1：照騎乘／步行天數擋下，日期、勾選、靈石、坐騎、清單都不變，並寫明原因 {r}')
    check(not r['rich']['blocked'] and not r['own']['blocked'], f'付得起傳送、或自有傳送陣：最後一天前仍可出發 {r}')
    # V17.6.23 甲案：出發前算「今天＋來回＋辦事」超過交期就擋下
    r = ev("""(()=>{closeModal();S.realm=6;S.dead=0;S.inj=0;S.m=12*160;delete S.wt;wtS();S.wt.cards=[{k:'h13',slot:4,amt:4500}];OH.wtacc('h13');closeModal();
      const a=wtAccOf('h13');S.m=a.m0+1;S.day=19;S.mounts=[];S.tpNext=0;const s0=S.stones,m0=S.m;
      OH.wtgo('h13');const went=S.m===m0&&S.day===29;const e=curEv;forcedFight=true;const j=curEv.ch.findIndex(c=>/守住/.test(typeof c.t==='function'?c.t():c.t));choose(j,true);closeModal();render();
      const ok=wtAccOf('h13')?.st;OH.wtpay('h13');const g1=S.stones-s0;OH.wtpay('h13');closeModal();return {went,ok,g1,g2:S.stones-s0}})()""")
    check(r['went'] and r['ok'] == 2 and r['g1'] in (3600, 4500) and r['g2'] == r['g1'], f'守界 10 天：最後可交日剛好辦完可以出發、可交付、只領一次 {r}')
    r = ev("""(()=>{closeModal();S.realm=6;S.m=12*161;delete S.wt;wtS();S.wt.cards=[{k:'h13',slot:4,amt:4500}];OH.wtacc('h13');closeModal();
      const a=wtAccOf('h13');S.m=a.m0+1;S.day=20;S.mounts=[];addMount('horse',{loy:90,fed:S.m},true);S.mount=S.mounts[0].u;S.tpNext=1;
      const snap=JSON.stringify([S.m,S.day,S.mounts,S.tpNext,S.wt,S.stones,S.rides||0]);OH.wtgo('h13');const txt=$('card').innerText;
      const same=snap===JSON.stringify([S.m,S.day,S.mounts,S.tpNext,S.wt,S.stones,S.rides||0]);closeModal();tourModal();const dis=!!$('card').querySelector('button[disabled]')&&$('card').innerText.includes('來不及');
      closeModal();S.mounts=[];S.mount=null;S.tpNext=0;return {blocked:txt.includes('來不及在期限內辦完'),same,dis}})()""")
    check(r['blocked'] and r['same'] and r['dis'], f'守界晚一天：被擋下並提示，不扣日數、坐騎、傳送，不動委託清單；入口也標來不及 {r}')
    r = ev("""(()=>{closeModal();S.realm=3;S.m=12*162;delete S.wt;wtS();S.wt.cards=[{k:'3-0',slot:2,amt:137}];OH.wtacc('3-0');closeModal();
      const a=wtAccOf('3-0');S.m=a.m0+1;S.day=19;S.mounts=[];S.tpNext=0;const snap=JSON.stringify([S.m,S.day,S.wt]);OH.wtgo('3-0');
      const out={blocked:$('card').innerText.includes('來不及'),same:snap===JSON.stringify([S.m,S.day,S.wt]),need:wtDaysEst(wtDef('3-0')),left:wtDaysLeft(a)};closeModal();return out})()""")
    check(r['blocked'] and r['same'] and r['need'] > r['left'], f'2 月 20 日出發的拓碑單（外出歷練一個月）：先擋下，不再白跑 {r}')
    # V17.6.23：九幽之主（界心還在）打贏或逃跑後，不在同一趟接著出同一場決戰
    for mode in ['win', 'flee']:
        r = ev(f"""(()=>{{closeModal();S.realm=6;S.flags=S.flags||{{}};delete S.flags.jyHeart2;S.tn=S.tn||{{}};S.tn.jy_boss={{s:1,m:S.m-5,f:'',x:0,h:['a']}};delete S.storyFollow;
          const e=EVENTS.find(x=>x.tnId==='jy_boss'&&x.tnSeg===2);const area=AREAS.find(a=>a.id==='jiuyou');curArea=area;showEvent(area,e);
          const j=curEv.ch.findIndex(c=>/決戰/.test(typeof c.t==='function'?c.t():c.t));
          {'forcedFight=true;choose(j,true);' if mode=='win' else "settleStorySegment(curEv);showResult('你抓住空隙抽身而退，對手沒有追上來。');if(S.storyFollow)continueStory('你抓住空隙抽身而退');"}
          const t=$('card').innerText;const out={{again:/轉過身來/.test(t),home:[...$('card').querySelectorAll('button')].some(b=>/回洞府/.test(b.textContent)),follow:!!S.storyFollow,seg:S.tn.jy_boss.s}};closeModal();delete S.tn.jy_boss;return out}})()""")
        check(not r['again'] and r['home'] and not r['follow'] and r['seg'] == 1, f'九幽之主決戰（{mode}）：不再立刻重來、可以回洞府、下次再戰 {r}')
    # 正常推進的故事仍會在同一趟接著出下一段
    r = ev("""(()=>{closeModal();const segs=EVENTS.filter(e=>e.tnId&&e.tnSeg===1&&EVENTS.some(n=>n.tnId===e.tnId&&n.tnSeg===2&&!(n.tnGap>1)));return segs.length})()""")
    check(r > 0, f'仍有可在同一趟接續的故事 {r}')
    # V17.6.22-test.7：年貢逐年一本帳（夢夢 00:12 重現）
    r = ev("""(()=>{closeModal();S.realm=2;S.flags.ban={};S.flags.dues1=undefined;
      const mk=(paid=0)=>{S.org={t:'sect',sid:'qingyun',r:1,guest:0,c:447,m0:12*120+3,joined:12*120+3,strike:0,best:0,paid};S.flags.dues1=undefined;S.stones=0;duesFirst()};
      /* 最後一個半價年（第三個收費年底），已繳清 18 → 買兩年 */
      mk();const e1=duesE1();S.m=e1+24-6;const half=quotaAt(e1+24),full=quotaAt(e1+36);S.org.paid=half;
      const quote=duesAmts(2);const c0=S.org.c;baoBuy(2,false);const spent=c0-S.org.c;const E=S.org.preE.slice();
      const ends=[];for(const e of [e1+24,e1+36,e1+48]){S.m=e;orgYear();ends.push([S.org.pre,S.org.strike,S.org.c])}S.m=e1+48+3;
      /* 反向：先買兩年再進繳費頁 */
      mk();S.m=e1+24-6;baoBuy(2,false);const left=duesLeft(),c1=S.org.c;payDues();const paid2=[S.org.c===c1,S.org.paid];S.m=e1+24;orgYear();const after2=[S.org.pre,S.org.c===c1];
      /* 先付 10 再買兩年：今年只收差額，累計已繳＝整年 */
      mk(10);S.m=e1+24-6;const q3=duesAmts(2);baoBuy(2,false);const pa0=S.org.paidAll||0;S.m=e1+24;orgYear();const acc=(S.org.paidAll||0)-pa0;
      /* 舊檔：預繳 2 年、今年已繳清，遷移到接下來兩年 */
      mk();S.m=e1+24-6;S.org.paid=half;S.org.pre=2;S.org.preQ=35;delete S.org.preE;delete S.org.preL;duesLedger();const mig=S.org.preE.slice();
      S.org=null;return {half,full,quote,spent,E,e1,ends,left,paid2,after2,q3,acc,mig}})()""")
    E1 = r['e1']
    check(r['quote'] == [r['full'], r['full']] and r['spent'] == 2*r['full'] and r['E'] == [E1+36, E1+48] and all(x[1] == 0 and x[2] == r['ends'][0][2] for x in r['ends']) and [x[0] for x in r['ends']] == [2, 1, 0],
          f'年貢：最後半價年已繳 → 買兩年報 35＋35，抵接下來兩個原價年底，三個年底都不再扣 {r}')
    check(r['left'] == 0 and r['paid2'] == [True, 0] and r['after2'] == [1, True], f'年貢：先買兩年再進繳費頁，今年已涵蓋不能再付、年底不重扣 {r}')
    # 夢夢 08:12：先純靈石預繳 10 年、再用貢獻預繳 10 年，過一個年底、存讀檔後取消 → 退 9 年靈石＋10 年貢獻
    r2 = ev("""(()=>{closeModal();S.realm=2;S.flags.ban={xuesha:1};S.flags.dues1=undefined;S.org={t:'sect',sid:'qingyun',r:1,guest:0,c:0,m0:12*130,joined:12*130,strike:0,best:0,paid:0};S.m=12*135+2;
      const q=quotaAt(12*136);S.stones=q*10*DUES_ST;baoBuy(10,true);S.org.c=q*10;baoBuy(10,false);S.m=12*136;orgYear();S=JSON.parse(JSON.stringify(S));S.m=12*136+3;
      const c0=S.org.c,s0=S.stones;baoRefund();const out={q,c:S.org.c-c0,st:S.stones-s0,pre:S.org.pre};S.org=null;S.flags.ban={};return out})()""")
    check(r2['c'] == r2['q']*10 and r2['st'] == r2['q']*9*ev('DUES_ST') and r2['pre'] == 0, f'年貢：先靈石後貢獻各預繳 10 年，過年底、存讀檔後取消，照原幣別退 9 年靈石＋10 年貢獻 {r2}')
    # 夢夢 09:05：舊檔（只有「預繳 N 年」、沒有逐年帳）第一次轉換剛好在年底結算當下，要抵正在結算的這一年
    r3 = ev("""(()=>{closeModal();S.realm=2;S.flags.ban={xuesha:1};S.flags.dues1=undefined;const out={};
      const mk=paid=>{S.org={t:'sect',sid:'qingyun',r:0,guest:0,c:0,m0:12*140,joined:12*140,strike:2,best:0,paid,pre:2,preQ:15,preSt:30};S.stones=0;S.m=12*150};
      for(const [k,paid,peek] of [['direct',0,0],['peek',0,1],['paid15',15,0],['paid10',10,0]]){mk(paid);if(peek){S.m=12*150-1;duesForecast(12,false);S.m=12*150}orgYear();
        out[k]=S.org?[S.org.pre,S.org.strike,S.org.preE.length?S.org.preE[0]-12*150:null]:'expelled'}
      S.org=null;S.flags.ban={};return out})()""")
    check(r3['direct'] == [1, 0, 12] and r3['peek'] == [1, 0, 12] and r3['paid15'] == [2, 0, 12] and r3['paid10'] == [1, 0, 12], f'年貢：舊檔預繳在年底結算當下第一次轉換，直接結算與先看預估結果相同、不會被逐出 {r3}')
    check(r['q3'] == [r['half'] - 10, r['full']] and r['acc'] == r['half'] and r['mig'] == [E1+36, E1+48], f'年貢：先付 10 只收差額、累計＝整年；舊檔預繳遷移到還沒繳的年份 {r}')
    # V17.6.22-test.6：下一步小字不凸出框外、交付時寫可領多少
    r = ev("""(()=>{closeModal();const out=[];for(const t of [1,2,3,4,5,6])for(const k of WT_SK.map((_,i)=>t+'-'+i).concat(WT_HW_ORDER[t]))for(const st of [0,2]){S.realm=t;delete S.wt;wtS();S.wt.cards=[{k,slot:4,amt:4500}];OH.wtacc(k);closeModal();const a=wtAccOf(k);if(!a)continue;a.st=st;render();
      const s=$('nextSub'),b=$('bNext');const big=b.firstChild.textContent;out.push([k,st,s.textContent,s.scrollWidth<=s.clientWidth+1,big.length<=6])}
      delete S.wt;render();return {bad:out.filter(x=>!x[3]||!x[4]),ready:out.find(x=>x[1]===2)[2],n:out.length}})()""")
    check(not r['bad'] and r['ready'] == '可領 4500 靈石' and r['n'] > 150, f'下一步：所有委託的大字 ≤6 字、小字不超出框，可交付時寫可領多少 {r}')
    # V17.6.22-test.5：月底最後一天採藥、年貢手動已繳與預繳同一套帳
    r = ev("""(()=>{closeModal();S.realm=1;S.m=12*95+4;S.day=29;delete S.wt;wtS();OH.wtacc('h1');const a=wtAccOf('h1');a.m0=S.m-1;const m0=S.m,s0=S.stones;
      OH.wtgo('h1');const same=S.m===m0&&S.day===29;choose(0);closeModal();const st=wtAccOf('h1')?.st;OH.wtpay('h1');OH.wtpay('h1');return {same,st,got:S.stones-s0,done:!!S.wt.done.h1}})()""")
    check(r == {'same': True, 'st': 2, 'got': 20, 'done': True}, f'月底最後一天、交付期限最後一天採藥：當天採完不跨月、原單可交、只發一次 {r}')
    r = ev("""(()=>{closeModal();S.realm=2;S.flags.ban={};S.flags.dues1=null;const mk=()=>{S.org={t:'sect',sid:'qingyun',r:1,guest:0,c:500,m0:12*90,joined:12*90,strike:0,best:0,paid:0,pre:0,preL:[],preSt:0};S.stones=0;S.m=12*110+3};
      const q=()=>quotaAt(12*111);const out={};
      mk();S.org.paid=q();baoBuy(2,false);S.m=12*111;orgYear();out.payFirst=[S.org.pre,S.org.paid,S.org.strike];
      mk();baoBuy(2,false);payDues();const c1=S.org.c;S.m=12*111;orgYear();out.preFirst=[S.org.pre,S.org.paid,S.org.c===c1];
      mk();S.org.paid=10;baoBuy(2,false);const c2=S.org.c;S.m=12*111;orgYear();out.partial=[S.org.pre,S.org.paid,S.org.c===c2];
      mk();S.org.paid=q();baoBuy(2,false);S=JSON.parse(JSON.stringify(S));S.m=12*111;orgYear();out.reload=[S.org.pre,S.org.paid];
      const F=(mk(),S.org.paid=q(),baoBuy(2,false),duesForecast(36,false));out.fc=F.rows.map(r=>r.src.join('+'));
      S.org=null;return out})()""")
    check(r['payFirst'] == [2, 0, 0] and r['preFirst'] == [1, 0, True] and r['partial'] == [1, 0, True] and r['reload'] == [2, 0] and r['fc'][:3] == ['已繳', '預繳', '預繳'],
          f'年貢：先繳後預繳／先預繳再繳（今年已涵蓋、不能再付）／只繳一部分／存檔重開都不雙扣；預估照同一套帳 {r}')
    # V17.6.22-test.4：夢夢 23:12／23:28 可重現案例
    r = ev("""(()=>{closeModal();S.realm=2;S.m+=1;delete S.wt;S.mounts=[];addMount('horse',{loy:90,fed:S.m},true);S.tpNext=0;const m=S.mounts[0];S.mount=m.u;const red=mRed();
      wtS();const k=S.wt.cards.find(c=>c.k[0]!=='h'&&!wtGuard(wtDef(c.k))&&wtDef(c.k).loc)?.k;if(k)OH.wtacc(k);
      const before=JSON.stringify([m.dur,S.rides||0,S.m,S.day||0,S.bag]);for(let i=0;i<5;i++){wtModal();closeModal();tourModal();closeModal();areaModal();closeModal();render()}
      const after=JSON.stringify([m.dur,S.rides||0,S.m,S.day||0,S.bag]);S.mounts=[];S.mount=null;return {k,same:before===after,red}})()""")
    check(r['same'] and r['red'] > 0 and r['k'], f'委託板與入口預覽開關五次，坐騎耐久、騎乘次數、日期、物品都不變 {r}')
    r = ev("""(()=>{S.realm=1;S.m=12*90+5;S.day=25;delete S.wt;wtS();OH.wtacc('h1');const d=wtDays(wtDef('h1'));const m0=S.m;
      S.m+=1;wtS();const skip=S.wt.cards.some(c=>c.k==='h2'||c.k==='h3');const kept=!!wtAccOf('h1');
      S.m=m0;S.day=0;const d0=wtDays(wtDef('h1'));closeModal();return {d,d0,skip,kept}})()""")
    check(r['d'] <= 4 and r['d0'] <= 5 and not r['skip'] and r['kept'], f'教學採藥不跨月；採藥沒交時跨月也不會先出看價、閉關 {r}')
    r = ev("""(()=>{S.realm=6;S.bag.zxsha=1;const x=S.xj;S.xj=3;S.jyTrip={L:4,pre:['sand'],lowXj:false};Math.random=()=>0.99;const t=jyErode();const a=[S.xj,S.bag.zxsha||0,t.includes('心境−3')];
      S.xj=14;S.bag.zxsha=1;S.jyTrip={L:4,pre:['sand'],lowXj:false};const t2=jyErode();const b=[S.xj,S.bag.zxsha||0,t2.includes('心境−12')];S.xj=x;S.bag.zxsha=0;return {a,b}})()""")
    check(r['a'] == [0, 1, True] and r['b'] == [2, 0, True], f'鎮心砂低心境：跌到 0 不白耗、扣款提示與實際一致；先減再以 0 為底 {r}')
    r = ev("""(()=>{S.flags.zxsha=0;S.bag.mojing=3;S.jyTrips=1;S.jyTrip={L:1,pre:[],lowXj:false};render();const mid=!!S.flags.zxsha;S.jyTrip=null;render();const back=!!S.flags.zxsha;S.bag.mojing=0;S.flags.zxsha=0;render();return {mid,back}})()""")
    check(not r['mid'] and r['back'], f'鎮心砂配方：還在九幽途中不解鎖，回來後才解鎖 {r}')
    # 年貢補驗：換宗不重開半價、存檔重開不變、混用貢獻與靈石取消照原幣別退
    r = ev("""(()=>{S.realm=2;S.flags.ban={};delete S.flags.dues1;S.m=12*100+3;S.org={t:'sect',sid:'qingyun',r:1,guest:0,c:0,m0:S.m,joined:S.m,strike:0,best:0,paid:0};
      const e1=duesE1();const h=quotaAt(e1);S.flags.ban={qingyun:1};S.org={t:'sect',sid:'xuesha',r:1,guest:0,c:0,m0:S.m+40,joined:S.m+40,strike:0,best:0,paid:0};
      const again=[duesE1(),quotaAt(S.m+40+24)===quotaBase(1)];
      S.org={t:'sect',sid:'qingyun',r:1,guest:0,c:10,m0:12*100+3,joined:12*100+3,strike:0,best:0,paid:0};S.flags.ban={};S.stones=500;S.m=12*101;
      const sp=baoBuy(3,true);save();const snap=JSON.stringify(S.org);const c0=10-sp.uc,s0=500-sp.us;const t=baoRefund();const back=[S.org.c,S.stones,S.org.pre,S.org.preSt];
      return {h,e1,again,sp:[sp.uc,sp.us],c0,s0,back,snap:snap.length>0}})()""")
    check(r['h'] == 18 and r['again'][0] == r['e1'] and r['again'][1] and r['back'] == [10, 500, 0, 0], f'年貢：換宗後半價窗口不重開；貢獻＋靈石預繳取消照原幣別退回 {r}')
    # V17.6.22-test.3：靈寵四組驗收、墨麟機緣型與奇遇上限、鎮心砂
    r = ev("""(()=>{closeModal();S.realm=4;const mk=(sp,u,o={})=>({u,sp,st:2,fm:0,lv:40,exp:0,loy:80,age:0,fed:S.m,act:true,...o});
      const run=L=>{S.pets=L;return {b:petB(),a:petArm(),q:+petQy().toFixed(4),hit:actPet()?.u,rows:petEffRows().map(r=>[r.lb,petN(r.top),r.skip.length])}};
      const A=run([mk('wolf','a'),mk('turtle','b'),mk('fox','c')]);
      const B=run([mk('icejiao','a'),mk('turtle','b'),mk('fox','c')]);const turtle=Math.round(petArmRaw(mk('turtle','b'))),ice=Math.round(petArmRaw(mk('icejiao','a')));
      S.pets=[mk('wolf','a'),mk('snake','b',{act:false})];OH.pact('b');const C=S.pets.map(p=>p.act);closeModal();
      const yl0=S.tal;S.org={t:'sect',sid:'yushou',r:0,guest:0,c:0,m0:0,joined:0,strike:0,best:0,paid:0};S.flags.yuling=1;
      const D=run([mk('molin','m'),mk('wolf','w')]);const molinT=PETS.molin.t,xie=fuseB('xie');S.pets=[mk('wolf','w')];const xie0=fuseB('xie');
      S.org=null;S.pets=[];return {A,B,turtle,ice,C,D,molinT,xie:xie-xie0}})()""")
    check([x[0] for x in r['A']['rows']] == ['勝算', '減傷', '奇遇'] and [x[2] for x in r['A']['rows']] == [2, 0, 0] and r['A']['hit'] == 'a', f'狼＋龜＋狐：三種效果各一隻提供，龜狐的一般勝算列為未採用 {r["A"]}')
    check(r['B']['a'] == max(r['turtle'], r['ice']) and r['B']['rows'][1][2] == 1, f'冰蛟＋龜＋狐：減傷取最高、不相加，冰蛟護體列為未採用 {r["B"]} 龜{r["turtle"]} 冰蛟{r["ice"]}')
    check(r['C'] == [False, True], f'同類兩隻嘗試出戰：換上新的、舊的休息 {r["C"]}')
    check(r['molinT'] == '緣' and r['D']['q'] <= 0.35 and r['D']['hit'] == 'w' and r['xie'] == 5, f'墨麟機緣型、奇遇封頂 +35、非出擊也有對魔物 +5 {r["D"]} {r["xie"]}')
    r = ev("""(()=>{closeModal();S.realm=6;S.xj=80;S.flags.zxsha=0;S.bag.zxsha=0;S.bag.mojing=0;S.jyTrips=0;render();const lock=!RECIPES.some(x=>x.id==='zxsha');
      S.bag.mojing=3;S.jyTrips=1;render();const unl=RECIPES.some(x=>x.id==='zxsha')&&!!S.flags.zxsha;
      const out=[];for(const L of [1,2,3,4]){for(const use of [false,true]){S.xj=80;S.bag.zxsha=2;S.jyTrip={L,pre:use?['sand']:[],lowXj:false};Math.random=()=>0.99;const t=jyErode();out.push([L,use,80-S.xj,2-(S.bag.zxsha||0)])}}
      S.xj=80;S.bag.zxsha=1;S.flags.jyRen=0;const ice=S.law;S.law={ice:3};S.jyTrip={L:1,pre:['sand','hus'],lowXj:false};jyErode();const tiny=[80-S.xj,1-(S.bag.zxsha||0)];S.law=ice;
      S.bag.zxsha=0;S.bag.mojing=0;return {lock,unl,out,tiny}})()""")
    base = {L: d for L, u, d, c in r['out'] if not u}
    used = {L: (d, c) for L, u, d, c in r['out'] if u}
    check(r['lock'] and r['unl'], f'鎮心砂：帶魔晶回來後才解鎖配方 {r["lock"]},{r["unl"]}')
    check(all(used[L] == (base[L] - min(4, math.floor(base[L]/2+.5), base[L]-1), 1) for L in base), f'鎮心砂：少扣一半最多 4、用掉一份 原{base} 用{used}')
    check(r['tiny'][0] >= 1 and (r['tiny'][1] == 1 or r['tiny'][0] == 1), f'鎮心砂：原本有扣至少保留 1 點 {r["tiny"]}')
    # V17.6.22-test.2：夢夢六項
    r = ev("""(()=>{closeModal();S.realm=4;S.fame=0;delete S.wt;wtS();const D=k=>wtDef(k);
      return {snow:D('4-10').loc,ward:D('4-6').loc,cart:D('1-1').loc,trade5:D('5-11').loc,g:wtDays(D('4-10')),gT:(S.tpNext=1,wtDays(D('4-10'))),t:(S.tpNext=0,wtDays(D('4-2'))),x:wtDays(D('4-0'))}})()""")
    check(r['snow'] == 'beast' and r['cart'] == 'home' and r['trade5'] == 'beast' and r['g'] == 10 and r['gT'] == 10 and r['t'] == 10 and r['x'] == 30, f'地點照內容綁定；守類固定十天不受傳送影響，遊歷十天、歷練一個月 {r}')
    r = ev(r"""(()=>{S.realm=2;S.m+=1;S.fame=0;delete S.wt;wtS();const fixed=S.wt.cards.find(c=>c.k==="j77")?.amt;const lo=S.wt.cards.filter(c=>/^\d+-/.test(c.k)).map(c=>[c.slot,c.amt,c.fm]);
      S.fame=9;S.wt.m=null;wtS();const hi=S.wt.cards.filter(c=>/^\d+-/.test(c.k)).map(c=>[c.slot,c.amt,c.fm]);const cards=S.wt.cards.map(c=>c.k).join();S.fame=0;wtS();return {lo,hi,fixed,same:cards===S.wt.cards.map(c=>c.k).join()}})()""")
    caps = [59, 66, 70, 78, 117]
    check(r['fixed']==59 and r['lo'] and r['hi'] and all(a == math.floor(caps[s]*2/3+.5) and not f for s, a, f in r['lo']) and all(a == min(caps[s], math.floor(math.floor(caps[s]*2/3+.5)*1.5+.5)) and f for s, a, f in r['hi']) and r['same'], f'名聲達標骨架報酬 ×1.5 封頂、抽到就鎖 {r}')
    r = ev("""(()=>{S.realm=1;S.m+=1;delete S.wt;wtS();const a=S.wt.cards.map(c=>c.k);OH.wtacc('h1');wtAccOf('h1').st=2;OH.wtpay('h1');const b=S.wt.cards.map(c=>[c.k,c.amt]);
      OH.wtacc('h2');wtDone('h2',22);OH.wtpay('h2');const c=S.wt.cards.map(c=>[c.k,c.amt]);closeModal();return {a,b,c}})()""")
    check(r['a'][0] == 'h1' and len(r['a']) == 3 and ['h2', 22] in r['b'] and ['h3', 23] in r['c'], f'煉氣教學：交付上一件，當月就在保留格出下一件 {r}')
    r = ev("""(()=>{S.realm=3;S.m+=1;delete S.wt;wtS();const out=[];for(const i of [0,1,2]){S.wt.acc=[];S.wt.cards=[{k:'h7',slot:4,amt:228}];const f0=S.fame||0;OH.wtacc('h7');OH.wttalk(String(i));const a=wtAccOf('h7');out.push([a?a.st:'gone',(S.fame||0)-f0])}closeModal();return out})()""")
    check(r == [[2, 1], ['gone', 0], [2, 0]], f'宗門談判三種結果不同（談成名聲+1／談崩／抽籤談成）{r}')
    # 新版年貢
    r = ev("""(()=>{closeModal();S.realm=2;S.flags.ban={};delete S.flags.dues1;S.m=12*80+3;S.org={t:'sect',sid:'qingyun',r:1,guest:0,c:0,m0:12*80+3,joined:12*80+3,strike:0,best:0,paid:0};
      const b=quotaBase(1),e1=duesE1();const L=[e1-12,e1,e1+12,e1+24,e1+36].map(e=>quotaAt(e));
      S.org.r=2;const core=[quotaAt(e1),quota()];S.org.r=1;
      S.flags.dues1=undefined;S.flags.ban={xuesha:1};const old=duesFirst();S.flags.ban={};delete S.flags.dues1;return {b,L,core,old,e1,m0:S.org.m0}})()""")
    hb = -(-r['b'] // 2)
    check(r['L'][1:] == [hb, hb, hb, r['b']] and r['e1'] == 12*82 and r['core'] == [0, 0] and r['old'] is None, f'前三個結算年底半價、核心免繳、有離宗紀錄的舊檔不給半價 {r}')
    r = ev("""(()=>{S.m=12*82-2;S.org.c=1000;S.stones=0;S.org.pre=0;S.org.preL=[];const A=baoAmts(4);const sp=baoBuy(4,false);const pre=[S.org.pre,preList().slice()];
      S.org.r=2;S.org.paid=18;const c0=S.org.c;S.m=12*82;orgYear();const core={pre:S.org.pre,c:S.org.c-c0,paid:S.org.paid,strike:S.org.strike};
      const t=baoRefund();const back=S.org.c-c0;S.org.r=1;return {A,pre,core,back}})()""")
    hb2 = -(-35 // 2)
    check(r['A'] == [hb2, hb2, hb2, 35] and r['pre'][0] == 4 and r['core']['pre'] == 4 and r['core']['c'] == 0 and r['core']['paid'] == 0 and r['back'] == 3*hb2+35, f'預繳逐年列金額；升核心年底不扣、不用掉預繳、當年已繳不退；取消報備照逐年退 {r}')
    # 事件重複先修抽法：套路標記、同套路不連出、材料占比、未見優先、奇遇避重、舊檔
    r = ev("""(()=>{closeModal();const R0=Math.random;let sd=12345;Math.random=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};const P0=EVENTS.filter(e=>e.pri||e.qo);const sv=P0.map(e=>e.lv);P0.forEach(e=>e.lv=[99,99]);
      const mats=EVENTS.filter(e=>e.mat);const tps=[...new Set(mats.map(e=>e.tp))].sort();
      const idKeep=mats.every(e=>stableEventId({...e,tp:undefined})===stableEventId(e))&&EVENTS.filter(e=>e.lw).every(e=>e.tp==='lw');
      S.realm=2;S.stage=0;const area=AREAS.find(a=>a.id==='mist');const pool=EVENTS.filter(e=>(inArea(e,area)||e.a==='any')&&e.w>0&&okEv(e));
      S.recent=[];S.rtp=['mat_gather'];S.evSeen={};let gath=0,mat=0;const N=1500;
      for(let i=0;i<N;i++){const e=evDraw(pool,()=>1);if(e.tp==='mat_gather')gath++;}
      S.rtp=[];for(let i=0;i<N;i++){const e=evDraw(pool,()=>1);if(e.mat)mat++}
      const half=pool.filter((e,i)=>i%2);S.evSeen={};half.forEach(e=>S.evSeen[e.id]=4);let seenHit=0;for(let i=0;i<N;i++){const e=evDraw(pool,()=>1);if(e.id in S.evSeen)seenHit++}
      const lone=[pool.find(e=>e.mat)];S.rtp=[lone[0].tp];const soft=evDraw(lone,()=>1)===lone[0];
      delete S.rtp;delete S.evSeen;delete S.qyLast;S.recent=[];const ev0=pickEvent(area);evMark(ev0);const old={ok:!!ev0,rtp:S.rtp?.length,seen:S.evSeen?.[ev0.id]};
      const va=AREAS.find(a=>a.id==='valley');const q0=qyPick(va);qyMark(q0);let qrep=0;for(let i=0;i<300;i++){const q=qyPick(va);if(q.id===S.qyLast)qrep++;qyMark(q)}
      const lk=AREAS.find(a=>a.id==='lake')||{id:'lake'};S.qyLast=null;let lrep=0;for(let i=0;i<300;i++){const q=qyPick(lk);if(q.id===S.qyLast)lrep++;qyMark(q)}
      S.evSeen={};for(let i=0;i<1300;i++)S.evSeen['x'+i]=1;evMark(pool[0]);const capN=Object.keys(S.evSeen).length;
      S.evSeen={};EVENTS.filter(e=>e.w>0).slice(0,1200).forEach(e=>S.evSeen[e.id]=3);const kb=JSON.stringify(S.evSeen).length/1024;
      delete S.evSeen;delete S.rtp;P0.forEach((e,i)=>e.lv=sv[i]);Math.random=R0;
      return {tps,idKeep,gath,mat:mat/N,seenHit:seenHit/N,soft,old,qrep,lrep,capN,kb}})()""")
    check(r['tps'] == ['mat_corpse', 'mat_gather', 'mat_guard', 'mat_hazard', 'mat_sell'] and r['idKeep'], f'材料五種套路、靈物套路已標，事件 ID 不變 {r}')
    check(r['gath'] == 0 and r['soft'], f'上一次的套路有別的可抽就不連出，只剩一則照常 {r}')
    check(.17 <= r['mat'] <= .27, f'材料在其他權重算完後限在約兩成 {r}')
    check(r['seenHit'] < .3 and r['seenHit'] > 0, f'沒看過的優先、看過的仍抽得到 {r}')
    check(r['old']['ok'] and r['old']['rtp'] == 1 and r['old']['seen'] == 1, f'舊檔沒有新欄位照常抽、出現後補上 {r}')
    check(r['qrep'] == 0 and r['lrep'] == 0, f'奇遇不連出上一則（湖外、墜星湖） {r}')
    check(r['capN'] <= 1200 and r['kb'] < 30, f'一生已看最多 1200 筆、存檔增加 {r["kb"]:.1f} KB {r}')
    # 二階妖丹乙案第一入口：黑風蟒打贏 2 枚，戰敗、退走不補，事件 ID 不變
    r = ev("""(()=>{closeModal();const e=EVENTS.find(x=>typeof x.t==='string'&&x.t.startsWith('黑風蟒盤踞'));S.realm=1;S.stage=1;curArea=AREAS.find(a=>a.id==='mist');
      const run=(j,w)=>{curEv=e;S.bag.core2=0;S.bag.calm=0;S.inj=0;S.hurt=0;forcedFight=w;const r=e.ch[j].r();forcedFight=null;return [pqCount('core2'),pqCount('calm'),(S.inj||0)+(S.hurt||0)>0]};
      return {id:e.id,sid:'黑風蟒盤踞在山澗，鱗',win:run(0,true),lose:run(0,false),flee:run(1,null)}})()""")
    check(r['id'] == r['sid'] and r['win'][:2] == [2, 1] and r['lose'][:2] == [0, 0] and r['lose'][2] and r['flee'][:2] == [0, 0], f'黑風蟒打贏得二階妖丹 2 枚＋清心丹，戰敗受傷不給、退走不給，事件 ID 不變 {r}')
    # 一般委託按詳情不出 undefined；接續章節開場白照版本
    r = ev("""(()=>{closeModal();const bad=[];const keys=[...Object.keys(WT_HW)];for(let t=1;t<=6;t++)for(let i=0;i<12;i++)keys.push(t+'-'+i);
      for(const k of keys){const d=wtDef(k);S.realm=d.t;S.m=12*210;S.day=0;S.wt={m:S.m,cards:[{k,slot:2,amt:100}],acc:[],done:{}};wtOpenCard=k;wtModal();const t=$('card').innerText;if(/undefined|NaN|null/.test(t))bad.push(k);closeModal()}
      wtOpenCard=null;const d=wtDef('h12');return {n:keys.length,bad,sk:wtOpen(wtDef('4-3')),h12:[wtOpen(d,{v:'a'})===WT_H12A.o,wtOpen(d,{})===d.o]}})()""")
    check(r['n'] == 87 and not r['bad'] and r['sk'] and 'undefined' not in r['sk'] and r['h12'] == [True, True], f'87 張委託按詳情都沒有 undefined；一般委託寫「委託人託你：事項」；接續章節開場白照版本 {r}')
    # 二階妖丹甲案第二入口：霧影豹打贏 2 枚，戰敗、退走不給，事件 ID 不變
    r = ev("""(()=>{closeModal();const e=EVENTS.find(x=>typeof x.t==='string'&&x.t.startsWith('黑霧深處，一頭霧影豹'));S.realm=1;S.stage=1;curArea=AREAS.find(a=>a.id==='mist');
      const run=(j,w)=>{curEv=e;S.bag.core2=0;S.inj=0;S.hurt=0;forcedFight=w;e.ch[j].r();forcedFight=null;return [pqCount('core2'),(S.inj||0)+(S.hurt||0)>0]};
      return {id:e.id,win:run(0,true),lose:run(0,false),flee:run(e.ch.length-1,null)}})()""")
    check(r['id'] == '黑霧深處，一頭霧影豹' and r['win'][0] == 2 and r['lose'] == [0, True] and r['flee'][0] == 0, f'霧影豹打贏得二階妖丹 2 枚，戰敗受傷不給、退走不給，事件 ID 不變 {r}')
    # 奇遇擴池 17 則：明寫適用地點、湖邊 14 則、百年靈潮稀有度、鐘聲赤銅、星匣跨轉世一次、下一戰 +5%
    r = ev("""(()=>{closeModal();const R0=Math.random;const A=id=>AREAS.find(a=>a.id===id)||{id};
      const old=EVENTS.filter(e=>e.a==='qiyu'&&!/^(qy2_|qx_|qz_)/.test(e.id));const oldLake=old.filter(e=>!/山腹|山澗|鹿精|溪底|落葉|古樹/.test(e.t)).map(e=>e.id).sort();
      S.realm=4;const lake=qyPool(A('lake'));S.realm=2;const lake2=qyPool(A('lake')).length;S.realm=4;
      const g={};for(const id of ['valley','mist','ruin','beast'])g[id]=qyPool(A(id)).length;
      const newG=EVENTS.filter(e=>/^qy2_/.test(e.id));const shr=(a,e)=>{const P=qyPool(A(a)),w=qyW(P,A(a));return w[P.indexOf(e)]/w.reduce((s,x)=>s+x,0)};
      const tide=EVENTS.find(e=>e.a==='qiyu'&&e.t.startsWith('萬籟俱寂'));const box=EVENTS.find(e=>e.id==='qiyu_lake_10');
      let sd=777;Math.random=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};const lr=(a,e)=>{S.qyLast=null;let n=0;const N=20000;for(let i=0;i<N;i++){const x=qyPick(A(a));qyMark(x);if(x===e)n++}return n/N};
      const share={tideG:Math.max(...['valley','mist','ruin','beast'].map(a=>Math.abs(lr(a,tide)-.0468)))+.0468,tideL:lr('lake',tide),box:lr('lake',box)};Math.random=R0;S.qyLast=null;
      const bell=EVENTS.find(e=>e.id==='qiyu_lake_6');const bt=(j,v)=>{S.bag.copper=0;Math.random=()=>v;bell.ch[j].r();Math.random=R0;return pqCount('copper')};
      const bellR=[bt(0,0),bt(0,.99),bt(1,0),bt(2,0)];
      delete S.world;S.lw=[];const ok0=!xbClaimed();const vis=()=>box.ch.filter(c=>!c.c||c.c()).map(c=>typeof c.t==='function'?c.t():c.t);const v0=vis();
      Math.random=()=>0;box.ch[0].r();Math.random=R0;const got=(S.lw||[]).some(x=>x.id==='beidou');const v1=vis();
      const W=worldSnap();S.world={lives:[]};pendW=W;applyWorld();const kept=xbClaimed();
      delete S.world.xbox;const blk=(xbStarBlock()!=='')&&!box.ch[0].c();S.lw=[];
      S.qyEdge=1;const e1=lwB('fight');delete S.qyEdge;const e0=lwB('fight');
      return {lakeN:lake.length,lake2,oldLakeSame:JSON.stringify(oldLake)===JSON.stringify(EVENTS.filter(e=>e.ql).map(e=>e.id).sort()),newLakeIn:lake.filter(e=>/^qiyu_lake_/.test(e.id)).length,
        g,newG:newG.length,allQa:newG.every(e=>Array.isArray(e.qa)&&!e.qa.includes('lake')),share,bellR,ok0,v0n:v0.length,got,v1,kept,blk,edge:e1-e0}})()""")
    check(r['lakeN'] == 14 and r['lake2'] == 13 and r['oldLakeSame'] and r['newLakeIn'] == 10, f'墜星湖可遇 14 則（湖專屬 10＋舊通用 4，星匣元嬰起），舊歸屬不變 {r}')
    check(r['newG'] == 10 and r['allQa'] and all(10 < n <= 40 for n in r['g'].values()), f'一般奇遇新增 10 則，每則明寫地點、不進湖池 {r}')
    check(abs(r['share']['tideG'] - .0468) < .004 and abs(r['share']['tideL'] - .062) < .005 and abs(r['share']['box'] - 1/30) < .004, f'百年靈潮長期占比維持擴池前（四地約 4.68%、湖約 6.2%，含不連出）、星匣約 1/30 {r}')
    check(r['bellR'] == [1, 0, 0, 0], f'湖底鐘聲潛入成功赤銅 1，失敗、岸邊、敲石不給 {r}')
    r2 = ev("""(()=>{closeModal();const box=EVENTS.find(e=>e.id==='qiyu_lake_10');S.world={lives:[]};S.lw=[{id:'beidou'}];const t1=box.t;S.lw=[];S.world.xbox={n:'x'};const t2=box.t;delete S.world.xbox;const t0=box.t;
      const crane=EVENTS.find(e=>e.id==='qy2_crane');S.bag.herb=0;crane.ch[0].r();const sp=EVENTS.find(e=>e.id==='qy2_spring').ch.map(c=>typeof c.t==='function'?c.t():c.t);
      return {t1:/已有「北斗星源」（九霄靈物榜第 12）/.test(t1),t2:/得過一次/.test(t2),t0:!/已有|得過/.test(t0),herb:pqCount('herb'),met:EVENTS.find(e=>e.id==='qiyu_lake_7').w,sp}})()""")
    check(r2['t1'] and r2['t2'] and r2['t0'] and r2['herb'] == 1 and r2['met'] == 1 and '取水洗傷' in r2['sp'], f'星匣不能領時正文寫明原因；引路鶴靈草入帳；湖畔隕鐵改少見；溫泉改「取水洗傷」 {r2}')
    check(r['ok0'] and r['got'] and all('引回' not in t and '護送' not in t for t in r['v1']) and r['kept'] and r['blk'] and r['edge'] == 5, f'星匣大獎跨轉世只領一次、已持有星源先說明、下一戰 +5% {r}')
    # 故事引擎（v2）：開頭機率與淡出、拒絕暫停、隔 7 日（湖 1 日）、第一次一半第二次保底、主線優先、轉世清空、不進一般池
    r = ev("""(()=>{closeModal();const R0=Math.random;const seq=a=>{let i=0;Math.random=()=>a[Math.min(i++,a.length-1)]};const V=AREAS.find(a=>a.id==='valley'),L=AREAS.find(a=>a.id==='lake')||{id:'lake'};
      const only=(a,k)=>{S.tn={};S.stFu={};S.qyx={};S.stRun=0;S.evT={};S.stNo={};S.stLast=0;for(const id in stIx()[a])if(id!==k)S.tn[id]={s:9,x:1,f:'',h:[],m:0}};only('valley','v2_seed');S.realm=1;S.m=12*100;S.day=0;
      seq([.23,0]);const o1=svPick(V)?.id;seq([.25,0]);const o2=svPick(V);S.realm=3;seq([.047,0]);const f1=svPick(V)?.id;seq([.049,0]);const f2=svPick(V);S.realm=1;
      const e1=svSeg('v2_seed',1);curEv=e1;curArea=V;const pz=e1.ch.find(c=>/婉拒/.test(typeof c.t==='function'?c.t():c.t));pz.r();const afterPause=[svSt('v2_seed').s,svSt('v2_seed').x];
      e1.ch[0].r();const st=tns('v2_seed');const d0=st.d;
      S.day=3;seq([0]);const soon=svPick(V);S.day=7;seq([.9]);const miss=svPick(V);const v1=st.v;S.m+=1;seq([.9]);const sure=svPick(V)?.id;
      only('lake','v2_angler');const e5=svSeg('v2_angler',1);S.realm=2;curEv=e5;curArea=L;e5.ch[0].r();const sl=tns('v2_angler');S.day+=1;seq([0]);const lake1=svPick(L)?.id;
      only('valley','v2_seed');e1.ch[0].r();const st2=tns('v2_seed');S.m+=1;const fake={a:'valley',pri:1,w:0,id:'__pri',t:'x',ch:[{t:'x',r:()=>''}]};EVENTS.push(fake);seq([0,0,0,0,0,0]);let viaPick=null;try{viaPick=pickEvent(V)?.id}catch(x){viaPick='err:'+x}EVENTS.splice(EVENTS.indexOf(fake),1);const vAfter=st2.v||0;
      Math.random=R0;const pool=EVENTS.filter(e=>(inArea(e,V)||e.a==='any')&&e.w>0&&okEv(e));const inPool=pool.some(e=>e.sv2);
      const nc=newChar('轉世');const reb=!nc.tn||!Object.keys(nc.tn).some(k=>/^v2_/.test(k));
      delete S.tn;const oldOk=svPick(V)===null||true;
      return {o1,o2:!!o2,f1,f2:!!f2,afterPause,d0,soon:!!soon,miss:!!miss,v1,sure,lake1,viaPick,vAfter,inPool,reb,oldOk,n:Object.keys(SV2).filter(k=>['v2_seed','v2_bell','v2_lion','v2_imp','v2_angler','v2_ferry','v2_school','v2_mason'].includes(k)).length,areas:['v2_seed','v2_bell','v2_lion','v2_imp','v2_angler','v2_ferry','v2_school','v2_mason'].map(k=>SV2[k].a).sort().join(',')}})()""")
    check(r['o1'] == 'tn_v2_seed_1' and not r['o2'] and r['f1'] == 'tn_v2_seed_1' and not r['f2'], f'有空名額時約 24% 開新故事，只剩過了淡出境界的降到五分之一（同地其他故事先標完成） {r}')
    check(r['afterPause'] == [0, 0] and r['d0'] is not None, f'拒絕是暫停：不前進、不記完成，完成一段記下日子 {r}')
    check(not r['soon'] and not r['miss'] and r['v1'] == 1 and r['sure'] == 'tn_v2_seed_2' and r['lake1'] == 'tn_v2_angler_2', f'隔 7 遊戲日（湖 1 日）才算回訪；第一次約一半，第二次保底接上 {r}')
    check(r['viaPick'] and not str(r['viaPick']).startswith('tn_v2') and not str(r['viaPick']).startswith('err') and r['vAfter'] == 0, f'當趟有主線優先，主線先出、這趟不算回訪 {r}')
    check(not r['inPool'] and r['reb'] and r['n'] == 8 and r['areas'] == 'beast,east,home,lake,mist,north,ruin,valley', f'8 則示範每地一則、不進一般池、轉世清空 {r}')
    # 夢夢 00:28：暫停不吃通用出遊獎、已保底續章先於奇遇、人間故人列出歷練故事
    r = ev("""(()=>{closeModal();const R0=Math.random;S.tn={};S.realm=1;S.inj=0;S.dead=false;const N=TOURS.find(t=>t.id==='north');const e=svSeg('v2_school',1);
      const pz=()=>e.ch.findIndex(c=>(!c.c||c.c())&&/聽一會兒/.test(typeof c.t==='function'?c.t():c.t));const xs=[];S.xj=50;Math.random=()=>.99;
      for(let i=0;i<3;i++){curEv=e;curArea=N;choose(pz(),true);closeModal();xs.push(Math.round(S.xj))}
      S.xj=100;const xw0=S.xw;curEv=e;curArea=N;choose(pz(),true);closeModal();const full=[Math.round(S.xj),S.xw-xw0];
      const lo=AREAS.find(a=>a.id==='valley'),vi=AREAS.indexOf(lo);S.tn={};S.m=12*100;S.day=0;const s1=svSeg('v2_seed',1);curEv=s1;curArea=lo;s1.ch[0].r();const st=tns('v2_seed');st.v=1;S.m+=2;
      const due=svDue(lo);const P0=EVENTS.filter(x=>x.pri||x.qo);const sv=P0.map(x=>x.lv);P0.forEach(x=>x.lv=[99,99]);Math.random=()=>0;let got=null;try{explore(vi);got=curEv?.id}catch(x){got='err:'+x}closeModal();
      st.v=0;st.d=svClock()-30;let got2=null;try{explore(vi);got2=curEv?.id||null}catch(x){got2='err:'+x}closeModal();Math.random=R0;P0.forEach((x,i)=>x.lv=sv[i]);
      tnList();const list=$('card').innerText;closeModal();
      return {xs,full,due,got,got2,list:/歷練故事/.test(list)&&/藥圃借種人/.test(list)}})()""")
    check(r['xs'] == [52, 52, 52] and r['full'][0] == 100 and r['full'][1] == 0, f'學堂暫停獎只領第一次，之後不被通用出遊獎補上（心境滿格也不補修為） {r}')
    check(r['due'] and r['got'] == 'tn_v2_seed_2' and r['got2'] and not str(r['got2']).startswith('tn_v2') and not str(r['got2']).startswith('err'), f'已保底的續章先於一般奇遇；沒到保底時奇遇照常 {r}')
    check(r['list'], f'人間故人列出「歷練故事」分組 {r}')
    # 傷剩最後 1 個月：衝關預覽照不帶傷算、提示「本月痊癒」；剩 2 個月照扣；實際判定不變
    r = ev("""(()=>{closeModal();S.realm=1;S.stage=R().st.length-1;S.xw=need();S.inj=0;S.demon=0;S.qx=0;S._trib=0;S.xj=30;S.base=0;S.rf=0;S.fails=0;S.ins=0;const c0=chance();
      S.inj=1;const raw1=chance();bkPv=1;const pv1=chance();bkPv=0;preBreak();const t1=$('card').innerText;closeModal();
      S.inj=2;bkPv=1;const pv2=chance();bkPv=0;preBreak();const t2=$('card').innerText;closeModal();
      S.inj=1;const m0=S.m;passMonth();const roll=chance();S.inj=0;
      return {c0,raw1,pv1,pv2,roll,t1:/本月痊癒/.test(t1)&&!/突破 −10%/.test(t1),t2:/突破 −10%/.test(t2)}})()""")
    check(r['pv1'] == r['c0'] == r['roll'] and r['raw1'] == r['c0'] - 10 and r['pv2'] == r['c0'] - 10 and r['t1'] and r['t2'], f'傷剩 1 個月：衝關預覽等於實際判定（衝關先過一個月已痊癒），提示「傷勢本月痊癒，衝關不扣」；剩 2 個月照扣 10% {r}')
    # 夢夢 00:57：以「這趟實際抽中」的主線為準；有候選沒抽中時保底續章先出；三種情況 × 墜星湖、百草谷玩家入口；新故事首次暫停不被機緣轉換換掉
    r = ev("""(()=>{closeModal();const R0=Math.random;const out={};
      for(const [aid,sid] of [['valley','v2_seed'],['lake','v2_angler']]){const ar=AREAS.find(a=>a.id===aid),ai=AREAS.indexOf(ar);
        for(const cs of ['hit','miss','none']){S.tn={};S.stRun=0;S.evT={};S.stNo={};S.stLast=0;S.stFu={};S.qyx={};S.realm=2;S.stage=0;S.inj=0;S.dead=false;S.m=12*100;S.day=0;while(aid==='lake'&&!lakeOpen())S.m+=12;
          const s1=svSeg(sid,1);curEv=s1;curArea=ar;s1.ch[0].r();const st=tns(sid);st.v=1;st.d=svClock()-40;
          const P0=EVENTS.filter(x=>x.pri||x.qo);const sv=P0.map(x=>x.lv);P0.forEach(x=>x.lv=[99,99]);
          const fake={a:aid,pri:1,w:0,id:'__pri_'+aid,t:'測試主線',ch:[{t:'x',r:()=>''}]};if(cs!=='none')EVENTS.push(fake);
          Math.random=()=>cs==='hit'?.001:.57;let got=null;try{explore(ai);got=curEv?.id||null}catch(x){got='err:'+x}closeModal();Math.random=R0;
          if(cs!=='none')EVENTS.splice(EVENTS.indexOf(fake),1);P0.forEach((x,i)=>x.lv=sv[i]);
          out[aid+'_'+cs]=[got,tns(sid).v||0]}}
      S.tn={};S.xj=50;const N=TOURS.find(t=>t.id==='north');const e=svSeg('v2_school',1);const pz=e.ch.findIndex(c=>(!c.c||c.c())&&/聽一會兒/.test(typeof c.t==='function'?c.t():c.t));
      Math.random=()=>.01;curEv=e;curArea=N;choose(pz,true);closeModal();Math.random=R0;out.firstPause=Math.round(S.xj);
      return out})()""")
    ok = all(r[f'{a}_hit'][0] == f'__pri_{a}' and r[f'{a}_hit'][1] == 1 for a in ('valley','lake')) and r['valley_miss'][0] == 'tn_v2_seed_2' and r['lake_miss'][0] == 'tn_v2_angler_2' and r['valley_none'][0] == 'tn_v2_seed_2' and r['lake_none'][0] == 'tn_v2_angler_2'
    check(ok, f'保底續章：主線真的抽中就讓主線（保底留著）；有候選沒抽中、沒有候選都接續章（百草谷、墜星湖從外出歷練入口） {r}')
    check(r['firstPause'] == 52, f'新故事首次暫停心境 +2 不被通用機緣轉換換掉 {r}')
    # P0 手機可讀性：境界字有暗底、提示提亮；頂端固定列不透明且讓開安全區
    r = ev("""(()=>{closeModal();const rc=document.querySelector('.rc'),bf=getComputedStyle(rc,'::before'),mi=getComputedStyle(document.querySelector('.mini')),hi=getComputedStyle(document.querySelector('.rc .hint'));
      return {bg:bf.backgroundImage.includes('radial'),mini:mi.backgroundColor,pad:document.querySelector('.mini').style.paddingTop||mi.paddingTop,hint:hi.color}})()""")
    check(r['bg'] and r['mini'] == 'rgb(13, 15, 14)' and r['hint'] == 'rgb(221, 211, 184)', f'主畫面境界字加暗底、「點看境界」提亮，頂端固定列完全不透明 {r}')
    # 天地靈物出現處都標榜位；摺疊標題的＋固定在右側
    r = ev("""(()=>{closeModal();const R0=Math.random;S.lw=[];S.realm=6;S.inj=0;const ev=EVENTS.find(e=>e.id==='lw_xuangui');curEv=ev;
      Math.random=()=>0;const ok=ev.ch[0].r();S.lw=[];Math.random=()=>.999;const bad=ev.ch[0].r();Math.random=R0;S.inj=0;
      S.lw=[{id:'xuangui',r:20,c:'soul',p:0,need:1}];const L0=S.log.length;lwTick();const tick=S.log[0].s;
      S.lw=[];delete S.world?.xbox;const box=EVENTS.find(e=>e.id==='qiyu_lake_10');const lab=box.ch[0].t();
      S.realm=6;dfTab='lw';dfModal();const sm=$('card').querySelector('details.fold[data-fold=law] > summary');const af=sm?getComputedStyle(sm,'::after'):null;const out={ok,bad,tick,lab,pos:af?.position,fl:af?.cssFloat,txt:ev.t.includes('九霄靈物榜第 20')};closeModal();return out})()""")
    check(all('九霄靈物榜第 20' in r[k] for k in ('ok','bad','tick')) and '九霄靈物榜第 12' in r['lab'] and r['txt'], f'天地靈物在遭遇、收服、反噬、煉化完成、星匣都標九霄靈物榜排名 {r}')
    check(r['pos'] == 'absolute' and r['fl'] == 'none', f'摺疊標題的＋固定在右側，不被長標題擠到下一行 {r}')
    # 說明頁與紀事：出現靈物名都要帶完整「九霄靈物榜第 N」
    r = ev("""(()=>{closeModal();const R0=Math.random;const miss=(txt,where)=>{const o=[];for(const e of LW){let i=-1;while((i=txt.indexOf(e.n,i+1))>=0){const tail=txt.slice(i+e.n.length,i+e.n.length+14);if(!/^」?（九霄靈物榜第 \\d+）/.test(tail))o.push(where+':'+e.n+'→'+tail)}}return o};
      helpOpen();const h=$('hcard').textContent;try{$('hmodal').close()}catch(x){}
      S.lw=[];S.realm=6;S.inj=0;const LOG0=S.log;S.log=[];const ev=EVENTS.find(e=>e.id==='lw_xuangui');curEv=ev;Math.random=()=>0;ev.ch[0].r();Math.random=R0;
      S.lw=[];lwGiveRand('fire');S.lw=[{id:'xuangui',r:20,c:'soul',p:0,need:1}];lwTick();S.lw=[];
      const logs=S.log.map(x=>x.s).join('\\n');const NL=S.log.length;S.log=LOG0;
      return {help:miss(h,'說明'),log:miss(logs,'紀事'),star:h.includes('北斗星源（九霄靈物榜第 12）'),nlog:NL,logs}})()""")
    check(not r['help'] and not r['log'] and r['star'] and r['nlog'] >= 3, f'玩法說明與紀事裡的靈物名都帶完整九霄靈物榜排名（含回潮的星匣北斗星源第 12） {r}')
    # 江湖委託全面掃描：87 張 × 委託板收起／詳情、已接四種狀態、下一步、主畫面按鈕、來不及視窗、地點入口、舊檔、事件正文／每個選項勝敗／交付，畫面不得出現 undefined／NaN／null
    r = ev(r"""(()=>{closeModal();const BAD=/undefined|NaN|\bnull\b|\[object/;const bad=[];const seen=new Set();let screens=0;
const chk=(k,where,txt)=>{screens++;if(BAD.test(txt)){const m=txt.match(new RegExp('.{0,40}('+BAD.source+').{0,20}'));const key=k+'|'+where;if(!seen.has(key)){seen.add(key);bad.push([k,where,m?m[0]:txt.slice(0,60)])}}};
const keys=[...Object.keys(WT_HW)];for(let t=1;t<=6;t++)for(let i=0;i<12;i++)keys.push(t+'-'+i);
const R0=Math.random;
for(const k of keys){const d=wtDef(k);const vs=d.k==='h12'?['a','b']:[undefined];
 for(const v of vs)for(const fm of [0,1])for(const mat of [0,1]){
  if(mat&&!( !d.hw&&d.sk&&d.sk.k==='fix'))continue;
  const base=()=>{S.realm=d.t;S.stage=0;S.m=12*210;S.day=3;S.dead=false;S.inj=0;S.stones=9999;S.fame=fm?10:0;S.wt={m:S.m,cards:[{k,slot:2,amt:200,fm,v}],acc:[],done:{}}};
  base();wtOpenCard=null;wtModal();chk(k,'板・收起',$('card').innerText);wtOpenCard=k;wtModal();chk(k,'板・詳情',$('card').innerText);closeModal();wtOpenCard=null;
  OH.wtacc(mat?k+':m':k);closeModal();const a=wtAccOf(k);if(!a){bad.push([k,'接不了','']);continue}if(v)a.v=v;
  for(const st of ['go','p1','ready','late']){
    a.st=st==='ready'?2:0;a.p=st==='p1'?1:0;if(st==='late'){S.m=a.m0+1;S.day=29}else{S.m=a.m0;S.day=3}
    wtModal();chk(k,'板・已接・'+st,$('card').innerText);closeModal();
    try{wtNextModal();chk(k,'下一步・'+st,$('card').innerText)}catch(x){bad.push([k,'下一步例外',String(x)])}closeModal();
    try{render();chk(k,'主畫面按鈕・'+st,($('bNext')?.innerText||'')+' '+($('nextSub')?.innerText||''))}catch(x){bad.push([k,'render例外',String(x)])}
    if(st==='late'&&d.loc){try{OH.wtgo(k);chk(k,'來不及視窗',$('card').innerText)}catch(x){bad.push([k,'wtgo例外',String(x)])}closeModal()}
  }
  // 地點入口按鈕
  if(d.loc){S.m=a.m0;S.day=3;a.st=0;for(let i=0;i<AREAS.length;i++){try{areaModal(i);if($('card').innerText.includes(wtTitle(d,a).slice(0,4)))chk(k,'歷練入口',$('card').innerText)}catch(x){}closeModal()}
    for(let i=0;i<TOURS.length;i++){try{tourModal(i);if($('card').innerText.includes(wtTitle(d,a).slice(0,4)))chk(k,'遊歷入口',$('card').innerText)}catch(x){}closeModal()}}
  // 舊存檔：卡片與已接缺 fm／amt／v／mat
  {const sv=JSON.stringify(S.wt);S.wt={m:S.m,cards:[{k,slot:2,amt:180}],acc:[{k,m0:S.m,st:0,amt:180}],done:{}};try{wtOpenCard=k;wtModal();chk(k,'舊檔缺欄位',$('card').innerText);wtNextModal();chk(k,'舊檔下一步',$('card').innerText)}catch(x){bad.push([k,'舊檔例外',String(x)])}closeModal();wtOpenCard=null;S.wt=JSON.parse(sv)}
  // 事件：每個選項、勝敗各一次
  if(d.loc||d.k==='h12'){for(let j=0;j<8;j++)for(const win of [true,false]){
    S.m=a.m0;S.day=3;a.st=0;a.p=0;S.inj=0;S.dead=false;
    let ev;try{ev=wtEvent(a,d)}catch(x){bad.push([k,'wtEvent例外',String(x)]);break}
    if(!ev)break;if(j===0&&win)chk(k,'事件正文',typeof ev.t==='function'?ev.t():ev.t);
    const C=(ev.ch||[]);if(j>=C.length)break;const c=C[j];
    const lb=typeof c.t==='function'?c.t():c.t;chk(k,'事件選項'+j,lb||'');
    curEv=ev;curArea=AREAS[0];forcedFight=win;Math.random=()=>win?0:.999;let r='';try{r=c.r()}catch(x){bad.push([k,'選項例外'+j,String(x)])}Math.random=R0;forcedFight=null;
    chk(k,'事件結果'+j+(win?'勝':'敗'),String(r));
    if(a.st===2){const L0=S.log.length;try{OH.wtpay(k);chk(k,'交付結果',$('card').innerText+' '+(S.log[0]?.s||''))}catch(x){bad.push([k,'交付例外',String(x)])}closeModal();
      if(!wtAccOf(k)){S.wt.acc=[];base();OH.wtacc(mat?k+':m':k);closeModal();}}
  }}
  closeModal();
 }}
return JSON.stringify({n:keys.length,screens,bad:bad.slice(0,60),nb:bad.length})})()""")
    import json as _j
    r = _j.loads(r)
    check(r['n'] == 87 and r['screens'] > 4000 and r['nb'] == 0, f"江湖委託 {r['n']} 張、{r['screens']} 個畫面都沒有 undefined／NaN／null {r['bad'][:5]}")
    # 故事線 32 則（逐批加入）：每則各境界隨機走——修為不超過約 12 個月、實物至多一份、暫停零獎、不卡死、無亂碼
    r = ev("(()=>{const f=(ONLY)=>{closeModal();const out={};const R=rate;const BAD=/undefined|NaN|⟦|⟧|\\bnull\\b/;\nfor(const id of Object.keys(SV2)){if(ONLY&&!ONLY.includes(id))continue;const res={runs:0,maxM:0,maxItems:0,bad:[],ends:{},pauses:0,pauseGain:0,stuck:0,realms:{}};\n  for(const realm of [SV2[id].r,Math.min(SV2[id].r+1,7),Math.max(SV2[id].r,2)])for(let k=0;k<200;k++){delete S.tn?.[id];S.realm=realm;S.stage=3;S.stones=9999;S.bag={heal:k%2};S.xw=0;S.inj=0;S.dead=false;S.karma=0;S.xj=50;\n    let months=0,items=0,stoneGain=false,steps=0,path=[];\n    while(steps++<20){const st=svSt(id);if(st.x)break;const ev=svSeg(id,st.s+1);if(!ev||!ev.c()){res.stuck++;break}\n      curEv=ev;curArea={id:SV2[id].a};const t=typeof ev.t==='function'?ev.t():ev.t;if(BAD.test(t))res.bad.push(ev.id+':t');\n      const C=ev.ch.filter(c=>!c.c||c.c());if(!C.length){res.bad.push(ev.id+':無選項:'+st.f);break}\n      const pick=C[Math.floor(Math.random()*C.length)];const lb=typeof pick.t==='function'?pick.t():pick.t;if(BAD.test(lb))res.bad.push(ev.id+':lb:'+lb);\n      forcedFight=Math.random()<.5;const x0=S.xw,s0=S.stones,b0=Object.entries(S.bag).filter(([k])=>k!=='heal').reduce((s,[,x])=>s+x,0),ss=st.s,k0=S.karma;\n      let r='';try{r=pick.r()}catch(e){res.bad.push(ev.id+':例外:'+e)}forcedFight=null;if(BAD.test(r))res.bad.push(ev.id+':r:'+r.slice(0,40));\n      const dm=(S.xw-x0)/R(),b1=Object.entries(S.bag).filter(([k])=>k!=='heal').reduce((s,[,x])=>s+x,0);\n      if(svSt(id).s===ss&&!svSt(id).x){res.pauses++;if(dm>0||b1>b0||S.stones>s0||S.karma!==k0)res.pauseGain++;break}\n      months+=dm;if(b1>b0)items+=1;if(S.stones>s0){items+=1}path.push(svSt(id).s+':'+lb.slice(0,8))}\n    res.runs++;if(svSt(id).x){const e=svSt(id).f.split('').sort().join('')+'|'+(path[path.length-1]||'');res.ends[e]=(res.ends[e]||0)+1}res.maxM=Math.max(res.maxM,Math.round(months*10)/10);res.maxItems=Math.max(res.maxItems,items)}\n  res.bad=[...new Set(res.bad)].slice(0,6);out[id]=res}\nreturn JSON.stringify(out)};return f(null)})()")
    import json as _j2
    r = _j2.loads(r)
    _demo = ['v2_seed','v2_bell','v2_lion','v2_imp','v2_angler','v2_ferry','v2_school','v2_mason']
    tales = {k:v for k,v in r.items() if k not in _demo}
    badt = {k:(v['maxM'],v['maxItems'],v['pauseGain'],v['stuck'],v['bad']) for k,v in tales.items() if v['maxM']>12.5 or v['maxItems']>1 or v['pauseGain'] or v['stuck'] or v['bad']}
    check(len(tales) >= 8 and not badt, f'故事線 {len(tales)} 則：修為 ≤ 約 12 個月、實物 ≤ 1、暫停零獎、不卡死、無亂碼 {badt}')
    r = ev("(()=>{closeModal();S.tn={};S.realm=1;S.stage=2;const e2=svSeg('v2_scroll',2),e3=svSeg('v2_scroll',3);tns('v2_scroll').s=1;const lab=e=>e.ch.filter(c=>!c.c||c.c()).map(c=>typeof c.t==='function'?c.t():c.t);const q1=lab(e2);tns('v2_scroll').s=2;const f1=lab(e3);S.realm=2;const f2=lab(e3);tns('v2_scroll').s=1;const q2=lab(e2);S.tn={};S.stRun=0;S.evT={};S.stNo={};S.stLast=0;S.stFu={};S.qyx={};for(const k in stIx().mist)if(k!=='v2_chain')S.tn[k]={s:9,x:1,f:'',h:[],m:0};S.realm=1;S.stage=1;const R0=Math.random;Math.random=()=>0;const ar=AREAS.find(a=>a.id==='mist');let o1=null;for(let i=0;i<5;i++){const x=svPick(ar);if(x){o1=x.tnId;break}}S.stage=2;let o2=null;for(let i=0;i<8;i++){const x=svPick(ar);if(x&&x.tnId==='v2_chain'){o2=x.tnId;break}}Math.random=R0;S.tn={};return {q1:q1.some(t=>/回頭/.test(t)),q2:q2.some(t=>/回頭/.test(t)),f1:f1.some(t=>/正面打倒/.test(t)),f2:f2.some(t=>/正面打倒/.test(t)),o1,o2}})()")
    check(not r['q1'] and r['q2'] and not r['f1'] and r['f2'] and r['o1'] != 'v2_chain' and r['o2'] == 'v2_chain', f'故事的築基選項煉氣看不到（含戰鬥選項）；斷崖鐵索煉氣後期才開頭 {r}')
    # V17.6.27-test.5：32 則故事走 choose() 不再被通用補益加獎；妖市第 3 段只記選擇、第 4 段才發一份
    r = ev(r"""(()=>{closeModal();const R0=Math.random;const A=AREAS.find(a=>a.id==='beast');const sr=showResult;let txt='';showResult=x=>{txt=x};
      const pick=(seg,lab)=>{const e=svSeg('v2_feast',seg);curEv=e;curArea=A;renderEvent();const j=e.ch.findIndex(c=>(!c.c||c.c())&&(typeof c.t==='function'?c.t():c.t).includes(lab));closeModal();Math.random=()=>.01;try{choose(j)}finally{Math.random=R0}closeModal();return j};
      const items=()=>Object.keys(S.bag).filter(k=>k!=='heal'&&S.bag[k]>0).map(k=>k+S.bag[k]).sort().join(',');
      const run=(q)=>{S.tn={};S.storyCompleted={};S.realm=3;S.stage=0;S.bag={};S.stones=100;S.xj=50;pick(1,'空手');pick(2,q?'打聽':'照規矩');const lb3=svSeg('v2_feast',3).ch.map(c=>typeof c.t==='function'?c.t():c.t).join('/');
        pick(3,'發光的礦石');const b3=items(),t3=txt;const L4=svSeg('v2_feast',4).ch.filter(c=>!c.c||c.c()).map(c=>typeof c.t==='function'?c.t():c.t);curEv=svSeg('v2_feast',4);curArea=A;renderEvent();closeModal();Math.random=()=>.01;try{choose(svSeg('v2_feast',4).ch.findIndex(c=>!c.c||c.c()))}finally{Math.random=R0}closeModal();
        return {lb3,b3,t3,L4,b4:items(),t4:txt,f:svSt('v2_feast').f}};
      const ok=run(false),q=run(true);
      /* test.4 舊檔：第 3 段已給過禮、只記 g */
      S.storyCompleted={};S.tn={v2_feast:{s:3,m:S.m,f:'g',x:0,h:[],d:0,v:0}};S.bag={copper:1};const L4o=svSeg('v2_feast',4).ch.filter(c=>!c.c||c.c()).map(c=>typeof c.t==='function'?c.t():c.t);
      curEv=svSeg('v2_feast',4);curArea=A;renderEvent();closeModal();Math.random=()=>.01;try{choose(svSeg('v2_feast',4).ch.findIndex(c=>!c.c||c.c()))}finally{Math.random=R0}closeModal();const old=items();
      /* 既有妖市偶遇的問候：守規矩又收禮才有 */
      const mk=EVENTS.find(e=>e.a==='beast'&&typeof e.t==='string'&&e.t.startsWith('山坳裡藏著一座妖市'));const hi=f=>{S.tn={v2_feast:{s:4,x:f===null?0:1,f:f||'',h:[]}};curEv=mk;curArea=A;renderEvent();const t=document.querySelector('#modal[open]')?.innerText||'';closeModal();curEv=null;return /守規矩的客人/.test(t)};
      const greet=[hi('gc'),hi('gh'),hi('gcq'),hi('n'),hi(null),mk.t.includes('守規矩')];showResult=sr;return {ok,q,L4o,old,greet}})()""")
    ok, q = r['ok'], r['q']
    check('發光的礦石' in ok['lb3'] and '夜明石' not in ok['lb3'] and ok['b3'] == '' and '赤銅' not in ok['t3'] and '機緣' not in ok['t3'] and ok['b4'] == 'copper1' and '機緣' not in ok['t4']
          and q['b3'] == '' and q['b4'] == 'copper1' and len(q['L4']) == 1 and len(ok['L4']) == 1, f'妖市夜宴第 3 段只記選擇、第 4 段才發赤銅一份（含探問主人），不再加凝元丹 {r}')
    check(r['L4o'] == ['向老狐狸道別'] and r['old'] == 'copper1' and r['greet'] == [True, True, False, False, False, False], f'妖市 test.4 舊檔可走完不重發；既有妖市偶遇只在守規矩收禮後多一句問候 {r}')
    # 台詞與分支對齊：河燈、老槐、援軍、停戰宴
    r = ev(r"""(()=>{closeModal();const T=(id,seg,f)=>{S.tn={[id]:{s:seg-1,x:0,f,h:[]}};const e=svSeg(id,seg);const L=e.ch.filter(c=>!c.c||c.c());return {t:typeof e.t==='function'?e.t():e.t,L:L.map(c=>typeof c.t==='function'?c.t():c.t),R:L.map(c=>{const s=JSON.stringify(S);Math.random=()=>.99;let x='';try{x=c.r()}catch(e){}S=JSON.parse(s);return x})}};
      const R0=Math.random;const lamp=['a','k','b','c'].map(f=>T('v2_lamp',4,f).t);const loc=T('v2_locust',4,'t');
      const rz3=T('v2_relief',3,'z'),rz4=T('v2_relief',4,'zd'),r3=T('v2_relief',3,''),r4=T('v2_relief',4,'d');const tr=T('v2_truce',3,'cp');Math.random=R0;
      return {lamp,loc:loc.R.join('|'),rz3:rz3.t+rz3.L.join('/')+rz3.R.join('/'),rz4:rz4.R.join('/'),r3:r3.L.join('/')+r3.R.join('/'),r4:r4.R.join('/'),tr:tr.L.join('/')}})()""")
    lp = r['lamp']
    check('河燈' in lp[0] and all('河燈' not in x for x in lp[1:]) and '揮手' in lp[1] and '拉縴' in lp[2] and '水漲' in lp[3], f'河燈祈願：只有標航道才說靠燈回航，看船／拉縴／等水漲各自合理 {lp}')
    check('凝露草' in r['loc'] and '槐花' in r['loc'], f'村口老槐：保留槐花畫面，明寫送凝露草 ×3 {r["loc"]}')
    check('臨時路線' in r['rz3'] and '照撤離順序' not in r['rz3'] and '照順序' not in r['rz3'] and '臨時路線' in r['rz4'] and '照順序' not in r['rz4']
          and '照撤離順序' in r['r3'] and '照順序' in r['r4'], f'援軍未到：沒定好順序時第 3、4 段都改說臨時路線 {r}')
    check('兩者相抵' in r['tr'] and '比較難談）' not in r['tr'].split('兩者相抵')[0][-8:], f'嶺中停戰宴：查清源頭＋偏向一方提示寫兩者相抵 {r["tr"]}')
    # 32 則全分支照玩家點選流程走（renderEvent → choose，打鬥照 endBattle），含存讀檔：另由工具窮舉
    import subprocess as _sp
    _o = _sp.run([sys.executable, str(Path(__file__).parent / 'tools' / 'story_choose_walk.py'), str(Path(__file__).parent.parent / 'index.html')], capture_output=True, text=True, timeout=1500).stdout.strip().splitlines()
    check(bool(_o) and _o[-1].startswith('全部 PASS 32 則'), f'32 則故事 choose() 全分支：原有實物或謝禮至多一份，額外只准一次結案材料、修為 ≤ 約 12 個月、名聲 ≤ +1、不解鎖物品、暫停零獎、存讀檔不重發 {[x[:160] for x in _o if not x.startswith("PASS")][:4]}')
    # V17.6.82：看過不再出、故事三條與保底、日常冷卻、奇遇後續、九幽輸了加勝算、界心可回頭、舊檔遷移
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),R0=Math.random,sr=showResult;showResult=()=>{};let sd=99;const rnd0=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};const A=id=>AREAS.find(a=>a.id===id);
      const V=A('valley'),lab=c=>typeof c.t==='function'?c.t():c.t,out={};const reset=()=>{for(const k of ['evDone','evSeen','evT','evK','evN','tn','stRun','stFu','qyx','stNo','stLast','jyFail'])delete S[k];S.realm=1;S.stage=1;S.inj=0;S.dead=false;S.m=1200;S.day=0;S.recent=[];S.stones=9999;S.flags={};S.fame=0;S.karma=0;S.demon=0;S.xj=50;S.bag={}};
      /* 舊檔：看過的單次算經歷過，日常不算 */
      reset();const one=EVENTS.find(e=>e.a==='valley'&&evCls(e)==='o'),day=EVENTS.find(e=>e.a==='valley'&&evCls(e)==='r');S.evSeen={[one.id]:2,[day.id]:3};evInit();out.mig=[!!S.evDone[one.id],!!S.evDone[day.id]];
      const old=JSON.parse(JSON.stringify(S));S=old;out.keep=!!S.evDone[one.id];
      /* 打開不算、做完選擇才算；改日再來不算但隔二十趟 */
      reset();curArea=V;curEv=one;evMark(one);out.open=!!S.evDone?.[one.id];choose(one.ch.findIndex(c=>!c.c||c.c()),true);closeModal();out.done=!!S.evDone[one.id];
      const cave=EVENTS.find(e=>e.id==='jx_1o3ah58');S.realm=2;curEv=cave;curArea=V;choose(cave.ch.findIndex(c=>/改日再來/.test(lab(c))),true);closeModal();out.later=[!!S.evDone[cave.id],S.evK[cave.id]!=null];
      /* 200 趟：單次與奇遇不重複、同一則日常隔 20 趟、非當前續章最多連三趟 */
      reset();Math.random=rnd0;S.realm=2;const seen={},last={};let rep=0,near=0,run=0,maxrun=0,hold=0,none=0;
      for(let i=1;i<=200;i++){S.m++;S.dead=false;S.inj=0;const q=rnd0()<.12?qyPick(V):null,e=q||pickEvent(V);if(!e){none++;continue}if(e.echoId)continue;
        evTripMark(V,e);curArea=V;curEv=e;evMark(e);const c=evCls(e);if(c==='o'&&e.id!=='jx_1o3ah58'){if(seen[e.id])rep++;seen[e.id]=1}if(c==='r'||c==='s'){if(last[e.id]&&i-last[e.id]<20)near++;last[e.id]=i}
        run=e.tnId||e.fu?run+1:0;
        const next=e.tnSeg>1&&S.evT.valley.thread===e.tnId&&S.tn?.[e.tnId]?.s===e.tnSeg-1;
        if(!next)maxrun=Math.max(maxrun,run);hold=Math.max(hold,stList(V).filter(x=>x.hold).length);
        const L=e.ch.map((c,j)=>[c,j]).filter(([c])=>!c.c||c.c());const id=S;choose(L[0][1],true);closeModal();S.realm=2;S.stage=1;S.stones=9999}
      out.loop={rep,near,maxrun,hold,none};
      /* 全部看完：仍有事件、奇遇池空了改抽一般 */
      reset();S.qyx={};EVENTS.forEach(e=>{if('oq'.includes(evCls(e)||'-'))(S.evDone??={})[e.id]=1});out.dry=[qyPick(V)==null,qyPool(A('lake')).length>0,!!pickEvent(V)];
      /* 三則奇遇的後續：時間到才排進來，做完不再出 */
      const Q=(id,k,v,m)=>{reset();S.qyx={[k]:{v,m:S.m}};const e=EVENTS.find(x=>x.id===id),r0=stReady(V).some(x=>x.id===id);S.m+=m;const r1=stReady(V).some(x=>x.id===id);const L=e.ch.filter(c=>!c.c||c.c());const t=e.t;curEv=e;curArea=V;choose(e.ch.indexOf(L[0]),true);closeModal();return [r0,r1,L.length,stReady(V).some(x=>x.id===id),/undefined|NaN/.test(t)]};
      out.fu=[Q('qx_monkey_b','monkey','friend',18),Q('qx_monkey_b','monkey','cheat',18),Q('qx_wine_b','wine','bury',360),Q('qx_wine_b','wine','ask',360),Q('qx_shop_b','shop','pride',60),Q('qx_shop_b','shop','regret',60)];
      out.fuNo=(()=>{reset();S.qyx={monkey:{v:'lose',m:0},wine:{v:'take',m:0},shop:{v:'tea',m:0}};return stReady(V).filter(x=>/^qx_/.test(x.id)).length})();
      Math.random=R0;S=S1;showResult=sr;closeModal();return out})()""")
    check(r['mig'] == [True, False] and r['keep'] and not r['open'] and r['done'] and r['later'] == [False, True], f'舊檔看過的單次算經歷過；做完選擇才記；「改日再來」不算完成但會隔開 {r}')
    check(r['loop']['rep'] == 0 and r['loop']['near'] == 0 and r['loop']['maxrun'] <= 3 and r['loop']['none'] == 0, f"百草谷連走 200 趟：單次、奇遇不重複，同一則日常隔 20 趟，非當前續章最多連三趟、等待中另計 {r['loop']}")
    check(r['dry'] == [True, True, True], f"全部看完仍有事件可抽；一般奇遇抽空改走一般事件，墜星湖可回頭 {r['dry']}")
    check(all(x == [False, True, 2, False, False] for x in r['fu']) and r['fuNo'] == 0, f"三則奇遇的後續：時間到才出、兩個選項、做完不再出；沒有後續的選擇不出 {r['fu']}")
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),out={};S.realm=6;S.stage=1;S.jyFail={};const J={id:'jiuyou',n:'九幽界域'};curArea=J;const e=EVENTS.find(x=>x.a==='jiuyou'&&x.ch.some(c=>/勝算/.test(typeof c.t==='function'?c.t():c.t)));curEv=e;
      const fe={e:lvl()+14,el:''},W=n=>{S.jyFail={[e.id]:n};return btReal(fe)};const L=[0,1,2,3,4,5,9].map(n=>W(n).win);out.L=L;const w=W(2);out.sim=Math.round(btSim({p:w.p,mul:skill()[1]*(hasT('fight')?1.3:1),e:100,atk:w.atk},4000,7));out.shown=w.win;
      W(2);startBattle(0,fe);out.bt=[Math.round(BT.sp*100),+BT.p.toFixed(4)===+w.p.toFixed(4)];BT=null;closeModal();
      const easy={e:lvl()-3,el:''};S.jyFail={};const a=btReal(easy).win;S.jyFail={[e.id]:5};out.easy=[a,btReal(easy).win];curArea=AREAS[0];S.jyFail={[e.id]:5};out.other=btReal(fe).win===L[0];curArea=J;
      S.jyFail={};evSettle(e,'x',false);evSettle(e,'x',false);const f=S.jyFail[e.id];evSettle(e,'x',true);out.cnt=[f,S.jyFail[e.id]??0];
      S.flags={jyHeart2:'n',jyRepel:1};S.tn={jy_jiexin:{s:3,x:1,m:0,f:'',h:[]}};out.re=[jyReopen(),S.tn.jy_jiexin.s,S.tn.jy_jiexin.x,jyReopen()];S.flags.jyHeart2='t';S.tn.jy_jiexin={s:3,x:1};out.re2=jyReopen();
      S=S1;curEv=null;return out})()""")
    L = r['L']
    check(L == sorted(L) and L[0] < 20 and abs(L[1]-min(35, L[0]+5)) <= 1 and abs(L[2]-min(35, L[0]+10)) <= 1 and 33 <= L[-1] <= 36 and abs(r['sim']-r['shown']) <= 3 and r['bt'] == [r['shown'], True], f'九幽輸一次加 5%、最多加到 35%，顯示與手動戰鬥推演、速戰速決一致 {r}')
    check(r['easy'][0] == r['easy'][1] and r['other'] and r['cnt'] == [2, 0], f'本來就高的不動、九幽以外不受影響、打贏歸零 {r}')
    check(r['re'] == [True, 2, 0, False] and not r['re2'], f'界心沒動就打退九幽之主：最後一段再開；已了斷的不重開 {r}')
    # V17.6.83：奇遇選擇不再和清心丹共用欄位、27 則境界奇遇、拒絕最多再問一次、同地不連三趟、等待的故事輪流
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),R0=Math.random,sr=showResult;showResult=()=>{};const V=AREAS.find(a=>a.id==='valley'),M=AREAS.find(a=>a.id==='mist'),out={},lab=c=>typeof c.t==='function'?c.t():c.t;
      const reset=(rl=2)=>{for(const k of ['evDone','evSeen','evT','evK','evN','tn','stRun','stFu','qyx','stNo','stLast'])delete S[k];S.realm=rl;S.stage=1;S.inj=0;S.dead=false;S.age=600;S.lifeB=0;S.m=1200;S.day=0;S.recent=[];S.stones=99999;S.flags={};S.fame=5;S.karma=0;S.demon=0;S.xj=40;S.xw=100;S.echoBook={};S.bag={heal:3,calm:1};S.qx=0;S.ins=0};
      /* 清心丹欄位互不影響 */
      reset();const ch0=chance();const mk=EVENTS.find(e=>e.id==='qx_monkey');qyPool(V);curArea=V;curEv=mk;choose(3,true);S.xj=40;S.demon=0;out.sep=[S.qyx.monkey.v,S.qx,chance()===ch0];S.qx=0;S.m+=18;out.sep.push(stReady(V).some(x=>x.id==='qx_monkey_b'));
      /* 舊檔：遇過但沒記到選擇的可以再遇；誤存成物件的搬走 */
      reset();S.evDone={qx_monkey:1,qx_shop:1};S.qx=0;evInit();out.mig=[!S.evDone.qx_monkey,!S.evDone.qx_shop];reset();S.evDone={qx_wine:1};S.qx={wine:{v:'bury',m:0}};evInit();out.mig.push(S.evDone.qx_wine===1,S.qx===0,S.qyx.wine.v==='bury');
      /* 境界開放：每境界新開幾則 */
      out.open=[1,2,3,4,5,6].map(rl=>{reset(rl);return qyPool(V).filter(e=>/^qz_/.test(e.id)).length});
      /* 每則每個選項各走成功與失敗：無空白、無錯誤，至少兩個可選 */
      const bad=[];let n=0;for(const e of EVENTS.filter(e=>/^qz_/.test(e.id)))for(let j=0;j<e.ch.length;j++)for(const v of [.01,.99])for(const key of e.fu?Object.keys({plant:1,talk:1,reply:1,work:1,eat:1,stand:1,pose:1,fox:1,learn:1,jade:1,fair:1,carry:1,tell:1,find:1,look:1,truth:1,lie:1,spring:1,home:1,friend:1,man:1,hair:1}):['']){
        reset(6);S.qyx={};if(key){for(const k of ['radish','teacher','letter','shrine','exam','song','mount','seed','boat','mend'])S.qyx[k]={v:key,m:0};if(!okEv(e))continue}
        const L=e.ch.filter(c=>!c.c||c.c());if(L.length<2)bad.push(e.id+key+'選項少於2');const c=e.ch[j];if(c.c&&!c.c())continue;Math.random=()=>v;let t='';try{t=lab(c)+e.t+c.r()}catch(x){t='ERR'+x}Math.random=R0;n++;if(!t||/undefined|NaN|ERR|\[object/.test(t))bad.push(e.id+j+t.slice(-60));if(!Number.isFinite(S.xj+S.stones+S.karma+S.xw+S.fame+(S.demon||0)))bad.push(e.id+j+'數值')}
      out.bad=bad;out.n=n;
      /* 每個會留記錄的選擇都等得到後續 */
      const keys={};for(const e of EVENTS.filter(e=>/^qz_/.test(e.id)&&e.a==='qiyu'))for(let j=0;j<e.ch.length;j++)for(const v of [.01,.99]){reset(6);S.qyx={};Math.random=()=>v;e.ch[j].r();Math.random=R0;for(const k in S.qyx)(keys[k]??=new Set()).add(S.qyx[k].v)}
      const miss=[];for(const k in keys)for(const v of keys[k]){reset(6);S.qyx={[k]:{v,m:S.m-2000}};if(!EVENTS.some(e=>e.fu&&okEv(e)))miss.push(k+v)}out.noFu=miss.sort();
      /* 還果子 */
      const mb=EVENTS.find(e=>e.id==='qx_monkey_b');reset(3);S.qyx={monkey:{v:'cheat',m:0,f:'ginseng'}};S.bag={ginseng:5};const l1=lab(mb.ch[3]);mb.ch[3].r();out.fruit=[/×3/.test(l1),pqCount('ginseng')];S.bag={};out.fruit.push(/已經沒了/.test(lab(mb.ch[3])),/攤開兩手/.test(mb.ch[3].r()));
      /* 拒絕開頭：隔 20 趟、兩次就收；主線不收 */
      reset(5);const E=AREAS.concat(TOURS).find(a=>a.id==='east'),x1=EVENTS.find(e=>e.id==='tn_xs_xh_1');for(const id in stIx().east)if(id!=='xs_xh')S.tn={...S.tn,[id]:{s:9,x:1,f:'',h:[],m:0}};Math.random=()=>0;const can=()=>stOpen(E)?.id==='tn_xs_xh_1';const no=()=>{Math.random=R0;curArea=E;curEv=x1;choose(1,true);closeModal();Math.random=()=>0};S.evN=100;
      out.no=[can()];no();out.no.push(can());S.m+=12;S.evN=118;out.no.push(can());S.evN=120;out.no.push(can());no();S.m+=12;S.evN=900;out.no.push(can());x1.pri=1;out.no.push(can());x1.pri=0;Math.random=R0;
      /* 三條同時到期：連續三次有機會就各輪到一次 */
      reset(2);const ids=Object.keys(stIx().valley).filter(id=>stIx().valley[id][2]&&!stIx().valley[id][1].sv2).filter(id=>{S.tn={[id]:{s:1,x:0,f:'abcdefg',h:['a'],m:-999}};return stReady(V).some(x=>x.id===id)}).slice(0,3);S.tn={};ids.forEach((id,i)=>S.tn[id]={s:1,x:0,f:'abcdefg',h:['a'],m:-999+i,v:0});Math.random=()=>.4;const seq=[];for(let i=0;i<3;i++){const e=svPick(V);seq.push(e&&e.tnId);if(e)S.tn[e.tnId].x=1}Math.random=R0;out.rr=[ids.length,new Set(seq).size,seq.includes(null)];
      /* 兩地輪流走，同一地點連三趟後只許當前續章接著出；同日再訪也算一趟 */
      reset(2);S.xj=60;let sd=7;Math.random=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};let mx=0,nst=0;const run={};for(let i=0;i<300;i++){S.m+=1;S.dead=false;S.inj=0;S.age=600;S.realm=2;S.stones=9999;S.storyFollow=null;const a=i%2?V:M,e=pickEvent(a);if(!e)continue;if(e.echoId){run[a.id]=0;evTripMark(a,{id:'echo',a:'_echo',w:0});continue}if(e.tnId)nst++;evTripMark(a,e);curArea=a;curEv=e;run[a.id]=e.tnId||e.fu?(run[a.id]||0)+1:0;if(!(e.tnSeg>1&&S.evT[a.id].thread===e.tnId&&S.tn?.[e.tnId]?.s===e.tnSeg-1))mx=Math.max(mx,run[a.id]);const L=e.ch.map((c,j)=>[c,j]).filter(([c])=>!c.c||c.c());choose(L[0][1],true);closeModal()}out.mx=mx;out.nst=nst;
      reset(2);const s1=EVENTS.find(e=>e.tnId&&e.a==='mist'&&e.tnSeg===1),s2=EVENTS.find(e=>e.tnId===s1.tnId&&e.tnSeg===2);evTripMark(M,s1);evTripMark(M,s2);out.same=[S.evT.mist.n,S.evT.mist.sr];S.m++;evTripMark(M,s2);out.same.push(S.evT.mist.n);
      Math.random=R0;S=S1;curEv=null;showResult=sr;closeModal();return out})()""")
    check(r['sep'] == ['friend', 0, True, True] and all(r['mig']), f"奇遇選擇存得住、不影響衝關成功率，清心丹歸零後後續照出；舊檔可補遇 {r['sep']} {r['mig']}")
    check(r['open'] == [4, 8, 12, 17, 22, 27] and not r['bad'] and r['n'] > 200, f"27 則奇遇隨境界開放、每個選項成功與失敗都正常 {r['open']} {r['n']} {r['bad'][:5]}")
    check(r['noFu'] == ['letterback', 'letterfind'], f"有後續的選擇都等得到後續（退信、找人本來就沒有） {r['noFu']}")
    check(r['fruit'] == [True, 2, True, True], f"還果子真的扣，沒了就換說法 {r['fruit']}")
    check(r['no'] == [True, False, False, True, False, True], f"故事開頭拒絕：隔 20 趟再問一次，兩次就不再出，主線除外 {r['no']}")
    check(r['rr'] == [3, 3, False] and r['mx'] <= 3 and r['nst'] > 40 and r['same'] == [2, 2, 3], f"三條同時到期連三次輪完；連三趟後只有當前線能接續，當日再訪也另算一趟 {r['rr']} {r['mx']} {r['same']} 故事 {r['nst']} 趟")
    # V17.6.84：同一地點連兩趟故事類、或連三趟沒有一般探索與戰鬥就換場；行囊全部頁；收起未學會
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),R0=Math.random,sr=showResult,md=modal;let sd=21;Math.random=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};let cur=null;const se=showEvent;showEvent=function(a,e){evTripMark(a,e);cur=e;curEv=e;curArea=a;evMark(e)};showResult=()=>{};const cs=continueStory;continueStory=()=>{};
      const out={};for(const id of ['valley','mist','lake','east'])for(const rl of [2,5]){const i=AREAS.findIndex(a=>a.id===id),t=TOURS.findIndex(a=>a.id===id),ok0=AREAS[i]?.ok;if(i>=0)AREAS[i].ok=()=>true;for(const k of ['evDone','evSeen','evT','evK','evN','stRun','stFu','qyx','stNo','stLast'])delete S[k];S.tn={};S.echoBook={};S.recent=[];S.flags={explored:1};S.bag={};S.m=1200;S.mo={next:1e9};let hv=0,nr=0,H=0,N=0,near=0,p=0;const last={};
        for(let n=1;n<=150;n++){S.realm=rl;S.stage=1;S.dead=false;S.inj=0;S.age=600;S.xj=60;S.demon=0;S.stones=9999;S.storyFollow=null;S.pendJ=null;cur=null;i>=0?explore(i):tourGo(t);const e=cur;if(!e)continue;const pl=evPlain(e),big=e.tnId||e.fu||e.pri||String(e.a).startsWith('qiyu');hv=!pl&&big?hv+1:0;nr=pl?0:nr+1;p+=pl;
          const follow=id!=='lake'&&e.tnSeg>1&&S.evT[id]?.thread===e.tnId&&S.tn?.[e.tnId]?.s===e.tnSeg-1;
          if(!follow){H=Math.max(H,hv);N=Math.max(N,nr)}if('rs'.includes(evCls(e)||'-')){if(last[e.id]&&n-last[e.id]<20)near++;last[e.id]=n}
          const L=e.ch.map((c,j)=>[c,j]).filter(([c])=>!c.c||c.c());if(L.length)choose(L[0][1],true)}
        out[id+rl]=[H,N,near,p>30];if(i>=0)AREAS[i].ok=ok0}
      showEvent=se;showResult=sr;continueStory=cs;Math.random=R0;S=S1;curEv=null;closeModal();return out})()""")
    check(all(v[0] <= (2 if k.startswith('lake') else 3) and v[1] <= 3 and v[3] for k,v in r.items()) and all(v[2] == 0 for k, v in r.items() if not k.startswith('lake')), f'真實歷練入口連走 150 趟：同一故事到期續章之外最多連三趟，湖中最多兩趟、沒有一般探索與戰鬥最多三趟、日常仍隔 20 趟 {r}')
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),h0=h2On;h2On=true;delete S.unl;S.bag={heal:2,herb:5,iron:3,fz1:1};bagModal();const c=$('card'),tab=()=>c.querySelector('.tabs .on')?.textContent,n=()=>c.querySelectorAll('.items li').length;const a=[tab(),n()];OH.pgbag('mat');const b=[tab(),n()];OH.pgbag('all');const d=[tab(),n(),c.querySelectorAll('[data-m=use]').length>0];closeModal();S.bag={heal:1};bagModal();const o=[c.querySelectorAll('.tabs button').length,n()];closeModal();bagOpenCats.add('ore');S.bag={heal:2,iron:3};bagModal();const q=tab();closeModal();
      S.alch.fang=[];S.realm=2;const li=RECIPES.findIndex(r=>rLock(r)&&!r.cure);pgAll=true;alSel=li;OH.pgall();const z=[pgAll,rLock(RECIPES[alSel]),c.querySelector('.pg-chips .on')?.classList.contains('locked')];closeModal();
      S.tal.known=[TAL[0].id];pgAllT=true;FUS.sel=TAL[TAL.length-1].id;OH.pgallt();const y=FUS.sel===TAL[0].id;S=S1;closeModal();h2On=h0;return {a,b,d,o,q,z,y}})()""")
    check(r['a'] == ['全部', 4] and r['b'][1] == 1 and r['d'] == ['全部', 4, True] and r['o'] == [1, 1] and r['q'].startswith('礦材'), f'行囊預設全部、分類照舊、指定分類入口照舊 {r}')
    check(r['z'] == [False, False, False] and r['y'], f'收起未學會的丹方與符，改選學會的 {r}')
    # V17.6.84：test.78／79 的存檔若把奇遇選擇存成物件，讀檔當下就要搬走，衝關成功率不能是 NaN
    r = ev(r"""(()=>{closeModal();const S1=JSON.parse(JSON.stringify(S)),o=JSON.parse(JSON.stringify(S));o.realm=2;o.stage=3;o.evDone={qx_monkey:1,qx_shop:1};delete o.qyx;o.qx={monkey:{v:'friend',m:0}};loadSave(o);const c=chance(),out=[Number.isFinite(c),S.qx,S.qyx.monkey.v,S.evDone.qx_monkey,!S.evDone.qx_shop];loadSave(S1);closeModal();return out})()""")
    check(r == [True, 0, 'friend', 1, True], f'舊檔讀進來還沒歷練就衝關：成功率正常、奇遇選擇保留 {r}')
    # V17.6.85：兩地計趟同一套；制符空狀態；坐化先確認
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),out={};const P=EVENTS.find(e=>e.mat&&(e.a==='any'||e.a==='valley'))||EVENTS.find(e=>evCls(e)==='r');for(const id of ['valley','east']){const A=AREAS.find(a=>a.id===id)||{...TOURS.find(a=>a.id===id),tour:1},st=Object.values(stIx()[id]).map(g=>g[1]).slice(0,3);delete S.evT;S.stLast=0;S.stRun=0;const L=[];S.m+=1;evTripMark(A,P);L.push(evRest(A));S.m+=1;evTripMark(A,st[0]);L.push(evRest(A));S.m+=1;evTripMark(A,st[1]);L.push(evRest(A));S.m+=1;evTripMark(A,st[2]);L.push(evRest(A));S.m+=1;evTripMark(A,P);L.push(evRest(A));out[id]=L}S=S1;return out})()""")
    check(r['valley'] == r['east'] == [False, False, False, True, False], f'一般→故事→故事→故事之後強制換場，再走一趟一般就歸零；百草谷與清河渡口相同 {r}')
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),h0=h2On;h2On=true;delete S.unl;S.realm=2;S.bag={fz1:5,fz2:5,ink:5};pgAllT=false;const c=$('card'),q=()=>[!!c.querySelector('[data-empty=tal]'),c.querySelector('.pg-chips .on')?.dataset.id||'',!!c.querySelector('[data-m=draw]')?.disabled];const out={};
      S.tal.known=[];talModal();out.open=q();OH.pgallt();out.exp=q();OH.fusel(TAL[7].id);out.pick=q();OH.pgallt();out.col=q();closeModal();
      S.tal.known=[TAL[2].id];S.realm=6;talModal();out.kn=q();OH.pgallt();OH.fusel(TAL[7].id);out.kp=q();OH.pgallt();out.kc=q();OH.fusel(TAL[8].id);closeModal();talModal();out.re=q();closeModal();S=S1;h2On=h0;return [out,TAL[7].id,TAL[2].id]})()""")
    o, t7, t2 = r
    check(o['open'] == [True, '', True] and o['exp'] == [True, '', True] and o['pick'] == [False, t7, True] and o['col'] == [True, '', True], f'一張符都沒學會：顯示空狀態，點開才看，收起回到空狀態 {o}')
    check(o['kn'][:2] == [False, t2] and o['kp'][1] == t7 and o['kc'][:2] == [False, t2] and o['re'][1] == t2, f'有學會的符：收起、重開都改選學會的 {o}')
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),b=JSON.stringify(S),out=[];S.jyPend=1;endShow('<h3>結局</h3><p>測試</p><div class="row"><button data-m="jystay">留</button><button data-m="yuanask">坐化</button></div>');OH.yuanask();out.push(!S.dead,/無法復原/.test($('card').innerText));OH.yuanno();out.push(!S.dead,!!S.jyPend,!!$('card').querySelector('[data-m=jystay]'));OH.yuanask();OH.yuanman();out.push(S.dead);S=S1;closeModal();save();render();return out})()""")
    check(r == [True]*6, f'結局坐化先確認，再想想不變，確定才坐化 {r}')
    # V17.6.86：故事前後一致、相似事件一世一則、過客開場、材料文字
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),o={};const seg=(id,n)=>EVENTS.find(e=>e.tnId===id&&e.tnSeg===n),T=(id,n)=>gx(seg(id,n).t);S.sex='m';S.realm=5;S.m=3000;S.flags={};S.qyx={};
      o.gap=[seg('en_zhou',2).tnGap,seg('en_zhou',4).tnGap,seg('en_xiaoyan',4).tnGap,seg('en_sun',4).tnGap,seg('en_feng',4).tnGap];
      S.tn={};o.a=[/在查鹽幫/.test(T('en_feng',3)),/小燕/.test(T('en_cheng',3)),/鹽幫的帳本/.test(T('en_afu',2))];S.tn={em_salt:{s:5,x:1,f:'i',h:[]},en_xiaoyan:{s:3,x:0,f:'ac',h:[]}};o.b=[/餘黨/.test(T('en_feng',3)),/小燕/.test(T('en_cheng',3)),/舊帳/.test(T('en_afu',2))];
      o.off=[1,2,3,4,5].map(n=>T('em_salt',n)+seg('em_salt',n).ch.map(c=>{try{return typeof c.t==='function'?c.t():c.t}catch(e){return ''}}).join('')).join('').includes('縣令');o.raw=EVENTS.filter(e=>e.a==='east'||e.a==='valley').some(e=>/⟪|⟦/.test(gx(evTx(e))));
      /* 萬年藥王 */
      const y=EVENTS.find(e=>e.id==='tv_valley_1'),w=seg('gs_yaowang',1);S.tn={};o.y=[okEv(y),okEv(w)];y.ch[1].r();o.y.push(okEv(w));S.flags={};S.tn={gs_yaowang:{s:1,x:0,f:'',h:[],m:0}};o.y.push(okEv(y));
      /* 相似事件 */
      S.tn={};S.evDone={};const g=EV_SAME[1],E=id=>EVENTS.find(e=>e.id===id);o.tw=[g.map(id=>evDone(E(id)))];S.evDone[g[0]]=1;o.tw.push(g.map(id=>evDone(E(id))));o.ret=EV_RETIRE.every(id=>E(id)&&!(E(id).w>0))&&EV_SAME.flat().every(id=>E(id));
      /* 過客：同一次見面重建文字不變；相鄰兩次開頭不同 */
      S.wn={};let bad=0,n=0;const heads=new Set();for(const a in WN)for(const p of WN[a]){const x=wnEvent({id:a},p.id).t;if(x!==wnEvent({id:a},p.id).t||!x.includes(p.n)||/undefined|NaN/.test(x))bad++;heads.add(x.split('\n')[0]);const s=S.wn[p.id];let pv='';for(let k=1;k<=5;k++){s.k=k;s.m=S.m-k*30;s.q=[0,1,2,1.5,0][k-1];s.f=30;const t=wnEvent({id:a},p.id).t;if(/undefined|NaN/.test(t)||t===pv||t.split('\n')[0]===pv.split('\n')[0])bad++;pv=t;n++}}o.wn=[bad,heads.size,n];
      const nm=Object.values(WN).flat().map(p=>p.n),st=Object.values(TNP).filter(t=>t.a!=='sect').map(t=>t.n);o.same=nm.filter(x=>st.includes(x));
      const M=EVENTS.filter(e=>e.mat);o.mat=[M.length,new Set(M.map(e=>e.t)).size];S=S1;closeModal();return o})()""")
    check(r['gap'] == [36, 240, 120, 120, 120], f"內文寫幾年，就真的隔幾年 {r['gap']}")
    check(r['a'] == [True, False, True] and r['b'] == [True, True, True] and not r['off'] and not r['raw'], f"鹽幫、馮正、阿福、小燕、程英互相對得上；收錢的不是縣令；沒有露出標記 {r['a']} {r['b']}")
    check(r['y'] == [True, True, False, False], f"萬年藥王只有一株：採了就沒有後面的故事，枯了也不會再遇到完好的 {r['y']}")
    check(not any(r['tw'][0]) and all(r['tw'][1]) and r['ret'], f"太像的事件一世只遇一則 {r['tw']}")
    check(r['wn'][0] == 0 and r['wn'][1] >= 45 and not r['same'], f"過客開場重建不變、相鄰兩次不同、不和故事人物撞名 {r['wn']} {r['same']}")
    check(r['mat'] == [400, 400], f"材料事件 400 則都不同句 {r['mat']}")
    # V17.6.87：築基、元嬰新內容，獎勵按本階給，分批開放
    r = ev(r"""(()=>{closeModal();const S1=structuredClone(S),o={},R0=Math.random;const seg=(id,n)=>EVENTS.find(e=>e.tnId===id&&e.tnSeg===n),set=(r,s)=>{S.realm=r;S.stage=s;S.xw=0;S.base=0;S.ins=0;S.inj=0;S.tn={};S.m=3000};
      evInit();const ids=Object.keys(RT_STAGE);o.gate=ids.map(id=>{const [r,s]=RT_STAGE[id],e=seg(id,1);set(r,s);const a=e.c();if(s)set(r,s-1);else set(r-1,3);return a&&!e.c()});
      set(2,0);tvFx('pct5');o.pct=[S.xw,need()*.05];set(2,3);S.xw=need();tvFx('pct7');tvFx('pct3');o.neck=[S.base,S.ins,S.xw<=need()];S.base=10;tvFx('pct7');o.neck.push(S.base,S.ins);
      const E=EVENTS.filter(e=>e.a==='east'&&e.op);set(1,0);o.east=[E.length>60,E.filter(e=>e.c()).length];set(3,3);o.st=E.filter(e=>e.tnSeg).every(e=>e.c());
      /* 已經開始的舊故事不受開放限制 */
      set(1,0);const t=E.find(e=>e.tnSeg);S.tn={[t.tnId]:{s:1,x:0,f:'',h:[],m:0}};o.on=seg(t.tnId,2).c();
      o.end=ids.map(id=>[1,2,3,4].every(n=>seg(id,n).ch.every(c=>{set(RT_STAGE[id][0],1);S.stones=9999;S.wx=S.gg=5;S.xj=50;return !/undefined|NaN|pct|⟦|«/.test(gx(c.r()))&&S.xw>0})));
      Math.random=R0;S=S1;closeModal();return o})()""")
    check(all(r['gate']), f"新故事到了指定小境界才開放 {r['gate']}")
    check(r['pct'][0] == r['pct'][1] and r['neck'] == [1, 3, True, 10, 10], f"獎勵給本階修為的固定比例；瓶頸時改給根基或衝關，不浪費 {r['pct']} {r['neck']}")
    check(r['east'] == [True, 0] and r['st'] and r['on'], f"渡口舊內容分批開放，金丹全開；已開始的照常接 {r['east']} {r['st']} {r['on']}")
    check(all(r['end']), f"新故事每一段、每一個選項都有修為進展，沒有壞字 {r['end']}")
    # V17.6.82-test.79：sw.js、頁尾版本、測試版號三處要一致（test.78 漏改畫面上的測試版號）
    import re as _re, pathlib as _pl
    _root = _pl.Path(__file__).resolve().parents[1]; _sw = (_root/'sw.js').read_text(encoding='utf8'); _ht = (_root/'index.html').read_text(encoding='utf8')
    _v = [_re.search(r"jiuxiao-pwa-v([\d.]+)'", _sw)[1], _re.search(r"'(-test\.\d+)'", _sw)[1]]
    _w = [_re.search(r'jx-release">V([\d.]+)<', _ht)[1], _re.search(r'--jx-test:"(-test\.\d+)"', _ht)[1]]
    check(_v == _w, f'快取名稱與畫面上的版本號、測試版號一致 {_v} {_w}')
    # V17.6.105-test.102。四個離開與親情案例，實際手機抽選和重開另見 supply_choices.py。
    slots = ev("""['tv_east_mo3','tv_home_34','tv_home_yao10','一隊押送糧草的士兵陷',
                   'tv_east_mo12','tv_east_mo13'].map(id=>tripSupplyChoices.get(id))""")
    check(slots == [[0, 1], [0, 1], [], [0], [1], [0, 1, 2]],
          '快步離開、繞過去、母親往事與起身離開不補物，完成救援才離開仍可補物')
    # V17.6.106-test.103。前段失手後核對實際結果，既有三階妖丹由故事本身發放。
    slots = ev("""['tv_east_yao3','tv_home_yao12','tn_v2_storm_4','tn_v2_turtle_4','tn_v2_recipe_4',
                   'tn_v2_seed_4','tn_v2_salvage_4','tv_north_yao13','tn_v2_chain_4','tn_v2_escort_4']
                   .map(id=>tripSupplyChoices.get(id))""")
    check(slots == [[], [], [], [0, 1], [0, 1, 3], [0, 1], [0, 1], [0], [0, 1, 2], [0, 1, 2, 3, 4]],
          '身世回憶、未解網、試配失敗與半途接應不加物，受傷仍修好鐵索或守住村子可補')
    ends = ev("""(()=>{const old=S.tn;try{
        return ['a','fa','w','fw','m','fm','t','ft'].map(f=>{
          S.tn={v2_storm:{s:3,f}};
          const step=svSeg('v2_storm',3),end=svSeg('v2_storm',4);
          return [step.ch[0].t().includes('從半山接應'),end.ch.flatMap((c,j)=>c.c()?[j]:[])];
        })
    }finally{S.tn=old}})()""")
    check(ends == [[bool(i % 2), [j]] for i, j in enumerate([0, 4, 3, 3, 1, 1, 2, 2])],
          '雷雨夜護妖的八種舊旗標各對應唯一結局，先前守路失敗只能從半山接應')
    # V17.6.107-test.104。正文只寫妖丹，test.136 凡塵舊檔以實際入袋為準，另驗境界提階規則仍保留。
    tiers = ev("""(()=>{const old=[S,curArea,curEv],out=[];try{
      curArea=AREAS.find(a=>a.id==='beast');curEv=svSeg('v2_storm',4);
      for(const realm of [4,5,6])for(const f of ['a','t','ft']){
        S=Object.assign(newChar('聽雨'),{realm,stage:3,bag:{},tn:{v2_storm:{s:3,m:3,x:0,f,h:[]}}});
        const text=curEv.ch.find(c=>c.c()).r(),item='core3';
        out.push([text.split('\\n')[0].includes('一枚妖丹'),text.includes('得到'+ITEMS[item].n+'。'),S.bag,fxLift('i:core3')]);
      }
      return out;
    }finally{[S,curArea,curEv]=old}})()""")
    check(tiers == [[True, True, {'core3': 1}, 'i:'+item] for item in ('core3', 'core4', 'core4') for _ in range(3)],
          '雷雨夜護妖的護送與奪囊正文不寫死階級，三境結算行與背包一致')
    # test.108：使用原始分支文字確認多句前情與正文只會出現一次。
    recap=ev(r'''(()=>{const old=S;try{
      S=newChar('雲霓');S.m=48;const out=[];
      for(const f of ['a','b','ac','bd']){
        const id='nt_north_g144',e=svSeg(id,f.length+1);
        S.tn={[id]:{s:f.length,m:12,x:0,f,h:[]}};
        const body=gx(e.t),first=body.split('\n')[0],rest=body.slice(first.length).trimStart();
        S.tn[id].h.push(first.slice(0,60));
        const prev=tripRecap(TOURS.find(x=>x.id==='north'),e);
        const [shown,next]=storyDisplay(prev,body);
        out.push(shown==='3 年前，'+first&&next===rest&&!!rest);
      }
      return out;
    }finally{S=old}})()''')
    check(all(recap),f'風箏上的村名：四個分支保留時間與新段落、相同前情只顯示一次 {recap}')
    check(ev(r'''[storyDisplay('上回，信還在。','信還在他手上。'),storyDisplay('船已到。','船已到。'),
                storyDisplay('你回到渡口。\n靈石+10','你回到渡口。河面起霧了。')]''') ==
          [['上回，信還在。','信還在他手上。'],['','船已到。'],['你回到渡口。\n靈石+10','河面起霧了。']], '相似文字、整段重複、前次報酬各自保留正確內容')
    check(ev("[0,1].map(stun=>hitShown({intent:{k:'guard'},ehp:80,stun},16)).concat([hpDrop(7.4,16),hpDrop(75.8,5.4)])")==[8,16,7,6],
          '戰報與血條一致，守勢減半、受困不減、溢傷與小數')
    check(ev("gdLootTxt({core4:1})==='四階妖丹×1'&&gdLootTxt({core4:1},true)===tnm(5,'四階妖丹')+'×1'&&gdLootTxt({core5:1},true)===tnm(6,'五階妖丹')+'×1'"),
          '守關預覽沿用四、五階妖丹原色，結算純文字不帶標籤')
    check(ev(r'''lootRecord('四階妖丹、五階妖丹、龍鱗碎片')===['core4','core5','dscale'].map(k=>tnm(itGr(k),ITEMS[k].n)).join('、')&&lootRecord('<b>')==='&lt;b&gt;' '''),
          '修仙紀事與行囊的戰利品同色，文字仍跳脫')
    check(ev(r'''(()=>{const old=S;try{
        S=Object.assign(newChar('河清'),{race:'ren',sex:'m',realm:4,stage:1,xw:1,fate:{id:'free'}});
        renderMqBar();const line=h2Line();return [line.tag,line.go];
    }finally{S=old}})()''')==['任務','mq'],'首頁可領里程碑的標籤對應任務頁，導向沿用 mq')
    # 老槐首段後以神行符當日返鄉，首遇不能取代普通續章。
    kin = ev(r"""(()=>{const old=S,home=TOURS.find(a=>a.id==='home'),out=[];
      try{
        for(const race of ['ren','yao'])for(const stage of [0,1])for(const met of [0,1,2]){
          const mom=race==='ren'?'jx_j00px2':'hv母親還住在村尾那';
          S=Object.assign(newChar('槐'),{realm:1,stage,race,m:24,day:10,age:216,rc:race==='ren'&&met?1:0,
            fate:{id:'free'},stLast:['v2_locust','home',730],evDone:met?{[mom]:1}:{},
            tn:{v2_locust:{s:1,d:730,m:24,h:[],f:''}},evT:{home:{step:4+stage,n:1,turn:0,i:{},c:{}}}});
          if(met===2)S.tn.hn_tiedan={s:3,m:24,f:'ace',h:[]};
          S.day=17;
          if(pickEvent(home).id!=='tn_v2_locust_2'){out.push('到期插隊');continue}
          S.day=16;
          const e=pickEvent(home);
          if(e.id!==([mom,'tn_hn_tiedan_1','tn_hn_xinger_1'][met])){out.push(e.id);continue}
          evTripMark(home,e);e.ch[met||race==='yao'?0:1].r();tripCount(home,e,'');
          const t=S.evT.home;
          S.day=17;
          out.push(t.thread==='v2_locust'&&t.turn===0&&pickEvent(home).id==='tn_v2_locust_2');
        }
        return out;
      }finally{S=old}})()""")
    check(kin==[True]*12,f'青石村等候中先見母親、鐵蛋或杏兒，保留輪次，第七天接回老槐 {kin}')

    # test.111 以相同日期驗證親情與等候故事。戰鬥和試玩另由 battle_ui、test_preview 走觸控入口。
    report=ev(r"""(()=>{const old=S,random=Math.random,home=TOURS.find(a=>a.id==='home'),val=AREAS.find(a=>a.id==='valley');
    let seed=611;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    let total=0,miss=[],late=0,missing=0,early=0,blocked=0,wrong=0,pet=0;
    try{
      const init=(race='ren',stage=0)=>{
        S=Object.assign(newChar('松風'),{realm:1,stage,m:24,day:10,age:216,stones:2000,race,sex:stage?'f':'m',xj:50,fate:{id:'free'},evDone:{},tn:{},evT:{home:{n:3,i:{},c:{},w:-99,turn:1,step:4+stage,byEnd:1}}});
        fadeInit();evInit();curArea=home;
      };
      const play=(e,j)=>{curEv=e;evTripMark(home,e);evMark(e);e.ch[j].r();evSettle(e,'',true);curEv=null};
      for(const race of ['ren','yao','mo'])for(const stage of [0,1])for(const id of ["hn_adai","hn_dashan","hn_ershen","hn_fengzi","hn_kong","hn_lin","hn_lishen","hn_liusangu","hn_nainai","hn_niuniu","hn_qiuju","hn_shitou","hn_wangmazi","hn_xiaobao","hn_zhang","hn_zhao","hn_zhoujia","hn_zushu","v2_locust","v2_mason"])for(const met of [0,1,2])for(let j=0;j<3;j++){
        if(met===0&&race==='mo'&&j>0)continue;
        init(race,stage);
        const mom=race==='yao'?'hv母親還住在村尾那':'jx_j00px2';
        if(met&&race==='ren')S.rc=1;
        if(met&&race==='yao')S.evDone[mom]=1;
        if(met===2)S.tn.hn_tiedan={s:1,m:24,f:'ac',h:[]};
        const group=stIx().home[id];play(group[1],group[1].ch.findIndex(c=>!c.c||c.c()));
        S.inj=0;const saved=JSON.stringify(S.tn[id]),wait=stInfo(id,group);
        if(!wait)throw Error('無首段 '+id);
        const e=pickEvent(home);total++;
        if(e.id!==([race==='mo'?'tn_hn_tiedan_1':mom,'tn_hn_tiedan_1','tn_hn_xinger_1'][met])){miss.push([id,e.id]);continue}
        play(e,j);
        const t=S.evT.home;
        if(saved!==JSON.stringify(S.tn[id])||t.turn!==1)wrong++;
        S=JSON.parse(JSON.stringify(S));
        const long=group[2].tnGap===24;
        if(long){S.m=47;S.day=29;if(pickEvent(home).tnId===id)early++}
        const due=Math.max(wait.due,svClock());
        S.m=Math.floor(due/30);S.day=due%30;
        if(!stInfo(id,group)?.ready){blocked++;continue}
        const next=pickEvent(home);
        if(long&&met)late++;
        if(next.tnId!==id){missing++;if(miss.length<4)miss.push([race,stage,id,met,j,next.id])}
      }
      for(let i=0;i<100;i++){
        init();S.petKnown={fox:640};S.tn.v2_seed={s:1,m:24,d:730,f:'a',h:[]};S.evT.valley={n:1,thread:'v2_seed',turn:0,byEnd:1,i:{},c:{}};
        Math.random=()=>i/100;
        if(pickEvent(val).petTrail==='fox')pet++;
        S.day=9;if(pickEvent(val).petTrail)throw Error('89日');
        S.day=10;S.evT.valley.hv=3;if(pickEvent(val).petTrail)throw Error('休整');
        S.evT.valley.hv=0;S.day=17;if(pickEvent(val).tnId!=='v2_seed')throw Error('到期優先');
      }
      return {total,late,missing,early,blocked,wrong,pet,miss:miss.slice(0,6)};
    }finally{S=old;curEv=curArea=null;Math.random=random}})()""")
    print(report)
    check(report==dict(total=1000,late=180,missing=0,early=0,blocked=0,wrong=0,pet=30,miss=[]),'親情首遇與待續優先、尋訪門檻')
    details=ev(r"""(()=>{const original=S,random=Math.random,ff=forcedFight;
    try{
      const init=()=>S=Object.assign(newChar('藥農'),{xj:50,realm:1,race:'ren',stage:0,m:24,age:216,day:10,stones:201,fame:8,karma:76,bag:{},fate:{id:'free'}});
      init();Math.random=()=>.01;
      const yes=(ok,msg)=>{if(!ok)throw Error(msg)};
      for(const i of ['core1','core2'])yes(canUse(i).includes('煉丹')&&canUse(i).includes('煉器'),i);
      yes(ITEMS.core2.d.includes('墨麟')&&bagCat('poxu')==='pills'&&bagCat('wanshou')==='pills','行囊');
      for(const word of ['暗中留下了靈石','途中順手搜得散落靈石','清點出靈石','折合靈石'])
        yes(pgGain(word+' +19').n==='靈石'&&pgGain(word+' +19').v===19,'收支');
      const lines=[
        ['攀崖暗取',0,['得到千年雪蓮×1'],{lotus:1}],
        ['跟他一起放一天牛',0,['心境+5'],{xj:5}],
        ['三名劫修攔住',0,['心境-3','靈石-100'],{xj:-3,stones:-100}],
        ['取其儲物袋',0,['因果-3','心境-5','靈石+120'],{xj:-5,karma:-3,stones:120}],
        ['賠罪（交出200',0,['心境-5','靈石-200'],{xj:-5,stones:-200}],
        ['一具石傀儡守在',0,['得到培元丹×1'],{pei:1}],
        ['你摸進村後山洞',0,['靈石+120','名聲+3'],{stones:120,fame:3}],
        ['守孝三年',0,['減少了17點','因果-16'],{karma:-16,xj:15,m:36}]
      ];
      const res=[];
      for(const [needle,j,words,diffs] of lines){
        init();S.rc=1;forcedFight=true;
        const es=EVENTS.filter(e=>!e.tnId),byLabel=es.flatMap(e=>e.ch).find(c=>typeof c.t==='string'&&c.t.startsWith(needle));
        const c=byLabel||es.find(e=>typeof e.t==='string'&&e.t.includes(needle))?.ch[j];
        yes(c,needle);const was={...S,...S.bag},text=c.r();res.push(text);
        for(const word of words)yes(text.includes(word),needle+text);
        for(const [k,val] of Object.entries(diffs))yes((S[k]??S.bag[k])-(was[k]||0)===val,needle+k+text);
      }
      for(const [id,[seg,prev,prefix]] of Object.entries(recapOverlap)){
        const body=prefix+'接續正文。',card=EVENTS.find(e=>e.tnId===id&&e.tnSeg===seg);
        yes(card,id);
        const [s,t]=storyDisplay('3 個月前，'+prev,body,card);
        yes((id==='en_lu'?s.endsWith('明天。」'):!s)&&t===body,id);
        yes(storyDisplay('另一次選擇。',body,card)[0]==='另一次選擇。',id);
      }
      yes(Object.keys(recapOverlap).length===18,'前情筆數');
      yes(hpDrop(48.6,22.2)===23,'戰報按血條取整');
      return res;
    }finally{S=original;Math.random=random;forcedFight=ff}})()""")
    check(len(details)==8,'兩種妖丹、丹藥分類、靈石名、得失與守孝淨額、前情18條及HP取整')
    care=ev(r"""(()=>{const old=S,prior=Math.random,home=TOURS.find(a=>a.id==='home'),list=[];
      try{
        for(const [race,id,j] of [['ren','jx_j00px2',1],['yao','hv母親還住在村尾那',0]]){
          S=Object.assign(newChar('故里'),{realm:1,stage:0,race,m:24,day:10,age:216,xj:50,bag:{},fate:{id:'free'}});
          curArea=home;curEv=pickEvent(home);
          if(curEv.id!==id)throw Error(curEv.id);
          Math.random=()=>.19;
          evTripMark(home,curEv);evMark(curEv);
          choose(j,true);list.push([S.xj,!!$('card').textContent.includes('機緣：')]);closeModal();
        }
        return list;
      }finally{Math.random=prior;S=old;curArea=curEv=null}})()""")
    check(care==[[53,False],[58,False]],f'母親心境保留 {care}')
    # 同地有多條舊線時，尚在等候的故事不能壓住另一條已到期的普通續章。
    queue=ev(r"""(()=>{
      const old=S,rand=Math.random,draw=petTrailDraw,mouse='jx_vp205',stone='rt_stone';
      let rolls=0,areas=0;
      petTrailDraw=a=>{rolls++;return draw(a)};
      Math.random=()=>0;
      function init(a,race,legacy=false){
        S=Object.assign(newChar('雪'),{realm:2,stage:1,m:41,day:0,age:216,sex:'f',race,rc:1,xj:50,
          stones:3000,fate:{id:'free'},evDone:{'hv母親還住在村尾那':1},tn:{},petKnown:{fox:1110},
          evT:{[a.id]:{n:2,i:{},c:{},w:-99,turn:2,step:9,hv:2,nr:2}}});
        fadeInit();evInit();curArea=a;rolls=0;
        if(!legacy)S.evT[a.id].byEnd=1;
        return S.evT[a.id];
      }
      const state=m=>({s:1,m,f:'a',x:0,h:[]});
      const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
      try{
        const a=AREAS.find(x=>x.id==='valley');
        for(const legacy of [true,false]){
          const t=init(a,'ren',legacy);
          S.tn={[mouse]:state(40),[stone]:state(40)};
          if(legacy)S.stLast=[mouse,'valley',1229];else t.thread=mouse;
          assert(GUIDE.includes(PET_TRAIL_NOTE)&&petTrailHint().includes(PET_TRAIL_NOTE),'尋訪說明');
          S.m=40;S.day=29;
          assert(pickEvent(a).petTrail==='fox'&&rolls===1,'未到期尋訪一次');
          S.m=41;S.day=0;t.nr=3;
          const rest=pickEvent(a);
          assert(!rest.tnId&&!rest.petTrail&&rolls===1,'休整');
          t.nr=2;
          const e=pickEvent(a),before=S.stones,waiting=JSON.stringify(S.tn[mouse]);
          assert(e.id==='tn_rt_stone_2'&&rolls===1,'到期當日接界石');
          curEv=e;evTripMark(a,e);evMark(e);e.ch[1].r();evSettle(e,'',true);curEv=null;
          assert(S.stones===before+80&&t.thread===mouse&&JSON.stringify(S.tn[mouse])===waiting,'謝禮及等待');
          assert(t.turn===(legacy?0:2)&&S.tn[stone].s===2,'續章不計完結');
          S.m=42;
          assert(pickEvent(a).tnId===mouse,'藥田鼠到期續接');
        }
        for(const area of [...AREAS,...TOURS].filter(tripPool))for(const race of ['ren','mo','yao']){
          const t=init(area,race);
          S.realm=6;S.stage=3;S.m=120;t.step=tripStep();t.interlude=1;
          const ids=[];
          for(const [id,g] of Object.entries(stIx()[area.id])){
            const e=g[2];
            if(!e||e.sv2||!tripOrdinary(e)||!(e.tnGap>0&&e.tnGap<=6))continue;
            S.tn[id]=state(S.m-e.tnGap-ids.length);
            if(stInfo(id,g)?.ready)ids.push(id);else delete S.tn[id];
            if(ids.length===3)break;
          }
          const [lock,next,first]=ids,where=area.id+'/'+race;
          assert(first,'缺三線 '+where);
          t.thread=lock;S.tn[lock].m=S.m;
          assert(!tripThread(area)?.ready&&pickEvent(area).tnId===first,'最早到期 '+where);
          S.tn[first].x=1;
          assert(pickEvent(area).tnId===next&&t.thread===lock,'跳過已結束 '+where);
          areas++;
        }
        return areas;
      }finally{S=old;Math.random=rand;petTrailDraw=draw;curEv=curArea=null}
    })()""")
    check(queue==21,f'七地三族多線到期與新舊檔結算 {queue}')
    check(not errs, f'無腳本錯誤 {errs}')
    b.close()
sys.exit(1 if fails else 0)
