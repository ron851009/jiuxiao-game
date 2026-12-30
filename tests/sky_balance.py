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
 p.goto(base,wait_until='domcontentloaded',timeout=30000)
 report=p.evaluate("""()=>X.ev(String.raw`(()=>{
 const orig=S,issues=[];let trials=0;
 const ok=(yes,key)=>{trials++;if(!yes)issues.push(key)};
 let seed=1729;
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const prev=Math.random;Math.random=next;

 skyCommit=skyPage=skyHome=()=>{};

 save=render=modal=big=renderTrib=()=>{};if(!$('jxSky'))document.body.insertAdjacentHTML('beforeend','<section id="jxSky"></section>');
 const runs=[],careers=[];
 for(let n=1;n<=32;n++){
   seed=131*n;
   S={...newChar('餘燈'),gg:1,wx:1,xw:0,root:{n:'五靈根',els:'金木水火土',c:1},fame:0,race:'ren',realm:4,stage:0,xj:60,stones:300,age:3600,m:3600,sky:{at:1,top:1,hold:{0:{flags:{jyLord:1}}}},journey:{notes:[],seen:{}}};
   skySetup(S,1);
   if(n%2){hallInit(S.journey,(n>>1)%8);hallFriends('talk',0)}
   const gather=p=>{
     const j=skyJ();
     if(inHall()&&(!hallActive(p)||S.m>=j.job.end)){
       if(j.job)hallDesk(j.job.done?'pay':'cancel');
       hallTake(p);
     }
     skyField('gather',p)
   };
   let attempts=0,refund=0;
   const supply=(i,count)=>{
     let cap=50;
     while(skyCount(i)<count&&cap-->0){
       if(i<2)gather(i);
       else if(i===3&&skyCount(0)&&skyCount(1))skyWorkshop('make',1);
       else if(S.stones>=90)skyMarket('buy',i);
       else gather(0)
     }
     ok(skyCount(i)>=count,'supply '+i);
   };
   const advance=()=>{
    const c=S.sky.crown;
    if(!c)return;
    let cap=15;
    while(c.step+4===S.realm&&cap-->0){
      if(S.inj)skyTraining('rest');
      supply([0,3,7,1,3,7][c.step],[2,1,3,4,2,3][c.step]);
      while(S.stones<70&&cap-->0)gather(0);
      skyCourt('advance')
    }
   };
   if(n%2===0)S.sky.crown={step:0};
   for(let r=4;r<=9&&!S.dead;r++){
     const j=skyJ();
     if(r===5){supply(1,2);skyInsight('learn','ice')}
     if(r===7)skyDao('union',1);
     if(r===8)skyDao('domain',1);
     let cap=50;
     while(S.realm===r&&!S.dead&&cap-->0){
       if(S.inj){skyTraining('rest');continue}
       if(S.xw<need()){skyTraining('full');continue}
       if(!lastStage()){skyTraining('rest');continue}
       if(r===6&&!j.fold){gather(3);skyInsight('fold')}
       for(let a=0;a<5;a++){
         if(r===9&&j.arc.length===4)skyDao('whole');
         if(inHall()&&!j.outcome){
           const a=j.arc.length;
           if(skyPace()<[0,3,6,9,11][a])break;
           if(j.job)hallDesk(j.job.done?'pay':'cancel');
           if(j.rank<a){
             for(let t=0;j.merit<hallGoals[a]&&t<20;t++){
               hallTake(0);skyField('gather',0);hallDesk('pay')
             }
             hallExam('exam');hallExam('promote',a%2);ok(j.rank===a,'exam '+a);
           }
           skyMain('mandate');hallAid(a)
         }
         skyMain('decide',0)
       }
       advance();
       if(r===9)break;
       if(r===4||r===5){
         supply(3,r===4?3:5);attempts++;
         skyTraining('risk');while(TB)tribAct('sky')
       }else skyTraining('rest')
     }
     if(cap<=0||S.dead){issues.push(['failed',n,r,S.realm,S.m,S.xw,j.notes[0],S.dead]);break}
     if(r===6){
       if(inHall()){
         careers.push([n,j.school,j.rank,j.merit,j.registry.exams]);
         ok(j.rank===4&&j.registry.exams.length===4&&j.outcome,'career '+n)
       }
       S.sky.hold[1]={realm:6,journey:j};S.sky.top=S.sky.at=2;S.journey={notes:[],seen:{}};
       S.stones=600;S.xj=60;skySetup(S,2)
     }
   }
   runs.push([n,n%2?'宗門':'征界',attempts,S.m-3600,S.realm,skyJ().outcome,S.sky.crown?.step||0,!!S.dead])
 }
 return {runs,careers,issues:issues.slice(0,2)}
})()`)""")
 print(report)
 assert not report['issues'] and not errors
 b.close()
