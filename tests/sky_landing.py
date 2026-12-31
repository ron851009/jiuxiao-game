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

 fdir=Path(os.environ.get('FIXTURES','../qa128'))
 def load(name):return json.loads((fdir/(name+'.json')).read_text())
 def before():
  s=seed(3);s.update(stage=3,stones=38000,xw=45000,xj=100,gg=10,ins=40,dan=3,karma=0,m=240,flags={'explored':1,'bakR':3},org={'t':'sect','sid':'qingyun','c':3500,'m0':240,'r':2,'strike':0})
  return s
 def auc():
  click('#valley [data-h=menu]');click('[data-t=world]');click('[data-h=shop]');click('[data-m=stab][data-id=auc]')
  return p.locator('#card').inner_text()
 def trade():
  click('[data-t=sect]');click('[data-h=trade]');click('[data-m=extab][data-id=mat]')
  return p.locator('#card').inner_text()

 def force(what):
  return p.locator('#card li').filter(has_text=what)
 def shopcheck(tag,qty):
  x=auc()
  assert not any(n in x for n in ['龍鱗碎片','青冥劍','龍角戰戟','四階妖丹']),x
  start()
  y=trade()
  assert '四階妖丹' not in y and '三階妖丹' in y,y
  c=state()['org']['c']
  force('三階妖丹').locator('[data-m=obuy]').last.tap()
  start()
  q=state()
  assert q['org']['c']==c-300 and q['bag']['core3']==qty and not q['bag'].get('core4'),q['bag']
  print('PASS',engine,tag,'auction / exchange',q['bag'])
 start(before());shopcheck('金丹',1)
 click('[data-h=break]');click('[data-m=btgo]');start()
 assert state()['realm']==4 and state()['flags']['skyLanding']==1 and not state().get('sky',{}).get('top')
 shopcheck('元嬰未安頓',2)
 jump(1);assert not state()['sky']['hold']['0'].get('heirloom')
 go('shop');go('buy:7');start()
 assert state()['journey']['stock']['4.7']==1 and state()['journey']['stock']['4.1']==4
 print('PASS',engine,'玄靈妖丹、礦料')
 jump(0);start();shopcheck('返凡塵',3)
 jump(1);assert state()['journey']['stock']['4.1']==4 and state()['journey']['stock']['4.7']==1
 o=load('landing')
 o['bag'].update({'core5':1,'fy~3':1,'fy~4':1})
 start(o);jump(1);go('gate');click('#jxSky details summary')
 archive=p.locator('#jxSky details').inner_text()
 assert '四階四階' not in archive and '五階五階' not in archive and '未辨識' in archive,archive
 assert p.locator('[data-sky="unseal:fy~3"]').count()==1 and not p.locator('[data-sky="unseal:fy~4"]').count()
 assert p.locator('[data-sky="unseal:core4"] .g4').count()
 go('unseal:fy~3');start();go('gate');click('#jxSky details summary');go('unseal:core4');start()
 assert state()['journey']['stock']['4.1']==6
 box=state()['sky']['hold']['0']['heirloom']['stock']
 assert box.get('fy~4')==1 and 'core4' not in box and 'fy~3' not in box,box
 print('PASS',engine,'舊物單階與色、合法拆解、非法原物保留',box)
 for name,n in [('123x3',0),('123x6',2)]:
  old=load(name);start(old);card=walk()
  assert card['id'] not in old['journey']['seen'] and card.get('slot') is None and turn()==n,(turn(),card)
  start();assert state()['journey']['card']==card
  seq=[]
  for _ in range(28):
   if not card:card=walk()
   if not card:continue
   prior=turn()
   go('answer:0')
   if turn()!=prior:seq.append('S' if 'slot' in card else 'E')
   if seq.count('S')==3:break
   card=None
  assert ''.join(seq)=='E'*(3-n)+'SSS',seq
  q=state()
  assert q['journey']['tracks']['0']['byEnd']==1
  for i,s in old['tn'].items():
   assert all(q['tn'][i][k]==v for k,v in s.items()),(i,q['tn'][i])
  print('PASS',engine,name,n,seq)
 assert not errors
 b.close()
