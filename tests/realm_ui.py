# Set QA130 to the synthetic qa130 folder in the regression evidence bundle.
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
 p=b.new_page(viewport={'width':int(os.getenv('WIDTH','360')),'height':int(os.getenv('HEIGHT','640'))},has_touch=True,is_mobile=True,service_workers='block',ignore_https_errors=live)
 p.add_init_script("Math.random=()=>0.014")
 p.set_default_timeout(45000 if live else 9000)
 errors=[]
 p.on('requestfailed',lambda r:print('request failed',r.url,r.failure))
 p.on('pageerror',lambda e:(errors.append(str(e)),print(str(e),e.stack[:300])))
 if not live:
  def route(r):
   path=r.request.url.split('?')[0][len(base):] or 'index.html'
   if r.request.url.startswith(base) and '..' not in path and (root/path).is_file():r.fulfill(path=root/path)
   else:r.abort()
  p.route('**/*',route)
 def state():return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
 def click(k):
  try:p.locator(k).first.tap()
  except Exception:
   print(p.locator('body').inner_text()[-410:])
   raise
 from sky_nav import sky_go
 def go(k):sky_go(p,click,k)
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
 res=p.goto(base,wait_until='domcontentloaded',timeout=35000)
 assert res.body()==(root/'index.html').read_bytes()
 import copy
 src=Path(os.environ.get('QA130','../qa130'))
 def fixture(k):return json.loads((src/(('wk' if engine=='webkit' else 'cr')+k+'.json')).read_text())
 def run(*keys):
  for k in keys:go(k)
 def j():return state()['journey']
 def btn(k):return p.locator('[data-sky="'+k+'"]').first
 def shot(tag):
  p.locator('#coverOut').wait_for(state='hidden')
  if p.locator('.realmOrder').count():assert p.locator('.triptych img').count()==3
  p.wait_for_function("()=>[...document.querySelectorAll('.triptych img,#valley footer img')].every(i=>i.complete&&i.naturalWidth>0)")
  p.wait_for_timeout(260)
  p.screenshot(path='../verify135/'+engine+('-live-' if live else '-')+tag+'.png',timeout=12000)
 dims=[(390,844),(320,480),(320,568),(360,640),(430,932),(568,320),(844,390)]
 def size(w,h):
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(170)
 def check(sel):
  bad=p.evaluate("""s=>[...document.querySelectorAll(s+' button')].filter(b=>{let r=b.getBoundingClientRect();return r.width && (r.left< -1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top< -1||r.height<31||document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==b)}).map(b=>[b.innerText,b.getBoundingClientRect().toJSON()])""",sel)
  if bad:print('layout',sel,p.viewport_size,bad)
  return len(bad)
 bad=0
 def screens(tag,sel='#jxSky'):
  global bad
  for w,h in dims:
   size(w,h);shot(tag+str(w)+'x'+str(h));bad+=check(sel)
  size(390,844)
 for i in range(8):
  o=fixture('base');o['journey']['school']=i;start(o)
  p.locator('.realmOrder').wait_for()
  p.wait_for_function("i=>performance.getEntriesByType('resource').some(v=>v.name.endsWith('/realms/'+i+'.webp'))",arg=i)
  assets=p.evaluate("performance.getEntriesByType('resource').map(e=>e.name.split('/').pop()).filter(n=>/^[0-7]\\.webp$/.test(n))")
  assert set(assets)=={str(i)+'.webp'},assets
  print('school',i,p.locator('.inscription').inner_text().splitlines(),assets)
  size(390,844);shot('school'+str(i));bad+=check('#jxSky')
  if i==1:screens('moon')
 print('PASS distinct school scenes')
 o=fixture('base')
 o.update(realm=6,stage=3,xw=2800000,m=1620,age=1800,law={'ice':1},pets=[dict(u=1,sp='fox',st=1,lv=4,age=36,fed=120,loy=75)])
 o['journey'].update(arc=[0]*5,outcome=1,fold=1)
 start(o);go('rest')
 if state()['realm']!=7:run('full','rest')
 assert state()['realm']==7
 run('gate','visit:2');click('[name=pet]');go('cross:2');start()
 assert len(state()['pets'])==1 and state()['stones']==600
 initial=state()
 screens('nine')
 jump(1);start();assert not state()['pets']
 jump(2);start();assert state()['stones']==600 and j()['stock']==initial['journey']['stock'] and len(state()['pets'])==1
 print('PASS ascension, pet, revisit')
 def lead(t):
  assert t in p.locator('.realmOrder').inner_text(),p.locator('.realmOrder').inner_text()
 lead('合道');run('path','union:1')
 up=state();up.update(realm=8,stage=0,xw=0);start(up)
 lead('道域');run('path','domain:2')
 end=state();end.update(realm=9,stage=3,xw=0)
 end['journey']['arc']=[0]*4
 start(end);lead('圓道');run('path','whole');start();lead('天衡大典');shot('balance')
 go('plot');assert btn('decide:0').is_visible()
 print('PASS union, domain, whole, ceremony')
 for r in [3,0,1,2]:
  start(seed(r));p.locator('#valley').wait_for();print('earth',r,p.locator('#vTitle').inner_text())
  if r==3:
   screens('earth','#valley')
   assert p.locator('#valley footer img').evaluate_all('a=>a.length===4&&a.every(x=>x.complete&&x.naturalWidth>0)')
 for k in ('me','bag','gf','quest','book','log','all','sec','explore','tour','menu','paths','sect','path','gate'):
  start(seed(3));click('#valley :is([data-h="'+k+'"],[data-t="'+k+'"],[data-sky="'+k+'"])');p.wait_for_timeout(290)
  assert p.locator('#h2Sheet:visible, #modal[open], #jxSky:visible').count(),k
 print('PASS 15 earth shortcuts')
 for k in ('world','craft','cave','bag'):
  start(seed(3));click('#valley [data-h=menu]');click('#h2Sheet [data-t="'+k+'"]')
  assert p.locator('#h2Sheet').get_attribute('data-k')==k
  click('#h2Sheet [data-h=x]');assert p.locator('#h2Sheet').get_attribute('data-k')=='menu'
 print('PASS earth menu returns')
 baseSave=fixture('base')
 start(baseSave)
 for k in ('stats','record','menu','sect','rest','arts','friends','bag','cave','pets','partner','journal'):
  go(k)
  if k in ('sect','arts','friends','menu'):shot(k)
  assert not p.locator('.vista').count(),k
  go('prior');assert p.locator('.vista').count(),k
 print('PASS 12 primary buttons and returns')
 for i in range(4):
  run('arts','facility:'+str(i),'prior');assert btn('facility:0').is_visible();go('home')
 lead('查看可接');run('sect','work','home');lead('執行中')
 long=state();long['journey']['job']['title']='從渡界天舟護送押運藥草商隊穿越太古戰場返回宗門山腳'
 for w,h in ((320,480),(568,320)):
  size(w,h);start(long);shot('long'+str(w));bad+=check('#jxSky')
 size(390,844);start(baseSave);run('sect','work','errand');start();lead('交差');shot('pay');run('sect','pay');start()
 assert j()['merit']==10 and not j().get('job')
 go('board');click('[data-sky^="accept:"]');start();lead('續辦');shot('notice')
 late=state();late['m']=j()['notice']['end']+1
 run('board','deliver:1');start();assert j()['merit']==20 and not j().get('notice')
 start(late);lead('逾期');go('board');start();assert not j().get('notice') and j()['merit']==10
 print('PASS 4 workshops, assignment, payout, notice and expiry')
 assert not errors and not bad,(errors,bad)
 b.close()
