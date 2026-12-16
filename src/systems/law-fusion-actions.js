function fuseSectionHtml(){
  if(!S||S.realm<5)return '';const st=S.lawStudy,ok6=S.realm>=6,done=S.lawFuse;
  const rows=Object.entries(FUSE).map(([fk,F])=>{const [a,b]=fk.split('+'),cur=st&&st.k==='fuse:'+fk,busy=st&&!cur,two=lawLv(a)>=2&&lawLv(b)>=2;
    const why=done?(done===fk?'':'本世已融合其他法則'):!ok6?`需${rn(6)}期`:busy?`正在${lawStudyName(st.k)}`:!two?`兩道法則都要大成（${LAWN[a].slice(0,1)}：${LAWLV[lawLv(a)]}、${LAWN[b].slice(0,1)}：${LAWLV[lawLv(b)]}）`:!cur&&(S.stones||0)<FUSE_COST?`需靈石 ${FUSE_COST}`:'';
    return `<li><div><b>${F.n}</b><span class="sub">${LAWN[a].slice(0,1)}＋${LAWN[b].slice(0,1)}</span><small>${F.d}${done===fk?'<br><span class="gold">已融合</span>':cur?`<br>融合中：${Math.floor((st.p||0)/12)} 年 ${(st.p||0)%12} 個月／二十年（已繳靈石）`:''}${why&&!cur&&done!==fk?`<br><span class="warn">${why}</span>`:''}</small></div>${done?'':`<button data-m="fusego" data-id="${fk}" ${!why||cur?'':'disabled'}>${cur?'繼續融合':'閉關融合'}</button>`}</li>`}).join('');
  return `<h4>法則融合</h4><p class="small">${rn(6)}之後，兩道都已「大成」的法則可以融合：閉關二十年（可分次累積），開始時繳靈石 ${FUSE_COST}。<b>每一世只能融合一組</b>，選了就定；兩道法則原本的效果照留，另外加上融合效果。</p><ul class="items">${rows}</ul>`;
}
Object.assign(OH,{fusego:fk=>{
  if(!S||S.dead||S.realm<6||!FUSE[fk])return;const st=S.lawStudy;
  if(S.lawFuse)return;if(st&&st.k!=='fuse:'+fk)return;
  if(!st){const [a,b]=fk.split('+');if(lawLv(a)<2||lawLv(b)<2||(S.stones||0)<FUSE_COST)return;S.stones-=FUSE_COST;S.lawStudy={k:'fuse:'+fk,p:0};log(`開始融合${fuseName(fk)}（${FUSE[fk].n}），繳靈石 ${FUSE_COST}。`,'dim')}
  S._lawk=1;closeModal();if(secludeWithDuesCheck(Math.max(1,240-(S.lawStudy.p||0)),false))return;S._lawk=0;if(!S.dead){save();render()}
}});
{const pm=passMonth;passMonth=function(){const r=pm.apply(this,arguments);
  if(r&&S&&!S.dead&&fuseB('demon')){S.fuseM=(S.fuseM||0)+1;if(S.fuseM>=1200){S.fuseM=0;if((S.demon||0)>0){S.demon--;log('冰魄凝魂：沉在心底的一層陰影，自己散了。心魔 −1。','gold')}}}
  return r}}
