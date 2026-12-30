"""python3 tests/realm_preview.py chromium [live] — 僅使用新瀏覽器與合成角色。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys
ROOT=Path(__file__).resolve().parents[1]
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
live='live' in sys.argv
base='https://jiuxiao-test.pages.dev/'
with sync_playwright() as pw:
 opts={}
 if os.getenv('PREVIEW_BROWSER'):opts['executable_path']=os.environ['PREVIEW_BROWSER']
 if live and os.getenv('HTTPS_PROXY'):opts['proxy']={'server':os.environ['HTTPS_PROXY']}
 b=getattr(pw,engine).launch(**opts)
 ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce',
                   ignore_https_errors=bool(os.getenv('PREVIEW_PROXY_CERT')))
 p=ctx.new_page()
 p.set_default_timeout(7000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 if not live:
  def route(r):
   path=r.request.url.split('?')[0][len(base):] or 'index.html'
   if path=='realm':path='realm.html'
   if r.request.url.startswith(base) and '..' not in path and (ROOT/path).is_file():r.fulfill(path=ROOT/path)
   else:r.abort()
  p.route('**/*',route)
 def load():
  res=p.goto(base+'realm',wait_until='domcontentloaded',timeout=45000)
  assert res.body()==(ROOT/'realm.html').read_bytes()
  p.wait_for_selector('iframe:visible',timeout=35000)
  f=p.frames[-1]
  f.wait_for_selector('#valley')
  return f
 def tap(q):
  t=f.locator(q+':visible').first
  t.scroll_into_view_if_needed()
  a=t.bounding_box()
  p.touchscreen.tap(a['x']+a['width']/2,a['y']+a['height']/2)
  p.wait_for_timeout(225)
 def snap(name):
  if os.getenv('PREVIEW_SHOTS'):p.screenshot(path=os.environ['PREVIEW_SHOTS']+'-'+name+'.png',timeout=25000)
 def back():
  for q in ['#card [data-m=bkClose]','#card [data-m=h2back]','#card [data-m=close]','#h2Sheet [data-h=x]']:
   if f.locator(q+':visible').count():
    tap(q)
    break
  assert not f.locator('dialog[open],#h2Sheet:visible').count(),f.locator('body').inner_text()[-160:]
 print(engine,b.version,base,live)
 # Seed an unrelated slot in this fresh, private browser before loading the sample again.
 f=load()
 key='jiuxiao_map_rebased_v1_slot_1'
 p.evaluate("k=>{localStorage.setItem(k,JSON.stringify({v:1,name:'試存',log:[],root:{n:'雙靈根',k:2,c:1.6},gg:6,wx:7,xj:75,realm:2,stage:1,age:312,m:120,xw:2400,flags:{},bag:{herb:1},stones:99,fate:{id:'free',done:true,hist:[]}}));sessionStorage.setItem('s','untouched')}",key)
 def state():return p.evaluate('()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage)]')
 saved=state()
 f=load()
 assert f.evaluate("()=>window.origin==='null' && !JSON.stringify(localStorage).includes('試存')")
 f.wait_for_function("()=>document.querySelector('.mountains').naturalWidth>0 && document.querySelector('.figure img').naturalWidth>0",timeout=30000)
 # 冷啟動和重開後均要看得到插畫，不能只命中有底色的空按鈕。
 f.wait_for_function("""async()=>{
   const images=[...document.querySelectorAll('#valley .side img')];
   const bg=getComputedStyle(document.querySelector('#valley footer nav button')).backgroundImage;
   if(!bg.startsWith('url("data:image/webp;base64,'))return false;
   const atlas=new Image();
   atlas.src=bg.slice(5,-2);
   await atlas.decode();
   return atlas.naturalWidth>0 && images.length===4 && images.every(i=>i.naturalWidth&&!i.hidden);
 }""",timeout=20000)
 print('PASS button art')
 for w,h in [(360,640),(430,932),(320,568),(568,320),(844,390),(390,844)]:
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(400)
  check=f.evaluate("""()=>[...document.querySelectorAll('#valley button')].map(b=>{
   const {x,y,width:w,height:h}=b.getBoundingClientRect();
   if(x<0||y<0||x+w>innerWidth+1||y+h>innerHeight+1||!b.contains(document.elementFromPoint(x+w/2,y+h/2)))return [b.innerText,x,y,w,h]
  }).filter(Boolean)""")
  assert not check,(w,h,check)
  assert f.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
  snap(str(w))
  for entry in ['me','all']:
   tap('#valley [data-h='+entry+']')
   f.wait_for_selector('#card:visible')
   info=f.inner_text('#card')
   assert '雙・金木' in info and 'undefined' not in info,(w,entry,info)
   if w==390:snap(entry)
   back()
  tap('#valley [data-t=sect]')
  for sid,pct in [('qingyun',25),('tianjian',18),('baihua',18),('xuanfu',18),
                  ('yushou',18),('qianji',18),('zhengyi',18),('jinwu',0),('hanyue',0),('yunyou',0)]:
   row=f.locator('#card [data-m=pgpeek][data-id='+sid+']')
   assert ('靈脈 +'+str(pct)+'%' if pct else '無契合') in row.inner_text(),(w,sid,row.inner_text())
  if w==390:snap('sect')
  back()
  if w==568:
   tap('#valley [data-h=sec]');f.wait_for_selector('#h2Sheet [data-h=start]');back()
 print('PASS 12 profile displays, 60 sect rows')
 print('PASS 6 viewports × 14 controls + landscape sheet')
 for q in ['me','path','menu','bag','gf','quest','paths','book','log','all','sec','explore','tour','sect']:
  tap('#valley '+('[data-t=' if q in ('sect','paths','path') else '[data-h=')+q+']')
  f.wait_for_selector('dialog[open], #h2Sheet:visible')
  if q=='sec':snap('sec')
  back()
 print('PASS 14 entries and returns')
 tap('#valley [data-h=sec]');tap('#h2Sheet [data-h=start]')
 assert '9630' not in f.inner_text('#vValue') and '43 /' in f.inner_text('#vAge')
 assert saved==state()
 print('PASS seclusion',f.inner_text('#vValue'),f.inner_text('#vAge'))
 for action,dest,go in [('explore','valley','area'),('tour','east','tourgo')]:
  f=load()
  assert '9630' in f.inner_text('#vValue')
  tap('#valley [data-t=paths]');tap('#h2Sheet [data-h='+action+']')
  tap('[data-m=place][data-id='+dest+']');tap('[data-m='+go+']')
  f.wait_for_selector('#card [data-m=ch]')
  snap(dest)
  assert saved==state()
  print('PASS map',dest,f.inner_text('#card')[:36])
 f=load();assert state()==saved
 assert '9630' in f.inner_text('#vValue') and '42 /' in f.inner_text('#vAge')
 tap('#valley [data-h=me]')
 assert '雙・金木' in f.inner_text('#card') and '散修' in f.inner_text('#card')
 back()
 tap('#valley [data-t=sect]');tap('#card [data-m=pgpeek][data-id=qingyun]')
 assert '雙脈圓滿 +25%' in f.inner_text('#card')
 snap('qingyun')
 tap('#card [data-m=ojoin][data-id=qingyun]')
 assert '拜入青雲宗，為核心弟子' in f.inner_text('body')
 assert state()==saved
 f=load();assert state()==saved
 tap('#valley [data-h=all]')
 assert '雙・金木' in f.inner_text('#card') and '散修' in f.inner_text('#card')
 back()
 print('PASS Qingyun join and reset to unaffiliated 金木')
 tap('#valley [data-h=menu]');tap('[data-h=leaveDemo]')
 p.wait_for_url(base,timeout=45000,wait_until='domcontentloaded')
 p.wait_for_selector('.cv-v',timeout=30000)
 assert '試存' in p.evaluate("k=>localStorage.getItem(k)",key)
 p.locator('[data-cv=go]').wait_for()
 p.locator('[data-cv=go]').click()
 p.wait_for_selector('#h2Main .h2-who')
 assert '試存' in p.inner_text('#h2Main') and '2400' in p.inner_text('#h2Main')
 assert not p.locator('#valley').count()
 assert not errors,errors
 print('PASS isolated save, reset, exit and resume',p.inner_text('#h2Main')[:44])
 b.close()
