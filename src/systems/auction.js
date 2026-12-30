const AUCP=[['star',1],['fruit',1],['meteor',3],['lotus',2],['core3',3],['dhd',1],['nyd',1],['fy',1],['tl',2]];
function aucLots(){
  if(S.auc?.y===year()){if(onEarth())S.auc.L=S.auc.L.filter(l=>l.st||!(l.k==='gf'&&GF[l.id]?.gr>3||l.k==='i'&&earthRank(l.id)>3||l.k==='xs'));xsAucAdd(S.auc);return S.auc.L}
  const L=[],pool=AUCP.slice();for(let i=0;i<3;i++){const [id,n]=pool.splice(rnd(0,pool.length-1),1)[0];const base=Math.round(ITEMS[id].sell*n*1.5);L.push({k:'i',id,n,base,hid:Math.round(base*(1+Math.random())),st:0})}
  if(chk(50)){const g=pickGf(chk(30)?5:4);if(g){const base=[0,300,1500,6000,20000,60000][GF[g].gr];L.push({k:'gf',id:g,n:1,base,hid:Math.round(base*(1+Math.random())),st:0})}}
  if(chk(40)){const base=8000;L.push({k:'anc',n:1,base,hid:Math.round(base*(1+Math.random())),st:0})}
  if(!onEarth()&&S.realm>=4&&chk(20))L.push({k:'i',id:'dscale',n:1,base:9000,hid:Math.round(9000*(1+Math.random())),st:0});
  S.auc={y:year(),L};xsAucAdd(S.auc);return L;
}
const lotN=l=>l.k==='xs'?xsLotN(l):l.k==='gf'?`${GRADE[GF[l.id].gr]}階功法《${GF[l.id].n}》`:l.k==='anc'?'一件來歷不明的古寶':`${ITEMS[l.id].n}×${l.n}`;
function bid(i,lv){const l=aucLots()[i];if(!l||l.st)return;const p=Math.round(l.base*[1,1.3,1.8][lv]);if(S.stones<p)return;if(l.k==='xs'){if(p>=l.hid){S.stones-=p;l.st=1;const t=xsGive(l.id);shopMsg=`落槌！你以${p}靈石拍下${xsName(l.id)}。\n${t}`;log(`以${p}靈石拍下${xsName(l.id)}。`,'gold')}else{l.st=-1;shopMsg=`有人出得比你高。${xsLotN(l)}被別人拍走了。`}return}if(p>=l.hid){S.stones-=p;l.st=1;if(l.k==='gf')learnGf(l.id);else if(l.k==='anc'){const a=giveAnc();shopMsg=`你以${p}靈石拍下古寶「${a.n}」。`;log(shopMsg,'gold');if(ancMelt)shopMsg+='\n'+ancMelt;return}else give(l.id,l.n);shopMsg=`落槌！你以${p}靈石拍下${lotN(l)}。`;log(shopMsg,'gold')}else{l.st=-1;shopMsg=`有人出得比你高。${lotN(l)}被別人拍走了。`}}
