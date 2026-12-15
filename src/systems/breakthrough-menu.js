function preBreak(){
  if(!canBreak())return;
  const nextR=rn(S.realm+1)||'下境',ch=chance(),dc=S.realm===3?demonChance():S.realm===5?demon5():null;
  const chips=[`心境 ${Math.round(S.xj)}/100`];
  if(hurt())chips.push(`<span class="warn">帶傷（突破 −10%）</span>`);
  if((S.ins||0)>0)chips.push(`心有所悟 +${Math.min(S.ins,40)}%${S.ins>=40?'（上限）':''}`);
  if(S.qx)chips.push(`清心丹生效`);
  if(S.realm===2&&S.jcd)chips.push(`降塵丹生效（金丹品質↑）`);
  if(S.realm===3&&(S.dh||0)>0)chips.push(`定魂護體 +${S.dh}%`);
  const items=btPrepItems();
  const listHtml=items.length
    ?`<h4>行囊助益丹符</h4><ul class="items">${items.map(x=>`<li><div><b>${esc(x.title)}</b><small>${esc(x.desc)}</small></div><button data-m="btuse" data-id="${x.id}" class="${x.canUseNow?'craft-ready':''}" ${x.canUseNow?'':'disabled'}>${x.btnTxt}</button></li>`).join('')}</ul>`
    :`<p class="small">行囊中目前沒有可提升本次衝關的丹藥或符籙。</p>`;
  const rateBox=`<p style="font-size:1.05em;margin:6px 0 4px">當前突破成功率：<b class="gold" style="font-size:1.25em">${ch}%</b>${dc!==null?`　｜　心魔關：<b class="gold" style="font-size:1.25em">${dc}%</b>`:''}</p>${S.realm===4?'<p class="small">衝擊化神須先渡三道天雷（渡劫成功後破境機率再 +10%）。</p><p class="small" style="color:#e0605a">扛不住天雷（護體被打穿）時，兩成機率身死道消（元神出竅、護身符、鳳血可擋一次），宜先備好護身符。</p>':''}${S.realm===5?`<p class="small">衝擊${rn(6)}須先過心魔關（比元嬰更難 10%），再渡五道天雷（渡劫成功後破境機率再 +10%）。${S.pxd?'<br>破虛渡厄丹生效中：心魔關 +'+S.pxd.d+'%、天劫雷傷 −'+S.pxd.t+'%。':''}</p><p class="small" style="color:#e0605a">扛不住天雷（護體被打穿）時，兩成機率身死道消（元神出竅、護身符、鳳血可擋一次），宜先備好護身符。</p>`:''}<p class="small">${chips.join(' ・ ')}</p>`;
  const skipN=fateSkipBreakNote();
  modal(`<h3>衝關之前・衝擊${nextR}</h3>${rateBox}${skipN}${btMsg?`<p class="gold">${esc(btMsg)}</p>`:''}${listHtml}<div class="row"><button data-m="close">稍後再衝</button><button class="go" data-m="btgo">${S.realm===4||S.realm===5?'迎戰天劫・衝關':'開始衝關'}</button></div>`);
  btMsg='';
}
