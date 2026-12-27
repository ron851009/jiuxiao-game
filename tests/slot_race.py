"""合成角色，兩頁同槽搶答、跨階、故障、異槽以及衝關邊界。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
url='https://jiuxiao-test.pages.dev/'
fallback='--idb' in sys.argv
html=Path(next((v for v in sys.argv[1:] if v!='--idb'),'index.html')).read_text().replace('var COVER_ON=true','var COVER_ON=false').replace('function startBattle(j,fe){','window.qa=s=>eval(s);function startBattle(j,fe){',1)
def js(p,s):
 return p.evaluate('s=>qa(s)',s)
def seed(p,id,r,stage,ins=39):
 p.goto(url)
 settle(p) if fallback else p.wait_for_function('qa("slotHeld")')
 js(p,"""(()=>{
   closeModal();creating=false;curArea=curEv=BT=null;
   S=Object.assign(newChar('守約'),{sex:'m',realm:%s,stage:%s,xw:0,ins:%s,stones:1000,race:'ren',m:80,age:240,flags:{explored:1},fate:{id:'free'},evT:{},tn:{},evDone:{}});
   delete S.needMode;evInit();fadeInit();render();
   const a=%s===2?AREAS[0]:TOURS.find(a=>a.id==='east');
   touring=!!a.tour;tripDays=1;tripXj=S.xj;showEvent(a,svSeg('%s',1));save();
 })()"""%(r,stage,ins,r,id))
 settle(p)
def settle(p):
 p.wait_for_function('!qa("slotWaiting")')
def check(c,p,id,r,stage,same,concurrent):
 seed(p,id,r,stage)
 q=c.new_page();q.goto(url);q.wait_for_selector('[data-m=ch]');settle(q)
 assert js(q,'curEv.id')=='tn_'+id+'_1'
 j=0 if same else 1
 if concurrent:
  t=p.evaluate('Date.now()+200')
  for page,k in [(p,0),(q,j)]:
   page.evaluate('([t,j])=>setTimeout(()=>document.querySelectorAll("[data-m=ch]")[j].click(),t-Date.now())',[t,k])
  p.wait_for_timeout(550)
 else:
  p.click('[data-m=ch][data-i="0"]')
  p.wait_for_function('qa("!curEv")')
  q.click('[data-m=ch][data-i="'+str(j)+'"]')
 for page in (p,q):settle(page)
 lost=[x for x in (p,q) if x.locator('[data-m=slotReload]').count()]
 assert len(lost)==1,[(js(x,'[S.xw,S.ins,curEv?.id,slotHeld,saveFail]'),x.inner_text('#card')[:45]) for x in (p,q)]
 loser=lost[0];winner=p if loser==q else q
 dump='JSON.stringify(readSlotData(1))'
 before=js(winner,dump)
 expected=js(winner,'[S.xw,S.stones,S.ins,S.tn["'+id+'"].f]')
 assert js(loser,'S.xw')==0
 assert expected[2]<=40 and expected[0]>0,expected
 js(loser,"save();0");settle(loser)
 assert js(winner,dump)==before
 loser.reload();settle(loser)
 assert js(loser,'[S.xw,S.stones,S.ins,S.tn["'+id+'"].f]')==expected
 assert js(loser,"!curEv&&!readSlotData(1).pendingTour")
 q.close()
 print('PASS',id,'相同' if same else '相異','並發' if concurrent else '先後',expected,flush=True)
with sync_playwright() as pw:
 b=pw.chromium.launch()
 c=b.new_context(service_workers='block')
 c.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if r.request.url==url else r.abort())
 c.add_init_script("if(location.origin==='https://jiuxiao-test.pages.dev')localStorage.setItem('jx_home','old')")
 if fallback:c.add_init_script("Object.defineProperty(navigator,'locks',{value:undefined})")
 errs=[]
 c.on('weberror',lambda err:errs.append(str(err.error)))
 p=c.new_page()
 for id,r,stage in [('rt_honey',2,0),('rt_boat',4,1)]:
  for same in (False,True):
   for concurrent in (False,True):
    check(c,p,id,r,stage,same,concurrent)
  for ins in (39,40,47):
   seed(p,id,r,stage,ins)
   p.reload();p.wait_for_selector('[data-m=ch]')
   p.click('[data-m=ch]')
   p.wait_for_function('qa("!curEv")')
   settle(p)
   assert js(p,'S.ins===40&&readSlotData(1).ins===40')
   assert ('衝關+1%' if ins==39 else '衝關加成已達上限') in p.inner_text('#card'),p.inner_text('#card')
  print('PASS 39,40,47',id)
 if fallback:
  assert not errs,errs
  print('PASS IndexedDB 後備鎖')
  b.close();sys.exit(0)
 seed(p,'rt_honey',2,0)
 print(js(p,r"""(()=>{
   const a=AREAS[0],chk=(x,k)=>{if(!x)throw Error(k)};
   S.xw=need()-1;choose(0,true);
   const t=S.evT.valley;
   chk(S.stage===1&&t.turn===0&&t.thread==='rt_honey','升階不算完結');
   for(const [ix,id] of ['rt_honey','rt_stone','rt_grass'].entries()){
     S.stage=Math.max(ix,S.stage);
     for(const e of stIx().valley[id].slice(ix===0?2:1)){
       S.m+=e.tnGap;
       chk(stCan(e)&&t.turn===ix,e.id);
       if(e.tnSeg>1)chk(pickEvent(a)===e,'續章 '+e.id);
       curArea=a;curEv=e;evTripMark(a,e);choose(e.ch.findIndex(c=>!c.c||c.c()),true);
       closeModal();
     }
     chk(t.turn===ix+1&&S.tn[id].x&&!t.thread,id+' 結束');
   }
   S.stage=3;const b=TOURS.find(x=>x.id==='east');
   evTripMark(b,{id:'ev_quiet',a:'_quiet',w:0});chk(tripTurn(S.evT.east)===0&&tripTurn(t)===3,'switch');
   for(let i=0;i<3;i++){
     t.interlude=1;
     const e=tripDraw(a,EVENTS.filter(x=>x.a===a.id&&x.w>0&&evCls(x)==='o'&&okEv(x)&&!evDone(x)));
     chk(tripKind(e)==='single','single '+i);
     curEv=e;curArea=a;evTripMark(a,e);choose(e.ch.findIndex(c=>!c.c||c.c()),true);
     chk(t.turn===(4+i)%6,'turn');
   }
   t.turn=2;S.realm=3;S.stage=0;chk(tripTurn(t)===0,'new realm');
   return 'PASS 升小境、換地、跨境、半輪補完';
 })()"""))
 seed(p,'rt_honey',2,0)
 assert js(p,"""(()=>{const d=slotRaw(1),f=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===slotKey(1))throw Error('quota');f.call(this,k,v)};choose(0,true);save();Storage.prototype.setItem=f;return !!saveFail&&d===slotRaw(1)&&save()&&S.xw===readSlotData(1).xw})()""")
 print('PASS 拒寫、保留原槽、原頁重試')
 q=c.new_page();q.goto(url);settle(q)
 js(q,"setCurSlot(2);S.name='二號';save();0");settle(q)
 js(p,"S.name='一號';save();0");settle(p)
 assert js(q,"readSlotData(1).name==='一號'&&readSlotData(2).name==='二號'")
 print('PASS 雙頁異槽')
 assert not errs,errs
 b.close()
