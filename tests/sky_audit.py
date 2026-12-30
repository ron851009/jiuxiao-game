"""Isolated browser, synthetic slots only. PREVIEW_BROWSER can override Playwright's binary."""
import os,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path.cwd()
base='https://jiuxiao-test.pages.dev/'
key='jiuxiao_map_rebased_v1_slot_1'
live='live' in sys.argv
with sync_playwright() as pw:
 engine='webkit' if 'webkit' in sys.argv else 'chromium'
 opts={}
 if os.getenv('PREVIEW_BROWSER'):opts['executable_path']=os.environ['PREVIEW_BROWSER']
 if live and os.getenv('HTTPS_PROXY'):opts['proxy']={'server':os.environ['HTTPS_PROXY']}
 b=getattr(pw,engine).launch(**opts)
 p=b.new_page(viewport={'width':360,'height':640},has_touch=True,is_mobile=True,service_workers='block',ignore_https_errors=live)
 p.set_default_timeout(3500)
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(str(e),e.stack[:300])))
 if not live:
  def route(r):
   path=r.request.url.split('?')[0][len(base):] or 'index.html'
   if path=='index.html':
    src=(root/path).read_text().replace('if(COVER_ON&&!previewScene)coverShow();',"window.X={ev:js=>eval(js),skySources,skyAtlas,skySeries,skyOpenAt,skyCases,skyIncidents,skyJ,skyEntry,skyStart,skyAnswer,skySetup,skyVisit,skyCross,skyStuff,skyMarket,skySect,skyField,skyRoad,skyWorkshop,skyVault,skyMain,skyDao,skyInsight,skyPace,skyRank,NPC,life,romOf,skyGate:threeGate,state:()=>S,ITEMS,TIER,TNP,GF,EVENTS,RECIPES,TAL,ZF,SECTS,check:e=>e.c?.(),set:x=>S=x,realm:REALMS};")
    r.fulfill(body=src,content_type='text/html')
   elif r.request.url.startswith(base) and '..' not in path and (root/path).is_file():r.fulfill(path=root/path)
   else:r.abort()
  p.route('**/*',route)
 def state():return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
 def click(k):
  try:p.locator(k).first.tap()
  except Exception:
   print(p.locator('body').inner_text()[-410:])
   raise
 def go(k):click('[data-sky="'+k+'"]:visible')
 def start(o=None):
  if o:p.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,o])
  p.reload(wait_until='domcontentloaded',timeout=30000)
  click('[data-cv=go]')
  p.wait_for_timeout(100)
 def seed(r=4,race='ren'):
  return dict(v=1,name='行舟',sex='f',race=race,log=[],root=dict(n='雙靈根',els='金木',c=1.6),gg=6,wx=7,xj=75,realm=r,stage=0,age=312,m=120,xw=0,flags={},bag={'herb':1},stones=99,fate=dict(id='free',done=True,hist=[]))
 def jump(i):
  go('gate');go('visit:'+str(i))
  if p.locator('[data-sky="enrol:0"]').count():go('enrol:0')
  go('cross:'+str(i))
  p.wait_for_function('([k,i])=>JSON.parse(localStorage.getItem(k)).sky?.at===i',arg=[key,i])
 p.goto(base,wait_until='domcontentloaded',timeout=30000)
 report=p.evaluate("""()=>X.ev(String.raw`(()=>{
 const orig=S;let stories=0,segments=0,choices=0,checks=0,cells=0,issues=[],won=0;
 const test=(w,r,s)=>{S={...newChar('旅人'),sky:{at:w,top:w,hold:{}},realm:r,stage:s,journey:{notes:[],seen:{}}};skySetup(S,w);if(w===1)hallInit(S.journey,0)};
 const methods=new Set(); const texts=[new Set(),new Set(),new Set()],adapted=new Set();
 const traverse=(id,p,n,f)=>{
  const st=tns(id);st.f=f;st.s=n;
  const e=skyEntry({id,p,n});checks++;
  const material=[e.title,e.text,...e.choices.flatMap(x=>x.slice(0,2))].join('');
  if(id.startsWith('nine_')){
    if(n===1&&!f.includes('a'))for(const [label] of e.choices)methods.add(label);

    if(!f.includes('a')&&!f.includes('d'))texts[n].add(e.text);
  }else{
    adapted.add(id);
    if(/黑霧山|萬妖嶺|青石村|清河渡口|百草谷|古修遺跡|邊城荒村/.test(material))issues.push([id,n,'地理']);
  }
  if(!e.choices.length||!e.text||!e.title||/undefined|NaN|⟦|⟧/.test(JSON.stringify(e)))issues.push([id,n,f,'empty body']);
  for(const [label,out,fx] of e.choices){
    if(!label||!out)issues.push([id,n,f,label,out]);
    choices++;
    if(!e.last&&!fx.includes('stop'))traverse(id,p,n+1,f+[...fx.matchAll(/set:(\\w+)/g)].map(m=>m[1]).join(''))
  }
 };
 const commit=skyCommit,home=skyHome;skyCommit=skyHome=skyPage=()=>{};
 for(let w of [1,2])for(let p=0;p<7;p++){
  test(w,3*w+3,3);
  for(let id of skySeries[w][p]){
   traverse(id,p,0,'');stories++;segments+=skySources[id]?.length||3
  }
  for(let stage=skyOpenAt[p];stage<12;stage++){
   test(w,3*w+1+(stage>>2),stage%4);cells++;
   const seen=new Set();let singles=0,starts=0;
   skyJ().tracks[p]={turn:0};
   for(let n=0;n<26&&singles<3;n++){
     S.m+=36;skyStart(p);const c=skyJ().card;if(!c)continue;
     if(!c.n){if(seen.has(c.id))issues.push([p,c.id,'duplicate']);seen.add(c.id);
        if(c.slot==null){starts++;if(skySources[c.id]?.[0].r>S.realm)issues.push([p,c.id,'early'])}else singles++}
     skyAnswer(n%2&&skyEntry(c).choices.length>1?1:0)
   }
   if(starts<3||singles!==3||Object.values(S.tn).filter(st=>st.counted).length!==3)issues.push([w,p,stage,starts,singles]);else won++
  }
 }
 let transfers=0;
 const moved=new Set();
 for(const [p,list] of skySeries[1].entries())for(const id of list){
   const blocks=skySources[id];
   if(!TNP[id])continue;
   for(let n=1;n<blocks.length;n++){
    const r=blocks[n].r;
    if(r<4)continue;
    test(1,r,3);
    S.m=500;
    const branch={s:n,x:0,m:500-blocks[n].gap,f:'a',h:['先前'],began:222};
    const old=S.sky.hold[0]={tn:{[id]:branch}};
    skyInherit(S,S.sky);
    skyInherit(S,S.sky);
    if(blocks[n].gap&&S.journey.tracks[p].later.length!==1)issues.push(['duplicate queue',id]);
    skyStart(p);
    const c=skyJ().card;
    if(c?.id!==id||c.n!==n||old.tn[id]||S.tn[id]!==branch||!branch.detached)issues.push(['migration',id,n]);
    moved.add(id);transfers++
   }
 }
 if(moved.size!==212||transfers!==413)issues.push(['coverage',moved.size,transfers]);
 const scenes={},bodies=new Set(),ids=new Set(),actions=new Set();let main=0;
 for(let w of [1,2])for(let p=0;p<7;p++){
  test(w,3*w+3,3);S.sky.scenes=scenes;
  const j=skyJ();j.tracks[p]={turn:3};
  for(let step=skyOpenAt[p];step<12;step++){
   for(let slot=0;slot<3;slot++){
    const c=skyOne(p,step);j.card=c;
    const e=skyEntry(c);
    if(ids.has(c.id)||bodies.has(e.text)||actions.has(JSON.stringify(e.choices)))issues.push([w,p,c.id,'duplicate']);
    ids.add(c.id);bodies.add(e.text);actions.add(JSON.stringify(e.choices));main++;
    skyAnswer(slot%2);skyAnswer(slot%2)
   }
  }
  for(let n=0;n<3;n++){
   const c=skyOne(p,11);j.card=c;
   const e=skyEntry(c);if(ids.has(c.id)||bodies.has(e.text))issues.push([c.id,'reserve']);
   ids.add(c.id);bodies.add(e.text);skyAnswer(n%2)
  }
  if(skyOne(p,11)||skyOne(p,skyOpenAt[p]))issues.push([w,p,'replay'])
 }
 test(1,4,0);S.sky.hold[0]={journey:{seen:{'one-1-2-1':1}}};
 if(!skyOne(0,0)||!S.sky.scenes['old-8'])issues.push(['migration']);
 // Advance a continuous save through every open stage, without clearing its history.
 const allIds=new Set(), allScenes={},finished=[],stranded=[];
 for(const w of [1,2]){
  test(w,3*w+1,0);S.sky.scenes=allScenes;
  for(let step=0;step<12;step++){
   S.realm=3*w+1+(step>>2);S.stage=step%4;S.xw=0;
   for(let p=0;p<7;p++){
    if(step<skyOpenAt[p])continue;
    const j=skyJ();j.tracks[p]??={turn:0};
    let singles=0,opens=0,order='';
    for(let turn=0;turn<90&&singles<3;turn++){
     if(w===1&&(!hallActive(p)||j.job.end<=S.m)){
       if(j.job)hallDesk(j.job.done?'pay':'cancel');
       hallTake(p);
       if(!hallActive(p))issues.push(['permit',step,p])
     }
     skyField('story',p);const c=j.card;if(!c)continue;
     if(!c.n){
      if(allIds.has(c.id))issues.push(['repeat',c.id]);
      allIds.add(c.id);
      if(c.slot!=null)singles++;else opens++;
     }
     const prior=j.tracks[p].turn;
     skyAnswer(0);skyAnswer(0);
     if(j.tracks[p].turn!==prior)order+=c.slot==null?'E':'S';
     if(c.slot==null&&j.seen[c.id]){
       if(!S.tn[c.id].x||S.tn[c.id].counted&&S.tn[c.id].detached)issues.push([c.id,'wrong-credit']);
       finished.push(c.id)
     }
    }
    if(opens<3||singles!==3||order!=='EEESSS')issues.push(['capacity',w,step,p,opens,singles])
   }
  }
  for(let p=0;p<7;p++){
   const tr=skyJ().tracks[p];
   if(tr.open||tr.later.length)stranded.push([w,p,tr])
  }
 }
 if(stranded.length)issues.push(['waiting',stranded]);
 skyCommit=commit;skyHome=home;S=orig;
 if(methods.size!==360)issues.push(["solutions",methods.size]);if(texts.some(t=>t.size!==180))issues.push(["distinct scene count",texts.map(x=>x.size)]);return {methods:methods.size,scenes:texts.map(x=>x.size),adapted:adapted.size,transfers,lines:moved.size,uniqueFlow:allIds.size,finish:finished.length,distinct:ids.size,main,stories,segments,checks,choices,cells,won,issues:issues.slice(0,12),errors:issues.length}
})()`)""")
 print(report)
 assert not errors and not report["errors"] and report["won"]==106 and report["distinct"]==360 and report["main"]==318
 b.close()
