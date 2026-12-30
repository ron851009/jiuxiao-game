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
 const allow=k=>!(earthRank(k)>3);
 for(let r=0;r<=6;r++){
   S={...newChar('留影'),realm:r,stage:3,flags:r>3?{skyLanding:1}:{},org:{t:'sect',sid:'qingyun',c:999999,r:3},stones:999999};
   for(const id of ['valley','mist','ruin','lake','beast'])for(let t=0;t<3;t++){
     ok(Object.keys(gdLoot(id,t)).every(allow),id+t);
     ok(Object.keys(gdPack(id)).every(allow),'first '+id)
   }
   for(let i=0;i<300;i++){
     S.auc=null;
     ok(aucLots().every(l=>l.k==='anc'||l.k==='gf'&&GF[l.id].gr<=3||l.k==='i'&&allow(l.id)),'auc');
     ok(giveAnc().gr<=3,'anc');S.arts=[];
     const out=rollRew(i%5+1,true);
     ok(out.every(x=>x.t==='gf'?GF[x.id].gr<=3:x.t!=='i'||allow(x.id)),JSON.stringify(out))
   }
   for(const k of Object.keys(SECTS).filter(k=>!skyUpperSect(k))){
     S.org.sid=k;
     ok(shopList().every(x=>x.k?allow(x.k):x.gf?GF[x.gf].gr<=3:x.art[1]<=3),k)
   }
   for(const [i,x] of [...BLK,BLK4].entries()){
     S.bk4={y:year(),n:2};S.stones=999999;const n=S.bag[x.id]||0;blackBuy(i);
     ok(allow(x.id)&&S.bag[x.id]===n+1,'black '+i)
   }
   ok(itGr('fy')===3&&earthRank('core3')===3&&itGr('core3')===4,'tiers')
 }
 const old={bag:{star:2,core4:3,core3:4,'fy~4':1,iceegg:1},arts:[{u:1,gr:5,lv:6}],eq:{wpn:1},gfs:['tuna']};
 earthSeal(old);const after=JSON.stringify(old);earthSeal(old);
 ok(after===JSON.stringify(old)&&old.bag.iceegg===1&&old.bag.core3===4&&old.heirloom.stock.star===2&&old.heirloom.stock.core4===3&&old.heirloom.stock['fy~4']===1&&!old.eq.wpn&&old.heirloom.arts[0].lv===6,'seal');
 S={...newChar('待續'),realm:3,stage:3,deferSeal:1,bag:{core5:1},arts:[],gfs:['tuna']};
 const pa=curArea,pe=curEv;
 curArea={id:'valley'};curEv={id:'tn_rt_stone_2'};
 ok(gameSnapshot().pendingTour&&S.bag.core5===1&&!S.heirloom,'pending intact');
 curArea=curEv=null;gameSnapshot();gameSnapshot();
 ok(!S.deferSeal&&!S.bag.core5&&S.heirloom.stock.core5===1,'post-settlement');
 curArea=pa;curEv=pe;
 ok(LW.every(x=>lwGr(x.r)<=3),'local spirits');
 Math.random=prev;S=orig;return {trials,issues:issues.slice(0,10)}
})()`)""")
 print(report)
 assert not report['issues'] and not errors
 b.close()
