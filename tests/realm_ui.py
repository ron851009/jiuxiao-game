# Set QA130 to the synthetic qa130 folder in the regression evidence bundle.
"""Isolated browser, synthetic slots only. PREVIEW_BROWSER can override Playwright's binary."""
import os,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
base='https://jiuxiao-test.pages.dev/'
key='jiuxiao_map_rebased_v1_slot_1'
live='live' in sys.argv
(root.parent/'verify138').mkdir(exist_ok=True)
with sync_playwright() as pw:
 engine='webkit' if 'webkit' in sys.argv else 'chromium'
 opts={}
 if os.getenv('PREVIEW_BROWSER'):opts['executable_path']=os.environ['PREVIEW_BROWSER']
 if live and os.getenv('HTTPS_PROXY'):opts['proxy']={'server':os.environ['HTTPS_PROXY']}
 b=getattr(pw,engine).launch(**opts)
 p=b.new_page(viewport={'width':int(os.getenv('WIDTH','360')),'height':int(os.getenv('HEIGHT','640'))},has_touch=True,is_mobile=True,service_workers='block',ignore_https_errors=live)
 p.add_init_script("Math.random=()=>0.014")
 p.set_default_timeout(45000 if live else 9000)
 errors=[]
 p.on('requestfailed',lambda r:print('request failed',r.url,r.failure))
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
  p.locator('#coverOut').wait_for(state='hidden')
  if p.locator('.realmOrder').count():assert p.locator('.triptych img').count()==3
  p.wait_for_function("()=>[...document.querySelectorAll('.triptych img,#valley footer img')].every(i=>i.complete&&i.naturalWidth>0)")
  p.wait_for_timeout(260)
  p.screenshot(path='../verify138/'+engine+('-live-' if live else '-')+tag+'.png',timeout=12000)
 dims=[(390,844),(320,480),(320,568),(360,640),(430,932),(480,320),(568,320),(844,390)]
 def size(w,h):
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(170)
 def check(sel):
  bad=p.evaluate("""s=>[...document.querySelectorAll(s+' button')].filter(b=>{let r=b.getBoundingClientRect();return r.width && (r.left< -1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top< -1||r.height<43.99||r.width<43.99||document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==b)}).map(b=>[b.innerText,b.getBoundingClientRect().toJSON()])""",sel)
  overlap=p.locator(sel+' button').evaluate_all('''bs=>bs.flatMap((b,i)=>{const r=b.getBoundingClientRect();return bs.slice(i+1).filter(x=>{let m=x.getBoundingClientRect();return Math.min(r.bottom,m.bottom)-Math.max(r.top,m.top)>.1&&Math.min(r.right,m.right)-Math.max(r.left,m.left)>.1}).map(x=>[b.innerText,x.innerText])})''')
  if overlap:print('overlap',sel,p.viewport_size,overlap);bad+=overlap
  if sel=='#jxSky':
   cut=p.locator('.ribbon small,.ribbon span,.realmGauge strong').evaluate_all('''bs=>bs.filter(x=>x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1).map(x=>[x.innerText,x.clientWidth,x.scrollWidth,x.clientHeight,x.scrollHeight])''')
   if cut:print('truncated',p.viewport_size,cut);bad+=cut
  print('buttons',sel,p.viewport_size,p.locator(sel+' button').count())
  if bad:print('layout',sel,p.viewport_size,bad)
  return len(bad)
 bad=0
 def screens(tag,sel='#jxSky'):
  global bad
  for w,h in dims:
   size(w,h);shot(tag+str(w)+'x'+str(h));bad+=check(sel)
  size(390,844)
 for i in range(8):
  o=fixture('base');o['journey']['school']=i;start(o)
  p.locator('.realmOrder').wait_for()
  p.wait_for_function("i=>performance.getEntriesByType('resource').some(v=>v.name.endsWith('/realms/'+i+'.webp'))",arg=i)
  assets=p.evaluate("performance.getEntriesByType('resource').map(e=>e.name.split('/').pop()).filter(n=>/^[0-7]\\.webp$/.test(n))")
  assert set(assets)=={str(i)+'.webp'},assets
  print('school',i,p.locator('.inscription').inner_text().splitlines(),assets)
  size(390,844);shot('school'+str(i));bad+=check('#jxSky')
  if i==1:screens('moon')
 print('PASS distinct school scenes')
 o=fixture('base')
 o.update(realm=6,stage=3,xw=2800000,m=1620,age=1800,law={'ice':1},pets=[dict(u=1,sp='fox',st=1,lv=4,age=36,fed=120,loy=75)])
 o['journey'].update(arc=[0]*5,outcome=1,fold=1)
 start(o);go('rest')
 if state()['realm']!=7:run('full','rest')
 assert state()['realm']==7
 run('gate','visit:2');click('[name=pet]');go('cross:2');start()
 assert len(state()['pets'])==1 and state()['stones']==600
 initial=state()
 screens('nine')
 assert p.locator('.triptych img').evaluate_all("a=>a.every(x=>x.src.endsWith('/nine-cards.webp'))")
 assert 'nine-avatar.webp' in p.locator('.realmGauge i').evaluate('i=>getComputedStyle(i).backgroundImage')
 for k in ['rest','road','vault','stats']:
  go(k);assert not p.locator('.vista').count();go('prior')
 assert state()==initial
 high=copy.deepcopy(initial)
 high.update(realm=9,stage=3,xw=89999999,age=36500,stones=86523)
 high['journey'].update(arc=[0]*4,union=1,domain=1)
 start(high);screens('high')
 go('stats')
 exact=p.locator('#jxSky main').inner_text()
 print('PASS stats',exact)
 assert all(n in exact for n in ['89999999','90000000','3041','105605'])
 start(initial)
 jump(1);start();assert not state()['pets']
 jump(2);start();assert state()['stones']==600 and j()['stock']==initial['journey']['stock'] and len(state()['pets'])==1
 print('PASS ascension, pet, revisit')
 # Use real buttons in the active realm, including the original confirmation pages.
 def rise(expected):
  button=p.locator('.riseNow:visible')
  assert button.count()==int(expected),(state()['realm'],state()['stage'],state()['xw'],p.locator('body').inner_text()[:120])
  if not expected:return
  assert p.locator('#valley [data-h=break]:visible,.vista [data-sky=rest]:visible,.realmDock [data-sky=rest]:visible').count()==1
  assert button.evaluate("""b=>{
    const x=b.getBoundingClientRect(),y=b.previousElementSibling.getBoundingClientRect();
    return x.top>=y.bottom && x.top-y.bottom<=10 && x.right<=y.right+1 && x.left>=y.left-1 && b.scrollWidth<=b.clientWidth+1
  }"""),button.evaluate("b=>[b,b.previousElementSibling].map(v=>v.getBoundingClientRect().toJSON())")
 def readyScreen(o,tag):
  global bad
  start(o);rise(True)
  p.emulate_media(reduced_motion="no-preference")
  assert p.locator('.riseNow:visible').evaluate("b=>getComputedStyle(b,'::before').animationName==='riseGlow'")
  p.emulate_media(reduced_motion="reduce")
  assert p.locator('.riseNow:visible').evaluate("b=>getComputedStyle(b,'::before').animationName==='none'")
  sel='#valley' if tag=='earth' else '#jxSky'
  for w,h in dims:
   size(w,h);rise(True);shot('ready-'+tag+str(w)+'x'+str(h));bad+=check(sel)
   cuts=p.locator(sel+' :is(.vStats span,.vGauge span,.vGauge strong)').evaluate_all("els=>els.filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent)")
   if cuts:print('cuts',w,h,cuts);bad+=1
  size(390,844);p.emulate_media(reduced_motion="no-preference")
  if tag!='earth':
   before=state()
   go('room' if tag=='moon' else 'people');go('prior')
   rise(True);assert state()==before
  print('PASS ready',tag)
 earth=seed(3);earth.update(stage=3,xw=45000,stones=123456789,mo=dict(on=True,end=129))
 moon=fixture('base');moon.update(stage=3,xw=150000);moon['journey']['school']=1
 nine=copy.deepcopy(initial);nine.update(realm=8,stage=3,xw=30000000,age=36500,stones=123456789);nine['journey'].update(union=1,domain=1)
 for o,tag in [(earth,'earth'),(moon,'moon'),(nine,'nine')]:readyScreen(o,tag)
 # Keep all action tests on the existing button handlers, including cancellation.
 for world,limit in [(fixture('base'),60000),(initial,4000000)]:
  o=copy.deepcopy(world);o.update(stage=0,xw=limit-1)
  start(o);rise(False);run('rest','meditate');rise(True)
  assert state()['xw']==limit
  click('.riseNow');rise(False)
  assert state()['xw']==0 and state()['stage']==1
  print('PASS stage',state()['realm'])
 start(moon);rise(True);before=state()
 click('.riseNow');assert btn('risk').is_visible() and state()==before
 go('prior');rise(True);assert state()==before
 start(dict(moon,inj=1));rise(False);go('rest');rise(True)
 print('PASS trial confirmation, cancel, healing')
 law=dict(moon,realm=5,xw=800000,law={})
 start(law);rise(False);go('rest');assert '一道法則' in p.locator('#jxSky').inner_text()
 start(dict(law,law={'ice':1}));rise(True);click('.riseNow');assert btn('risk').is_visible()
 p.evaluate("Math.random=()=>0.999");go('risk')
 p.wait_for_timeout(350);rise(False)
 assert state()['xw']<800000 and state()['inj']>=12
 start();rise(False)
 print('PASS law lock, failed inner trial and reload')
 blocked=copy.deepcopy(moon);blocked.update(realm=6,xw=2800000)
 for flag in ('outcome','fold'):
  blocked['journey'].update(outcome=1,fold=1);blocked['journey'][flag]=0
  start(blocked);rise(False)
 for realm,limit,union,domain in [(7,10000000,0,0),(8,30000000,1,0),(9,90000000,1,1)]:
  z=copy.deepcopy(initial);z.update(realm=realm,stage=3,xw=limit)
  z['journey'].update(union=union,domain=domain)
  start(z);rise(False);go('rest')
  assert ('圓道' if realm==9 else '道途選擇') in p.locator('#jxSky').inner_text()
 z['journey'].update(whole=1,outcome=1,resolution='山河重定')
 start(z);rise(False);go('rest');assert btn('again').is_visible()
 start(nine);rise(True);click('.riseNow');rise(False)
 assert state()['realm']==9 and state()['xw']==0
 print('PASS fold, outcome, union, domain, terminal and ascent')
 old=copy.deepcopy(initial);old['sky']['crown']=True
 start(old);rise(False);assert p.locator('#jxSky[data-page=home]').count()
 start(initial);jump(1);rise(False);assert state()['sky']['at']==1
 jump(0);rise(False);assert state()['sky']['at']==0
 print('PASS crown, return to lower worlds')
 start(dict(seed(0),xw=99));rise(False)
 for h in ['sec','mo-1','start']:click('#h2 [data-h="'+h+'"]:visible')
 p.wait_for_timeout(500)
 assert state()['xw']==100
 rise(True);start();rise(True);before=state()
 click('.riseNow');assert p.locator('[data-m=btgo]').is_visible()
 assert state()['realm']==0 and state()['xw']==before['xw']
 click('[data-m=btgo]');p.wait_for_timeout(450)
 assert state()['realm']==1
 rise(False);start();rise(False)
 print('PASS mortal 99 to 100, reload, confirm, ascension')
 start(dict(earth,mo=None));rise(True);click('.riseNow');p.evaluate('Math.random=()=>0.999')
 click('[data-m=btgo]');p.wait_for_timeout(450)
 assert state()['realm']==3 and state()['xw']<45000
 rise(False);start();rise(False)
 print('PASS mortal realm failure and reload')
 start(initial)


 def lead(t):
  assert t in p.locator('.realmOrder').inner_text(),p.locator('.realmOrder').inner_text()
 lead('合道');run('path','union:1')
 up=state();up.update(realm=8,stage=0,xw=0);start(up)
 lead('道域');run('path','domain:2')
 end=state();end.update(realm=9,stage=3,xw=0)
 end['journey']['arc']=[0]*4
 start(end);lead('圓道');run('path','whole');start();lead('天衡大典');shot('balance')
 go('plot');assert btn('decide:0').is_visible()
 print('PASS union, domain, whole, ceremony')
 for r in [3,0,1,2]:
  start(seed(r));p.locator('#valley').wait_for();print('earth',r,p.locator('#vTitle').inner_text())
  if r==3:
   screens('earth','#valley')
   assert p.locator('#valley footer img').evaluate_all('a=>a.length===4&&a.every(x=>x.complete&&x.naturalWidth>0)')
 for k in ('me','bag','gf','quest','book','log','mind','sec','explore','tour','menu','paths','sect','path','gate'):
  start(seed(3));click('#valley :is([data-h="'+k+'"],[data-t="'+k+'"],[data-sky="'+k+'"])');p.wait_for_timeout(290)
  assert p.locator('#h2Sheet:visible, #modal[open], #jxSky:visible').count(),k
  if k=='mind':assert '心境修煉倍率' in p.locator('#card').inner_text()
  if k=='me':assert '心境修煉倍率' not in p.locator('#card').inner_text()
 print('PASS 15 earth shortcuts')
 for realm in [5,6,4]:
  for flag in ['a','t','ft']:
   o=seed(realm)
   o.update(stage=3,m=500,age=686,flags=dict(explored=1),bag={},tn={'v2_storm':dict(s=3,m=460,h=['上回','第二段','離開山路'],x=0,f=flag)},evT={'beast':dict(n=1,i={},c={},step=15,thread='v2_storm',turn=0,byEnd=1)})
   start(o)
   for target in ('#valley [data-h=explore]','#card [data-m=place][data-id=beast]','#card [data-m=area]'):click(target)
   assert '回到嶺口' in p.locator('#card').inner_text()
   click('#card [data-m=ch]')
   card=p.locator('#card').inner_text()
   print('storm',realm,flag,card[-88:],state()['bag'],state()['log'][0])
   assert '三階妖丹' in card and '四階妖丹' not in card and state()['bag']=={'core3':1}
   if flag=='a':shot('storm'+str(realm))
   start();assert state()['bag']=={'core3':1}
   click('#valley [data-h=log]')
   log=p.locator('#card').inner_text()
   assert '三階妖丹' in log and '四階妖丹' not in log,log
   start();click('#valley [data-h=bag]')
   assert '三階妖丹' in p.locator('#card').inner_text()
   assert state()['bag']=={'core3':1}
   if realm==5 and flag=='a':shot('bag5')
 print('PASS 9 storm settlements, log, bag and reload')
 for k in ('world','craft','cave','bag'):
  start(seed(3));click('#valley [data-h=menu]');click('#h2Sheet [data-t="'+k+'"]')
  assert p.locator('#h2Sheet').get_attribute('data-k')==k
  click('#h2Sheet [data-h=x]');assert p.locator('#h2Sheet').get_attribute('data-k')=='menu'
 print('PASS earth menu returns')
 baseSave=fixture('base')
 start(baseSave)
 for k in ('stats','record','menu','sect','rest','arts','friends','bag','cave','pets','partner','journal'):
  go(k)
  if k in ('sect','arts','friends','menu'):shot(k)
  assert not p.locator('.vista').count(),k
  go('prior');assert p.locator('.vista').count(),k
 print('PASS 12 primary buttons and returns')
 for i in range(4):
  run('arts','facility:'+str(i),'prior');assert btn('facility:0').is_visible();go('home')
 lead('查看可接');run('sect','work','home');lead('執行中')
 long=state();long['journey']['job']['title']='從渡界天舟護送押運藥草商隊穿越太古戰場返回宗門山腳'
 for w,h in ((320,480),(568,320)):
  size(w,h);start(long);shot('long'+str(w));bad+=check('#jxSky')
 size(390,844);start(baseSave);run('sect','work','errand');start();lead('交差');shot('pay');run('sect','pay');start()
 assert j()['merit']==10 and not j().get('job')
 go('board');click('[data-sky^="accept:"]');start();lead('續辦');shot('notice')
 late=state();late['m']=j()['notice']['end']+1
 run('board','deliver:1');start();assert j()['merit']==20 and not j().get('notice')
 start(late);lead('逾期');go('board');start();assert not j().get('notice') and j()['merit']==10
 print('PASS 4 workshops, assignment, payout, notice and expiry')
 assert not errors and not bad,(errors,bad)
 b.close()
