"""在打包頁面逐一走完百草、清河的新增分支與舊單次銜接。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 html=(root/'index.html').read_text().replace('var COVER_ON=true','var COVER_ON=false').replace('function startBattle(j,fe){','window.jxTest=x=>eval(x);function startBattle(j,fe){')
 p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if r.request.resource_type=='document' else r.abort())
 p.goto('https://jiuxiao-test.pages.dev/')
 def js(s):return p.evaluate('x=>jxTest(x)',s)
 print(js(r"""(()=>{
 const guard=(x,k)=>{if(!x)throw Error(k)},clean=s=>s&&!/[⟦⟧〖〗⁞¦]|undefined|NaN|set:|【選項/.test(s);
 let paths=0,choices=0,old=0,stories=0,singles=0;
 const ar=a=>AREAS.concat(TOURS).find(x=>x.id===a);
 const seed=JSON.stringify(Object.assign(newChar('杏'),{sex:'m',m:1000,age:200,race:'ren',xw:0,stones:1600,xj:30,evDone:{},evT:{},tn:{},flags:{explored:1},fate:{id:'free'}}));
 const start=e=>{S=JSON.parse(seed);curEv=null;curArea=ar(e.a);S.realm=e.rk;S.stage=e.openAt[1];evInit();fadeInit()};
 const act=(e,j)=>{
   curArea=ar(e.a);curEv=e;evTripMark(curArea,e);evMark(e);
   const c=e.ch[j],label=c.t();
   guard(clean(label)&&clean(e.t),e.id+' text');
   const res=c.r();evSettle(e,label,true);choices++;
   guard(clean(res)&&tripSettled(curArea,e),e.id+' result '+res);
   if(e.tnId)guard(!stCan(e),e.id+' repeat');
   if(e.field||S.tn[e.tnId].x)guard(/修為|得到|名聲|心境|靈石|衝關|根基/.test(res),e.id+' reward '+res);
   S=JSON.parse(JSON.stringify(S));curEv=null;
 };
 for(const e of EVENTS.filter(e=>e.field||e.tnSeg===1&&fieldWindow[e.tnId])){
   const id=e.tnId;start(e);guard(stCan(e),e.id+' gate');
   if(S.stage>0)S.stage--;else S.realm--;
   guard(!okEv(e),e.id+' early');start(e);
   if(!id){singles++;guard(evCls(e)==='o',e.id);for(const j of [0,1]){start(e);act(e,j)}continue}
   const chain=stIx()[e.a][id].slice(1);stories++;
   guard(!!e.cross===chain.some(x=>x.tnR!==e.rk),id+' cross');
   guard(chain.every(x=>x.rk===x.tnR&&x.fixedReward),id+' scale');
   for(let path=0;path<2**chain.length;path++){
    start(e);
    for(const [i,x] of chain.entries()){
     if(x.rk>S.realm)guard(!stCan(x),x.id+' higher');
     S.realm=x.rk;S.m+=x.tnGap||1;
     if(i&&id==='jx_v08'&&i===1)S.m+=[0,200,999][path%3];
     guard(stCan(x)&&x.ch.length===2,x.id+' choice');act(x,(path>>i)&1);
    }
    guard(S.tn[id].x&&!stCan(e),id+' closed');paths++
   }
   if(e.source){
    for(const key of [e.source,...EV_TWIN[e.source]||[]]){
     start(e);S.evDone[key]=1;tripMigrate(curArea);
     guard(S.tn[id]?.s===1&&!stCan(e)&&S.xw===0&&S.xj===30,id+' migrate '+key);
     const next=chain[1];S.realm=next.rk;S.m+=20;
     guard(stReady(curArea).some(z=>z.e===next),id+' next');
     if(id.startsWith('jx_ep')||id.startsWith('jx_vp')){
      const oldText=next.t;
      guard(!oldText.includes('當年的事又有了下文')&&clean(oldText),id+' old text');
      for(const f of ['a','b']){
       S.tn[id].f=f;
       guard(oldText!==next.t,id+' unknown choice assumes '+f);
      }
      S.tn[id].f='z';
     }
     act(next,0);tripMigrate(curArea);guard(S.tn[id].s===2,id+' after');old++;
    }
   }
 }
 return {stories,singles,paths,choices,old}
 })()"""),flush=True)
 assert not errors,errors
 b.close()
