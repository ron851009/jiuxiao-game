const ALV=[0,5,15,35,70,140],ATITLE=['丹道學徒','一品丹師','二品丹師','三品丹師','四品丹師','五品丹師'];
const alchLv=()=>{const x=S.alch?.xp||0;let l=0;ALV.forEach((v,i)=>{if(x>=v)l=i});return l};
const RECIPES=[
  {id:'qi',lv:0,t:0,mat:{herb:2}},
  {id:'calm',lv:0,t:0,mat:{herb:2,honey:2,core1:1}},
  {id:'heal',lv:0,t:0,mat:{herb:1,core1:1}},
  {id:'pei',lv:1,t:1,mat:{ginseng:1,herb:2,core1:1}},
  {id:'zjd',lv:1,t:1,mat:{ginseng:1,core2:1,herb:2}},
  {id:'jcd',lv:2,t:2,mat:{lotus:1,ginseng:1,core2:1}},
  {id:'nyd',lv:2,t:2,mat:{core3:1,ginseng:1,core2:1}},
  {id:'dhd',lv:3,t:3,mat:{star:2,lotus:1,core3:1,honey:2}},
  {id:'yyd',lv:3,t:3,mat:{lotus:1,core3:2,ginseng:2,star:1}}
];
const alchRate=r=>Math.round(clamp(55+(alchLv()-r.t)*12+(S.wx-5)*2-(hurt()?10:0)+(hasT('alch')?15:0)+(inS('baihua')?12:0)+(inS('shihun')?8:0)+ssCraftB()+gfStat('cap')+dingB()+lwB('craft')+fuseB('alch'),10,95));
const hasMat=r=>Object.entries(r.mat).every(([k,n])=>has(k,n));
let brewMsg='',alSel=0;
function brew(i){
  const r=RECIPES[i];if(!r||r.cure||rLock(r)||!hasMat(r))return;
  notes=[];
  for(const [k,n] of Object.entries(r.mat))take(k,n);
  const p=alchRate(r),before=alchLv();
  if(!passMonth())return;
  S.alch.xp+=inS('baihua')?2:1;
  let t,k='';
  if(Math.random()*100<p){const n=Math.random()<.15?2:1;give(r.id,n);S.alch.xp+=1;(S.cnt??={}).brew=(S.cnt.brew||0)+1;t=`開爐成丹，得${ITEMS[r.id].n}${n>1?'兩枚，丹成雙！':'一枚。'}`;k='gold';t+=awaken('alch',.04,true)}
  else{S.alch.dregs=(S.alch.dregs||0)+1;t='火候失控，炸爐了，材料盡毀。收集到 1 份靈藥渣。';k='red';if(Math.random()<.3){wound(2);t+='你被爐火灼傷。'}}
  if(alchLv()>before){t+=`丹道精進，晉為${ATITLE[alchLv()]}！`;k='gold'}
  log(`煉丹一月：${t}`,k);brewMsg=t;
}
