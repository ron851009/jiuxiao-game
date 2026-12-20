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
function xtPrepCard(btn){
  const field=btn('field','再去歷練');
  const rest=S.useStone?'':btn('rest','一般閉關');
  let title,detail,actions;
  if(hurt()){
    const pill=pqCount('heal')>0;
    title='再出門前，先養好傷';
    detail=pill?'行囊裡有回春丹，可減輕傷勢。':`閉關療傷約需 ${healNeed()} 個月。`;
    actions=(pill?btn('bag','查看行囊'):btn('heal','閉關療傷'))+rest;
  }else{
    const r=RECIPES[xtRecipe()];
    if(r){
      const mats=Object.entries(r.mat).map(([k,n])=>(n===2?'兩':n===1?'一':n)+itemUnit(k)+ITEMS[k].n).join('和');
      title='下一趟前，先煉一顆丹';
      detail=`${mats}可煉${ITEMS[r.id].n}，${r.id==='heal'?'受傷時可服用':'服後增進修為'}。`;
      actions=btn('pill','去丹房')+field;
    }else{
      title=rest?'下一趟前，先閉關修煉':'再出門，尋些材料';
      detail=rest?'一般閉關不用靈石，也可以再去歷練。':'歷練途中有機會找到煉丹材料。';
      actions=rest+field;
    }
  }
  return `<div class="xt-prep"><small>✦ 仙途指引</small><strong>${title}</strong><p>${esc(detail)}</p><div class="xt-actions">${actions}${btn('skip','略過')}</div></div>`;
}
function xtAdvice(manual=false){
  if(S.dead)return '';
  const btn=(k,t)=>`<button type="button" data-xtgo="${k}">${t}</button>`;
  if(!S.realm)return canBreak()?btn('break','引氣入體・查看突破機會'):btn('rest','引氣入體・選擇閉關多久');
  if(!xtExplored()&&S.realm===1)return btn('field','初次歷練・選個去處，結算後回洞府');
  if(!xtExplored()||(!manual&&!S.flags.xtPrep))return '';
  if(!manual)return xtPrepCard(btn);
  const rest=S.useStone?'':btn('rest','一般閉關・不用靈石');
  let action;
  if(hurt())action=(pqCount('heal')?btn('bag','先療傷・查看行囊中的回春丹'):btn('heal',`閉關療傷・約 ${healNeed()} 個月`))+rest;
  else{
    const r=RECIPES[xtRecipe()];
    action=(r?btn('pill',r.id==='heal'?'藥草配妖丹煉回春丹，下一趟受傷可用':'兩株凝露草煉聚氣丹，出發前可服用增進修為'):rest)+btn('field','再去歷練');
  }
  return `<small>已回洞府・下一趟前可自由準備</small>${action}`;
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
