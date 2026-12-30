/* ---------- 靈寵 ---------- */
const PETS={
  snake:{n:'青蛇',t:'戰',f:[['青蛇'],['赤炎蛇','玄冰蛇','幽冥蛇'],['焚天炎蛟','寒霜冰龍','九幽冥龍']],ev:[[{lingzhi:2},{lotus:1},{core2:3}],[{lingzhi:2,core3:2},{lotus:2,core3:2},{star:1,core3:2}]]},
  fox:{n:'雪狐',t:'緣',f:[['雪狐'],['靈狐'],['九尾天狐']],ev:[[{honey:3,ginseng:1}],[{star:1,lotus:1}]]},
  hawk:{n:'雷鷹',t:'戰',f:[['雷鷹'],['紫電雷鷹'],['九天雷鵬']],ev:[[{leimu:2}],[{leimu:3,core3:2}]]},
  turtle:{n:'石龜',t:'守',f:[['石龜'],['玄甲龜'],['玄武靈龜']],ev:[[{iron:4,core2:1}],[{meteor:2,core3:1}]]},
  wolf:{n:'狼崽',t:'戰',f:[['狼崽'],['嘯月狼'],['天狼']],ev:[[{core2:2}],[{core3:2,star:1}]]},
  icejiao:{n:'寒淵冰蛟',t:'戰',rare:1,f:[['幼年冰蛟'],['玄霜冰蛟'],['九霄冰龍']],ev:[[{lotus:1,core2:2}],[{lotus:2,core3:2,star:1}]]}
};
const PLIFE=[40,150,600],PREALM=[0,2,3];
const petN=p=>PETS[p.sp].f[p.st][p.fm||0];
/* V17.6.22 靈寵多隻出戰（乙案，2026-12-18 Ronald 定案）：最多三隻同時出戰，同一類型（戰鬥／守護／機緣）只能帶一隻；
   不同類型的加成都全額生效。勝算、減傷、機緣各取出戰中最高的那一項（不相加）。「靈寵出擊」每場一次，由勝算加成最高的那隻出手。 */
