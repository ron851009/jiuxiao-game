function initSlots(){
  if(slotsReady)return;
  slotsReady=true;
  try{
    const savedCur=parseInt(localStorage.getItem(SLOT_CUR_KEY),10);
    if(savedCur>=1&&savedCur<=SLOT_MAX)curSlot=savedCur;
    if(!LS)return;
    slotWatch();
    slotRun(()=>{
      try{
        const leg=localStorage.getItem(KEY);
        if(leg&&!localStorage.getItem(slotKey(1))&&slotBase.get(1)===leg){
          const o=JSON.parse(leg);
          if(o&&o.v===1&&Array.isArray(o.log))writeSlot(1,o);
        }
      }catch(e){slotError()}
    });
  }catch(e){slotError()}
}
function save(){initSlots();if(!S)return;return writeSlot(curSlot,gameSnapshot())}
