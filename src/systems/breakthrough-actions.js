Object.assign(OH,{
  btuse:id=>{
    if(!canBreak())return;
    const ch0=chance(),dc0=S.realm===3?demonChance():null;
    let res='',nm='';
    if(id==='calm'){
      if(!has('calm')||S.qx)return;
      const qk=pqBestKey('calm');nm=ITEMS[qk].n;
      S.bag[qk]--;if(S.bag[qk]<=0)delete S.bag[qk];
      S.qx=PQM[pqGrade(qk)];res='心神澄明';
    }else if(['zjd','jcd','dhd','dhf','heal','qx','honey'].includes(id)){
      if(!has(id))return;
      const qk=id==='honey'?'honey':pqBestKey(id);const it=ITEMS[qk];if(!it?.use)return;
      nm=it.n;S.bag[qk]--;if(S.bag[qk]<=0)delete S.bag[qk];
      res=it.use()||'';
    }else return;
    const ch1=chance(),dc1=S.realm===3?demonChance():null;
    const diff=[];
    if(ch1!==ch0)diff.push(`突破 ${ch0}% → ${ch1}%`);
    if(dc0!==null&&dc1!==dc0)diff.push(`心魔關 ${dc0}% → ${dc1}%`);
    btMsg=cleanPunct(`已使用${nm}${res?'：'+res:''}${diff.length?`（${diff.join('，')}）`:''}。`);
    log(`衝關前使用${nm}${diff.length?`（${diff.join('，')}）`:''}。`,'dim');
    save();render();preBreak();
  },
  btgo:()=>{btMsg='';closeModal();breakThrough();if(!S.dead){save();render()}}
});
{const bu=OH.btuse;OH.btuse=function(){bkPv=1;try{return bu.apply(this,arguments)}finally{bkPv=0}}}
