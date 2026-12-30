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
 const issues=[],ok=(cond,label)=>{checks++;if(!cond)issues.push(label)};
 let checks=0;
 skyCommit=skyPage=skyHome=()=>{};
 for(let i=0;i<8;i++){
  S={...newChar('曉山'),sky:{at:1,top:1,hold:{}},race:'ren',realm:6,stage:3,m:900,age:900,xw:0,journey:{notes:[],seen:{}},stones:300};
  skySetup(S,1);const j=skyJ();hallInit(j,i);const h=j.registry;
  const orig=JSON.stringify(S);
  for(let p=0;p<7;p++)for(const action of ['place','gather','story','hunt','ward'])skyRoute(action,String(p));
  for(const action of ['vault','dive','quit','join','fold','decide'])skyRoute(action,'0');
  ok(orig===JSON.stringify(S),'bypass '+i);
  for(let t=0;t<3;t++){
   hallFriends('talk',t);const m=S.m;
   hallFriends('talk',t);
   ok(S.m===m&&h.bonds[t]===2,'repeat '+i+t);
   S.m+=11;hallFriends('reunion',t);ok(h.bonds[t]===2,'early '+i+t);
   S.m++;hallFriends('reunion',t);hallFriends('reunion',t);ok(h.bonds[t]===4,'reunion '+i+t)
  }
  hallLibrary('inheritance');ok(!h.art,'early inheritance '+i);
  j.rank=2;hallLibrary('inheritance');let m=S.m;hallLibrary('inheritance');ok(h.art&&S.m===m,'inheritance '+i);
  for(let t=0;t<8;t++)skyGive(t,20);
  let herbs=skyCount(0),ore=skyCount(1);
  for(let t=0;t<4;t++)skyWorkshop('make',t);
  ok(skyCount(0)===herbs-4&&skyCount(1)===ore-6+([3,7].includes(i)?1:0),'recipe '+i);
  for(const [n,t] of [[3,3],[5,2],[6,5]])ok(skyCount(t)===(i===n?22:21),'bonus '+i+t);
  skyWorkshop('dose',6);ok(S.xw===Math.floor(need()*(i===5?34:28)/100),'dose '+i);
  S.ins=0;skyWorkshop('usecore',6);ok(S.ins===(i===4?8:5),'core '+i);
  S.pets=[{sp:'fox',act:1,lv:3,st:1,loy:50,age:36}];skyBond('feed',0);ok(S.pets[0].loy===(i===2?60:55),'feed '+i);
  hallTake(10);hallTake(1);ok(j.job.place===0,'exclusive');
  skyField('hunt',0);ok(j.duel.stun===(i===0?1:0),'combat '+i);
  ok(Math.abs(j.duel.atk-.96*(i===7?.8:.85))<1e-6,'armor '+i);
  skyFinishBattle(j.duel,true);ok(j.job.done,'rescue');
  hallDesk('pay');hallDesk('pay');ok(j.merit===20&&j.credit===20,'once');
  for(let p=0;p<7;p++){
    hallTake(p);
    ok(hallActive(p),'permit');
    let snap=JSON.stringify(S);skyRoute('gather',String((p+1)%7));ok(JSON.stringify(S)===snap,'wrong place');
    if([1,4].includes(p))hallRoute('survey',p);
    else skyField([0,3,6].includes(p)?'gather':'ward',p);
    ok(j.job.done,'complete '+i+p);hallDesk('pay')
  }
  ok(j.merit===90,'sum');
  hallTake(7);skyVault('dive',0);skyVault('retreat');
  ok(j.job.done&&j.vault.length===1&&!j.exploring,'vault');
  hallDesk('pay');hallTake(0);S.m+=13;let snapshot=JSON.stringify(S);skyRoute('gather','0');ok(snapshot===JSON.stringify(S),'expired')
 }
 return {checks,issues}
})()`)""")
 print(report)
 assert not errors and not report['issues']
 b.close()
