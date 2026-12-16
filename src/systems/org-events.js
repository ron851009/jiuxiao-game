EVENTS.push(...SEV,...AEV);
EVENTS.forEach(e=>{e.id=e.t.slice(0,10)});
function orgPick(a){
  const pool=EVENTS.filter(e=>e.a===a&&okEv(e));
  const pri=pool.filter(e=>e.pri);
  if(pri.length&&Math.random()<.6)return pri[rnd(0,pri.length-1)];
  const ws=pool.filter(e=>e.w>0),rc=S.recent||[],wt=e=>e.w*(rc.includes(e.id)?.1:1);
  let t=Math.random()*ws.reduce((s,e)=>s+wt(e),0);
  return ws.find(e=>(t-=wt(e))<0)||ws[0];
}
function orgTask(){
  if(!S.org)return;
  if(!passMonth())return;
  if(!S.org){orgModal();return}
  const sect=inSect();
  showEvent({id:'org',n:sect?`${sectN()}・任務堂`:'天衍書院・委託',org:1},orgPick(sect?'sect':'acad'));
}
