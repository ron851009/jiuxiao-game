# Set FIXTURES to the synthetic qa128 folder in the regression evidence bundle.
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from urllib.parse import urlsplit
from pathlib import Path
import sys,threading,json,hashlib,mimetypes
from playwright.sync_api import sync_playwright
import os,subprocess,tempfile
tmp=tempfile.TemporaryDirectory()
old=Path(tmp.name)
for name in ('index.html','sw.js'):
 (old/name).write_bytes(subprocess.check_output(['git','show','6941def:'+name]))
new=False
live='live' in sys.argv
class Handle(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  path=urlsplit(self.path).path[1:] or 'index.html'
  f=Path(path)
  if '..' in path or not (path in ('index.html','sw.js','manifest.json','icon-192.png','icon-512.png') or path.startswith(('img/','mortal/'))) or not f.is_file():
   self.send_error(404);return
  if not new and path in ('index.html','sw.js'):f=old/path
  if path in ('index.html','sw.js'):print('SERVE',self.path,str(f),new)
  data=f.read_bytes()
  self.send_response(200)
  self.send_header("Content-Type",mimetypes.guess_type(path)[0] or 'application/octet-stream')
  self.send_header("Cache-Control","no-store")
  self.send_header("Content-Length",str(len(data)))
  self.end_headers();self.wfile.write(data)
class Server(ThreadingHTTPServer):request_queue_size=128
server=Server(('127.0.0.1',0),Handle)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/'
engine='webkit' if 'webkit' in sys.argv else 'chromium'
with sync_playwright() as pw:
 b=getattr(pw,engine).launch(executable_path=os.environ.get('PREVIEW_BROWSER'))
 ctx=b.new_context(is_mobile=True,has_touch=True,viewport={'width':390,'height':844},reduced_motion='reduce')
 def openpage():
  p=ctx.new_page()
  p.add_locator_handler(p.get_by_role('dialog',name='備份提醒'),lambda d:d.get_by_text('之後再說').click())
  p.set_default_timeout(12000)
  return p
 def tap(q):p.locator(q+':visible').first.tap()
 def read():return p.evaluate("JSON.parse(localStorage.getItem('jiuxiao_map_rebased_v1_slot_1'))")
 def cache(ver):
  import time
  for _ in range(300):
   names=p.evaluate('caches.keys()')
   if len(names)==1 and names[0].endswith(ver):
    data=p.evaluate("""async()=>{const c=await caches.open((await caches.keys())[0]);return [await c.match('./'),await c.match('./index.html')].every(Boolean)&&(await c.keys()).length===61}""".replace("===61","===62" if new else "===61"))
    if data:break
   time.sleep(.1)
  else:raise AssertionError(names)
  print('READY',names)
  k=p.evaluate("async()=>[...(await (await caches.open((await caches.keys())[0])).keys())].length")
  print('cache',ver,k);assert k==(62 if new else 61)
 key='jiuxiao_map_rebased_v1_slot_1'
 from sky_nav import sky_go
 def go(k):sky_go(p,tap,k)
 def walk():
  if p.locator('[data-sky="register:0"]').count():go('register:0')
  if new and p.locator('#jxSky.sky1').count():
   o=read()
   job=o['journey'].get('job')
   if job and o['m']>=job['end']:
    go('sect')
    if o['m']==job['end']:go('cancel')
    job=None
   if not job:go('road');go('assign:0');go('take:0');go('home')
  go('road');go('place:0');go('story:0')
  return read()['journey']['card']
 def load(v=None):
  if v:p.evaluate("([k,x])=>localStorage.setItem(k,JSON.stringify(x))",[key,v])
  p.reload(wait_until='domcontentloaded')
  tap('[data-cv=go]')
 def turn(o):return o['journey']['tracks']['0']['turn']
 fdir=Path(os.environ.get('FIXTURES','../qa128'))
 cases=[json.loads((fdir/x).read_text()) for x in ['123x3.json','123x6.json']]
 p=openpage();r=p.goto(url)
 assert r.body()==(old/'index.html').read_bytes()
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 cache('126')
 load(cases[1])
 for i in range(3):
  card=walk()
  assert card['slot']==i,card
  cases.append(read())
  go('answer:0')
  if i<2:cases.append(read())
 print('test.123 old slots',[(turn(o),o['journey'].get('card')) for o in cases])
 def suite(kind):
  for i,o in enumerate(cases):
   load(o)
   j=o['journey']
   if i<2:
    c=walk()
    assert c['id']=='tide_mend' and turn(read())==2*i,(i,c,turn(read()))
    load()
    assert read()['journey']['card']==c
   else:
    cc=j.get('card')
    if not cc:cc=walk()
    assert read()['journey']['card']==cc and cc['slot']==(i-1)//2
    go('answer:0')
    q=read()
    assert turn(q)==(4+cc['slot'])%6 and q['journey']['seen'][cc['id']] and not q['journey'].get('card'),(i,turn(q),cc)
    assert all(q['journey']['seen'][k]==x for k,x in j['seen'].items())
    assert sum(q['journey']['stock'].values())>sum(j['stock'].values())
    load()
    assert all(q['journey'].get(k)==read()['journey'].get(k) for k in ('stock','seen','card','tracks'))
   assert all(all(read()['tn'][a][k]==x for k,x in row.items()) for a,row in o['tn'].items())
   print('PASS',kind,engine,i,turn(read()))
 new=True
 p.evaluate('navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)')
 cache('137')
 p.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
 p.close();server.shutdown();server.server_close()
 p=openpage();r=p.goto(url,wait_until='domcontentloaded')
 assert r.body()==Path('index.html').read_bytes()
 print('offline',r.from_service_worker,engine,b.version)
 suite('offline')
 ctx.close()
 opts={'service_workers':'block','is_mobile':True,'has_touch':True,'viewport':{'width':390,'height':844}}
 if live:
  opts.update(ignore_https_errors=True)
  if os.getenv('HTTPS_PROXY'):opts.update(proxy={'server':os.environ['HTTPS_PROXY']})
 ctx=b.new_context(**opts)
 p=openpage()
 base='https://jiuxiao-test.pages.dev/'
 if not live:
  def handle(r):
   path=urlsplit(r.request.url).path[1:] or 'index.html'
   if r.request.url.startswith(base) and '..' not in path and Path(path).is_file():r.fulfill(path=Path(path).resolve())
   else:r.abort()
  p.route('**/*',handle)
 r=p.goto(base,wait_until='domcontentloaded',timeout=40000)
 assert r.body()==Path('index.html').read_bytes()
 suite('live' if live else 'static')
 b.close()
tmp.cleanup()
