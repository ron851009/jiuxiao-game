/* 存檔安全 */
function saveMissing(o){const m=[];if(!o||typeof o!=='object')return ['全部'];
  if(!o.root||typeof o.root.n!=='string')m.push('靈根');if(typeof o.name!=='string')m.push('名字');
  if(!Number.isFinite(o.realm)||!REALMS[o.realm])m.push('境界');if(!Number.isFinite(o.m))m.push('日期');
  if(!Number.isFinite(o.age))m.push('年歲');if(!Number.isFinite(o.stage))m.push('小層');if(!Number.isFinite(o.xw))m.push('修為');
  return m}
function saveFailTxt(){return `⚠ 尚未儲存：瀏覽器拒絕寫入存檔（可能空間不足或在隱私模式）。${saveOkAt?'上次成功儲存在 '+new Date(saveOkAt).toTimeString().slice(0,5)+'。':''}請先複製下方的存檔碼備份，清出空間後再繼續。`}
