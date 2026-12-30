let curTask=null,teamSel=[];
const DIFF=['','易','中','難','極難','絕境'],DLV=[0,-1,0,1,2,4],DCM=[1,1,1.5,2.2,3.2,4.5];
const RT={1:['herb','honey','ink','fz1','iron','core1'],2:['ginseng','core1','core2','iron','fz2','copper','honey'],3:['core2','lingzhi','lotus','copper','fz2','leimu'],4:['core3','lotus','meteor','star','fz3'],5:['star','meteor','core3','fruit']};
const rtPick=(d,lo,hi)=>({t:'i',id:RT[d][rnd(0,RT[d].length-1)],n:rnd(lo,hi)});
/* V17.6.75：難以上固定一份強化礦石；極難、絕境另有一格稀有材料與天工玉。TK_RARE 是累計機率 */
const TK_ORE={3:['meteor',2],4:['star',2],5:['star',4]},TK_RARE={4:[['core4',30]],5:[['core4',20],['core5',45],['dscale',60]]},TK_JADE={4:20,5:50};
const tkOre=d=>TK_ORE[d]?[{t:'i',id:TK_ORE[d][0],n:TK_ORE[d][1]}]:[];
function tkRare(d){const x=Math.random()*100,r=TK_RARE[d]?.find(([,p])=>x<p),L=r?[{t:'i',id:r[0],n:1}]:[];if(TK_JADE[d]&&chk(TK_JADE[d]))L.push({t:'i',id:'tgy',n:1});return L}
/* 辦成的機會：一般在 LO 到 C+5，練得好最高 CAP；技能判定與動手同一套。WIN 是冒險辦成的貢獻、津貼倍數；SAFE 是不冒險的，壓到跟「難」差不多，免得專挑絕境走穩妥的路 */
const TKC=[0,70,55,40,25,10],TKLO=[0,65,50,35,20,5],TKCAP=[0,90,75,60,40,25],TKWIN=[1,1,1,1,1.4,2.5],TKSAFE=[1,1,1,1,.65,.5];
// 技能判定：同一件任務裡最拿手的選項落在該難度的區間，其他選項照原本的差距往下
function tkPct(c){const d=curTask.d,L=curEv.ch.filter(x=>x.raw).map(x=>x.raw()),b=Math.max(...L),top=clamp(TKC[d]+.4*(b-60),TKLO[d],TKCAP[d]);return Math.round(Math.max(3,top-.4*(b-c.raw())))}
// 動手：先定勝率，再回推對手的攻擊力；法寶、功法、隊友、先祭的符都算
function tkPower(){const sv=[curEv,curArea,curTask,lastOdds,lastScaled,curEl,S.armed];let B=0;
  curArea=curTask=S.armed=null;curEl='';curEv={dabiBoss:1,foe:''};
  for(let k=-10;k<=12;k++){const v=odds(lvl()+k,'');if(v>5&&v<95){B=v-50+k*15;break}}
  [curEv,curArea,curTask,lastOdds,lastScaled,curEl,S.armed]=sv;
  return B+(hurt()?10:0)+armorRed()/2+(gdMul()-1.6)*25}
const tkTeam=tb=>Math.min(10,Math.round((tb||0)*.3)),tkFits=new Map();
function tkFight(fe,boss){
  const d=curTask.d,k0=Math.min(...curEv.ch.map(c=>c.kk??99)),kk=fe.e-lvl()-(curTask.lv||0),ar=S.armed?pqBase(S.armed)==='fy'?boss?[0,15,30,40][pqGrade(S.armed)]:0:ITEMS[S.armed].atk||0:0;
  const W=Math.round(clamp(clamp(TKC[d]+.3*(tkPower()-GD_X0[S.realm]),TKLO[d],TKCAP[d])-(hurt()?8:0)+tkTeam(curTask.tb)+ar*.4-(k0<99?8*Math.max(0,kk-k0):0),2,95));
  const mu=gdMul(fe.el||curEl),hk=mu/1.6,key=[W,mu,armorRed(),S.base||0,dragonEq('zhu')?1:0,S.gf,fe.ally?1:0].join();
  if(!tkFits.has(key)){let a=Math.log(.03),b=Math.log(20);for(let i=0;i<11;i++){const c=(a+b)/2;btSim({mul:mu,e:110*hk,atk:Math.exp(c),ally:fe.ally})>W?a=c:b=c}tkFits.set(key,Math.exp((a+b)/2))}
  return {p:.5,win:W,atk:tkFits.get(key),k:hk,hp:Math.round(110*hk)}}
// 津貼與貢獻都先算好：清單、選項、入帳用同一個數字
const tkStone=(d,win)=>Math.max(8,Math.round(([10,22,65,190,500,1200,2500][S.realm]||2500)*(.7+d*.22)*(d>=4?1:.65)*(win?TKWIN:TKSAFE)[d]));
const tkOptSt=fx=>{const m=(fx||'').match(/(?:^|\s)st\+(\d+)/);return m?Math.round(+m[1]*tier()):0};
const tkOptPay=c=>{const T=curTask,n=c.pay?.g||0;return n?{c:gainAmt(n,T.cm*(c.pay.win?TKWIN:TKSAFE)[T.d]),s:tkStone(T.d,c.pay.win)+tkOptSt(c.pay.fx)}:null};
// 接之前先看：各選項的貢獻、靈石範圍；full 時連最高的把握一起算
function tkPreview(t,full){
  const ev=EVENTS.find(e=>e.id===t.e),sv=[curEv,curArea,curTask,curEl,lastOdds],tb=t.team?teamSel.reduce((s,id)=>s+mateB(id),0):0;let P=[],best=0;
  curTask={d:t.d,lv:DLV[t.d],cm:tCm(t),tb,team:t.team?teamSel.length:0};curArea={id:'org',org:1};curEv=ev;curEl='';
  try{P=(ev?.ch||[]).map(tkOptPay).filter(Boolean);
    if(full)for(const c of ev.ch)best=Math.max(best,c.raw?tkPct(c):c.kk!=null?tkFight({e:lvl()+c.kk+DLV[t.d],el:''},c.kk+DLV[t.d]>=3).win:0)}finally{[curEv,curArea,curTask,curEl,lastOdds]=sv}
  const r=k=>{const L=P.map(x=>x[k]),a=Math.min(...L),b=Math.max(...L);return a===b?`${a}`:`${a}～${b}`};
  return P.length?{c:r('c'),s:r('s'),best}:{c:`約 ${Math.round(25*tier()*tCm(t))}`,s:`${tkStone(t.d)}`,best}}
const orgA=()=>inAcad()?'acad':isEvil()?'evil':'sect';
const dMax=()=>inAcad()?Math.min(5,2+S.realm):S.org.guest?5:[3,3,4,5,5][S.org.r];
function pickGf(d){const L=Object.keys(GF).filter(id=>!S.gfs.includes(id)&&!['tuna','xuesha','xianlu','daoyi'].includes(id)&&GF[id].gr>=(d>=5?3:2)&&GF[id].gr<=(d>=5&&!onEarth()?4:3));return L.length?L[rnd(0,L.length-1)]:null}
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
  R.unshift(...tkOre(d));R.push(...tkRare(d));
  for(const x of R)if(x.t==="i")x.id=earthKey(x.id);
  // 同一種材料合成一份
  return R.filter((x,i)=>{const o=x.t==='i'&&R.findIndex(y=>y.t==='i'&&y.id===x.id);if(o===false||o===i)return true;R[o].n+=x.n;return false});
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
