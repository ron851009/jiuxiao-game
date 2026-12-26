const EV_MAT_CAP=.22,EV_SEEN_MAX=1200;
/* 套路：材料模板、靈物這類換地點不換做法的事件共用一個套路；其他事件自成一套 */
function evTp(e){return e.tp||e.id}
/* 最近 5 次抽過的套路：剛出現過的有別的可抽就不連出，第 2～3 次前大幅降權，第 4～5 次前減半 */
function tpPen(e,soft){const i=(S.rtp||[]).indexOf(evTp(e));return i<0?1:i===0?(soft?.15:0):i<3?.15:.5}
/* 一生已看：沒看過的優先，看過越多次權重越低，但不會抽不到 */
function seenF(e){const n=(S.evSeen||{})[e.id]||0;return n?1/(1+.7*n):1}
/* 依權重抽一則：近期、同套路、已看、額外係數都算完，最後才把材料限在約兩成 */
function evDraw(pool,extra,noCap){
  if(!pool.length)return null;
  const W=soft=>pool.map(e=>e.w*rcPen(e.id)*tpPen(e,soft)*seenF(e)*extra(e));
  let w=W(0);if(!w.some(x=>x>0))w=W(1);
  if(!noCap){let M=0,N=0;pool.forEach((e,i)=>e.mat?M+=w[i]:N+=w[i]);if(M>0&&N>0&&M/(M+N)>EV_MAT_CAP){const f=EV_MAT_CAP*N/((1-EV_MAT_CAP)*M);pool.forEach((e,i)=>{if(e.mat)w[i]*=f})}}
  let t=Math.random()*w.reduce((s,x)=>s+x,0);
  for(let i=0;i<pool.length;i++)if((t-=w[i])<0)return pool[i];
  return pool[0];
}
/* 事件出現時記下：近期 30 則、近期 5 次套路、一生已看次數（只記一般池事件，最多 1200 筆） */
function evMark(ev){
  if(!ev.id)ev.id=stableEventId(ev);
  S.recent=[ev.id,...(S.recent||[]).filter(x=>x!==ev.id)].slice(0,30);S.lastMat=!!ev.mat;
  if((ev.w>0||ev.sv2)&&!ev.pri){
    S.rtp=[evTp(ev),...(S.rtp||[])].slice(0,5);
    const m=S.evSeen&&typeof S.evSeen==='object'?S.evSeen:(S.evSeen={});
    if(!(ev.id in m)){const ks=Object.keys(m);for(let i=0;i<=ks.length-EV_SEEN_MAX;i++)delete m[ks[i]]}
    m[ev.id]=(m[ev.id]||0)+1;
  }
}
/* 奇遇池：每則明寫適用地點。湖邊＝湖專屬＋標 ql 的通用奇遇；其他地點＝一般奇遇（qa 沒寫的舊奇遇照舊四地都可遇） */
function qyPool(area){const ok=e=>!e.c||e.c();return EVENTS.filter(e=>area.id==='lake'?(e.a==='qiyu_lake'||(e.a==='qiyu'&&e.ql))&&ok(e):e.a==='qiyu'&&(!e.qa||e.qa.includes(area.id))&&ok(e))}
/* 奇遇：有別則合格就不連出上一則，只剩一則照舊；觸發率不動 */
function qyPick(area){
  let pool=qyPool(area);
  if(S.qyLast&&pool.some(e=>e.id!==S.qyLast))pool=pool.filter(e=>e.id!==S.qyLast);
  const w=qyW(pool,area);let t=Math.random()*w.reduce((s,x)=>s+x,0);for(let i=0;i<pool.length;i++)if((t-=w[i])<0)return pool[i];return pool[0];
}
/* 權重：標了 qs 的（百年靈潮、星匣）照固定占比算，池子變大也不會被稀釋 */
function qyW(pool,area){const F=pool.reduce((s,e)=>s+(e.qs?e.qs(area):0),0),base=pool.reduce((s,e)=>s+(e.qs?0:e.w),0);return pool.map(e=>e.qs?e.qs(area)*base/Math.max(.01,1-F):e.w)}
function qyMark(ev){S.qyLast=ev.id}
