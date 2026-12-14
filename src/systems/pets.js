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
const actPet=()=>(S.pets||[]).find(p=>p.act);
const petPow=p=>!p?0:(p.lv*.6+p.st*6)*(PETS[p.sp]?.rare?1.5:1)*(hasT('yuling')?1.5:1)*(inS('yushou')?1.25:1)*(p.loy<30?.5:1);
const petB=()=>{const p=actPet();return p&&PETS[p.sp].t==='戰'?Math.round(petPow(p)):p?Math.round(petPow(p)/3):0};
const petArm=()=>{const p=actPet();if(!p)return 0;if(p.sp==='icejiao')return Math.round(petPow(p)*.5);return PETS[p.sp].t==='守'?Math.round(petPow(p)*1.2):0};
const petQy=()=>{const p=actPet();return p&&PETS[p.sp].t==='緣'?petPow(p)/200:0};
function adopt(sp,src){S.pets??=[];if(S.pets.length>=3)return '你的洞府已經養了三隻靈寵，養不下了。';const p={u:'p'+Date.now().toString(36),sp,st:0,fm:0,lv:1,exp:0,loy:60,age:0,fed:S.m,act:!S.pets.some(x=>x.act)};S.pets.push(p);log(`收養了一隻${PETS[sp].n}${src?'（'+src+'）':''}。`,'gold');return `你收養了一隻${PETS[sp].n}。（洞府經營・靈寵）`}
function feed(u,id){const p=S.pets?.find(x=>x.u===u);const v={core1:10,core2:30,core3:90,herb:3,honey:4,ginseng:15}[id];if(!p||!v||!has(id))return;take(id);let e=Math.round(v*(hasT('yuling')?1.5:1)*(inS('yushou')?1.5:1));p.exp+=e;p.loy=Math.min(100,p.loy+5);p.fed=S.m;let up=0;while(p.exp>=p.lv*20&&p.lv<20+p.st*10){p.exp-=p.lv*20;p.lv++;up=1}dfMsg=`${petN(p)}吃得很開心。經驗+${e}${up?`，升到 ${p.lv} 級！`:''}`;awaken('yuling',.02,true);ylAfterFeed(p)}
function feedDregs(u){const p=S.pets?.find(x=>x.u===u);if(!p||(S.alch?.dregs||0)<1)return;S.alch.dregs--;let e=Math.round(2*(hasT('yuling')?1.5:1)*(inS('yushou')?1.5:1));p.exp+=e;const prev=p.loy??70;p.loy=Math.min(100,prev+5);p.fed=S.m;let up=0;while(p.exp>=p.lv*20&&p.lv<20+p.st*10){p.exp-=p.lv*20;p.lv++;up=1}dfMsg=`${petN(p)}舔淨了靈藥渣。忠誠+${p.loy-prev}、經驗+${e}${up?`，升到 ${p.lv} 級！`:''}`;ylAfterFeed(p)}
