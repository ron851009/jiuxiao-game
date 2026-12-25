function boardPool(){const a=orgA();return EVENTS.filter(e=>e.a===a&&e.w>0&&!e.pri&&(e.gen||!e.c))}
function storyList(){
  const a=orgA(),all=EVENTS.filter(e=>e.a===a&&!e.gen&&(e.pri||e.c)&&okEv(e));
  return [...all.filter(e=>!e.newCall),...all.filter(e=>e.newCall).slice(0,2)];
}
const hasFightEv=e=>!!(e&&(e.foe||e.beast||(e.ch||[]).some(c=>c.r&&/fight\(/.test(c.r.toString()))));
function genBoard(){
  const P=boardPool(),FP=P.filter(hasFightEv),used=new Set(),L=[];
  for(let i=0;i<8&&P.length;i++){
    const team=i>=6&&S.realm>=1,src=(team&&FP.length)?FP:P;
    let e,n=0;do{e=src[rnd(0,src.length-1)];n++}while(used.has(e.id)&&n<20);used.add(e.id);
    const d=team?Math.max(4,Math.min(5,dMax()+1)):Math.max(e.d||1,rnd(1,dMax()));
    L.push({e:e.id,d,team,rew:rollRew(d,team),st:0});
  }
  S.org.board={y:year(),L};
}
function board(){
  if(!S.org.board||S.org.board.y!==year()||S.org.board.L.every(t=>t.st)||
    S.org.board.L.some(t=>!t.st&&!EVENTS.some(e=>e.id===t.e&&okEv(e))))genBoard();
  // 舊清單補上難以上固定的強化礦石
  for(const t of S.org.board.L)if(!t.v){t.v=1;const o=tkOre(t.d)[0];if(!t.st&&o&&!t.rew.some(r=>r.id===o.id&&r.n===o.n))t.rew.unshift(o)}
  return S.org.board.L;
}
const tTitle=ev=>{const t=gx(ev.t).split('\n')[0];return t.length>30?t.slice(0,30)+'…':t};
const tCm=t=>DCM[t.d]*(t.team?1.5:1);
function boardModal(){
  const L=board(),SL=storyList();
  for(const t of L){const e=EVENTS.find(x=>x.id===t.e);if(e?.sk)t.d=e.d||1}
  modal(`<h3>${inAcad()?'委託清單':'任務清單'}</h3><p class="small">每年年初換一批；全部做完也會補新的。難度越高，獎勵越稀有，還可能提升根骨、悟性等素質。每件任務耗時一個月，途中可能另有額外獎勵。</p>
  ${SL.length?`<h4>找上門的事</h4><div class="pick">${SL.map(e=>`<button class="task-one" data-m="ostory" data-id="${e.id}"><b>${esc(tTitle(e))}</b><small>${e.newCall?'宗門派工・一個月':'人物劇情・一個月'}</small></button>`).join('')}</div>`:''}
  <h4>${inAcad()?'書院委託':'任務堂'}</h4><div class="pick">${L.map((t,i)=>{const ev=EVENTS.find(e=>e.id===t.e);return `<button class="task-one" data-m="otk" data-i="${i}" ${t.st?'disabled':''}><b><span class="dif d${Math.min(4,t.d)}" style="display:inline-block;margin:0 6px 0 0;padding:0 8px;border:1px solid;border-radius:10px;font-size:13px">${DIFF[t.d]}${t.team?'・組隊':''}</span>${esc(tTitle(ev))}</b><small>${t.st===1?'已完成':t.st===-1?'失敗':(p=>`${orgCur()} ${p.c}・靈石 ${p.s}・${t.rew.map(rewLb).join('、')}`)(tkPreview(t))}</small></button>`}).join('')}</div>
  <div class="row"><button data-m="org">返回</button><button class="go" data-m="close">關閉</button></div>`);
}
