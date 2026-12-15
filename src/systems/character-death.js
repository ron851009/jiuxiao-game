function die(why){
  S.dead=true;
  S.mark=makeMark();
  log(why==='圓滿坐化'?'修行圓滿，於洞府中含笑坐化，一點真靈遁入輪迴。':why==='壽元耗盡'?`${why}，坐化於洞府之中。`:`${why}，身死道消。`,why==='圓滿坐化'?'gold':'red');
  save();render();deathModal();
}
