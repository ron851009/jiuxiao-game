"""從萬妖嶺鐵籠車收養，逐階進化，再透過兩版洞府實際騎乘。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

def check(browser, old):
    width,height = (844,390) if old else (390,844)
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(8500)
    p.set_default_navigation_timeout(30000)
    html=(Path(__file__).resolve().parents[1]/'index.html').read_text().replace(
        'function startBattle(j,fe){','window.access=code=>eval(code);function startBattle(j,fe){',1).replace('var COVER_ON=true','var COVER_ON=false')
    if old:p.add_init_script("localStorage.setItem('jx_home','old')")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if r.request.resource_type=='document' else r.abort())
    def run(s):return p.evaluate("s=>access('(()=>{'+s+'})()')",s)
    def tap(s):p.locator(s).first.tap()
    def open_mount():
        if old:
            tap('[data-a=dongfu]')
            tap('[data-m=dft][data-id=mount]')
        else:
            tap('#h2 [data-t=cave]')
            tap('#h2Sheet [data-h=df-mount]')
    p.goto('https://jiuxiao-test.pages.dev/')
    p.evaluate("""()=>{start({S:{...newChar('山客'),race:'ren',realm:5,stage:2}});evInit();fadeInit()}""")
    run("""S.fate={id:'free'};creating=false;delete S.needMode;h2Hide();closeModal();
      S.flags.explored=1;S.pets=[];S.mounts=[];S.unl={home:1,lq:1,mount:1};render()""")
    open_mount()
    copy=p.locator('#card').text_content()
    assert all(t in copy for t in ['鐵籠車','放走幼崽','玄雷麟','九霄天麟','星辰砂','忠誠達 70']),copy
    assert not p.locator('[data-m=mride]').count()
    assert run("""closeModal();h2Hide();delete S.unl.mount;
      const e=EVENTS.find(x=>x.id==='tv_beast_2');
      const ok=[4,6,5].map(i=>{S.realm=i;return !!okEv(e)});
      showEvent(AREAS.find(x=>x.id==='beast'),e);return ok""")==[False,True,True]
    tap('[data-m=ch]')
    assert run("return S.pets.map(p=>[p.sp,p.st,p.lv])")==[['molin',0,1]]
    assert run("""closeModal();const a=S.pets[0];Object.assign(S.bag,{leimu:8,core2:2,core3:2,star:1});
        a.lv=10;evolve2(a.u,0);const first=petN(a);closeModal();a.lv=20;evolve2(a.u,0);
        a.loy=69;closeModal();h2Hide();render();h2Unlock();
        return [first,petN(a),S.unl.mount,!!S.mounts.length,PRIDE.molin]""")==['玄雷麟','九霄天麟',1,False,.67]
    open_mount()
    ride='[data-m=mride][data-id^="pet:"]'
    assert p.locator(ride).is_disabled()
    assert '還沒有坐騎。' not in p.locator('#card').text_content()
    run("S.pets[0].loy=70;dfModal()")
    tap(ride)
    assert run("return [curMount()?.n,curMount()?.red,S.pets.length]")==['九霄天麟',.67,1]
    assert run("return $('card').scrollWidth<=$('card').clientWidth+2")
    tap('[data-m=mride][data-id=""]')
    assert run("return !curMount()")
    assert not errors,errors
    p.close()
    print('PASS',width,height,'天麟說明、收養、兩階進化、僅靈寵解鎖坐騎、忠誠 69／70、上下坐騎')

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for old in (False,True):check(browser,old)
    browser.close()
