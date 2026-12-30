/* 七地各記一條當前故事，獨立記錄已完成的故事數。墜星湖沿用秘境抽法。
   單次與一般奇遇：做完選擇就記進 S.evDone，本世不再出。日常（採集、戰鬥、材料、小景）：照各地點的趟數冷卻。墜星湖另計，看過的只是排到後面。
   evCls：o 單次、k 有條件可再遇、r 日常、s 小景、q 湖中奇遇、'' 不歸這裡管（故事、優先、支線、宗門等） */
const ST_MAX=3,ST_OPEN=.24,ST_LONG=24,EV_ID_CD=20,EV_TP_CD=5,EV_DAY=.15,WN_CD=3;
const EVX=new Set(['valley','mist','ruin','beast','lake','east','north','home']);
const EV_SMALL=['渡口的船夫哼','下起了春雨','渡口賣餛飩','江上有人放河燈','茶館裡兩個老人在下象棋','江風很大','渡口的石階被人','一隻花貓','你在渡口的舊書攤','夕陽把整條江','北風捲著黃沙','路邊的茶攤只賣','邊關的城牆上，有人用刀','荒原上一棵孤零零','月亮很大','一陣沙暴過去','烽火台上的老兵在吹','一群野馬從遠處','夜裡的營火','北地的星空','村口的大黃狗','鄰家阿婆在院子','村裡新來的貨郎','你在河邊洗了把臉','王家的祠堂','傍晚，家家戶戶','你在舊屋裡翻出','路過私塾','你在墳山上遇見','雪後的青石村'];
const EV_GATHER=['谷中晨霧未散','谷底有一眼溫熱','濃霧突至','一位行腳藥商','一片向陽的山坡','溪邊的石縫裡','老樹上掛著一個靈蜂巢','一處塌陷的山洞','谷中有一片霧氣終年','山壁上露出一道黑沉沉','崖壁上的一窩霧鴉蛋','霧裡傳來叮叮','一棵黑木上長著','一間坍塌的石室裡','一口古井，井底','一處廢棄陣眼裡','火山口邊緣，赤銅','萬妖嶺山腳下，妖獸蛻','萬妖嶺外圍的赤銅','山坳裡藏著一座妖市'];
const EV_FIGHT=['一株百年紫參長在崖縫','三名劫修攔住去路','一具石傀儡守在','一具巡邏的木傀儡'];
const EV_KEEP=/^(lw_|pet_|xs_|mtame|mxuanhe|x56[4-7]$)/;
/* 帶條件但看過一次就該收掉的：男女、種族、因果 */
const EV_ONCE=/^(y9(6[89]|7[0-9])$|hv)/,EV_ONCE_C=/lastBless|lastBad\b/;
const evTx=e=>{let t='';try{t=String(e.t||'')}catch(x){}return t};
function evCls(e){
  if(e._cl!=null)return e._cl;
  let c='';const t=evTx(e),pre=L=>L.some(p=>t.startsWith(p));
  if(e.a==='qiyu')c='o';else if(e.a==='qiyu_lake')c='q';
  else if((EVX.has(e.a)||e.a==='any'||e.a==='tour')&&!e.tnId&&!e.pri&&!e.qo&&!e.fu&&(e.w>0||e._fd)){
    if(e.mat)c='r';
    else if(e.evSmall||pre(EV_SMALL))c='s';
    else if(e.beast&&!e.tv||pre(EV_FIGHT)){c='r';e._tp='fight'}
    else if(pre(EV_GATHER)){c='r';e._tp='gather'}
    else if(EV_KEEP.test(e.id))c='k';
    else if(!e.tv&&e.c&&!e._nc&&!EV_ONCE.test(e.id)&&e.id!=='jx_1o3ah58'&&!EV_ONCE_C.test(String(e.c)))c='k';
    else c='o';
    if(e.mat)e._tp=e.tp==='mat_guard'?'fight':e.tp==='mat_gather'?'gather':e.tp;
  }
  return e._cl=c;
}
const evDone=e=>!!S.evDone&&(!!S.evDone[e.id]||!!EV_TWIN[e.id]?.some(x=>S.evDone[x]));
/* 奇遇的選擇以前誤用清心丹的欄位 qx：改存 qyx。讀檔當下就搬，否則衝關成功率會變成 NaN。
   當時遇過三則、沒記到選擇的，讓它們可以再遇一次 */
