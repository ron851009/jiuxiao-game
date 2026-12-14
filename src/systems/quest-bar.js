function renderMqBar(){
  const bar=$('mqBar'),tag=$('mqTag'),txt=$('mqTxt'),act=$('mqAct');
  if(!bar||!S)return;
  const cl=xtClaimable(),cur=xtCurrent(),jy=getJy(),jyReady=jyFinaleReady();
  bar.classList.remove('ready','jy');
  if(cl.length){
    bar.classList.add('ready');bar.dataset.tab='guide';
    tag.textContent='仙途';txt.textContent=`【${cl[0].stage}】${cl[0].n} 已達成（${cl[0].rw}）`;act.textContent='領獎 ›';
  }else if(jyReady){
    bar.classList.add('ready','jy');bar.dataset.tab='jiuyou';
    tag.textContent='九幽';txt.textContent='三道線索已齊・九幽終局已解鎖';act.textContent='開啟 ›';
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
