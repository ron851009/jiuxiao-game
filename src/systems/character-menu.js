function creation(mark,keep=false){
  inherit=mark||null;creating=true;
  if(!keep){pickSex='m';pickRace='ren';rollCount=1;draft=applyMark(newChar(''));draft.sex=pickSex;draft.race='ren'}S=draft;render();
  modal(`<h3>${inherit?'再入輪迴':'踏入仙途'}</h3><p id="crIntro">${crIntro()}</p>
  <label>男角或女角（兩者會遇到不同的人與故事）</label><div class="seg" id="sexSeg"><button data-m="sex" data-id="m" class="${pickSex==='m'?'on':''}">男角</button><button data-m="sex" data-id="f" class="${pickSex==='f'?'on':''}">女角</button></div>
  <label id="raceLabel">出身</label>
  <div class="seg" id="raceSeg" role="group" aria-labelledby="raceLabel">
    ${Object.entries(RACE).filter(([k])=>k==='ren').map(([k,[n]])=>`<button type="button" data-m="race" data-id="${k}" class="${k===pickRace?'on':''}" aria-pressed="${k===pickRace}" aria-expanded="false" aria-controls="race-info-${k}">${n}</button>`).join('')}
  </div>
  ${RTAB.filter(([k])=>k==='ren').map(([k,n,g,b,im])=>`<div class="race-info" id="race-info-${k}" hidden><b>${n}</b><span class="g">優：${g}</span><span class="bd">劣：${b}</span><span class="im">印象：${im}</span></div>`).join('')}
  <label for="nmIn">姓名</label><input id="nmIn" maxlength="8" placeholder="無名" autocomplete="off" value="${esc(keep?(draft.name==='無名'?'':draft.name):'')}">
  <dl class="roll" id="roll"></dl>
  <div class="roll-meta"><p id="rollD" class="small" aria-live="polite"></p><button type="button" class="info-btn" id="rollTipBtn" data-m="rolltip" aria-label="天資挑選建議" title="天資挑選建議">i</button></div>
  <div class="row"><button id="rerollBtn" data-m="reroll">重擲天資</button><button class="go" data-m="begin">入山修行</button></div>
  <div class="row inline"><button data-m="svopen">已有存檔？匯入</button><button type="button" onclick="helpOpen()">玩法說明</button></div>`,'create');
  showRoll();$('nmIn').addEventListener('input',persistDraft);persistDraft();
}
const crIntro=()=>inherit?`第${cnNum(draft.gen)}世。${inherit.k?`前世的${(L=>L.length>1?L.slice(0,-1).join('、')+'與'+L[L.length-1]:L[0])([inherit.n,inherit.extra?.n,inherit.extra2?.n].filter(Boolean))}已注定，其餘天資可重新擲骰。`:'前世未達金丹，本世天資重新生成。'}`:`青石村${pickSex==='f'?'少女':'少年'}，年方十六。天資可無限次重擲。`;
