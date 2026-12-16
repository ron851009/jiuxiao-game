Object.assign(ITEMS,{
  horse:{n:'踏雲駒',d:'坐騎。使用後，外出歷練與下山遊歷的路程耗時減少三成。',buy:1000,sell:300,gr:2,use:()=>{S.ride=Math.max(S.ride||0,1);return '從此出行騎踏雲駒，路上省三成時間'}},
  boat:{n:'流雲梭',d:'飛行法寶。需築基期。使用後，出行耗時減少三分之二。',buy:7500,sell:2000,gr:3,ok:()=>S.realm>=2,no:'需築基期才能駕馭',use:()=>{S.ride=2;return '從此御梭出行，路上省三分之二時間'}}
});
QSHOP.push({id:'horse',p:800},{id:'boat',p:6000});MSHOP.push(QSHOP[QSHOP.length-2],QSHOP[QSHOP.length-1]);
