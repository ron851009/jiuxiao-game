let rate=st=>BASE*rootC()*wxMod()*R().g*gfTierMod()*xjMod()*(hurt()?.7:1)*((S.guilt||0)>0?.85:1)*(1+(gfStat('abs')+ringRate()+caveB()+sectRootB()+((st||secluding)&&S.useStone&&S.stones>=stoneCost()?50+Math.round(zhenB('juling')*.5):0))/100)*(S.realm>=3?DANM[S.dan??1]:1)*(secluding&&hasT('zuowang')?1.1:1)*(1+(lwB('rate')+zhenB('juling')+(secluding?dualB():0))/100)*(1+practiceBonus()/100)*(S.race==='mo'&&S.realm>=2?1.05:1);
/* 衝關預覽（bkPv）：衝關會先過一個月，傷只剩最後 1 個月時判定時已痊癒，預覽照不帶傷算；實際判定不受影響 */
let bkPv=0;
function chance(){
  const x=(S.xj-50)/2;
  const c=S.realm===0?70+S.wx*2+x:S.realm===1?25+S.wx*2+S.gg*1.5+x:S.realm===2?15+S.wx*2+S.gg+x:10+S.wx*2+S.gg+x+[-10,0,10,25][S.dan??1];
  return Math.round(clamp(c+Math.min(S.rf??S.fails??0,4)*8+Math.min(S.base||0,10)+Math.min(S.ins||0,40)+(S._trib?10:0)-(hurt()&&!(bkPv&&S.inj<=1&&!S._trib)?10:0)-Math.min(S.demon||0,3)*12*(S.qx?.5:1)+(S.qx?Math.round(8*S.qx):0)+(hasT('dao')&&S.realm>0?5:0)+(S.half?15:0)+(S.gd?.buf===S.realm?5:0)+gfStat('run')+lwB('break')+(inS('hanyue')?5:0)-(S.race==='mo'&&!hasT('kongmo')?(S.mw||0):0),5,95));
}
