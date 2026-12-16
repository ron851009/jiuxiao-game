function craftTabs(on){return `<div class="tabs"><button data-m="tab-alch" class="${on==='a'?'on':''}">丹房</button><button data-m="tab-tal" class="${on==='t'?'on':''}">符房</button><button data-m="tab-qi" class="${on==='q'?'on':''}">器房</button></div>`}
function talModal(){
  const l=talLv(),x=S.tal.xp,nx=TLV[l+1];
  const known=TAL.filter(t=>S.tal.known.includes(t.id));
  const list=known.length?`<ul class="items">${known.map(t=>{const lowR=S.realm<GREALM[t.g],pp=GPAPER[t.g],ok=!lowR&&has(pp)&&has('ink');return `<li><div><b>${GN[t.g]}・${ITEMS[t.id].n}</b>${lowR?'':`<span class="sub">成功率 ${talRate(t)}%</span>`}<small>功效：${ITEMS[t.id].d}<br>靈紋：${t.r.join('、')}｜${lowR?`靈力不足，需${REALMS[GREALM[t.g]].n}期`:`${matItemHtml(pp,1)}、${matItemHtml('ink',1)}，成符${GYIELD[t.g]}張`}</small></div><button data-m="draw" data-id="${t.id}" class="${ok?'craft-ready':''}" ${ok?'':'disabled'}>繪製</button></li>`}).join('')}</ul>`:'<p class="empty">還沒有學會任何符方。</p>';
  const runes=S.tal.runes.length?`<div class="runes">${S.tal.runes.map(r=>`<button data-m="rune" data-id="${r}" class="${pickR.includes(r)?'on':''}">${r}</button>`).join('')}</div>
    <p class="small">選三道靈紋試畫（材料：${matItemHtml('fz1',1)}、${matItemHtml('ink',1)}），不耗時間。對上未知的符方就能悟出新符。</p>
    <div class="row inline"><button data-m="tryr" class="${pickR.length===3&&has('fz1')&&has('ink')?'craft-ready':''}" ${pickR.length===3&&has('fz1')&&has('ink')?'':'disabled'}>試畫 ${pickR.join('・')||'—'}</button></div>`:'<p class="empty">你還不懂任何靈紋。可在清河坊市買《符道入門》，或往東遊歷時結識符師。</p>';
  modal(`<h3>洞府符房</h3>${craftTabs('t')}<p>${TTITLE[l]}・符道經驗 ${x}${nx?` / ${nx}`:'（已至此版頂點）'}。照符方繪製，每次耗時一個月。</p>${bar(nx?x/nx*100:100,'xpb')}<p class="small">累積：符方 ${S.tal.known.length} / ${TAL.length}・靈紋 ${S.tal.runes.length} 種${hasT('tal')?'・符骨天賦 +15%':''}</p>
  <h4>已學符方</h4>${list}<h4>摸索新符（已學靈紋 ${S.tal.runes.length}/${RUNES.length}）</h4>${runes}
  <div class="row"><button class="go" data-m="close">出符房</button></div>`);
  talMsg='';
}
