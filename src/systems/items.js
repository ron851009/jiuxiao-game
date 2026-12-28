const ITEMS={
  herb:{n:'凝露草',d:'常見靈草。服用修為+20。',sell:8,xw:20},
  ginseng:{n:'百年紫參',d:'百年靈藥。服用修為+250。',sell:80,xw:250},
  qi:{n:'聚氣丹',d:'凡人、煉氣適用。修為+120。',buy:60,sell:40,xw:120,ok:()=>S.realm<=1,no:'藥力太弱，對築基修士已無作用'},
  pei:{n:'培元丹',d:'築基適用。修為+800。',buy:300,sell:195,xw:800,ok:()=>S.realm===2,no:'需築基期方能承受藥力'},
  calm:{n:'清心丹',d:'衝關前服用：突破成功率+8%、心魔影響減半、走火入魔（反噬）機率大降。背包裡有的話，衝關前會問你要不要服。',buy:160,sell:105,how:'衝關前服用'},
  heal:{n:'回春丹',d:'傷勢減少六個月。',buy:90,sell:60,ok:()=>hurt(),no:'你並未受傷',use:()=>{S.inj=Math.max(0,S.inj-6);return S.inj?`傷勢減輕，尚需${S.inj}個月`:'傷勢痊癒'}},
  zjd:{n:'築基丹',d:'煉氣修士適用。下次衝擊築基成功率+20%；同一次衝關連服，藥效遞減（第二顆+10%、第三顆+5%，之後無效）。',buy:400,sell:260,ok:()=>S.realm===1,no:'只對煉氣修士有用',use:()=>{const n=S.zjdN||0,v=[20,10,5][n]||0;S.zjdN=n+1;S.ins=(S.ins||0)+v;return v?`下次衝關+${v}%${n?'（藥力漸弱）':''}`:'藥力已經飽和，再服也沒有用了。'}},
  fruit:{n:'延壽果',d:'服用後壽元+5年。',sell:150,use:()=>{S.lifeB=(S.lifeB||0)+5;const a=awaken('life',.15,true);return `壽元增至${life()}年${a?'。'+a:''}`}},
  core1:{n:'一階妖丹',d:'可煉清心丹、回春丹、培元丹，亦可用於一階煉器、製陣及餵養靈寵。',how:'煉丹、煉器、製陣、餵養',sell:25},
  core2:{n:'二階妖丹',d:'可煉築基丹、降塵丹、凝元丹，亦可用於二階煉器、餵養及墨麟等靈寵進化。',how:'煉丹、煉器、餵養、靈寵進化',sell:90},
  honey:{n:'靈蜂蜜',d:'清甜潤心。心境+8。',sell:12,use:()=>{S.xj=clamp(S.xj+8,0,100);return '心境+8'}},
  lingzhi:{n:'火靈芝',d:'珍稀靈藥。服用修為+400。小蓮的爺爺在等它。',sell:150,xw:400}
};
const SHOP=['qi','calm','heal','pei','zjd'];
const resaleCeiling=id=>ITEMS[id]?.sell?Math.round(Math.round(ITEMS[id].sell*1.2)*1.3):0;
const price=id=>Math.max(resaleCeiling(id)+1,Math.round(ITEMS[id].buy*(S.flags.discount?.8:1)*(hasT('trade')?.9:1)*fameShop()));
const sellP=id=>Math.round(ITEMS[id].sell*(hasT('trade')?1.2:1));
function canUse(id){
  const it=ITEMS[id];
  if(it.how)return it.how;
  if(!it.xw&&!it.use)return '只能出售';
  if(it.ok&&!it.ok())return it.no;
  if(it.xw&&atNeck())return '修為已至瓶頸，服之無益';
  return '';
}
