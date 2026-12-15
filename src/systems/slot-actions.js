  slsw:(id,n)=>{
    initSlots();const k=clamp(n||1,1,SLOT_MAX);
    if(S&&!creating)save();
    const o=readSlotData(k);
    if(!o){svMsg=`${k} 號槽目前沒有存檔。`;saveModal();return}
    setCurSlot(k);loadSave(o);
  },
  slnew:(id,n)=>{
    initSlots();const k=clamp(n||1,1,SLOT_MAX);
    if(S&&!creating)save();
    setCurSlot(k);clearDraft();closeModal();creating=false;inherit=null;pendW=null;S=null;creation();
  },
  sldel:(id,n)=>{
    initSlots();const k=clamp(n||1,1,SLOT_MAX),meta=readSlotMeta(k);
    if(!meta){svMsg=`${k} 號槽已經是空的。`;saveModal();return}
    const r=REALMS[meta.realm]||REALMS[0];
    modal(`<h3>確認刪除 ${k} 號槽</h3><p>即將刪除：<b class="gold">${esc(meta.name)}</b>（${r.n}・${esc(meta.org)}・${meta.age}歲・第${meta.gen}世）</p><p class="small warn">刪除後無法復原；如需保留請先回上一頁複製存檔碼。</p><div class="row"><button data-m="svopen">取消</button><button class="go" data-m="sldelok" data-i="${k}">確認刪除</button></div>`);
  },
  sldelok:(id,n)=>{
    initSlots();const k=clamp(n||1,1,SLOT_MAX);
    try{localStorage.removeItem(slotKey(k));localStorage.removeItem(slotMetaKey(k));if(k===1)localStorage.removeItem(KEY)}catch(e){}
    if(k===curSlot){
      let nextSlot=0;
      for(let s=1;s<=SLOT_MAX;s++){if(readSlotData(s)){nextSlot=s;break}}
      if(nextSlot){
        setCurSlot(nextSlot);const o=readSlotData(nextSlot);loadSave(o);return;
      }
      setCurSlot(1);clearDraft();closeModal();creating=false;inherit=null;pendW=null;S=null;creation();return;
    }
    svMsg=`已刪除 ${k} 號槽存檔。`;saveModal();
  },
