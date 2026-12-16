function applyWorld(){
  if(!pendW)return;const W=pendW;pendW=null;
  const gap=rnd(10,40);S.m=W.m+gap*12;S.npc=W.npc||{};S.news=W.news||[];S.mo=W.mo;S.world={lives:W.lives,jy:W.jy||{act:0,clues:[],ending:null},endings:W.endings||[]};
  if(S.mo)moTick();
  for(let i=0;i<gap;i++)npcYear(true);
  const dead=Object.entries(S.npc).filter(([id,n])=>!n.alive).map(([id])=>NPC[id]?.n).filter(Boolean);
  log(`距離前世坐化，已經過了${gap}年。${dead.length?`你前世認識的人裡，${dead.slice(0,4).join('、')}${dead.length>4?'等人':''}已經不在了。`:''}`,'dim');
}
const prevLife=()=>S.world?.lives?.[S.world.lives.length-1];
