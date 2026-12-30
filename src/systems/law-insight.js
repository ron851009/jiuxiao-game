/* 法則：大成以上每世最多兩道、玉簡感悟、參悟進度 */
function lawCapped(k){return lawLv(k)===1&&LAWK.filter(x=>x!==k&&lawLv(x)>=2).length>=2}
const lawHi=()=>LAWK.filter(x=>lawLv(x)>=2).map(x=>LAWN[x].slice(0,1));
function lawBankTake(k){const v=(S.lawBank||{})[k]||0;if(v)S.lawBank[k]=0;return v}
function lawAddMo(k,mo){if(S.realm<5)return '境界尚不足以參悟法則。';let t=k;if(k==='any'){const st=S.lawStudy;t=st&&!String(st.k).startsWith('fuse:')?st.k:LAWK.find(x=>lawLv(x)>=1&&lawLv(x)<3&&!lawCapped(x))}
  if(!t||lawLv(t)>=3||lawCapped(t)){const g=Math.max(1,Math.round(rate()*mo));addXw(g);return `修為+${g}。`}
  const st=S.lawStudy;if(st&&st.k===t){lawProgress(mo);return `${LAWN[t]}參悟進度 +${mo} 個月。`}
  (S.lawBank??={})[t]=(S.lawBank[t]||0)+mo;return `${LAWN[t]}參悟進度 +${mo} 個月（下次參悟時計入）。`}
function lawPickGive(){if(LAWK.some(k=>lawLv(k)===0)){S.lawPick=(S.lawPick||0)+1;return '玉簡裡的感悟，可以讓你直接領悟一道法則達到「小成」——到「洞府經營・靈物錄」選擇。'}return lawAddMo('any',60)}
{const l0=lawSectionHtml;lawSectionHtml=function(){let s=l0();if(S&&S.lawPick>0){const L=LAWK.filter(k=>lawLv(k)===0);if(L.length)s=s.replace('<h4>參悟法則</h4>',`<h4>參悟法則</h4><p class="small"><span class="gold">玉簡感悟：可以直接選一道法則達到小成（不用靈物、不用閉關）。</span></p><div class="pick">${L.map(k=>`<button data-m="lawpk" data-id="${k}"><b>${LAWN[k]}</b><small>直接領悟到小成</small></button>`).join('')}</div>`)}return s}}
OH.lawpk=k=>{if(!(S.lawPick>0)||!LAWK.includes(k)||lawLv(k)>0)return;S.law??={};S.law[k]=1;S.lawPick--;log(`玉簡感悟：${LAWN[k]}小成。`,'gold');save();render();lawMile(k,1,()=>{dfTab='lw';dfModal()})};
