{const sm=saveMissing;saveMissing=function(o){const m=sm(o);if(!o||typeof o!=='object'||m.length)return m;
  if(o.xj===undefined)o.xj=50;if(o.stones===undefined)o.stones=20;
  const R0=REALMS[o.realm];
  if(!Number.isInteger(o.realm)||o.realm<0)m.push('境界（數值不合理）');
  else if(!Number.isInteger(o.stage)||o.stage<0||o.stage>=(R0?.st?.length||4))m.push('小層（超出範圍）');
  if(!Number.isFinite(o.xj)||o.xj<0||o.xj>100)m.push('心境（應在 0～100）');
  if(!Number.isFinite(o.stones)||o.stones<0)m.push('靈石（不可為負）');
  if(o.xw<0)m.push('修為（不可為負）');
  if(o.age<0||o.m<0)m.push('年歲或日期（不可為負）');
  for(const k of ['karma','fame','demon','inj','gg','wx'])if(o[k]!==undefined&&!Number.isFinite(o[k]))m.push(`${k}（不是數字）`);
  return m}}
