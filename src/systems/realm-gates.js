function life(){
  const body=S.sky&&S.sky.at<S.sky.top?S.sky.hold[S.sky.top]:S;
  const base=REALMS[body.realm].life;
  return Math.floor(base*(bloodB('life')+(S.race==='yao'?.1:0)))+base+(S.gg-5)+(S.lifeB||0)+Math.floor(base*rootLifeB())+(hasT('life')?Math.floor(base*.1):0)+Math.round((GF[body.gf||'tuna']?.life||0)*[0,.5,.75,1][body.gfp?.[body.gf]||1]);
}
const need=()=>R().need[S.stage];
const RNM={ren:['凡人','煉氣','築基','金丹','元嬰','化神','煉虛'],yao:['凡胎','開靈','鍛骨','凝珠','蛻凡','妖神','妖聖'],mo:['凡軀','引魔','鑄骨','凝煞','鍛魂','魔尊','魔聖']};
const rk=()=>S?.race==='mo'?'mo':S?.race==='yao'&&S?.hx!=='ren'?'yao':'ren';
const BRK={ren:['引氣入體','衝擊築基','凝結金丹','碎丹成嬰','渡劫化神','煉神返虛','境界圓滿'],yao:['啟靈開智','淬血鍛骨','凝煉妖珠','褪殼蛻凡','歷劫登神','妖神成聖','境界圓滿'],mo:['引魔入體','鑄煉魔骨','聚煞凝核','煉煞鍛魂','渡劫稱尊','凝魔成聖','境界圓滿']};
for(const names of Object.values(RNM))names.push('合體','大乘','道極');
const rn=(i=S.realm)=>RNM[rk()][i]||REALMS[i]?.n||'';
/* 說的是玩家自己境界的字句：半妖、古魔換成自己的叫法（故人、敵人與故事原文不經過這裡，「築基丹」是丹名不換） */
const RXK={凡人:0,煉氣:1,築基:2,結丹:3,金丹:3,元嬰:4,結嬰:4,成嬰:4,化神:5,煉虛:6};
const rx=s=>typeof s!=='string'||rk()==='ren'?s:s.replace(/凡人|煉氣|築基(?!丹)|結丹|金丹|元嬰|結嬰|成嬰|化神|煉虛/g,m=>rn(RXK[m]));
const rkw=(ren,yao,mo)=>({ren,yao,mo})[rk()];
// 看別的存檔時，照那個角色自己的種族
const rnOf=(o,i=o.realm||0)=>RNM[o.race==='mo'?'mo':o.race==='yao'&&o.hx!=='ren'?'yao':'ren'][i]||REALMS[i]?.n||REALMS[0].n;
const lastStage=()=>S.stage===R().st.length-1;
const atNeck=()=>lastStage()&&S.xw>=need();
const canBreak=()=>!(S.realm===4&&S.flags?.skyLanding&&!S.sky?.at)&&atNeck()&&(!S.sky||S.sky.at===S.sky.top)&&S.realm<6&&(S.realm!==5||lawAny());
const atRealmCap=()=>S.realm===6&&atNeck();
const capDone=()=>atRealmCap()&&(S.base||0)>=10;
