"""逐小境界沿用同一角色，實走地點抽選。固定資源與境界，保留已選紀錄。從抽選走到實際選項結算。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
race=os.getenv('JX_RACE','ren');sex=os.getenv('JX_SEX','m');rng=int(os.getenv('JX_SEED','1009'))
assert race in ('ren','mo','yao') and sex in ('m','f')
src=Path(__file__).resolve().parents[1]/"index.html"
url="https://jiuxiao-test.pages.dev/"
html=src.read_text().replace('var COVER_ON=true','var COVER_ON=false').replace('function startBattle(j,fe){','window.probe=s=>eval(s);function startBattle(j,fe){',1)
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(service_workers='block')
 p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if r.request.url==url else r.abort())
 p.goto(url)
 for a in sys.argv[1:] or ['valley','east','north','home','mist','ruin','beast']:
  data=p.evaluate(r"""args=>probe('('+(function areaRun([a,race,sex,rng]){
   const ar=AREAS.concat(TOURS).find(x=>x.id===a);
   let seed=rng; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   S=Object.assign(newChar('曉山'),{realm:1,stage:0,m:300,age:192,sex,race,flags:{explored:1},stones:9000,tn:{},evDone:{},evT:{},stNo:{},recent:[],xj:60});
   S.fate={id:'free'};creating=false;curEv=curArea=null;fadeInit();evInit();delete S.needMode;
   const L=EVENTS.filter(e=>e.a===a),seen=new Set(),rows=[],miss=[],trips=[],cnt=f=>L.filter(f).length;
   let seq=0;
   for(let i=0;i<24;i++){
     S.realm=(i>>2)+1;S.stage=i%4;
     const locked=(a==='ruin'&&i<2)||(a==='beast'&&i<8);
     if(ar.ok&&!!ar.ok()===locked)throw Error(a+' 門檻 '+i);
     if(locked)continue;
     S.age=192+i*60;S.m+=60;S.xw=0;tripMigrate(ar);
     const step=tripOpen(ar),fresh=L.filter(e=>e.w>0&&evCls(e)==='o'&&!evDone(e)&&okEv(e));
     const single=tripOnce(ar,fresh);
     const groups=xs=>new Set(xs.map(e=>[e.id,...EV_TWIN[e.id]||[]].sort()[0])).size;
     const row=[S.realm,S.stage,...step.start.map(x=>x.length),groups(single[0]),groups(single.flat())-groups(single[0]),step.special.length,stReady(ar).length,cnt(e=>e.w>0&&evCls(e)==='r'&&okEv(e))];
     const run=[],names=[],beg=performance.now();let daily=0,n=0,opens=0,ends=0,parked=0;
     const before=tripTurn(S.evT[a]);
     for(;n<140&&run.length<6;n++){
       S.realm=(i>>2)+1;S.stage=i%4;S.m++;S.xj=60;S.stones=9000;S.inj=0;S.xw=0;S.dead=false;
       const active=tripThread(ar),t=tripTurn(S.evT[a]),e=pickEvent(ar);
       const due=a==='home'&&stList(ar).filter(x=>x.ready&&x.e.tnGap>=24&&tripOrdinary(x.e)).sort((x,y)=>x.due-y.due)[0];
       if(due&&e!==due.e)throw Error('回村錯過已到期長線 '+due.id);
       const trail=e.petTrail&&active&&!active.ready&&tripOrdinary(active.e)&&!ar.tour&&!evRest(ar)&&!lampReady(ar)&&!stReady(ar).length&&petTrailOpen(e.petTrail,ar);
       if(!due&&active&&active.ready&&e!==active.e&&e!==CHILDEV)throw Error('錯過當前 '+active.id+' '+e.id);
       const visit=a==='home'&&e.family&&(!e.tnId||e.tnSeg===1)&&active&&!active.ready&&tripOrdinary(active.e)&&!evRest(ar);
       const resume=active&&!active.ready&&!evRest(ar)&&stList(ar).filter(x=>x.ready&&tripOrdinary(x.e)).sort((x,y)=>x.due-y.due)[0];
       if(!due&&resume&&!visit&&e!==CHILDEV&&e!==resume.e)throw Error('同地到期未接回 '+resume.id+' '+e.id);
       if(!due&&!resume&&!trail&&active&&!active.ready&&!visit&&e!==CHILDEV&&!['r','s'].includes(evCls(e))&&e.id!=='ev_quiet')throw Error('等待插線 '+e.id);
       if(e.echoId){echoShow(ar,e.echoId);closeModal();continue}
       curArea=ar;curEv=e;evTripMark(ar,e);evMark(e);
       const kind=tripKind(e),j=e.ch.findIndex(c=>!c.c||c.c());
       if(j<0)throw Error(e.id);
       if(evCls(e)==='r'||evCls(e)==='s')daily++;
       choose(j,true);closeModal();
       if(visit&&S.evT.home.thread!==active.id)throw Error('首遇覆蓋普通續章 '+e.id);
       const st=S.tn?.[e.tnId],head=e.tnId&&stIx()[a][e.tnId][1];
       const finish=head&&tripKind(head)==='start'&&st?.x&&st.s===TNP[e.tnId].segs&&st.s===e.tnSeg;
       if(e.tnSeg===1&&st?.s){opens++;if(head.cross)parked++}
       if(e.tnId&&st?.s===e.tnSeg||kind==='single'&&evDone(e)){
         if(seen.has(e.id))throw Error('重複 '+a+e.id);
         seen.add(e.id);
       }
       const actual=tripTurn(S.evT[a]);
       if(finish)ends++;
       if(actual!==t){
         if(actual!==(t+1)%6||(t<3?!finish:kind!=='single'||!evDone(e)))throw Error('錯誤結算 '+e.id+' '+t+' '+actual);
         run.push(t<3?'完':'單');names.push(e.tnId||e.id);
       }else if(finish&&t<3)throw Error('未計完結 '+e.id);
     }
     row.push(run.join(''),daily,n,opens,ends,parked,stList(ar).filter(x=>x.e.tnR>S.realm).length);rows.push(row);trips.push([n,performance.now()-beg,names]);
     const target='完完完單單單'.repeat(2).slice(before,before+6);
     if(!target.startsWith(row[9]))throw Error(a+' 順序 '+i);
     if(row[9]!==target)miss.push([i,row[9],stList(ar).filter(x=>!x.ready).map(x=>x.id)]);
   }
   // 模擬本世所有普通單次和故事已走完。特殊入口、回音仍可出現。
   for(const x of EVENTS){
     if(x.tnId)S.tn[x.tnId]={s:99,m:0,h:[],x:1,f:''};
     else if(evCls(x)==='o'||x.fu)S.evDone[x.id]=1;
   }
   let empty=0,supply=0;
   curArea=ar;curEv=null;
   for(const row of rows){
     S.realm=row[0];S.stage=row[1];S.inj=0;S.stones=9000;S.dead=false;S.xw=0;
     let useful=0;
     for(let j=0;j<16;j++){
       S.m++;
       const e=pickEvent(ar);empty++;
       if(e.echoId){echoShow(ar,e.echoId);closeModal();continue}
       if(tripKind(e)||e.tnId||e.fu)throw Error(a+' 耗盡仍播 '+e.id);
       if(evCls(e)==='r')useful++;
       evTripMark(ar,e);
     }
     if(!useful)throw Error(a+' 耗盡後沒有日常 '+S.realm+' '+S.stage);
     supply+=useful;
   }
   return {a,race,sex,rng,empty,supply,raw:L.length,retired:cnt(e=>e.retired),twin:cnt(e=>EV_TWIN[e.id]),follow:cnt(e=>e.tnSeg>1),cross:cnt(e=>e.cross),miss,rows,trips}
  }).toString()+')('+JSON.stringify(args)+')')""",[a,race,sex,rng])
  print(json.dumps(data,ensure_ascii=False),flush=True)
  if data['miss']:print('未滿整輪，另列待續',a,data['miss'],file=sys.stderr)
 b.close()
