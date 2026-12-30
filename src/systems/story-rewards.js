const RT_STAGE={rt_honey:[2,0],rt_stone:[2,1],rt_grass:[2,2],rt_temple:[3,0],rt_boat:[3,1]};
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
    const inc=insReward(n);
    if(!inc)return '修為與衝關把握均已到達上限。';
    return '修為已到瓶頸，下次衝關+'+inc+'%。';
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
{const L=['草叢裡插著三塊木牌','獨木橋兩頭各站著','一個獵人的腿被自己','兩名金丹修士在江面','夜裡，你的神識掃過','清河忽然往回流了','渡口有個老畫師，四'],AT=[[2,0],[2,1],[2,2],[3,0],[3,1],[3,2],[3,3]];
  L.forEach((p,i)=>{const e=EVENTS.find(x=>/^tv_(valley|east)_/.test(x.id)&&evTx(x).startsWith(p));rtGate(e,...AT[i]);e.rk=AT[i][0]})}
// 兩處母親畫像保留原定心境與衝關。借種人全程照守苗結果，避免另抽機緣或多領一份藥。
for(const e of EVENTS){
  if(RT_STAGE[e.tnId]||e.openAt&&e.rk||e.tnId==='v2_seed'||e.id==='tv_east_yao3'||e.id==='tv_home_yao12')e.fixedReward=true;
}
/* 清河渡口原有的內容很多：煉氣初期先開一批，之後每個小境界再開一些，一路開到金丹 */
const EAST_FIRST=24,EAST_TALE=8;let eastOpen=false;
function eastPools(){
  if(eastOpen)return;eastOpen=true;
  const spread=(L,first)=>{const k=Math.ceil(Math.max(0,L.length-first)/11);L.forEach((e,i)=>{if(i<first)return;const n=1+Math.floor((i-first)/k);e.op=[1+(n>>2),n&3];rtGate(e,...e.op)})};
  spread(EVENTS.filter(e=>e.a==='east'&&evCls(e)==='o'&&!e.tnId&&!e.hs&&!e.rk&&e.w>0),EAST_FIRST);
  spread(EVENTS.filter(e=>e.a==='east'&&e.tnSeg===1&&!e.sv2&&!e.hs&&!e.rk&&!(e.tnR>1)).sort((a,b)=>(b.pri||0)-(a.pri||0)),EAST_TALE);
}
{const i0=evInit;evInit=function(){const r=i0.apply(this,arguments);eastPools();return r}}

