function askMaster(){
  if(!hasMaster()||masterCrisis()||S.org.mY===year())return;
  if(!passMonth())return;
  if(!inSect())return;
  S.org.mY=year();
  const z=hasT('zun');S.ins=(S.ins||0)+(z?8:4);S.mtb=z?35:20;favAdd(masterId(),3);
  const T=['師父看你打了一套拳，只說了一句：「太急。」你回去想了半個月，才明白他在說什麼。','師父帶你看了一夜的雲。天亮時他說：「雲沒有形，所以什麼形都能成。」','師父把你的功法從頭到尾聽了一遍，在三處地方點了點：「這裡，這裡，還有這裡。」'];
  const line=T[rnd(0,2)],aw=awaken('zun',.1,true);
  log(`上峰請師父指點一月。${line}下次衝關+${z?8:4}%，下次參悟功法把握+${S.mtb}%。`,'gold');
  big('win','師父指點',`${line}\n下次衝關+${z?8:4}%，下次參悟功法的把握+${S.mtb}%。${aw}`);
}
function lecture(k){
  if(!inAcad())return;
  if(!passMonth())return;
  const b=hasT('bo')?2:1,n=2*b;
  const nm={alch:'丹道',tal:'符道',qi:'器道'}[k];
  if(k==='alch')S.alch.xp+=n;else if(k==='tal')S.tal.xp+=n;else S.qi.xp+=n;
  const g=gain(5*b),aw=awaken('bo',.06,true);
  log(`講堂聽${nm}一月。${nm}經驗+${n}，${g}`,'dim');
  big('',`${nm}講堂`,`講師講得口沫橫飛，你記了滿滿一冊。${nm}經驗+${n}，${g}${aw}`);
}
const examP=()=>Math.round(clamp(30+S.wx*6+(hasT('bo')?10:0)+(S.org?.exB||0),5,95));
function acadExam(){
  if(!inAcad()||S.org.exY===year())return;
  if(!passMonth())return;
  if(!inAcad())return;
  const p=examP();S.org.exY=year();S.org.exB=0;
  const b=hasT('bo')?2:1;let t;
  if(Math.random()*100<p){
    if(chk(15)){t='院試放榜，你名列榜首。山長親自召見，賞了你一卷手札。名聲+1。'+gain(60*b);S.fame=(S.fame||0)+1}
    else t='院試放榜，你榜上有名。'+gain(30*b);
  }else t='院試放榜，你落榜了。明年再來。'+gain(3);
  t+=awaken('bo',.1);
  log(t,'dim');big('','天衍院試',t);
}
function promote(){
  if(!inSect()||S.org.guest)return;
  const r=S.org.r+1;if(r>=SRANK.length)return;
  if(!rankOk(r)||S.org.c<promoCost(r)||(r===3&&(S.org.best||0)<2))return;
  S.org.c-=promoCost(r);S.org.r=r;S.org.strike=0;
  const aw=awaken('lead',.15,true);
  log(`晉為${sectN()}${SRANK[r]}，遷入${SCAVEN[r]}。`,'gold');
  big('win',`晉為${SRANK[r]}`,`你遷入${SCAVEN[r]}，閉關修煉+${SCAVE[r]}%${r>=2?'，閉關時心境下降減半':''}。往後每年須繳貢獻${quota()}。${aw}`);
}
