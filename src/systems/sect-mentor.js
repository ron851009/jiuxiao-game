const inS=sid=>inSect()&&sid0()===sid;
const masterId=()=>inQy()?'shen':SNPC[sid0()]?.m[0];
const hasMasterRaw=()=>inSect()&&!S.org.guest&&(inQy()?S.flags.shen===1:S.flags['m_'+sid0()]===1);
const hasMaster=()=>hasMasterRaw()&&aliveNpc(masterId());
const masterDead=()=>hasMasterRaw()&&!aliveNpc(masterId());
const masterCrisis=()=>{if(!hasMaster())return null;const n=S.npc?.[masterId()];return n?.alive&&n.crisis?n.crisis:null};
