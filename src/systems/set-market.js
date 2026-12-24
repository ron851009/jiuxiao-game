/* 黑市與拍賣：只出現還沒有的那幾件；兩套與龍族秘寶分開判定 */
function xsPool(dr){return dr?Object.keys(DRG).map(k=>'dr_'+k).filter(k=>!xsHas(k)):Object.keys(XS).filter(k=>!xsHas(k))}
function xsBlack(){
  if(!S)return [];
  if(S.xsBk?.y!==year()){const L=[];
    for(const dr of [0,1]){const P=xsPool(dr);if(P.length&&chk(8)){const k=P[rnd(0,P.length-1)];L.push({k,p:dr?rnd(80,100)*1000:rnd(50,70)*1000})}}
    S.xsBk={y:year(),L}}
  return S.xsBk.L.filter(x=>!xsHas(x.k))}
function xsTag(k){return k.startsWith('dr_')?'道階下品・龍族秘寶':`仙階上品・${XSN[XS[k].set]}套`}
// 卡片：階級與品質已在名字那行，第二行只寫來歷
const xsKind=k=>xsTag(k).split('・').pop();
const xsCard=k=>k.startsWith('dr_')?tn(6,xsName(k))+tq('下品'):tn(5,xsName(k))+tq('上品');
function xsBlackRows(){return xsBlack().map(x=>`<li><div><b>${xsCard(x.k)}</b><span class="sub">${fmtStones(x.p)} 靈石</span><small>${xsKind(x.k)}・不知從哪裡流出來的寶物，錯過了，下回不知道還有沒有。</small></div><button data-m="xsbk" data-id="${x.k}" ${S.stones>=x.p?'':'disabled'}>買</button></li>`).join('')}
function xsLotN(l){return `${xsName(l.id)}（${xsTag(l.id)}）`}
function xsAucAdd(A){if(!S||!A||A.xsy===year())return;A.xsy=year();
  for(const dr of [0,1]){const P=xsPool(dr);if(P.length&&chk(12)){const id=P[rnd(0,P.length-1)],base=dr?75000:48000;A.L.push({k:'xs',id,n:1,base,hid:Math.round(base*(1+Math.random())),st:0})}}}
