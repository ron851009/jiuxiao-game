function startMasterCrisis(id,quiet){
  const n=S.npc?.[id];if(!n||!n.alive||n.crisis)return false;
  const sid=sid0(),cfg=MASTER_CRISIS[sid]||MASTER_CRISIS.qingyun,nm=NPC[id]?.n||id;
  n.crisis={sid,dl:S.m+18,started:S.m};
  news(`【危殆】${nm}遭遇死劫（${cfg.title}），命懸一線！`,id);
  if(!quiet){
    log(`【緊急】師尊${nm}遭遇死劫（${cfg.title}）！請於 18 個月內前往宗門頁救援，否則師尊恐將隕落。`,'red');
    S.wake=1;
  }
  return true;
}
function checkMasterCrisis(){
  if(!S.npc)return;
  for(const [id,n] of Object.entries(S.npc)){
    if(n.alive&&n.crisis&&S.m>=n.crisis.dl){
      masterCrisisFail(id,'逾期未救');
    }
  }
}
function masterCrisisWin(id,note){
  const n=S.npc?.[id];if(!n)return '';
  const sid=n.crisis?.sid||sid0(),cfg=MASTER_CRISIS[sid]||MASTER_CRISIS.qingyun,nm=NPC[id]?.n||id;
  n.crisis=null;n.crisisCD=S.m+360;n.st=1;n.inj=3;
  favAdd(id,30);S.ins=(S.ins||0)+6;
  let extra='';
  if(cfg.evil){extra=gain(220);S.fame=(S.fame||0)+1;extra+='名聲+1。'}
  else{S.karma=(S.karma||0)+3;goodDeed();extra=gain(150)+'功德+3。'}
  news(`你在危急關頭救下了${nm}，師徒情誼更深一層。`,id);
  log(`【救師成功】你救下了師尊${nm}！師尊暫轉重傷休養（可至${h2Quiet()?'宗門':'人際'}頁送丹加速痊癒），好感+30、師恩難忘（下次衝關+6%）。`,'gold');
  return `${note}\n師尊${nm}脫離死劫，暫轉為重傷休養（可至${h2Quiet()?'宗門':'人際'}頁送丹相救）。好感+30，師恩難忘（下次衝關+6%）。${extra}`;
}
function masterCrisisFail(id,reason){
  const n=S.npc?.[id];if(!n||!n.alive)return '';
  const sid=n.crisis?.sid||sid0(),nm=NPC[id]?.n||id,hiFav=favGet(id)>=40;
  n.crisis=null;n.alive=0;n.st=0;n.inj=0;
  let leg='';
  if(hiFav){
    const mat=SECTS[sid]?.mat?.[1]||'star';
    give(mat,1);S.ins=(S.ins||0)+5;
    leg=`臨終前，${nm}將畢生感悟渡入你神識，並留下${ITEMS[mat].n}×1（下次衝關+5%）。`;
  }
  news(`${nm}未能熬過死劫（${reason}），隕落了。`,id);
  log(`【噩耗】師尊${nm}未能熬過死劫（${reason}），就此隕落。${leg}`,'red');
  npcDeath(id);
  return `師尊${nm}終究未能熬過此劫，在你眼前化光散去。「為師……只能陪你走到這裡了。」${leg}`;
}
