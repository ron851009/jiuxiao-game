function qiModal(){
  if(onEarth()&&qSel.gr>3)qSel.gr=3;
  const l=qiLv(),x=S.qi.xp,nx=QLV[l+1],{b,gr,el}=qSel,mats=QMATS[gr];
  const lockL=l<gr-1,lockR=S.realm<REQR[gr];
  const matOk=Object.entries(mats).every(([k,n])=>has(k,n))&&(!el||has(ELMAT[el]));
  const ml=matHtml(mats)+(el?`、${matItemHtml(ELMAT[el],1)}`:'');
  const runes=ENGR.filter(r=>S.tal?.runes?.includes(r));
  const list=S.arts.filter(a=>!a.anc||enhLeft(a)).map(a=>{const o=ORE(a.gr),can=enhOk(a);return `<li><div><b>${artCard(a)}</b><small>${artSub(a)}${effText(a)}<br>${enhTxt(a)}${enhLeft(a)?`・${enhCost(a)}`:''}</small>${jadeLine(a)}</div><span class="btns">${!a.anc&&!a.natal&&a.dur<100?`<button data-m="rep" data-id="${a.u}" class="${has(o)?'craft-ready':''}" ${has(o)?'':'disabled'}>修復</button>${(S.qi.scrap||0)>=2?`<button data-m="repScrap" data-id="${a.u}" class="craft-ready">碎屑修復</button>`:''}`:''}<button data-m="enh" data-id="${a.u}" class="${can?'craft-ready':''}" ${can?'':'disabled'}>${enhLeft(a)?'強化':'已定型'}</button></span></li>`}).join('');
  const v0=AVAL[b][gr],effN={jian:'戰鬥勝算+',jia:'受到的傷害減少',jie:'閉關修煉+',ding:'丹、符、器成功率+'}[b];
  modal(`<h3>洞府器房</h3>${craftTabs('q')}<p>${QTITLE[l]}・器道經驗 ${x}${nx?` / ${nx}`:'（已至此版頂點）'}。每爐耗時一個月。</p>${bar(nx?x/nx*100:100,'xpb')}<p class="small">累積：器訣 ${S.qi.jue||0} / 5・煉器成功率 +${(S.qi.jue||0)*3}%${hasT('craft')?'・匠心天賦 +15%':''}｜靈金碎屑 ${S.qi.scrap||0} 份${(S.tal?.ash||0)>0?`｜廢符灰燼 ${S.tal.ash} 份`:''}</p>
  <h4>一、選圖譜</h4><div class="seg">${Object.entries(ABASE).map(([k,v])=>`<button data-m="qb" data-id="${k}" class="${b===k?'on':''}">${v.n}</button>`).join('')}</div>
  <p class="small">${QDESC[b]}</p>
  <h4>二、選品階（主材）</h4><div class="seg">${(onEarth()?[1,2,3]:[1,2,3,4]).map(g=>`<button data-m="qg" data-i="${g}" class="${gr===g?'on':''}">${GRADE[g]}階</button>`).join('')}</div>
  <p class="small">可煉出：${GRADE[gr]}階${ABASE[b].n}，${effN}${Math.round(v0)}%（下品）～${Math.round(v0*1.3)}%（上品），${REQR[gr]?`需${rn(REQR[gr])}期才能驅使`:'任何境界都能驅使'}。<br>材料：${ml}${lockL?`｜需${QTITLE[gr-1]}`:''}${lockR?`｜需${rn(REQR[gr])}期的靈力`:''}</p>
  <h4>三、輔材定屬性（可不選）</h4><div class="seg">${Object.entries(ELMAT).map(([e,id])=>`<button data-m="qe" data-id="${e}" class="${el===e?'on':''}" ${(S.bag[id]||0)>0||el===e?'':'disabled'}>${e}・${ITEMS[id].n}${S.bag[id]||0}</button>`).join('')}</div>
  <p class="small">屬性只對劍有用：遇到相剋的對手，勝算再+15%（火剋寒、寒剋火、雷剋邪祟）。</p>
  <h4>四、篆刻靈紋（下品刻1道、中品2道、上品3道）</h4>${runes.length?`<div class="runes">${runes.map(r=>`<button data-m="qr" data-id="${r}" class="${qSel.runes.includes(r)?'on':''}">${r}</button>`).join('')}</div><p class="small">${runes.map(r=>`${qSel.runes.includes(r)?'✓':''}${r}：${MODD[r]}`).join('　')}</p>`:'<p class="small">還不會可篆刻的靈紋。學會符籙的攻、守、聚、心、土、遁紋後即可篆刻。</p>'}
  <div class="row inline">${(S.tal?.ash||0)>0?`<button data-m="qash" class="${qSel.ash?'on':''}">廢符灰燼助燃${qSel.ash?'（已啟用 +3%）':`（餘${S.tal.ash}）`}</button>`:''}<button data-m="forge" class="${!lockL&&!lockR&&matOk?'craft-ready':''}" ${!lockL&&!lockR&&matOk?'':'disabled'}>開爐煉製 ${GRADE[gr]}階${ABASE[b].n}（成功率${qiRate(gr)}%）</button></div>
  <h4>修復與強化</h4>${list&&S.arts.some(enhLeft)?jadeRow():''}${list?`<p class="small">每件可強化 10 次，用完定型；${ENH_NOTE}。</p><ul class="items">${list}</ul>`:'<p class="empty">還沒有法寶。</p>'}
  ${typeof mCraftHTML==='function'?mCraftHTML():''}
  <div class="row craft-exit"><button class="go" data-m="close">出器房</button></div>`);
  qMsg='';
}
