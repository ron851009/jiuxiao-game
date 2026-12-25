/* ===== V17.6.58：物品階級與卡片名稱（依物品稀有度清冊 v2）=====
   階級只看這裡。文字句子用全名（聚氣丹（極品））；卡片用「階級標籤＋名字＋品質小字」，標籤與名字用階級的顏色
   一到三階妖丹不放階級標籤，只用顏色；四階（仙）、五階（道）放標籤 */
const TIER_IDS=['a_jian a_jia a_jie herb honey fz1 ink sd_herb',
  'ginseng qi calm heal core1 huo dun shx qx fbook iron gfqy sd_gin zp1 canpan dj1 fj1 qj1 zj1',
  'pei zjd lingzhi lei hus pj fz2 leimu copper horse sd_lz zp2 zp3 zp4 zpu m_tuo',
  'fruit core2 lotus nyd jcd tl dhf fz3 meteor boat sd_lotus petegg mojing zp5 dj2 fj2 qj2 zj2 m_zhuifeng m_muyuan zxsha',
  'core3 star yyd dhd fy iceegg gumu jysd',
  'shenxu shenxin shenyu xuyuan poxu wanshou yhm core4 tgy',
  'core5 dscale'];
const TIER={};TIER_IDS.forEach((s,g)=>{for(const k of s.split(' '))if(k)TIER[k]=g});
// 陣法、靈寵、坐騎；宗門陣法一律地階，靈物依榜位
const ZGR={juling:1,yangling:2,hushan:2,mizong:3,chuansong:4};
const PGR={icejiao:4,molin:5,snake:2,fox:2,hawk:2,turtle:2,wolf:2};
const MGR={horse:2,tuo:2,zhuifeng:3,muyuan:3,boat:3,chizong:3,xuanhe:4};
const lwGr=r=>r<=3?6:r<=6?5:r<=12?4:r<=18?3:2;
const itGr=id=>TIER[pqBase(id)];
const tg=g=>g==null?'':`<i class="tg g${g}">${GRADE[g]}階</i>`;
const tq=t=>`<i class="tq">${t}</i>`;
// 只上色的名字；標籤加名字
const tnm=(g,n,q)=>g==null?n:`<span class="tn g${g}${q===4?' q4':''}">${n}</span>`;
const tn=(g,n)=>tg(g)+tnm(g,n);
// one：同時代表各種品質（丹方、贈禮）時不寫品質
function itCard(id,one){const b=pqBase(id);const g=TIER[b],q=one||!PQB.has(b)?0:pqGrade(id);return (/^core[123]/.test(b)?'':tg(g))+tnm(g,ITEMS[b].n,q)+(q?tq(PQN[q]):'')}
const gfCard=id=>tn(GF[id].gr,`《${GF[id].n}》`);
const artPlus=a=>a.lv?`<b class="plus g${a.gr} p${a.lv>9?3:a.lv>4?2:1}">+${a.lv}</b>`:'';
const artCard=a=>`${tn(a.gr,esc(a.n))}${artPlus(a)}${tq(SUB[a.sub]+'品')}${a.natal?'<i class="nt">本命</i>':''}`;
// 卡片第二行：階級、品質、本命已在名字那行，這裡只留屬性與來歷
const artSub=a=>{const t=artTag(a).split('・').slice(1).join('・');return t?t+'・':''};
let itIdx=null,itRe=null;
function itFind(n){if(!itIdx){itIdx=new Map();for(const k in ITEMS)if(TIER[pqBase(k)]!=null&&!itIdx.has(ITEMS[k].n))itIdx.set(ITEMS[k].n,k)}return itIdx.get(n)}
/* 彈窗與得失小格：把已跳脫文字裡的物品全名換成卡片寫法 */
function itMark(h){
  itFind('');itRe??=new RegExp([...itIdx.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  const arts=(S?.arts||[]).filter(a=>a.lv&&h.includes(esc(artName(a)))).sort((a,b)=>b.lv-a.lv),hold=[];
  const put=x=>`\u0001${hold.push(x)-1}\u0002`;
  h=h.replace(/([凡黃玄地天仙道])階([下中上])品「([^」]+)」/g,(m,g,q,n)=>put(tn(GRADE.indexOf(g),n)+tq(q+'品')));
  h=h.replace(/([凡黃玄地天仙道])階(?:功法)?(《[^》]+》)/g,(m,g,n)=>put(tn(GRADE.indexOf(g),n)));
  for(const a of arts)h=h.split(esc(artName(a))).join(put(tnm(a.gr,esc(a.n))+artPlus(a)));
  h=h.replace(itRe,m=>put(itCard(itFind(m))));
  return h.replace(/\u0001(\d+)\u0002/g,(m,i)=>hold[i]);
}
