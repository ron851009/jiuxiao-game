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
 p.add_init_script("Math.random=()=>0.01")
 p.set_default_timeout(3500)
 errors=[]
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

 o=seed()
 o.update(dao={'id':'lin'},rom={'lin':{'stg':3,'tr':91}},npc={'lin':{'rl':2,'age':45,'alive':1}},pets=[dict(u=1,sp='fox',st=1,lv=4,age=36,fed=120,loy=75)])
 start(o)
 def carry(i):
  go('gate');go('visit:'+str(i))
  if i==1:go('enrol:0')
  click('[name=pet]');click('[name=dao]');go('cross:'+str(i))
 for w in [1,2]:
  carry(w)
  go('people')
  if not state()['pets'][0].get('act'):go('lead:0')
  go('feed:0');go('people');go('sit')
  assert state()['pets'][0]['loy']==75+5*w and state()['rom']['lin']['tr']==91+2*w
  go('board');n=p.locator('[data-sky^="accept:"]').first.get_attribute('data-sky')
  go(n);start();go('board');go('deliver:1')
  j=state()['journey'];assert len(j['delivered'])==1
  go('board');assert not p.locator('[data-sky="'+n+'"]').count()
  go('home')
  if w==2:go('sect');go('join:0')
  go('sect');go('work');go('errand');go('sect');go('pay')
  if w==1:go('road');go('assign:0');go('take:0');go('home')
  go('road');go('place:0')
  p.evaluate('Math.random=()=>0.5')
  go('hunt:0')
  def duel():return state()['journey'].get('duel')
  assert duel()['turn']==0
  go('strike:bind');start()
  assert duel()['turn']==1 and duel()['stun']==1
  p.evaluate('Math.random=()=>0.5')
  go('strike:pet')
  assert duel()['petUsed']==1
  for _ in range(10):
   if not duel():break
   go('strike:skill' if duel()['mp']>=30 else 'strike:atk')
  assert not duel()
  j=state()['journey'];print('combat',j['notes'][0])
  core=str(3*w+1)+'.7'
  assert j['stock'][core]==1
  start();assert state()['journey']['stock'][core]==1
  go('people');go('heritage:2');assert state()['journey']['heritage']==2 and state()['journey']['stock'][core]==0
  go('road');go('place:0');go('hunt:0')
  assert duel()['mp']==100
  go('strike:exit');start()
  assert not duel() and state()['journey']['stock'][core]==0
  o=state();o.update(realm=3*w+2,stage=0,stones=550)
  start(o);go('shop');go('buy:1')
  for _ in range(2):go('shop');go('buy:1')
  go('bag');go('make:2');go('cave');go('study')
  for k in ['wear','readbook']:
   go('cave');go(k+':'+str(3*w+1));go('cave');go(k+':'+str(3*w+2))
  j=state()['journey'];assert j['gear']==j['manual']==3*w+2
  print('PASS',engine,w,'companions, orders, battle, gear',p.viewport_size)
  if w==1:
   o=state();o.update(realm=7,stage=0);start(o)
 assert not errors
 b.close()
