function acceptTask(i){
  const t=board()[i];if(!t||t.st)return;
  const started=practiceClock();if(!passMonth())return;
  if(!S.org){orgModal();return}
  teamSel=teamSel.filter(id=>roster().some(([available])=>available===id));
  const n=t.team?teamSel.length:0;
  curTask={i,entry:t,started,d:t.d,lv:DLV[t.d],cm:tCm(t),tb:t.team?teamSel.reduce((s,id)=>s+mateB(id),0):0,team:n,mates:t.team?[...teamSel]:[]};
  teamSel=[];
  const ev=EVENTS.find(e=>e.id===t.e);
  if(!ev||!okEv(ev)){curTask=null;return boardModal()}
  showEvent({id:'org',n:`${sectN()}・${DIFF[t.d]}${t.team?'・組隊':''}任務`,org:1},ev);
}
function taskEnd(delta,hurtNow){
  const T=curTask;curTask=null;if(!T||!S.org?.board)return '';
  const t=T.entry||S.org.board.L[T.i];if(!t)return '';
  const ok=delta>0&&!hurtNow;
  if(ok)S.org.completed=(S.org.completed||0)+1;
  if(!ok){t.st=-1;if(t.d>=2){const cAmt=Math.max(4,Math.round(8*tier()*t.d*.35));const sAmt=Math.max(8,Math.round(([10,22,65,190,500,1200,2500][S.realm]||2500)*(.18+t.d*.06)));const xAmt=Math.max(10,Math.round(rate()*(.25+t.d*.1)));S.org.c=(S.org.c||0)+cAmt;S.org.earned=(S.org.earned||0)+cAmt;S.stones+=sAmt;addXw(xAmt);return `\n任務失敗，但${inSect()?'執事堂':'書院'}念你迎難而上，仍發放苦勞補償：${orgCur()} +${cAmt}、靈石 +${sAmt}、歷練修為 +${xAmt}。`;}return '\n任務失敗。'}
  t.st=1;S.cnt=S.cnt||{};S.cnt.task=(S.cnt.task||0)+1;
  let x='\n任務完成。';if(T.started!=null)practiceGain('task',T.started,.9);
  if(T.team){const sh=(1+.5*T.team)/(T.team+1),adj=Math.round(delta*sh)-delta;S.org.c=Math.max(0,S.org.c+adj);S.org.earned=(S.org.earned||0)+adj;x+=`與隊友分成後，你分得${orgCur()} ${delta+adj}。`;T.mates.forEach(id=>{if(NPC[id]&&!NPC[id].dead())favAdd(id,5)})}
  x+=`獎勵：${t.rew.map(giveRew).join('、')}。`;
  if(t.d>=4||T.team||Math.random()<.65){const sb=[10,22,65,190,500,1200,2500][S.realm]||2500;const stAmt=Math.max(8,Math.round(sb*(.7+t.d*.22)*(.85+Math.random()*.3)));S.stones+=stAmt;x+=`${inSect()?'執事堂':'書院'}另撥津貼靈石 +${stAmt}。`;}
  if(t.d>=4)x+=awaken('lead',.05);
  return x;
}
