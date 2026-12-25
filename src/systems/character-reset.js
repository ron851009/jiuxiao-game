function confirmReset(){
  modal(`<h3>重新開始</h3><p>此世修為與紀事將全部消散，也不會留下前世印記，無法復原。</p><p class="small">${curSlot} 號槽的舊角色會留到新角色建立為止；改變主意，在創角畫面按「已有存檔？匯入」就能載入回來。</p><div class="row"><button data-m="close">再想想</button><button class="go" data-m="new">確定重來</button></div>`);
}
