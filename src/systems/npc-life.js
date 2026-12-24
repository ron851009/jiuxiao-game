function npcYear(quiet){
  npcInit();
  const moRisk=moOn()?2.4:1,curM=hasMaster()?masterId():null;
  for(const [id,n] of Object.entries(S.npc)){
    if(!n.alive)continue;const nm=NPC[id]?.n||id,isCurM=id===curM;n.age++;n.st=n.st||0;n.inj=n.inj||0;
    if(n.crisis){if(S.m>=n.crisis.dl)masterCrisisFail(id,'逾期未救');continue}
    if(n.st===1){n.inj--;if(n.inj<=0){n.st=0;n.inj=0;if(!quiet)news(`${nm}的傷勢漸漸痊癒了。`,id)}}
    if(n.age>NLIFE[n.rl]){n.alive=0;n.st=0;n.inj=0;news(`${nm}壽元已盡，坐化了。`,id);if(!quiet)log(`【故人】${nm}壽元已盡，坐化了。`,'red');npcDeath(id);continue}
    if(isCurM&&!quiet&&S.m>=(n.crisisCD||0)&&Math.random()<.018*moRisk){startMasterCrisis(id,quiet);continue}
    if(n.st===0&&n.rl<5){
      if(Math.random()<n.tal*.06/(n.rl+1)){n.rl++;if(!quiet){news(`${nm}突破到了${REALMS[n.rl].n}期。`,id);log(`【故人】${nm}突破到了${REALMS[n.rl].n}期。`,'gold');if(favGet(id)>=50&&S.dead!==true){const g=['ginseng','core2','core3','star'][Math.min(3,n.rl-1)];give(g);news(`${nm}托人給你捎來一份賀禮：${ITEMS[g].n}。`,id)}}}
      else if(n.rl>=1&&Math.random()<.015*moRisk){
        if(Math.random()<.12){n.st=2;n.inj=0;news(`${nm}衝關反噬，道基受損，修為停滯。`,id);if(!quiet)log(`【故人】${nm}衝關反噬，道基受損，若無靈藥恐難再進境。`,'red')}
        else{n.st=1;n.inj=rnd(2,5);news(`${nm}${moOn()?'在魔潮中力戰負傷':'歷練遇險，身受重傷'}。`,id);if(!quiet)log(`【故人】${nm}${moOn()?'在魔潮中力戰負傷':'在外遇險身受重傷'}${h2Quiet()?(isCurM?'，可至宗門頁送丹相救':''):'，可至人際頁送丹相救'}。`,'red')}
      }
    }
    if(n.st===1&&!isCurM&&Math.random()<.04*moRisk){
      if(Math.random()<.5){n.st=2;n.inj=0;news(`${nm}舊傷惡化，道基受損，從此難以進境。`,id);if(!quiet)log(`【故人】${nm}舊傷惡化，道基受損。`,'red')}
      else{n.alive=0;n.st=0;n.inj=0;news(`${nm}傷重不治，隕落了。`,id);if(!quiet)log(`【故人】${nm}傷重不治，隕落了。`,'red');npcDeath(id);continue}
    }
    if(!isCurM&&Math.random()<.0035*moRisk){n.alive=0;n.st=0;n.inj=0;news(`${nm}${moOn()?'在九幽魔潮中戰死隕落了':'在一場爭鬥中隕落了'}。`,id);if(!quiet)log(`【故人】${nm}${moOn()?'在九幽魔潮中戰死隕落了':'在一場爭鬥中隕落了'}。`,'red');npcDeath(id);continue}
    if(!quiet&&n.st===0&&Math.random()<.035)news([`${nm}收了一個徒弟。`,`${nm}在秘境裡得了一件寶物。`,`${nm}閉了一次長關。`,`聽說${nm}最近在四處遊歷。`,`${nm}和人結了仇，打了一場。`][rnd(0,4)],id);
  }
}
function npcDeath(id){if(S.dao?.id===id)daoLoss(id,'death')}
const npcSt=id=>S.npc?.[id];
for(const id of Object.keys(NSIM)){if(!NPC[id])continue;const d0=NPC[id].dead,r0=NPC[id].role;NPC[id].dead=()=>d0()||S.npc?.[id]?.alive===0;NPC[id].role=()=>{const n=S.npc?.[id];return r0()+(n?(n.alive?`・${REALMS[n.rl].n}期${n.crisis?'・劫難危殆':n.st===1?'・重傷':n.st===2?'・道基受損':''}`:'・已故'):'')}}
