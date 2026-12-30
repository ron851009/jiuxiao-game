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

 skyCommit=skyHome=()=>{};
 const issues=[],names=new Set(),methods=new Set(),careers=[],ok=(b,s)=>{if(!b)issues.push(s)};
 let tested=0;
 for(let a=0;a<8;a++)for(let ending=0;ending<3;ending++){
   S={...newChar('鏡'),realm:6,stage:3,age:2000,m:101,xj:60,sky:{at:1,top:1,hold:{}},journey:{notes:[],seen:{}}};
   skySetup(S,1);hallInit(skyJ(),a);
   const j=skyJ(),h=j.registry;j.fold=1;
   for(let n=0;n<3;n++){hallFriends('talk',n);names.add(hallFolk[a][n][0])}
   const end=S.m;
   for(let n=0;n<3;n++){
     S.m=h.visits[n]+11;hallFriends('reunion',n);ok(!h.again?.[n],'too early');
     S.m++;hallFriends('reunion',n);ok(h.again?.[n]===S.m,'missing reunion')
   }
   for(let n=0;n<5;n++){
     if(n){
       const before=JSON.stringify(S);
       skyMain('mandate');skyMain('decide',0);ok(before===JSON.stringify(S)&&$('jxSky').textContent.includes(hallRanks[n]),'gate '+n);
       // Previously accepted writ retained while catching up, even on a stale click.
       if(ending===1)h.writ=n;
       const held=JSON.stringify(S);
       skyMain('decide',1);ok(held===JSON.stringify(S),'stale '+n);
       while(j.merit<hallGoals[n]){hallTake(0);skyField('gather',0);hallDesk('pay')}
       if(n>=2){
         const before=JSON.stringify(S);hallChapter(2*n-4);ok(before===JSON.stringify(S),'early chapter')
       }
       hallExam('exam');hallExam('promote',n%2);hallExam('promote',n%2);
       ok(j.rank===n&&h.oath?.teacher===hallFolk[a][0][0],'oath');
       if(n>=2){
         const who=n-2,pick=ending%2,prior=h.bonds[who],credit=j.credit;
         hallChapter(who*2+pick);
         ok(h.bonds[who]===prior+2-pick&&h.after[who].pick===pick&&credit===j.credit,'chapter');
         const after=JSON.stringify(S);hallChapter(who*2+1-pick);
         ok(after===JSON.stringify(S),'chapter twice');tested++
       }
     }
     skyMain('mandate');hallAid(n);ok(h.aid===n,'unlock');hallAid(n);ok(h.aid==null,'toggle');hallAid(n);
     let p=hallPlans[a],bond=h.bonds[p[7]],stock=skyCount(p[8]),merit=j.merit,credit=j.credit;
     skyMain('decide',n===4?ending:n%2);
     ok(j.arc.length===n+1&&h.methods[n].record.includes(p[n+1])&&h.bonds[p[7]]>bond&&skyCount(p[8])>stock&&j.credit-credit===20+n*5&&j.merit-merit===20+n*5+hallExtra[n],'method '+a+' '+n);
     methods.add(p[n+1]);
   }
   ok(j.outcome===ending+1,'ending');
   careers.push([a,j.rank,h.exams.length,j.outcome,h.methods.length]);
   // Existing finished save from test.130 retained without forcing retroactive promotions.
   j.rank=0;delete h.methods;delete h.oath;h.exams=[];
   const settled=JSON.stringify(S);skyMain('plot');skyMain('mandate');skyMain('decide',0);
   ok(settled===JSON.stringify(S),'settled');
 }
 return {names:names.size,methods:methods.size,careers,tested,issues}
})()`)""")
 print(report)
 assert not errors and not report['issues'] and report['names']==24 and report['tested']==72 and report['methods']==40
 b.close()
