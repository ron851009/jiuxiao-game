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
 const orig=S,issues=[];let trials=0;
 const ok=(yes,key)=>{trials++;if(!yes)issues.push(key)};
 let seed=1729;
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const prev=Math.random;Math.random=next;

 skyCommit=skyPage=skyHome=()=>{};
 const init=(w,r=3*w+1)=>{
   S={...newChar('青石'),race:'ren',realm:r,stage:3,age:300,m:120,stones:8000,gg:1,wx:1,xw:0,sky:{at:w,top:w,hold:{}},journey:{notes:[],seen:{}},pets:[]};
   skySetup(S,w);if(w===1)hallInit(S.journey,0);return S.journey
 };
 let guild=0,orders=0,wins=0,loss=0,tries=0,retries=0;
 for(let w of [1,2]){
   for(let i=0;i<8;i++)for(let fast of [false,true]){
     const j=init(w);
     if(w===1)j.school=i;else skySect('join',i);skySect('work');
     skyBoard('accept',0);ok(!j.notice,'overlap');
     S.pets=[{sp:'fox',act:1,lv:2,st:1,loy:70,age:12}];j.craft.qi=1;
     for(let k=0;k<8;k++)skyGive(k);
     skyRunDuty(fast);ok(j.job?.done&&S.m===(fast?121:122),'route '+w+i);
     skySect('pay');skySect('pay');ok(j.credit===10&&S.stones===(w===1?8080:8060)&&j.jobs===1,'pay '+i);guild++
   }
   for(let i=0;i<6;i++)for(let n of [0,1]){
     const j=init(w);S.m+=i;skyBoard('accept',i);skySect('work');ok(!j.job,'board overlap');
     const c=j.notice.reward;
     skyGive(skyNotices[w-1][i][6]);skyBoard('deliver',n);skyBoard('deliver',n);
     ok(j.delivered?.length===1&&S.stones===8000+c&&!j.notice,'delivered');
     S.m=126+i;skyBoard('accept',i);ok(!j.notice,'done');orders++
   }
   init(w);skyBoard('accept',0);S.m+=5;skyBoard('deliver',1);ok(!skyJ().notice&&S.stones===8000,'expired');
   init(w);skyBoard('accept',0);skyBoard('withdraw');ok(!skyJ().notice&&S.stones===8000,'cancel');
 }
 for(let n=1;n<=32;n++){
   seed=15841*n;const c={step:0};
   for(let w of [1,2]){
     const r=3*w+3,j=init(w,r);j.outcome=1;
     for(let i=0;i<7;i++){
       if(w===1){delete j.job;hallTake(i)}
       skyField('hunt',i);const b=j.duel;
       for(let t=0;t<40&&j.duel;t++)skyStrike(b.intent.k==='smash'?'def':b.mp>=30?'skill':'atk');
       ok(!j.duel,'stuck');
       if(S.inj){loss++;skyTraining('rest')}else wins++;
       const stone=S.stones;skyFinishBattle(b,true);ok(stone===S.stones,'repeat')
     }
     S.sky.crown=c;S.sky.hold[0]={flags:{jyLord:1}};
     for(let i of [0,1,3,7])skyGive(i,50);
     for(let a=0;a<25&&c.step<3*w;a++){
       const p=c.step;skyCourt('advance');tries++;
       if(c.step===p){retries++;skyTraining('rest')}
     }
     ok(c.step===3*w,'advance');
     if(w===1){S.sky.top=2;S.sky.hold[2]={realm:7};for(let i=0;i<40;i++){skyField('gather',0);skyXP(75);skyTraining('full')}ok(S.xw===0&&S.realm===6,'suppressed')}
   }
   ok(c.end==='independent','crown')
 }
 return {guild,orders,wins,loss,tries,retries,trials,issues:issues.slice(0,10)}
})()`)""")
 print(report)
 assert not report['issues'] and not errors
 b.close()
