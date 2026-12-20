const TOURN={east:'清河渡口',north:'邊城荒村',home:'回鄉・青石村'};
const TNAREA={...TOURN,valley:'百草谷',mist:'黑霧山脈',ruin:'古修遺跡',beast:'萬妖嶺',lake:'墜星湖秘境'};
{const rm=relModal;relModal=function(){rm();const met=Object.keys(TNP).filter(k=>!TNP[k].main&&S.tn?.[k]?.s>0).length;const row=$('card').querySelector('.row');row&&row.insertAdjacentHTML('beforebegin',`<h4>人間故人</h4><p class="small">下山遊歷時一再相逢的人，每人都有自己的一段人生。已結識 ${met} 位。</p><div class="row inline"><button data-m="tnlist">查看人間故人</button></div>`)}}
function tnList(){
  const g=Object.keys(TOURN).map(a=>{const L=Object.entries(TNP).filter(([k,p])=>p.a===a&&!p.main&&S.tn?.[k]?.s>0);return L.length?`<h4>${TOURN[a]}（${L.length}）</h4><div class="pick">${L.map(([k,p])=>{const s=S.tn[k];return `<button data-m="tnd" data-id="${k}"><b>${esc(p.n)}</b><small>${esc(p.role)}・${s.x?'故事已了':`第 ${s.s}/${p.segs} 段`}</small></button>`}).join('')}</div>`:''}).join('');
  const mlist=(t,f)=>{const M=Object.entries(TNP).filter(([k,p])=>p.main&&f(p.a)&&S.tn?.[k]?.s>0);return M.length?`<h4>${t}（${M.length}）</h4><div class="pick">${M.map(([k,p])=>{const s=S.tn[k];return `<button data-m="tnd" data-id="${k}"><b>${esc(p.n)}</b><small>${TNAREA[p.a]}・${s.x?'已完結':`第 ${s.s}/${p.segs} 段`}</small></button>`}).join('')}</div>`:''};
  const mh=mlist('歷練主線',a=>!TOURN[a])+mlist('遊歷主線',a=>!!TOURN[a]);
  const E=Object.entries(TNP).filter(([k,p])=>!p.main&&!TOURN[p.a]&&S.tn?.[k]?.s>0);const ex=E.length?`<h4>歷練故事（${E.length}）</h4><div class="pick">${E.map(([k,p])=>{const s=S.tn[k];return `<button data-m="tnd" data-id="${k}"><b>${esc(p.n)}</b><small>${TNAREA[p.a]}・${s.x?'故事已了':`第 ${s.s}/${p.segs} 段`}</small></button>`}).join('')}</div>`:'';
  modal(`<h3>人間故人</h3>${mh}${ex}${g||(mh||ex?'':'<p class="empty">還沒有故人。下山遊歷時，會遇到一些一再重逢的人。</p>')}<div class="row"><button data-m="rlist">返回人際</button><button class="go" data-m="close">關閉</button></div>`);
}
function tnDetail(k){const p=TNP[k],s=S.tn?.[k];if(!p||!s)return tnList();
  modal(`<h3>${esc(p.n)}</h3><p class="small">${esc(p.role)}・${TNAREA[p.a]}・${s.x?'故事已了':`第 ${s.s}/${p.segs} 段，過些時日再去${TNAREA[p.a]}或許會再遇到`}</p><h4>往事</h4><ul class="items">${s.h.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="row"><button data-m="tnlist">返回</button><button class="go" data-m="close">關閉</button></div>`)}
Object.assign(OH,{tnlist:()=>tnList(),tnd:id=>tnDetail(id)});
