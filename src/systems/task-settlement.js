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
// 只有執事堂派出的任務，且戰鬥或技藝判定確實落敗，才補一件凡階耗材。
function tkSupplies(t){
  const e=EVENTS.find(x=>x.id===t.e);if(!e)return '';
  const s=evTx(e),material=/藥|丹|草|傷|醫|毒/.test(s)?'herb':/帳|冊|書|抄|信|圖|卷/.test(s)?'ink':/糧|食|獸|蜂|餵|餐/.test(s)?'honey':'fz1';
  // 成功清單最少有兩件低階材料。若本次只值兩張黃符紙，改用一張同樣的紙。
  const value=(t.rew||[]).reduce((sum,v)=>sum+(v.t==='i'?(ITEMS[v.id]?.sell||0)*v.n:0),0);
  const id=ITEMS[material].sell<value?material:'fz1';
  give(id);
  return '\n執事堂補給你一份出勤耗材。得到'+ITEMS[id].n+'×1。';
}
function taskEnd(delta,hurtNow){
  const T=curTask;curTask=null;if(!T||!S.org?.board)return '';
  const t=T.entry||S.org.board.L[T.i];if(!t||t.st)return '';
  // 判定沒過就是失敗；不冒險的選項照舊看有沒有得到貢獻
  const ok=T.out==='win'||T.out!=='fail'&&delta>0&&!hurtNow,safe=T.out==='safe'&&t.d>=3;
  if(ok)S.org.completed=(S.org.completed||0)+1;
  if(!ok){
    t.st=-1;
    const supplies=inSect()&&T.out==='fail'?tkSupplies(t):'';
    if(t.d>=2){const cAmt=Math.max(4,Math.round(8*tier()*t.d*.35));const sAmt=Math.max(8,Math.round(([10,22,65,190,500,1200,2500][S.realm]||2500)*(.18+t.d*.06)));const xAmt=Math.max(10,Math.round(rate()*(.25+t.d*.1)));S.org.c=(S.org.c||0)+cAmt;S.org.earned=(S.org.earned||0)+cAmt;S.stones+=sAmt;const s0=S.stage,w0=S.xw;addXw(xAmt);const xg=S.stage===s0?Math.round(S.xw-w0):xAmt,A=Math.max(0,delta);
    // 總額＝辦事得到的基礎＋苦勞，跟餘額增加的數字相同；基礎那筆由 tkJoin 從內文拿掉，免得算兩次
    return `\n任務失敗，但${inSect()?'執事堂':'書院'}念你迎難而上，仍發放苦勞補償。${orgCur()}+${A+cAmt}（基礎${A}＋苦勞${cAmt}）。靈石+${sAmt}。${xg>0?`歷練修為+${xg}。`:''}`+supplies;}
    return '\n任務失敗。'+supplies;
  }
  t.st=1;S.cnt=S.cnt||{};S.cnt.task=(S.cnt.task||0)+1;
  let x='\n任務完成。';if(T.started!=null)practiceGain('task',T.started,.9);
  if(T.team){x+=`${orgCur()}已與隊友分過。`;T.mates.forEach(id=>{if(NPC[id]&&!NPC[id].dead())favAdd(id,5)})}
  x+=safe?`你走了穩妥的路，只領${orgCur()}與津貼。`:`獎勵：${t.rew.map(giveRew).join('、')}。`;
  {const st=tkStone(t.d,T.out==='win');S.stones+=st;x+=`${inSect()?'執事堂':'書院'}撥下津貼。靈石+${st}。`}
  if(t.d>=4&&!safe)x+=awaken('lead',.05);
  return x;
}
// 失敗結算已經把基礎貢獻併進總額，內文原本那筆就不再寫
const tkJoin=(r,z)=>/（基礎\d+＋苦勞\d+）/.test(z)?r.split(orgCur()+'+').map((p,i)=>i?p.replace(/^\d+。/,''):p).join('')+z:r+z;
