const INTS=[{k:'atk',w:50,d:'作勢撲擊'},{k:'charge',w:20,d:'正在蓄力——下一回合將發動重擊！'},{k:'guard',w:15,d:'縮身防守，本回合受到的傷害減半'},{k:'rage',w:15,d:'雙目赤紅，狂暴撲來'}];
function nextIntent(){
  const K=fk();if(BT.charge){BT.intent={k:'smash',d:K.smash};return}
  let t=Math.random()*100;const x=INTS.find(x=>(t-=x.w)<0)||INTS[0];BT.intent={...x,d:K.ints[INTS.indexOf(x)]};
}
