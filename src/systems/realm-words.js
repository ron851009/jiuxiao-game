/* ===== V17.6.77：半妖、古魔看到的境界詞 =====
   丹藥說明、地點條件、里程碑、稱號條件與守關者台詞在載入時就寫好了，這裡改成讀取時才依目前角色的種族換字（見 realm-gates.js 的 rx） */
// 原本就是即時計算的欄位（例如丹藥「為什麼不能服」）要保留即時計算，不能在載入時就定死
const rxField=(o,k,f=rx)=>{const g=Object.getOwnPropertyDescriptor(o,k)?.get;if(g){Object.defineProperty(o,k,{get(){return f(g.call(o))},enumerable:true,configurable:true});return}
  let v=o[k];if(typeof v==='string')Object.defineProperty(o,k,{get:()=>f(v),set:x=>{v=x},enumerable:true,configurable:true});
  else if(typeof v==='function')o[k]=function(){const r=v.apply(this,arguments);return Array.isArray(r)?r.map(x=>f(x)):f(r)}};
for(const it of Object.values(ITEMS))for(const k of ['d','no','use'])rxField(it,k);
for(const a of [...AREAS,...TOURS])rxField(a,'why');
for(const m of XIANTU_STEPS)for(const k of ['stage','n','d'])rxField(m,k);
for(const m of GD_STEPS)for(const k of ['stage','n','d0'])rxField(m,k);
for(const t of TITLES)rxField(t,1);
for(const p of Object.values(PEAK))rxField(p,'n');
/* 境界守關的台詞講的是丹田裡的東西，不是境界名 */
const rxCore=s=>typeof s!=='string'||rk()==='ren'?s:rx(s.replace(/你與元嬰之間/,()=>`你與${rn(4)}之間`).replace(/元嬰/g,'元神').replace(/金丹/g,rkw('金丹','妖珠','煞核')));
for(const id in PEAK){const g=GUARD[id];rxField(g,'n');for(const k of ['line','say','win','lose'])rxField(g,k,rxCore);for(const k of ['t','ok','no','r'])for(const o of [g.act,g.pre])if(o)rxField(o,k,rxCore)}
