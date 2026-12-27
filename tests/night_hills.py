from playwright.sync_api import sync_playwright
import pathlib,json,sys
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport=dict(width=390,height=844))
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 html=(pathlib.Path(__file__).resolve().parents[1]/'index.html').read_text().replace('function startBattle(j,fe){','window.runNight=code=>eval(code);function startBattle(j,fe){').replace('var COVER_ON=true','var COVER_ON=false')
 page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html') if route.request.resource_type=='document' else route.abort())
 page.goto('http://localhost/')
 page.evaluate("()=>{start({S:{...newChar('山客'),race:'ren',realm:1}});evInit();fadeInit()}")

 def run(src):
  return page.evaluate('code=>runNight(code)','(()=>{'+src+'})()')
 result=run(r"""const check=(v,k)=>{if(!v)throw Error(k)}, fresh=JSON.stringify(S),old=JSON.parse(fresh)
const L=EVENTS.filter(e=>['mist','beast','ruin'].includes(e.a)&&(e.tnId?.startsWith('nt_')||e.op&&e.fixedReward))
let ids=new Set,txt=new Set,paths=0,opts=0,singles=0,stories=0
for(const e of L){
 check(EVENTS.filter(o=>e.id===o.id).length===1,e.id)
 if(e.tnSeg>1)continue
 check(!txt.has(e.t),e.id);txt.add(e.t)
 if(e.tnId)check(!tripKind(e)===stIx()[e.a][e.tnId].some(x=>x.tnR!==e.tnR),e.id+' cross')
 const [r,st]=e.op,i=4*(r-1)+st
 for(let j=-1;j<24;j++){S.realm=1+(j>>2);S.stage=j&3;check(stCan(e)===(j>=i),e.id+' open '+j)}
 const reset=()=>{S=JSON.parse(fresh);S.realm=r;S.stage=st;S.m=5}
 function branch(ev,j){
 const ch=ev.ch.filter(c=>!c.c||c.c());check(ch.length===2,ev.id+' choices');check(!/[⟦⟧]|undefined|NaN/.test(ev.t),ev.id+' text')
 curEv=ev;curArea=AREAS.find(x=>x.id===ev.a);check(ev.fixedReward&&ev.rk===(ev.tnR||ev.op[0]),ev.id+" reward tier");const label=ch[j].t(),out=ch[j].r();check(out&&!/undefined|NaN|[⟦⟧]/.test(label+out),ev.id+' output');evSettle(ev,label);opts++
 }
 if(!e.tnId){singles++;for(let j=0;j<2;j++){reset();check(evCls(e)==='o'&&!evDone(e),e.id+' fresh');branch(e,j);check(evDone(e),e.id+' done')};continue}
 stories++
 const seq=stIx()[e.a][e.tnId].slice(1);check(seq.length>=3&&seq.length<=6,e.id+' length')
 for(let mask=0;mask<2**seq.length;mask++){
 reset()
 for(let j=0;j<seq.length;j++){
 const ev=seq[j]
 if(j){check(!stCan(ev),ev.id+' gap');S.m+=ev.tnGap;if(S.realm<ev.tnR)check(!stCan(ev),ev.id+' realm');S.realm=ev.tnR;S.stage=3}
 check(stCan(ev),ev.id+' ready');branch(ev,(mask>>j)&1)
 S=JSON.parse(JSON.stringify(S));check(!stCan(ev)&&!stCan(e),ev.id+' replay')
 }
 check(S.tn[e.tnId].x,e.id+' end');paths++
 }
}
curEv=curArea=null;S=old;return {stories,singles,paths,opts,total:L.length}
""")
 print(result)
 assert result==dict(stories=209,singles=150,paths=1784,opts=5892,total=790)
 print(run(r"""const results=[]
for(const a of ['mist','ruin','beast']){
 curEv=curArea=null;S={...newChar('雲'),realm:3,stage:3,race:'ren',m:6};evInit();fadeInit()
 const area=AREAS.find(x=>x.id===a),e=EVENTS.find(e=>e.a===a&&e.op&&e.tnSeg===1)
 const ok=(x,m)=>{if(!x)throw Error(a+m)}
 const prev=Math.random
 try{
  Math.random=()=>0
  ok(stOpen(area)?.rk===3,'rk')
  const active=EVENTS.filter(x=>x.a===a&&x.tnSeg===1&&x.op&&stCan(x)&&x.rk===3)
  for(const x of active)tns(x.tnId).x=1
  ok(!stOpen(area,true),'only')
  if(a!=='beast')ok(stOpen(area)?.rk!==3,'fallback')
  S.evT={[a]:{n:4,hv:3,i:{},c:{}}};ok(['r','s'].includes(evCls(pickEvent(area))),'daily')
  S.xw=0;const gain=Math.round(need()*.02);tvFx('pct2');ok(S.xw===gain,'pct')
  S.xw=need();S.ins=0;tvFx('pct2');ok(S.ins===2,'neck')
  S.evDone={};const o=EVENTS.find(x=>x.a===a&&x.op&&!x.tnId);S.evSeen={[o.id]:1};delete S.evDone;evInit();ok(evDone(o),'legacy')
  results.push(a)
 }finally{Math.random=prev}
}
return results
"""))
 page.evaluate("()=>{curEv=curArea=null;start({S:{...newChar('山客'),race:'ren',realm:1}});evInit();fadeInit()}")
 for w,h in [(390,844),(844,390)]:
  page.set_viewport_size(dict(width=w,height=h))
  for single in [False,True]:
   print(w,h,run('const single='+json.dumps(single)+';'+r"""let out=[]
curEv=curArea=null;S={...newChar('山客'),race:'ren',realm:1};evInit();fadeInit();const seed=JSON.stringify(S),check=(v,k)=>{if(!v)throw Error(k)}
for (const [a,r,st] of [['mist',1,2],['ruin',1,3],['beast',3,2]]){
 S=JSON.parse(seed);S.realm=r;S.stage=st;S.age=16*12;S.xw=0;S.m=1;S.stones=900
 if(single)S.evT={[a]:{step:tripStep(),turn:3,byEnd:1,n:0,i:{},c:{},w:-99}}
 let tries=0
 for(;tries<120;tries++){
 const prev=JSON.stringify(S);areaModal()
 const click=q=>{const btn=document.querySelector('#card '+q);check(btn&&!btn.disabled,q+document.querySelector('#card').innerText.slice(0,80));btn.click()}
 click('[data-m=place][data-id='+a+']')
 click('[data-m=area]')
 if(single ? curEv?.op&&!curEv.tnId : curEv?.tnId?.startsWith('nt_')){
 const id=curEv.id,tn=curEv.tnId
 click('[data-m=ch]');save();const d=readSlotData(curSlot);check(tn?d?.tn?.[tn]?.s===1:d?.evDone?.[id],a+' save '+id);start({S:d});check(tn?S.tn[tn].s===1:S.evDone[id],a+' restore')
 out.push([a,id,tries+1]);break
 }
 S=JSON.parse(prev);curEv=null;curArea=null;closeModal()
 }
 check(tries<120,a+' rng')
}
return out
"""))
 # 建角本身會擲根骨、悟性，影響劍塚能否首次接劍。建角與行程分別固定亂數。
 rows=run(r"""curEv=curArea=null;
const saved=Math.random, report=[];let state=1;
Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
S={...newChar('山客'),race:'ren',realm:1};evInit();fadeInit();const seed=JSON.stringify(S);state=78;
try{
for(const a of ['mist','ruin','beast']){
 S=JSON.parse(seed);Object.assign(S,{tn:{},evT:{},stNo:{},flags:{explored:1},evDone:{},m:1200,age:240,bag:{},recent:[],qyx:{}})
 const ar=AREAS.find(e=>e.id===a),seen=new Set()
 for(let i=0;i<24;i++){
  const seq=[],chosen=[];let trips=0,backup=0
  const visits=[];let at100=null,at140=null;
  // 保留 100 趟與 140 趟的實況。只在有戰敗重試的格子繼續觀察，逐月驗證能否自然收尾。
  for(;trips<200&&seq.length<6;trips++){
   if(trips===100){
     at100=seq.join('');
     if(!visits.some(v=>v[2]<v[1]))break;
   }
   if(trips===140)at140=seq.join('');
   Object.assign(S,{realm:1+(i>>2),stage:i%4,xw:0,inj:0,dead:false,stones:5000});S.m++
   if(!ar.ok())break
   const e=pickEvent(ar)
   if(e.echoId){echoShow(ar,e.echoId);closeModal();continue}
   const t=tripTurn(S.evT[a]),k=tripKind(e),j=e.ch.findIndex(c=>!c.c||c.c())
   if(j<0)throw Error(e.id+' no choice')
   evTripMark(ar,e);curArea=ar;curEv=e;evMark(e)
   choose(j,true);closeModal()
   if(e.tnId==='xs_qm'){
     const x=S.tn.xs_qm; visits.push([trips+1,e.tnSeg,x.s,!!x.x]);
     if(x.s<e.tnSeg&&tripTurn(S.evT[a])!==t)throw Error('重試算作完結');
   }
   if(tripTurn(S.evT[a])!==t){
    if(t<3?(!S.tn?.[e.tnId]?.x||e.tnSeg!==TNP[e.tnId].segs||!tripOrdinary(e)):(k!=='single'||!evDone(e)))throw Error('settlement '+e.id);
    if(seen.has(e.id))throw Error('repeated '+a+i+e.id)
    seen.add(e.id);seq.push(t<3?'T':'O');chosen.push(e.id);if(tripTier(e)===1)backup++
   }
  }
  if(ar.ok()!==(a==='mist'||(a==='ruin'?i>=2:i>=8)))throw Error('gate '+a+i)
  if(ar.ok()&&seq.join('')!=='TTTOOO')throw Error(JSON.stringify({a,i,seq,chosen,visits}));
  report.push({a,i,trips,backup,chosen,visits,at100,at140})
 }
}
}finally{Math.random=saved;S=JSON.parse(seed);curArea=curEv=null}
return report
""")
 assert len(rows)==72
 print("青冥劍塚（小境、100 趟、140 趟、實際趟數、分段進度）",[(x["i"],x["at100"],x["at140"],x["trips"],x["visits"]) for x in rows if x["visits"]])
 for area in ['mist','ruin','beast']:
  part=[x for x in rows if x['a']==area and x['trips']]
  print(area,len(part),sum(x['trips'] for x in part),sum(x['backup'] for x in part),[(x['i'],len(x['chosen'])) for x in part if len(x['chosen'])<6])
 assert not errors,errors
 b.close()
