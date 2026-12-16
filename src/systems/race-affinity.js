const RIGHT=['lin','su','qin','lu','xu','shen','han','ying','mowen','guyan','helian','yuejian','fangcun','xieqx'];
function raceFav(id){
  if(S.race==='mo'&&!moTrust()){if(RIGHT.includes(id))return -15;if(['hongxiao','wuming'].includes(id))return 10}
  if(yaoOut()){if(['huamian','aman'].includes(id))return 10;if(RIGHT.includes(id))return S.hx==='yao'?-10:-5}
  return 0;
}
