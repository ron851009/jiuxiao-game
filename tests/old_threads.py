"""python tests/old_threads.py [test.89 index.html]。舊檔已選第一段，日常後重開仍要接回。"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def bundle(f):
    return Path(f).read_text().replace('var COVER_ON=true','var COVER_ON=false').replace(
        'function startBattle(j,fe){','window.access=x=>eval(x);function startBattle(j,fe){',1)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    latest=bundle(root/'index.html')
    html=bundle(sys.argv[1]) if len(sys.argv)>1 else latest
    p=b.new_page(service_workers='block',viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    p.set_default_timeout(30000)
    p.add_init_script("localStorage.setItem('jx_home','old')")
    p.route('**/*',lambda q:q.fulfill(body=html,content_type='text/html; charset=utf-8') if q.request.resource_type=='document' else q.abort())
    def js(s):return p.evaluate("s=>access('(()=>{'+s+'})()')",s)
    def tap(s):p.locator(s).first.tap()
    p.goto('https://jiuxiao-test.pages.dev/')
    tap('[data-m=introok]')
    p.fill('#nmIn','折痕')
    tap('[data-m=begin]')
    p.wait_for_timeout(580)
    js("""closeModal();Object.assign(S,{m:351,day:0,realm:1,stage:3,race:'ren',age:240,xw:1,tn:{},evDone:{},evT:{},flags:{explored:1},fate:{id:'free'},pets:[],bag:{}});
      showEvent(AREAS.find(a=>a.id==='ruin'),svSeg('nt_ruin_102',1))""")
    tap('[data-m=ch][data-i="1"]')
    js("delete S.evT.ruin.thread;delete S.evT.ruin.byEnd;save()")
    html=latest
    for month in (352,353,354):
        p.reload()
        js('closeModal();render()')
        tap('[data-a=explore]')
        tap('[data-m=place][data-id=ruin]')
        tap('[data-m=area]')
        body=p.locator('#card').inner_text()
        assert js('return S.m')==month,(month,body)
        if month<354:
            assert js("return evCls(curEv)==='r'&&S.evT.ruin.thread==='nt_ruin_102'") and '反圖' in body,body
            js("choose(curEv.ch.findIndex(c=>!c.c||c.c()),true);save()")
        else:
            assert js("return curEv.id")== 'tn_nt_ruin_102_2' and '小指' in body,body
    print('PASS 351 選折痕，352／353 日常各重開，354 接第二段')
    print(js("""closeModal();curEv=null;const a=AREAS.find(a=>a.id==='ruin');
      Object.assign(S,{m:1800,realm:6,stage:3,tn:{},stLast:0,evT:{ruin:{step:27,turn:4,n:7,i:{},c:{},w:-99}},evDone:{},recent:[],storyCompleted:{}});
      const ids=['nt_ruin_613','nt_ruin_611','nt_ruin_610'];
      for(const e of EVENTS){
        if(e.tnId)S.tn[e.tnId]=ids.includes(e.tnId)?{s:1,x:0,f:'a',m:100,h:[]}:{s:99,x:1,h:[],f:''};
        else if(evCls(e)==='o'||e.fu)S.evDone[e.id]=1;
      }
      const got=new Set();let n=0;
      for(;n<140&&ids.some(id=>!S.tn[id].x);n++){
        S.m++;S.xj=60;S.inj=0;S.xw=0;S.stones=5000;
        const e=pickEvent(a);
        if(e.echoId){echoShow(a,e.echoId);closeModal();continue}
        if(e.tnId){if(!ids.includes(e.tnId)||e.tnSeg<2||got.has(e.id))throw Error(e.id);got.add(e.id)}
        curArea=a;curEv=e;evTripMark(a,e);evMark(e);choose(e.ch.findIndex(c=>!c.c||c.c()),true);closeModal();
        if(S.evT.ruin.turn!==4)throw Error('輪次變動');
      }
      if(got.size!==6)throw Error(JSON.stringify([...got]));
      S.realm=2;S.evT={};S.tn={xm_zhang:{s:1,x:0,m:-99,h:[],v:1,f:''}};S.storyCompleted={};
      if(!svDue(AREAS[0]))throw Error('舊線保底');
      const person=WN.ruin.find(p=>p.id==='ruin45'),seen=new Set();
      for(let k=1;k<=5;k++){const t=wnAgain(person,{k,m:S.m-360});if(t.includes('多看')||seen.has(t))throw Error(t);seen.add(t)}
      return ['PASS 3 條舊線 6 段、單次耗盡保留 turn=4、保底回訪、鄭先生隔三十年',n]"""))
    b.close()
