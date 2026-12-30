/* ===== V17.6.58：物品階級與卡片名稱（依物品稀有度清冊 v2）=====
   階級只看這裡。文字句子用全名（聚氣丹（極品））；卡片用「階級標籤＋名字＋品質小字」，標籤與名字用階級的顏色
   妖丹的名稱已有妖獸階數，只用原稀有度上色，不另放階級標籤 */
const TIER_IDS=['a_jian a_jia a_jie herb honey fz1 ink sd_herb',
  'ginseng qi calm heal core1 huo dun shx qx fbook iron gfqy sd_gin zp1 canpan dj1 fj1 qj1 zj1',
  'pei zjd lingzhi lei hus pj fz2 leimu copper horse sd_lz zp2 zp3 zp4 zpu m_tuo',
  'fruit core2 lotus nyd jcd tl dhf fz3 meteor boat sd_lotus petegg mojing zp5 dj2 fj2 qj2 zj2 m_zhuifeng m_muyuan zxsha',
  'core3 star yyd dhd fy iceegg gumu jysd',
  'shenxu shenxin shenyu xuyuan poxu wanshou yhm core4 tgy',
  'core5 dscale'];
const TIER={};TIER_IDS.forEach((s,g)=>{for(const k of s.split(' '))if(k)TIER[k]=g});
// 陣法、靈寵、坐騎；宗門陣法一律地階，靈物依榜位
const ZGR={juling:1,yangling:2,hushan:2,mizong:3,chuansong:3};
const PGR={icejiao:3,molin:3,snake:2,fox:2,hawk:2,turtle:2,wolf:2};
const MGR={horse:2,tuo:2,zhuifeng:3,muyuan:3,boat:3,chizong:3,xuanhe:3};
// 榜位與融合依舊決定效力；在地顯示階級不超過凡塵上限。
const lwGr=r=>r<=18?3:2;
const itGr=id=>TIER[pqBase(id)];
const tg=g=>g==null?'':`<i class="tg g${g}">${GRADE[g]}階</i>`;
const tq=t=>`<i class="tq">${t}</i>`;
// 只上色的名字；標籤加名字
const tnm=(g,n,q)=>g==null?n:`<span class="tn g${g}${q===4?' q4':''}">${n}</span>`;
const tn=(g,n)=>tg(g)+tnm(g,n);
// one：同時代表各種品質（丹方、贈禮）時不寫品質
function itCard(id,one){const b=pqBase(id);const g=TIER[b],q=one||!PQB.has(b)?0:pqGrade(id);return (/^core[1-5]$/.test(b)?'':tg(g))+tnm(g,ITEMS[b].n,q)+(q?tq(PQN[q]):'')}
const gfCard=id=>tn(GF[id].gr,`《${GF[id].n}》`);
const artPlus=a=>a.lv?`<b class="plus g${a.gr} p${a.lv>9?3:a.lv>4?2:1}">+${a.lv}</b>`:'';
const artCard=a=>`${tn(a.gr,esc(a.n))}${artPlus(a)}${tq(SUB[a.sub]+'品')}${a.natal?'<i class="nt">本命</i>':''}`;
// 卡片第二行：階級、品質、本命已在名字那行，這裡只留屬性與來歷
const artSub=a=>{const t=artTag(a).split('・').slice(1).join('・');return t?t+'・':''};
let itIdx=null,itRe=null;
function itFind(n){if(!itIdx){itIdx=new Map();for(const k in ITEMS)if(TIER[pqBase(k)]!=null&&!itIdx.has(ITEMS[k].n))itIdx.set(ITEMS[k].n,k)}return itIdx.get(n)}
// 舊紀事、往事只在顯示時轉換已知的物品格式，保留原文與存檔。
const LEGACY_TIER='凡黃玄地天仙道';
const tierRecord=s=>String(s??'').replace(/([凡黃玄地天仙道])階(?=[下中上極]品|功法|《|器訣|法寶|大成，叩問仙門)/g,(_,g)=>GRADE[LEGACY_TIER.indexOf(g)]+'階');
// 紀事不插入標籤或改寫原文，只為既有妖丹與龍鱗碎片套用行囊顏色。
const lootRecord=s=>esc(tierRecord(s)).replace(/[一二三四五]階妖丹|龍鱗碎片/g,n=>tnm(itGr(itFind(n)),n));
// 彈窗可能傳入新舊兩種文字。一階先查功法或剛入袋的法寶，同名時以最新一件為準。
function markedGrade(g,n,q){
  if(g==='一'){
    if(!q)return Object.values(GF).find(x=>'《'+x.n+'》'===n)?.gr??1;
    const a=S?.arts?.slice().reverse().find(x=>x.gr<=1&&esc(x.n)===n&&SUB[x.sub]===q);
    return a?.gr??(TIER[itFind(n)]===0?0:1);
  }
  return LEGACY_TIER.includes(g)?LEGACY_TIER.indexOf(g):GRADE.indexOf(g);
}
/* 彈窗與得失小格：把已跳脫文字裡的物品全名換成卡片寫法 */
function itMark(h){
  itFind('');itRe??=new RegExp([...itIdx.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  const arts=(S?.arts||[]).filter(a=>a.lv&&h.includes(esc(artName(a)))).sort((a,b)=>b.lv-a.lv),hold=[];
  const put=x=>`\u0001${hold.push(x)-1}\u0002`;
  h=h.replace(/([凡黃玄地天仙道一二三四五六])階([下中上極])品「([^」]+)」/g,(m,g,q,n)=>put(tn(markedGrade(g,n,q),n)+tq(q+'品')));
  h=h.replace(/([凡黃玄地天仙道一二三四五六])階(?:功法)?(《[^》]+》)/g,(m,g,n)=>put(tn(markedGrade(g,n),n)));
  for(const a of arts)h=h.split(esc(artName(a))).join(put(tnm(a.gr,esc(a.n))+artPlus(a)));
  h=h.replace(itRe,m=>put(itCard(itFind(m))));
  return h.replace(/\u0001(\d+)\u0002/g,(m,i)=>hold[i]);
}
// The original colour of a core is not its creature's rank. Local recipes keep
// their keys (including quality suffixes). Existing imported stock is segregated.
const oldRanks={...TIER,core3:3,core4:4,core5:5};
const localCraft=['star','dhd','fy','tgy','iceegg','gumu','jysd'];
for(const id of localCraft)TIER[id]=3;
const earthRank=id=>/^core[1-5]$/.test(id)?+id.slice(4):itGr(id);
// Ascension is not a world switch until the player settles at the gate.
const onEarth=()=>!!S&&!S.sky?.at;
const earthGoods={core4:'core3',core5:'core3',dscale:'meteor',yyd:'nyd',shenxu:'nyd',shenxin:'dhd',shenyu:'heal',xuyuan:'nyd',poxu:'dhd',wanshou:'fruit',yhm:'leimu'};
const earthKey=id=>onEarth()?earthGoods[pqBase(id)]||id:id;
function earthLoot(items){
  if(!onEarth())return items;
  const out={};
  for(const [id,n] of Object.entries(items)){const k=earthKey(id);out[k]=(out[k]||0)+n}
  return out
}
function earthSeal(d){
  if(!d||d.dead)return;
  const box=d.heirloom??{stock:{},arts:[],books:[]};
  for(const [id,n] of Object.entries(d.bag||{})){
    const b=pqBase(id);
    // Quest contracts and unhatched companions must remain resolvable locally.
    if((earthRank(id)>3||!d.localCraft&&oldRanks[b]>3&&!['gumu','jysd','iceegg'].includes(b))&&n>0){
      box.stock[id]=(box.stock[id]||0)+n;delete d.bag[id]
    }
  }
  for(const a of d.arts||[])if(a.gr>3){
    box.arts.push(a);for(const k in d.eq)if(d.eq[k]===a.u)d.eq[k]=null
  }
  if(box.arts.length)d.arts=(d.arts||[]).filter(a=>a.gr<=3);
  for(const id of d.gfs||[])if(GF[id]?.gr>3){
    box.books.push({id,ch:d.gfp?.[id]||1});if(d.gfp)delete d.gfp[id];
    if(d.gf===id)d.gf='tuna'
  }
  if(box.books.length)d.gfs=[...new Set(['tuna',...(d.gfs||[]).filter(k=>!(GF[k]?.gr>3))])];
  if(box.books.length||box.arts.length||Object.keys(box.stock).length)d.heirloom=box;
  if(d.heirloom||Object.keys(d.bag||{}).some(id=>localCraft.includes(pqBase(id))))d.localCraft=1;
}
