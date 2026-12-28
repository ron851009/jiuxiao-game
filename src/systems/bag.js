let bagScroll=null;
const bagOpenCats=new Set();
const BAG_CATS=[['pills','丹藥・靈果'],['tal','符籙・陣盤'],['book','典籍・功法・種子'],['ore','煉器材料'],['mat','藥材・靈材・雜物']];
function bagCat(id){
  const it=ITEMS[id]||{},b=typeof pqBase==='function'?pqBase(id):id;
  if(['herb','ginseng','lingzhi','lotus','honey'].includes(b))return 'mat';
  if(it.xw||it.dan||['qi','heal','calm','zjd','pei','nyd','dhd','yyd','jcd','shenxu','shenxin','shenyu','poxu','wanshou','fruit'].includes(b))return 'pills';
  if(it.rd||it.book||['fbook','zpu'].includes(id)||id.startsWith('sd_')||id.startsWith('gf'))return 'book';
  if(it.tal||it.pan||id==='canpan'||id.startsWith('zp')||['fz1','fz2','fz3','ink'].includes(id)||['huo','lei','dun','hus','pj','shx','tl','fy','qx','dhf'].includes(b))return 'tal';
  if(['iron','copper','meteor','leimu','star','dscale','tgy'].includes(id)||it.how==='煉器材料')return 'ore';
  return 'mat';
}
function bagModal(){
  if($('modal').open&&$('card').querySelector('h3')?.textContent==='行囊'){
    bagOpenCats.clear();
    $('card').querySelectorAll('.bag-cats details[open]').forEach(d=>bagOpenCats.add(d.dataset.bag));
  }
  const ids=Object.keys(S.bag).filter(id=>ITEMS[id]&&(S.bag[id]||0)>0);
  const groups={pills:[],tal:[],book:[],ore:[],mat:[]};
  for(const id of ids)groups[bagCat(id)].push(id);
  const catsHtml=BAG_CATS.filter(([k])=>groups[k].length).map(([k,title])=>{
    const arr=groups[k];
    const items=arr.map(id=>{const it=ITEMS[id],w=canUse(id);return `<li data-id="${id}"><div><b>${itCard(id)}</b><span class="sub">持有 ×${S.bag[id]}</span><small>${it.d}</small></div>${w?`<em>${w}</em>`:`<button data-m="use" data-id="${id}">使用</button>`}</li>`}).join('');
    return `<details data-bag="${k}" ${bagOpenCats.has(k)?'open':''}><summary>${title}（${arr.length}種）</summary><ul class="items">${items}</ul></details>`;
  }).join('');
  modal(`<h3>行囊</h3><p>靈石 <b class="gold">${fmtStones(S.stones)}</b>　人間名聲 <b class="gold">${S.fame||0}・${fameT()}</b>　因果 <b class="gold">${karmaText()}</b></p>
  <p class="small">${fameT()}：${FAMED[fameT()]}</p>
  <p class="small">${karmaDesc()}</p>
  <h4>天賦</h4>${(S.talent||[]).length?`<ul class="items">${S.talent.map(k=>`<li><div><b>${TALENTS[k].n}</b><small>${TALENTS[k].d}</small></div></li>`).join('')}</ul>`:'<p class="empty">尚未覺醒。歷練、遊歷、煉丹、畫符與行善時，都有機會覺醒天賦。</p>'}
  <h4>物品</h4>${ids.length?`<div class="bag-cats">${catsHtml}</div>`:'<p class="empty">空空如也。去百草谷走走吧。</p>'}<div class="row"><button class="go" data-m="close">關閉</button></div>`);
}