function qyFix(s){
  if(!s||typeof s!=='object')return;const old=s.qx&&typeof s.qx==='object'?s.qx:null;if(old)s.qx=0;
  if(s.qyx&&typeof s.qyx==='object')return;s.qyx=old||{};
  for(const k of ['monkey','wine','shop'])if(!s.qyx[k]&&s.evDone)delete s.evDone['qx_'+k];
}
/* 讀檔時只動真的存錯的那種，其他存檔原封不動 */
{const s0=start;start=function(d){if(d?.S?.qx&&typeof d.S.qx==='object')qyFix(d.S);return s0.apply(this,arguments)}}
/* 舊存檔：以前看過的單次事件都算經歷過；新的一世從空白開始 */
function evInit(){
  qyFix(S);
  if(S.evDone&&typeof S.evDone==='object'&&!Array.isArray(S.evDone))return;
  S.evDone={};const m=S.evSeen;if(!m||typeof m!=='object')return;
  for(const e of EVENTS)if(m[e.id]&&e.id!==curEv?.id&&e.id!==S.pendingTour?.event&&S.evK?.[e.id]==null&&'oq'.includes(evCls(e)||'-'))S.evDone[e.id]=1
}
/* 選完才算經歷過；「改日再來」不算 */
function evSettle(ev,label,won){
  if(!ev||S.dead)return;const c=evCls(ev);tripCount(curArea,ev,label);
  if(ev.id?.startsWith('pet_')&&label==='治好牠，放牠走')petRemember(ev.id.slice(4));
  if(ev.tnId==='xm_xuelian'&&ev.tnSeg===4&&S.tn?.xm_xuelian?.x)petRemember('icejiao');
  if(ev.source&&ev.tnSeg===1&&S.tn?.[ev.tnId]?.s)(S.evDone??={})[ev.source]=1;
  if(c==='o'||c==='q'){if(/改日再來/.test(label))(S.evK??={})[ev.id]=S.evN||0;else{evInit();S.evDone[ev.id]=1}}
  if(ev.fu)(S.evDone??={})[ev.id]=1;
  // 故事開頭就拒絕：隔 20 趟才再問，問過兩次都拒絕就不再出（主線照舊會再問）；打輸、沒把握成功的不算拒絕
  if(ev.tnId&&ev.tnSeg===1&&EVX.has(ev.a)&&!/勝算|把握/.test(label)){const st=S.tn?.[ev.tnId];if(!st||!st.s&&!st.x){const o=(S.stNo??={})[ev.tnId]??={c:0,n:0};o.c++;o.n=S.evN||0}else if(S.stNo)delete S.stNo[ev.tnId]}
  if(curArea?.id==='jiuyou'&&won!=null){const F=S.jyFail??={};if(won)delete F[ev.id];else F[ev.id]=(F[ev.id]||0)+1}
}
/* 一般探索或戰鬥：採集、材料、小景，以及魔將和有得打的單次事件；多段故事、主線、奇遇就算有戰鬥也算故事類 */
const PL_STORY=2,PL_ALL=3;
function evPlain(ev){
  const c=evCls(ev);if(c==='r'||c==='s'||ev.id==='ev_quiet'||ev.foe==='九幽魔將')return true;
  if(!'ok'.includes(c||'-')||String(ev.a).startsWith('qiyu'))return false;
  return ev.ch.some(x=>{try{return (!x.c||x.c())&&/勝算/.test(typeof x.t==='function'?x.t():x.t)}catch(e){return false}});
}
/* 連三趟後保留日常取材機會。墜星湖的秘境節奏仍為兩趟。 */
const evRest=area=>{const T=EVX.has(area.id)&&S.evT?.[area.id];return !!T&&((T.hv||0)>=(tripPool(area)?3:PL_STORY)||(T.nr||0)>=PL_ALL)};
/* 每一趟記一次：各地點的趟數、日常的冷卻、過客間隔 */
function evTripMark(area,ev){
  if(!EVX.has(area?.id))return;
  // 先接管舊存檔最後一次未完的同地敘事，才可用本趟的日常覆蓋 stLast。
  if(tripPool(area))tripCarry(area);
  if(ev.petTrail)S.petTrail=ev.id;
  // 秘境裡同一條故事當場接著演的下一段，算同一趟
  const now=S.m*30+(S.day||0),L=S.stLast;
  if(L&&L[1]!==area.id&&tripPool({id:L[1]}))tripCarry({id:L[1]});
  S.stLast=ev.tnId?[ev.tnId,area.id,now]:0;
  if(L&&(!tripPool(area)||S.storyFollow?.id===ev.tnId)&&ev.tnId===L[0]&&ev.tnSeg>1&&area.id===L[1]&&now===L[2])return;
  const T=(S.evT??={})[area.id]??={n:0,i:{},c:{},w:-99};T.i??={};T.c??={};
  if(tripPool(area)){
    T.turn=tripTurn(T);T.step=tripStep();T.byEnd=1;
    if(tripKind(ev)||tripOrdinary(ev))T.interlude=0;
    else if(ev.tnId||ev.fu)T.interlude=1;
  }
  T.n++;S.evN=(S.evN||0)+1;
  const story=!!(ev.tnId||ev.fu);S.stRun=story?(S.stRun||0)+1:0;T.sr=story?(T.sr||0)+1:0;
  // 節奏：hv 連著幾趟是故事類（故事、主線、奇遇、後續、回音），nr 連著幾趟沒有一般探索或戰鬥
  const plain=evPlain(ev);T.hv=!plain&&(story||ev.pri||ev.id==='echo'||ev.a==='qiyu'||ev.a==='qiyu_lake')?(T.hv||0)+1:0;T.nr=plain?0:(T.nr||0)+1;
  const c=evCls(ev);
  if(c==='r'||c==='s'){T.i[ev.id]=T.n;T.c[c==='s'?'s':ev._tp||'misc']=T.n;for(const k in T.i)if(T.n-T.i[k]>EV_ID_CD*2)delete T.i[k]}
  if(c==='k')(S.evK??={})[ev.id]=S.evN;
  if(ev.wn)T.w=T.n;
}
{const s0=showEvent;showEvent=function(area,ev){evTripMark(area,ev);return s0.apply(this,arguments)}}
{const e0=echoShow;echoShow=function(area){evTripMark(area,{id:'echo',a:'_echo',w:0});return e0.apply(this,arguments)}}
/* 七地續章穿插，秘境保留原先兩趟上限。 */
const stFull=area=>tripPool(area)?!!S.evT?.[area.id]?.interlude:(S.evT?.[area.id]?.sr||0)>=2||(S.stRun||0)>=2&&!stReady(area).some(x=>(x.st.v||0)>=1);

