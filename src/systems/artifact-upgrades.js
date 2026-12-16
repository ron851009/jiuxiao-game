function repairArt(u){const a=S.arts.find(x=>x.u===u);if(!a||a.anc||a.dur>=100||!has(ORE(a.gr)))return;take(ORE(a.gr));a.dur=100;qMsg=`${artName(a)}修復如初。`}
function repairArtScrap(u){const a=S.arts.find(x=>x.u===u);if(!a||a.anc||a.dur>=100||(S.qi.scrap||0)<2)return;S.qi.scrap-=2;a.dur=100;qMsg=`以靈金碎屑×2 將${artName(a)}修復如初。`}
function enhArt(u){
  const a=S.arts.find(x=>x.u===u);const cap=a?.natal?20:10;if(!a||a.lv>=cap)return;
  const o=ORE(a.gr),n=Math.ceil((a.lv+1)/2);if(!has(o,n))return;take(o,n);
  if(Math.random()*100<Math.min(98,Math.max(20,100-a.lv*8)+(inS('qingyun')&&a.b==='jian'?10:0))){a.lv++;qMsg=`強化成功，${artName(a)}。`}else{const keep=a.natal||inS('qianji');if(!keep)a.dur=Math.max(0,a.dur-10);S.qi.scrap=(S.qi.scrap||0)+1;qMsg=`強化失敗，${a.n}靈光一黯${keep?'':'，耐久−10'}。收集到 1 份靈金碎屑。`}
}
