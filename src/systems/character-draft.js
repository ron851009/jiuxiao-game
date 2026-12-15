let inherit=null,creating=false,pickSex='m',rollCount=0;
const MAX_ROLLS=Infinity;
function draftSnapshot(){return {creating:true,mark:inherit,draft,rollCount,pickSex,pickRace,pendW};}
function persistDraft(){if(creating)try{const n=$('nmIn');if(n)draft.name=n.value;localStorage.setItem(DRAFT_KEY,JSON.stringify(draftSnapshot()))}catch(e){}}
function clearDraft(){try{localStorage.removeItem(DRAFT_KEY)}catch(e){}}
function restoreDraft(d){
  if(!d?.creating||!d.draft?.root||!Number.isInteger(d.rollCount)||d.rollCount<1||d.rollCount>MAX_ROLLS)return false;
  draft=d.draft;rollCount=d.rollCount;pickSex=d.pickSex==='f'?'f':'m';pickRace=RACE[d.pickRace]?d.pickRace:'ren';pendW=d.pendW||null;
  creation(d.mark,true);return true;
}
