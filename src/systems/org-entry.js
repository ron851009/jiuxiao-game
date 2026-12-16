function mentorReady(){return Number.isFinite(S.org?.joined??S.org?.m0)&&S.m-(S.org.joined??S.org.m0)>=24&&(S.org.completed||0)>=3}
function joinSect(guest){
  if(!passMonth())return;
  const r=S.realm>=3?2:S.realm>=2?1:0;
  S.org={t:'sect',r:guest?0:r,guest:guest?1:0,c:0,m0:S.m,joined:S.m,strike:0,best:0};
  const msg=guest?'你以客卿長老身分入青雲宗。不必繳貢獻，也不受門規差遣，但宗門的位階與你無關。':`你通過入門考核，拜入青雲宗，為${SRANK[r]}。每年年底須向執事堂繳納貢獻。`;
  log(msg,'gold');big('win','拜入青雲宗',msg);
}
function joinAcad(){
  S.org={t:'acad',c:0,m0:S.m,best:0};
  const msg='你入了天衍書院。學制三十年，講堂、藏書閣與院值殿都向你敞開；結業之後，來去自由。';
  log(msg,'gold');big('win','入天衍書院',msg);
}
const sectOk=(sid='qingyun')=>sectOk2(sid);
const sectWhy=(sid='qingyun')=>sectWhy2(sid);
const acadFee=()=>ACAD_FEE[S.realm]||0;
const acadExamP=()=>Math.round(clamp(20+S.wx*7+(hasT('bo')?10:0),5,95));
