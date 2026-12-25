function repairArt(u){const a=S.arts.find(x=>x.u===u);if(!a||a.anc||a.dur>=100||!has(ORE(a.gr)))return;take(ORE(a.gr));a.dur=100;qMsg=`${artName(a)}修復如初。`}
function repairArtScrap(u){const a=S.arts.find(x=>x.u===u);if(!a||a.anc||a.dur>=100||(S.qi.scrap||0)<2)return;S.qi.scrap-=2;a.dur=100;qMsg=`以靈金碎屑×2 將${artName(a)}修復如初。`}
/* 強化：每件法寶一生 10 次機會（a.et＝已用次數）。成功 +1；失敗只扣次數，不掉級、不掉耐久
   舊存檔沒有 et：已用次數＝目前等級；本命 +11 以上保留威力，視為定型 */
const ENH_MAX=10,ENH_RATE=[100,95,90,85,75,65,55,45,35,25];
const ENH_NOTE='失敗不壞、不掉級，只耗一次機會與材料',ENH_WAIT='百藝開放後可強化';
const enhLeft=a=>a.lv>=ENH_MAX?0:Math.max(0,ENH_MAX-(a.et??a.lv));
/* 每階專屬材料：主材＝基礎（1～5）×階級倍率；天階起另加輔材，每次 1 份，+7 以上 2 份 */
const ENH_MAT=[['iron',1],['iron',1],['copper',1],['meteor',2],['meteor',3,'core3'],['star',3,'core4'],['star',4,'core5','dscale']];
// 地階：入過邪教或古魔遺族，星隕鐵不夠時可用魔晶替代
const enhMo=a=>a.gr===3&&(isEvil()||S.race==='mo')&&has('mojing',enhNeed(a)*2)&&!has('meteor',enhNeed(a)*2);
function enhMats(a){const [k,x,...aux]=ENH_MAT[a.gr],m={[enhMo(a)?'mojing':k]:enhNeed(a)*x};for(const y of aux)m[y]=a.lv>=7?2:1;return m}
const enhOk=a=>!!enhLeft(a)&&Object.entries(enhMats(a)).every(([k,n])=>has(k,n));
const enhNeed=a=>Math.ceil((a.lv+1)/2);
// 天工玉：打開後每次強化放一顆，成功率 +15%；本來就必成時不會用掉
let enhJade=false;
const jadeOn=()=>enhJade&&has('tgy');
const enhRate0=a=>Math.min(100,(ENH_RATE[a.lv]||0)+(inS('qingyun')&&a.b==='jian'?10:0));
const enhRate=a=>Math.min(100,enhRate0(a)+(jadeOn()?15:0));
const jadeRow=()=>has('tgy')?`<button type="button" class="jade${jadeOn()?' on':''}" data-m="enhjade" role="switch" aria-checked="${jadeOn()}"><span>${itCard('tgy')} <span class="pg-sub">×${S.bag.tgy}</span><small>每次強化放一顆，成功率 +15%</small></span><i class="pg-sw${jadeOn()?' on':''}"></i></button>`:'';
// 清單上每件法寶都寫：持有幾顆、加多少；沒有就說哪裡拿
const jadeLine=a=>enhLeft(a)?`<small class="jade-ln">${itCard('tgy')}：${has('tgy')?`持有 <b>${S.bag.tgy}</b> 顆<span class="nw">・強化成功率+15%</span>`:'持有 0・宗門極難/絕境任務冒險選項辦成有機會取得'}</small>`:'';
const enhTxt=a=>enhLeft(a)?`可強化 ${enhLeft(a)}/${ENH_MAX}`:'已定型';
const enhCost=a=>`強化成功率 ${enhRate(a)}%${jadeOn()&&enhRate0(a)<100?'（含天工玉）':''}・需${matHtml(enhMats(a))}`;
function enhArt(u){
  const a=S.arts.find(x=>x.u===u);if(!a||!enhLeft(a))return;
  if(!enhOk(a))return;for(const [k,n] of Object.entries(enhMats(a)))take(k,n);
  const rt=enhRate(a),jd=jadeOn()&&enhRate0(a)<100;if(jd)take('tgy');
  const ok=Math.random()*100<rt;a.et=(a.et??a.lv)+1;if(ok)a.lv++;
  const l=enhLeft(a),end=l?`還能強化 ${l} 次。`:'強化次數已用完，就此定型。';
  qMsg=(ok?`強化成功，${artName(a)}。${end}`:`強化失敗，${artName(a)}靈光一黯，法寶無損。${end}`)+(jd?'天工玉應聲而碎。':'');
}
/* 有名法寶重複取得：直接熔進已有的那件，強化 +1，不佔強化次數；已 +10 換材料
   只認這 16 件：古寶四件、青冥玄黃八件、龍族秘寶三件、鎮幽古劍。舊存檔裡已經重複的不動 */
const meltKey=a=>a.dragon?'d:'+a.dragon:a.xs?'x:'+a.xs:a.zy?'zy':a.anc&&ANC.some(t=>t.n===a.n)?'a:'+a.n:'';
const MELT_PACK={3:{meteor:4},4:{meteor:6,core3:2},5:{star:6,core4:1},6:{star:6,dscale:1}};
function meltArt(n){
  const k=meltKey(n),o=k&&S.arts.filter(x=>meltKey(x)===k).sort((a,b)=>(b.lv<ENH_MAX)-(a.lv<ENH_MAX)||b.lv-a.lv)[0];
  if(!o)return null;
  let t;
  if(o.lv<ENH_MAX){o.et??=o.lv;o.lv++;t=`${o.n}與原${/劍$/.test(o.n)?'劍':'物'}相融，強化 +1，現為 +${o.lv}（不佔強化次數）。`}
  else{const p=MELT_PACK[n.gr];for(const [id,c] of Object.entries(p))give(id,c);t=`${o.n}已是 +${o.lv}，新得的這件化為${Object.entries(p).map(([id,c])=>`${ITEMS[id].n}×${c}`).join('、')}。`}
  log(`【熔煉】${t}`,'gold');
  return {a:o,t};
}
const MELT_NOTE='<section class="pg-card melt-note"><b>有名法寶・熔煉</b><small>重複得到同一件有名法寶，會直接熔進原本那件：強化 +1，必定成功，不扣強化次數，最高 +10；已經 +10 就換成材料包。</small><small>共 16 件：古寶四件（紫電古劍、玄龜古甲、星紋古戒、霜河古劍）、青冥與玄黃兩套八件、龍族秘寶三件、鎮幽古劍。</small></section>';
