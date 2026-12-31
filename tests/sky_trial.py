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
 def shot(tag):
  p.wait_for_timeout(250)
  p.screenshot(path='../trial131-'+engine+'-'+tag+('-live' if live else '')+'.png',timeout=6000)
 o=fixture('base')
 o.update(realm=6,stage=3,xw=2800000,m=1620,age=1800,law={'ice':1})
 start(o);go('path');assert btn('fold').is_disabled()
 run('home','road','assign:3','take:3','home','path')
 assert btn('fold').is_disabled() and '採集或歷練' in btn('fold').inner_text()
 run('home','road','place:3','gather:3','path');assert btn('fold').is_enabled()
 run('fold','sect','pay')
 assert j()['fold'] and j()['merit']==10
 run('friends','meet:0','talk:0','plot','mandate','aid:0')
 start();go('plot');assert '已採用' in btn('aid:0').inner_text()
 go('decide:0');start();go('plot')
 assert not btn('mandate').count() and '內門' in p.locator('#jxSky').inner_text()
 shot('block')
 run('exam','promote:1');start()
 assert j()['rank']==1 and j()['registry']['oath']['teacher']
 for n in range(1,5):
  if n>=2:
   go('plot');assert not btn('mandate').count()
   go('home')
   while j()['merit']<[0,30,80,160,260][n]:
    run('road','assign:0','take:0','place:0','gather:0','sect','pay')
   run('sect','exam','promote:'+str(n%2))
  run('plot','mandate','aid:'+str(n))
  if n==4:shot('plan')
  go('decide:'+str(n%2))
  assert j()['rank']==n and len(j()['arc'])==n+1
 print('PASS',engine,'rank+plot',j()['rank'],j()['merit'],j()['registry']['exams'],j()['outcome'])
 go('plot');assert not btn('mandate').count();go('home')
 old=state()
 old['journey'].update(rank=0,merit=160,credit=160)
 old['journey']['registry'].update(exams=[])
 for k in ('oath','methods'):old['journey']['registry'].pop(k,None)
 start(old);run('plot');assert not btn('mandate').count()
 run('home','rest')
 if state()['realm']!=7:run('full','rest')
 assert state()['realm']==7
 jump(2);start();assert state()['sky']['at']==2
 jump(1);start();assert j()['merit']==160 and j()['outcome']==1 and j()['rank']==0
 print('PASS',engine,'old resolution, ascension, return')
 start(fixture('base'))
 run('road','assign:0','take:0','place:0','story:0')
 card=j()['card'];shot('docket');start();assert j()['card']==card
 run('answer:1','road','place:0','gather:0','sect')
 assert '隨令附卷' in p.locator('#jxSky').inner_text()
 go('pay');start();run('history','dockets:0')
 assert j()['dockets'][card['id']]['label'] in p.locator('#jxSky').inner_text()
 shot('ledger')
 print('PASS',engine,card,j()['dockets'][card['id']])
 assert not errors
 go('home')
 o=state();o.update(realm=5,stage=0,xw=0)
 for opt,order in enumerate(['分發自診鈴','增設共診席']):
  start(o)
  run('road','assign:0','take:0','place:0','story:0')
  assert j()['card']['id']==card['id'] and j()['card']['n']==1
  start();go('answer:'+str(opt))
  assert j()['dockets'][card['id']]['order']==order and j()['tracks']['0']['turn']==0
  run('road','place:0','gather:0','sect')
  assert order in p.locator('#jxSky').inner_text()
  go('pay');start();run('road','assign:0')
  assert order in p.locator('#jxSky').inner_text() and j()['merit']==20
  print('PASS 續辦、派令交回與下次出行',order)
 for save in ['oldlord','oldpending','oldsect']:
  x=json.loads((src/(save+'.json')).read_text())
  start(x)
  if save=='oldlord':
   assert state()['sky']['crown']==x['sky']['crown'] and not j().get('registry')
  if save=='oldsect':
   assert '執事' in p.locator('#jxSky').inner_text()
   run('wages','supply');start()
   assert j()['credit']==x['journey']['credit'] and j()['school']==x['journey']['school']
   assert j()['rank']==[0,3,3,4][x['journey']['rank']]
  if save=='oldpending':
   assert j()['card']==x['journey']['card']
   go('answer:0');start();assert not j().get('card')
  print('PASS',save)
 assert not errors
 b.close()
