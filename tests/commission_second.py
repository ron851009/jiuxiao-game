"""Isolated touch tests on the test branch origin. No network or player saves."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
url='https://jiuxiao-test.pages.dev/'
html=Path('index.html').read_text().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.inspectGame=s=>eval(s);function startBattle(j,fe){',1)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport=dict(width=375,height=812),is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(3500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)) or print(e))
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html;charset=utf-8') if r.request.url==url else r.abort())
    p.add_init_script("try{localStorage.setItem('jx_home','old')}catch{}")
    p.goto(url)
    def tap(q): p.locator(q).first.tap()
    def ev(s): return p.evaluate("s=>window.inspectGame(s)",s)
    tap('[data-m=introok]')
    p.fill('#nmIn','初行')
    for k in ['begin']: tap('[data-m='+k+']')
    p.wait_for_timeout(500)
    ev("window.fixture=JSON.stringify(S)")
    assert ev("""(()=>{
      for(let t=1;t<=6;t++)for(let m=1;m<=120;m++){
        S.realm=t;S.m=m;delete S.wt;
        const w=wtS(),kinds=w.cards.map(c=>wtPlay(c.k));
        if(w.cards.length!==(t===1?3:5)||new Set(w.cards.map(c=>c.slot)).size!==w.cards.length||
          w.cards.some(c=>wtDef(c.k).t!==t||c.amt>WT_SLOTS[t][c.slot])||
          kinds.some(k=>kinds.filter(x=>x===k).length>2))return false;
      }
      S.realm=5;S.wt={m:S.m,done:{h10:1},cards:[{k:'5-1',amt:321,slot:0}],acc:[{k:'5-2',amt:123,m0:S.m,st:0}]};
      const old=JSON.stringify(S.wt);if(JSON.stringify(wtS())!==old)return false;
      S.m++;const w=wtS();
      if(!w.cards.some(c=>c.k==='h11')||w.cards.some(c=>['h14','5-2'].includes(c.k))||w.acc[0].amt!==123)return false;
      w.done.h11=w.done.h14=1;
      for(const [k,d] of Object.entries(WT_CASES))if(!d.t||d.t===5)w.done[k]=1;
      WT_SK.forEach((_,i)=>{if(![1,6,10].includes(i))w.done['5-'+i]=1});
      S.m++;return wtS().cards.length===3&&wtS().cards.every(c=>wtPlay(c.k)==='guard')
    })()""")
    print('PASS 720 boards, old month, active, reserved and scarce slots')
    assert ev("""(()=>{
      S=JSON.parse(fixture);S.realm=5;S.m=100;S.day=29;S.fame=7;
      S.wt={m:S.m,cards:[],acc:[{k:'h14',amt:960,st:0,m0:99}],done:{}};
      const a=wtAccOf('h14'),event=wtEvent(a,wtDef(a.k));
      if(event.ch[0].c()||!event.t.includes('不足三日'))return false;
      a.st=2;S.m++;const before=S.stones;OH.wtpick('h14:2');
      if(wtAccOf('h14')||S.stones!==before||S.wt.done.h14)return false;
      S.realm=6;S.m++;const old=jyFinaleReady;
      try{
        jyFinaleReady=()=>true;
        const w=wtS();
        return w.cards.some(c=>c.k==='h12'&&c.v==='a')&&w.cards.some(c=>c.k==='h15');
      }finally{jyFinaleReady=old}
    })()""")
    print('PASS deadline, expired payment, finale preserved')
    def layout():
        assert ev("document.documentElement.scrollWidth<=innerWidth+1&&$('card').scrollWidth<=$('card').clientWidth+1"),ev("[innerWidth,$('card').scrollWidth,$('card').clientWidth]")
    def reload_game():
        ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));render();0")
    def run(k,f,choice,packs,loss=False):
        beast=k=='h14'
        def button(action): tap(f'[data-m={action}][data-id={k}]')
        ev(f"closeModal();curArea=curEv=BT=null;S=JSON.parse(fixture);S.realm={5 if beast else 6};S.m=100;S.day=0;S.fame={15-f};S.karma=0;S.bag={{}};delete S.wt;wtS();S.fame={f};render();save();0")
        tap('[data-a=wt]')
        layout()
        button('wtdet')
        button('wtacc')
        # 手機上「前往」可能移到剛才接單的座標，等同點連按保護結束再前往。
        p.wait_for_timeout(450)
        assert ev('''(()=>{
          const before=JSON.stringify(S.wt);
          for(const c of [...S.wt.cards]){OH.wtacc(c.k);OH.wtacc(c.k+':m')}
          return S.wt.acc.length===1&&JSON.stringify(S.wt)===before
        })()''')
        assert ev('S.wt.acc[0].amt')==((1440 if f>=8 else 960) if beast else 2700)
        ev(f'S.fame={15-f};save()')
        button('wtnav')
        button('wtgo')
        layout()
        stamp=ev("30*S.m+S.day")
        reload_game()
        assert ev("30*S.m+S.day")==stamp and p.locator('[data-m=ch]').count()==3
        assert all(x in p.inner_text('#card') for x in (['水源','足跡','傷獸'] if beast else ['阿鑄','石頭','大牛']))
        before=ev("[S.fame,S.karma||0]")
        tap(f'[data-m=ch][data-i="{choice}"]')
        if beast and choice==1:
            assert ev('!!BT')
            reload_game()
            assert ev('!!BT')
            for _ in range(10):
                ev("BT.hp=1;BT.intent.k='atk';BT.ehp=9999" if loss else "BT.ehp=1;BT.hp=9999")
                tap('[data-m=ba][data-id=atk]')
                if not ev('!!BT'):break
            if loss:
                assert ev('!S.wt.acc.length&&!S.wt.done.h14') and '失效' in p.inner_text('#card'),p.inner_text('#card')
                tap('[data-m=wtback]')
                tap('[data-m=wtacc]:enabled')
                assert ev("S.wt.acc.length===1")
                print('PASS combat defeat and next acceptance')
                return
            assert '你趕走的是渴' in p.inner_text('#card')
        assert ev("30*S.m+S.day")==stamp+(3 if beast and choice==0 else 0)
        assert ev("[S.fame,S.karma||0]")==[before[0]+(choice==1),before[1]+(choice==0)-(beast and choice==1)]
        tap('[data-m=wtback]')
        assert not p.locator('[data-m=wtacc]:enabled').count()
        base=ev("window.readySave=JSON.stringify(S);[S.stones,S.bag]")
        button('wtpay')
        layout()
        assert p.locator('[data-m=wtpick]').count()==len(packs)
        tap('[data-m=wtback]')
        assert ev('[S.stones,S.bag]')==base
        for i,pack in enumerate(packs):
            ev('closeModal();loadSave(JSON.parse(readySave));render();0')
            tap('[data-a=wt]')
            button('wtpay')
            q=f'[data-m=wtpick][data-id="{k}:{i}"]'
            assert p.locator(q).bounding_box()['height']>=44
            tap(q)
            ev(f"OH.wtpick('{k}:{i}');OH.wtpay('{k}');0")
            reload_game()
            expected=base[1].copy()
            for key,n in pack.items():
                if key!='stones':expected[key]=expected.get(key,0)+n
            # V17.6.68：另附一份高階材料，化神四階妖丹，煉虛五階妖丹或龍鱗碎片
            got=ev('[S.stones,S.bag]');extra=[x for x in ('core4','core5','dscale') if got[1].pop(x,0)==1]
            assert extra in ([['core4']] if beast else [['core5'],['dscale']]),extra
            assert got==[base[0]+pack.get('stones',0),expected],got
            assert ev(f"S.wt.done.{k}&&!wtAccOf('{k}')")
            ev("closeModal();S.m++;render();0")
            assert ev(f"!wtS().cards.some(c=>c.k==='{k}')")
            if len(expected):
                tap('[data-a=bag]')
                for key in expected:
                    cat=ev(f"bagCat('{key}')")
                    if not p.locator(f'[data-bag={cat}][open]').count():tap(f'[data-bag={cat}] summary')
                    assert ev(f"ITEMS['{key}'].n") in p.inner_text('#card')
                layout()
        print('PASS',k,f,choice,len(packs))
    for w,h in [(320,640),(640,320)]:
        p.set_viewport_size(dict(width=w,height=h))
        run('h14',7,0,[dict(tl=1),dict(pj=2),dict(stones=960)])
        run('h14',8,1,[dict(fy=1),dict(tl=1,lei=1),dict(pj=2),dict(stones=1440)])
        run('h14',7,2,[dict(pj=2),dict(stones=768)])
        run('h14',8,2,[dict(tl=1,lei=1),dict(stones=1152)])
        run('h14',7,1,[],True)
        for c in [0,1,2]:
            run('h15',7+c,c,[dict(meteor=1 if c==2 else 2,core3=1,stones=1302 if c==2 else 1452),dict(stones=2160 if c==2 else 2700)])
    assert not errors,errors
    b.close()
