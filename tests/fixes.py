"""V17.6.15 修正的重現案例：靈泉之氣忠誠已滿不扣、入宗未滿一年的年底不誤報年貢。
從儲存庫根目錄執行 python tests/fixes.py [index.html 路徑]。使用合成角色，攔截所有網路請求。"""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright
URL = 'https://ron851009.github.io/jiuxiao-game/'
ROOT = Path(__file__).resolve().parents[1]
html = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').read_bytes()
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
    pg.add_init_script("let seed=7;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);")
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn', '檢查')
    pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click()
    ev = lambda s: json.loads(pg.evaluate('s=>JSON.stringify(window.__ev(s))', s))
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
    q('.acts [data-a=c120]').click()

    check('改閉關四年' in q('#modal [data-m=lifecut]').inner_text(), '壽元提醒提供改閉關四年')
    q('#modal [data-m=lifecut]').click()
    r = ev("({m:S.m-(12*40+3),dead:!!S.dead})")
    check(r['m'] == 48 and not r['dead'], f'改閉關四年後照常出關 {r}')
    # 仍要閉關：要再確認一次，確認後坐化
    run("S.org=null;S.age=life()*12-20;render();return 0")
    q('.acts [data-a=c120]').click(); q('#modal [data-m=lifego]').click()
    check(title() == '確定閉關到坐化？' and not ev("!!S.dead"), '選仍要閉關會再確認一次')
    q('#modal [data-m=close]').click()
    check(not ev("!!S.dead") and ev("S.m") == 12*40+3, '再想想就不閉關')
    q('.acts [data-a=c120]').click(); q('#modal [data-m=lifego]').click(); q('#modal [data-m=lifego2]').click()
    check(ev("!!S.dead"), '確定後閉關到壽元耗盡坐化')
    pg.evaluate("()=>document.querySelectorAll('#modal[open],dialog[open]').forEach(d=>d.close())")
    # 閉關療傷也會提醒
    r = run("S.org=null;S.inj=200;S.age=life()*12-10;healGo(60);return {t:document.querySelector('#modal[open] h3')?.textContent,m:S.m-(12*40+3)}")
    check(r['t'] == '壽元提醒' and r['m'] == 0, f'閉關療傷會壽盡時也先提醒 {r}')
    # 自訂閉關：主畫面入口、壽元上限、送出、繼續閉關
    run("S.org=null;S.age=life()*12-55;render();return 0")
    q('#bSecx').click()
    check(title() == '自訂閉關', '主畫面「自訂閉關」打開面板')
    pg.set_viewport_size({'width': 390, 'height': 600}); ev("closeModal();0"); pg.wait_for_timeout(450)
    pg.evaluate("()=>{const f=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(o){return f.call(this)}}")  # 模擬 iPhone 不理會 preventScroll
    q('#bSecx').click(); pg.wait_for_timeout(200)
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
    check(not errs, f'無腳本錯誤 {errs}')
    b.close()
sys.exit(1 if fails else 0)
