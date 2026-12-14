const DUES_ST=3;
const duesShort=()=>Math.max(0,quota()-(S.org?.paid||0)-(S.org?.c||0)-Math.floor((S.stones||0)/DUES_ST));
function orgMonth(){
  if(!inSect()||S.org.guest||S.m-S.org.m0<9||(S.org.pre||0)>0)return;
  const mo=S.m%12;
  if(mo>=9&&duesShort()>0&&S.org.warnY!==year()*100+mo){
    S.org.warnY=year()*100+mo;
    log(`執事堂傳訊：今年年貢還差 ${duesShort()}，帳上的貢獻與靈石都不夠補。再過 ${12-mo} 個月就要結算，繳不足會被記過。`,'red');
    if(secluding)S.wake='dues';
  }
}
