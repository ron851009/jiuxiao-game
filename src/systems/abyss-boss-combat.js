{const d0=dragonB;dragonB=function(k){let v=d0(k);if(k==='fight'&&S&&curArea?.id==='jiuyou'&&curEv){
  if(curEv.jyBoss){if(moOn())v+=15;v+=(moOn()?60:0)+(S.flags?.jyHeart2==='d'?15:0)+(S.flags?.jyTribe?5:0)}
  if(curEv.tnId==='jy_youming'&&S.flags?.jyPoison)v+=5}
  return v}}
