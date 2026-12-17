const DUES_ST=3;
const duesShort=()=>Math.max(0,quota()-(S.org?.paid||0)-(S.org?.c||0)-Math.floor((S.stones||0)/DUES_ST));
function orgMonth(){
  if(!inSect()||S.org.guest||S.m-S.org.m0<9||(S.org.pre||0)>0)return;
  const mo=S.m%12;
  // 年底結算在 S.m%12===0 且入宗滿 12 個月時才執行；這次年底不結算就不警告
  if(S.m-mo+12-S.org.m0<12)return;
  if(mo>=9&&duesShort()>0&&S.org.warnY!==year()*100+mo){
    S.org.warnY=year()*100+mo;
    log(`執事堂傳訊：今年年貢還差 ${duesShort()}，帳上的貢獻與靈石都不夠補。再過 ${12-mo} 個月就要結算，繳不足會被記過（已扣的不退）。`,'red');
    // 同一個繳納年度最多叫醒一次
    if(secluding&&S.org.wakeY!==year()){S.org.wakeY=year();S.wake='dues'}
  }
}
