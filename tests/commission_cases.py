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
    # Drive each month deterministically. Mark one offered card paid to exercise the next board.
    census=ev("""(()=>{
      const seen=new Set(),expected=[...Object.keys(WT_HW),...Object.keys(WT_CASES)];
      let boards=0;
      for(let t=1;t<=6;t++){
        WT_SK.forEach((_,i)=>expected.push(t+'-'+i));
        for(const f of [-6,0,8]){
          S=JSON.parse(fixture);S.realm=t;S.m=240;S.fame=f;delete S.wt;
          for(let m=0;m<80;m++,S.m++){
            const w=wtS(),label=t+' '+m+' '+f;
            const stamp=JSON.stringify(w);
            if(JSON.stringify(wtS())!==stamp)throw Error('drift '+label);
            boards++;
            if(w.cards.length>5||new Set(w.cards.map(c=>c.slot)).size!==w.cards.length)throw Error('slots '+label);
            for(const c of w.cards){
              if(c.amt>WT_SLOTS[t][c.slot]||w.done[c.k])throw Error('cap '+label+' '+c.k);
              const d=wtDef(c.k);
              if(d.t!==t)throw Error('tier '+label+' '+c.k);
              if(c.k.startsWith('j')&&(!WT_LOC[d.loc]||!d.choices.length))throw Error('area '+c.k);
              seen.add(c.k);
            }
            if(w.cards.length){
              const c=w.cards[m%w.cards.length];
              w.done[c.k]=1;
              if(c.k==='j93')w.guest=true;
            }
          }
        }
      }
      return {boards,total:expected.length,seen:seen.size,missing:expected.filter(k=>!seen.has(k))};
    })()""")
    assert census['seen']==census['total']==134 and not census['missing'],census
    print('PASS',census)
    result=ev("""(()=>{
      let n=0;
      for(const f of [7,8])for(const [k,d] of Object.entries(WT_CASES)){
        for(const med of k==='j50'?[0,1]:[0]){
          if(!d.t)continue;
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
            if(S.fame!==15-f||S.karma!==0||a.st!==2||a.amt!==Math.round(amt*(ch[2]||10)/10)-188*med||choice.r()!=='')throw Error(k+msg);
            const due=a.amt,gold=S.stones;
            OH.wtpay(k+':cash');OH.wtpay(k+':cash');
            if(S.fame!==15-f+(ch[3]||0)||S.karma!==(ch[4]||0)||!S.wt.done[k]||wtAccOf(k)||S.stones!==gold+due)throw Error('paid '+k);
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
      if(Object.keys(WT_CASES).length!==47||WT_CASES.j71||WT_CASES.j53||WT_CASES.j90)throw Error('inventory');
      for(const t of [1,2,3,4,5,6])for(const f of [-5,-4,7,8]){
        S=JSON.parse(fixture);S.realm=t;S.m=120;S.fame=f;delete S.wt;
        const w=wtS(),ks=w.cards.filter(c=>WT_CASES[c.k]?.t===0);
        if(ks.length!==1||!wtInvites(w).includes(ks[0].k)||w.cards.some(c=>c.amt>WT_SLOTS[t][c.slot])||new Set(w.cards.map(c=>c.slot)).size!==w.cards.length)throw Error('board '+t+' '+f);
        const stamp=JSON.stringify(w);S.fame=f<8?8:0;OH.wtacc(ks[0].k);
        if(stamp!==JSON.stringify(wtS()))throw Error('stale');
      }
      for(const [k,d] of Object.entries(WT_CASES)){
        if(d.t)continue;
        for(let i=0;i<d.choices.length;i++)for(const realm of [1,6]){
          S=JSON.parse(fixture);S.realm=realm;S.day=0;S.m=110;S.karma=0;
          S.fame=+k.slice(1)<=93?8:+k.slice(1)<=96?0:['j101','j102'].includes(k)?1:-5;
          const w=S.wt={m:109,acc:[{k:'1-0',st:2,m0:S.m}],cards:[],done:{},guest:true};
          if(k==='j92')w.done.j93=1;
          if(k==='j100')w.done.j97=1;
          if(k==='j101')w.done.j100=1;
          if(k==='j102')w.done.j101=1;
          wtS();OH.wtacc(k);if(w.acc.length!==1||w.acc[0].k!=='1-0')throw Error('lock');
          OH.wtdrop('1-0');
          for(let m=0;m<9&&!w.cards.some(c=>c.k===k);m++){S.m++;wtS()}
          OH.wtacc(k);const a=wtAccOf(k);
          if(!a)throw Error('unreachable '+k);
          const orig=a.amt,ch=d.choices[i],gold=S.stones;
          S.fame=12;S.realm=6;S.m++;wtS();
          if(d.fight===i)forcedFight=true;
          wtEvent(a,d).ch[i].r();n++;
          if(ch[2]===0){if(w.done[k]||wtAccOf(k)||S.stones!==gold)throw Error('cancel');continue}
          OH.wtpay(k);OH.wtpay(k);
          if(!w.done[k]||S.fame!==12+(ch[3]||0)||S.karma!==(ch[4]||0)||S.stones!==gold+Math.round(orig*(ch[2]||10)/10))throw Error('settle '+k+i);
          if(k==='j93'&&w.guest!==(i===0)||k==='j101'&&!wtInvites(w).includes('j102')||k==='j102'&&wtInvites(w).includes('j100'))throw Error('path');
        }
      }

      for(const m0 of [10,11]){
        S=JSON.parse(fixture);S.realm=2;S.fame=8;S.m=12;
        S.wt={m:11,cards:[],acc:[{k:'j76',m0,amt:62,st:2}],done:{h4:1}};
        const w=wtS(),stamp=JSON.stringify(w),first=S.log.length;
        if(w.cards.some(c=>c.k==='j76')!==(m0===10)||stamp!==JSON.stringify(wtS())||S.log.length!==first)throw Error('expiry order');
        if(m0===11){
          if(w.acc[0].amt!==62)throw Error('old price');
          OH.wtpay('j76:cash');S.m++;if(wtS().cards.some(c=>c.k==='j76'))throw Error('completed');
        }else if(S.log.filter(x=>x.s.includes('江湖委託逾期')).length!==1)throw Error('expiry notice');
      }
      S=JSON.parse(fixture);S.m=10;S.realm=3;S.wt={acc:[{k:'j97',amt:152,m0:10,st:0}],cards:[],done:{},m:10};
      forcedFight=false;const lose=wtEvent(wtAccOf('j97'),wtDef('j97')).ch[1].r();
      if(wtAccOf('j97')||!lose.includes('失效')||S.wt.done.j97)throw Error('defeat');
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
