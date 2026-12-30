function renderTrib(){
  const t=TB,s=tribL()[t.n],wa=['wpn','arm'].map(eqA).find(a=>a&&a.dur>0&&!(a.natal&&t.natalUsed)),usedNatal=!wa&&t.natalUsed?['wpn','arm'].map(eqA).find(a=>a&&a.dur>0&&a.natal):null,est=Math.round(s.d*(hasT('lei')?.7:1)*Math.max(.3,1-(lwB('trib')+bloodB('trib'))/100)*(inS('zhengyi')?.85:1)*(S.race==='mo'?1.1:1)*(1-(S.tribPx||0)/100)),healV=has('heal')?Math.round(35*PQM[pqGrade(pqBestKey('heal'))]):35;
  modal(`<h3>${rn(S.realm>=5?6:5)}天劫</h3>
  <div class="bstat"><div><span>肉身 ${Math.round(t.hp)}</span>${bar(t.hp/tribMaxHp()*100,'hp')}<span>靈力 ${Math.round(t.mp)}</span>${bar(t.mp,'mp')}</div><div><span>已扛過 ${t.n}／${tribL().length} 道天雷</span>${bar((t.n)/tribL().length*100,'eh')}</div></div>
  <p class="intent warn">${s.n}正在雲中醞釀，威力約${est}。</p>${S.realm===4?`<p class="small">扛過天劫後的突破成功率：<b class="gold">${chanceAfterTrib()}%</b>（扛過後仍可能突破失敗）</p>`:''}
  <div class="blog">${t.log.slice(-4).map(x=>`<p>${esc(x)}</p>`).join('')}</div>
  <div class="bgrid">
    <button data-m="tb" data-id="raw"><b>以肉身硬抗</b><small>承受全部雷力</small></button>
    <button data-m="tb" data-id="guard" ${t.mp>=40?'':'disabled'}><b>運功護體</b><small>耗40靈力・減傷四成半</small></button>
    ${S.sky?.at&&skyCount(3)?`<button data-m="tb" data-id="sky"><b>祭${skyStuff()[3]}</b><small>餘 ${skyCount(3)} 張 · 減傷七成</small></button>`:''}
    ${wa?`<button data-m="tb" data-id="art"><b>以${wa.n}抵擋</b><small>減傷六成・${wa.natal?'本命法寶不耗耐久（每場限一次）':'耐久−'+(inS('qianji')?20:40)}</small></button>`:usedNatal?`<button data-m="tb" data-id="art" disabled><b>以${usedNatal.n}抵擋</b><small>本命法寶本場已抵擋過</small></button>`:''}
    ${has('hus')?`<button data-m="tb" data-id="hus"><b>祭護身符</b><small>${pqGrade(pqBestKey('hus'))===1?'下品・七成減傷五成，失手全傷':pqGrade(pqBestKey('hus'))===3?'上品・減傷九成並心境+5':'中品・減傷七成'}</small></button>`:''}
    ${atkKeys().slice(0,1).map(id=>`<button data-m="tb" data-id="t:${id}"><b>以${ITEMS[id].n}迎擊</b><small>減傷四成</small></button>`).join('')}
    ${has('heal')?`<button data-m="tb" data-id="pill"><b>服回春丹</b><small>先回復${healV}（上限內），再硬抗</small></button>`:''}
  </div>`);
}
