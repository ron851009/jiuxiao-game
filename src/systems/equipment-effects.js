const artPow=a=>(!a||a.dur<=0)?0:(a.dragon?1.15:1)*AVAL[a.b][a.gr]*(1+.15*a.sub)*(1+.06*a.lv)*(a.natal?1.3:1)*(a.b==='jian'&&hasT('sword')?1.3:1);
const eqA=s=>S.eq?.[s]?S.arts.find(a=>a.u===S.eq[s]):null;
const modN=m=>['wpn','arm','acc'].reduce((n,s)=>{const a=eqA(s);return n+(a&&a.dur>0?a.mods.filter(x=>x===m).length:0)},0);
function wpnBonus(el){const w=eqA('wpn');let b=artPow(w)+modN('攻')*4;el=el||curEl;if(w&&w.dur>0&&w.b==='jian'&&inS('tianjian'))b+=5;if(w&&w.dur>0&&w.el&&el&&KE[w.el]===el)b+=15;return Math.round(b)}
const armorRed=()=>Math.min(60,Math.round(artPow(eqA('arm'))+modN('守')*6+petArm()+bloodB('arm')+(S.race==='mo'?10:0)+mwB()));
const ringRate=()=>{const a=eqA('acc');return Math.round((a?.b==='jie'?artPow(a):0)+modN('聚')*3)};
const dingB=()=>{const a=eqA('acc');return Math.round(a?.b==='ding'?artPow(a):0)};
function effText(a){const p=Math.round(artPow(a));const m={jian:`勝算+${p}%`,jia:`減傷${p}%`,jie:`修煉+${p}%`,ding:`丹符器成功率+${p}%`}[a.b];return `${m}${a.mods.length?'・'+a.mods.map(x=>`${x}紋（${MODD[x]}）`).join('、'):''}${a.natal?'':`・耐久${a.dur}/100`}`}
function wear(slot,amt){const a=eqA(slot);if(!a||a.natal||a.dur<=0)return;if(a.anc||a.mods.includes('土')||inS('qianji'))amt=Math.ceil(amt/2);a.dur=Math.max(0,a.dur-amt);if(a.dur===0)notes.push(`${artName(a)}損毀了，${a.anc?'可惜古寶當世無人能修。':'需到器房修復。'}`)}
