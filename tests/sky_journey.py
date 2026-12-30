"""Isolated browser, synthetic slots only. PREVIEW_BROWSER can override Playwright's binary."""
import os,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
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
  go('gate');go('visit:'+str(i));go('cross:'+str(i))
  p.wait_for_function('([k,i])=>JSON.parse(localStorage.getItem(k)).sky?.at===i',arg=[key,i])
 p.add_init_script("let pageSeed=131; Math.random=()=>((pageSeed=Math.imul(pageSeed,1664525)+1013904223>>>0)/4294967296)")
 p.goto(base,wait_until='domcontentloaded',timeout=30000)
 report=p.evaluate("""()=>X.ev(String.raw`(()=>{
let out=[];if(!$('jxSky'))document.body.insertAdjacentHTML("beforeend",'<section id="jxSky"></section>');creating=false;skyCommit=skyHome=render=save=modal=renderTrib=()=>{};
for(let k=0;k<32;k++){
 let seed=178917+k,log=[],steps=0,guards=0,bought=0;
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 $('modal').close();BT=TB=curEv=curTask=null;creating=false;S=Object.assign(newChar('枝'),{realm:0,root:{n:ROOTS[4].n,c:ROOTS[4].c,els:'水火木金土'},gg:1,wx:1,sex:'f',race:'ren',age:192,m:0,xj:55,fate:{id:'free',done:true,hist:[]}});
 S.xj=70;S.mode='free';fadeInit();evInit();let l=0,visits=0,quick=0;
 while(!S.dead&&S.realm<4&&l++<1700){
  if(canBreak()){log.push([S.realm,S.age,chance(),S.xj]);breakThrough()}
  else if(S.realm===0||S.inj||l%5===0||visits>1150){S.wake=0;S.useStone=true;secluding=true;secludeCore(S.inj||12);secluding=false}
  else {
   visits++;curEv=null;let areas=AREAS.map((a,i)=>['valley','mist','ruin','beast'].includes(a.id)&&a.ok()?i:-1).filter(i=>i>=0);
   if(visits%3===1)tourGo(Math.floor(visits/3)%3);else explore(areas[Math.floor(visits/8)%areas.length]);
   if(curEv){
    let q=curEv.ch.findIndex((c,i)=>!curFe[i]&&(!c.c||c.c()));
    if(q<0)q=curEv.ch.findIndex(c=>!c.c||c.c());
    if(q<0)throw Error(curEv.id);
    choose(q);
    if(BT){battleAct('quick');quick++}
   }
  }
 }
 curEv=curArea=null;touring=false;
 log.push(['walk',visits,quick,S.age,S.realm,S.stones]);
 if(S.realm!==4||S.dead){out.push([k,S.root,S.gg,S.wx,S.realm,false,S.age,S.dead,S.fails,l,guards,bought,log]);continue}
 for(let w of [1,2]){
  skyVisit(w,k%8);skyCross(w);
  if(S.sky?.at!==w)throw Error('cross '+w+' '+S.realm+' '+skyBlocked());
  if(w===1)hallFriends('talk',0);
  function get(i){let j=skyJ();if(!hallActive(i)||j.job.end<=S.m){if(j.job)hallDesk(j.job.done?'pay':'cancel');hallTake(i)}skyField('gather',i)}
  while(!S.dead&&steps++<360&&S.realm<=3*w+3&&!skyJ().fulfilled){
   if(S.inj||S.xw<need()){skyTraining('full');continue}
   if(!lastStage()){skyTraining('rest');continue}
   let r=S.realm;
   if(r===4||r===5){
    if(r===5&&!lawAny()){get(1);skyInsight('learn','ice')}
    for(let i=0;skyCount(3)<2*r-5&&i<60;i++)if(S.stones<65)get(0);else{skyMarket('buy',3);bought++}
    log.push([r,S.age,chance(),S.xj,S.stones,skyCount(3)]);skyTraining('risk');while(TB&&guards++<200)tribAct('sky');
   }else{
    if(r===6){get(3);skyInsight('fold');hallDesk('pay');
     for(let i=0;i<5;i++){
      const j=skyJ();
      if(i){
       for(let t=0;t<30&&j.merit<hallGoals[i];t++){
        hallTake(0);skyField('gather',0);hallDesk('pay')
       }
       hallExam('exam');hallExam('promote',(k+i)%2);
       if(j.rank!==i)throw Error('exam '+i+' '+j.merit);
      }
      skyMain('mandate');hallAid(i);skyMain('decide',i===4?k%3:i%2);
      log.push(['act',i+1,S.age,j.merit,j.rank,j.registry.exams.slice()])
     }
    log.push(['end',skyJ().school,skyJ().rank,skyJ().merit,skyJ().outcome]);if(!skyJ().outcome)throw Error('blocked')}
    if(r===7)skyDao('union',1+k%2);
    if(r===8)skyDao('domain',2-k%2);
    if(r===9){for(let i=0;i<4;i++)skyMain('decide',i%2);skyDao('whole');skyMain('decide',k%3)}
    log.push([r,S.age,S.stones]);skyTraining('rest');if(r===9)skyAfter('stay')
   }
  }
  if(S.dead||steps>=360)break
 }
 out.push([k,S.root,S.gg,S.wx,S.realm,!!S.journey?.fulfilled,S.age,S.dead,S.fails,steps,guards,bought,log]);
}
return out
})()`)""")
 print(json.dumps(report,ensure_ascii=False))
 assert len(report)==32 and not errors
 wins=[v for v in report if v[4]==9 and v[5] and not v[7] and len([s for s in v[-1] if s[0]=='act' and s[1]==5 and s[4]==4 and len(s[5])==4])==1]
 print('PASS 凡人起步至道極，四次考核及宗門五幕',len(wins),'/',len(report),'壽元消耗月數',min(v[6] for v in report)-192,max(v[6] for v in report)-192)
 assert len(wins)==32
 b.close()
