function initSlots(){
  if(slotsReady)return;
  slotsReady=true;
  try{
    const savedCur=parseInt(localStorage.getItem(SLOT_CUR_KEY),10);
    if(savedCur>=1&&savedCur<=SLOT_MAX)curSlot=savedCur;
    const leg=localStorage.getItem(KEY);
    if(leg&&!localStorage.getItem(slotKey(1))){
      const o=JSON.parse(leg);
      if(o&&o.v===1&&Array.isArray(o.log)){
        localStorage.setItem(slotKey(1),leg);
        localStorage.setItem(slotMetaKey(1),JSON.stringify(slotMetaFrom(o)));
      }
    }
  }catch(e){}
}
function save(){initSlots();if(!S)return;writeSlot(curSlot,gameSnapshot())}
