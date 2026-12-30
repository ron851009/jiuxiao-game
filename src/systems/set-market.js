/* 黑市與拍賣：兩套與龍族秘寶分開判定。七成先出還沒有的；已有的也會出現，買下直接熔煉 +1，滿 +10 就不再出 */
const xsLv=k=>Math.max(-1,...S.arts.filter(a=>k.startsWith('dr_')?a.dragon===k.slice(3):a.xs===k).map(a=>a.lv));
function xsPool(dr){const L=(dr?Object.keys(DRG).map(k=>'dr_'+k):Object.keys(XS)).filter(k=>xsLv(k)<ENH_MAX),no=L.filter(k=>!xsHas(k));return no.length&&(no.length===L.length||chk(70))?no:L}
const xsOwn=k=>xsHas(k)?'・<span class="gtxt">已有，買下直接熔煉 +1</span>':'';
function xsBlack(){
  if(!S||onEarth())return [];
  if(S.xsBk?.y!==year()){const L=[];
    for(const dr of [0,1]){const P=xsPool(dr);if(P.length&&chk(8)){const k=P[rnd(0,P.length-1)];L.push({k,p:dr?rnd(80,100)*1000:rnd(50,70)*1000})}}
    S.xsBk={y:year(),L}}
  return S.xsBk.L.filter(x=>xsLv(x.k)<ENH_MAX)}
function xsTag(k){return k.startsWith('dr_')?'六階下品・龍族秘寶':`五階上品・${XSN[XS[k].set]}套`}
// 卡片：階級與品質已在名字那行，第二行只寫來歷
const xsKind=k=>xsTag(k).split('・').pop();
const xsCard=k=>k.startsWith('dr_')?tn(6,xsName(k))+tq('下品'):tn(5,xsName(k))+tq('上品');
const xsPrice=x=>S.flags.yaoCr?Math.round(x.p*.9):x.p;// 妖市信用
function xsBlackRows(){return xsBlack().map(x=>`<li><div><b>${xsCard(x.k)}</b><span class="sub">${fmtStones(xsPrice(x))} 靈石${S.flags.yaoCr?'・九折':''}</span><small>${xsKind(x.k)}${xsOwn(x.k)||'・不知從哪裡流出來的寶物，錯過了，下回不知道還有沒有。'}</small></div><button data-m="xsbk" data-id="${x.k}" ${S.stones>=xsPrice(x)?'':'disabled'}>買</button></li>`).join('')}
function xsLotN(l){return `${xsName(l.id)}（${xsTag(l.id)}）`}
function xsAucAdd(A){if(!S||onEarth()||!A||A.xsy===year())return;A.xsy=year();
  for(const dr of [0,1]){const P=xsPool(dr);if(P.length&&chk(12)){const id=P[rnd(0,P.length-1)],base=dr?75000:48000;A.L.push({k:'xs',id,n:1,base,hid:Math.round(base*(1+Math.random())),st:0})}}}
