{const rm=relModal;relModal=function(){rm();const n=Object.values(S.wn||{}).filter(s=>s.k>0).length;const row=$('card').querySelector('.row');row&&row.insertAdjacentHTML('beforebegin',`<h4>江湖過客</h4><p class="small">外出歷練時萍水相逢的人，各有各的脾氣與心事。已結識 ${n} 位，幫過 ${S.wnDone||0} 位。</p><div class="row inline"><button data-m="wnlist">查看江湖過客</button></div>`)}}
const AREAN={valley:'百草谷',mist:'黑霧山脈',ruin:'古修遺跡',beast:'萬妖嶺',lake:'墜星湖秘境'};
const wnSt=s=>s.q===2?'心事已了':s.q===1.5?'借了你靈石':s.q===1?'有心事待幫':'';
function wnList(){
  const g=Object.keys(AREAN).map(a=>{const L=(WN[a]||[]).filter(p=>S.wn?.[p.id]?.k);return L.length?`<h4>${AREAN[a]}（${L.length}/${WN[a].length}）</h4><div class="pick">${L.map(p=>{const s=S.wn[p.id];return `<button data-m="wnd" data-id="${p.id}"><b>${esc(p.n)}</b><small>${esc(p.role)}・${WP[p.k].n}・好感 ${s.f}${wnSt(s)?'・'+wnSt(s):''}</small></button>`}).join('')}</div>`:''}).join('');
  modal(`<h3>江湖過客</h3>${g||'<p class="empty">還沒結識任何人。外出歷練時，會遇到形形色色的人。</p>'}<div class="row"><button data-m="rlist">返回人際</button><button class="go" data-m="close">關閉</button></div>`);
}
function wnDetail(id){
  const p=wnFind(id),s=S.wn?.[id];if(!p||!s)return wnList();
  modal(`<h3>${esc(p.n)}</h3><p class="small">${esc(p.role)}・${AREAN[p.area]}・${WP[p.k].n}</p><p>${esc(p.look)}。${esc(p.desc)}</p><p class="gold">「${esc(p.say)}」</p>
  <p class="small">相遇 ${s.k} 次・好感 ${s.f}${s.k>=2?`・喜歡：${ITEMS[p.like]?.n||'—'}`:''}</p>
  ${s.q>=1?`<h4>心事</h4><p class="small">${esc(p.qd)}${s.q===2?'（已了）':''}</p>`:''}
  <div class="row"><button data-m="wnlist">返回</button><button class="go" data-m="close">關閉</button></div>`);
}
Object.assign(OH,{wnlist:()=>wnList(),wnd:id=>wnDetail(id)});
