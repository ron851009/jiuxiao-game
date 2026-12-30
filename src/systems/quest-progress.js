function getJy(){
  S.world??={lives:[]};
  S.world.jy??={act:0,clues:[],ending:null};
  return S.world.jy;
}
function getEndings(){
  const set=new Set(S.world?.endings||[]);
  try{const raw=localStorage.getItem(MQ_END_KEY);if(raw)for(const x of JSON.parse(raw))set.add(x)}catch(e){}
  return [...set];
}
function saveEnding(id){
  const list=getEndings();
  if(!list.includes(id))list.push(id);
  S.world??={lives:[]};S.world.endings=list;
  try{localStorage.setItem(MQ_END_KEY,JSON.stringify(list))}catch(e){}
}
const GD_STEPS=[];// 守關者首勝，內容在 guardians.js
function xtClaimed(){return S.flags.xt||(S.flags.xt={})}
const xtUnlocked=st=>S.realm>=(st.req||0);
function xtClaimable(){const cl=xtClaimed();return [...XIANTU_STEPS,...GD_STEPS].filter(st=>!cl[st.id]&&xtUnlocked(st)&&st.ok())}
function xtCurrent(){const cl=xtClaimed();return XIANTU_STEPS.find(st=>!cl[st.id]&&xtUnlocked(st))||XIANTU_STEPS.find(st=>!cl[st.id])||null}
function jyPeak(){return S.realm>3||S.realm===3&&lastStage()}
function jyFinaleReady(){const jy=getJy();return !S.sky?.top&&jy.act>=3&&!jy.ending&&!S.flags?.jyEnd&&jyPeak()}
