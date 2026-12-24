function showBuyPop(id,qty=1){
  const it=ITEMS[id],ov=$('buyPopOv'),msg=$('buyPopMsg'),tt=$('buyPopTitle');
  if(!it||!ov||!msg)return;
  if(tt){tt.hidden=true;tt.textContent='';tt.className='buy-pop-title';}
  const q=Math.max(1,parseInt(qty,10)||1);
  msg.innerHTML=`購買 <b>${itCard(id)}</b> ${q}${itemUnit(id)}<br>靈石剩餘 <b class="gold">${fmtStones(S.stones)}</b>`;
  ov.hidden=false;
}
function showCraftPop(title,rawMsg){
  const ov=$('buyPopOv'),msg=$('buyPopMsg'),tt=$('buyPopTitle');
  if(!rawMsg||!ov||!msg)return;
  const isErr=/炸爐|焚毀|灰燼|失敗|崩散|裂成兩半|碎成了粉|沒能穩住|沒能完全|廢符|骨架裂了|已滿/.test(rawMsg);
  if(tt){tt.textContent=title||'煉製結果';tt.className='buy-pop-title'+(isErr?' err':'');tt.hidden=false;}
  msg.innerHTML=itMark(esc(rawMsg)).replace(/\n/g,'<br>');
  ov.hidden=false;
}
$('buyPopOv')?.addEventListener('click',e=>{if(!e.target.closest('.buy-pop-box')||e.target.id==='buyPopOk')$('buyPopOv').hidden=true;});
const matItemHtml=(k,n)=>{const h=S.bag[k]||0,t=`${ITEMS[k].n}${h}/${n}`;return h<n?`<span class="need-miss">${t}</span>`:t};
const matHtml=m=>Object.entries(m).map(([k,n])=>matItemHtml(k,n)).join('、');
const stNeedHtml=s=>S.stones<s?`<span class="need-miss">${s}靈石</span>`:`${s}靈石`;
const nmiss=(bad,t)=>bad?`<span class="need-miss">${t}</span>`:t;
