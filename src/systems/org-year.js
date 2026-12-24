function orgYear(){duesE=S.m;try{return orgYear0()}finally{duesE=null}}
function orgYear0(){
  if(inSect()&&!S.org.guest){
    if(S.m-S.org.m0<12)return;
    const q=quota();let paid=S.org.paid||0;
    /* 核心弟子以上免繳：不扣、不記過、不用掉預繳；當年已繳的不退 */
    if(q<=0){S.org.paidAll=(S.org.paidAll||0)+paid;S.org.paid=0;S.org.strike=0;log(`年底結算：${rankName()}免繳年貢。${paid?`今年升核心前已繳的 ${paid} 不退。`:''}${S.org.pre?`預繳的 ${S.org.pre} 年沒有用掉，可到執事堂取消報備退回。`:''}`,'dim');return}
    /* 逐年一本帳：這個年底有預繳就用那一筆（今年手動已繳的部分一起算進今年），其他年份的預繳不動 */
    duesLedger();
    if(S.org.preE[0]===S.m){const a=S.org.preL[0];S.org.preE.shift();S.org.preL.shift();S.org.preS?.shift();S.org.pre=S.org.preE.length;S.org.preSt=(S.org.preS||[]).reduce((x,y)=>x+y,0);
      S.org.paidAll=(S.org.paidAll||0)+paid+a;S.org.paid=0;S.org.strike=0;
      log(`年底結算：今年年貢${q}由閉關報備的預繳抵扣${paid?`（手動已繳 ${paid}＋預繳 ${a}）`:''}${duesHalf(S.m)?'（新弟子半價）':''}。${S.org.pre?`還可抵 ${S.org.pre} 年。`:'預繳的年貢用完了，明年起要照常繳納。'}`,'dim');return}
    if(paid>=q&&(S.org.pre||0)>0)log(`年底結算：今年年貢已經手動繳清，預繳的 ${S.org.pre} 年留給之後的年份。`,'dim');
    const by=[];if(paid>0)by.push(`先前已繳 ${paid}`);
    if(paid<q){const rem=q-paid,d=Math.min(rem,S.org.c);if(d>0){S.org.c-=d;paid+=d;by.push(`貢獻 ${d}`)}}
    if(paid<q){const rem=q-paid,d=Math.min(rem,Math.floor((S.stones||0)/DUES_ST));if(d>0){S.stones-=d*DUES_ST;paid+=d;by.push(`${d*DUES_ST} 靈石抵 ${d}`)}}
    const how=by.length?`（${by.join('＋')}）`:'';
    S.org.paidAll=(S.org.paidAll||0)+paid;S.org.paid=0;
    if(paid>=q){S.org.strike=0;log(`年底結算：今年年貢 ${q} 已繳清${how}${duesHalf(S.m)?'，新弟子半價':''}。`,'dim')}
    else{
      S.org.strike=(S.org.strike||0)+1;
      if(S.org.strike===1)log(`年底結算：今年年貢只繳了 ${paid}／${q}${how}，已扣的不退，仍被執事堂記過一次。明年再繳不足，${S.org.r>0?'就會被降級':'會再記過一次'}。`,'red');
      else if(S.org.r>0){S.org.r--;S.org.strike=0;log(`年底結算：今年年貢只繳了 ${paid}／${q}${how}（已扣的不退），連續兩年不足，被降為${SRANK[S.org.r]}。`,'red')}
      else if(S.org.strike===2)log(`年底結算：今年年貢只繳了 ${paid}／${q}${how}，已扣的不退，再被記過一次。明年再繳不足，就會被逐出宗門。`,'red');
      else{const nm=sectN();(S.flags.ban??={})[sid0()]=1;S.org=null;log(`連續三年年貢不足，被逐出${nm}。`,'red')}
    }
  }else if(inAcad()&&S.m-S.org.m0>=ACAD_YEARS*12){
    S.org=null;S.flags.alumni=1;S.fame=(S.fame||0)+1;
    log('三十年學制期滿，你自天衍書院結業。山長親手遞來結業玉牌：「此後天高海闊，好自為之。」名聲+1。','gold');
  }
}
