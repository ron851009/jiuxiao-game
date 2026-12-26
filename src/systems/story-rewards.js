const RT_STAGE={rt_honey:[2,0],rt_stone:[2,1],rt_grass:[2,2],rt_temple:[4,0],rt_boat:[4,1]};
/* ===== V17.6.87：新故事的獎勵與分批開放 =====
   pctN：直接給「本階所需修為」的 N%，不看靈根好壞，每個人都推得動同樣一段路。
   已到瓶頸（修為滿了）時，修為會浪費，改成：5% 以上給根基，根基滿了或不到 5% 就給下次衝關。 */
function pctGain(n){
  // 延後領取低境故事，最多按原境巔峰折算，不能屯到高境領大額或衝關加成。
  const realm=RT_STAGE[curEv?.tnId]?.[0]||curEv?.rk||S.realm;
  const late=realm<S.realm,unit=late?REALMS[realm].need.at(-1):need();
  if(atNeck()){
    if(late)return '這份舊境感悟已無法再推進修為。';
    if(n>=5&&(S.base||0)<10){S.base=(S.base||0)+1;return '修為已到瓶頸，這份收穫沉進了根基。根基+1。'}
    const inc=Math.max(0,Math.min(n,40-(S.ins||0)));
    if(!inc)return '修為與衝關把握均已到達上限。';
    S.ins=(S.ins||0)+inc;return '修為已到瓶頸，下次衝關+'+inc+'%。';
  }
  const before=S.xw,st=S.stage,goal=need(),g=Math.max(1,Math.round(unit*n/100));
  addXw(g);
  const actual=S.xw-before+(st!==S.stage?goal:0);
  if(actual<=0)return '修為已達當前上限。';
  return '修為+'+actual+(!late&&actual===g?'（約本階的 '+n+'%）':'')+'。';
}
{const f0=tvFx;tvFx=function(fx){
  if(!fx||!/\bpct\d/.test(fx))return f0(fx);
  const T=fx.trim().split(/\s+/),p=T.filter(t=>/^pct\d+$/.test(t)),rest=T.filter(t=>!/^pct\d+$/.test(t)).join(' ');
  const o=rest?f0(rest):'';return S.dead?o:p.map(t=>pctGain(+t.slice(3))).join('')+o;
}}
/* 分批開放：到了那個小境界才會開始遇到；沒看完的一直留著，已經開始的不受影響。
   rk 是「哪個大境界的新內容」，到了那個境界會比舊內容優先遇到。 */
const rtAt=(r,st)=>S.realm>r||S.realm===r&&(S.stage||0)>=st;
function rtGate(e,r,st){e.openAt=[r,st];const c0=e.c;e.c=()=>rtAt(r,st)&&(!c0||c0())}
for(const id in RT_STAGE){const [r,st]=RT_STAGE[id],e=EVENTS.find(x=>x.tnId===id&&x.tnSeg===1);rtGate(e,r,st);e.rk=r}
{const L=['草叢裡插著三塊木牌','獨木橋兩頭各站著','一個獵人的腿被自己','兩名元嬰修士在江面','夜裡，你的神識掃過','清河忽然往回流了','渡口有個老畫師，四'],AT=[[2,0],[2,1],[2,2],[4,0],[4,1],[4,2],[4,3]];
  L.forEach((p,i)=>{const e=EVENTS.find(x=>/^tv_(valley|east)_/.test(x.id)&&evTx(x).startsWith(p));rtGate(e,...AT[i]);e.rk=AT[i][0]})}
for(const e of EVENTS)if(RT_STAGE[e.tnId]||e.openAt&&e.rk)e.fixedReward=true;
/* 清河渡口原有的內容很多：煉氣初期先開一批，之後每個小境界再開一些，一路開到金丹 */
const EAST_FIRST=24,EAST_TALE=8;let eastOpen=false;
function eastPools(){
  if(eastOpen)return;eastOpen=true;
  const spread=(L,first)=>{const k=Math.ceil(Math.max(0,L.length-first)/11);L.forEach((e,i)=>{if(i<first)return;const n=1+Math.floor((i-first)/k);e.op=[1+(n>>2),n&3];rtGate(e,...e.op)})};
  spread(EVENTS.filter(e=>e.a==='east'&&evCls(e)==='o'&&!e.tnId&&!e.hs&&!e.rk&&e.w>0),EAST_FIRST);
  spread(EVENTS.filter(e=>e.a==='east'&&e.tnSeg===1&&!e.sv2&&!e.hs&&!e.rk&&!(e.tnR>1)).sort((a,b)=>(b.pri||0)-(a.pri||0)),EAST_TALE);
}
{const i0=evInit;evInit=function(){const r=i0.apply(this,arguments);eastPools();return r}}
