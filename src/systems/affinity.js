const favGet=id=>Math.max(-100,Math.min(100,(S.fav?.[id]??0)+raceFav(id)));
function favAdd(id,n){S.fav??={};S.fav[id]=Math.max(-100,Math.min(100,(S.fav[id]??0)+n))}
const npcSex=id=>(typeof SEX!=='undefined'&&SEX[id])||NPC[id]?.sex||'m';
const isSameSex=id=>!!id&&npcSex(id)===(S.sex||'m');
const favBar=(v,big,id)=>`<div class="tr fv${big?' big':''}"><b class="mid"></b><i style="left:${v>=0?50:50+v/2}%;width:${Math.abs(v)/2}%" class="${v<0?'neg':(id&&isSameSex(id)?'same':'')}"></i></div>`;
const favTier=v=>v<=-50?'仇深似海':v<=-20?'心存芥蒂':v<10?'點頭之交':v<30?'相識':v<60?'友好':v<85?'知己':'生死之交';
const loveStage=v=>v<30?'萍水相逢，還談不上什麼':v<60?'對你頗有好感，常常想起你':v<85?'心有所屬，只差一個契機':'情根深種（結為道侶將於 V1.0 開放）';
