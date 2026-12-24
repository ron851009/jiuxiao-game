const fleeRate=b=>b?.yin>0?100:Math.round(clamp(30+S.gg*4+(b.p-.5)*40+mFlee(),10,90));
function syncJudBT(){if(curEv?.jud&&S.jud&&BT)S.jud.bt=JSON.parse(JSON.stringify(BT));}
function startBattle(j,fe){quickF=0;
  const ev=curEv,gd=ev?.gd?gdOdds(ev.gd.id,ev.gd.t,S.gd?.cur?.m):null,p=gd?gd.p:odds(fe.e,fe.el)/100;
  const fi=foeInfo(ev,fe),name=fi.n;lastFoeK=fi.k;
  const mmp=100+Math.round((S.base||0)*5)+(dragonEq('zhu')?30:0);
  let hp0=100,mp0=mmp;
  if(curEv?.dabi&&S.org?.db?.r>0&&S.org.db.hp!=null){hp0=Math.min(100,Math.round(S.org.db.hp+(100-S.org.db.hp)*.5));mp0=Math.min(mmp,Math.round(S.org.db.mp+(mmp-S.org.db.mp)*.5))}
  const emhp=gd?gd.hp:curEv?.dabiBoss?125:100;
  BT={j,p,...(gd?{sp:gd.win/100,atk:gd.atk,k:gd.k,gd:{...ev.gd}}:{}),name,kind:fi.k,boss:!!gd||isBoss(fe.e),rk:!gd&&(fi.k==='b'||ev?.beast&&!ev.foe)&&!isBoss(fe.e)?beastRk(lastOdds.e):0,mmp,el:fe.el||curEl,hp:hp0,mp:mp0,ehp:emhp,emhp,charge:0,weak:1,turn:0,ally:fe.ally?{n:typeof fe.ally.n==='function'?fe.ally.n():fe.ally.n,v:fe.ally.v,hits:0}:null,log:[`${name}${!gd&&(fi.k==='b'||ev?.beast&&!ev.foe)&&!isBoss(fe.e)?`（${BEAST_RK[beastRk(lastOdds.e)]}階妖獸）`:''}${FK[fi.k].open}。這一戰的勝算約${gd?gd.win:Math.round(p*100)}%。${hp0<100||mp0<mmp?`（連戰調息後：生命${hp0}、靈力${mp0}）`:''}`],used:false};
  nextIntent();renderBattle();syncJudBT();save();
}
