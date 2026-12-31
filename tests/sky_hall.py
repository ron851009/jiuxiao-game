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

 start(seed());jump(1);shot('sect')
 def run(*seq):
  for k in seq:go(k)
 def j():return state()['journey']
 for i in range(4):
  run('facility:'+str(i))
  assert p.locator('[data-sky="make:'+str(i)+'"]').count()
  go('home')
 run('road');assert not p.locator('[data-sky^="place:"]').count()
 run('assign:0','take:0','place:0','gather:0')
 assert j()['job']['done']
 run('sect','pay')
 assert j()['credit']==j()['merit']==10
 run('wages','barter:0')
 assert j()['credit']==7 and j()['merit']==10
 run('sect','work','errand','sect','pay','sect','work','errand','sect','pay')
 assert j()['credit']==27 and j()['merit']==30
 run('sect','exam','promote:1')
 assert j()['rank']==1
 run('road','assign:0','take:10')
 o=state();o['m']+=4;start(o);go('sect')
 assert not j().get('job') and j()['merit']==30
 run('wages','supply','wages','supply','wages','supply')
 stones=state()['stones'];run('wages','stipend');start()
 assert state()['stones']==stones+30
 run('wages');assert p.locator('[data-sky=stipend]').is_disabled()
 print('PASS 四房、派令、逾期、晉升、功績與俸祿')
 go('home')
 run('friends','meet:0','talk:0')
 assert j()['registry']['bonds'][0]==2
 o=state();o['m']+=12;o['journey']['merit']=260;o['realm']=6;o['stage']=3
 start(o)
 run('friends','meet:0','reunion:0')
 assert j()['registry']['bonds'][0]==4
 for n in range(2,5):
  run('sect','exam','promote:'+str(n%2))
  assert j()['rank']==n
 run('cave','inheritance')
 assert j()['registry']['art']==1
 run('road','assign:3','take:3','place:3','gather:3','path','fold','sect','pay')
 for q in range(4):
  run('plot','mandate','decide:'+str(q%2))
 run('plot','mandate');start()
 basefile=state()
 for i in range(3):
  start(basefile);run('plot','decide:'+str(i));start()
  assert j()['outcome']==i+1 and j()['merit']==basefile['journey']['merit']+40
  go('plot')
  assert p.locator('[data-sky^="decide:"]').count()==0
 print('PASS 同門歲月、四場考核、傳承、折空、五幕三結局')
 go('home')
 for size in [(320,568),(360,640),(390,844),(430,932),(640,360),(568,320)]:
  p.set_viewport_size(dict(zip(['width','height'],size)))
  run('facility:3','home','friends','meet:2','home','history','home')
  assert p.locator('#jxSky').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  if size==(390,844):shot('elder')
  print('PASS size',size)
 assert not errors
 b.close()
