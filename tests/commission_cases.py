"""Reproduce natural draws, settlement and touch navigation in an isolated browser."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
url='https://jiuxiao-test.pages.dev/'
html=Path('index.html').read_text().replace('var COVER_ON=true','var COVER_ON=false').replace('function startBattle(j,fe){','window.inspectGame=s=>eval(s);function startBattle(j,fe){',1)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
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
    result=ev("""(()=>{
      let n=0;
      for(const f of [7,8])for(const [k,d] of Object.entries(WT_CASES)){
        for(const med of k==='j50'?[0,1]:[0]){
          const lists=d.choices.flatMap(([_,r,rate],i)=>Array.isArray(rate)?rate.map((c,j)=>[i,j,c]):[[null,i,d.choices[i]]]);
          for(const [path,i,ch] of lists){
            S=JSON.parse(fixture);S.realm=d.t;S.m=100;S.day=0;S.fame=f;S.karma=0;
            S.wt={m:99,cards:[],acc:[],done:Object.fromEntries(Object.keys(WT_HW).map(k=>[k,1]))};
            for(const id of ['j50','j66','j76','j87'])if(id!==k)S.wt.done[id]=1;
            let c;
            for(let m=0;m<40&&!c;m++,S.m++)c=wtS().cards.find(x=>x.k===k);
            if(!c)throw Error('not offered '+k);
            S.m--;OH.wtacc(k+(med?':m':''));
            const a=wtAccOf(k),amt=a.amt;
            S.fame=15-f;S.m++;
            if(path!=null)a.path=path;
            const choice=wtEvent(a,wtDef(k)).ch[i];
            const msg=choice.r();n++;
            if(ch[2]===0){if(wtAccOf(k)||S.wt.done[k])throw Error(k);continue}
            if(S.fame!==15-f+(ch[3]||0)||S.karma!==(ch[4]||0)||a.st!==2||a.amt!==Math.round(amt*(ch[2]||10)/10)-188*med||choice.r()!=='')throw Error(k+msg);
            const due=a.amt,gold=S.stones;
            OH.wtpay(k+':cash');OH.wtpay(k+':cash');
            if(!S.wt.done[k]||wtAccOf(k)||S.stones!==gold+due)throw Error('paid '+k);
            S.m++;if(wtS().cards.some(x=>x.k===k))throw Error('repeat '+k);
          }
        }
      }
      S.realm=5;S.wt={acc:[],cards:[],done:{h10:1}};
      const turns=[0,0,3,0,1].map(skip=>{S.m+=skip;return wtS().cards.find(x=>x.slot===3).k});
      if(turns.join()!= 'h11,h11,h14,h14,j50')throw Error(turns);
      S.realm=2;S.wt={m:S.m-1,acc:[],done:{},cards:[]};wtS();OH.wtacc('h4');OH.wtdrop('h4');S.m++;
      if(wtS().cards.some(c=>c.k==='j76'))throw Error('drop');
      for(const k of ['j4','j28','j64']){
        S=JSON.parse(fixture);const d=wtDef(k);S.realm=d.t;S.fame=0;S.m=100;S.bag={};
        S.wt={m:S.m,cards:[{k,slot:d.slot}],acc:[],done:{}};
        OH.wtacc(k+':m');const a=wtAccOf(k),base=a.amt;
        wtEvent(a,d).ch[1].r();
        if(a.amt!==Math.round(base*.8)-WT_MAT[d.t][1])throw Error('material quote');
        OH.wtpay(k);OH.wtpay(k);
        if(S.bag[WT_MAT[d.t][0]]!==1)throw Error('material count');
      }
      return n;
    })()""")
    print('PASS branch settlements',result)
    for k,realm,i,pay in [('j50',5,0,580),('j76',2,3,23),('j87',5,0,1296),('j66',6,1,1600)]:
        ev(f"""closeModal();curArea=curEv=BT=null;S=JSON.parse(fixture);S.realm={realm};S.m=100;S.day=0;S.fame=0;S.bag={{}};S.wt={{done:{{h4:1}},m:99,acc:[],cards:[],lastFourth:'h14'}};render();save();0""")
        tap('[data-a=wt]')
        def button(action,extra=''): tap(f'[data-m={action}][data-id="{k}{extra}"]')
        button('wtdet')
        button('wtacc',':m' if k=='j50' else '')
        button('wtnav')
        button('wtgo')
        def reload():
            ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));render();0")
        reload()
        tap(f'[data-m=ch][data-i="{i}"]')
        if k=='j50':
            reload()
            assert '扶手' in p.inner_text('#card')
            tap('[data-m=ch][data-i="1"]')
        tap('[data-m=wtback]')
        gold=ev('S.stones')
        button('wtpay')
        if k=='j76':button('wtpay',':charm')
        reload()
        assert ev('S.stones')==gold+pay,(k,gold,pay,ev('S.stones'))
        if k=='j50':assert ev('S.bag.heal')==2
        if k=='j76':assert ev('S.bag.shx')==1
        print('PASS',k,pay)
    assert not errors,errors
    b.close()
