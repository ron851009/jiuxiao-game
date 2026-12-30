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
 context=b.new_context(viewport={'width':int(os.getenv('WIDTH','360')),'height':int(os.getenv('HEIGHT','640'))},has_touch=True,is_mobile=True,service_workers='block',ignore_https_errors=live)
 p=context.new_page()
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
 def go(k):click('[data-sky="'+k+'"]:visible')
 def start(o=None):
  if o:p.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,o])
  p.reload(wait_until='domcontentloaded',timeout=30000)
  click('[data-cv=go]')
  p.wait_for_timeout(100)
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
 # Baseline is the old save with first dive complete, before retreat.
 start(v);run('vault','retreat')
 ready=state()
 def screen():return p.locator('#jxSky').inner_text()
 def shot(name):
  p.screenshot(path='../order132-'+engine+'-'+name+('-live' if live else '')+'.png',timeout=8000)
 def check(text):
  assert text in screen(),screen()[:480]
 def warn(*steps):
  run(*steps[:-1])
  old=state()
  go(steps[-1])
  btn('deadline:cancel').wait_for(timeout=3000)
  assert state()==old
  check('將失去');check('九霄曆22年九月截止');check('預計到')
  check('功績、貢獻各 20');check('靈石 160');check('丹道熟練 +2')
  for action in ('pay','cancel','continue'):
   el=btn('deadline:'+action)
   el.scroll_into_view_if_needed()
   assert el.evaluate("""b=>{let r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return document.elementFromPoint(x,y)?.closest('button')===b}""")
  return old
 def paid(rank=4):
  assert state()['m']==260 and state()['stones']==460 and j()['merit']==j()['credit']==20 and not j().get('job')
  assert j()['stock']['4.0']==13+(rank==4) and j()['stock']['4.1']==11
  if rank==5:assert j()['stock']['5.0']==1
 print(engine,'live' if live else 'local',b.version)
 if 'repro' in sys.argv:
  run('wages','supply')
  assert state()['m']==261
  check('已逾期');check('宗務堂 · 交差')
  print('REPRO',screen()[:210],j()['stock'])
  go('sect');start();assert state()['stones']==300 and not j().get('job') and j()['merit']==0
  print('REPRO lost unpaid reward');sys.exit()
 p.set_viewport_size({'width':320,'height':480})
 old=warn('wages','supply');check('九霄曆22年十月')
 shot('warning');go('deadline:cancel');assert state()==old;check('照料後圃')
 warn('supply');start();assert state()==old
 warn('wages','supply');go('deadline:pay');paid();start();paid();shot('paid')
 print('PASS cancel, reload, pay once, 320x480')
 p.set_viewport_size({'width':568,'height':320})
 start(ready);warn('wages','supply');shot('landscape');go('deadline:continue')
 for _ in range(2):
  assert state()['m']==261 and j()['job']['done'] and j()['stock']['4.0']==14 and j()['stock']['4.1']==12
  check('已逾期，返堂撤單');assert '宗務堂 · 交差' not in screen()
  start()
 shot('expired');go('sect');start()
 assert not j().get('job') and state()['stones']==300 and j()['merit']==j()['credit']==0
 print('PASS voluntary expiration, reload, dismissal, 568x320')
 p.set_viewport_size({'width':360,'height':640})
 o=copy.deepcopy(ready);o['m']=259;start(o);run('wages','supply')
 assert state()['m']==260;check('宗務堂 · 交差')
 o=copy.deepcopy(ready);o['journey']['job']['done']=False;start(o);run('wages','supply')
 assert state()['m']==261;check('返堂撤單')
 print('PASS exactly due and unfinished')
 for steps in [('rest','meditate'),('rest','full'),('friends','meet:0','talk:0'),('plot','mandate','decide:0')]+[('facility:'+str(i),'make:'+str(i)) for i in range(4)]:
  start(ready);old=warn(*steps);go('deadline:cancel');assert state()==old
  assert btn(steps[-1]).is_visible()
  print('PASS cancel',steps)
 start(ready);warn('bag','make:0');go('deadline:continue')
 assert j()['stock']['4.0']==11 and j()['stock']['4.2']==3 and state()['m']==261
 o=copy.deepcopy(ready);o['inj']=3;start(o);warn('rest');check('需 3 月');go('deadline:continue')
 assert state()['m']==263 and not state()['inj']
 print('PASS pay exact costs, recover')
 o=copy.deepcopy(ready);o['realm']=5;o['journey']['stock']['5.1']=3
 start(o);go('path')
 lesson=p.locator('[data-sky^="learn:"]:enabled').first.get_attribute('data-sky')
 warn(lesson);check('需 12 月');go('deadline:continue')
 assert state()['m']==272 and j()['stock']['5.1']==1
 print('PASS law')
 start(ready);run('road','place:0','story:0');check('行程會超過');assert state()['m']==260
 o=copy.deepcopy(ready);o['realm']=6;o['journey']['fold']=1
 start(o);run('road','place:0','story:0')
 assert state()['m']==260 and state()['day']==3 and j()['card']
 card=j()['card'];start();assert j()['card']==card
 go('answer:0');assert not j().get('card') and j()['job']['done']
 print('PASS existing travel restriction and pending card')
 o=copy.deepcopy(ready);o['sky']['crown']={'step':1};o['inj']=3
 start(o);go('rest');assert state()['m']==263
 print('PASS independent route')
 o=copy.deepcopy(ready);o.update(realm=5,stage=3,xw=2800000,law={'ice':1},m=259)
 start(o);p.evaluate('Math.random=()=>0.999')
 run('rest','risk')
 pick='[data-m=heal]'
 p.locator(pick).wait_for()
 failed=state()
 assert failed['m']==260 and failed['realm']==5
 click(pick);check('需 11 月');go('deadline:cancel')
 assert state()==failed and p.locator(pick).is_visible()
 click('[data-m=wander]');check('需 6 月');go('deadline:pay');paid(5)
 print('PASS failed breakthrough, heal and wander without undoing failure')

 start(ready);warn('wages','supply')
 q=p.context.new_page();q.set_default_timeout(6000)
 if not live:q.route('**/*',route)
 q.goto(base,wait_until='domcontentloaded',timeout=35000);q.locator('[data-cv=go]').tap()
 for k in ('wages','supply','deadline:pay'):q.locator('[data-sky="'+k+'"]').tap()
 q.wait_for_function("key=>JSON.parse(localStorage.getItem(key)).stones===460",arg=key)
 go('deadline:pay')
 p.locator('[data-m=slotReload]').wait_for()
 paid();q.close();start();paid()
 assert not errors,errors
 print('PASS stale tab cannot repay')
 b.close()
