let svMsg='',imPend=null;var saveFail=0,saveOkAt=0;
function saveModal(){
  initSlots();
  if(S&&!creating)save();
  if(saveFail&&!svMsg)svMsg=saveFailTxt();
  const code=S&&!creating?enc(JSON.stringify(gameSnapshot())):'';
  const slotsHtml=Array.from({length:SLOT_MAX},(_,idx)=>{
    const n=idx+1,meta=readSlotMeta(n),isCur=n===curSlot;
    if(meta){
      const r=REALMS[meta.realm]||REALMS[0],st=r.st?.[meta.stage]?'・'+r.st[meta.stage]:'';
      const act=isCur&&!creating?`<button data-m="sldel" data-i="${n}">刪除</button>`:`<span class="btns"><button data-m="slsw" data-i="${n}">${isCur?'載入':'切換'}</button><button data-m="sldel" data-i="${n}">刪除</button></span>`;
      return `<li><div><b>${n} 號槽・${esc(meta.name)}</b>${(isCur||meta.dead)?`<span class="sub">${[isCur?'使用中':'',meta.dead?'已坐化':''].filter(Boolean).join('・')}</span>`:''}<small>${rnOf(meta)}${st}・${esc(meta.org)}・${meta.age}歲・第${meta.gen}世<br>存檔：${fmtSlotTime(meta.ts)}</small></div>${act}</li>`;
    }
    return `<li><div><b>${n} 號槽・空白槽位</b>${isCur?'<span class="sub">使用中</span>':''}<small>尚未建立角色，可在此開新局體驗其他流派。</small></div><button data-m="slnew" data-i="${n}">開新局</button></li>`;
  }).join('');
  modal(`<h3>存檔</h3>${svMsg?`<p class="gold">${esc(svMsg)}</p>`:''}
  <p class="small">${LS?'進度會自動存在這個瀏覽器的角色槽位裡，可一鍵切換多開；換手機或清除瀏覽資料時，請用下方存檔碼備份。':'<span class="r">這個瀏覽器不讓遊戲在本機存檔，重新整理就會清空。請常用下面的匯出備份。</span>'}</p>
  <h4>角色存檔槽（目前：${curSlot} 號槽）</h4><ul class="items">${slotsHtml}</ul>
  <h4>匯出 ${curSlot} 號槽存檔${code?`（共 ${code.length} 字）`:''}</h4>${code?`<p class="small">把這串文字複製下來，存到備忘錄或傳給自己，就是一份備份。</p><textarea id="exTx" class="svt" rows="4" readonly>${code}</textarea><div class="row inline"><button data-m="excopy">複製</button></div>`:'<p class="empty">目前槽位還沒有進行中的存檔。</p>'}
  <h4>匯入存檔至 ${curSlot} 號槽</h4><p class="small">貼上之前匯出的文字，將覆蓋目前選中的 ${curSlot} 號槽（不影響其他槽位）。</p><textarea id="imTx" class="svt" rows="4" placeholder="JXXL1:……"></textarea><div class="row inline"><button data-m="imgo">檢查並匯入</button></div>
  <div class="row"><button class="go" data-m="svback">${creating?'返回創角':'關閉'}</button></div>`);
  svMsg='';
}
