function deathModal(){
  const st=R().st[S.stage];
  normalizeMark();save();
  const mk=S.mark;
  modal(`<h3>坐化</h3><p>${esc(S.name)}，享年${Math.floor(S.age/12)}歲，止步${rn()}${st}。</p><p>一生衝關失敗${S.fails}次，最後的紀事寫於${date(S.m)}。</p><p class="mark">${mk.k?`一點真靈不滅，此世的<b>${mk.n}</b>將隨你入輪迴：<b>${esc(markText(mk.k))}</b>${mk.extra?`；${S.yuanman?'修行圓滿':'薪火相傳'}，<b>${mk.extra.n}（${mk.extra.k==='root'?mk.extra.val.n:mk.extra.val}）</b>${mk.extra2?`與<b>${mk.extra2.n}（${mk.extra2.k==='root'?mk.extra2.val.n:mk.extra2.val}）</b>`:''}也一併帶走`:''}`:"此世未達金丹，不保留天資印記。世界仍會延續，你可再踏仙途。"}</p><div class="row"><button class="go" data-m="reborn">再入輪迴</button></div>`,'big fail');
}
