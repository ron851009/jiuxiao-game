let readMsg='';
{const u0=useItem;useItem=function(id){const it=ITEMS[id];if(!it?.rd)return u0(id);if(!has(id))return;take(id);readMsg=it.use();log(`研讀${it.n}。`,'gold')}}
{const b0=bagModal;bagModal=function(){if(readMsg){const t=readMsg;readMsg='';if($('card').querySelector('h3')?.textContent==='行囊'){if(!bagScroll)bagScroll={c:$('card').scrollTop,d:$('modal').scrollTop};bagOpenCats.clear();$('card').querySelectorAll('.bag-cats details[open]').forEach(d=>bagOpenCats.add(d.dataset.bag))}modal(`<h3>研讀心得</h3><p>${esc(t).replace(/\n/g,'<br>')}</p><div class="row"><button class="go" data-m="bagback">返回行囊</button></div>`);return}b0();if(bagScroll){const bs=bagScroll;bagScroll=null;const c=$('card'),dlg=$('modal');c.scrollTop=bs.c;dlg.scrollTop=bs.d;requestAnimationFrame(()=>{c.scrollTop=bs.c;dlg.scrollTop=bs.d})}}}
/* 書肆、貢獻堂 */
for(const x of [{id:'dj1',p:220,lim:1},{id:'fj1',p:220,lim:1},{id:'qj1',p:220,lim:1},{id:'zj1',p:220,lim:1},{id:'zpu',p:450,lim:1},{id:'canpan',p:150,lim:2}]){QSHOP.push(x);MSHOP.push(x)}
const SPB={baihua:'dj2',zhengyi:'dj2',xuanfu:'fj2',hanyue:'fj2',jinwu:'qj2',tianjian:'qj2',qianji:'zj2',qingyun:'zj2',yunyou:'zj1',yushou:'dj1',xuesha:'qj1',shihun:'zj1'};
SSHOP.push({k:'zpu',c:150,r:0},{k:'canpan',c:60,r:0},{k:'zj2',c:1500,r:2});
{const ss=sectShop;sectShop=function(sid){const L=ss(sid);L.push({k:'zpu',c:150,r:0},{k:'canpan',c:60,r:0});if(SPB[sid])L.push({k:SPB[sid],c:BOOKS[SPB[sid]][1]===2?1500:300,r:BOOKS[SPB[sid]][1]===2?2:0});return L}}
