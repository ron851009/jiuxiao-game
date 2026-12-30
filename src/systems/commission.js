const daiFee=r=>Math.round((ITEMS[r.id].buy||ITEMS[r.id].sell*2.5)*.3);
function daiMax(r){
  // 沒有市價的丹（鎮心砂）算不出酬勞，坊市不代煉
  if(!r||onEarth()&&earthRank(r.id)>3||!(daiFee(r)>0))return 0;
  const fee=daiFee(r),stCap=Math.floor(S.stones/fee);
  const matCap=Math.min(...Object.entries(r.mat).map(([k,n])=>Math.floor((typeof pqCount==='function'?pqCount(k):(S.bag[k]||0))/n)));
  return Math.max(0,Math.min(99,stCap,matCap));
}
function daiLian(i,qty=1){
  const r=RECIPES[i];if(!r||r.cure)return;
  const q=Math.min(Math.max(1,parseInt(qty,10)||1),daiMax(r));
  if(q<1)return;
  const fee=daiFee(r);let done=0,ok=0;
  for(let t=0;t<q;t++){
    if(!hasMat(r)||S.stones<fee)break;
    for(const [k,n] of Object.entries(r.mat))take(k,n);
    S.stones-=fee;
    if(!passDays(10))return;
    done++;
    if(chk(90)){give(r.id);ok++}
  }
  delete daiQty[i];
  if(!done)return;
  if(done===1){
    if(ok){log(`請坊市丹師代煉${ITEMS[r.id].n}（耗時十日），付了三成的酬勞${fee}靈石。`,'dim');shopMsg=`十日後，丹師把一枚${ITEMS[r.id].n}交到你手上。`}
    else{shopMsg='十日後，丹師歉然搖頭：這一爐炸了。酬勞照收，材料賠不回來。'}
  }else{
    const totFee=fee*done,totDays=done*10,fail=done-ok;
    log(`請坊市丹師代煉${ITEMS[r.id].n}×${done}（耗時${totDays}日，酬勞${totFee}靈石），成丹${ok}枚${fail?`，炸爐${fail}爐`:''}。`,'dim');
    shopMsg=`${totDays}日後，代煉 ${done} 份${ITEMS[r.id].n}結算完成：成丹 ${ok} 枚${fail?`，炸爐 ${fail} 爐`:'，全數成丹'}（共付酬勞 ${totFee} 靈石）。`;
  }
}
