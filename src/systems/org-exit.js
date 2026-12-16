leaveModal=function(){
  if(inAcad()){modal(`<h3>退學</h3><p>退學之後，院值清零。書院不會追究，你隨時可以重新報考。</p><div class="row"><button data-m="org">再想想</button><button class="go" data-m="oquit">確定退學</button></div>`);return}
  if(S.org.guest){modal(`<h3>辭去客卿</h3><p>客卿長老來去自由。辭去之後，貢獻清零。</p><div class="row"><button data-m="org">再想想</button><button class="go" data-m="oquit">辭去客卿</button></div>`);return}
  const s=SECTS[sid0()],can=S.org.r<=1,g=s.gf[1],stole=S.gfs.includes(g);
  modal(`<h3>離開${s.n}</h3><div class="pick">
    <button data-m="oquit" ${can?'':'disabled'}><b>正式退宗</b><small>${can?`交出全部貢獻${stole?`與《${GF[g].n}》`:''}，名聲−1。從此${s.n}不再收你`:'核心弟子以上知道宗門太多事，不准退宗'}</small></button>
    <button data-m="otraitor"><b>叛逃</b><small>名聲−3。執法堂會派人追捕：被抓到，重則斃命，輕則廢去修為${stole?`。帶著《${GF[g].n}》叛逃，罪加一等`:''}${s.evil?'。邪教的追兵更狠':''}</small></button>
  </div><div class="row"><button class="go" data-m="org">再想想</button></div>`);
};
quitOrg=function(){
  if(inAcad()){S.org=null;log('你辦了退學，離開天衍書院。','dim');closeModal();return}
  const s=SECTS[sid0()],sid=sid0();
  if(S.org.guest){S.org=null;log(`你辭去${s.n}客卿長老之位。`,'dim');closeModal();return}
  if(S.org.r>1)return;
  S.org=null;(S.flags.ban??={})[sid]=1;S.fame=(S.fame||0)-1;
  const g=s.gf[1];if(S.gfs.includes(g)){S.gfs=S.gfs.filter(x=>x!==g);if(S.gf===g)S.gf=S.gfs.includes('guiyuan')?'guiyuan':'tuna'}
  log(`你交出貢獻與宗門所學，正式退出${s.n}。名聲−1。`,'dim');closeModal();
};
defect=function(){
  if(!inSect()||S.org.guest)return;
  const r=S.org.r,s=SECTS[sid0()],g=s.gf[1];
  S.flags.trRank=r+(s.evil?1:0);S.flags.trSect=sid0();S.flags.stoleGf=S.gfs.includes(g)?g:null;S.flags.stole=S.flags.stoleGf?1:0;(S.flags.ban??={})[sid0()]=1;
  S.org=null;S.fame=(S.fame||0)-3;
  S.flee={step:0,need:4+(r>=3?2:r>=2?1:0),heat:40+r*10+(s.evil?10:0),kills:0,friend:0};
  log(`你叛出${s.n}。名聲−3。${S.flags.stole?`你帶走了《${GF[g].n}》。`:''}`,'red');
  fleeModal(`你趁夜離開了${s.n}。走到山腰時，山門的警鐘響了。`);
};
escaped=function(){
  S.flee=null;S.flags.traitor=1;S.flags.huntEnd=S.m+12*30;
  const t=`你逃出了${trN()}的地界。從此你是${trN()}的叛徒。三十年內，執法堂的人隨時可能找上門。`;
  log(t,'red');big('fail','逃出生天',t);
};
