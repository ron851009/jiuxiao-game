function renderBattle(){
  const b=BT,[sn,sm,sel]=skill(),flee=fleeRate(b);
  const atks=atkKeys().filter(id=>!(curEv?.dabi&&pqBase(id)==='fy'));
  modal(`<h3>${b.name}</h3>
  <div class="bstat"><div><span>你・生命 ${Math.round(b.hp)}</span>${bar(b.hp,'hp')}<span>靈力 ${Math.round(b.mp)}${b.mmp>100?` / ${b.mmp}`:''}</span>${bar(b.mp/(b.mmp||100)*100,'mp')}</div><div><span>${b.name}${b.boss?'（強敵）':''}・${fk().hp} ${Math.round(b.ehp)}</span>${bar(b.ehp/(b.emhp||100)*100,'eh')}</div></div>${b.ally?`<p class="small gold">同行：${b.ally.n}・每回合約三成機會出手</p>`:''}
  <p class="intent ${b.intent.k==='charge'||b.intent.k==='smash'?'warn':''}">${b.stun>0?`${b.name}被陣光鎮住（還有${b.stun}回合）`:b.name+b.intent.d}</p>${[b.sha>0&&`殺陣${b.sha}`,b.shou>0&&`守陣${b.shou}`,b.yin>0&&`隱匿${b.yin}`].filter(Boolean).length?`<p class="small gold">陣法運轉中：${[b.sha>0&&`殺陣${b.sha}回合`,b.shou>0&&`守陣${b.shou}回合`,b.yin>0&&`隱匿${b.yin}回合`].filter(Boolean).join('、')}</p>`:''}
  <div class="blog">${b.log.slice(-4).map(x=>`<p${b.ally&&x.startsWith(b.ally.n)?' class="gold"':''}>${esc(x)}</p>`).join('')}</div>
  <div class="bgrid">
    <button data-m="ba" data-id="atk"><b>攻擊</b><small>不耗靈力</small></button>
    <button data-m="ba" data-id="skill" ${b.mp>=30?'':'disabled'}><b>${sn}</b><small>耗30靈力${sel&&KE[sel]===b.el?'・屬性相剋':''}</small></button>
    ${actPet()&&!b.petUsed?`<button data-m="ba" data-id="pet"><b>${petN(actPet())}出擊</b><small>每戰一次</small></button>`:''}
    ${b.gd&&!b.gd.used?`<button data-m="ba" data-id="gx"><b>${GUARD[b.gd.id].act.t}</b><small>${GUARD[b.gd.id].act.s}・一次</small></button>`:''}
    <button data-m="ba" data-id="def"><b>防禦</b><small>減傷六成・回20靈力</small></button>
    ${atks.map(id=>`<button data-m="ba" data-id="t:${id}"><b>祭${ITEMS[id].n}</b><small>剩${S.bag[id]}張</small></button>`).join('')}
    ${PANS.filter(id=>has(id)&&(id!=='zp5'||b.name.includes('禁制'))).map(id=>`<button data-m="ba" data-id="z:${id}"><b>佈${{zp1:'困敵陣',zp2:'殺陣',zp3:'守陣',zp4:'隱匿陣',zp5:'破禁陣'}[id]}</b><small>剩${S.bag[id]}面</small></button>`).join('')}
    ${has('heal')?`<button data-m="ba" data-id="pill"><b>服回春丹</b><small>回復${Math.round(35*PQM[pqGrade(pqBestKey('heal'))])}生命</small></button>`:''}
    ${!curEv?.noDun&&has('dun')?`<button data-m="ba" data-id="dun"><b>遁地符</b><small>${pqGrade(pqBestKey('dun'))===1?'下品・七成脫身':'必定脫身'}</small></button>`:''}
    ${!curEv?.noDun?`<button data-m="ba" data-id="flee"><b>逃跑</b><small>成功率${flee}%</small></button>`:(curEv?.dabi?`<button data-m="ba" data-id="yield"><b>認輸</b><small>退出本屆大比・不耗符籙</small></button>`:'')}
    ${!(b.turn>0)?`<button data-m="ba" data-id="quick"><b>速戰速決</b><small>勝算+5%・敗了傷勢減半</small></button>`:''}
  </div>`);
}
