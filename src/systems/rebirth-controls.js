  if(m==='reroll'){if(!creating||rollCount>=MAX_ROLLS)return;rollCount++;const n=$('nmIn').value;draft=applyMark(newChar(n));draft.sex=pickSex;draft.race=pickRace;S=draft;showRoll();render();persistDraft()}
  if(m==='introok'){const f=introNext;introNext=null;if(f)f();return}
  if(m==='new'){pendW=null;closeModal();creation()}
  if(m==='reborn'){const mk=S.mark;pendW=worldSnap();closeModal();creation(mk)}
