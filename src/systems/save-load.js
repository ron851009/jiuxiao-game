/* ===== V1.0.11：存檔——瀏覽器存檔＋匯出匯入（已移除 Claude 雲端存檔） ===== */
const LS=(()=>{try{const k='__jx_t';localStorage.setItem(k,'1');const ok=localStorage.getItem(k)==='1';localStorage.removeItem(k);return ok}catch(e){return false}})();
const svDesc=o=>`${o.name||'無名'}・第${o.gen||1}世・${(REALMS[o.realm]||REALMS[0]).n}・${date(o.m||0)}`;
function loadSave(o){
  initSlots();closeModal();creating=false;inherit=null;pendW=null;clearDraft();S=null;
  writeSlot(curSlot,o);
  start({S:o});
}
