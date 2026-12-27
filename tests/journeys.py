"""離線手機驗收。python tests/journeys.py，僅使用合成角色。"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'https://jiuxiao-test.pages.dev/'
html = (root/'index.html').read_text().replace('var COVER_ON=true','var COVER_ON=false')
html = html.replace('function startBattle(j,fe){','window.inspectTrip=s=>eval(s);function startBattle(j,fe){',1)

def run(page):
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == url else r.abort())
    page.add_init_script("""localStorage.setItem('jx_home','old');(()=>{let n=75;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})()""")
    page.set_default_timeout(7000)
    page.goto(url)
    def tap(q):
        page.locator(q).first.tap()
    def js(src):
        return page.evaluate('s=>inspectTrip(s)',src)
    tap('[data-m=introok]')
    page.fill('#nmIn','故人')
    tap('[data-m=begin]')
    page.wait_for_timeout(550)
    print('PASS',js(r"""(()=>{
      closeModal();const original=structuredClone(S),random=Math.random;
      const E=id=>EVENTS.find(e=>e.id===id), A=id=>[...AREAS,...TOURS].find(a=>a.id===id);
      const assert=(ok,id)=>{if(!ok)throw Error(id)};
      function init(r,st=0){
        curEv=curArea=BT=null;touring=false;closeModal();
        S={...structuredClone(original),m:1200,age:240,realm:r,stage:st,xw:0,xj:45,ins:0,base:0,stones:5000,
           inj:0,dead:false,tn:{},evT:{},stNo:{},flags:{explored:1},evDone:{},bag:{},qyx:{},recent:[]};
        fadeInit();evInit();
      }
      init(2);
      const boat=['江心一條渡船翻了，船','tv_east_7','tv_east_mo13'];
      for(const id of boat){
        delete S.evDone;S.evSeen={[id]:1};evInit();assert(boat.every(k=>evDone(E(k))),id);
        S.evSeen={};assert(boat.every(k=>evDone(E(k))),'舊紀錄淘汰');
      }
      for(const j of [0,1,2]){
        init(5);const a=E('tv_valley_1'),b=svSeg('gs_yaowang',1);curArea=A('valley');curEv=a;
        choose(j,true);assert(!!b.c()===(j!==1),'藥王'+j);
        S.tn.gs_yaowang={s:1,x:0,m:0,h:[],f:''};assert(!a.c(),'枯後');
      }
      const test=EVENTS.filter(e=>RT_STAGE[e.tnId]||e.openAt&&e.rk&&!e.tnId&&!e.pool&&!e.field&&['valley','east'].includes(e.a));
      const singles=test.filter(e=>!e.tnId);
      assert(singles.length===7&&test.length===27,'新作數量');
      let choices=0;
      for(const e of test){
        const [r,st]=RT_STAGE[e.tnId]||e.openAt;
        if(!e.tnId||e.tnSeg===1){
          init(st?r:r-1,st?st-1:3);assert(!e.c(),'提早 '+e.id);
          init(r,st);assert(e.c(),'未開放 '+e.id);
        }
        for(let j=0;j<e.ch.length;j++)for(const yes of [true,false]){
          init(r,st);curArea=A(e.a);curEv=e;
          if(e.tnId)S.tn[e.tnId]={s:e.tnSeg-1,x:0,m:0,f:'abcdefghijklmnopqrstuvwxyz',h:[]};
          const ch=e.ch[j];if(ch.c&&!ch.c())S.tn[e.tnId].f='';
          if(ch.c&&!ch.c())continue;
          Math.random=()=>yes?.001:.995;forcedFight=yes;evTripMark(curArea,e);evMark(e);
          choose(j,true);forcedFight=null;Math.random=random;choices++;
          assert(S.xw>0&&S.realm===r&&S.stones<=5000+(r===2?80:500)&&!S.storyFollow,'結算 '+e.id+'/'+j);
          assert(!/undefined|NaN|⟦|pct\d/.test($('card').textContent),'字串 '+e.id);
          const before=travelOutcome();curEv=e;choose(j,true);assert(travelOutcome()===before&&!curEv,'重領 '+e.id);
        }
      }
      init(2,3);S.xw=need()-1;assert(/修為\+1。/.test(pctGain(7))&&S.xw===need(),'溢出');
      S.ins=39;S.base=10;pctGain(5);assert(S.ins===40,'衝關上限');
      init(6);curEv=svSeg('rt_honey',4);pctGain(6);assert(S.xw===720,'舊境折算');
      init(2);const v=A('valley');
      S.tn={rt_honey:{s:1,m:S.m,h:[],x:0,f:''},rt_stone:{s:1,m:S.m,h:[],x:0,f:''}};
      assert(stReady(v).length===0&&tripOpen(v).start.flat().length>0,'等待不占位');
      S.realm=4;S.m+=60;assert(stReady(v).filter(x=>x.id.startsWith('rt_')).length===2,'跨大境界');
      const loops={};
      for(const [a,r] of [['valley',2],['east',4]]){
        init(r,2);const ar=A(a),seq=[],seen=new Set(),start=performance.now();
        let daily=0;
        for(let i=0;i<100;i++){
          S.m++;S.stones=5000;S.inj=0;S.dead=false;S.realm=r;S.stage=2;S.xw=0;
          const e=pickEvent(ar);if(e.echoId){echoShow(ar,e.echoId);continue}
          const t=tripTurn(S.evT[a]),k=tripKind(e);evTripMark(ar,e);curArea=ar;curEv=e;evMark(e);
          if(evCls(e)==='r'||evCls(e)==='s')daily++;
          const j=e.ch.findIndex(c=>!c.c||c.c());assert(j>=0,e.id+'沒有選項');
          choose(j,true);closeModal();
          if(tripTurn(S.evT[a])!==t){
            assert(t<3?tripOrdinary(e)&&S.tn[e.tnId].x&&e.tnSeg===TNP[e.tnId].segs:k==='single'&&evDone(e),e.id+' 真實完結');
            assert(!seen.has(e.id),'重現 '+e.id);seen.add(e.id);seq.push(t<3?'完':'單');
          }
        }
        assert(seq.slice(0,6).join('')==='完完完單單單'&&daily>0,a+'輪次 '+seq.slice(0,9));
        loops[a]=[seen.size,daily,Math.round(performance.now()-start)];
        for(const x of EVENTS)if(x.a===a||x.a==='any'){
          if(x.tnId)S.tn[x.tnId]={s:99,m:0,h:[],x:1,f:''};
          else if(evCls(x)==='o')S.evDone[x.id]=1;
        }
        assert(tripDraw(ar,[])===null,'主備耗盡仍有故事');
        for(let i=0;i<24;i++){
          const e=pickEvent(ar);if(e.echoId)continue;
          assert(!tripKind(e),'耗盡重播 '+e.id);evTripMark(ar,e);
        }
      }
      S=original;curEv=curArea=BT=null;touring=false;closeModal();
      return {choices,loops};
    })()"""),flush=True)
    # 透過地點頁進入。僅在局部案例鎖定抽到的故事，選項、存檔、結算走遊戲本身。
    for area,realm,first in [('valley',2,'rt_honey'),('east',4,'rt_boat')]:
        page.set_viewport_size({'width':390,'height':844})
        js("""(()=>{closeModal();Object.assign(S,{age:240,realm:%d,stage:1,xw:0,inj:0,tn:{},flags:{explored:1},evT:{},evDone:{},stones:9999});render();save();
            pickEvent=()=>svSeg('%s',1);qyPick=()=>null;})()"""%(realm,first))
        tour=area=='east'
        tap('[data-a=tour]' if tour else '[data-a=explore]')
        tap('[data-m=place][data-id='+area+']')
        tap('[data-m=tourgo]' if tour else '[data-m=area]')
        before=js('[curEv?.id, S.evT[curArea.id].n, S.xw]')
        assert before[0]=='tn_'+first+'_1',before
        page.reload()
        page.wait_for_selector('[data-m=ch]')
        assert js('[curEv.id,S.evT[curArea.id].n,S.xw]')==before
        page.set_viewport_size({'width':844,'height':390})
        assert js("document.documentElement.scrollWidth<=innerWidth+1")
        tap('[data-m=ch]')
        after=js('[S.tn["'+first+'"].s,S.xw,S.evT["'+area+'"].turn]')
        assert after[0]==1 and after[1]>before[2] and after[2]==0,after
        page.reload()
        page.wait_for_timeout(400)
        assert js('[S.tn["'+first+'"].s,S.xw,S.evT["'+area+'"].turn]')==after
        assert not js("!!curEv")
        print('PASS',area,'地點頁、直橫向、未選重開、已選重開',before,after,flush=True)
    assert not errors,errors

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    try:
        run(browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block'))
    finally:
        browser.close()
