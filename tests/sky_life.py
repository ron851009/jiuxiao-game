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
 def go(k):click('[data-sky="'+k+'"]:visible')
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
 click('[data-cv=free]');click('[data-cv=mortal]')
 p.evaluate("()=>{let i=0;Math.random=()=>i++===0?.01:.99}")
 click('[data-m=introok]')
 p.fill('#nmIn','行舟')
 click('[data-m=begin]')
 p.wait_for_timeout(550)
 print(state()['root'])
 def vis(q):
  return p.locator(q+':visible').count()>0
 def inspect():
  return p.evaluate("""()=>[...document.querySelectorAll('#card button,#h2 button')].filter(b=>b.getClientRects().length&&!b.disabled).map(b=>[b.dataset.m||b.dataset.h,b.innerText.slice(0,9)])""")
 for count in range(170):
  x=state()
  if x['realm']>=4:break
  if x.get('dead'):raise ValueError('dead')
  if vis('#modal[open]:not(.closing) #card button'):
   if vis('#card [data-m=close]'):click('#card [data-m=close]:visible');continue
   print(p.locator('#card').inner_text()[:140],inspect()[:6]);start();continue
  if vis('#h2Sheet'):start();continue
  if vis('[data-h=break]:not([disabled])'):
   p.evaluate('Math.random=()=>.01')
   click('[data-h=break]:visible')
   if vis('[data-m=btgo]'):click('[data-m=btgo]')
  else:
   p.evaluate('Math.random=()=>.99')
   click('[data-h=sec]:visible');click('[data-h=mo-120]:visible');click('[data-h=start]:visible')
  p.wait_for_timeout(430)
  print(count,state()['realm'],state()['stage'],state()['m'],state()['xw'])
 assert state()['realm']==4
 start();jump(1)
 print('PASS 新建至玄靈')
 go('road');go('assign:0');go('take:0');go('home');go('road');go('place:0');go('story:0')
 assert state()['journey']['card']
 start();go('answer:0')
 assert not state()['journey'].get('card')
 go('sect');go('cancel');go('sect');go('work');go('errand');go('sect');go('pay')
 assert state()['journey']['credit']==10
 go('road');go('assign:0');go('take:7');go('home');go('vault');go('dive:0');go('vault');go('retreat')
 assert state()['journey']['vault']==[0]
 go('sect');go('pay');go('bag');go('make:1');go('rest');go('full');go('rest')
 assert state()['stage']==1
 print('PASS 玄靈續讀 / 交差 / 撤退 / 百藝 / 閉關')
 def fast(k):
  p.locator('[data-sky="'+k+'"]:visible').first.click(timeout=3500)
 def plot(n,idx=0):
  for _ in range(n):
   if state()['sky']['at']==1:
    def active():return state()['journey']
    if not active()['registry']['visits']:fast('friends');fast('meet:0');fast('talk:0')
    while active()['rank']<len(active()['arc']):
     r=active()['rank']
     while active()['merit']<[30,80,160,260][r]:
      for k in ['sect','work','errand','sect','pay']:fast(k)
     fast('sect');fast('exam');fast('promote:0')
     assert active()['rank']==r+1
   fast('plot')
   if p.locator('[data-sky=mandate]').count():fast('mandate')
   if state()['sky']['at']==1:fast('aid:'+str(len(active()['arc'])))
   fast('decide:'+str(idx))
 def grow(r):
  while state()['stage']<3:
   fast('rest');fast('full');fast('rest')
  fast('rest');fast('full')
  assert state()['realm']==r
 def storm():
  fast('rest');fast('risk')
  for n in range(3 if state()['realm']==4 else 5):
   if n==1:start()
   click('[data-m=tb][data-id=sky]')
  p.wait_for_timeout(100)
  print('渡劫後',state()['realm'],state()['xw'])
  start()
 p.evaluate("Math.random=()=>0.01")
 plot(1);grow(4);plot(1)
 storm()
 assert state()['realm']==5
 p.evaluate("Math.random=()=>0.01")
 fast('road');fast('assign:1');fast('take:1');fast('home')
 for _ in range(2):fast('road');fast('place:1');fast('gather:1')
 fast('sect');fast('cancel');fast('path');fast('learn:star')
 for _ in range(5):fast('shop');fast('buy:3')
 grow(5);plot(1)
 storm()
 assert state()['realm']==6
 grow(6);fast('road');fast('assign:3');fast('take:3');fast('home')
 fast('road');fast('place:3');fast('gather:3')
 fast('path');fast('fold');fast('sect');fast('pay');plot(2);fast('rest')
 assert state()['realm']==7
 print('PASS 合體',state()['m'],state()['journey']['resolution'])
 jump(2)
 fast('road');fast('place:0')
 for i in range(3):
  if i:fast('road');fast('place:0')
  fast('story:0');fast('answer:'+str(i%2))
 assert state()['journey']['seen']['nine_0_0']==1
 fast('path');fast('union:1');plot(1);grow(7);plot(1);fast('rest')
 assert state()['realm']==8
 fast('path');fast('domain:1');grow(8);plot(1);fast('rest')
 assert state()['realm']==9
 grow(9);plot(1)
 fast('path');fast('whole');plot(1);fast('rest');fast('stay')
 assert state()['journey']['fulfilled']
 print('PASS 道極守護',state()['m'])
 jump(1);jump(0);jump(2)
 fast('rest');fast('again');fast('rebirth')
 assert state()['dead']
 print('PASS 三界重返、圓滿坐化')
 click('[data-m=reborn]')
 assert p.locator('[data-m=race]').count()==1
 click('[data-m=begin]')
 assert state()['race']=='ren' and not state().get('sky')
 print('PASS 再入輪迴')
 assert not errors,errors
 def fast(k):p.locator('[data-sky="'+k+'"]:visible').first.click(timeout=3800)
 b.close()
