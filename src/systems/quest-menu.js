let mqTab='guide';
const xtOpen=new Set();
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
    // V17.6.17：可領獎的置頂＋全部領取；只列目前境界進行中的，其他各收成一行
    const card=st=>{const claimed=!!doneMap[st.id],unl=xtUnlocked(st),can=!claimed&&unl&&st.ok();
      const stLbl=claimed?'已領取':!unl?`需達${rn(st.req)||st.stage}期`:can?'可領獎':'進行中';
      return `<div class="mq-item ${claimed||!unl?'done':can?'claim':''}" data-xt="${st.id}">
        <div class="mq-hd"><b>【${st.stage}】${st.n}</b><span class="mq-st">${stLbl}</span></div>
        <div class="mq-d">${st.id==='xt2'?`${xtField()?'✓':'○'} 曾歷練<br>${S.org||Object.values(S.qdone||{}).filter(v=>v===1).length>=3?'✓':'○'} 拜入宗門／書院，或散修完成 3 件支線`:st.d}</div>
        ${st.id==='xt2'?xtPath(true):S.realm===3?xtGold(st.id):xtZhuji(st.id)}
        <div class="mq-rw">獎勵：${st.rw}</div>
        ${can?`<button type="button" class="mq-btn" data-m="xtclaim" data-id="${st.id}">領取獎勵</button>`:''}
      </div>`};
    const G={claim:[],now:[],early:[],later:[],got:[]};
    for(const st of XIANTU_STEPS){const claimed=!!doneMap[st.id],unl=xtUnlocked(st);
      G[claimed?'got':!unl?'later':st.ok()?'claim':(st.req??0)>=S.realm?'now':'early'].push(st)}
    G.claim.push(...GD_STEPS.filter(st=>!doneMap[st.id]&&xtUnlocked(st)&&st.ok()));G.gd=GD_STEPS;
    const fold=(k,t)=>G[k].length?(xtOpen.has(k)?`<button type="button" class="mq-fold" data-m="xtfold" data-id="${k}"><span>${t} ${G[k].length} 項</span><span>收起 ▾</span></button>${G[k].map(card).join('')}`:`<button type="button" class="mq-fold" data-m="xtfold" data-id="${k}"><span>${t} ${G[k].length} 項</span><span>展開 ▸</span></button>`):'';
    body=`<div class="pick">${S.realm>=3?xtLateGuide(true):S.realm===2?xtJindan(true):xtFoundation(true)||xtAdvice(true)}</div><p class="small">非強制階段目標（已完成 ${doneN}/${XIANTU_STEPS.length}・每世重置）。達到對應境界即解鎖，先達成也會自動計入。</p>
    ${G.claim.length?`<div class="pick"><button class="go" data-m="xtall"><b>全部領取（${G.claim.length}）</b><small>一次領完所有可領的仙途獎勵</small></button></div>`:''}
    <div class="mq-list">${[...G.claim,...G.now].map(card).join('')}${G.claim.length+G.now.length?'':'<p class="empty">目前境界的目標都完成了。</p>'}
    ${fold('early','較早境界未完成')}${fold('later','之後的目標（境界未到）')}${fold('got','已領取')}${fold('gd',`守關者首勝（已勝 ${GD_STEPS.filter(s=>s.ok()).length}）`)}</div>`;
  }else if(mqTab==='jiuyou'){
    const jy=getJy(),ends=getEndings();
    const actLabels=['尚未開啟','第一幕已破・待探封卷','第二幕已破・待奪界心鑰','三道線索已齊・待金丹巔峰啟終局','本世終局已成'];
    const nextHint=jy.act<3?JIUYOU_CLUES[jy.act].hint:(!jyPeak()?'三道線索已全數集齊，待你修至金丹巔峰，即可開啟「九幽終局」，也能帶著界心鑰穿過九幽之門。':jy.ending?'本世已見證九幽終局，輪迴至下一世可再修至金丹巔峰收集其餘結局。':'時機已至！點擊下方按鈕即可前往北境開啟「九幽終局」。');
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
  modal(`<h3>任務</h3>${tabs}${mqTab==='side'?body:rx(body)}<div class="row"><button class="go" data-m="close">關閉</button></div>`);
}
