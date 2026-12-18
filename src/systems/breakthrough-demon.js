function demon5(){return Math.round(clamp(demonChance()-10+[0,5,10,15][lawLv('ice')]+(S.gf==='taiyin'?5:0)+(S.pxd?.d||0),10,95))}
// V17.6.19 衝關連敗保底（金丹以上）：心境不低於 30、第 3 敗起修為只損一成、傷勢總量不超過 36
const FAIL_XJ_FLOOR=30,FAIL_INJ_CAP=36;
function failXj(d){const a=S.xj,v=a<=FAIL_XJ_FLOOR?a:Math.max(FAIL_XJ_FLOOR,a-d);S.xj=v;return Math.round(a-v)}
function failInj(add){const a=S.inj||0;if(a<FAIL_INJ_CAP)S.inj=Math.min(FAIL_INJ_CAP,a+add);return (S.inj||0)-a}
function failCapXw(){S.xw=Math.max(0,Math.floor(S.xw-need()*.1))}
function failFloorNote(rf0){return `<p class="fl-note">連敗保底：心境不低於 ${FAIL_XJ_FLOOR}${rf0>=2?'，第 3 敗起修為只損一成':''}。</p>`}
function xjTxt(n){return n>0?`心境−${n}`:'心境已在保底，未再下滑'}
