let gfOpen='';
function gfModal(){
  const g=GF[S.gf],ch=gfCh();
  const stats=GFK.map(([k,n,d])=>`<li><div><b>${n} ${gfStat(k)?(gfStat(k)>0?'+':'')+gfStat(k)+'%':'—'}</b><small>${d}</small></div></li>`).join('');
  let cw='';
  if(S.gf==='tuna')cw='<p class="small">基礎吐納術沒有篇章可參悟。可在百草谷、遊歷或坊市取得更好的功法。</p>';
  else if(ch>=3)cw='<p class="small">此功已全篇大成。</p>';
  else cw=`<div class="row inline"><button data-m="canwu" ${canwuOk()?'':'disabled'}>參悟${CHN[ch+1]}（半年・把握${canwuRate()}%）</button></div>${!canwuOk()?`<p class="small">需${canwuNeedTxt()}方能參悟${CHN[ch+1]}。</p>`:''}`;
  const evo=EVO.map((e,i)=>({e,i})).filter(x=>x.e.from.includes(S.gf)&&!S.gfs.includes(x.e.to));
  const evoH=evo.length?`<h4>功法進化</h4><ul class="items">${evo.map(({e,i})=>{const ok=ch>=3&&S.realm>=e.realm&&(!e.ok||e.ok())&&Object.entries(e.need).every(([k,n])=>has(k,n));return `<li><div><b>${GRADE[GF[e.to].gr]}階《${GF[e.to].n}》</b><small>${e.d}。需${nmiss(ch<3,'全篇大成')}、${nmiss(S.realm<e.realm,REALMS[e.realm].n+'期')}、${matHtml(e.need)}${e.why?'・'+e.why():''}</small></div><button data-m="evo" data-i="${i}" ${ok?'':'disabled'}>進化</button></li>`}).join('')}</ul>`:'';
  const others=S.gfs.filter(id=>id!==S.gf);
  const sw=others.length?`<h4>已學功法</h4><ul class="items">${others.map(id=>`<li><div><b>${GRADE[GF[id].gr]}階《${GF[id].n}》</b><span class="sub">${CHN[S.gfp[id]||1]||'—'}</span><small>${gfOpen===id?gfInfo(id):`${GFK.map(([k,n])=>`${n}${GF[id][k]>=0?'+':''}${GF[id][k]}%`).join('・')}${GF[id].el?`・${GF[id].el}屬性`:''}`}<br><button type="button" class="ex-det" data-m="gfdet" data-id="${id}">${gfOpen===id?'收起 ▾':'詳情 ▸'}</button></small></div><button data-m="gfsw" data-id="${id}">改修</button></li>`).join('')}</ul>`:'';
  modal(`<h3>功法</h3><p>主修：<b class="gold">${GRADE[g.gr]}階《${g.n}》</b>${S.gf==='tuna'?'':`・${CHN[ch]}${g.el?`・${g.el}屬性`:''}`}</p><p class="small">${gfInfo(S.gf)}</p>${S.realm>gfMaxR(S.gf)?`<p class="warn">你的境界已超過此功上限（${REALMS[gfMaxR(S.gf)].n}期），效果減半。該換更高階的功法了。</p>`:''}<p class="small">篇章越深，四項數值越完整：上篇五成、中篇七成半、下篇十成。</p><p>戰鬥鬥技：<b class="gold">「${(SKILL[S.gf]||SKILL.tuna)[0]}」</b>・威力${(SKILL[S.gf]||SKILL.tuna)[1]}倍${SKD[S.gf]?'・'+SKD[S.gf]:''}</p>
  <ul class="items">${stats}</ul>${cw}${evoH}${sw}<div class="row"><button class="go" data-m="close">關閉</button></div>`);
}
