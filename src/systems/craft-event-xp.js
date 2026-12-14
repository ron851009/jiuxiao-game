/* v17.5：百藝舊事件經驗補齊——事件給的百藝經驗只累積到 35（三品門檻），宗門專長多 +1 */
const CRAFT_EV_CAP=15,CRAFT_NM={alch:'丹道',tal:'符道',qi:'器道',zhen:'陣道'},CRAFT_ST={alch:'alch',fu:'tal',qi:'qi',zhen:'zhen'};
const craftXpGet=k=>S[k]?.xp||0;
function craftEvXp(k,n){
  if(!CRAFT_NM[k]||!S)return '';S[k]??=(k==='zhen'?{xp:0,arr:{}}:k==='tal'?{xp:0,runes:[],known:[],book:0}:{xp:0});if(k==='zhen')S.zhen.arr??={};if(k==='tal'){S.tal.runes??=[];S.tal.known??=[]}const cur=S[k].xp||0;if(cur>=CRAFT_EV_CAP)return '';
  const sb=(k==='alch'&&inS('baihua'))||(k==='tal'&&inS('xuanfu'))||(k==='zhen'&&inS('xuanfu'))||(k==='qi'&&inS('qianji'))?1:0;
  const add=Math.min(n+sb,CRAFT_EV_CAP-cur);if(add<=0)return '';S[k].xp=cur+add;(S.cevx??={})[k]=(S.cevx[k]||0)+add;return `${CRAFT_NM[k]}經驗+${add}。`;
}
const craftBig=t=>/一個月|兩個月|三個月|數月|半年|一年|三天三夜|封印|上古|大陣|護山/.test(t||'');
function craftAfterPass(st,ok,x0){const k=CRAFT_ST[st];if(!k||craftXpGet(k)>x0)return '';return craftEvXp(k,craftBig(ok)?3:2)}
const CRAFT_FIX=[
 ['研究禁制紋路','玉盒中是一枚築基丹','zhen',1],['臨摹符紋','學會了「破」字靈紋','tal',1],['進村救治（多留一個月）','和郎中一起配藥','alch',3],
 ['以悟性推演石林的走法','你看出石柱移動的規律','zhen',1],['以悟性推演陣法','破陣之後，你對陣法的理解深了一層','zhen',1],['以悟性推演破禁（耗三個月）','你終於推演出禁制的破綻','zhen',3],
 ['力戰','你順手補好了陣眼','zhen',1],['同去','修好陣，他躺在草地上望天','zhen',1],['盡力而為','陣法長老很滿意','zhen',2],['以陣道拆解殘陣','你循著陣眼拆解殘陣','zhen',2],
 ['只管加炭','火候穩穩當當','alch',1],['改良陣法','改掉後陣法更穩了','zhen',2],['陪他打鐵','你陪他打了一個月的鐵','qi',3],['用禁制把他封在屋裡','劍氣是封住了','zhen',1],
 ['照令佈陣','拘城大法成功了','zhen',1],['用陣法引水上山','你佈的引水陣','zhen',1],['抄的時候順便參悟','悟出了一種新的符紋走法','tal',2],['磨一個月的墨','你磨的墨畫出來的符','tal',1],
 ['拆開符紋研究','找出了雷紋的一處瑕疵','tal',2],['推演符紋的原理','你推出了九曲符紋的規律','tal',2],['指出對方符紋的破綻','你指出了五雷符中一處多餘的紋路','tal',2],['照常送去','順便在書院聽了一堂陣道課','zhen',1],
 ['在祭壇上動手腳','你在祭壇的陣紋裡改了一筆','zhen',2],['在雷峰加一道禁制','再也沒人敢上雷峰了','zhen',1],['替傀儡補一補陣紋','把牠胸口的陣紋描了一遍','zhen',1],['收下還魂草，煉成丹藥','你用還魂草煉了一爐藥','alch',1],
 ['替他把藥渣煉成肥料','你用了一點煉丹的手段','alch',1],['把陣圖毀掉，不讓他們拿到','你已經把它記在了腦子裡','zhen',1],['找一個長久的辦法','在北山佈下一座大陣','zhen',3]
];
function craftFixAfter(label,res,x0){const lb=String(label||''),r=String(res||'');for(const [l,t,k,n] of CRAFT_FIX){if(lb.startsWith(l)&&r.includes(t)){if(craftXpGet(k)>x0[k])return '';const g=craftEvXp(k,n);return g?'\n'+g:''}}return ''}
