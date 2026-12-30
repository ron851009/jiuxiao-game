  if(m==='use'){if($('card').querySelector('h3')?.textContent==='行囊')bagScroll={c:$('card').scrollTop,d:$('modal').scrollTop};useItem(id);save();render();bagModal()}
  if(m==='mbuy'){const q=Math.max(1,i||1);const ok=mbuy(id,q);if(ok)delete shopQty[id];save();render();shopModal();if(ok)showBuyPop(id,q)}
  if(m==='buy'){if(onEarth()&&earthRank(id)>3)return;const it=ITEMS[id],q=Math.max(1,i||1),tot=price(id)*q;let ok=false;if(S.stones>=tot){S.stones-=tot;give(id,q);delete shopQty[id];log(`於清河坊市購得${it.n}${q>1?'×'+q:''}。`,'dim');save();render();ok=true}shopModal();if(ok)showBuyPop(id,q)}
  if(m==='sell'){const it=ITEMS[id];if(has(id)){take(id);S.stones+=sellP(id);awaken('trade',.01,true);save();render()}shopModal()}
