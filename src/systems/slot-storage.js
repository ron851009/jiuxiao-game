/* 同來源各頁面的寫入共用一把鎖。只有目前持鎖頁可寫，另一頁要操作時交還。
   槽位原文就是版本，直接比較，不另存鎖、不把分頁狀態帶入匯出碼。 */
const slotBase=new Map(),slotJobs=[],slotMutex=KEY+'_slot_write';
let slotHeld=false,slotWaiting=false,slotRelease=null,slotBus=null,slotDb=null;
const slotRaw=k=>localStorage.getItem(slotKey(k))??(k===1?localStorage.getItem(KEY):null);
function slotError(){
  if(!saveFail)saveFail=Date.now();
}
function slotConflict(k){
  slotError();
  queueMicrotask(()=>{
    modal('<h3>存檔已有更新</h3><p>'+k+' 號槽已在其他頁面變更。本頁已停止寫入，請重新載入最新進度。</p><button class="go" data-m="slotReload">重新載入</button>');
  });
  return false;
}
function slotFresh(k){
  if(!LS)return true; // 禁用本機儲存時仍可使用存檔碼
  try{return slotBase.get(k)===slotRaw(k)||slotConflict(k)}
  catch(e){slotError();return false}
}
function slotDrain(){
  slotWaiting=false;slotHeld=true;
  try{while(slotJobs.length)slotJobs.shift()()}
  finally{if(!slotRelease)slotHeld=false}
}
function slotBlocked(){
  slotWaiting=false;slotJobs.length=0;slotError();
  modal('<h3>尚未儲存</h3><p>無法取得存檔寫入權。請關閉其他遊戲頁面、確認瀏覽器儲存權限後重試。</p><button data-m="close">關閉</button>');
}
// 舊瀏覽器用同一 IDB 讀寫交易序列化，資料本身仍只存原有槽位。
function slotFallback(){
  const run=()=>{
    const tx=slotDb.transaction('queue','readwrite');
    const req=tx.objectStore('queue').get(1);
    req.onsuccess=slotDrain;req.onerror=slotBlocked;
  };
  if(slotDb)return run();
  const db=indexedDB.open(slotMutex,1);
  db.onupgradeneeded=()=>db.result.createObjectStore('queue');
  db.onerror=slotBlocked;
  db.onsuccess=()=>{slotDb=db.result;run()};
}
function slotRun(fn){
  if(!LS||slotHeld)return fn();
  slotJobs.push(fn);
  if(slotWaiting)return;
  slotWaiting=true;
  try{
    if(!navigator.locks)return slotFallback();
    const ctl=new AbortController(),ask=()=>slotBus?.postMessage(1);
    ask();
    const ping=setInterval(ask,200),end=setTimeout(()=>ctl.abort(),4500);
    const stop=()=>{clearInterval(ping);clearTimeout(end)};
    navigator.locks.request(slotMutex,{signal:ctl.signal},()=>new Promise(resolve=>{
      stop();
      slotRelease=()=>{slotHeld=false;slotRelease=null;resolve()};
      slotDrain();
      if(!slotBus)slotRelease();
    })).catch(()=>{stop();slotRelease?.();slotBlocked()});
  }catch(e){slotBlocked()}
}
function slotWatch(){
  for(let k=1;k<=SLOT_MAX;k++)slotBase.set(k,slotRaw(k));
  if(navigator.locks)try{
    slotBus=new BroadcastChannel(slotMutex);
    slotBus.onmessage=()=>slotRelease?.();
  }catch(e){}
  window.addEventListener('pagehide',()=>slotRelease?.());
  window.addEventListener('pageshow',e=>{if(e.persisted)slotFresh(curSlot)});
  // 在執行選項、戰鬥及存檔操作前取得寫入權。切換焦點期間舊按鈕失效就放棄。
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('button');
    if(!b)return;
    const m=b.dataset.m;
    if(m==='slotReload'){e.stopImmediatePropagation();location.reload();return}
    if(!(curEv||BT||['slnew','slsw','sldelok','imok','area','tourgo','area2','tourmore','begin'].includes(m)))return;
    const k=curSlot,ev=curEv;
    if(slotHeld&&slotFresh(k))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!slotHeld)slotRun(()=>{if(k===curSlot&&curEv===ev&&b.isConnected&&slotFresh(k))b.click()});
  },true);
}
function writeSlot(n,o){
  const k=clamp(parseInt(n,10)||1,1,SLOT_MAX),raw=JSON.stringify(o),meta=JSON.stringify(slotMetaFrom(o));
  if(!LS){slotError();return false}
  return slotRun(()=>{
    if(!slotFresh(k))return false;
    try{
      // 待選、已結算、分支和所得在同一份快照裡一次寫入。備份失敗也不回滾已成功的主槽。
      localStorage.setItem(slotKey(k),raw);
      slotBase.set(k,raw);
      localStorage.setItem(slotMetaKey(k),meta);
      if(k===1)localStorage.setItem(KEY,raw);
      saveFail=0;saveOkAt=Date.now();return true;
    }catch(e){slotError();return false}
  });
}
function clearSlot(k){
  if(!LS||!slotHeld||!slotFresh(k))return false;
  try{
    if(k===1)localStorage.removeItem(KEY);
    localStorage.removeItem(slotKey(k));slotBase.set(k,null);
    localStorage.removeItem(slotMetaKey(k));return true;
  }catch(e){slotError();return false}
}

function readSlotData(n){
  const k=clamp(parseInt(n,10)||1,1,SLOT_MAX);
  try{
    let raw=localStorage.getItem(slotKey(k));
    if(!raw&&k===1)raw=localStorage.getItem(KEY);
    if(!raw)return null;
    const o=JSON.parse(raw);
    return (o&&o.v===1&&Array.isArray(o.log)&&o.root&&typeof o.root.n==='string')?o:null;
  }catch(e){return null}
}
