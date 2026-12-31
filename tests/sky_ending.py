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
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block',ignore_https_errors=live)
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
 def fortress():
  a=seed(3)
  ids='jy_cunzi jy_canbei jy_yinbing jy_mojiang jy_shoumen jy_youming jy_jiexin'.split()
  tn={x:dict(x=1,s=4,f='a',m=15,h=['記得']) for x in ids}
  tn['jy_boss']=dict(x=0,s=2,f='a',m=51,h=['初見','決戰'])
  a.update(xj=100,karma=-1,xw=45000,ins=40,stage=3,dan=3,gg=10,flags=dict(jyHeart2='t',jyHeartGone=1,jyDeepDoor=1),world=dict(jy=dict(act=3,clues=['stele','scroll','key']),lives=[]),tn=tn)
  start(a);go('gate');go('abyss')
  click('[data-m=jygo][data-id=gate]')
 for i,k in enumerate(['seal','break','lord']):
  fortress()
  p.locator('#card [data-m=ch]').nth(i).tap()
  prize=state()
  assert prize['flags']['jyEnd']==k and prize['jyPend']==1 and prize['stones']==299
  start();go('gate')
  click('[data-m=jystay]')
  assert not state().get('jyPend') and state()['stones']==299 and state()['ssB']==prize['ssB']
  start();click('[data-h=break]:visible');click('[data-m=btgo]')
  print('after',k,state()['realm'],p.locator('#card').inner_text()[:99])
  assert state()['realm']==4
  start();go('gate');go('visit:1')
  assert bool(p.locator('[data-sky="enrol:-1"]').count())==(k=='lord')
  if k=='lord':click('[data-sky="enrol:-1"]')
  else:go('enrol:0')
  go('cross:1')
  assert state()['sky']['at']==1 and ('crown' in state()['sky'])==(k=='lord')
  print('PASS',k,'real decision, reload, settle, advance')
 assert not errors,errors
 b.close()