/* ---- 故事 ---- */
let ST_IX=null;
function stIx(){if(ST_IX)return ST_IX;ST_IX={};for(const e of EVENTS)if(e.tnId&&EVX.has(e.a)){const A=ST_IX[e.a]??={};(A[e.tnId]??=[])[e.tnSeg]=e}return ST_IX}
const stCan=e=>okEv(e)&&e.ch.some(c=>!c.c||c.c());
/* 進行中的一條：ready 可以接、hold 占名額、due 到期日（用來排先後） */
function stInfo(id,segs){
  const st=S.tn?.[id];if(!st||!(st.s>0)||st.x||S.storyCompleted?.[id]!=null&&segs[1]?.a!=='lake')return null;const e=segs[st.s+1];if(!e)return null;
  if(e.sv2){const due=(st.d??-1e9)+svGap(e.a);return {id,e,st,due,ready:svClock()>=due&&stCan(e),hold:true}}
  const due=((st.m??-999)+e.tnGap)*30,wait=S.m-(st.m??-999)<e.tnGap,able=S.realm>=(e.tnR||0)&&(!e.tnRace||S.race===e.tnRace);
  const ready=stCan(e);return {id,e,st,due,ready,hold:ready||wait&&able&&e.tnGap<ST_LONG};
}
function stList(area){return Object.entries(stIx()[area.id]||{}).map(([id,g])=>stInfo(id,g)).filter(Boolean)}
/* 奇遇的後續也排進來，跟故事續章同一套 */
function stReady(area){
  const L=stList(area).filter(x=>x.ready);
  for(const e of EVENTS)if(e.fu&&e.fu.includes(area.id)&&!evDone(e)&&okEv(e))L.push({id:e.id,e,st:(S.stFu??={})[e.id]??={},due:0,ready:true});
  return L.sort((a,b)=>a.due-b.due);
}
/* 這一趟一定會接上的續章：排在一般奇遇前面，不被奇遇吃掉 */
// 舊檔可能只記下保底回訪，當時還沒有各地的 thread。
function tripReturn(area){
  if(evRest(area))return null;
  return stReady(area).find(x=>x.e.tnId&&x.st.v>=1)?.e;
}
function svDue(area){if(tripPool(area))return !!(tripThread(area)||tripReturn(area));return !stFull(area)&&!evRest(area)&&EVX.has(area.id)&&stReady(area).some(x=>(x.st.v||0)>=1)}
function stOpen(area,only){
  const L=[];for(const [id,g] of Object.entries(stIx()[area.id]||{})){const e=g[1],st=S.tn?.[id];if(!e||st&&(st.x||st.s>0))continue;
    const no=S.stNo?.[id];if(no&&(no.c>=2&&!e.pri||(S.evN||0)+1-no.n<EV_ID_CD))continue;
    if(e.sv2){const d=SV2[id];if(S.realm<d.r||S.realm===d.r&&(S.stage||0)<d.st)continue;L.push([e,d.fade!=null&&S.realm>=d.fade?.2:1])}
    else if(stCan(e))L.push([e,e.hs&&S.realm>=5||e.rk===S.realm?4:e.pri?2:1])}
  // 這個大境界的新故事先開：有的話八成從新的裡面挑；名額滿了（only）就只挑新的
  const N=L.filter(x=>x[0].rk===S.realm);if(only||N.length&&Math.random()<.8)L.splice(0,L.length,...N);
  const sum=L.reduce((s,x)=>s+x[1],0);if(!L.length||Math.random()>=ST_OPEN*Math.min(1,sum))return null;
  let t=Math.random()*sum;for(const [e,w] of L)if((t-=w)<0)return e;return L[0][0];
}
function svPick(area){
  const R=stReady(area);
  const miss=()=>R.forEach(x=>x.st.v=(x.st.v||0)+1);
  if(stFull(area)){miss();return null}
  if(R.length){
    // 錯過最多趟的先演；其他同時在等的也記一次，下一趟就輪到
    const must=R.reduce((a,x)=>(x.st.v||0)>(a?.st.v||0)?x:a,null);
    if(must||Math.random()<.5){const x=must||R[0];miss();x.st.v=0;return x.e}
    miss();return null;
  }
  const hold=stList(area).filter(x=>x.hold).length;return hold<ST_MAX?stOpen(area):hold===ST_MAX?stOpen(area,1):null;
}

