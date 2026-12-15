function rollRoot(){
  let t=Math.random()*100,r=ROOTS[4];
  for(const x of ROOTS){if((t-=x.w)<0){r=x;break}}
  const pool=[...'金木水火土'];for(let i=pool.length-1;i>0;i--){const j=rnd(0,i);[pool[i],pool[j]]=[pool[j],pool[i]]}const els=pool.slice(0,r.k).join('');
  return {n:r.n,c:r.c,els};
}
function newChar(name){
  return {v:1,name:name||'無名',root:rollRoot(),gg:rnd(1,5)+rnd(0,5),wx:rnd(1,5)+rnd(0,5),xj:70,realm:0,stage:0,xw:0,m:0,age:16*12,fails:0,dead:false,log:[],stones:20,bag:{},flags:{},lifeB:0,karma:0,quests:[],qdone:{},fame:0,alch:{xp:0},rf:0,tal:{xp:0,runes:[],known:[],book:0},talent:[],gf:'tuna',gfs:['tuna'],gfp:{tuna:1},arts:[],eq:{},qi:{xp:0},fav:{},giftCD:{}};
}
