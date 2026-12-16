const DAN=['下品','中品','上品','九轉'],DANM=[.9,1,1.15,1.4];
function danQuality(){
  const sc=Math.max(0,S.xj-60)/4+(S.wx-5)*2+(S.gg-5)*1.5+Math.min(S.base||0,10)+(S.jcd?6:0)+rnd(-10,10);
  return sc>=33?3:sc>=18?2:sc>=0?1:0;
}
const goodEcho=()=>((S.flags?.dog||0)>=2||!!S.flags?.discount);
const demonChance=()=>Math.round(clamp(60+(S.qx?Math.round(10*S.qx):0)+clamp((S.karma||0)*4,-20,20)+(S.xj-50)/2+(S.dh||0)+(dragonN()>=3?Math.round(5*dragonMul()):0)+(xsN('xh')>=3?5:0)-(S.demon||0)*15+modN('心')*5+(inS('hanyue')?10:0)+(inS('zhengyi')?10:0)+(goodEcho()?5:0)-(S.gf==='xuesha'?10:0)-(isEvil()?10:0)-(S.race==='mo'&&!hasT('kongmo')?5:0),10,95));
