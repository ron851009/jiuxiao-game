function alchModal(){
  const l=alchLv(),x=S.alch.xp,nx=ALV[l+1],selected=RECIPES[alSel];
  const ml=r=>matHtml(r.mat);
  modal(`<h3>洞府丹房</h3>${craftTabs('a')}<p>${ATITLE[l]}・丹道經驗 ${x}${nx?` / ${nx}`:'（已至此版頂點）'}。每爐耗時一個月。</p>${bar(nx?x/nx*100:100,'xpb')}<p class="small">累積：失傳丹方 ${(S.alch.fang||[]).length} 張（可越級煉製）${hasT('alch')?'・丹心天賦 +15%':''}</p>
  <div class="fustrip">${RECIPES.map((r,i)=>onEarth()&&earthRank(r.id)>3?"":`<button data-m="alsel" data-id="${i}" class="${i===alSel?'on':''}${rLock(r)||!hasMat(r)?' dim':''}">${tnm(itGr(r.id),ITEMS[r.id].n)}</button>`).join('')}</div>
  <ul class="items"><li><div><b>${itCard(selected.id,1)}</b><small>${ATITLE[selected.t+1].replace('丹師','')}丹方・功效：${ITEMS[selected.id].d}<br>材料：${ml(selected)}<br>${rLock(selected)?(selected.realm>S.realm?`需${rn(5)}期`:`需${ATITLE[selected.lv]}或對應丹方`):`成功率 ${alchRate(selected)}%`}</small></div><button data-m="brew" data-i="${alSel}" class="${!rLock(selected)&&hasMat(selected)?'craft-ready':''}" ${!rLock(selected)&&hasMat(selected)?'':'disabled'}>煉製</button></li></ul>
  <div class="row craft-exit"><button class="go" data-m="close">出丹房</button></div>`);
  restoreCraftStrip();
  brewMsg='';
}
