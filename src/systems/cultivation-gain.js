function addXw(n){
  if(typeof fateBlocked==='function'&&fateBlocked()){
    const cap=Math.floor(need()*.9);
    if(S.xw>=cap){
      if(!S.fate.blockNotified){S.fate.blockNotified=1;log(fateBlockMsg(),'red')}
      return false;
    }
    S.xw=Math.min(cap,S.xw+n);
    return false;
  }
  S.xw+=n;
  while(S.xw>=need()&&!lastStage()){
    S.xw-=need();S.stage++;
    log(`修為精進，晉入${rn()}${R().st[S.stage]}。`,'gold');
    if(typeof fateBlocked==='function'&&fateBlocked()){
      S.xw=Math.min(S.xw,Math.floor(need()*.9));
      if(!S.fate.blockNotified){S.fate.blockNotified=1;log(fateBlockMsg(),'red')}
      return false;
    }
  }
  if(atNeck()){S.xw=need();return true}
  return false;
}
