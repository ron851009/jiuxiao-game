let mqTab='guide';
function questModal(tab){
  const L=questList(),cl=xtClaimable(),jyReady=jyFinaleReady();
  if(tab)mqTab=tab;
  else if(cl.length)mqTab='guide';
  else if(jyReady)mqTab='jiuyou';
  else if(L.some(q=>q.left!==null&&q.left<=2))mqTab='side';
  const tabs=`<div class="seg" style="margin-bottom:10px">
    <button data-m="mqtab" data-id="guide" class="${mqTab==='guide'?'on':''}">仙途指引${cl.length?`（${cl.length}）`:''}</button>
    <button data-m="mqtab" data-id="jiuyou" class="${mqTab==='jiuyou'?'on':''}">九幽之謎${jyReady?' ✦':''}</button>
    <button data-m="mqtab" data-id="side" class="${mqTab==='side'?'on':''}">支線${L.length?`（${L.length}）`:''}</button>
  </div>`;
  let body='';
  if(mqTab==='guide'){
    const doneMap=xtClaimed(),doneN=XIANTU_STEPS.filter(s=>doneMap[s.id]).length;
    body=`<p class="small">非強制階段目標（已完成 ${doneN}/${XIANTU_STEPS.length}・每世重置）。達到對應境界即解鎖，先達成也會自動計入。</p><div class="mq-list">${XIANTU_STEPS.map(st=>{
      const claimed=!!doneMap[st.id],unl=xtUnlocked(st),can=!claimed&&unl&&st.ok();
      const stLbl=claimed?'已領取':!unl?`需達${REALMS[st.req]?.n||st.stage}期`:can?'可領獎':'進行中';
      return `<div class="mq-item ${claimed||!unl?'done':can?'claim':''}" data-xt="${st.id}">
        <div class="mq-hd"><b>【${st.stage}】${st.n}</b><span class="mq-st">${stLbl}</span></div>
        <div class="mq-d">${st.d}</div>
        <div class="mq-rw">獎勵：${st.rw}</div>
        ${can?`<button type="button" class="mq-btn" data-m="xtclaim" data-id="${st.id}">領取獎勵</button>`:''}
      </div>`;
    }).join('')}</div>`;
  }else if(mqTab==='jiuyou'){
    const jy=getJy(),ends=getEndings();
    const actLabels=['尚未開啟','第一幕已破・待探封卷','第二幕已破・待奪界心鑰','三道線索已齊・待煉虛啟終局','本世終局已成'];
    const nextHint=jy.act<3?JIUYOU_CLUES[jy.act].hint:(S.realm<6?'三道線索已全數集齊，待你修至煉虛期，即可開啟「九幽終局」，也能帶著界心鑰穿過九幽之門。':jy.ending?'本世已見證九幽終局，輪迴至下一世可再衝煉虛收集其餘結局。':'時機已至！點擊下方按鈕即可前往北境開啟「九幽終局」。');
    body=`<p class="small">跨世暗線主線（進度跨輪迴保留）。目前狀態：<b class="gold">${actLabels[Math.min(4,jy.act)]}</b></p>
      <div class="mq-clue">${JIUYOU_CLUES.map(c=>`<span class="${jy.clues.includes(c.id)?'got':''}">${jy.clues.includes(c.id)?'✦ ':'○ '}第${cnNum(c.act)}幕・${c.n}</span>`).join('')}</div>
      <div class="mq-item ${jyReady?'claim':''}">
        <div class="mq-hd"><b>下一步指引</b><span class="mq-st">${jy.clues.length}/3 線索</span></div>
        <div class="mq-d">${nextHint}</div>
        ${jyReady?`<button type="button" class="mq-btn" data-m="jyfin">前往北境・開啟九幽終局</button>`:''}
      </div>
      <h4>永久結局圖鑑（${ends.length}/${JIUYOU_ENDINGS.length}）</h4>
      ${JIUYOU_ENDINGS.map(e=>{const got=ends.includes(e.id);return `<div class="mq-end ${got?'got':''}"><div class="mq-hd"><b>${got?'✦ ':''}${e.n}</b><span class="mq-st">${got?`已達成・稱號「${e.title}」`:'未解鎖'}</span></div><div class="mq-d">${e.cond}</div></div>`}).join('')}`;
  }else{
    body=`<p class="small">點支線查看怎麼完成、去哪裡完成。</p>${L.length?`<div class="pick">${L.map(q=>`<button data-m="qd" data-id="${q.id}"><b>${q.n}</b><small>${q.left===null?'無期限':q.left<=2?`<span class="warn">剩 ${q.left} 個月</span>`:`剩 ${q.left} 個月`}・${q.prog()}</small></button>`).join('')}</div>`:'<p class="empty">目前沒有進行中的支線。下山遊歷時，可能會有人需要你。</p>'}`;
  }
  modal(`<h3>任務</h3>${tabs}${body}<div class="row"><button class="go" data-m="close">關閉</button></div>`);
}
