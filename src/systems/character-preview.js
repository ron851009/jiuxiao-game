function pickSexFn(id){if(!creating||!['m','f'].includes(id))return;pickSex=id;draft.sex=id;for(const b of document.querySelectorAll('#sexSeg button'))b.classList.toggle('on',b.dataset.id===id);$('crIntro').textContent=crIntro();persistDraft()}
function setRaceInfo(button,expanded){
  button.setAttribute('aria-expanded',String(expanded));
  $(button.getAttribute('aria-controls')).hidden=!expanded;
}
document.addEventListener('click',e=>{
  const expanded=$('raceSeg')?.querySelector('[aria-expanded="true"]');
  if(expanded&&!e.target.closest('#raceSeg button, .race-info'))setRaceInfo(expanded,false);
});
function showRoll(){
  const rb=$('rerollBtn');if(rb)rb.disabled=false;const rd=$('rollD');if(rd)rd.textContent=`已擲 ${rollCount} 次・可無限重擲`;
  const ik=k=>inherit&&(inherit.k===k||inherit.extra?.k===k||inherit.extra2?.k===k);const t=k=>ik(k)?'<span class="els">前世</span>':'';
  $('roll').innerHTML=`<div><dt>靈根</dt><dd>${draft.root.n}<span class="els">${draft.root.els}${ik('root')?'・前世':''}</span></dd></div><div><dt>根骨</dt><dd>${draft.gg}${t('gg')}</dd></div><div><dt>悟性</dt><dd>${draft.wx}${t('wx')}</dd></div>`;
}
