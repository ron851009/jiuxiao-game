function restoreTour(pending,retry=true){
  if(!pending)return;
  const restoreEvOrBattle=(ev,battle)=>{
    if(battle&&Number.isInteger(battle.j)&&ev.ch[battle.j]&&Array.isArray(battle.log)&&battle.intent){BT=battle;renderBattle()}
    else renderEvent();
  };
  if(pending.area==='wt'&&(pending.event||'').startsWith('wt_')&&(WT_PACKS[pending.event.slice(3)]||WT_CASES[pending.event.slice(3)])){
    const k=pending.event.slice(3),a=wtAccOf(k);
    if(!a||a.st===2||S.m>=a.m0+2)return;
    curArea={id:'wt',n:'江湖委託・'+WT_LOC[wtDef(k).loc]};
    curEv=wtEvent(a,wtDef(k));curEl='';touring=false;
    restoreEvOrBattle(curEv,pending.battle);return;
  }
  if(typeof pending.event==='string'&&pending.event.startsWith('gd:')){queueMicrotask(()=>gdRestore(pending));return}// 守關者的資料排在後面才載入
  if(pending.kind==='trial'){
    const ev=TRIAL.find(e=>e.id===pending.event);
    if(!ev)return;
    cgSt=pending.cgSt||null;
    curArea={n:pending.areaN||'閉關・心境試煉',trial:1};
    curEv=ev;curEl='';touring=false;
    restoreEvOrBattle(ev,pending.battle);return;
  }
  if(pending.kind==='dabi'){
    if(!S.org?.db||S.org.db.done)return;
    dabiRound();
    if(pending.battle&&curEv)restoreEvOrBattle(curEv,pending.battle);
    return;
  }
  if(pending.kind==='org'){
    const ev=EVENTS.find(e=>e.id===pending.event);
    if(!S.org||!ev||!eventCastAlive(ev))return;
    const entry=pending.task&&S.org.board?.L?.[pending.task.i];
    if(pending.task&&(!entry||entry.st||entry.e!==ev.id))return;
    curTask=pending.task?{...pending.task,entry}:null;
    curArea={id:'org',n:pending.areaN||sectN(),org:1};
    curEv=ev;curEl=ev.beast?.el||ev.el||'';touring=false;
    // 開機時戰鬥勝算與裝備公式尚未註冊。立即保留本場，再等腳本載完重畫原選項。
    if(pending.task){
      const owner=S,task=curTask;
      queueMicrotask(()=>{if(S===owner&&curTask===task&&curEv===ev&&!S.dead)restoreEvOrBattle(ev,pending.battle)});
    }else restoreEvOrBattle(ev,pending.battle);
    return;
  }
  const isTour=pending.kind?pending.kind==='tour':(pending.tour!==undefined?!!pending.tour:true);
  const baseArea=(isTour?TOURS:AREAS).find(a=>a.id===pending.area),ev=petTrailRestore(baseArea,pending.event)||(baseArea&&typeof pending.event==='string'&&pending.event.startsWith('wn:')?wnEvent(baseArea,pending.event.slice(3)):EVENTS.find(e=>e.id===pending.event));
  // 仙寶和分境事件在讀檔之後才註冊。等本頁腳本完成再找一次，不能重抽，也不能覆蓋換槽後的行程。
  if(baseArea&&!ev&&retry){
    const owner=S;
    queueMicrotask(()=>{if(S===owner&&!curEv&&!S.dead)restoreTour(pending,false)});
    return;
  }
  if(!baseArea||!ev||!eventCastAlive(ev)||tripSettled(baseArea,ev))return;
  if(isTour&&(!Number.isFinite(pending.days)||!Number.isFinite(pending.mind)))return;
  curArea=pending.areaN?{...baseArea,n:pending.areaN}:baseArea;
  curEv=ev;curEl=ev.beast?.el||ev.el||'';
  touring=isTour;
  if(isTour){tripDays=pending.days;tripClock0=pending.clock0??(practiceClock()-pending.days);tripXj=pending.mind}
  restoreEvOrBattle(ev,pending.battle);
}
