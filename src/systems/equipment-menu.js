function artModal(){
  const slots=['wpn','arm','acc'].map(s=>{const a=eqA(s);return `<li><div><b>${SLOTN[s]}：${a?artCard(a):'空'}</b><small>${a?`${artSub(a)}${effText(a)}・${enhTxt(a)}`:'—'}</small></div>${a?`<button data-m="uneq" data-id="${s}">卸下</button>`:''}</li>`}).join('');
  const inv=S.arts.filter(a=>!Object.values(S.eq).includes(a.u));
  const natalOk=S.realm>=3&&!S.arts.some(a=>a.natal);
  const eqd=['wpn','arm','acc'].map(eqA).filter(Boolean);
  modal(`<h3>法寶</h3><p class="small">法寶需相應境界才能驅使：玄階需${rn(1)}、地階需${rn(2)}、天階需${rn(3)}、仙階與道階需${rn(4)}。屬性相剋時勝算+15%（火剋寒、寒剋火、雷剋邪祟）。</p>
  <h4>裝備中</h4><p class="small">裝備合計：勝算+${Math.round(artPow(eqA('wpn'))+modN('攻')*4)}%・減傷 ${Math.round(artPow(eqA('arm'))+modN('守')*6)}%・修煉+${ringRate()}%・丹符器成功率+${dingB()}%<br>心紋 ${modN('心')}・土紋 ${modN('土')}・遁紋 ${modN('遁')}｜每件法寶可強化 10 次，用完定型；${ENH_NOTE}</p><ul class="items">${slots}</ul>
  ${natalOk&&eqd.length?`<h4>本命法寶</h4><p class="small">${rn(3)}修士可將一件法寶祭煉為本命：效果×1.3、永不損耗。一經祭煉，無法更改。</p><ul class="items">${eqd.map(a=>`<li><div><b>${artCard(a)}</b><small>${artSub(a)}${effText(a)}</small></div><button data-m="natal" data-id="${a.u}">祭煉</button></li>`).join('')}</ul>`:''}
  <h4>儲物</h4>${inv.length?`<ul class="items">${inv.map(a=>{const ok=S.realm>=REQR[a.gr];return `<li><div><b>${artCard(a)}</b><small>${artSub(a)}${effText(a)}・${enhTxt(a)}</small></div>${ok?`<button data-m="eq" data-id="${a.u}">裝備</button>`:`<em>需${rn(REQR[a.gr])}期</em>`}</li>`}).join('')}</ul>`:'<p class="empty">沒有其他法寶。可在器房煉製、坊市購買，或在遺跡尋得古寶。</p>'}
  <div class="row"><button class="go" data-m="close">關閉</button></div>`);
}
function equip(u){const a=S.arts.find(x=>x.u===u);if(!a||S.realm<REQR[a.gr])return;S.eq[ABASE[a.b].slot]=a.u}
