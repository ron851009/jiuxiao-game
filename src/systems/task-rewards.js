let curTask=null,teamSel=[];
const DIFF=['','易','中','難','極難','絕境'],DLV=[0,-1,0,1,2,4],DCM=[1,1,1.5,2.2,3.2,4.5];
const RT={1:['herb','honey','ink','fz1','iron','core1'],2:['ginseng','core1','core2','iron','fz2','copper','honey'],3:['core2','lingzhi','lotus','copper','fz2','leimu'],4:['core3','core4','lotus','meteor','star','fz3'],5:['star','meteor','core3','core4','fruit']};
// 絕境池另有五階妖丹（八分之一）與龍鱗碎片（十二分之一）；高階妖丹與碎片一次只給一份
const RARE1=['core4','core5','dscale'];
function rtPick(d,lo,hi){let id=RT[d][rnd(0,RT[d].length-1)];if(d===5){const x=Math.random()*24;if(x<3)id='core5';else if(x<5)id='dscale'}return {t:'i',id,n:RARE1.includes(id)?1:rnd(lo,hi)}}
const orgA=()=>inAcad()?'acad':isEvil()?'evil':'sect';
const dMax=()=>inAcad()?Math.min(5,2+S.realm):S.org.guest?5:[3,3,4,5,5][S.org.r];
function pickGf(d){const L=Object.keys(GF).filter(id=>!S.gfs.includes(id)&&!['tuna','xuesha','xianlu','daoyi'].includes(id)&&GF[id].gr>=(d>=5?3:2)&&GF[id].gr<=(d>=5?4:3));return L.length?L[rnd(0,L.length-1)]:null}
function rollRew(d,team){
  const R=[],mt=SECTS[sid0()]?.mat;
  R.push(d<=2?rtPick(d,2,3):rtPick(d,1,2));
  if(inSect()&&mt&&chk(50))R.push({t:'i',id:mt[d>=4?1:0],n:1});
  if(d>=2){const P=FPILL[S.realm]||FPILL[0];R.push({t:'i',id:P[rnd(0,P.length-1)],n:1})}
  if(d>=3&&chk(45))R.push({t:'f',k:['fang','fu','wen','zhen','qijue'][rnd(0,4)]});if(d>=2&&chk(25))R.push({t:'f',k:'canpan'});if(d>=3&&chk(d>=4?40:20))R.push({t:'f',k:'dian'});
  if(d>=4)R.push({t:'s',k:['life','base','xj'][rnd(0,2)]});
  if(d>=4&&chk(d>=5?45:25)){const g=pickGf(d);if(g)R.push({t:'gf',id:g})}
  if(d>=5&&chk(60))R.push({t:'s',k:['gg','wx'][rnd(0,1)]});
  if(team)R.push(rtPick(d,2,2));
  return R;
}
const SLB={gg:'根骨+1',wx:'悟性+1',life:'壽元+10年',base:'根基+1',xj:'心境+10'},FLB={fang:'丹方一張',fu:'符譜一張',zhen:'陣譜一卷'};
const rewLb=x=>x.t==='i'?`${ITEMS[x.id].n}×${x.n}`:x.t==='gf'?`${GRADE[GF[x.id].gr]}階《${GF[x.id].n}》`:x.t==='s'?SLB[x.k]:FLB[x.k];
function giveRew(x){
  if(x.t==='i'){give(x.id,x.n);return rewLb(x)}
  if(x.t==='gf'){learnGf(x.id);return rewLb(x)}
  if(x.t==='f')return fieldReward(x.k).replace('機緣：你得到','');
  if(x.k==='gg')S.gg=Math.min(15,S.gg+1);else if(x.k==='wx')S.wx=Math.min(15,S.wx+1);else if(x.k==='life')S.lifeB=(S.lifeB||0)+10;else if(x.k==='base')S.base=Math.min(10,(S.base||0)+1);else S.xj=clamp(S.xj+10,0,100);
  return SLB[x.k];
}
