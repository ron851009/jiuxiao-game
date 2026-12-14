  if(m==='rune'){pickR=pickR.includes(id)?pickR.filter(x=>x!==id):pickR.length<3?[...pickR,id]:pickR;talModal()}
  if(m==='tryr'){tryRunes();save();render();const _m=talMsg;talMsg='';talModal();if(_m)showCraftPop('摸索新符',_m)}
  if(m==='draw'){drawTal(id);if(!S.dead){save();render();const _m=talMsg;talMsg='';talModal();if(_m&&$('modal').open&&$('card').querySelector('h3')?.textContent==='洞府符房')showCraftPop('繪製符籙',_m)}}
