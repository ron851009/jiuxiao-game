// 執念入道暫時關閉入口：改成 true 就重新開放。資料、劇情與舊存檔的流程都保留（說明頁原文在 tests/fate-guide.txt）。開機讀檔時會先用到，所以用 var
var FATE_OPEN=false;
// 封面已經選了自由問道，創角後不再問一次；執念入道重新開放時才回到下面的選擇頁
function modeFree() {
  const f = () => {
    S.fate = { id: 'free', done: true, mail: null, hist: [], nextDailyM: 9999999 };
    save(); render();
  };
  $('modal').open ? fadeCloseModal(f) : f();
}
function openModePick() {
  if (!FATE_OPEN) { modeFree(); return; }
  modeSel = '';
  fateSelId = '';
  modal(`<h3>選擇入道方式</h3>
    <p style="font-size:13.5px;color:var(--dim);margin:0 0 6px">踏入仙途之前，先點選你這一世的模式，再按「確定」：</p>
    <div class="fate-mode-grid">
      <button type="button" class="fate-mode-btn" data-m="mode_select" data-id="fate" aria-pressed="false">
        <b>執念入道</b>
        <small>背負開局執念，煉氣、築基、金丹穿插紮實主線小任務與大境界大任務，並須於金丹中期了結心結。</small>
      </button>
      <button type="button" class="fate-mode-btn" data-m="mode_select" data-id="free" aria-pressed="false">
        <b>自由問道</b>
        <small>不背負開局執念與主線指引，直接進入原本高自由度的沙盒修仙模式。</small>
      </button>
    </div>
    <div class="row">
      <button type="button" class="go" id="modeConfirmBtn" data-m="mode_confirm" disabled>確定</button>
    </div>`);
  blurModalFocus();
}

function openFatePick() {
  const defs = getFateDefs();
  const keys = ['revenge', 'cure', 'debt'];
  const cards = keys.map(id => {
    const d = defs[id];
    const isSel = fateSelId === id;
    return `<button type="button" class="fate-opt${isSel ? ' sel' : ''}" data-m="fate_select" data-id="${id}" aria-pressed="${isSel}" ${d.ready ? '' : 'disabled'}><b>${d.n}</b><small>${d.desc}</small></button>`;
  }).join('');
  modal(`<h3>執念入道・擇定本世執念</h3>
    <p style="font-size:13px;color:var(--dim);margin:0 0 8px">點選執念細看內容，確認後按「確定」進入遊戲：</p>
    <div class="fate-opts">${cards}</div>
    <div class="row">
      <button type="button" data-m="mode_back">返回</button>
      <button type="button" class="go" id="fateConfirmBtn" data-m="fate_confirm" ${fateSelId ? '' : 'disabled'}>確定，執此念入道</button>
    </div>`);
  blurModalFocus();
}