/* 七地各記自己的輪次。三條普通故事完結後換三則單次，主線、過客、回音及日常另計。 */
const tripPool=a=>!!a&&a.id!=='lake'&&EVX.has(a.id)&&!a.gd;
// 單次改成故事後，舊檔有明確紀錄才補建進度。當年的抉擇不明，保留後文的中性入口。
function tripCarry(area){
  const L=S.stLast;
  if(!L||L[1]!==area.id)return;
  const g=stIx()[area.id]?.[L[0]],st=S.tn?.[L[0]];
  if(!g||!st?.s||st.x||!g[st.s+1]||S.storyCompleted?.[L[0]]!=null)return;
  const T=(S.evT??={})[area.id]??={n:0,i:{},c:{},w:-99};
  if(!T.thread)T.thread=L[0];
}
function tripMigrate(area){
  tripCarry(area);
  for(const [id,g] of Object.entries(stIx()[area.id]||{})){
    const e=g[1],src=e?.source,st=S.tn?.[id];
    if(!src||st?.s||st?.x||S.storyCompleted?.[id]!=null||src===curEv?.id||src===S.pendingTour?.event)continue;
    if(!evDone({id:src})&&!S.flags?.['h1_'+src])continue;
    (S.evDone??={})[src]=1;
    (S.tn??={})[id]={s:1,x:0,v:0,f:'z',m:S.m-(g[2]?.tnGap||0),h:['曾在這裡遇上一樁舊事。'],old:1};
  }
}
const tripStep=()=>S.realm*4+(S.stage||0);
// 小境界只換候選，保留同地半輪。換大境界才開新輪，續章另看本世進度。
function tripTurn(t){
  if(Math.floor(t?.step/4)!==S.realm||!Number.isInteger(t.turn)||t.turn<0||t.turn>=6)return 0;
  // 舊輪次只記開篇，無法據此推算完結。已經開始的單次半輪保留，故事進度由 tn 接回。
  return !t.byEnd&&t.turn<=3?0:t.turn;
}
function tripKind(e){
  if(e.family)return '';
  if(e.tnId)return e.tnSeg===1&&!e.pri&&!e.cross?'start':'';
  return evCls(e)==='o'&&e.a!=='qiyu'?'single':'';
}
function tripOrdinary(e){
  if(!e?.tnId)return false;
  const first=stIx()[e.a]?.[e.tnId]?.[1];
  return !!first&&tripKind(first)==='start';
}
function tripCount(area,e,label){
  if(!tripPool(area))return;
  const T=S.evT?.[area.id];if(!T)return;
  // 舊版待選與戰鬥會直接恢復卡面，不會再經過 evTripMark。
  if(!T.byEnd){T.turn=tripTurn(T);T.step=tripStep();T.byEnd=1}
  if(e.tnId){
    const st=S.tn?.[e.tnId];
    if(!st||st.s!==e.tnSeg){
      if(T.thread===e.tnId)delete T.thread;
      return;
    }
    if(!st.x){
      // 穿插的續章已記入 tn，不讓它或玩伴首遇取代原本在等的故事。
      const current=T.thread!==e.tnId&&tripThread(area);
      if(current&&(e.family&&tripOrdinary(current.e)||e.tnSeg>1&&tripOrdinary(e)&&!current.ready))return;
      T.thread=e.tnId;
      return;
    }
    if(T.thread===e.tnId)delete T.thread;
    if(!tripOrdinary(e)||S.storyCompleted?.[e.tnId]!=null||T.turn>=3)return;
    // 婉拒、提前放棄或中止並未讀完末段，已結束的分支照舊不重播。
    if(st.s!==TNP[e.tnId].segs)return;
  }else if(T.turn<3||tripKind(e)!=='single'||evDone(e)||/改日再來/.test(label))return;
  T.turn=(T.turn+1)%6;
}
// 每地僅鎖定最近確實推進的線。月份短缺期間照常採材；欠境界、長年約定、人物或其他條件則留在 tn 等候。
function tripThread(area){
  const t=S.evT?.[area.id];
  const id=t?.thread||(!t?.byEnd&&S.stLast?.[1]===area.id&&S.stLast[0]);
  if(!id)return null;
  const group=stIx()[area.id]?.[id],x=group&&stInfo(id,group);
  if(!x)return null;
  if(x.ready)return x;
  if(S.realm<(x.e.tnR||0)||x.e.tnRace&&S.race!==x.e.tnRace)return null;
  if(x.e.sv2)return x.due>svClock()&&stCan(x.e)?x:null;
  return x.hold&&x.e.tnGap<=6&&x.due>svClock()&&eventCastAlive(x.e)?x:null;
}
// 僅合併相鄰的完整重句，保留日期、選擇結果與存檔原文。
// 只處理逐條核過的分支。完整的前情仍在存檔裡，正文或前情改變時保留兩者。
const recapOverlap={
  nt_mist_609:[3,'水桶裡躺著一隻舊撥浪鼓。','倒提上來的水桶裡躺著一'],
  nt_mist_601:[3,'圖被另一把鎬釘住。','伸出去的礦圖被另一把鎬'],
  nt_mist_516:[2,'整座山沉進夢裡。','你隨老樹吐納，整座山沉'],
  nt_mist_408:[3,'樹根抱著一把斷刀。','樹根抱著一把斷刀，正是'],
  nt_mist_308:[3,'兩張嘴同時喊娘。','兩張嘴同時喊娘，連聲音'],
  nt_beast_606:[3,'一粒沙落成城門。','你送去的一粒沙落成城門'],
  nt_beast_516:[3,'每粒砂都能接住一根草。','你剝下的一小把石屑托住'],
  nt_beast_509:[3,'沒了名字就收不到香火。','山靈說，沒了名字就收不'],
  nt_beast_414:[2,'第七聲始終沒來。','你等了又等，第七聲始終'],
  nt_beast_408:[2,'內側刻著歸期。','門閂內側刻著歸期，早就'],
  nt_mist_314:[2,'連皮厚的熊也只傷一寸。','連皮厚的熊也只傷了一寸'],
  nt_beast_614:[3,'叫聲引來巡夜的蛇。','分巢時的哭聲引來巡夜的'],
  nt_beast_515:[3,'群犬嗅出十幾條路。','幾滴山外的雨讓群犬嗅出'],
  nt_beast_603:[3,'尚有一半能作種。','剝開穀殼一看，還有一半'],
  en_lu:[3,'他推開你：「你攔得住我今天，攔不住我明天。」他一個人上了山。','你聽說獨眼魯一個人上了'],
  nt_north_s92:[3,'上面刻滿替補者的姓。','碑陰刻滿替補者的姓，石'],
  nt_mist_411:[3,'一條酒線通往廢窯。','一線酒痕通往廢窯。老人'],
  nt_north_s57:[2,'老人補上了最後兩字，兩邊都要求看原墨。','老人補上的兩個字，兩邊'],
};
function storyDisplay(prev,body,ev){
  if(!prev||!body)return [prev,body];
  const history=prev.replace(/^(?:上回|\d+ (?:年|個月)前)，/,'').trim();
  const start=body.trimStart(),pair=recapOverlap[ev?.tnId];
  if(pair&&ev.tnSeg===pair[0]&&history===pair[1]&&start.startsWith(pair[2])){
    return [ev.tnId==='en_lu'?prev.slice(0,prev.lastIndexOf('他一個人上了山。')):'',body];
  }
  // 優先處理多句組成的一整段。舊紀錄截在半句時，保留正文的完整版本。
  const para=start.split('\n',1)[0].trimEnd();
  if(history.endsWith('…')&&history.length>=61&&para.startsWith(history.slice(0,-1))){
    return [prev.slice(0,-history.length)+para,start.slice(para.length).trimStart()];
  }
  let repeat=0;
  for(const m of para.matchAll(/[。！？][」』”]*|$/gu)){
    const end=m.index+m[0].length,part=para.slice(0,end);
    if(end>history.length)break;
    if(history===part||history.startsWith(part+'\n')||
       (m[0]&&history.startsWith(part))||
       (history.endsWith(part)&&/[。！？\n」』]$/.test(history.slice(0,-end))))repeat=end;
  }
  if(!repeat)return [prev,body];
  const rest=start.slice(repeat).trimStart();
  if(rest)return [prev,rest];
  return history===para?['',prev]:[prev,''];
}
function tripRecap(area,e){
  if(!tripPool(area))return '';
  if(!e.tnId){
    const x=tripThread(area);
    if(!x||x.ready||evCls(e)!=='r')return '';
    const days=x.due-svClock();
    return '《'+TNP[x.id].n+'》還要等'+days+'天。這趟先在'+area.n+'附近走走。';
  }
  if(e.tnSeg<2)return '';
  const st=S.tn?.[e.tnId],line=st?.h?.at(-1);
  if(!line||st.s!==e.tnSeg-1||st.old&&st.s===1)return '';
  const text=String(line).split(/(?:修為|靈石|心境|名聲|衝關)[+＋−-]\d/)[0].trim();
  if(!text)return '';
  const gap=S.m-st.m;
  const when=gap>=12?Math.floor(gap/12)+' 年前':gap>0?gap+' 個月前':'上回';
  return when+'，'+text+(text.length>=60&&!/[。！？」]$/.test(text)?'…':'');
}
// 一般冒險不允許重算已領取的一段。存檔中的未決選項與未結束戰鬥仍照常恢復。
function tripSettled(area,e){
  if(e.petTrail)return S.petTrail!==e.id;
  if(!tripPool(area))return false;
  if(e.tnId){const st=S.tn?.[e.tnId];return !!(st?.x||st?.s>=e.tnSeg||S.storyCompleted?.[e.tnId]!=null)}
  return (e.fu||evCls(e)==='o')&&evDone(e);
}
// 只讓當前小境界的開篇進主池。同境界較早解鎖的舊稿仍可接在備援，原本沒有期別的舊稿照原門檻。
function tripTier(e){
  // 有明確定階的普通開篇與單次，只能在同一大境界內作備援。主線與跨境故事仍按原條件開放。
  if(e.rk&&e.rk!==S.realm&&tripKind(e))return -1;
  if(e.pool){const [r,st]=e.pool;return r!==S.realm?-1:st===-1?1:st===S.stage?0:-1}
  const d=SV2[e.tnId],at=e.openAt||e.op||(d?[d.r,d.st]:null);
  if(at&&!rtAt(...at))return -1;
  if(at&&at[0]===S.realm&&at[1]===(S.stage||0))return 0;
  return 1;
}
function tripOpen(area){
  const start=[[],[]],special=[];
  for(const [id,g] of Object.entries(stIx()[area.id]||{})){
    const e=g[1],no=S.stNo?.[id];
    if(!e||tripSettled(area,e)||no&&(no.c>=2&&!e.pri||(S.evN||0)+1-no.n<EV_ID_CD))continue;
    const t=tripTier(e);if(t<0||!stCan(e))continue;
    if(!tripKind(e))special.push(e);else start[t].push(e);
  }
  return {start,special};
}
function tripOnce(area,fresh){
  const single=[[],[]];
  for(const e of fresh){
    if(e.family)continue;
    const t=tripTier(e);
    if(t>=0&&e.ch.some(c=>!c.c||c.c()))single[t].push(e);
  }
  return single;
}
function tripDraw(area,fresh){
  const T=S.evT?.[area.id],turn=tripTurn(T);
  const R=stReady(area),{start,special}=tripOpen(area),single=tripOnce(area,fresh);
  const first=L=>L[0].length?L[0]:L[1];
  // 不能拿尚未輪到的單次填補開篇缺口。未滿一輪便保留進度，日常供給照常。
  let pool=turn<3?first(start):first(single);
  // Preserve previously reachable draws. Only use the last local stories after
  // both the main set and ordinary backup have run out.
  if(pool.some(e=>e.lastReserve)&&pool.some(e=>!e.lastReserve))pool=pool.filter(e=>!e.lastReserve);
  // 讀取舊檔若有數條已到期，先接最早的一條。每條一旦選定，由 tripThread 接到終點。
  const regular=R.find(x=>tripOrdinary(x.e));
  // 單次已耗盡也讓已開篇的舊線接完，保留半輪，不再開新故事。
  if(regular&&(turn<3||!pool.length))return regular.e;
  const other=R.find(x=>!tripOrdinary(x.e));
  if(other&&(!pool.length||!T?.interlude))return other.e;
  if(special.length&&(!pool.length||!T?.interlude&&Math.random()<.24))return special[rnd(0,special.length-1)];
  if(!pool.length)return null;
  if(!pool[0].tnId)return evDraw(pool,e=>e.d>=3?kDanger():1,1);
  // SV2 的開篇權重保留淡出設定；其 w=0 只是為了排除舊單次池。
  const weight=e=>SV2[e.tnId]?.fade<=S.realm ? .2 : 1;
  let x=Math.random()*pool.reduce((sum,e)=>sum+weight(e),0);
  return pool.find(e=>(x-=weight(e))<0)||pool[0];
}


