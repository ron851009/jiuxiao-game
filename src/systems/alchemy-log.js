/* ===== V1.0.35：煉丹紀錄（自己煉、自動煉都記，成敗與品級） ===== */
const DKLOG_MAX=200;
function dkRec(e){
  e.m=S.m;(S.dkLog??=[]).unshift(e);if(S.dkLog.length>DKLOG_MAX)S.dkLog.length=DKLOG_MAX;
  const T=(S.dkStat??={man:{n:0,ok:0,g:[0,0,0,0,0]},auto:{n:0,ok:0,g:[0,0,0,0,0]}}),x=T[e.a];
  x.n++;if(e.ok){x.ok++;x.g[e.g]+=e.n}
}
{const ob=brew;brew=function(i){
  const r=RECIPES[i];if(!r||rLock(r)||!hasMat(r))return ob.apply(this,arguments);
  const c0=S.bag[r.id]||0,m0=S.m;ob.apply(this,arguments);
  if(S.m===m0)return;
  const n=Math.max(0,(S.bag[r.id]||0)-c0);
  dkRec({a:'auto',id:r.id,ok:n>0,g:n>0?2:0,n,hurt:/灼傷/.test(brewMsg||''),why:''});save();
}}
const DKF={f:'all'};
function dkLogModal(){
  const L=S.dkLog||[],T=S.dkStat||{man:{n:0,ok:0,g:[0,0,0,0,0]},auto:{n:0,ok:0,g:[0,0,0,0,0]}};
  const sum=(x,lab)=>`<li><div><b>${lab}　${x.n} 爐</b><small>成丹 ${x.ok} 爐・炸爐 ${x.n-x.ok} 爐${x.n?`・成功 ${Math.round(x.ok/x.n*100)}%`:''}${x.ok?`<br>得丹：${[4,3,2,1].filter(g=>x.g[g]).map(g=>`${PQN[g]} ${x.g[g]} 枚`).join('、')}`:''}</small></div></li>`;
  const sh=L.filter(e=>DKF.f==='all'||e.a===DKF.f);
  const why={quit:'中途撤火',reload:'中途中斷，重新整理後結算',left:'中途離開'};
  const row=e=>{const nm=ITEMS[e.id]?.n||e.id,tag=e.a==='man'?'<span class="dktag man">親手控火</span>':'<span class="dktag auto">照方煉製</span>';
    const res=e.ok?`<b class="gold">成丹・${PQN[e.g]}${nm}${e.n>1?` ×${e.n}（丹成雙）`:''}</b>`:`<b class="red">炸爐・${nm}</b>`;
    const det=[e.a==='man'?`穩定率 ${e.rt}%`:'',why[e.why]||'',e.hurt?'被爐火灼傷':''].filter(Boolean).join('・');
    return `<li><div>${tag}${res}<small>${date(e.m)}${det?'・'+det:''}</small></div></li>`};
  modal(`<div class="dkx"><h3>煉丹紀錄</h3><p class="small">「親手控火」是自己掌控火候，「照方煉製」是按「煉製」照丹方開爐，兩種都會記下。留最近 ${DKLOG_MAX} 爐；總計從這個版本開始累計。</p>
  <ul class="items">${sum(T.man,'親手控火')}${sum(T.auto,'照方煉製')}</ul>
  <div class="futabs">${[['all','全部'],['man','親手控火'],['auto','照方煉製']].map(([k,v])=>`<button data-m="dklf" data-id="${k}" class="${DKF.f===k?'on':''}">${v}</button>`).join('')}</div>
  ${sh.length?`<ul class="items dklog">${sh.map(row).join('')}</ul>`:'<p class="empty">還沒有紀錄。</p>'}
  </div><div class="row"><button class="go" data-m="alch">回丹房</button></div>`);
}
{const am=alchModal;alchModal=function(){am();const p=$('card').querySelector('.items');if(p){const n=(S.dkLog||[]).length;p.insertAdjacentHTML('beforebegin',`<div class="row inline"><button data-m="dklog">煉丹紀錄${n?`（${(S.dkStat?.man.n||0)+(S.dkStat?.auto.n||0)} 爐）`:''}</button></div>`)}}}
Object.assign(OH,{dklog:()=>dkLogModal(),dklf:id=>{DKF.f=id;dkLogModal()}});
