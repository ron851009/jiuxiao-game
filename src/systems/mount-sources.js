/* 取得：坊市（改為加入坐騎欄） */
ITEMS.horse.d='坐騎（活的，要餵養）。使用後加入坐騎欄：外出歷練與下山遊歷的路程耗時減少三成。';ITEMS.horse.use=()=>addMount('horse');
ITEMS.boat.d='飛行法寶坐騎。需築基期。使用後加入坐騎欄：出行耗時減少三分之二；會損耗，耐久低於五成要維修。';ITEMS.boat.use=()=>addMount('boat');
Object.assign(ITEMS,{
  m_zhuifeng:{n:'追風豹（幼）',d:'御獸宗的坐騎。使用後加入坐騎欄：路程−50%、勝算+5%。活的，要餵養。',gr:3,use:()=>addMount('zhuifeng')},
  m_muyuan:{n:'機關木鳶',d:'千機樓的機關坐騎。使用後加入坐騎欄：路程−50%、逃跑把握+10%。不用餵養，但會損耗。',gr:3,use:()=>addMount('muyuan')},
  m_tuo:{n:'行商駝',d:'雲遊散盟的駝獸。使用後加入坐騎欄：路程−35%、坊市買價九五折。活的，要餵養。',gr:2,use:()=>addMount('tuo')}
});
/* 取得：宗門貢獻堂 */
{const ss=sectShop;sectShop=function(sid){const L=ss(sid);if(sid==='yushou')L.unshift({k:'m_zhuifeng',c:800,r:1});if(sid==='qianji')L.unshift({k:'m_muyuan',c:900,r:1});if(sid==='yunyou')L.unshift({k:'m_tuo',c:500,r:0});return L}}
