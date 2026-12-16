function starZB(){return [0,5,10,15][lawLv('star')]+(S.gf==='zhoutian'?10:0)}
function lakeQyMul(){return 1+[0,.25,.5,1][lawLv('star')]+(S.gf==='zhoutian'?.5:0)}
function lawHeld(k){return (S.lw||[]).some(x=>(x.c||lwOf(x.id)?.c)===k)}
function lawGfOwned(L){return (S.gfs||[]).some(id=>(L||LAW_GF).includes(id))}
