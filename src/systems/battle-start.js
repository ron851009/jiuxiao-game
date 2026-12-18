const fleeRate=b=>b?.yin>0?100:Math.round(clamp(30+S.gg*4+(b.p-.5)*40+mFlee(),10,90));
function syncJudBT(){if(curEv?.jud&&S.jud&&BT)S.jud.bt=JSON.parse(JSON.stringify(BT));}
function startBattle(j,fe){quickF=0;
  const ev=curEv,p=odds(fe.e,fe.el)/100;
  const fi=foeInfo(ev,fe),name=fi.n;lastFoeK=fi.k;
  const mmp=100+Math.round((S.base||0)*5)+(dragonEq('zhu')?30:0);
  let hp0=100,mp0=mmp;
  if(curEv?.dabi&&S.org?.db?.r>0&&S.org.db.hp!=null){hp0=Math.min(100,Math.round(S.org.db.hp+(100-S.org.db.hp)*.5));mp0=Math.min(mmp,Math.round(S.org.db.mp+(mmp-S.org.db.mp)*.5))}
  const emhp=curEv?.dabiBoss?125:100;
  BT={j,p,name,kind:fi.k,boss:isBoss(fe.e),mmp,el:fe.el||curEl,hp:hp0,mp:mp0,ehp:emhp,emhp,charge:0,weak:1,turn:0,ally:fe.ally?{n:typeof fe.ally.n==='function'?fe.ally.n():fe.ally.n,v:fe.ally.v,hits:0}:null,log:[`${name}${FK[fi.k].open}。這一戰的勝算約${Math.round(p*100)}%。${hp0<100||mp0<mmp?`（連戰調息後：生命${hp0}、靈力${mp0}）`:''}`],used:false};
  nextIntent();renderBattle();syncJudBT();save();
}

// 測試站專用：主畫面「試打同行戰」，打秦霜那一戰但不改動秦霜劇情進度
function jxTryAlly(){if(!S||S.dead||BT||$('modal').open)return;const real=SEV.find(e=>e.foe==='赤鱗妖蟒');if(!real)return;const c=real.ch[0];
  const ev={...real,t:'（測試版試打）秦霜接了一趟除妖任務：「赤鱗妖蟒，一個人不好打。你來不來？」這一場不會改動你和秦霜的劇情進度。',ch:[{...c,c:null,r:()=>{const f=S.flags.qin,fv=S.fav?.qin;const t=c.r();S.flags.qin=f;S.fav??={};if(fv===undefined)delete S.fav.qin;else S.fav.qin=fv;return t}},{t:'不打了',r:()=>'你轉身離開。'}]};
  showEvent(curArea||{id:'sect',n:'宗門'},ev)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#jxTry')&&document.documentElement.classList.contains('jx-test'))jxTryAlly()});
