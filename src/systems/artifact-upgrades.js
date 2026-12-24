function repairArt(u){const a=S.arts.find(x=>x.u===u);if(!a||a.anc||a.dur>=100||!has(ORE(a.gr)))return;take(ORE(a.gr));a.dur=100;qMsg=`${artName(a)}修復如初。`}
function repairArtScrap(u){const a=S.arts.find(x=>x.u===u);if(!a||a.anc||a.dur>=100||(S.qi.scrap||0)<2)return;S.qi.scrap-=2;a.dur=100;qMsg=`以靈金碎屑×2 將${artName(a)}修復如初。`}
/* 強化：每件法寶一生 10 次機會（a.et＝已用次數）。成功 +1；失敗只扣次數，不掉級、不掉耐久
   舊存檔沒有 et：已用次數＝目前等級；本命 +11 以上保留威力，視為定型 */
const ENH_MAX=10,ENH_RATE=[100,95,90,85,75,65,55,45,35,25];
const ENH_NOTE='失敗不壞、不掉級，只耗一次機會與材料',ENH_WAIT='百藝開放後可強化';
const enhLeft=a=>Math.max(0,ENH_MAX-(a.et??a.lv));
const enhNeed=a=>Math.ceil((a.lv+1)/2);
const enhRate=a=>Math.min(100,(ENH_RATE[a.lv]||0)+(inS('qingyun')&&a.b==='jian'?10:0));
const enhTxt=a=>enhLeft(a)?`可強化 ${enhLeft(a)}/${ENH_MAX}`:'已定型';
const enhCost=a=>`強化成功率 ${enhRate(a)}%・需${matItemHtml(ORE(a.gr),enhNeed(a))}`;
function enhArt(u){
  const a=S.arts.find(x=>x.u===u);if(!a||!enhLeft(a))return;
  const o=ORE(a.gr),n=enhNeed(a);if(!has(o,n))return;take(o,n);
  const ok=Math.random()*100<enhRate(a);a.et=(a.et??a.lv)+1;if(ok)a.lv++;
  const l=enhLeft(a),end=l?`還能強化 ${l} 次。`:'強化次數已用完，就此定型。';
  qMsg=ok?`強化成功，${artName(a)}。${end}`:`強化失敗，${artName(a)}靈光一黯，法寶無損。${end}`;
}