const petType=p=>PETS[p.sp]?.t||'戰';
/* 舊存檔若同類型有兩隻在出戰，只算名單上第一隻 */
const actPets=()=>{const seen=new Set();return (S.pets||[]).filter(p=>p.act&&!seen.has(petType(p))&&seen.add(petType(p)))};
const petFightRaw=p=>PETS[p.sp].t==='戰'?petPow(p):petPow(p)/3;
const actPet=()=>{const L=actPets();return L.length?L.reduce((a,b)=>petFightRaw(b)>petFightRaw(a)?b:a):null};
const petBest=f=>{const L=actPets();return L.length?Math.max(...L.map(f)):0};
const petPow=p=>!p?0:((p.lv||1)*.6+p.st*6)*(PETS[p.sp]?.rare?1.5:1)*(hasT('yuling')?1.5:1)*(inS('yushou')?1.25:1)*(p.loy<30?.5:1);
const petB=()=>Math.round(petBest(petFightRaw));
const petArmRaw=p=>p.sp==='icejiao'?petPow(p)*.5:PETS[p.sp].t==='守'?petPow(p)*1.2:0;
const petArm=()=>Math.round(petBest(petArmRaw));
const petQyRaw=p=>PETS[p.sp].t==='緣'?petPow(p)/200:0;
/* 靈寵提供的額外奇遇封頂 +35 個百分點（只封這一欄，不動地圖與其他加成） */
const PET_QY_CAP=.35;
const petQy=()=>Math.min(PET_QY_CAP,petBest(petQyRaw));
/* 畫面用：每種效果由哪一隻提供、哪些被蓋過（同一效果不相加，只算最高） */
function petEffRows(){const L=actPets();if(!L.length)return [];const row=(lb,f,fmt)=>{const v=L.map(p=>[p,f(p)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);if(!v.length)return null;
    return {lb,top:v[0][0],val:fmt(v[0][1]),skip:v.slice(1).map(([p,x])=>`${petN(p)} ${fmt(x)}`)}};
  return [row('勝算',petFightRaw,x=>`+${Math.round(x)}%`),row('減傷',petArmRaw,x=>`${Math.round(x)}%`),row('奇遇',petQyRaw,x=>`+${+(Math.min(PET_QY_CAP,x)*100).toFixed(1)} 個百分點`)].filter(Boolean)}
function adopt(sp,src){S.pets??=[];if(PETS[sp]?.rare&&S.pets.some(p=>p.sp===sp))return '洞府已有同族靈寵。';if(S.pets.length>=3)return '你的洞府已經養了三隻靈寵，養不下了。';const p={u:'p'+Date.now().toString(36),sp,st:0,fm:0,lv:1,exp:0,loy:60,age:0,fed:S.m,act:!S.pets.some(x=>x.act)};petRemember(sp);S.pets.push(p);log(`收養了一隻${PETS[sp].n}${src?'（'+src+'）':''}。`,'gold');return `你收養了一隻${PETS[sp].n}。（洞府經營・靈寵）`}
function feed(u,id){const p=S.pets?.find(x=>x.u===u);const v={core1:10,core2:30,core3:90,herb:3,honey:4,ginseng:15}[id];if(!p||!v||!has(id))return;take(id);let e=Math.round(v*(hasT('yuling')?1.5:1)*(inS('yushou')?1.5:1));p.exp+=e;p.loy=Math.min(100,p.loy+5);p.fed=S.m;let up=0;while(p.exp>=p.lv*20&&p.lv<20+p.st*10){p.exp-=p.lv*20;p.lv++;up=1}dfMsg=`${petN(p)}吃得很開心。經驗+${e}${up?`，升到 ${p.lv} 級！`:''}`;awaken('yuling',.02,true);ylAfterFeed(p)}
function feedDregs(u){const p=S.pets?.find(x=>x.u===u);if(!p||(S.alch?.dregs||0)<1)return;S.alch.dregs--;let e=Math.round(2*(hasT('yuling')?1.5:1)*(inS('yushou')?1.5:1));p.exp+=e;const prev=p.loy??70;p.loy=Math.min(100,prev+5);p.fed=S.m;let up=0;while(p.exp>=p.lv*20&&p.lv<20+p.st*10){p.exp-=p.lv*20;p.lv++;up=1}dfMsg=`${petN(p)}舔淨了靈藥渣。忠誠+${p.loy-prev}、經驗+${e}${up?`，升到 ${p.lv} 級！`:''}`;ylAfterFeed(p)}
/* V17.6.17：靈寵每隻只留餵養、出戰、更多；全部餵養（靈寵＋活坐騎，先用最便宜的飼料） */
const petOpen=new Set();
const PFEED=['dregs','herb','honey','core1','core2','core3'],MFEED=['herb','honey','core1','core2'];
function petFeedPick(used){const n=k=>k==='dregs'?(S.alch?.dregs||0)-(used?.dregs||0):(S.bag[k]||0)-(used?.[k]||0);return PFEED.find(k=>n(k)>0)||''}
function feedAllPlan(){
  const used={},plan=[],cnt=k=>k==='dregs'?(S.alch?.dregs||0):(S.bag[k]||0);
  for(const p of S.pets||[]){const k=PFEED.find(k=>cnt(k)-(used[k]||0)>0);if(!k)continue;used[k]=(used[k]||0)+1;plan.push({kind:'pet',o:p,k})}
  for(const m of S.mounts||[]){if(!MOUNT[m.k]?.live)continue;const k=MFEED.find(k=>cnt(k)-(used[k]||0)>0);if(!k)continue;used[k]=(used[k]||0)+1;plan.push({kind:'mount',o:m,k})}
  return {plan,used};
}
const feedNm=k=>k==='dregs'?'藥渣':ITEMS[k].n;
function feedAllBtn(){
  const {plan,used}=feedAllPlan(),np=plan.filter(x=>x.kind==='pet').length,nm=plan.length-np;
  const all=(S.pets||[]).length+(S.mounts||[]).filter(m=>MOUNT[m.k]?.live).length;
  if(!plan.length)return `<div class="pick"><button disabled><b>全部餵養</b><small>身上沒有飼料（藥渣、凝露草、靈蜂蜜、妖丹）</small></button></div>`;
  return `<div class="pick"><button class="go" data-m="pfeedall"><b>全部餵養（${np} 隻靈寵${nm?`、${nm} 匹坐騎`:''}）</b><small>每隻餵一次，先用最便宜的：${Object.entries(used).map(([k,n])=>`${feedNm(k)}×${n}`).join('、')}${plan.length<all?`<span class="warn">・飼料不夠，還有 ${all-plan.length} 隻沒得吃</span>`:''}</small></button></div>`;
}
function feedAll(){
  const {plan}=feedAllPlan();const done=[];
  for(const x of plan){if(x.kind==='pet'){if(x.k==='dregs')feedDregs(x.o.u);else feed(x.o.u,x.k);done.push(petN(x.o))}else{mFeed(x.o.u,x.k);done.push(MOUNT[x.o.k].n)}}
  if(done.length){dfMsg=`全部餵過一次：${done.join('、')}。`;log(`餵養了${done.join('、')}。`,'dim')}
}
