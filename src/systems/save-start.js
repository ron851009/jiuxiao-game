function start(d){
  if(restoreDraft(d))return;
  if(d&&d.creating){creation(d.mark);return}
  if(!(d&&d.S)){try{const j=localStorage.getItem(DRAFT_KEY);if(j&&restoreDraft(JSON.parse(j)))return}catch(e){}}
  initSlots();
  if(d&&d.S&&Array.isArray(d.S.log))S=d.S;
  else{S=readSlotData(curSlot);if(!S){for(let k=1;k<=SLOT_MAX;k++){const o=readSlotData(k);if(o){setCurSlot(k);S=o;break}}}}
  if(!S||S.v!==1){S=null;introThen(()=>creation());return}
  if(!S.sky?.at&&!S.dead&&S.realm<=3){
    if(S.pendingTour||S.pendingTrib)S.deferSeal=1;
    else{earthSeal(S);delete S.deferSeal}
  }
  if(S.sky?.at&&!S.dead){curEv=curArea=BT=TB=curTask=cgSt=null;touring=false;TB=S.pendingTrib||null;delete S.pendingTrib;
    queueMicrotask(()=>{render();if(TB)renderTrib()});return}
  if(S.ins>40)S.ins=40;
  if(!S.dead){petHistory();if(S.petTrail&&S.petTrail!==S.pendingTour?.event)delete S.petTrail}
  // 在拆出待續行程前保存舊檔第一次確認的遊戲日，避免重開重算。
  if(!S.dead&&S.flags&&visitSync())writeSlot(curSlot,S);
  const pendingTrib=S.pendingTrib;delete S.pendingTrib;
  const pendingTour=S.pendingTour;delete S.pendingTour;settleDog();
  curEv=curArea=BT=TB=curTask=cgSt=null;curEl='';touring=false;notes=[];
  delete S.challenge;if(S.title==='逆天改命')delete S.title;if(S.dead)normalizeMark();
  S.stones??=20;S.sex??='m';if(S.org?.t==='sect')S.org.sid??='qingyun';S.flags??={};if(S.flags.expelled||S.flags.leftSect){(S.flags.ban??={}).qingyun=1;delete S.flags.expelled;delete S.flags.leftSect}if(S.flags.traitor)S.flags.trSect??='qingyun';S.bag??={};S.flags??={};S.lifeB??=0;S.karma??=0;S.quests??=[];S.qdone??={};S.fame??=0;S.alch??={xp:0};S.tal??={xp:0,runes:[],known:[],book:0};S.talent??=[];S.gf??='tuna';S.gfs??=['tuna'];S.gfp??={tuna:1};S.arts??=[];S.eq??={};S.qi??={xp:0};
  if(!S.fav){S.fav={};for(const [id,p] of Object.entries(NPC))if(p.met())S.fav[id]=p.base()}S.giftCD??={};
  if(S.gongfa){learnGf(S.gongfa.n==='星衍訣'?'xingyan':'guiyuan',3);S.gf=S.gongfa.n==='星衍訣'?'xingyan':'guiyuan';delete S.gongfa}
  const rr=ROOTS.find(x=>x.n===S.root.n);if(rr)S.root.c=rr.c;
  S.recent=(S.recent||[]).filter(x=>typeof x==='string');if(S.org?.board?.L?.some(t=>!EVENTS.some(e=>e.id===t.e)))delete S.org.board;
  const tideEnded=!S.dead&&settleMo();
  render();
  if(S.dead)deathModal();
  else if(!blocked()){if(pendingTrib&&Number.isInteger(pendingTrib.n)&&pendingTrib.n>=0&&pendingTrib.n<(S&&S.realm>=5?TRIB5:TRIB).length&&Number.isFinite(pendingTrib.hp)&&Number.isFinite(pendingTrib.mp)){TB=pendingTrib;renderTrib();}else if(pendingTour)restoreTour(pendingTour);else if(S.storyFollow)continueStory();}
  if(tideEnded)save();
}
