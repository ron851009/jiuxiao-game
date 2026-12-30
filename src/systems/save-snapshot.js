function gameSnapshot(){
  if(!S||S.dead)return S;
  visitSync();
  if(S.flags?.xtPrep&&XIANTU_STEPS.find(x=>x.id==="xt3b").ok())delete S.flags.xtPrep;
  if(TB&&Number.isInteger(TB.n)&&TB.n>=0&&TB.n<tribL().length)return {...S,pendingTrib:TB};
  if(!curArea||!curEv){
    if(S.deferSeal&&!S.sky?.at&&!BT){
      earthSeal(S);delete S.deferSeal
    }
    return S
  }
  if(curArea.trial)return {...S,pendingTour:{kind:'trial',areaN:curArea.n,event:curEv.id,cgSt,battle:BT}};
  if(curArea.dabi)return {...S,pendingTour:{kind:'dabi',areaN:curArea.n,battle:BT}};
  if(curArea.org){
    const task=curTask?{i:curTask.i,started:curTask.started,d:curTask.d,lv:curTask.lv,cm:curTask.cm,tb:curTask.tb,team:curTask.team,mates:curTask.mates}:null;
    return {...S,pendingTour:{kind:'org',areaN:curArea.n,event:curEv.id,task,battle:BT}};
  }
  const isTour=!!(touring&&curArea.tour);
  const pendingTour={kind:isTour?'tour':'area',area:curArea.id,areaN:curArea.n,tour:isTour,event:curEv.id,days:isTour?tripDays:0,clock0:isTour?tripClock0:0,mind:isTour?tripXj:S.xj,battle:BT};
  return {...S,pendingTour};
}
