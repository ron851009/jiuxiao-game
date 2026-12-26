/* ===== V1.0.11：存檔——瀏覽器存檔＋匯出匯入（已移除 Claude 雲端存檔） ===== */
const LS=(()=>{try{const k='__jx_t';localStorage.setItem(k,'1');const ok=localStorage.getItem(k)==='1';localStorage.removeItem(k);return ok}catch(e){return false}})();
const svDesc=o=>`${o.name||'無名'}・第${o.gen||1}世・${rnOf(o)}・${date(o.m||0)}`;
function loadSave(o){
  initSlots();if(LS&&(!slotFresh(curSlot)||writeSlot(curSlot,o)===false))return false;
  closeModal();creating=false;inherit=null;pendW=null;clearDraft();S=null;
  start({S:o});
}