// 僅一般結案補一份行旅材料。既定回音、親情與刻意留白的結局保留原結果。
const tripKeepsakeOnly=new Set((
  'jx_s009 jx_s011 jx_s015 jx_s016 jx_v03 jx_v10 jx_v12 jx_v15 jx_v16 '+
  'nt_mist_g026 nt_mist_g031 nt_mist_g033 nt_mist_b06 nt_mist_b08 nt_mist_b11 nt_mist_b13 v2_bell v2_oldroad '+
  'nt_ruin_g049 nt_ruin_g051 nt_ruin_g052 nt_ruin_c10 nt_ruin_c14 nt_ruin_c15 rx_mo '+
  'nt_north_g152 nt_north_g172 nt_north_g175 nt_north_g178 nt_north_g181 nt_north_b03 nn_zhang nn_wangsao nn_han nn_liu v2_watch wushinian '+
  'nt_home_g199 nt_home_g206 nt_home_g212 nt_home_g218 nt_home_g220 nt_home_g222 nt_home_g223 nt_home_g225 nt_home_x02 nt_home_x03 hn_nainai hn_zushu rx_ren jx_j00px2 jx_pi4na1 tv_home_101'
).split(' '));
// 依接下選項前的境界定量。晚階故事用本境的第二種，單次與初、中期用第一種。
const tripSupply={
  valley:['回程沿著採藥人留的小徑，你在背陰處採到一味藥材。','herb honey','ginseng sd_gin','lingzhi sd_lz','lotus sd_lotus','lotus lotus','lotus lotus'],
  mist:['下山時，雨水把礦道旁一塊礦石沖了出來。','iron iron','iron copper','copper meteor','meteor meteor','meteor star','star star'],
  ruin:['遺跡出口有座坍塌的石陣，你從碎石裡撿出一塊可用的陣材。','iron iron','iron copper','copper meteor','meteor meteor','meteor star','star star'],
  beast:['離開山坳時，你在一處廢棄的獸巢裡拾到一顆妖丹。','core1 core1','core1 core1','core1 core2','core2 core2','core2 core3','core3 core3'],
  east:['回到渡口，管船簿的老艄公送了你一份製符用的材料。','fz1 ink','ink fz2','fz2 fz2','fz2 fz3','fz3 fz3','fz3 fz3'],
  north:['出關時，驛卒把修補甲冑剩下的一塊邊料給了你。','iron iron','iron copper','copper copper','copper meteor','meteor meteor','meteor meteor'],
  home:['臨行前，村裡的藥鋪送了你一包曬好的藥材。','herb herb','herb ginseng','ginseng lingzhi','lingzhi lotus','lotus lotus','lotus lotus']
};
function tripInventory(a,e){
  if(!tripPool(a)||!tripSupply[a.id]||e.family||e.fu||e.pri||e.cross||e.mat||e.petTrail||
     tripKeepsakeOnly.has(e.tnId||e.id)||!(tripOrdinary(e)||tripKind(e)==='single'))return null;
  const first=e.tnId&&stIx()[e.a][e.tnId][1],rank=e.rk||e.tnR||first?.rk||first?.tnR||SV2[e.tnId]?.r||S.realm;
  return {a:a.id,r:Math.max(1,Math.min(onEarth()?3:6,S.realm,rank)),late:S.realm===rank&&S.stage>=2,
    inj:S.inj||0,ins:S.ins||0,runes:S.tal?.runes?.length||0,
    bag:{...S.bag},arts:S.arts?.length||0,pets:S.pets?.length||0};
}
function tripChoiceCompleted(b,e,c,j,won,result){
  if(!tripSupplyChoices.get(e.id)?.includes(j)||c.pause||won===false||!result?.trim())return false;
  if(e.tv)return tvLastOk;
  // 早期手寫事件沒有 tvLastOk。部分考驗失敗不會受傷，須核對本次實際習得的成果。
  if((S.inj||0)>b.inj)return false;
  switch(e.id){
    case '一面石壁刻滿模糊的劍':
    case '古松下擺著一局殘棋，':
    case '大殿中央立著一面照心':
    case '霧中迷陣。你走了半天':return (S.ins||0)>b.ins;
    case '石壁上嵌著幾張殘符，':return (S.tal?.runes?.length||0)>b.runes;
  }
  return true;
}
function tripSupplyEnd(b,e){
  if(!b||S.pendJ)return '';
  const st=e.tnId&&S.tn?.[e.tnId];
  if(e.tnId?st?.s!==e.tnSeg:!S.evDone?.[e.id])return '';
  // 記錄整條故事的實收，包括前段已花掉的物品。原存檔只結算當下尚未讀完的結局。
  if(Object.keys(S.bag).some(k=>S.bag[k]>(b.bag[k]||0))||(S.arts?.length||0)>b.arts||(S.pets?.length||0)>b.pets){
    if(st)st.hadItem=1;
    return '';
  }
  if(st&&(!st.x||st.s!==TNP[e.tnId].segs||st.hadItem))return '';
  // 妖市 test.4 的 g 單獨表示第三段已收禮，不能因為舊檔沒有 hadItem 再補。
  if(e.tnId==='v2_feast'&&st?.f?.includes('g')&&!/[hc]/.test(st.f))return '';
  if(!b.completed)return '';
  const row=tripSupply[b.a],id=row[b.r].split(' ')[st&&b.late?1:0];
  give(id);
  if(st){st.hadItem=1;st.supply=id}
  return '\n'+row[0]+'得到'+ITEMS[id].n+'×1。';
}
