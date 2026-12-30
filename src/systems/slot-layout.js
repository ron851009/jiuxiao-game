/* ===== V16.5：本機多角色存檔槽（5 個獨立槽位，向下相容舊單一存檔與存檔碼） ===== */
const SLOT_MAX=5,SLOT_CUR_KEY=KEY+'_slot_cur';
const slotKey=n=>`${KEY}_slot_${n}`,slotMetaKey=n=>`${KEY}_slot_meta_${n}`;
let curSlot=1,slotsReady=false;
const slotOrgLabel=o=>o?.sky?.at?(skyAtlas[o.sky.at]?.schools[o.journey?.school]?.split(" ")[0]||"散修"):o?.org?.t==='sect'?(SECTS[o.org.sid]?.n||'青雲宗'):o?.org?.t==='acad'?'天衍書院':'散修';
const slotMetaFrom=o=>({name:o.name||'無名',realm:o.realm||0,race:o.race||'ren',hx:o.hx||'',stage:o.stage||0,org:slotOrgLabel(o),age:Math.floor((o.age||192)/12),gen:o.gen||1,dead:!!o.dead,m:o.m||0,ts:Date.now()});
function fmtSlotTime(ts){if(!ts)return '—';const d=new Date(ts),p=x=>String(x).padStart(2,'0');return `${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`}
function setCurSlot(n){curSlot=clamp(parseInt(n,10)||1,1,SLOT_MAX);try{localStorage.setItem(SLOT_CUR_KEY,String(curSlot))}catch(e){}}
