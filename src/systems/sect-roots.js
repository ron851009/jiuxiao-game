const SECT_ROOTS={qingyun:'金木',tianjian:'金',qianji:'金',baihua:'木',xuanfu:'木土',yushou:'木土',jinwu:'火',hanyue:'水',zhengyi:'火金'};
const SECT_ROOT_M=[0,25,18,12,8,5];
function sectRootInfo(sid){
  const target=sid||(typeof inSect==='function'&&inSect()?sid0():'');
  if(!target)return {pct:0,req:'',els:'',full:false,tag:''};
  const req=SECT_ROOTS[target]||'';if(!req)return {pct:0,req:'',els:'',full:false,tag:''};
  const my=S.root?.els||'';
  const hit=[...my].filter(e=>req.includes(e)).join('');
  if(!hit)return {pct:0,req,els:'',full:false,tag:''};
  const rkLen=Math.min(5,Math.max(1,my.length));
  const full=req.length>=2&&hit.length>=2;
  const pct=full?(rkLen===2?SECT_ROOT_M[1]:(SECT_ROOT_M[rkLen]||0)+3):(SECT_ROOT_M[rkLen]||0);
  const tag=full?(rkLen===2?'雙脈圓滿':'雙脈共鳴'):'契合';
  return {pct,req,els:hit,full,tag};
}
const sectRootB=()=>sectRootInfo().pct;
