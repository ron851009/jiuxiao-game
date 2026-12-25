function showBuyPop(id,qty=1){
  const it=ITEMS[id],ov=$('buyPopOv'),msg=$('buyPopMsg'),tt=$('buyPopTitle');
  if(!it||!ov||!msg)return;
  if(tt){tt.hidden=true;tt.textContent='';tt.className='buy-pop-title';}
  const q=Math.max(1,parseInt(qty,10)||1);
  msg.innerHTML=`購買 <b>${itCard(id)}</b> ${q}${itemUnit(id)}<br>靈石剩餘 <b class="gold">${fmtStones(S.stones)}</b>`;
  ov.hidden=false;
}
function showCraftPop(title,rawMsg){
  const ov=$('buyPopOv'),msg=$('buyPopMsg'),tt=$('buyPopTitle');
  if(!rawMsg||!ov||!msg)return;
  const isErr=/炸爐|焚毀|灰燼|失敗|崩散|裂成兩半|碎成了粉|沒能穩住|沒能完全|廢符|骨架裂了|已滿/.test(rawMsg);
  if(tt){tt.textContent=title||'煉製結果';tt.className='buy-pop-title'+(isErr?' err':'');tt.hidden=false;}
  msg.innerHTML=itMark(esc(rawMsg)).replace(/\n/g,'<br>');
  ov.hidden=false;
}
$('buyPopOv')?.addEventListener('click',e=>{if(!e.target.closest('.buy-pop-box')||e.target.id==='buyPopOk')$('buyPopOv').hidden=true;});
const matItemHtml=(k,n)=>{const h=S.bag[k]||0,t=`${ITEMS[k].n}${h}/${n}`;return h<n?`<span class="need-miss">${t}</span>`:t};
const matHtml=m=>Object.entries(m).map(([k,n])=>matItemHtml(k,n)).join('、');
const stNeedHtml=s=>S.stones<s?`<span class="need-miss">${s}靈石</span>`:`${s}靈石`;
const nmiss=(bad,t)=>bad?`<span class="need-miss">${t}</span>`:t;
/* 強化前先確認：列出成功率、材料、天工玉與剩餘次數；按確認才執行，取消什麼都不扣 */
let enhAskRun=null,enhAskAt=0;
function enhAsk(u,run){
  const a=S.arts.find(x=>x.u===u);if(!a||!enhOk(a))return;
  const r0=enhRate0(a),r=enhRate(a),n=S.bag.tgy||0,l=enhLeft(a),used=jadeOn()&&r0<100;
  const jade=used?`<b class="gold">已放入・+${r-r0}%</b><small>用掉 1 顆，剩 ${n-1} 顆</small>`:jadeOn()?`不會用掉<small>這次本來就必成</small>`:n?`沒有放入<small>持有 ${n} 顆，上方開關打開才會用</small>`:'沒有';
  $('enhAskOv').firstElementChild.innerHTML=`<div class="buy-pop-title">確認強化</div><p>${artCard(a)}</p><dl><dt>等級</dt><dd>${a.lv?`+${a.lv}`:'未強化'} → <b class="gold">+${a.lv+1}</b></dd><dt>成功率</dt><dd><b class="${r<50?'warn':'gold'}">${r}%</b>${used?`<small>原本 ${r0}%＋天工玉 ${r-r0}%</small>`:''}</dd><dt>消耗</dt><dd>${Object.entries(enhMats(a)).map(([k,c])=>`<span>${ITEMS[k].n}×${c}<i>持有 ${S.bag[k]||0}</i></span>`).join('')}</dd><dt>天工玉</dt><dd>${jade}</dd><dt>可強化次數</dt><dd>剩 ${l} 次<small>${l===1?'<span class="warn">這是最後一次，之後就此定型</span>':`不論成敗都用掉 1 次，之後剩 ${l-1} 次`}</small></dd></dl><div class="enh-ask-row"><button type="button" class="no" id="enhAskNo">取消</button><button type="button" id="enhAskOk">確認強化</button></div>`;
  enhAskRun=run;enhAskAt=Date.now();$('enhAskOv').hidden=false;
}
$('enhAskOv')?.addEventListener('click',e=>{
  e.stopPropagation();
  // 剛跳出來先擋一下，連點「強化」不會直接按到確認
  if(Date.now()-enhAskAt<350)return;
  const ok=e.target.id==='enhAskOk';if(!ok&&e.target.id!=='enhAskNo'&&e.target.closest('.buy-pop-box'))return;
  const f=enhAskRun;enhAskRun=null;$('enhAskOv').hidden=true;$('enhAskOv').firstElementChild.innerHTML='';if(ok)f?.();
});
