// 新版可先靠遊歷取得 xt2。領獎不應替玩家走完首次外出。
function xtTakeReward(st,cl){
  if(st.id==='xt2'&&!S.flags.explored&&S.realm===1)S.flags.xtTripPending=true;
  cl[st.id]=1;
  return st.claim();
}
Object.assign(OH,{
  mqtab:id=>{questModal(id)},
  xtclaim:id=>{
    const st=[...XIANTU_STEPS,...GD_STEPS].find(x=>x.id===id);if(!st)return;
    const cl=xtClaimed();if(cl[id]||!xtUnlocked(st)||!st.ok())return;
    const got=xtTakeReward(st,cl);
    log(`完成仙途指引「${st.n}」，獲得：${got}。`,'gold');
    save();render();questModal('guide');
  },
  xtall:()=>{
    const cl=xtClaimed(),got=[];
    for(const st of [...XIANTU_STEPS,...GD_STEPS]){if(cl[st.id]||!xtUnlocked(st)||!st.ok())continue;const g=xtTakeReward(st,cl);got.push(`${st.n}（${g}）`);log(`完成仙途指引「${st.n}」，獲得：${g}。`,'gold')}
    save();render();questModal('guide');if(got.length)$('card').scrollTop=0;
  },
  xtfold:id=>{if(xtOpen.has(id))xtOpen.delete(id);else xtOpen.add(id);questModal('guide')},
  jyfin:()=>{jiuyouFinaleModal()},
  jystay:()=>{if(S){delete S.jyPend;save()}closeModal()},
  jyend:id=>{
    const e=JIUYOU_ENDINGS.find(x=>x.id===id);if(!e||!e.ok()||!jyFinaleReady())return;
    const jy=getJy();jy.act=4;jy.ending=e.id;saveEnding(e.id);
    S.stones+=500;S.ssB=(S.ssB||0)+30;S.jyPend=1;if(!S.title)S.title=e.title;
    const story=e.desc();
    log(`【九幽終局】達成「${e.n}」！獲得靈石 +500、神識 +30、稱號「${e.title}」，並已收錄進永久結局圖鑑。`,'gold');
    save();render();
    modal(`<h3 data-ls="jiuyou/${JY_FIN_ART[e.id]}">${e.n}</h3><p>${story}</p><p class="small">已獲得：靈石 +500、神識 +30、稱號「${e.title}」，若當場圓滿坐化，可多帶一項前世印記入輪迴；選擇留在此世則不再保留這份資格。</p><div class="row"><button data-m="jystay">留在此世繼續遊歷</button><button class="go" data-m="yuanman">圓滿坐化・入輪迴</button></div>`,'big gold');
  }
});