/* ---- 其他事件 ---- */
EVENTS.push({id:'ev_quiet',a:'_quiet',w:0,t:'這一趟風平浪靜。沿路走走停停，沒遇上什麼大事，倒把一路的山色看了個仔細。',ch:[{t:'找塊石頭坐下，調息片刻',r:()=>'你閉目調息，等心靜了才動身。'+XJ(2)},{t:'慢慢走回去',r:()=>'你不急著趕路，走到天黑才回來。'+XJ(1)}]});
const evLakeBan=(area,e)=>area.id==='lake'&&(e.a==='any'||e.a==='*')&&e.foe!=='九幽魔將'&&LAKEBAN.test(evTx(e));
/* 日常：同一則隔 20 趟、同一套路隔 5 趟、小景不連出；都在冷卻時挑最久沒見的 */
function evDaily(area,L){
  if(!L.length)return null;const T=S.evT?.[area.id]||{n:0,i:{},c:{}},n=T.n+1;
  const tp=e=>evCls(e)==='s'?'s':e._tp||'misc',ago=e=>n-(T.i?.[e.id]??-999),tago=e=>n-(T.c?.[tp(e)]??-999);
  const a=L.filter(e=>ago(e)>=EV_ID_CD&&tago(e)>=(tp(e)==='s'?2:EV_TP_CD));
  if(a.length)return a;
  const b=L.filter(e=>ago(e)>=EV_ID_CD&&tago(e)>1);return b.length?b:null;
}
// 過場只取當地日常，不讓新的過客、外地逸聞或另一個開篇插隊。
function tripDaily(area){
  const L=EVENTS.filter(e=>e.a===area.id&&e.w>0&&!e.pri&&!e.tnId&&!e.fu&&evCls(e)==='r'&&okEv(e));
  const eligible=evDaily(area,L);
  if(eligible)return evDraw(eligible,e=>e.d>=3?kDanger():1,1);
  const ago=e=>S.evT?.[area.id]?.i?.[e.id]??-1;
  return L.length?L.reduce((old,e)=>ago(e)<ago(old)?e:old):EVENTS.find(e=>e.id==='ev_quiet');
}
function evTripPick(area){
  fadeInit();evInit();settleDog();S.recent??=[];
  if(area.id==='valley'&&qOn('child')&&okEv(CHILDEV))return CHILDEV;
  if(tripPool(area)){
    tripMigrate(area);
    const active=tripThread(area);
    // 長線等候時會讓出 thread。回村按到期日接回，仍逐條檢查境界、人物與分支。
    if(area.id==='home'){
      const due=stList(area).filter(x=>x.ready&&x.e.tnGap>=ST_LONG&&tripOrdinary(x.e))
        .sort((a,b)=>a.due-b.due);
      if(due.length)return due[0].e;
    }
    if(active?.ready)return active.e;
    // 普通續章等候期間，先查本來就合格的返鄉首遇，再安排日常。
    if(area.id==='home'&&(!active||tripOrdinary(active.e))&&!evRest(area)){
      const mother=EVENTS.find(e=>e.id===(S.race==='yao'?'hv母親還住在村尾那':'jx_j00px2'));
      if(mother&&okEv(mother)&&!evDone(mother))return mother;
      if(!S.evT?.home?.interlude){
        const companion=tripOpen(area).special.find(e=>e.family);
        if(companion)return companion;
      }
    }
    if(active){
      if(evRest(area))return tripDaily(area);
      // 同地可能還有舊檔或先前跨境留下的普通線。按到期日接回，不能讓等待中的線擋住它。
      const due=stReady(area).find(x=>tripOrdinary(x.e));
      if(due)return due.e;
      if(tripOrdinary(active.e)&&!area.tour&&!lampReady(area)){
        const trail=petTrailDraw(area);if(trail)return trail;
      }
      return tripDaily(area);
    }
  }
  const boss=EVENTS.find(e=>e.foe==='九幽魔將'&&e.pri&&okEv(e));if(boss&&S.recent[0]!==boss.id&&Math.random()<.75)return boss;
  const at=e=>inArea(e,area)||e.a==='any',ban=e=>evLakeBan(area,e);
  if(evRest(area)){
    stReady(area).forEach(x=>x.st.v=(x.st.v||0)+1);
    const L=EVENTS.filter(e=>at(e)&&e.w>0&&!e.tnId&&!e.pri&&!e.fu&&'rs'.includes(evCls(e)||'-')&&okEv(e)&&!ban(e)),d=evDaily(area,L);
    if(d)return evDraw(d,e=>e.d>=3?kDanger():1,1);
    const i=S.evT[area.id].i||{},o=L.filter(e=>i[e.id]!==S.evT[area.id].n).sort((x,y)=>(i[x.id]??-1)-(i[y.id]??-1));if(o.length)return o[0];
  }
  const pri=EVENTS.filter(e=>e.pri&&!e.tnId&&(e.a==='*'||at(e))&&okEv(e)&&!ban(e)&&!(e.foe==='九幽魔將'&&S.recent[0]===e.id));
  if(pri.length&&Math.random()<.55)return pri[rnd(0,pri.length-1)];
  if(tripPool(area)){const back=tripReturn(area);if(back)return back}
  const echoId=echoFor(area,null);if(echoId)return {echoId};
  if(!tripPool(area)){const story=svPick(area);if(story)return story}
  const offers=area.tour?EVENTS.filter(e=>e.qo&&inArea(e,area)&&okEv(e)):[];
  if(offers.length&&Math.random()<((S.fame||0)>=3?.4:.25))return offers[rnd(0,offers.length-1)];
  const T=S.evT?.[area.id];
  if(WN[area.id]&&(!T||T.n+1-(T.w??-99)>WN_CD)&&Math.random()<.32){const e=wnEvent(area);if(e)return e}
  const all=EVENTS.filter(e=>at(e)&&e.w>0&&!e.tnId&&!e.pri&&!e.fu&&okEv(e)&&!ban(e));
  const daily=all.filter(e=>'rs'.includes(evCls(e)||'-')),lake=area.id==='lake';
  // 可再遇的（靈物、靈寵、尋仇等）照原本的比重抽，不因單次事件看完就變多
  const sw=L=>L.reduce((t,e)=>t+e.w,0),keep=all.filter(e=>evCls(e)==='k');
  if(keep.length&&Math.random()<sw(keep)/sw(all)){const k=keep.filter(e=>(S.evN||0)+1-(S.evK?.[e.id]??-999)>=EV_ID_CD);if(k.length)return evDraw(k,()=>1,1)}
  // 保留日常休整、原奇遇、優先故事及一般靈寵的原抽法。每趟只擲一次，不按物種疊率。
  if(!area.tour&&!evRest(area)&&!lampReady(area)){
    const trail=petTrailDraw(area);if(trail)return trail;
  }
  let fresh=all.filter(e=>evCls(e)==='o'&&!evDone(e)&&(S.evN||0)+1-(S.evK?.[e.id]??-999)>=EV_ID_CD),share=EV_DAY;
  if(tripPool(area)){
    const draw=tripDraw(area,fresh);
    if(draw)return draw;
    fresh=[];
  }
  if(lake&&!fresh.length){fresh=all.filter(e=>evCls(e)==='o');share=.5}
  const day=evDaily(area,daily);
  if(fresh.length&&!(day&&Math.random()<share)){
    const H=Math.random()<.5?fresh.filter(e=>e.hs&&S.realm>=5||e.rk===S.realm):[];
    return evDraw(H.length?H:fresh,e=>e.d>=3?kDanger():1,1);
  }
  if(day)return evDraw(day,e=>e.d>=3?kDanger():1,1);
  if(tripPool(area)&&daily.length){
    const ago=e=>T?.i?.[e.id]??-1;
    return daily.reduce((old,e)=>ago(e)<ago(old)?e:old);
  }
  return EVENTS.find(e=>e.id==='ev_quiet');
}
{const pe=pickEvent;pickEvent=function(area){return EVX.has(area.id)?evTripPick(area):pe(area)}}
/* 奇遇：看過的本世不再出，都看完就改抽一般事件；墜星湖看完才回頭 */
{const q0=qyPool;qyPool=function(area){const L=q0(area);evInit();const f=L.filter(e=>!evDone(e));return area.id==='lake'&&!f.length?L:f}}

