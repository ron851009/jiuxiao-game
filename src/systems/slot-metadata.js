function readSlotMeta(n){
  const k=clamp(parseInt(n,10)||1,1,SLOT_MAX);
  try{
    const m=localStorage.getItem(slotMetaKey(k));
    if(m){const o=JSON.parse(m);if(o&&typeof o.realm==='number'&&o.race)return o}
  }catch(e){}
  const d=readSlotData(k);
  if(!d)return null;
  const meta=slotMetaFrom(d);
  try{localStorage.setItem(slotMetaKey(k),JSON.stringify(meta))}catch(e){}
  return meta;
}
