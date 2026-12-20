function renderMqBar(){
  const bar=$('mqBar'),tag=$('mqTag'),txt=$('mqTxt'),act=$('mqAct');
  if(!bar||!S)return;
  const hint=$('xtAdvice'),html=xtAdvice();
  hint.innerHTML=html;hint.style.display=html?'grid':'none';hint.hidden=!html;
  const visible=s=>S.org||s.id!=='xt2b';
  const cl=xtClaimable().filter(visible),cur=XIANTU_STEPS.find(s=>visible(s)&&!xtClaimed()[s.id]&&xtUnlocked(s)),jy=getJy(),jyReady=jyFinaleReady();
  bar.classList.remove('ready','jy');
  if(cl.length){
    bar.classList.add('ready');bar.dataset.tab='guide';
    tag.textContent='仙途';txt.textContent=`【${cl[0].stage}】${cl[0].n} 已達成（${cl[0].rw}）`;act.textContent='領獎 ›';
  }else if(jyReady){
    bar.classList.add('ready','jy');bar.dataset.tab='jiuyou';
    tag.textContent='九幽';txt.textContent='三道線索已齊・九幽終局已解鎖';act.textContent='開啟 ›';
   }else if(html||cur?.id==='xt3'||!cur&&!S.flags.xtDone){
    bar.dataset.tab='guide';tag.textContent='仙途';txt.textContent='查看里程碑與獎勵';act.textContent='查看 ›';
  }else if(cur){
    bar.dataset.tab='guide';
    tag.textContent='仙途';txt.textContent=`【${cur.stage}】${cur.n}：${cur.d}`;act.textContent='查看 ›';
  }else{
    bar.classList.add('jy');bar.dataset.tab='jiuyou';
    tag.textContent='九幽';
    txt.textContent=jy.act<3?`九幽之謎・已尋得線索 ${jy.clues.length}/3`:(jy.ending?`已達成結局「${JIUYOU_ENDINGS.find(e=>e.id===jy.ending)?.n||''}」`:'線索已齊・修至煉虛開啟終局');
    act.textContent='查看 ›';
  }
}

function xtField(){return !!(S.flags.explored||S.practice?.field>0||S.flags.xt?.xt2)}
// field 也來自遊歷，只供十四階認列。舊檔已領 xt2 時不重教。
function xtExplored(){return !!(S.flags.explored||(S.flags.xt?.xt2&&!S.flags.xtTripPending))}
function xtDeparture(first){
  if(first&&S.realm===1&&!S.flags.xt?.xt3b&&!XIANTU_STEPS.find(x=>x.id==='xt3b').ok())S.flags.xtPrep=true;
  else delete S.flags.xtPrep;
}
function xtRecipe(){
  return RECIPES.findIndex(r=>['heal','qi'].includes(r.id)&&!r.cure&&!rLock(r)&&hasMat(r));
}
function xtAdvice(manual=false){
  if(S.dead)return '';
  const btn=(k,t)=>`<button type="button" data-xtgo="${k}">${t}</button>`;
  if(!S.realm)return canBreak()?btn('break','引氣入體・查看突破機會'):btn('rest','引氣入體・選擇閉關多久');
  if(!xtExplored()&&S.realm===1)return btn('field','初次歷練・選個去處，結算後回洞府');
  if(!xtExplored()||(!manual&&!S.flags.xtPrep))return '';
  const field=btn('field','再去歷練');
  let detail,primary,alternative;
  if(hurt()){
    const pill=pqCount('heal')>0;
    detail=pill?'可服回春丹減輕傷勢':`閉關療傷約需 ${healNeed()} 個月`;
    primary=pill?btn('bag','查看行囊 ›'):btn('heal','閉關療傷 ›');
    alternative=S.useStone?'':btn('rest','一般閉關');
  }else{
    const r=RECIPES[xtRecipe()];
    if(r){
      const mats=Object.entries(r.mat).map(([k,n])=>(n===2?'兩':n===1?'一':n)+itemUnit(k)+ITEMS[k].n).join('和');
      detail=`${mats}可煉${ITEMS[r.id].n}`;
      primary=btn('pill','去丹房 ›');
    }else{
      detail=S.useStone?'可再出門尋找煉丹材料':'可先閉關，不耗靈石';
      primary=S.useStone?btn('field','再去歷練 ›'):btn('rest','去閉關 ›');
    }
    alternative=r||!S.useStone?field:'';
  }
  return `<div class="xt-prep">${manual?'':'<small>仙途指引</small>'}
    <div class="xt-line"><span>${manual?'<small>下一步：</small>':''}${esc(detail)}</span>${primary}</div>
    <div class="xt-actions">${alternative}${manual?'':btn('skip','略過')}</div></div>`;
}
function xtGo(k){
  if(k==='skip'){delete S.flags.xtPrep;save();render();return}
  if(k==='bag'){bagOpenCats.add('pills');bagModal()}
  if(k==='heal')healModal();
  if(k==='rest')secxOpen();
  if(k==='field')areaModal();
  if(k==='break')preBreak();
  if(k==='pill'&&xtRecipe()>=0){alSel=xtRecipe();alchModal()}
}
