const OH2={
  otask:()=>{teamSel=[];boardModal()},
  otk:(id,i)=>{teamSel=[];taskDetail(i)},
  otm:id=>{if(teamSel.includes(id))teamSel=teamSel.filter(x=>x!==id);else if(teamSel.length<3)teamSel.push(id);taskDetail(S._ti)},
  ogo:(id,i)=>{acceptTask(i);if(!S.dead){save();render()}},
  ostory:id=>{const e=EVENTS.find(x=>x.id===id);if(!e||!okEv(e))return boardModal();const started=practiceClock();if(!passMonth())return;if(!S.org){orgModal();return}if(!okEv(e)){boardModal();return}showEvent({id:'org',n:sectN(),org:1,storyStart:started},e);if(!S.dead){save();render()}},
  ojoin:id=>{if(id==='acad'){if(S.realm<1||S.stones<acadFee())return;S.stones-=acadFee();joinAcad()}else if(id==='guest'){if(!S.flags.sectInvite||S.flags.traitor)return;joinSect(1,'qingyun')}else if(SECTS[id]&&sectOk2(id))joinSect(0,id);save();render()}
};
Object.assign(OH,OH2);
