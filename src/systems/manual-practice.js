const gfCh=()=>S.gfp?.[S.gf]||1;
const gfStat=k=>{const g=GF[S.gf||'tuna'];return Math.round((g[k]||0)*[0,.5,.75,1][gfCh()]*(S.realm>gfMaxR(S.gf||'tuna')?.5:1))+(k==='abs'&&hasT('tuna')?5:0)};
function learnGf(id,ch=1){if(onEarth()&&GF[id]?.gr>3){const alt=pickGf(5);if(!alt)return;id=alt}S.gfs??=['tuna'];S.gfp??={};if(!S.gfs.includes(id))S.gfs.push(id);S.gfp[id]=Math.max(S.gfp[id]||0,ch);if(!S.gf||S.gf==='tuna')S.gf=id}
const canwuNeed=()=>GF[S.gf].req+gfCh();
const canwuRate=()=>Math.round(Math.min(.95,.4+S.wx*.05+(hasT('tuna')?.2:0)+(S.mtb||0)/100)*100);
function canwu(){
  if(S.gf==='tuna'||gfCh()>=3||!canwuOk())return;
  for(let i=0;i<6;i++)if(!passMonth())return;
  const cwOk=Math.random()*100<canwuRate();S.mtb=0;
  if(cwOk){S.gfp[S.gf]++;log(`閉關參悟半年，《${GF[S.gf].n}》${CHN[gfCh()]}大成。`,'gold');awaken('tuna',.2,true)}
  else log(`閉關參悟《${GF[S.gf].n}》半年，始終不得其門。`,'dim');
}
function evolve(i){
  const e=EVO[i];if(onEarth()&&GF[e.to].gr>3||!e.from.includes(S.gf)||gfCh()<3||S.realm<e.realm||(e.ok&&!e.ok())||!Object.entries(e.need).every(([k,n])=>has(k,n)))return;
  for(const [k,n] of Object.entries(e.need))take(k,n);
  const from=GF[S.gf].n;learnGf(e.to,1);S.gf=e.to;
  log(`功法進化：${e.d}，《${from}》化為${GRADE[GF[e.to].gr]}階《${GF[e.to].n}》上篇，可修至${rn(gfMaxR(e.to))}期。`,'gold');
}
