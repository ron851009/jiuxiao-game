function mountTab(){
  mInit();const c=curMount();
  const L=S.mounts.map(m=>{const d=MOUNT[m.k],on=S.mount===m.u,brk=!d.live&&m.dur<50;
    const st=d.live?`忠誠 ${m.loy}${m.loy<40?'（太低，效果減半）':''}${S.m-m.fed>6?'・餓了':''}`:`耐久 ${m.dur}%${brk?'（低於五成，必須維修）':''}`;
    const feed=d.live?['core1','core2','honey','herb'].filter(k=>has(k)).map(k=>`<button data-m="mfeed" data-id="${m.u}:${k}">餵${ITEMS[k].n}</button>`).join(''):'';
    const rep=!d.live&&m.dur<100?(()=>{const c=mRepCost(m);return `<button data-m="mrep" data-id="${m.u}" ${S.stones>=c.st&&has('iron',c.iron)?'':'disabled'}>維修（${stNeedHtml(c.st)}・${matItemHtml('iron',c.iron)}・五日）</button>`})():'';
    return `<li class="mrow"><div><b>${tn(MGR[m.k],d.n)}</b>${on?'<span class="sub">騎乘中</span>':''}<small>${d.fx}・${st}<br>來源：${d.src}${m.tamed?'・親手馴服':''}${d.live?careTxt(m):''}</small></div><div class="mbtns">${on?'':`<button data-m="mride" data-id="${m.u}" ${brk?'disabled':''}>騎乘</button>`}${feed}${rep}${d.live?careBtn(m,'m'):''}</div></li>`}).join('');
  const P=(S.pets||[]).filter(p=>p.st>=2&&PRIDE[p.sp]);
  const pl=P.map(p=>{const on=S.mount==='pet:'+p.u;return `<li><div><b>${tn(PGR[p.sp],petN(p))}</b>${on?'<span class="sub">騎乘中</span>':''}<small>靈寵騎乘：路程−${Math.round(PRIDE[p.sp]*100)}%，保留出戰效果。忠誠 ${p.loy}${p.loy<70?'（要 70 以上才肯載你）':''}</small></div>${on?'':`<button data-m="mride" data-id="pet:${p.u}" ${p.loy>=70?'':'disabled'}>騎乘</button>`}</li>`}).join('');
  return `${mMsg?`<p class="gold">${esc(mMsg)}</p>`:''}<p class="small">${c?`目前騎乘：<b>${c.n}</b>，路程 −${Math.round(mRed()*100)}%${mBroken(c)?'（損壞，無法使用）':''}`:'目前沒有騎乘坐騎，出行步行。'}${hasT('zongheng')?'・縱橫：再縮短一成':''}</p>
  ${S.mounts.length?`<ul class="items">${L}</ul>`:'<p class="empty">還沒有一般坐騎。</p>'}${pl?`<h4>靈寵騎乘</h4><ul class="items">${pl}</ul>`:''}
  ${c?'<div class="row inline"><button data-m="mride" data-id="">下來步行</button></div>':''}
  <h4>取得坐騎</h4><p class="small">坊市買物（踏雲駒、流雲梭）・萬妖嶺馴服（赤鬃靈駒，把握 ${tameP()}%）・靈寵二次進化且忠誠達 70 即可騎乘（炎蛟、雷鵬、靈龜、天狼、九霄天麟）。<span style="display:block"><b>九霄天麟</b>　化神起，在萬妖嶺遇到鐵籠車時，選「放走幼崽」並收養墨麟幼崽。靈寵已滿時須先騰出空位。</span><span style="display:block">幼崽 10 級、修士築基以上，備雷擊木×4、二階妖丹×2，可進化為玄雷麟。</span><span style="display:block">玄雷麟 20 級、修士金丹以上，備雷擊木×4、三階妖丹×2、星辰砂×1，可進化為九霄天麟。</span>・宗門貢獻堂（御獸宗追風豹、千機樓機關木鳶、雲遊散盟行商駝）・器房煉製（流雲梭、機關木鳶）・遊歷奇遇（行善多了，邊城或許會遇到墨羽玄鶴）。<br>活的坐騎半年沒餵，忠誠會掉，掉到 0 會跑掉；法寶坐騎每次出行會損耗，耐久低於五成要維修才能再用。</p>`;
}
{const d0=dfModal;dfModal=function(){if(dfTab!=='mount')return d0();const tabs=`<div class="tabs" style="flex-wrap:wrap">${[['pet','靈寵'],['field','靈田'],['zhen','陣法'],['lw','靈物錄'],['mount','坐騎']].map(([k,n])=>`<button data-m="dft" data-id="${k}" class="${dfTab===k?'on':''}">${n}</button>`).join('')}</div>`;modal(`<h3>洞府經營</h3>${tabs}${mountTab()}<div class="row"><button class="go" data-m="close">關閉</button></div>`);mMsg=''}}
