"""故事線 32 則：照玩家點選的流程（renderEvent → choose）窮舉每條分支。
每一步各用兩種隨機：0.01（判定成功、打贏，也會觸發 choose() 的通用補益抽籤）與 0.99（判定失敗、打輸）。
打鬥選項照 endBattle 的做法：forcedFight 設好後 choose(j,true)。
檢查：每條修為 ≤ 12.5 個月、實物或靈石謝禮至多一份、名聲至多 +1、不解鎖丹方／符譜／陣譜／功法、暫停零獎、
存讀檔後不重發、走完不再出現。
用法：python3 tests/tools/story_choose_walk.py <index.html> [id,id] [--demo]
"""
import json, sys
from playwright.sync_api import sync_playwright

src = sys.argv[1]
only = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] and not sys.argv[2].startswith('--') else None
demo = '--demo' in sys.argv
html = open(src, encoding='utf-8').read().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){', 'window.__ev=s=>eval(s);function startBattle(j,fe){', 1)
URL = 'https://ron851009.github.io/jiuxiao-game/'

JS = r"""(A)=>{const [ONLY,DEMO]=A;closeModal();const R0=Math.random;const out={};
const area=a=>AREAS.find(x=>x.id===a)||TOURS.find(x=>x.id===a);
const unl=()=>JSON.stringify([(S.alch?.fang||[]).length,(S.tal?.known||[]).length,(S.tal?.runes||[]).length,(S.gfs||[]).length,S.alch?.xp||0,S.tal?.xp||0,S.qi?.xp||0,S.zhen?.xp||0]);
const bagN=()=>Object.entries(S.bag).filter(([k,v])=>k!=='heal'&&v>0).reduce((s,[,v])=>s+v,0);
const bag0={};const kinds=()=>Object.keys(S.bag).filter(k=>k!=='heal'&&(S.bag[k]||0)>(bag0[k]||0)).length;const bagK=()=>Object.keys(S.bag).filter(k=>k!=='heal'&&S.bag[k]>0).sort().join(',');
const BAD=/undefined|NaN|⟦|⟧|\bnull\b/;
const D8=['v2_seed','v2_bell','v2_lion','v2_imp','v2_angler','v2_ferry','v2_school','v2_mason'];const ids=Object.keys(SV2).filter(id=>(DEMO?D8.includes(id):!D8.includes(id))&&(!ONLY||ONLY.includes(id)));
for(const id of ids){const res={paths:0,maxM:0,maxObj:0,both:0,fame:0,unlock:0,pauseGain:0,stuck:0,bad:[],ends:{},sl:null};
  const realm=Math.max(SV2[id].r,1);
  const init=()=>{S.tn={};S.storyCompleted={};S.realm=realm;S.stage=3;S.xw=0;S.stones=10000;S.bag={heal:1};S.inj=0;S.hurt=0;S.xj=50;S.karma=0;S.fame=0;S.dead=false;S.storyFollow=null;S.day=0;S.m=12*200};
  init();const base={xw:S.xw,st:S.stones,bag:bagN(),fame:0,unl:unl()};const R=rate();
  const step=(snap,depth,trail)=>{
    S=JSON.parse(snap);const st=svSt(id);
    if(st.x){res.paths++;const m=(S.xw-base.xw)/R,it=Math.max(0,bagN()-base.bag);
      // 只剔除已驗證的結案補給，原獎勵的實物與靈石互斥仍照舊檢查。
      const supply=st.supply;
      if(supply&&(!st.x||st.s!==TNP[id].segs||S.bag[supply]!==1||it!==1||itGr(supply)>Math.min(4,realm)||!tripSupply[SV2[id].a]?.[realm].split(' ').includes(supply)))res.bad.push('結案補給不符:'+id);
      const obj=kinds()-(supply?1:0)+(S.stones>base.st?1:0);
      res.maxM=Math.max(res.maxM,Math.round(m*10)/10);res.maxObj=Math.max(res.maxObj,obj);if(obj>1)res.both++;
      if((S.fame||0)>1)res.fame++;if(unl()!==base.unl)res.unlock++;
      if(m>12.5||obj>1||unl()!==base.unl)res.bad.push(`超出:${m.toFixed(1)}月/${obj}/${bagK()}:`+trail.join('>'));
      const k=st.f.split('').sort().join('');res.ends[k]=(res.ends[k]||0)+1;return}
    if(depth>12){res.stuck++;return}
    const ev=svSeg(id,st.s+1);if(!ev||!ev.c()){res.stuck++;return}
    curArea=area(SV2[id].a);curEv=ev;renderEvent();const vis=ev.ch.map((c,j)=>[c,j]).filter(([c])=>!c.c||c.c());closeModal();
    if(!vis.length){res.stuck++;return}
    for(const [c,j] of vis)for(const rv of [.01,.99]){
      S=JSON.parse(snap);curArea=area(SV2[id].a);curEv=ev;renderEvent();const fe=!!curFe[j];
      const lb=typeof c.t==='function'?c.t():c.t;if(BAD.test(lb))res.bad.push(ev.id+':lb');
      const b0={xw:S.xw,st:S.stones,bag:bagN(),xj:S.xj,k:S.karma,f:S.fame,s:svSt(id).s};
      Math.random=()=>rv;let txt='';const sr=showResult;showResult=r=>{txt=r};
      try{if(fe){forcedFight=rv<.5;choose(j,true);forcedFight=null}else choose(j)}catch(e){res.bad.push(ev.id+':例外:'+e)}finally{showResult=sr;Math.random=R0;forcedFight=null}
      closeModal();if(BAD.test(txt))res.bad.push(ev.id+':r:'+txt.slice(0,30));
      if(/機緣：|此行見聞|經驗\+/.test(txt))res.bad.push(ev.id+':通用補益:'+txt.split('\n').pop());
      const s1=svSt(id);
      if(s1.s===b0.s&&!s1.x){if(c.pause){if(S.xw!==b0.xw||S.stones!==b0.st||bagN()!==b0.bag||S.xj!==b0.xj||S.karma!==b0.k||S.fame!==b0.f)res.pauseGain++;continue}
        res.stuck++;continue}
      step(JSON.stringify(S),depth+1,[...trail,s1.s+':'+lb.slice(0,6)+(rv<.5?'+':'-')]);
      if(rv===.01&&!fe&&!/^S /.test('')){/* 判定與打鬥才需要兩種隨機；一般選項兩次結果相同，略過第二次 */}
    }};
  init();step(JSON.stringify(S),0,[]);
  /* 存讀檔：走到第 2 段後存檔、讀回，不重發；走完存讀，不再出現、背包不變 */
  init();curArea=area(SV2[id].a);const go=()=>{const st=svSt(id);const ev=svSeg(id,st.s+1);curEv=ev;renderEvent();const v=ev.ch.map((c,j)=>[c,j]).filter(([c])=>(!c.c||c.c())&&!c.pause);closeModal();const j=v[0][1];
    Math.random=()=>.01;const sr=showResult;showResult=()=>{};try{if(curFe[j]){forcedFight=true;choose(j,true)}else choose(j)}finally{showResult=sr;Math.random=R0;forcedFight=null}closeModal()};
  go();go();save();const mid=JSON.stringify([svSt(id).s,bagN(),S.stones,S.xw]);loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();
  const mid2=JSON.stringify([svSt(id).s,bagN(),S.stones,S.xw]);const midNext=svSeg(id,svSt(id).s+1)?.c()||false;
  curArea=area(SV2[id].a);for(let i=0;!svSt(id).x&&i<10;i++)go();if(!svSt(id).x)throw Error(id+' 未完結');save();const end=JSON.stringify([bagN(),S.stones,S.xw,S.fame]);loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();
  const end2=JSON.stringify([bagN(),S.stones,S.xw,S.fame]);let again=0;S.m+=1;for(let i=0;i<400;i++){S.day+=1;const e=svPick(area(SV2[id].a));if(e&&e.tnId===id)again++}
  res.sl={midSame:mid===mid2,midNext,endSame:end===end2,again};
  res.bad=[...new Set(res.bad)].slice(0,6);out[id]=res}
return JSON.stringify(out)}"""

with sync_playwright() as p:
    for vp in [{'width': 390, 'height': 844}]:
        b = p.chromium.launch(); pg = b.new_page(viewport=vp, service_workers='block'); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
        pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn', '測')
        pg.locator('[data-m=begin]').click(); pg.wait_for_timeout(500);
        pg.wait_for_timeout(500)
        pg.evaluate("s=>window.__ev('window.__walk='+s)", JS)
        r = json.loads(pg.evaluate("a=>window.__walk(a)", [only, demo]))
        ok = True
        for k, v in r.items():
            sl = v['sl']; good = v['maxM'] <= 12.5 and v['maxObj'] <= 1 and not v['both'] and not v['fame'] and not v['unlock'] and not v['pauseGain'] and not v['stuck'] and not v['bad'] and sl['midSame'] and sl['midNext'] and sl['endSame'] and not sl['again']
            ok &= good
            print(('PASS' if good else 'FAIL'), k, '路徑', v['paths'], '最高修為', v['maxM'], '實物', v['maxObj'], '結局', len(v['ends']), '暫停有獎', v['pauseGain'], '卡住', v['stuck'], '解鎖', v['unlock'], '存讀', sl, v['bad'])
        print('全部', 'PASS' if ok else 'FAIL', len(r), '則', 'errs', errs[:3])
        b.close()
