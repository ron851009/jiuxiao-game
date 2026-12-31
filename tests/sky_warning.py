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
 from sky_nav import sky_go
 def go(k):sky_go(p,click,k)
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
  p.screenshot(path='../order133-'+engine+'-'+name+('-live' if live else '')+'.png',timeout=8000)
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
  check('已逾期');check('宗務堂');check('交差')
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
 assert state()['m']==260;check('宗務堂');check('交差')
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
 # The failure card opens a duration picker. Only a real choice can spend months.
 def fail(month,slot=None,opts=(1,3,6)):
  if slot is not None:start(slot)
  p.evaluate('Math.random=()=>0.999')
  run('rest','risk')
  p.locator('[data-m=heal]').wait_for()
  f=state()
  assert (f['m'],f['realm'],f['inj'])==(month,5,12)
  click('[data-m=heal]')
  p.locator('[data-m=healgo]').first.wait_for()
  assert sorted(int(x.get_attribute('data-id')) for x in p.locator('[data-m=healgo]').all())==list(opts)
  assert state()==f and not btn('deadline:pay').count()
  return f
 def select(n):
  click(f'[data-m=healgo][data-id="{n}"]')
 def result(month,inj):
  p.locator('#card').get_by_text('出關',exact=True).first.wait_for()
  assert (state()['m'],state()['inj'])==(month,inj)
  click('#card [data-m=close]:visible')
 def receipt(month,inj):
  assert (state()['m'],state()['inj'],state()['stones'],j()['merit'],j()['credit'])==(month,inj,460,20,20)
  assert not j().get('job')
 def warning(n,f):
  select(n)
  btn('deadline:pay').wait_for()
  assert state()==f
  check(f'需 {n} 月');check('靈石 160');check('功績、貢獻各 20')
  check('預計到 九霄曆22年十一月' if n==3 else '預計到 九霄曆23年二月')
 fresh=fixture('base')
 fresh.update(realm=5,stage=3,xw=800000,law={'ice':1})
 start(fresh);assert state()['m']==252
 run('road','assign:0','take:7','home','sect','place:0','vault','dive:0','vault','retreat')
 base253=state()
 assert base253['m']==253 and j()['job']['done'] and j()['job']['end']==260
 for n in (6,1,3):
  fail(254,None if n==6 else base253)
  if n==6:shot('choices')
  select(n);left=12-n*2
  result(254+n,left);start();run('sect','pay');receipt(254+n,left)
  print('PASS month 254 +',n,'injury',left,'paid once at',state()['m'])
 pre=copy.deepcopy(base253);pre['m']=258
 fail(259,pre);select(1);result(260,10);run('sect','pay');receipt(260,10)
 print('PASS month 259 + 1 on time')
 p.set_viewport_size({'width':320,'height':480})
 f=fail(259,pre);warning(3,f);shot('late-three')
 go('deadline:cancel');assert state()==f
 warning(6,f);go('deadline:pay');receipt(259,12);start();receipt(259,12)
 print('PASS cancel then settle, no healing')
 f=fail(259,pre);warning(6,f);start();assert state()==f
 f=fail(259,pre);warning(3,f);go('deadline:continue')
 result(262,6);start();check('返堂撤單');go('sect');start()
 assert state()['stones']==300 and state()['m']==262 and state()['inj']==6 and not j().get('job')
 print('PASS reload before consent, voluntary expiry once')
 p.set_viewport_size({'width':360,'height':640})
 o=copy.deepcopy(pre);o['talent']=['iron'];o['m']=256
 fail(257,o,(1,3));select(3);result(260,0);run('sect','pay');receipt(260,0)
 print('PASS faster recovery capped at three months')
 o=copy.deepcopy(pre);o['sky']['crown']={'step':1}
 fail(259,o);select(6);result(265,0)
 print('PASS independent crown route')
 o=copy.deepcopy(pre);o['m']=259
 f=fail(260,o);click('#card [data-m=close]:visible');assert state()==f
 start(o);p.evaluate('Math.random=()=>0.999');run('rest','risk')
 click('[data-m=wander]');check('需 6 月');go('deadline:cancel')
 assert p.locator('[data-m=wander]').is_visible()
 click('[data-m=wander]');go('deadline:pay');receipt(260,12)
 print('PASS close without healing and separate wander')
 f=fail(259,pre);warning(6,f)
 q=p.context.new_page()
 if not live:q.route('**/*',route)
 q.goto(base,wait_until='domcontentloaded',timeout=35000);q.locator('[data-cv=go]').tap()
 for k in ('sect','pay'):q.locator('[data-sky="'+k+'"]').tap()
 q.wait_for_function("key=>JSON.parse(localStorage.getItem(key)).stones===460",arg=key)
 go('deadline:continue')
 p.locator('[data-m=slotReload]').wait_for()
 receipt(259,12);q.close();start();receipt(259,12)
 print('PASS stale healing confirmation cannot overwrite payment')

 start(ready);warn('wages','supply')
 q=p.context.new_page();q.set_default_timeout(6000)
 if not live:q.route('**/*',route)
 q.goto(base,wait_until='domcontentloaded',timeout=35000);q.locator('[data-cv=go]').tap()
 for k in ('menu','wages','supply','deadline:pay'):q.locator('[data-sky="'+k+'"]').tap()
 q.wait_for_function("key=>JSON.parse(localStorage.getItem(key)).stones===460",arg=key)
 go('deadline:pay')
 p.locator('[data-m=slotReload]').wait_for()
 paid();q.close();start();paid()
 assert not errors,errors
 print('PASS stale tab cannot repay')
 b.close()
