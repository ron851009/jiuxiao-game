const BLK=[{id:'core3',p:470},{id:'star',p:790},{id:'lotus',p:630},{id:'meteor',p:470},{id:'fy',p:900},{id:'tl',p:600},{id:'dhd',p:5200}];
function blackRisk(){if(chk(inS('shihun')?7:15)){const l=Math.min(S.stones,Math.round(S.stones*.2));S.stones-=l;S.fame=(S.fame||0)-1;shopMsg+=`\n正道巡查的人闖了進來！你丟下${l}靈石才脫身。名聲−1。`}}
const blackPrice=x=>Math.max(x.p,resaleCeiling(x.id)+1);
function blackBuy(i){const x=BLK[i];if(!x||S.stones<blackPrice(x))return;S.stones-=blackPrice(x);give(x.id);shopMsg=`黑市商人把${ITEMS[x.id].n}塞進你袖子裡。`;blackRisk()}
function blackSell(id){if(!has(id)||!ITEMS[id].sell)return;take(id);const p=Math.round(sellP(id)*1.3);S.stones+=p;shopMsg=`黑市以${p}靈石收了${ITEMS[id].n}。`;blackRisk()}
let shopMsg='';
Object.assign(OH,{xsbk:k=>{const x=xsBlack().find(y=>y.k===k);if(!x||S.stones<x.p)return;S.stones-=x.p;S.xsBk.L=S.xsBk.L.filter(y=>y.k!==k);const t=xsGive(k);shopMsg=`黑市商人從暗格裡取出${xsName(k)}，收了你 ${x.p} 靈石。\n${t}`;log(`在黑市以${x.p}靈石買下${xsName(k)}。`,'gold');blackRisk();save();render();shopModal()}});
