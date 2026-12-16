function realmTableModal(){
  const eq=i=>rk()!=='ren'?`<small>相當於人族${REALMS[i].n}</small>`:'';
  const rows=REALMS.map((x,i)=>{
    if(i!==S.realm)return `<li class="${i<S.realm?'rp':'rf'}">${rn(i)}${eq(i)}</li>`;
    const st=x.st.filter(Boolean).map((s,j)=>`<span class="${j<S.stage?'sp':j===S.stage?'sc':'sf'}">${s}</span>`).join('<i class="ar">&gt;</i>');
    return `<li class="rcur"><b>${rn(i)}</b>${eq(i)}${st?`<div class="sts">${st}</div>`:''}</li>`}).join('');
  const gate=`<ul class="rt-gate"><li><b>${rn(2)}</b>：解鎖神識，可看出事件的隱藏資訊。</li><li><b>衝${rn(4)}</b>：要過心魔關，目前成功率 <b class="gold">${demonChance()}%</b>（拉高心境、備清心丹、減少心魔）。</li><li><b>${rn(4)}</b>：元神可出竅一次，擋下一次身死。</li><li><b>衝${rn(5)}</b>：須渡三道天雷，<span style="color:#e0605a">扛不住天雷（護體被打穿）時，兩成機率身死</span>，宜先備好護身符。</li><li><b>${rn(5)}</b>：可藉天地靈物參悟法則（洞府經營・靈物錄）。</li><li><b>衝${rn(6)}</b>：先要有一道法則小成，再過心魔關（目前 <b class="gold">${demon5()}%</b>），最後渡五道天雷，<span style="color:#e0605a">一樣兩成機率身死</span>。</li></ul>`;
  modal(`<h4 class="rt-h" style="margin-top:0">境界總表</h4><ul class="rt-list">${rows}</ul><h4 class="rt-h">大關</h4>${gate}<div class="row"><button data-m="close">返回</button></div>`);
}
