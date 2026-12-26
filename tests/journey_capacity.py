"""逐小境界沿用同一角色，實走地點抽選。選擇與結算另由 journeys、各地分支測試覆蓋。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
src=Path(__file__).resolve().parents[1]/"index.html"
url="https://jiuxiao-test.pages.dev/"
html=src.read_text().replace('var COVER_ON=true','var COVER_ON=false').replace('function startBattle(j,fe){','window.probe=s=>eval(s);function startBattle(j,fe){',1)
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(service_workers='block')
 p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if r.request.url==url else r.abort())
 p.goto(url)
 for a in sys.argv[1:] or ['valley','east','north','home','mist','ruin','beast']:
  data=p.evaluate(r"""a=>probe('('+(function areaRun(a){
   const ar=AREAS.concat(TOURS).find(x=>x.id===a);
   let seed=1009; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   S=Object.assign(newChar('曉山'),{realm:1,stage:0,m:300,age:192,sex:'m',race:'ren',flags:{explored:1},stones:9000,tn:{},evDone:{},evT:{},stNo:{},recent:[],xj:60});
   S.fate={id:'free'};creating=false;curEv=null;fadeInit();evInit();
   const L=EVENTS.filter(e=>e.a===a),seen=new Set(),rows=[],miss=[],trips=[],cnt=f=>L.filter(f).length;
   let seq=0;
   for(let i=0;i<24;i++){
     S.realm=(i>>2)+1;S.stage=i%4;
     if((a==='ruin'&&i<2)||(a==='beast'&&i<8))continue;
     S.age=192+i*60;S.m+=60;S.xw=0;tripMigrate(ar);
     const step=tripOpen(ar),fresh=L.filter(e=>e.w>0&&evCls(e)==='o'&&!evDone(e)&&okEv(e));
     const single=tripOnce(ar,fresh);
     const groups=xs=>new Set(xs.map(e=>[e.id,...EV_TWIN[e.id]||[]].sort()[0])).size;
     const row=[S.realm,S.stage,...step.start.map(x=>x.length),groups(single[0]),groups(single.flat())-groups(single[0]),step.special.length,stReady(ar).length,cnt(e=>e.w>0&&evCls(e)==='r'&&okEv(e))];
     const run=[],names=[],beg=performance.now();let daily=0,n=0;
     for(;n<54&&run.length<6;n++){
       S.m++;S.xj=60;S.stones=9000;S.inj=0;S.xw=0;S.dead=false;
       const e=pickEvent(ar);
       if(e.echoId){(S.echoBook??={})[e.echoId]=1;continue}
       curArea=ar;curEv=e;evTripMark(ar,e);evMark(e);
       const kind=tripKind(e),j=e.ch.findIndex(c=>!c.c||c.c());
       if(j<0)throw Error(e.id);
       if(evCls(e)==='r'||evCls(e)==='s')daily++;
       if(e.tnId){
         const s=tns(e.tnId);s.s=e.tnSeg;s.m=S.m;s.d=S.m*30;s.v=0;s.f='';s.x=+(s.s===TNP[e.tnId]?.segs||!svSeg(e.tnId,s.s+1));
       }
       if(e.pri&&!e.tnId&&['jx_j00px2','jx_pi4na1'].includes(e.id))e.ch[j].r();
       evSettle(e,'已選',true);curEv=null;
       if(kind){
         const id=e.tnId||e.id;
         if(seen.has(id))throw Error('重複 '+a+id);
         seen.add(id);run.push(kind==='start'?'開':'單');names.push(id);
       }
     }
     row.push(run.join(''),daily,n);rows.push(row);trips.push([n,performance.now()-beg,names]);
     if(row[9]!=='開開開單單單')miss.push([i,row[9]]);
   }
   return {a,raw:L.length,retired:cnt(e=>e.retired),twin:cnt(e=>EV_TWIN[e.id]),follow:cnt(e=>e.tnSeg>1),cross:cnt(e=>e.cross),miss,rows,trips}
  }).toString()+')('+JSON.stringify(a)+')')""",a)
  print(json.dumps(data,ensure_ascii=False),flush=True)
 b.close()
