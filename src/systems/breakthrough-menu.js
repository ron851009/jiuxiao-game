/* V17.6.15 衝關機率標示：只估算顯示，不改任何成功率 */
// 化神：扛過天劫後實際用的突破成功率（渡劫加成 +10% 已算入）
function chanceAfterTrib(){const t=S._trib;S._trib=1;try{return chance()}finally{S._trib=t}}
// 元嬰：過了心魔關後心魔已斬，成嬰率不再扣心魔
function chanceAfterDemon(){const d=S.demon;S.demon=0;try{return chance()}finally{S.demon=d}}
// 元嬰：心魔關與成嬰相乘，這次按下去最終突破的機率
function chanceTotal3(){return Math.round(demonChance()*chanceAfterDemon()/100)}
function preBreak(){
  if(!canBreak())return;
  const nextR=rn(S.realm+1)||'下境',ch=chance(),dc=S.realm===3?demonChance():S.realm===5?demon5():null;
  const chips=[`心境 ${Math.round(S.xj)}/100`];
  if(hurt())chips.push(S.inj<=1?`<span class="gold">傷勢本月痊癒，衝關不扣</span>`:`<span class="warn">帶傷（突破 −10%）</span>`);
  if((S.ins||0)>0)chips.push(`心有所悟 +${Math.min(S.ins,40)}%${S.ins>=40?'（上限）':''}`);
  if(S.gd?.buf===S.realm)chips.push(`<span class="gold">境界守關已過 +5%，失敗少損一半</span>`);
  if(S.qx)chips.push(`清心丹生效`);
  if(S.realm===2&&S.jcd)chips.push(`降塵丹生效（${rn(3)}品質↑）`);
  if(S.realm===3&&(S.dh||0)>0)chips.push(`定魂護體 +${S.dh}%`);
  const items=btPrepItems();
  const listHtml=items.length
    ?`<h4>行囊助益丹符</h4><ul class="items">${items.map(x=>`<li><div><b>${esc(x.title)}</b><small>${esc(x.desc)}</small></div><button data-m="btuse" data-id="${x.id}" class="${x.canUseNow?'craft-ready':''}" ${x.canUseNow?'':'disabled'}>${x.btnTxt}</button></li>`).join('')}</ul>`
    :`<p class="small">行囊中目前沒有可提升本次衝關的丹藥或符籙。</p>`;
  const rateBig=(lb,v)=>`<p style="font-size:1.05em;margin:6px 0 4px">${lb}：<b class="gold" style="font-size:1.25em">${v}%</b></p>`;
  const rateHead=S.realm===3?`${rateBig('這次衝關的成功率（合計）',chanceTotal3())}<p class="small">要先過心魔關 ${dc}%，再${rk()==='ren'?'成嬰':RNM[rk()][4]} ${chanceAfterDemon()}%，兩關都過才算突破；合計是兩者相乘，依目前狀態估算。</p>`
    :S.realm===4?`<p class="small" style="margin:6px 0 2px">第一關・天劫：要扛過三道天雷（尚未開始）</p>${rateBig('第二關・扛過天劫後的突破成功率',chanceAfterTrib())}<p class="small">扛過天劫後仍可能突破失敗；這個百分比不是按下衝關起算的總成功率。渡劫成功的 +10% 已算在內，依目前狀態估算。</p>`
    :`<p style="font-size:1.05em;margin:6px 0 4px">當前突破成功率：<b class="gold" style="font-size:1.25em">${ch}%</b>${dc!==null?`　｜　心魔關：<b class="gold" style="font-size:1.25em">${dc}%</b>`:''}</p>`;
  const rateBox=`${rateHead}${S.realm===4?'<p class="small" style="color:#e0605a">扛不住天雷（護體被打穿）時，兩成機率身死道消（元神出竅、護身符、鳳血可擋一次），宜先備好護身符。</p>':''}${S.realm===5?`<p class="small">衝擊${rn(6)}須先過心魔關（比${rn(4)}更難 10%），再渡五道天雷（渡劫成功後破境機率再 +10%）。${S.pxd?'<br>破虛渡厄丹生效中：心魔關 +'+S.pxd.d+'%、天劫雷傷 −'+S.pxd.t+'%。':''}</p><p class="small" style="color:#e0605a">扛不住天雷（護體被打穿）時，兩成機率身死道消（元神出竅、護身符、鳳血可擋一次），宜先備好護身符。</p>`:''}<p class="small">${chips.join(' ・ ')}</p>`;
  const skipN=fateSkipBreakNote();
  modal(`<h3>衝關之前・衝擊${nextR}</h3>${rateBox}${skipN}${btMsg?`<p class="gold">${esc(btMsg)}</p>`:''}${listHtml}${gdPeakBtn()}<div class="row"><button data-m="close">稍後再衝</button><button class="go" data-m="btgo">${S.realm===5?'闖心魔關・迎天劫':S.realm===4?'迎戰天劫・衝關':'開始衝關'}</button></div>`);
  btMsg='';
}

{const pb=preBreak;preBreak=function(){bkPv=1;try{return pb.apply(this,arguments)}finally{bkPv=0}}}
{const r0=render;render=function(){bkPv=1;try{return r0.apply(this,arguments)}finally{bkPv=0}}}
