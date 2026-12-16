function showExchPop(name,cur,left){
  const ov=$('buyPopOv'),msg=$('buyPopMsg'),tt=$('buyPopTitle');
  if(!ov||!msg)return;
  if(tt){tt.hidden=true;tt.textContent='';tt.className='buy-pop-title';}
  msg.innerHTML=`兌換 <b>${esc(name)}</b><br>${cur}剩餘 <b class="gold">${left}</b>`;
  ov.hidden=false;
}
Object.assign(OH,{obuy:(id,i)=>{const x=shopList()[i],c0=S.org?.c;const nm=x?shopName(x).replace(/<[^>]*>/g,''):'';const cur=orgCur();obuy(i);save();render();shopModal2();if(S.org&&x&&S.org.c<c0)showExchPop(nm,cur,S.org.c)}});
