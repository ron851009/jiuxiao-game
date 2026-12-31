# Set FIXTURES to the synthetic qa128 folder in the regression evidence bundle.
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
 p.set_default_timeout(9000)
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

 def shot(n):p.screenshot(path='../s131-'+engine+'-'+n+'.png',timeout=6000)
 click('[data-cv=free]')
 assert p.locator('.realmArt:disabled').count()==2
 shot('gate')
 click('[data-cv=mortal]')
 click('[data-m=introok]')
 p.fill('#nmIn','行舟')
 click('[data-m=begin]')
 p.wait_for_timeout(640)
 assert state()['race']=='ren' and not state().get('sky')
 print('PASS 創角')
 start(seed(2));go('gate');assert p.locator('[data-sky="visit:1"]').is_disabled()
 for i in range(9):
  o=seed()
  o.update(dao={'id':'lin'},rom={'lin':{'stg':3,'tr':91}},npc={'lin':{'rl':2,'age':45,'alive':1}},pets=[dict(u=1,sp='fox',st=1,lv=4,age=36,fed=120,loy=75)])
  if i>=7:o['flags']={'jyEnd':'lord','jyLord':1}
  start(o);go('gate');go('visit:1')
  if i==0:shot('enrol')
  assert p.locator('[data-sky^="enrol:"]').count()==8+(i>=7)
  go('enrol:'+str(i if i<8 else -1))
  if i%2:click('[name=dao]');click('[name=pet]')
  go('cross:1');x=state();j=x['journey']
  assert x['stones']==300 and bool(x.get('dao'))==bool(i%2) and len(x['pets'])==i%2
  if i==8:assert 'crown' in x['sky'] and 'school' not in j
  else:assert j['school']==i and j['rank']==0 and 'crown' not in x['sky']
  if not i:
   shot('home');start();jump(0);jump(1)
   assert state()['stones']==300 and state()['journey']['stock']==j['stock']
   old=state();old['journey'].pop('registry');old['journey'].update(rank=3,credit=52)
   start(old);assert '長老' in p.locator('#jxSky').inner_text();go('wages');go('supply');assert state()['journey']['rank']==4 and state()['journey']['credit']==52
   old['journey'].pop('school');old['journey']['job']=dict(end=125,place=0)
   start(old);go('register:3')
   assert state()['journey']['job']==old['journey']['job'] and state()['stones']==300
  print('PASS 路線',i)
 assert not errors
 b.close()
