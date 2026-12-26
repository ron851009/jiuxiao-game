  excopy:()=>{const t=$('exTx');if(!t)return;const ok=()=>{svMsg=`已複製到剪貼簿（共 ${t.value.length} 字）。`;saveModal()};const fail=()=>{t.focus();t.select();try{t.setSelectionRange(0,t.value.length)}catch(e){}svMsg='此瀏覽器不允許自動複製：已幫你全選文字框，請直接按「拷貝／複製」。';saveModal()};const fb=()=>{t.focus();t.select();try{t.setSelectionRange(0,t.value.length)}catch(e){}try{if(document.execCommand('copy'))ok();else fail()}catch(e){fail()}};
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t.value).then(ok,fb);else fb()},
  imgo:()=>{const raw=($('imTx')?.value||'').trim();if(!raw){svMsg='請先貼上存檔碼。';saveModal();return}
    let o;try{o=dec(raw)}catch(e){o=null}
    const miss=o?saveMissing(o):['全部'];if(o&&o.v===1&&Array.isArray(o.log)&&miss.length){svMsg=`這串存檔碼可以解開，但內容不完整或數值不合理（${miss.join('、')}），無法匯入。原本的存檔沒有變動。`;saveModal();return}
    if(!o||o.v!==1||!Array.isArray(o.log)||typeof o.realm!=='number'){svMsg=`這串文字無法解析（收到 ${raw.replace(/\s+/g,'').length} 字），常見原因為手機複製不完整、被通訊軟體截斷或漏掉開頭／結尾。`;saveModal();return}
    imPend=o;modal(`<h3>確認匯入至 ${curSlot} 號槽</h3><p>要匯入的存檔：<b class="gold">${esc(svDesc(o))}</b>${o.dead?'（已坐化）':''}</p><p>${S&&!creating?`${curSlot} 號槽目前的進度（${esc(svDesc(S))}）會被取代，無法復原；其他槽位不受影響。`:(m=>m?`${curSlot} 號槽還留著舊角色（${esc(svDesc(m))}），會被取代，無法復原；其他槽位不受影響。`:`將匯入至 ${curSlot} 號槽並立即開始遊玩。`)(readSlotData(curSlot))}</p><div class="row"><button data-m="svopen">取消</button><button class="go" data-m="imok">匯入</button></div>`)},
  imok:()=>{if(!imPend)return;const o=imPend;imPend=null;const bak=S&&!creating?JSON.parse(JSON.stringify(gameSnapshot())):readSlotData(curSlot);
    try{if(loadSave(o)===false){svMsg=saveFailTxt();return saveModal()}log(`匯入存檔至 ${curSlot} 號槽。`,'dim');save();render()}
    catch(e){if(bak){writeSlot(curSlot,bak);try{S=null;start({S:bak})}catch(e2){}}else if(slotBase.get(curSlot)===JSON.stringify(o))clearSlot(curSlot);svMsg=`匯入失敗：這份存檔載入時出錯（${String(e&&e.message||e).slice(0,60)}）。${bak?'原本的存檔已還原，沒有變動。':''}`;saveModal()}},
  svopen:()=>{if(creating&&$('nmIn'))draft.name=$('nmIn').value;saveModal()},
  svback:()=>{if(creating)creation(inherit,true);else closeModal()}
