let DW=[],secluding=false,secYrs=0,secLong=false;
function seclude(n){
  const st={m:S.m,y:year(),L0:S.log[0],inj:S.inj||0,repeat:caveRepeat?n:0};
  DW=[];secYrs=0;secluding=true;secLong=n>=120;st.long=secLong;
  try{secludeCore(n)}finally{secluding=false}
  if(S.m>st.m&&!st.inj)delete S.flags.xtPrep;
  if(S.dead)return;
  if(S.wake){st.woke=S.wake;S.wake=0;chuguan(st);return}
  if(S.m-st.m>=12){const y=(S.m-st.m)/12;if(Math.random()<Math.min(.5,.1+y*.04)){cgSt=st;showEvent({n:'閉關・心境試煉',trial:1},trialPick());save();return}chuguan(st)}else if(st.repeat&&S.org)chuguan(st);
}
