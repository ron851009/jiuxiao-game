Object.assign(OH,{
  pfree:u=>{pFreeAsk=u;const p=(S.pets||[]).find(x=>x.u===u);if(!p)return;const loss=p.loy>=80?8:p.loy>=50?4:1;modal(`<h3>放生${petN(p)}</h3><p>${petN(p)}已經陪了你 ${Math.floor(p.age/12)} 年，忠誠 ${p.loy}。放生後契約解除，牠會回到山林，不會再回來當你的靈寵。</p><p class="small">心境−${loss}、因果+1。忠誠 50 以上的靈寵，多年後可能在歷練中回來報恩。</p><div class="row"><button data-m="pfreeok" data-id="${u}">放生</button><button class="go" data-m="pfreeno">再想想</button></div>`)},
  pfreeok:u=>{petFree(u);save();render();dfTab='pet';dfModal()},
  pfreeno:()=>{dfTab='pet';dfModal()}
});
