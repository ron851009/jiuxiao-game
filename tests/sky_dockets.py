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

 // test.130 audit columns, in original catalog order. Include UI text, flag,
 // effective choice, outcome, effect and actual result as well as the ID and path.
 const chapters=[],singles=[],runs=[],issues=[];
 const check=(v,k)=>{if(!v&&issues.length<10)issues.push(k)};
 skyCommit=skyHome=()=>{};
 S={...newChar('鳴'),race:'ren',realm:6,stage:3,m:101,xj:10,tn:{},sky:{at:1,top:1,hold:{}},journey:{notes:[],seen:{}}};
 skySetup(S,1);hallInit(skyJ(),1);
 const baseline=JSON.stringify(S),keys=new Set();
 let ends=0,one=0,cross=0;
 for(let p=0;p<7;p++){
   for(const id of skySeries[1][p]){
     keys.add(id);S=JSON.parse(baseline);
     const d=hallCases[id];check(d.length===4,id);
     for(let n=0;n<(skySources[id]?.length||3);n++){
       const e=skyEntry({id,p,n});chapters.push([1,p,id,n,e.title,e.text,e.choices])
     }
     const walk=(n,path)=>{
       const j=skyJ();
       if(!n){j.tracks[p]={turn:0,byEnd:1,later:[],open:id};j.card={id,p,n}}
       else{S.m+=36;skyStart(p);cross++}
       const c=j.card,e=skyEntry(c),html=skyEncounter();
       check((n||html.includes(hallLeads[id]))&&c.id===id&&c.n===n&&html.includes(d[0])&&(!n||html.includes(d[1])),[id,n]);
       const prev=JSON.stringify(S);
       for(const [i,[label,out,fx]] of e.choices.entries()){
         S=JSON.parse(prev);const u=skyJ();
         skyAnswer(i);
         const st=S.tn[id],res=u.notes[0],r=u.dockets[id],once=JSON.stringify(S);
         skyAnswer(i);
         check(once===JSON.stringify(S)&&!u.card&&r.label===label&&hallReceipt().includes(r.order),[id,path,i,'repeat']);
         check(st.h.at(-1)===out&&!!u.seen[id]===e.last&&u.tracks[p].turn===(e.last?1:0)&&html.includes(esc(label)),[id,path,i,'branch']);
         runs.push([id,n,path+i,st.f,e.text,label,out,fx,res]);
         if(e.last){
           check(e.choices.length===2&&r.state==='結案'&&r.order===d[i+2]&&hallOrders(p).includes(r.order),[id,path,i,'end']);
           ends++
         }else{
           check(r.state==='續辦'&&r.order===d[1]+'？',id);walk(n+1,path+i)
         }
       }
     };
     walk(0,'')
   }
   for(const row of skyScenes[1][p]){
     const id=row[0],d=hallCases[id];singles.push([1,p,...row]);keys.add(id);
     for(const i of [0,1,-1]){
       S=JSON.parse(baseline);const j=skyJ();
       j.job={place:p,kind:'site',end:S.m+1,title:'巡視'};
       j.tracks[p]={turn:3,byEnd:1,later:[]};j.card={id,p,slot:0,step:11,n:0};
       check(skyEncounter().includes(hallLeads[id])&&skyEncounter().includes(d[0]),id);skyAnswer(i);
       const r=j.dockets[id],once=JSON.stringify(S);
       skyAnswer(i);
       check(once===JSON.stringify(S)&&j.seen[id]&&j.tracks[p].turn===(i<0?3:4),id);
       check(hallHandIn(j.job).includes(r.order)&&r.state===(i<0?'辭案':'結案')&&(i<0||r.order===d[i+1]),id);
       one++
     }
   }
 }
 check(keys.size===426&&new Set(Object.values(hallLeads)).size===426&&Object.keys(hallCases).length===426,'count');
 return {chapters,singles,runs,ends,one,cross,issues}
})()`)""")
 import hashlib
 print({k:v for k,v in report.items() if k not in ('chapters','singles','runs')})
 assert not errors and not report['issues']
 for k,d in [('chapters','dedfe018d9790900aa823d9d6993b3286ed5246449d4dddc45850d74ddeb97e8'),('singles','6075101b39be0baab17b9797a75503ac873e605b1d2e4ef10c3db3ca777ae772'),('runs','8a619761f5cf62f9f61ce9473ed3bae4ebfd137072c9b3bd1772779dc8854cac')]:
  h=hashlib.sha256(json.dumps(report[k],ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
  print(k,len(report[k]),h)
  assert h==d
 b.close()
