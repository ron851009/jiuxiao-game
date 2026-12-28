/* 墨麟 */
/* V17.6.22：墨麟（天麟）改為機緣型：奇遇照雪狐公式、稀有 1.5 倍；一般勝算變成非戰鬥型的三分之一；對魔物 +5% 不變、仍可騎 */
PETS.molin={n:'墨麟',t:'緣',rare:1,f:[['墨麟幼崽'],['玄雷麟'],['九霄天麟']],ev:[[{leimu:4,core2:2}],[{leimu:4,core3:2,star:1}]]};
PRIDE.molin=.67;
{const f0=fuseB;fuseB=function(k){return f0(k)+(k==='xie'&&S&&actPets().some(p=>p.sp==='molin')?5:0)}}
{const p0=petLoyD;petLoyD=function(){return dragonEq('zhu')?0:p0()}}

/* 尋訪的是同族幼獸。日期只記在角色身上，與原奇遇、轉世傳承及單次事件清單分開。 */
const PET_TRAIL={
  fox:['valley',0,'藥圃的籬笆下印著兩行細小的爪印。你沿著足跡找到一隻小雪狐，牠不敢跨過滿地的捕獸索。','收起繩索，蹲下等牠走過來','小雪狐嗅了嗅你的衣袖，鑽進你懷裡。','小雪狐繞開籬笆，跟著遠處的狐鳴跑了。'],
  snake:['mist',1,'霧裡的炭窯剛熄火。你認出窯壁上的青蛇蛻，探頭一看，一條小青蛇正貼著尚有餘溫的磚縫取暖。','將暖過的袖口擱在磚邊','小青蛇試探著把頭擱上去，接著整條盤進袖裡。','磚縫深處連著地洞，小青蛇悄悄溜走了。'],
  wolf:['mist',1,'溪灘上有一路狼爪印。你沿溪上溯，見一隻離群的狼崽在淺灘來回打轉，對岸還有野犬在吠。','趕散野犬，伸手讓狼崽聞聞','狼崽從水裡爬上來，咬住了你的衣角。','林間傳來一聲長嚎，狼崽聽見了，跑去追趕狼群。'],
  hawk:['beast',3,'萬妖嶺風口落了幾根帶電的絨羽。你在矮松下找到一隻剛學飛的小雷鷹，每次張翅都被橫風掀回地面。','站到上風處，抬起手臂讓牠停棲','雛鷹撲了幾下翅膀，終於站穩在你臂上。','風勢一緩，小雷鷹便乘著上升的氣流飛回了巢。'],
  turtle:['lake',0,'退潮露出一片印著龜爪痕的泥灘。你循跡找到一隻剛破殼的石龜，牠爬上半截斷槳，卻下不來了。','把手掌攤在斷槳邊','小石龜慢吞吞地爬上你的掌心，縮進了殼裡。','浪頭把斷槳推到淺水裡，小石龜一轉身就游遠了。'],
  molin:['beast',5,'萬妖嶺的焦木旁有幾道新鮮蹄印，落腳處都帶著細小雷紋。你認得這是墨麟的足跡。沿著山溝找過去，一頭才長出短角的幼崽正被雷聲嚇得發抖。','收斂靈壓，在岩棚下陪牠避雷','雨停了。你走到山口，幼崽仍緊挨著你。你解下蓑衣，替牠擦乾了額上的水珠。','雷聲漸遠，山腰有成年墨麟呼喚。幼崽豎起耳朵，循聲跑上山去。'],
  icejiao:['beast',3,'萬妖嶺北麓，沿溪的水草上凝著一排霜花。你認出幼年冰蛟留下的寒氣，循溪找到一處斷流的石窪。一條小冰蛟陷在裡頭，尾巴已曬得發白。','疏通水道，引一股寒泉進石窪','幼蛟在冷水裡緩過氣來，繞上你的手腕，怎麼也不肯下去。','泉水漫過石沿，小冰蛟順流游回了深潭。']
};
const petDay=()=>S.m*30+(S.day||0);
const PET_WAIT=90;
function petHistory(){
  if(S.petKnown&&typeof S.petKnown==='object'&&!Array.isArray(S.petKnown))return S.petKnown;
  const known=S.petKnown={};
  // 只能以確定的收養、離巢和選擇結果回填。舊紀錄精度至月，無日期時從讀檔日開始等候。
  function record(sp,day){
    if(Object.hasOwn(PET_TRAIL,sp))known[sp]=Math.max(known[sp]??-Infinity,Number.isFinite(day)?Math.min(day,petDay()):petDay());
  }
  for(const p of S.pets||[])record(p.sp);
  for(const p of S.freed||[])record(p.sp,p.m*30);
  if(S.padPend)record(S.padPend.sp);
  if(S.flags?.petEgg)record('wolf');
  if(S.bag?.iceegg)record('icejiao');
  const cliff=S.tn?.xm_xuelian;
  if(cliff?.x&&cliff.s===4&&/[fg]/.test(cliff.f||''))record('icejiao',cliff.m*30);
  for(const {s,t} of S.log||[]){
    if(typeof s!=='string'||!/^收養了一隻|離開了洞府|壽元已盡|放生了/.test(s))continue;
    for(const sp of Object.keys(PET_TRAIL)){
      const pet=PETS[sp];
      if(!s.startsWith('收養了一隻'+pet.n)&&!pet.f.flat().some(n=>s.startsWith(n+'被你冷落太久，離開了洞府')||s.startsWith(n+'壽元已盡，在你懷裡睡去')||s.startsWith('放生了'+n+'（相伴')))continue;
      const y=Number(/^九霄曆(\d+)年/.exec(t)?.[1]);
      let m;
      if(y>0)for(let i=0;i<12;i++){const b=(y-1)*12+i;if(t===date(b))m=b}
      record(sp,m*30);
    }
  }
  return known;
}
function petRemember(sp){if(Object.hasOwn(PET_TRAIL,sp))petHistory()[sp]=petDay()}
function petAbsent(sp){
  return !S.padPend&&(S.pets||[]).length<3&&!S.pets?.some(p=>p.sp===sp)
    &&!(sp==='icejiao'&&has('iceegg')||sp==='wolf'&&S.flags.petEgg||!PETS[sp].rare&&has('petegg'));
}
function petTrailOpen(sp,area){
  const d=PET_TRAIL[sp];
  return !!d&&d[0]===area?.id&&S.realm>=d[1]&&!!AREAS.find(a=>a.id===area.id)?.ok()
    &&petAbsent(sp)&&!(sp==='icejiao'&&S.tn?.xm_xuelian?.s&&!S.tn.xm_xuelian.x);
}
function petTrailHint(){
  const known=petHistory(),tips=[];
  for(const [sp,[id,r]] of Object.entries(PET_TRAIL)){
    if(!Number.isFinite(known[sp])||!petAbsent(sp))continue;
    const a=AREAS.find(x=>x.id===id),left=known[sp]+PET_WAIT-petDay();
    if(!a)continue;
    const state=S.realm<r||!a.ok()?'待境界與地點開放':!petTrailOpen(sp,a)?'待雪蓮崖故事結束':left>0?'再過 '+left+' 日':'可尋訪';
    tips.push(PETS[sp].n+'（'+a.n+'，'+state+'）');
  }
  return tips.length?'<br><span class="gold">同族幼獸蹤跡　'+tips.join('、')+'。每趟進入尋訪判定時有三成機會發現蹤跡。等候一般續章時也可尋訪，休整、已到期的續章與優先事件除外。幼獸從 1 級養起。</span>':'';
}
function petTrailEvent(sp,id){
  const [area,,scene,action,yes,no]=PET_TRAIL[sp];
  function finish(tryIt){
    if(S.petTrail!==id)return '';
    delete S.petTrail;
    petRemember(sp);
    if(!tryIt)return '你退到一旁，讓幼獸自己尋路。九十日後再留意附近的足跡。';
    if(!petTrailOpen(sp,curArea))return '眼下無法再收養。你把幼獸安置在安全的地方，九十日後可再尋訪。';
    if(Math.random()>=.8)return no+'九十日後可再尋訪。';
    return yes+'\n'+adopt(sp,'尋訪同族幼獸');
  }
  return {id,a:area,w:0,petTrail:sp,fixedReward:1,t:'尋訪幼獸・'+PETS[sp].n+'\n'+scene,
    ch:[{t:action+'（收養把握 80%）',r:()=>finish(true)},{t:'不打擾牠，繼續趕路',r:()=>finish(false)}]};
}
function petTrailRestore(area,id){
  const sp=/^trail:(\w+):\d+$/.exec(id)?.[1];
  if(id!==S.petTrail||!Object.hasOwn(PET_TRAIL,sp)||area?.id!==PET_TRAIL[sp][0]||!Number.isFinite(S.petKnown?.[sp]))return null;
  return petTrailEvent(sp,id);
}
function petTrailDraw(area){
  if(S.petTrail||S.padPend||S.pets?.length>=3)return null;
  const known=petHistory(),now=petDay();
  const list=Object.keys(PET_TRAIL).filter(sp=>Number.isFinite(known[sp])&&now-known[sp]>=PET_WAIT&&petTrailOpen(sp,area));
  if(!list.length||stReady(area).length||Math.random()>=.30)return null;
  const sp=list.length===1?list[0]:list[rnd(0,list.length-1)];
  return petTrailEvent(sp,'trail:'+sp+':'+((S.evN||0)+1));
}
