  if(m==='rep'){repairArt(id);save();render();const _m=qMsg;qMsg='';qiModal();if(_m)showCraftPop('修復法寶',_m)}
  if(m==='repScrap'){repairArtScrap(id);save();render();const _m=qMsg;qMsg='';qiModal();if(_m)showCraftPop('碎屑修復法寶',_m)}
  if(m==='enh')enhAsk(id,()=>{enhArt(id);save();render();const _m=qMsg;qMsg='';qiModal();if(_m)showCraftPop('強化法寶',_m)});
  if(m==='eq'){equip(id);save();render();artModal()}
  if(m==='uneq'){S.eq[id]=null;save();render();artModal()}
  if(m==='natal'){const a=S.arts.find(x=>x.u===id);if(a&&S.realm>=3&&!S.arts.some(x=>x.natal)){a.natal=1;a.dur=100;log(`以心血祭煉${a.n}，從此成為本命法寶。`,'gold')}save();render();artModal()}
