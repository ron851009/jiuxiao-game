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
 def walk():
  if p.locator('[data-sky="register:0"]').count():go('register:0')
  if p.locator('#jxSky.sky1').count():
   o=state()
   job=o['journey'].get('job')
   if job and o['m']>=job['end']:
    go('sect')
    if o['m']==job['end']:go('cancel')
    job=None
   if not job:go('road');go('assign:0');go('take:0');go('home')
  go('road');go('place:0');go('story:0')
  return state()['journey'].get('card')
 def turn():
  return state()['journey']['tracks']['0']['turn']
 old=seed()
 old.update(m=264,tn={'jx_v09':dict(s=1,f='a',m=264,x=0,began=264,h=['第一包缺根，第二包缺葉，最後一包裡只剩一味誰都嫌苦的皮。'])})
 if os.getenv('LEGACY_FIXTURE'):old=json.loads(Path(os.getenv('LEGACY_FIXTURE')).read_text())
 start(old);jump(1)
 assert state()['tn']['jx_v09']==dict(old['tn']['jx_v09'],detached=1)
 assert not state()['sky']['hold']['0']['tn'].get('jx_v09')
 card=walk()
 assert card['id']=='jx_v09' and card['n']==1 and '第一包缺根' in p.locator('#jxSky').inner_text(),card
 start();go('answer:0');jump(0);jump(1)
 assert walk()['n']==2
 go('answer:0');assert turn()==0 and state()['tn']['jx_v09']['x']
 snap=state()['journey']['stock']
 start();assert state()['journey']['stock']==snap
 print('PASS jx_v09 #2 → reload → return → #3, no first award or ordinary quota')
 start(seed());jump(1)
 ids=[]
 for _ in range(55):
  c=walk()
  if not c:continue
  if 'slot' in c:
   assert turn()==3 and len(ids)==3,(ids,c)
   break
  t=turn();go('answer:0')
  if turn()!=t:ids.append(c['id'])
 else:raise AssertionError('no single')
 print('PASS 3 completed, waiting separately',ids)
 start(seed(7));jump(1);jump(2)
 for _ in range(3):
  assert 'slot' not in walk()
  go('answer:-1')
 assert turn()==0 and 'slot' not in (walk() or {})
 print('PASS three refusals')
 for rc,r in [('yao',5),('mo',6)]:
  s=seed(r,rc);s.update(law={'ice':2,'fire':1})
  start(s);jump(1);start()
  assert state()['law']==s['law']
  for _ in range(6):go('shop');go('buy:1')
  for elem in ['fire','thunder','fire']:
   go('path');go('learn:'+elem)
  start();go('path')
  assert p.locator('[data-sky="learn:thunder"]').is_disabled()
  assert state()['law']=={'ice':2,'fire':3,'thunder':1}
  assert state()['m']==156 and state()['stones']==180
  go('home');jump(0);jump(1)
  assert state()['law']['fire']==3
  print('PASS law and cap',rc)
 start(seed(3));click('[data-t=sect]')
 if p.locator('[data-h=join]:visible').count():click('[data-h=join]')
 t=p.locator('#card').inner_text()
 assert '青雲宗' in t and not any(n in t for n in ['金烏殿','御獸宗','寒月宮','正一道宮','噬魂教']),t[:280]
 print('PASS mortal pgJoin')
 assert not errors,errors
 b.close()
