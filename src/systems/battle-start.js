const fleeRate=b=>b?.yin>0?100:Math.round(clamp(30+S.gg*4+(b.p-.5)*40+mFlee(),10,90));
function syncJudBT(){if(curEv?.jud&&S.jud&&BT)S.jud.bt=JSON.parse(JSON.stringify(BT));}
/* 推演：照戰鬥的回合公式打 N 場，回傳勝率。打法是重擊時防禦、有靈力就放招、專屬招挑最好的時機用一次；不服丹、不用符、不算靈寵。
   o.p 難度、mul 招式倍率、e 對方生命、atk 對方攻擊倍率、h／m 開場生命與靈力、ally 有人同行、A 守關者專屬招 */
function btSim(o,N=2500,seed=20261225){
  const f=Math.pow((p=>p/(1-p))(Math.min(.97,Math.max(.03,o.p??.5))),.2),mul=o.mul,mmp=100+Math.round((S.base||0)*5)+(dragonEq('zhu')?30:0),heal=S.gf==='qingmu'||S.gf==='xuesha'?10:0,weak=S.gf==='xuanming'?.7:1,A=o.A,hk=o.hk||1,tk=A==='talk'?gdTalk()/100:0,pd=17*f,ed=40/f*(1-armorRed()/200)*(o.atk||1);
  let s=seed,w=0;const R=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const bv=()=>{const r=R();return r<.12?0:r<.24?1.8:.5+R()},nx=c=>{if(c)return 'smash';const t=R()*100;return t<50?'atk':t<70?'charge':t<85?'guard':'rage'};
  for(let i=0;i<N;i++){let h=o.h??100,m=o.m??mmp,e=o.e??100,c=0,used=0,yin=0,it=nx(0);
    for(let n=0;n<90;n++){let d=0,df=1,wk=1,stun=0;const hot=it==='charge'||it==='smash';
      if(A&&!used&&(A==='break'||A==='yin'?hot:m<30&&it!=='guard')){used=1;
        if(A==='yin')yin=2;
        else if(A==='break'){if(R()<.9){d=pd*2.2*hk;c=0;stun=1}}
        else if(A==='talk'){if(R()<tk)d=pd*1.9*hk}
        else if(R()<.75)d=pd*2*hk}
      else if(it==='smash'){df=.4;m=Math.min(mmp,m+20)}
      else if(m>=30&&it!=='guard'){m-=30;d=pd*bv()*mul;h=Math.min(100,h+heal);wk=weak}else d=pd*bv();
      if(it==='guard'&&d)d*=.5;e-=d;
      if(o.ally&&e>0&&R()<ALLY_RATE)e-=pd*bv()*(it==='guard'?.25:.5);
      if(e<=0){w++;break}
      if(!stun){let x=it==='atk'?ed*bv():it==='rage'?ed*bv()*1.5:it==='smash'?ed*bv()*2.3:0;if(yin>0&&R()<.5)x=0;c=it==='charge'?1:it==='smash'?0:c;h-=x*df*wk;if(h<=0)break}
      if(yin>0)yin--;m=Math.min(mmp,m+8);it=nx(c)}}
  return w/N*100;
}
// 大比連戰：上一場剩下的生命與靈力恢復一半
function btStart0(){const mmp=100+Math.round((S.base||0)*5)+(dragonEq('zhu')?30:0),d=S.org?.db;
  return curEv?.dabi&&d?.r>0&&d.hp!=null?{mmp,h:Math.min(100,Math.round(d.hp+(100-d.hp)*.5)),m:Math.min(mmp,Math.round(d.mp+(mmp-d.mp)*.5))}:{mmp,h:100,m:mmp}}
/* 一般戰鬥的真實勝算：難度照 odds() 不變，顯示的是照規矩手動打的勝率（含防具、招式、同行的人） */
const btMemo=new Map();
function btReal(fe){
  // fe.e 已經含宗門任務的難度，odds() 會再加一次，先扣回來
  const tk=curArea?.org&&!curArea.dabi&&curTask?curTask.lv||0:0,sv=[lastOdds,lastScaled],p=odds(fe.e-tk,fe.el)/100,lo=lastOdds;[lastOdds,lastScaled]=sv;
  if(p>=1)return {p,win:100,lo};
  if(curArea?.org&&!curArea.dabi&&curTask?.d)return {...tkFight(fe,isBoss(fe.e)),lo};
  const el=fe.el||curEl,sk=skill(),mul=sk[1]*(sk[2]&&KE[sk[2]]===el?1.3:1)*(hasT('fight')?1.3:1)*(xsN('qm')>=3?1.15:1),z=btStart0(),e=curEv?.dabiBoss?125:100;
  const k=[p,mul,armorRed(),z.h,z.m,z.mmp,e,fe.ally?1:0,S.gf].join();
  if(!btMemo.has(k)){if(btMemo.size>400)btMemo.clear();btMemo.set(k,Math.round(clamp(btSim({p,mul,h:z.h,m:z.m,e,ally:fe.ally}),1,99)))}
  const o={p,win:btMemo.get(k),lo},n=jyFails();if(!n||o.win>=JY_CAP)return o;
  const kj=k+'|jy'+n;if(!btMemo.has(kj))btMemo.set(kj,jyLift(o,(q,a)=>btSim({p:q,mul,h:z.h,m:z.m,e,ally:fe.ally,atk:a})));
  return {...btMemo.get(kj),lo};
}
function startBattle(j,fe){quickF=0;
  const ev=curEv,gd=ev?.gd?gdOdds(ev.gd.id,ev.gd.t,S.gd?.cur?.m):null,rl=gd?null:btReal(fe),p=gd?gd.p:rl.p;if(rl)lastOdds=rl.lo;
  const fi=foeInfo(ev,fe),name=fi.n;lastFoeK=fi.k;
  const {mmp,h:hp0,m:mp0}=btStart0();
  const emhp=gd?gd.hp:rl.hp||(curEv?.dabiBoss?125:100);
  BT={j,p,injBefore:S.inj||0,sp:(gd||rl).win/100,...(rl?.atk?{atk:rl.atk,k:rl.k}:{}),...(gd?{atk:gd.atk,k:gd.k,gd:{...ev.gd}}:{}),name,kind:fi.k,boss:!!gd||isBoss(fe.e),rk:!gd&&(fi.k==='b'||ev?.beast&&!ev.foe)&&!isBoss(fe.e)?beastRk(lastOdds.e):0,mmp,el:fe.el||curEl,hp:hp0,mp:mp0,ehp:emhp,emhp,charge:0,weak:1,turn:0,ally:fe.ally?{n:typeof fe.ally.n==='function'?fe.ally.n():fe.ally.n,v:fe.ally.v,hits:0}:null,log:[`${name}${!gd&&(fi.k==='b'||ev?.beast&&!ev.foe)&&!isBoss(fe.e)?`（${BEAST_RK[beastRk(lastOdds.e)]}階妖獸）`:''}${FK[fi.k].open}。這一戰的勝算約${(gd||rl).win}%。${hp0<100||mp0<mmp?`（連戰調息後：生命${hp0}、靈力${mp0}）`:''}`],used:false};
  nextIntent();renderBattle();syncJudBT();save();
}
