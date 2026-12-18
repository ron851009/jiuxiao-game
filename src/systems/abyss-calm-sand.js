/* V17.6.22：魔晶用途「鎮心砂」（2026-12-18 Ronald 定案甲案）
   魔晶 3＋凝露草 2，丹房煉製；第一次從九幽帶著魔晶回來後解鎖配方。
   出發去九幽前選用：本趟第一次地層扣心境時才消耗，少扣一半、最多少扣 4 點；原本有扣時至少保留 1 點。
   不防心魔、不擋事件、不減天劫；一趟最多一份；沒有扣到心境（或取消出發）就不消耗。 */
const ZXSHA_DEF={dur:3,init:42,ph:[['化開魔晶',30,48],['凝露鎮心',42,60]],c:'#8f86d6',mk:'◈',pt:'rings'};
Object.assign(ITEMS,{zxsha:{n:'鎮心砂',d:'出發去九幽前選用：本趟地層扣心境減半，最多少扣 4 點；不防心魔、不擋事件、不減天劫。一趟最多一份，沒扣到心境就不消耗。'}});
DKR.zxsha=ZXSHA_DEF;
const zxshaOn=()=>!!S?.flags?.zxsha;
/* 配方只在解鎖後出現在丹房（換存檔槽時跟著存檔走） */
function zxshaSync(){const i=RECIPES.findIndex(r=>r.id==='zxsha');if(zxshaOn()&&i<0)RECIPES.push({id:'zxsha',lv:0,t:0,mat:{mojing:3,herb:2}});else if(!zxshaOn()&&i>=0){RECIPES.splice(i,1);if(alSel>=RECIPES.length)alSel=0}}
function zxshaUnlock(){if(!S||zxshaOn()||!has('mojing'))return '';S.flags.zxsha=1;zxshaSync();log('你從九幽帶回了魔晶。想起魔氣蝕心的滋味，你琢磨出一道「鎮心砂」的煉法（丹房：魔晶 3＋凝露草 2）。','gold');return '\n你琢磨出「鎮心砂」的煉法：丹房可用魔晶 3＋凝露草 2 煉製，去九幽前帶上，能少受魔氣侵蝕。'}
/* 出發選項 */
{const em=jyEntryModal;jyEntryModal=function(i){if(!has('zxsha'))jyOpt.sand=0;em(i);if(!has('zxsha'))return;
  const btn=`<button data-m="jyt" data-id="sand" class="${jyOpt.sand?'on':''}">${jyOpt.sand?'已選：':''}帶一份鎮心砂（地層扣心境減半，最多少扣 4）</button>`;
  const seg=$('card').querySelector('.seg');if(seg)seg.insertAdjacentHTML('beforeend',btn);else $('card').querySelector('.pick')?.insertAdjacentHTML('beforebegin',`<div class="seg">${btn}</div>`)}}
{const g0=jyGo;jyGo=function(gate,i){const want=!!(jyOpt.sand&&has('zxsha'));const r=g0.apply(this,arguments);jyOpt.sand=0;if(want&&S?.jyTrip&&Array.isArray(S.jyTrip.pre)&&!S.jyTrip.pre.includes('sand'))S.jyTrip.pre.push('sand');return r}}
/* 侵蝕：照原規則算完再用鎮心砂 */
{const e0=jyErode;jyErode=function(){const P=S.jyTrip;const sand=P&&typeof P==='object'&&(P.pre||[]).includes('sand')&&has('zxsha');const L=P?.L||1,x0=S.xj;
  let t=e0.apply(this,arguments);if(!sand)return t;const d=Math.round(x0-S.xj);if(d<=0)return t;
  const cut=Math.min(4,Math.round(d/2),d-1);if(cut<=0)return t;take('zxsha');S.xj=clamp(S.xj+cut,0,100);
  return t.replace(`心境−${d}`,`心境−${d-cut}（鎮心砂少扣 ${cut}）`)}}
/* 第一次帶著魔晶從九幽回來就解鎖 */
{const sr=showResult;showResult=function(r){const jy=curArea?.id==='jiuyou';const out=sr.apply(this,arguments);try{if(jy&&!zxshaOn()&&has('mojing')){const t=zxshaUnlock();if(t){const p=$('card')?.querySelector('p:last-of-type');if(p)p.insertAdjacentHTML('afterend',`<p class="gold">${t.trim()}</p>`)}}}catch(e){}return out}}
{const r0=render;render=function(){const out=r0.apply(this,arguments);try{if(S&&!S.dead){if(!zxshaOn()&&(S.jyTrips||0)>0&&has('mojing'))zxshaUnlock();zxshaSync()}}catch(e){}return out}}