/* ---- 九幽：同一關輸了再來，勝算每次加 5%，最多加到 35% ---- */
const JY_UP=5,JY_CAP=35;
const jyFails=()=>curArea?.id==='jiuyou'&&curEv?S.jyFail?.[curEv.id]||0:0;
function jyLift(o,run){const n=jyFails();if(!n||o.win>=JY_CAP)return o;
  const want=Math.min(JY_CAP,o.win+n*JY_UP);let lo=o.p,hi=.97,p=hi,w=run(hi);
  if(w>want)for(let i=0;i<9;i++){p=(lo+hi)/2;w=run(p);if(Math.abs(w-want)<.6)break;if(w<want)lo=p;else hi=p}
  // 只調難度還不夠（裝備、招式太弱）：再減對方的攻勢
  let atk=1;if(w<want-.6){p=.97;let a=.2,b=1;for(let i=0;i<9;i++){atk=(a+b)/2;w=run(p,atk);if(Math.abs(w-want)<.6)break;if(w<want)b=atk;else a=atk}}
  return {...o,p,win:Math.round(clamp(w,1,99)),up:n,...(atk<1?{atk}:{})};
}
/* 沒動界心就打退九幽之主：讓「界心」最後一段再開，可以回去重選 */
function jyReopen(){const st=S.tn?.jy_jiexin;if(S.flags?.jyHeart2==='n'&&S.flags.jyRepel&&st?.x){st.x=0;st.s=2;return true}return false}
{const p0=jyPick;jyPick=function(){jyReopen();return p0.apply(this,arguments)}}
