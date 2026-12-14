function sectCard(sid,join){
  const s=SECTS[sid],ok=sectOk2(sid),rk=S.realm>=3?2:S.realm>=2?1:0,q=Math.round(SQUOTA[rk]*(s.q||1)),sr=sectRootInfo(sid);
  const srLine=sr.req?`偏重「${sr.req}」靈氣（你的${S.root.n}：${sr.pct?`<span class="gold">${sr.tag} +${sr.pct}%</span>`:'無額外契合'}）`:(s.evil?'魔道一脈不重五行靈根契合（無靈脈修煉加成）':'散修一脈不重五行靈根契合（無靈脈修煉加成）');
  return `<li><div><b>${s.n}・${s.tag}</b><small>${s.intro}<br>擅長：${s.good}<br>靈脈：${srLine}<br>優勢：${s.pros}<br>劣勢：${s.cons}<br>年貢：外門 ${Math.round(SQUOTA[0]*(s.q||1))}～長老 ${Math.round(SQUOTA[4]*(s.q||1))}${join?`（你入門即為${SRANK[rk]}，每年 ${q}）`:''}<br>鎮派功法：${s.gf.map(g=>`《${GF[g].n}》`).join('、')}</small></div>${join?(ok?`<button data-m="ojoin" data-id="${sid}">拜入</button>`:`<em>${sectWhy2(sid)}</em>`):''}</li>`;
}
function promoTable(){
  const s=SECTS[sid0()];
  return `<table style="width:100%;font-size:13px;border-collapse:collapse;margin:6px 0">${['<tr><th align="left">職位</th><th>境界</th><th>晉升貢獻</th><th>年貢</th><th>洞府</th></tr>',...SRANK.map((n,i)=>`<tr style="${S.org.r===i&&!S.org.guest?'color:var(--gold)':''}"><td>${n}${i===3?'*':''}</td><td align="center">${i===3?'金丹後期':REALMS[SPRE[i]].n}</td><td align="center">${i?promoCost(i):'—'}</td><td align="center">${Math.round(SQUOTA[i]*(s.q||1))}</td><td align="center">+${SCAVE[i]+(s.cave||0)}%</td></tr>`)].join('')}</table><p class="small">晉升管道：境界達標，再花「晉升貢獻」即可升一級（領袖天賦打八折）。*真傳弟子另需宗門大比進前三。貢獻靠任務清單、上繳材料、大比取得。</p>`;
}
