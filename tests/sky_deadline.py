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
 import copy
 src=Path(os.environ.get('QA130','../qa130'))
 def fixture(k):return json.loads((src/(('wk' if engine=='webkit' else 'cr')+k+'.json')).read_text())
 def run(*keys):
  for k in keys:go(k)
 def j():return state()['journey']
 def btn(k):return p.locator('[data-sky="'+k+'"]').first
 v=fixture('expiry')
 for o in [fixture('base'),v]:
  start(o)
  if o!=v:
   run('road','assign:0','take:7','home')
   for n in range(7):run('wages','supply')
   run('sect','place:0','vault','dive:0')
  assert j()['job']['done'] and state()['m']==j()['job']['end']==260
  run('vault')
  if 'before' in sys.argv:
   run('dive:0');assert state()['m']==261
   run('vault','retreat','sect')
   assert not j().get('job') and j()['merit']==0 and state()['stones']==300
   print('REPRO 260→261, 未獲功績與靈石');continue
  for t in range(2):
   assert all(btn('dive:'+str(i)).is_disabled() for i in range(2))
   assert '已達標' in p.locator('#jxSky').inner_text()
   if not t:start();go('vault')
  p.screenshot(path='../limit131-'+engine+('-live' if live else '')+'.png')
  before=j()['stock'].copy()
  run('retreat','sect','pay')
  for _ in range(2):
   assert j()['merit']==20==j()['credit'] and state()['stones']==460 and state()['m']==260
   assert j()['stock']['4.1']==before['4.1'] and not j().get('job')
   start()
  print('PASS 截止月重開、撤出、交差一次',engine)
 if 'before' in sys.argv:sys.exit()
 for case in ['expired','missing','lord']:
  o=copy.deepcopy(v)
  if case=='expired':o['m']+=1
  else:del o['journey']['job']
  if case=='lord':o['sky']['crown']={'step':1}
  start(o);go('vault')
  if case=='lord':
   assert btn('dive:0').is_enabled();go('dive:0');assert len(j()['vault'])==2
  else:assert btn('dive:0').is_disabled()
  run('vault','retreat') if case=='lord' else go('retreat')
  assert not j()['exploring']
  print('PASS',case)
 b.close()
