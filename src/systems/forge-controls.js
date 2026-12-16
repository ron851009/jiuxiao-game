  if(m==='tab-tal')talModal();
  if(m==='tab-qi')qiModal();
  if(m==='qb'){qSel.b=id;qiModal()}
  if(m==='qg'){qSel.gr=i;qiModal()}
  if(m==='qe'){qSel.el=qSel.el===id?'':id;qiModal()}
  if(m==='qr'){qSel.runes=qSel.runes.includes(id)?qSel.runes.filter(x=>x!==id):qSel.runes.length<3?[...qSel.runes,id]:qSel.runes;qiModal()}
  if(m==='forge'){forge();if(!S.dead){save();render();const _m=qMsg;qMsg='';qiModal();if(_m&&$('modal').open&&$('card').querySelector('h3')?.textContent==='洞府器房')showCraftPop('開爐煉器',_m)}}
  if(m==='qash'){qSel.ash=!qSel.ash;qiModal();return}
