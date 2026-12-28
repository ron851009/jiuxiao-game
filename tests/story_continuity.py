"""跨版從歷練入口進場，只指定首遇。後兩段由遊戲依玩家選擇與時間排程。"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'https://jiuxiao-test.pages.dev/'
def bundle(path):
    return path.read_text().replace('var COVER_ON=true','var COVER_ON=false').replace(
        'function startBattle(j,fe){','window.access=x=>eval(x);function startBattle(j,fe){',1)

def exercise(browser, branch):
    latest = bundle(root / 'index.html')
    html = bundle(Path(sys.argv[1])) if branch and len(sys.argv)>1 else latest
    p = browser.new_page(service_workers='block',viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    p.set_default_timeout(30000)
    p.add_init_script("localStorage.setItem('jx_home','old')")
    p.route('**/*',lambda q:q.fulfill(body=html,content_type='text/html; charset=utf-8') if q.request.url==url else q.abort())
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def js(s):return p.evaluate('s=>access(s)',s)
    def tap(sel):p.locator(sel).first.tap()
    def enter():
        tap('[data-a=explore]')
        tap('[data-m=place][data-id=ruin]')
        tap('[data-m=area]')
        p.wait_for_selector('[data-m=ch]')
    p.goto(url)
    tap('[data-m=introok]')
    p.fill('#nmIn','歸人')
    tap('[data-m=begin]')
    p.wait_for_timeout(600)
    js("""(()=>{
      closeModal();Object.assign(S,{race:'ren',age:240,realm:1,stage:3,xw:1,xj:55,inj:0,tn:{},flags:{explored:1},evT:{},evDone:{},stones:8000});
      render();save();
      const original=pickEvent;
      pickEvent=a=>{
        const target=svSeg('nt_ruin_102',1);
        if(!tripOpen(a).start[0].includes(target))throw Error('不合開篇門檻');
        // 只篩首遇樣本，不改事件判定或獎勵。每次候選抽選從一樣的進度開始。
        const initial=S;
        for(let n=0;n<400;n++){
          S=structuredClone(initial);
          const e=original(a);
          if(e===target){pickEvent=original;return e}
        }
        throw Error('抽不到反圖');
      };
      qyPick=()=>null;
    })()""")
    enter()
    html=latest
    p.reload()
    p.wait_for_selector('[data-m=ch]')
    for n in range(1,4):
        if n>1:
            # 《反圖》等候期間，第 1 月兩線均未到期，第 6 月只有《一線袍》可接。
            if n==2:
                js("S.tn.nt_ruin_103={s:1,x:0,m:0,h:[],f:'b'}")
            due = js("""(()=>{
              closeModal();
              const a=AREAS.find(x=>x.id==='ruin'),t=tripThread(a);
              if(t?.id!=='nt_ruin_102'||t.ready||evRest(a))throw Error('反圖應在等候，且本趟非休整');
              const other=AREAS.find(x=>x.id==='valley');
              if(tripThread(other))throw Error('換地沿用舊線');
              const daily=()=>{
                const e=pickEvent(a);
                if(evCls(e)!=='r'||!tripRecap(a,e).includes('反圖'))throw Error('沒有可接續章時應出日常並交代反圖等待');
              };
              const ready=stList(a).filter(x=>x.ready&&tripOrdinary(x.e));
              if(!ready.length){daily();return null}
              const e=pickEvent(a);
              if(ready.length!==1||e!==ready[0].e)throw Error('漏接同地已到期的普通續章');
              // 同月移除唯一可接的舊線，應回到原本的等待日常。
              const robe=S.tn.nt_ruin_103;
              delete S.tn.nt_ruin_103;
              try{daily()}finally{S.tn.nt_ruin_103=robe}
              return e.id;
            })()""")
            assert due == (None if n==2 else 'tn_nt_ruin_103_2'), (n,due)
            if due:
                enter()
                assert js('curEv.id')==due
                p.locator('[data-m=ch]').first.tap()
                p.wait_for_function('access("!curEv&&!slotWaiting")')
                p.reload()
                p.wait_for_function('access("!!S&&!slotWaiting")')
                assert js('[S.evT.ruin.thread,S.evT.ruin.turn,S.tn.nt_ruin_102.s,S.tn.nt_ruin_103.s]')==['nt_ruin_102',0,2,2]
            js("S.m+=4;render()")
            enter()
        assert js('curEv.id')=='tn_nt_ruin_102_'+str(n)
        body=p.locator('#card').inner_text()
        assert '古修遺跡' in body and '反圖' in body and not any(x in body for x in ['⟦','¦','undefined','NaN']),body
        assert [['石坊外','自描的圖','刻的箭頭'],['石坊外','小指','第一步往哪兒走']][branch][n-1] in body,body
        if n>1:assert p.locator('.storyPrev').count() and '個月前' in body,body
        p.set_viewport_size({'width':844,'height':390} if n==2 else {'width':390,'height':844})
        assert js('document.documentElement.scrollWidth<=innerWidth+1')
        p.locator('[data-m=ch]').nth(branch).tap()
        p.wait_for_function('access("!curEv&&!slotWaiting")')
        assert js('[S.evT.ruin.turn,S.tn.nt_ruin_102.s]')==[int(n==3),n]
    assert js('S.tn.nt_ruin_102.f')==['ac','bd'][branch]
    snap=js('[S.xw,S.xj,S.stones,S.evT.ruin.turn,S.tn.nt_ruin_102.f]')
    p.reload()
    p.wait_for_function('access("!!S&&!slotWaiting")')
    assert js('[S.xw,S.xj,S.stones,S.evT.ruin.turn,S.tn.nt_ruin_102.f]')==snap
    assert js('!curEv&&!S.evT.ruin.thread&&!!S.tn.nt_ruin_102.x&&!S.tn.nt_ruin_103.x')
    print('PASS 反圖',branch, snap, flush=True)
    if not branch:
        print(js("""(()=>{
          const check=(v,k)=>{if(!v)throw Error(k)},a=id=>AREAS.concat(TOURS).find(x=>x.id===id);
          const play=(id,n,j)=>{
            const e=svSeg(id,n);curArea=a(e.a);curEv=e;evTripMark(curArea,e);evMark(e);
            choose(j,true);closeModal();
          };
          for(const t of [0,1,2,3,4,5])check(tripTurn({step:7,turn:t})===(t<4?0:t),'舊版半輪 '+t);
          // 舊版待選的第三段直接結算，不能繼承「已開三篇」的舊輪次。
          S.evT.ruin={step:7,turn:3,n:10,i:{},c:{}};
          S.tn.nt_ruin_103={s:2,x:0,m:0,h:[],f:'ac'};
          S.stLast=['nt_ruin_103','ruin',0];
          check(tripThread(a('ruin')).id==='nt_ruin_103','舊檔最近故事');
          curArea=a('ruin');curEv=svSeg('nt_ruin_103',3);choose(0,true);closeModal();
          check(S.evT.ruin.turn===1&&S.evT.ruin.byEnd,'舊存檔末段');
          play('v2_seed',1,2);
          check(!S.evT.valley.thread&&!S.evT.valley.turn&&!S.tn.v2_seed.s&&S.stNo.v2_seed.c===1,'婉拒');
          S.realm=3;S.stage=1;play('en_hu',1,0);S.m+=6;
          check(pickEvent(a('east')).id==='tn_en_hu_2','茶館');
          play('en_hu',2,2);
          check(!S.evT.east.thread&&!S.evT.east.turn&&S.tn.en_hu.x,'提前離開');
          const cross=EVENTS.find(e=>e.cross&&e.tnSeg===1&&tripPool(a(e.a))&&svSeg(e.tnId,2)?.tnR>e.tnR);
          check(!!cross,'跨境案例');
          S.realm=cross.tnR;S.stage=3;S.m+=24;
          const dest=a(cross.a),key=cross.tnId;
          S.tn[key]={s:1,x:0,m:S.m,h:[],f:'a'};
          S.evT[cross.a]={n:1,turn:0,byEnd:1,i:{},c:{},step:tripStep(),thread:key};
          check(!tripThread(dest)&&tripOpen(dest).start.flat().length,'等境界卡新開篇');
          S.realm=svSeg(key,2).tnR;S.m+=60;
          check(tripThread(dest)?.ready&&pickEvent(dest)===svSeg(key,2),'升境後漏接');
          return 'PASS 舊輪次、婉拒、提前離開、跨境等待與接回 '+key;
        })()"""),flush=True)
    assert not errors,errors
    p.close()

with sync_playwright() as pw:
    b=pw.chromium.launch()
    try:
        for branch in range(2):exercise(b,branch)
    finally:b.close()
