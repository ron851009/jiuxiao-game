"""Reproduce natural draws, settlement and touch navigation in an isolated browser."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
url='https://jiuxiao-test.pages.dev/'
html=Path('index.html').read_text().replace('var COVER_ON=true','var COVER_ON=false').replace('function startBattle(j,fe){','window.inspectGame=s=>eval(s);function startBattle(j,fe){',1)
with sync_playwright() as pw:
    b=pw.webkit.launch(executable_path=pw.webkit.executable_path) if os.getenv('WEBKIT') else pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport=dict(width=360,height=640),is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)) or print(e))
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html;charset=utf-8') if r.request.url==url else r.abort())
    p.add_init_script("localStorage.setItem('jx_home','old');localStorage.setItem('jx_tip_bak',Date.now())")
    p.goto(url)
    def tap(q): p.locator(q).first.tap()
    def ev(s): return p.evaluate("s=>window.inspectGame(s)",s)
    tap('[data-m=introok]')
    p.fill('#nmIn','歸舟')
    tap('[data-m=begin]')
    p.wait_for_timeout(500)
    ev("window.fixture=JSON.stringify(S)")
    def card():return p.locator('#card').inner_text()
    def clean():return ev("JSON.stringify(S)")
    def reopen():
        ev("closeModal();curArea=null;curEv=null;save();loadSave(JSON.parse(slotRaw(curSlot)));0")
        p.wait_for_timeout(350)
    def fit():
        assert ev("$('card').scrollWidth<=$('card').clientWidth+1"),card()
    tap('#bBook')
    assert '尚未落筆' in card() and '藥圃借種人' not in card(),card()
    tap('[data-m=bkClose]')
    for i in [2,0]:
        ev("closeModal();S.realm=1;showEvent(AREAS.find(a=>a.id==='valley'),svSeg('v2_seed',1));0")
        tap(f'[data-m=ch][data-i="{i}"]')
        assert ev("bookEntries().length")==int(not i),card()
    reopen()
    ev("S.realm=2;render();0")
    baseline=clean()
    tap('#bBook')
    tap('[data-m=bkFilter][data-id=open]')
    tap('[data-m=bkRead][data-id=v2_seed]')
    assert all(s in card() for s in ['老松','收下種子','三句口訣','百草谷']) and '秋天，老人來收種了' not in card(),card()
    tap('[data-m=bkReturn]')
    tap('[data-m=bkClose]')
    assert clean()==baseline
    print('PASS 拒絕未錄、實選一次、重開、升境、未完不預告')
    ev("S.flags.lin={s:'met'};romMeet('lin');0")
    tap('[data-m=romc]:enabled:last-child')
    assert ev("bookEntries().some(e=>e.id==='npc_lin'||e.id==='linLamp')"),card()
    ev("""closeModal();S=JSON.parse(fixture);S.realm=5;S.wt={m:S.m,cards:[],acc:[{k:'j50',path:0,amt:940,m0:S.m,st:0}],done:{}};
    wtEvent(S.wt.acc[0],wtDef('j50')).ch[0].r();0""")
    assert not ev("bookEntries().length")
    ev("OH.wtpay('j50');OH.wtpay('j50');0")
    reopen()
    assert ev("bookEntries().length===1&&bookEntries()[0].rows[0].choice.includes('慢慢過坡')")
    tap('#bBook')
    tap('[data-m=bkFilter][data-id=paid]')
    tap('[data-m=bkRead][data-id=paid_j50]')
    assert '空車' in card() and '走溪邊大路' not in card()
    ev('closeModal();S=JSON.parse(fixture);0')
    print('PASS 相處紀錄與已交付委託，未交不記，同筆不重記')
    n=ev("""(()=>{
        S.m=101;S.day=6;S.tn={};S.echoBook={};
        const d=svClock()-6;
        for(const [id,e] of Object.entries(ECHOES)){
          const n=TNP[id].segs;
          S.echoBook[id]={day:d,choice:e.choice};
          S.tn[id]={s:n,x:1,f:'',m:101,d,h:Array.from({length:n},(_,i)=>'舊檔所記'+i)};
        }
        S.echoBook.linLamp={day:d,choice:'在燈座嵌入聚靈陣石'};
        return bookEntries().length;
    })()""")
    assert n==20,n
    for d in [6,7]:
        ev('S.day='+str(d))
        base=clean()
        assert ev("bookEntries().every(e=>e.status==='"+('可回訪' if d==7 else '靜候回音')+"')"),ev('bookEntries().map(e=>[e.id,e.status])')
        assert clean()==base
    ev("S.tn.v2_chain.x=0;S.tn.v2_chain.s=3;S.tn.v2_chain.h.pop();0")
    assert ev("bookEntries().find(e=>e.id==='v2_chain').status==='故事未完'")
    ev('closeModal();h2Switch(true);0')
    for w,h in [(360,640),(390,844),(430,932),(640,360)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(300)
        before=clean()
        assert ev("document.documentElement.scrollWidth<=innerWidth+1")
        tap('[data-h=book]')
        fit()
        tap('[data-m=bkFilter][data-id=echo]')
        assert '20 則' in card(),card()
        if w==360 and os.getenv('CAPTURE'):p.wait_for_timeout(400);p.screenshot(path='../book.png')
        tap('[data-m=bkRead][data-id=v2_chain]')
        assert '舊檔所記2' in card() and '舊檔所記3' not in card()
        fit()
        tap('[data-m=echo]')
        assert '尚未完結' in card() and '兩聲脆響' not in card(),card()
        tap('[data-m=echoBack]')
        tap('[data-m=bkReturn]')
        tap('[data-m=bkPage][data-i="1"]')
        assert '2 / 3' in card(),card()
        tap('[data-m=bkPage][data-i="1"]')
        tap('[data-m=bkRead][data-id=linLamp]')
        tap('[data-m=echo]')
        assert '可回訪' in card() and ev("!$('card').innerText.includes(LAMP_ECHO.text)")
        tap('[data-m=echoBack]')
        tap('[data-m=bkReturn]')
        tap('[data-m=bkClose]')
        assert clean()==before
        print('PASS',w,h,'未見回音、未完舊檔、分頁、返回、角色無變動')
    ev("S.tn.v2_chain.x=1;echoShow(AREAS.find(a=>a.id==='mist'),'v2_chain');0")
    reopen()
    base=clean()
    tap('[data-h=book]')
    tap('[data-m=bkRead][data-id=v2_chain]')
    tap('[data-m=echo]')
    assert '兩聲脆響' in card() and '已親眼' in card(),card()
    assert clean()==base and ev("!echoReady('v2_chain')")
    ev("S=newChar('來生');0")
    assert ev("bookEntries().length")==0
    assert not errors,errors
    print('PASS 19 故事＋長明燈六日、七日、實見存讀、轉世角色重建')
    b.close()
