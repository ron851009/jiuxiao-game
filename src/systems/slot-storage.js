function writeSlot(n,o){
  const k=clamp(parseInt(n,10)||1,1,SLOT_MAX),raw=JSON.stringify(o);
  try{localStorage.setItem(slotKey(k),raw);localStorage.setItem(slotMetaKey(k),JSON.stringify(slotMetaFrom(o)));if(k===1)localStorage.setItem(KEY,raw);saveFail=0;saveOkAt=Date.now()}catch(e){if(!saveFail)saveFail=Date.now()}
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
