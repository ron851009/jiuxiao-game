function gfChNeed(id,ch){const g=GF[id];if(!g)return {r:0,st:0};const mx=gfMaxR(id);
  if(ch<=1)return {r:g.req||0,st:0};
  if(ch===2){const late=g.gr>=6||(g.req||0)>=mx-1;return {r:late?mx:mx-1,st:0}}
  return {r:mx,st:2}}
function gfChOk(id,ch){const n=gfChNeed(id,ch);return S.realm>n.r||(S.realm===n.r&&(n.st===0||(S.stage||0)>=n.st))}
function gfChTxt(id,ch){const n=gfChNeed(id,ch);return `${REALMS[n.r].n}${n.st?'後期':'期'}`}
function canwuOk(){return !!S&&!!GF[S.gf]&&gfChOk(S.gf,gfCh()+1)}
function canwuNeedTxt(){return gfChTxt(S.gf,gfCh()+1)}
