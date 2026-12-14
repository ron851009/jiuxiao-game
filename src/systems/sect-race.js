{const ok0=sectOk2,why0=sectWhy2;
  sectOk2=function(sid){if(!ok0(sid))return false;const s=SECTS[sid];if(s.evil)return true;
    if(S.race==='mo'&&!(moTrust()||(S.fame||0)>=3||(S.karma||0)>=5))return false;
    if(yaoOut()&&!YFR.includes(sid)&&(S.fame||0)<(S.hx==='yao'?5:0))return false;return true};
  sectWhy2=function(sid){const w=why0(sid);if(!ok0(sid))return w;const s=SECTS[sid];if(s.evil)return w;
    if(S.race==='mo'&&!(moTrust()||(S.fame||0)>=3||(S.karma||0)>=5))return `${s.n}對古魔遺族有戒心：要名聲 3 或因果 5 以上，證明你的為人`;
    if(yaoOut()&&!YFR.includes(sid)&&(S.fame||0)<(S.hx==='yao'?5:0))return S.hx==='yao'?`你已返本歸妖，${s.n}要名聲 5 以上才肯收`:`${s.n}不太願意收半妖：名聲至少要回到 0`;return w}}
const racePromo=()=>S.race==='mo'&&!moTrust()&&!isEvil()?1.2:1;
