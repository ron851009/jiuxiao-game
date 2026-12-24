Object.assign(OH,{
  mride:id=>{S.mount=id||null;save();render();dfTab='mount';dfModal()},
  mfeed:a=>{const [u,k]=a.split(':');mFeed(u,k);save();render();dfTab='mount';dfModal()},
  mrep:u=>{mRepair(u);if(!S.dead){save();render();dfTab='mount';dfModal()}},
  mcraft:k=>{mCraft(k);if(!S.dead){save();render();const _m=mMsg;mMsg='';qiModal();if(_m&&$('modal').open&&$('card').querySelector('h3')?.textContent==='洞府器房')showCraftPop('煉製坐騎',_m)}}
});
function mCraftHTML(){return `<h4>坐騎法寶</h4><ul class="items">${Object.entries(MCRAFT).map(([k,r])=>{const ok=S.realm>=r.need&&Object.entries(r.mat).every(([a,n])=>has(a,n));return `<li><div><b>${tn(MGR[k],r.n)}</b><small>${MOUNT[k].fx}・成功率${qiRate(r.gr)}%・需${['凡人','煉氣','築基'][r.need]}期以上・耗時一個月<br>${matHtml(r.mat)}</small></div><button data-m="mcraft" data-id="${k}" class="${ok?'craft-ready':''}" ${ok?'':'disabled'}>煉製</button></li>`}).join('')}</ul><p class="small">法寶坐騎的維修在洞府經營的「坐騎」頁。</p>`}
