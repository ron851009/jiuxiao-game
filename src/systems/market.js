const MSHOP=[{id:'herb',p:12},{id:'honey',p:18},{id:'core1',p:40},{id:'ginseng',p:120},{id:'core2',p:130},{id:'core3',p:600,lim:1},{id:'lotus',p:800,lim:1}];
const mprice=x=>Math.max(x.art?Math.round([20,80,300,1200,5000,20000,80000][x.art[1]]*(1+.5*x.art[2])*1.2)+1:resaleCeiling(x.id)+1,Math.round(x.p*(S.flags.discount?.8:1)*(hasT('trade')?.9:1)*fameShop()*mBuy()));
function mleft(x){
  if(!x.lim)return Infinity;
  const y=Math.floor(S.m/12)+1;
  if(!S.mstock||S.mstock.y!==y)S.mstock={y};
  return x.lim-(S.mstock[x.id]||0);
}
const shopQty={},daiQty={};
function mbuy(id,qty=1){
  const x=MSHOP.find(v=>v.id===id),q=Math.max(1,parseInt(qty,10)||1);
  if(!x||S.stones<mprice(x)*q||mleft(x)<q)return false;
  S.stones-=mprice(x)*q;
  if(x.art){for(let k=0;k<q;k++)S.arts.push(mkArt(...x.art))}else give(id,q);
  if(x.lim)S.mstock[id]=(S.mstock[id]||0)+q;
  return true;
}
let shopTab='buy';
const artPrice=a=>Math.round([20,80,300,1200,5000,20000,80000][a.gr]*(1+.5*a.sub)*(1+.1*a.lv)*(.5+a.dur/200)*(a.anc?3:1)*(a.mods.length?1+.15*a.mods.length:1)*(hasT('trade')?1.2:1));
function sellArt(u){const a=S.arts.find(x=>x.u===u);if(!a||a.natal||Object.values(S.eq).includes(u))return;const p=artPrice(a);S.arts=S.arts.filter(x=>x.u!==u);S.stones+=p;log(`把${artName(a)}賣給器鋪，得${p}靈石。`,'dim');awaken('trade',.02,true)}
