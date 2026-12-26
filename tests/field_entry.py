"""從實際歷練、遊歷按鈕進場，中途跨版讀檔。可傳入舊的 index.html 作第三案。"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
url='https://jiuxiao-test.pages.dev/'
def bundle(path):
 return path.read_text().replace('var COVER_ON=true','var COVER_ON=false').replace('function startBattle(j,fe){','window.access=x=>eval(x);function startBattle(j,fe){',1)
latest=bundle(Path(__file__).resolve().parents[1]/'index.html')
cases=[('valley',1,'tn_jx_vp105_1','jx_vp105'),('east',2,'tn_jx_ep204_1','jx_ep204')]
if len(sys.argv)>1: cases.append(('east',2,'tv_east_50','jx_ep204'))
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for area,r,key,story in cases:
  old=key.startswith('tv_')
  html=bundle(Path(sys.argv[1])) if old else latest
  p=b.new_page(service_workers='block',viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  p.set_default_timeout(18000)
  p.add_init_script("localStorage.setItem('jx_home','old')")
  p.route('**/*',lambda q:q.fulfill(body=html,content_type='text/html; charset=utf-8') if q.request.url==url else q.abort())
  errs=[]
  p.on('pageerror',lambda e:errs.append(str(e)))
  def js(s):return p.evaluate('s=>access(s)',s)
  def tap(sel):p.locator(sel).first.tap()
  p.goto(url);tap('[data-m=introok]');p.fill('#nmIn','歸人');tap('[data-m=begin]')
  p.wait_for_timeout(600)
  js("""(()=>{
   closeModal();Object.assign(S,{age:240,realm:%d,stage:0,xw:1,xj:55,inj:0,tn:{},flags:{explored:1},evT:{},evDone:{},stones:8000});render();save();
   pickEvent=()=>EVENTS.find(e=>e.id==='%s');qyPick=()=>null;
  })()"""%(r,key))
  east=area=='east'
  tap('[data-a=tour]' if east else '[data-a=explore]');tap('[data-m=place][data-id='+area+']')
  tap('[data-m=tourgo]' if east else '[data-m=area]')
  p.wait_for_selector('[data-m=ch]')
  assert js('[curEv?.id,readSlotData(1)?.pendingTour?.event]')==[key,key],key
  html=latest
  p.reload();p.wait_for_selector('[data-m=ch]')
  assert js('curEv.id')==key
  p.set_viewport_size({'width':844,'height':390})
  assert js('document.documentElement.scrollWidth<=innerWidth+1')
  tap('[data-m=ch]')
  p.wait_for_function('access("!curEv&&!slotWaiting")')
  assert js('!readSlotData(1).pendingTour')
  snap=js('[S.xw,S.xj,S.stones,S.fame,S.ins]')
  if old:assert js('S.evDone["'+key+'"]'),key
  p.reload();p.wait_for_function('access("!slotWaiting")')
  assert not js('!!curEv')
  assert js("""(()=>{
   const a=TOURS.concat(AREAS).find(a=>a.id==='%s');
   const id='%s';tripMigrate(a);tripMigrate(a);
   if(S.tn[id]?.s!==1||stCan(svSeg(id,1)))return false;
   S.m+=12;return stReady(a).some(x=>x.e===svSeg(id,2));
  })()"""%(area,story)),key
  assert snap==js('[S.xw,S.xj,S.stones,S.fame,S.ins]')
  assert not errs,errs
  print('PASS',key,'待選重開、結算重開、續章',snap)
  p.close()
 b.close()
