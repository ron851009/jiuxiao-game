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
 start(seed(2))
 go('gate')
 assert p.locator('[data-sky="visit:1"]').is_disabled()
 go('home')
 for race in ['mo','yao','ren']:
  start(seed(4,race));jump(1)
  assert state()['race']==race and state()['stones']==300 and 'herb' not in state()['bag']
  start();jump(0)
  assert state()['bag']=={'herb':1} and state()['realm']==3 and state()['stones']==99
  jump(1)
  assert state()['realm']==4 and state()['sky']['hold']['0']['stones']==99
  print(engine,race,'PASS return, reload, wallet')
 o=seed(3);o['world']={'jy':{'act':3,'clues':['stele','scroll','key']},'lives':[]}
 start(o);go('gate');go('abyss')
 assert p.locator('[data-m=jygo]').count()==2
 click('[data-m=jygo][data-id=rift]')
 assert state()['jyTrips']==1
 print('PASS 金丹裂口')
 o['stage']=3
 for end in ['seal','devour']:
  start(o);go('gate');go('clues');click('[data-m=jyfin]');click('[data-m=jyend][data-id="'+end+'"]')
  assert state()['world']['jy']['ending']==end and state()['stones']==299,state()['stones']
  print('PASS',end)
 start(seed());jump(1)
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
 def fast(k):sky_go(p,lambda q:p.locator(q).first.click(timeout=3500),k)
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
 def fast(k):sky_go(p,lambda q:p.locator(q).first.click(timeout=3800),k)
 def pick(i,carry=False,lord=False):
  go('gate');go('visit:'+str(i))
  if i==1:go('enrol:-1' if lord else 'enrol:0')
  if carry:
   click('#jxSky [name=dao]');click('#jxSky [name=pet]')
  go('cross:'+str(i))
 def journey():
  o=seed()
  o.update(dao={'id':'lin'},rom={'lin':{'stg':3,'tr':91}},npc={'lin':{'rl':2,'age':45,'alive':1},'su':{'rl':0,'age':79,'alive':1}},fav={'lin':90},bag={'fruit':1},qi={'xp':125},xw=734,eq={'w':'test'},wt={'m':120,'done':{},'acc':[dict(k='j76',m0=120)],'cards':[]},pets=[dict(u=i+1,sp=sp,st=0,age=50,fed=120,loy=88) for i,sp in enumerate(['fox','wolf'])],tn={'rt_honey':{'s':1,'f':'a','m':119,'h':['上回']},'nt_home_s17':{'s':3,'x':1}})
  return o
 start(journey());pick(1,True);start()
 assert '91' in (go('people') or p.locator('#jxSky').inner_text())
 go('home')
 fast('road');fast('assign:0');fast('take:0');fast('home')
 for i in range(11):fast('road');fast('place:0');fast('gather:0')
 start()
 fast('sect');fast('cancel');fast('sect');fast('work');fast('errand')
 start();x=state();assert x['m']==133 and x['rom']['lin']['tr']==91 and x['rom']['lin']['stg']==3 and x['npc']['lin']['age']==46
 jump(0)
 assert '逾期' in p.locator('#card').inner_text()
 click('#card [data-m=close]')
 o=state()
 assert o['npc']['su']['age']==80 and 'lin' not in o['npc'] and not o['dao'] and 'lin' not in o['fav']
 assert not o['wt']['acc'] and o['eq']=={'w':'test'} and o['qi']['xp']==125 and o['tn']['rt_honey']['s']==1 and o['tn']['nt_home_s17']['x']==1
 assert len(o['pets'])==1 and o['pets'][0]['age']==63 and o['pets'][0]['sp']=='wolf'
 print('PASS 11+2月，出行道侶、雙寵、裝備、委託與故人')
 print('tabs',p.locator('#h2Nav button').evaluate_all('a=>a.map(b=>b.dataset.t)'))
 click('[data-t=bag]');click('[data-h=bag]:visible')
 use=p.locator('[data-m=use][data-id=fruit]')
 if not use.is_visible():p.locator('details:not([open])').filter(has=use).locator('summary').last.click()
 use.tap()
 assert state()['lifeB']==5 and not state()['bag'].get('fruit')
 print('life',p.locator('#age').inner_text(),state()['lifeB'])
 years=int(p.locator('#age').inner_text().split('/')[-1])
 start();jump(1)
 assert int(p.locator('#jxSky .ribbon>div span:last-child').inner_text().split('/')[-1])==years
 fast('sect');fast('cancel')
 assert state()['xw']==734 and state()['stones']==x['stones'] and state()['journey']['stock']==x['journey']['stock']
 fast('road');fast('assign:0');fast('take:0');fast('home')
 for i in range(11):fast('road');fast('place:0');fast('gather:0')
 jump(0);start()
 assert state()['npc']['su']['age']==81 and not state()['npc']['su']['alive']
 print('PASS 24月、安頓禮不重領、真身修為')
 start(seed());go('gate');go('visit:1');go('enrol:0')
 p.evaluate("""key=>{const fn=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw Error('quota');return fn.apply(this,arguments)}}""",key)
 go('cross:1');assert not state().get('sky')
 start();jump(1);start();assert state()['stones']==300
 print('PASS 寫入失敗回退、重整')
 assert not errors,errors

 for r,need in enumerate([100,1500,12000,45000]):
  o=seed(r)
  o.update(stage=3 if r else 0,xw=need,xj=100,dan=3,ins=40,gg=10,fails=0)
  start(o);click('[data-h=break]:visible');click('[data-m=btgo]')
  print('晉階',state()['realm'],state()['xw'])
  assert state()['realm']==r+1
 start();jump(1)
 assert state()['realm']==4
 print('PASS 四次衝關與安頓')
 assert not errors,errors

 def fast(k):sky_go(p,lambda q:p.locator(q).first.click(timeout=3500),k)
 def court(k='advance'):
  fast('court');fast(k)
 for opt in ['devour','title','lord','peace','dismiss','retire']:
  o=seed();o.update(title='魔聖',flags={} if opt=='title' else dict(jyEnd='devour') if opt=='devour' else dict(jyEnd='lord',jyLord=1))
  start(o);go('gate')
  if opt=='retire':go('abdicate');go('retire')
  go('visit:1')
  if opt in ['devour','title','retire']:
   assert not p.locator('[data-sky="enrol:-1"]').count()
   continue
  if opt!='lord':click('[data-sky="enrol:-1"]')
  else:go('enrol:0')
  go('cross:1')
  if opt=='lord':
   assert not state()['sky'].get('crown')
  else:
   court(opt);assert state()['sky']['crown']['end']==opt
 print('PASS 不自動征界，稱號、吞噬、退位、議和、撤軍')
 o=seed();o.update(flags=dict(jyEnd='lord',jyLord=1))
 start(o);go('gate');go('visit:1');click('[data-sky="enrol:-1"]');go('cross:1')
 court();start()
 fast('court');assert p.locator('[data-sky=advance]').is_disabled()
 fast('home')
 for i in range(1,6):
  o=state()
  if i==3:
   o.update(realm=7,stage=0,xw=0)
   start(o);jump(2)
   o=state()
  r=[4,5,6,7,8,9][i]
  o.update(realm=r,stage=3,stones=600)
  j=o['journey'];j['stock'][str(r)+'.'+str([0,3,7,1,3,7][i])]=5
  if i in [2,5]:j.update(outcome=1,resolution='盟約',arc=[0]*5)
  start(o)
  if i==1:
   p.evaluate('Math.random=()=>.999');court();assert state()['inj']==3 and state()['sky']['crown']['step']==1
   fast('rest');p.evaluate('Math.random=()=>.01')
  court();assert state()['sky']['crown']['step']==i+1
 print('PASS 軍需、敗戰、重試、六步征界')
 assert state()['sky']['crown']['end']=='independent'
 jump(1);jump(2)
 assert not p.locator('[data-sky=court]').count()
 assert not errors,errors
 b.close()
