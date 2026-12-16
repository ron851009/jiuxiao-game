const NSIM={lin:[1,28,.6],su:[1,26,.55],lian:[0,14,.4],qin:[2,40,.6],han:[2,44,.5],lu:[3,85,.65],xu:[1,20,.6],ying:[3,120,.7],huamian:[2,80,.5],mowen:[2,95,.45],guyan:[1,22,.55],helian:[2,35,.6],yuejian:[2,70,.6],aman:[1,19,.5],fangcun:[2,50,.5],xieqx:[2,45,.55],hongxiao:[1,20,.5],wuming:[2,40,.5],shen:[4,900,.4],lingjue:[4,800,.4],huapo:[4,1100,.3],fuqian:[4,700,.4],lieyang:[4,600,.4],lengshuang:[4,900,.4],xiongda:[4,480,.4],qitian:[4,650,.4],laojiu:[4,520,.35],xuanzhen:[4,850,.4],tuqian:[4,700,.4],guishi:[4,1000,.4]};
const NLIFE=[80,120,250,600,1500,5000];
function npcInit(){S.npc??={};for(const [id,[rl,age,tal]] of Object.entries(NSIM)){if(!S.npc[id]&&NPC[id]?.met())S.npc[id]={rl,age,tal,alive:1,st:0,inj:0}}}
function news(t,id,m=S.m){
  const entries=S.news??=[];
  const next=entries.findIndex(entry=>entry.m<=m);
  entries.splice(next<0?entries.length:next,0,{m,t,id});
  if(entries.length>40)entries.length=40;
}
function npcRescue(arg,isCure){
  const [id,k]=arg.split(':'),n=S.npc?.[id];
  if(!n||!n.alive||!has(k))return;
  if(isCure){if(n.st!==2||!['fruit','lotus','shenyu'].includes(k))return}
  else{if(n.st!==1||!['heal','shenyu'].includes(k))return}
  take(k);n.st=0;n.inj=0;
  const fv=isCure?30:(k==='shenyu'?25:18),km=isCure||k==='shenyu'?2:1;
  favAdd(id,fv);S.karma=(S.karma||0)+km;goodDeed();
  const nm=NPC[id]?.n||id;
  news(`你送去${ITEMS[k].n}，${isCure?'助其重續道基':'助其療傷痊癒'}。`,id);
  log(`你托人將${ITEMS[k].n}送給${nm}，${isCure?'修復了其受損的道基':'治好了對方的重傷'}。好感+${fv}、功德+${km}。`,'gold');
}
