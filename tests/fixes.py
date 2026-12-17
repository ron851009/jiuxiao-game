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
    check(not errs, f'無腳本錯誤 {errs}')
    b.close()
sys.exit(1 if fails else 0)
