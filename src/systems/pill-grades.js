/* ===== V1.0.32：丹藥品級、丹房手動控火 ===== */
const PQM={1:.75,2:1,3:1.25,4:1.5},PQN={1:'下品',2:'中品',3:'上品',4:'極品'};
const pqGrade=k=>{const i=String(k).indexOf('~');return i<0?2:+String(k).slice(i+1)};
const pqKey=(id,g)=>g===2?id:id+'~'+g;
const pqBestKey=id=>[4,3,2,1].map(g=>pqKey(id,g)).find(k=>(S.bag[k]||0)>0)||id;
(function(){
  for(const b of ['qi','calm','heal','pei','zjd','jcd','nyd','dhd','yyd']){const o=ITEMS[b];if(!o)continue;
    for(const g of [1,3,4]){const m=PQM[g],k=b+'~'+g,it={...o,n:`${o.n}（${PQN[g]}）`,sell:Math.max(1,Math.round(o.sell*m)),pq:g};delete it.buy;
      if(o.xw){it.xw=Math.round(o.xw*m);it.d=o.d.replace(/修為\+\d+/,'修為+'+it.xw)}
      else if(b==='heal'){const mo={1:4,3:8,4:12}[g];it.d=`傷勢減少${mo}個月。`;it.use=()=>{S.inj=Math.max(0,S.inj-mo);return S.inj?`傷勢減輕，尚需${S.inj}個月`:'傷勢痊癒'}}
      else if(b==='zjd'){const V=[20,10,5].map(v=>Math.round(v*m));it.d=`煉氣修士適用。下次衝擊築基成功率+${V[0]}%；同一次衝關連服，藥效遞減（之後各+${V[1]}%、+${V[2]}%，再之後無效）。`;it.use=()=>{const n=S.zjdN||0,v=V[n]||0;S.zjdN=n+1;S.ins=(S.ins||0)+v;return v?`下次衝關+${v}%${n?'（藥力漸弱）':''}`:'藥力已經飽和，再服也沒有用了'}}
      else if(b==='jcd'){const v=Math.round(15*m);it.d=`築基修士適用。下次結丹成功率+${v}%，金丹品質提升。`;it.use=()=>{S.ins=(S.ins||0)+v;S.jcd=1;return `下次結丹成功率+${v}%，品質提升`}}
      else if(b==='dhd'){const v=Math.round(15*m);it.d=`金丹修士適用。衝擊元嬰時心魔關成功率+${v}%。`;it.use=()=>{S.dh=(S.dh||0)+v;return `心魔關+${v}%`}}
      else if(b==='calm'){it.d=`衝關前服用：突破成功率+${Math.round(8*m)}%、心魔影響減半、走火入魔（反噬）機率大降。背包裡有的話，衝關前會問你要不要服（會挑品級最好的一枚）。`}
      ITEMS[k]=it}}
})();
const DKR={"qi":{"dur":3,"init":48,"ph":[["溫火聚氣",44,66]],"c":"#58b578","mk":"✦","pt":"sprout"},"calm":{"dur":3,"init":38,"ph":[["文火清心",28,46],["收火定息",38,56]],"c":"#67c5ca","mk":"◌","pt":"rings"},"heal":{"dur":4,"init":60,"ph":[["化開藥力",54,73],["回溫養脈",42,59]],"c":"#e88487","mk":"✿","pt":"petal"},"pei":{"dur":4,"init":53,"ph":[["溫養丹胚",46,63],["凝鍊元氣",59,75]],"c":"#ca9a67","mk":"⬡","pt":"grain"},"zjd":{"dur":4,"init":59,"ph":[["猛火融藥",65,81],["文火養丹",36,52]],"c":"#eabb61","mk":"◇","pt":"facet"},"jcd":{"dur":5,"init":62,"ph":[["煉去浮塵",66,82],["冷卻析藥",29,44],["復火凝丹",47,63]],"c":"#bad7ef","mk":"❄","pt":"frost"},"nyd":{"dur":5,"init":58,"ph":[["聚納元靈",53,69],["催火凝核",73,88],["穩住丹氣",55,69]],"c":"#ad83e7","mk":"✵","pt":"spiral"},"dhd":{"dur":5,"init":48,"ph":[["引星定魂",46,61],["壓火鎖魄",27,42],["凝魂封丹",39,53]],"c":"#939de9","mk":"☾","pt":"moon"},"yyd":{"dur":6,"init":57,"ph":[["煉化妖丹",65,80],["文火養嬰",35,51],["回火融星",62,76],["收丹固元",47,60]],"c":"#ed9860","mk":"☀","pt":"sun"}};
const HEAVEN_PILLS=[
  {id:'shenxu',n:'太虛養神丹',sell:4800,mat:{star:4,lotus:2,core3:2},xw:85000,icon:'✶',color:'#b899f6',pattern:'spiral',ph:[['引星入爐',58,73],['煉去濁氣',76,89],['文火養神',32,48],['歸元收丹',52,66]]},
  {id:'shenxin',n:'澄神明心丹',sell:3800,mat:{star:2,lotus:4,honey:4},mind:20,icon:'◈',color:'#6fd7c2',pattern:'rings',ph:[['融雪蓮心',43,58],['收攝心火',26,41],['聚靈留香',57,72],['穩火凝丹',44,57]]},
  {id:'shenyu',n:'天髓續脈丹',sell:3800,mat:{star:2,core3:4,lingzhi:3},heal:18,icon:'✺',color:'#e589a4',pattern:'petal',ph:[['炸裂妖丹外殼',74,88],['散去餘火',34,48],['淬煉天髓',61,75],['封存藥性',45,58]]}
];
for(const p of HEAVEN_PILLS){
  RECIPES.push({id:p.id,t:4,lv:4,realm:5,mat:p.mat});
  PQB.add(p.id);
  DKR[p.id]={dur:7,init:55,ph:p.ph,c:p.color,mk:p.icon,pt:p.pattern};
  for(const g of [1,2,3,4]){
    const key=pqKey(p.id,g),m=PQM[g],it={n:p.n+(g===2?'':`（${PQN[g]}）`),sell:Math.round(p.sell*m),ok:()=>S.realm>=5,no:'需化神期方能承受藥力'};
    if(p.xw){it.xw=Math.round(p.xw*m);it.d=`化神適用。修為+${it.xw}。`}
    if(p.mind){const v=Math.round(p.mind*m);it.d=`化神適用。心境最多+${v}。`;it.use=()=>{const d=Math.min(v,100-S.xj);S.xj+=d;return `心境+${d}`}}
    if(p.heal){const v=Math.round(p.heal*m);it.d=`化神適用。傷勢最多減少${v}個月。`;it.use=()=>{const d=Math.min(v,S.inj||0);S.inj=(S.inj||0)-d;return `傷勢減少${d}個月`}}
    ITEMS[key]=it;
  }
}
