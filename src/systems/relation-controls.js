  if(m==='rd')relDetail(id);
  if(m==='rlist')relModal();
  if(m==='gift'){giveGift(id);save();render();relDetail(id.split(':')[0])}
  if(m==='npcheal'||m==='npccure'){npcRescue(id,m==='npccure');save();render();relDetail(id.split(':')[0])}
