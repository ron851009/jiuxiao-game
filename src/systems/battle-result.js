function endBattle(out,txt){
  const j=BT.j,bhp=BT.hp,bmp=BT.mp;allyHit=!!(BT.ally&&BT.ally.hits>0);BT=null;if(S.jud?.bt)delete S.jud.bt;
  if(out==='fled'){lastFoeK=null;const ev0=curEv;if(tripPool(curArea)&&ev0&&evCls(ev0)==='o')evSettle(ev0,'撤離',false);if(ev0?.gd)gdFled(ev0.gd.id);curEv=null;S.armed=null;notes=[];if(ev0?.jud)txt+=judEscape();if(curTask)txt+=taskEnd(0);if(ev0?.dabi)txt+=dabiEnd();showResult(txt);return}
  if(out===true&&curEv?.dabi&&S.org?.db){S.org.db.hp=Math.max(1,Math.round(bhp));S.org.db.mp=Math.max(0,Math.round(bmp))}
  if(out===true&&curEv?.gd&&GUARD[curEv.gd.id].after&&!S.gd.cur.won)return gdWon(curEv.gd.id,curEv.gd.t);
  forcedFight=out;choose(j,true);forcedFight=null;
}
