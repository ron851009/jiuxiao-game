/* ===== V17.6.42：第二層頁面換新樣式。內容與按鈕仍由原函式產生，這裡只重排版面；切回舊版首頁時不套用 ===== */
let pgHelp='',pgShop='pills',pgQty='',pgWt='',pgAll=false;
const pgBtn=(m,id,t,c='')=>`<button type="button" data-m="${m}" data-id="${id}" class="${c}">${t}</button>`;
// 整頁外框：大標題、右上資訊、說明收進「？」、底部固定返回
function pgShell(c,key,o){
  $('modal').classList.add('pg');c.classList.add('pg');
  c.querySelector('h3').classList.add('pg-old');
  const help=(o.help||[]).filter(Boolean),box=document.createElement('div');
  box.className='pg-help';box.hidden=pgHelp!==key;box.append(...help);
  c.insertAdjacentHTML('afterbegin',`<header class="pg-hd"><h2>${o.title}</h2><div>${o.right||''}${help.length?`<button type="button" class="pg-q" data-m="pghelp" data-id="${key}" aria-label="說明">？</button>`:''}</div></header>`);
  const tabs=c.querySelector('.tabs');
  (tabs||c.querySelector('.pg-hd')).after(box);
  let row=[...c.children].reverse().find(e=>e.classList.contains('row')&&!e.classList.contains('inline'));
  if(!row){row=document.createElement('div');c.append(row)}
  row.className='row pg-ft';row.innerHTML=pgBtn('h2back',o.back||'',o.back?'返回'+o.backName:'返回首頁');
  if(o.main)row.append(o.main);
  c.append(row);
}
function pgDan(c){
  const r=RECIPES[alSel],l=alchLv(),nx=ALV[l+1],lock=rLock(r),strip=c.querySelector('.fustrip'),tabs=c.querySelector('.tabs');
  const help=[];for(let e=tabs.nextElementSibling;e&&e!==strip;){const n=e.nextElementSibling;help.push(e);e=n}
  for(const b of [...tabs.children]){const [t,k]={'tab-alch':['煉丹','alch'],'tab-tal':['制符','tal'],'tab-qi':['煉器','qi'],'tab-zhen':['陣法','zhen']}[b.dataset.m]||[b.textContent,''];b.textContent=t;if(k&&h2Lock(k))b.remove()}
  // 丹方：學會的都列出，其餘收合
  strip.className='pg-chips';let hid=0;
  [...strip.children].forEach((b,i)=>{const R=RECIPES[+b.dataset.id];if(rLock(R))b.classList.add('locked');if(!pgAll&&i>5&&rLock(R)&&+b.dataset.id!==alSel){b.hidden=true;hid++}});
  if(hid||pgAll)strip.insertAdjacentHTML('afterend',pgBtn('pgall','',pgAll?'收起未學會的丹方':`還有 ${hid} 種未學會的丹方`,'pg-more'));
  const brew=c.querySelector('[data-m=brew]'),man=c.querySelector('[data-m=dkman]'),log=c.querySelector('[data-m=dklog]'),ul=c.querySelector('.items');
  const can=!lock&&hasMat(r);
  ul.insertAdjacentHTML('beforebegin',`<section class="pg-card"><div class="pg-r"><b class="pg-big">${ITEMS[r.id].n}</b><span class="gold">${ATITLE[r.t+1].replace('丹師','')}</span></div><p class="gtxt">${ITEMS[r.id].d}</p><p class="pg-mat">${matHtml(r.mat)}</p>${lock?`<p class="warn">${r.realm>S.realm?'需化神期':`未學會：需${ATITLE[r.lv]}或對應丹方`}</p>`:`<p class="pg-rate">成功率 <b class="gold">${alchRate(r)}%</b>・耗時一個月</p>`}${r.cure?'<p class="gold">此丹只能親手控火</p>':''}</section>`);
  let main=brew;
  if(brew){brew.className='go';brew.textContent=lock?'未學會':can?'煉製':'材料不足'}
  if(man){
    if(r.cure){man.className='go';man.textContent='親手控火';main=man}
    else{ul.insertAdjacentHTML('beforebegin','<section class="pg-card pg-r"><div><b>手動控火</b><small>自己掌握火候，成丹品質更好</small></div></section>');man.textContent='開爐';man.className='pg-k';ul.previousElementSibling.append(man)}
  }
  if(log){const n=(S.dkStat?.man.n||0)+(S.dkStat?.auto.n||0);log.innerHTML=`<b>煉丹紀錄</b><small>${n?`共 ${n} 爐`:'還沒有紀錄'}</small>`;log.className='pg-card pg-go';const w=log.closest('.row');ul.before(log);w?.remove()}
  ul.remove();
  pgShell(c,'dan',{title:'煉丹',right:`<span>${ATITLE[l]} ${S.alch.xp}${nx?`/${nx}`:''}</span>`,help,back:'craft',backName:'百藝',main});
}
function pgShopPage(c){
  const buy=c.querySelector('.shop-buy'),help=[...c.querySelectorAll(':scope>p')].filter(p=>!p.classList.contains('warn')&&!p.classList.contains('gold')&&!p.classList.contains('empty'));
  if(buy){
    const D=[...buy.children];
    const cur=D.find(d=>d.dataset.shop===pgShop)||D[0];pgShop=cur.dataset.shop;
    buy.insertAdjacentHTML('beforebegin',`<div class="pg-chips four">${D.map(d=>pgBtn('pgshop',d.dataset.shop,{gear:'器鋪書肆'}[d.dataset.shop]||d.querySelector('summary').firstChild.textContent,d===cur?'on':'')).join('')}</div>`);
    for(const d of D){d.open=d===cur;d.hidden=d!==cur}
    for(const li of cur.querySelectorAll('li')){
      const sub=li.querySelector('.sub'),act=li.querySelector('.qty-act'),b=li.querySelector('[data-m=buy],[data-m=mbuy]'),id=b.dataset.id,one=b.dataset.m==='mbuy'?mprice(MSHOP.find(x=>x.id===id)||FSHOP.find(x=>x.id===id)||QSHOP.find(x=>x.id===id)):price(id);
      const open=act&&pgQty===id&&!b.disabled;
      sub.className='pg-price';sub.textContent=one;
      const pr=sub,div=li.firstElementChild;div.after(pr);li.classList.toggle('open',!!open);
      if(b.disabled){b.textContent=S.stones<one?'不足':'售罄';act?.querySelector('.qty-box')?.remove()}
      else if(act&&!open){act.innerHTML=pgBtn('pgq',id,'購買')}
      else if(open){b.textContent=`買 ${b.dataset.i} ${itemUnit(id)}`;sub.textContent=`共 ${one*+b.dataset.i}`;b.classList.add('go');act.insertAdjacentHTML('afterbegin',pgBtn('pgq','','取消'))}
    }
  }
  pgShell(c,'shop-'+shopTab,{title:'清河坊市',right:`<span>靈石 <b>${fmtStones(S.stones)}</b></span>`,help,back:h2Fate()?'':'world',backName:'江湖'});
}
// 會打起來的委託：驅退，以及途中有敵人的護送、護法、守衛
const pgFight=d=>d.hw?['h4','h9','h13','h14'].includes(d.k):!d.calm&&['slay','escort','ward','guard'].includes(d.sk.k);
function pgWtPage(c){
  const w=wtS(),lock=w.acc.length>0,tab=pgWt||(lock?'acc':'new'),uls=[...c.querySelectorAll('.wt-list')];
  const accUl=lock?uls[0]:null,newUl=w.cards.length?uls[uls.length-1]:null;
  const help=c.querySelector('h3').nextElementSibling;
  const notes=[...c.querySelectorAll(':scope>p')].filter(p=>p!==help);
  c.querySelectorAll('h4').forEach(e=>e.remove());
  const make=(li,x,d,mine)=>{
    const op=wtOpenCard===x.k,small=li.querySelector('small'),act=li.querySelector('.wt-act');
    const n=document.createElement('section');n.className='pg-card wt-c'+(!mine&&wtHigh(x)?' gold-b':'');
    const prize=wtPrize(x).replace(/^靈石\s*(\d+)$/,'$1 靈石'),long=prize.length>10;
    const line=`${d.loc?WT_LOC[d.loc]:'委託板'}${d.hw?'':'・'+wtDaysTxt(d).split('，')[0]}${pgFight(d)?'・<span class="warn">可能遇戰鬥</span>':''}${!mine&&wtHigh(x)?'・<span class="gold">本月高價</span>':''}${x.fm&&!mine?'・<span class="gold">名聲 ×1.5</span>':''}`;
    n.innerHTML=`<div class="pg-r"><b>${esc(wtTitle(d,x))}</b>${long?'':`<span class="pg-price">${prize}</span>`}</div>${long?`<p class="gold">${prize}</p>`:''}`;
    act.querySelector('[data-m=wtdet]')?.remove();
    const two=act.children.length>1&&!mine;
    const tx=document.createElement(mine?'div':'button');tx.className='wt-tx';if(!mine){tx.type='button';tx.dataset.m='wtdet';tx.dataset.id=x.k}
    tx.innerHTML=`<span>${line}</span>${mine?'':`<em>${op?'收起':'詳情'}</em>`}<small class="${op||mine?'':'cut'}">${op||mine||d.hw?small.innerHTML:esc(wtFx(d))}</small>`;
    const row=document.createElement('div');row.className='wt-row'+(two||mine?' col':'');row.append(tx,act);n.append(row);return n};
  const box=document.createElement('div');box.className='pg-list';
  if(tab==='acc'){if(accUl)[...accUl.children].forEach((li,i)=>box.append(make(li,w.acc[i],wtDef(w.acc[i].k),true)));else box.innerHTML='<p class="empty">目前沒有接下的委託。</p>'}
  else{box.append(...notes);if(newUl)[...newUl.children].forEach((li,i)=>{const q=wtQuote(w.cards[i]);box.append(make(li,q,wtDef(q.k),false))})}
  notes.forEach(p=>{if(p.parentNode===c)p.remove()});uls.forEach(u=>u.remove());
  c.querySelector('h3').insertAdjacentHTML('afterend',`<div class="tabs">${pgBtn('pgwt','new',`可接 ${w.cards.length}`,tab==='new'?'on':'')}${pgBtn('pgwt','acc',`已接 ${w.acc.length}`,tab==='acc'?'on':'')}</div>`);
  c.querySelector('.row').before(box);
  pgShell(c,'wt',{title:'委託板',right:'<span>下月初換新</span>',help:[help],back:'world',backName:'江湖'});
}
// 歷練、遊歷：從底部展開
function pgTrip(c,tour){
  $('modal').classList.add('sht');c.classList.add('sht');
  const h=c.querySelector('h3'),info=[...c.querySelectorAll(':scope>p')][0],seg=c.querySelector('.seg'),picks=[...c.querySelectorAll('.pick')],pick=picks[picks.length-1];
  const gold=info?[...info.querySelectorAll('.gold')].map(e=>e.outerHTML).join('<br>'):'',base=tour?10:30,days=S.tpNext||tpOwn()?1:Math.max(1,Math.round(base*(1-(mRed()||0))));
  h.insertAdjacentHTML('beforeend',`<small>每趟${days>=30?'一個月':days===10?'十日':days===1?'一日':` ${days} 日`}${tour?'起':''}</small>`);
  const kv=tour?[['行善幫人','心境上升，累積因果與名聲','gtxt'],['袖手旁觀','可能種下心魔，心境下滑','warn']]:[['機緣','材料、奇遇、遺寶、江湖人物','gtxt'],['凶險','可能負傷，帶傷出門更容易重傷','warn']];
  h.insertAdjacentHTML('afterend',`<div class="sht-kv">${kv.map(([a,b,k])=>`<p><b class="${k}">${a}</b>${b}</p>`).join('')}${gold?`<p>${gold}</p>`:''}${hurt()?`<p class="warn">傷勢未癒，還要 ${S.inj} 個月</p>`:''}</div>`);
  info?.remove();if(!tour)pick.classList.add('two');
  for(const b of pick.children){const s=b.querySelector('small');if(b.disabled||!s)continue;if(/高危險|極危險|魔氣/.test(s.textContent))s.className='warn';else if(/開啟中/.test(s.textContent))s.className='gtxt'}
  if(seg){const b=seg.querySelector('button');b.innerHTML=`<b>傳送陣</b><small>${TP_COST()} 靈石・一日來回</small><em class="${S.tpNext?'gold':''}">${S.tpNext?'使用':'不使用'}</em>`;pick.after(seg)}
  const row=c.querySelector('.row');if(row)row.querySelector('button').textContent='關閉';
}
Object.assign(OH,{
  h2back:k=>{closeModal();if(k)h2Show(k)},
  pghelp:k=>{pgHelp=pgHelp===k?'':k;$('card').querySelector('.pg-help').hidden=!pgHelp},
  pgall:()=>{pgAll=!pgAll;alchModal()},
  pgshop:k=>{pgShop=k;pgQty='';shopModal();$('card').scrollTop=0},
  pgq:id=>{pgQty=id;if(id)shopQty[id]=1;shopModal()},
  pgwt:k=>{pgWt=k;wtModal()}
});
{const m0=modal;modal=function(...A){$('modal').classList.remove('pg','sht');return m0.apply(this,A)}}
{const P=(fn,dec)=>function(...A){const r=fn.apply(this,A);if(h2On&&$('modal').open)dec($('card'));return r};
  alchModal=P(alchModal,pgDan);shopModal=P(shopModal,pgShopPage);wtModal=P(wtModal,pgWtPage);
  areaModal=P(areaModal,c=>pgTrip(c,0));tourModal=P(tourModal,c=>pgTrip(c,1))}
{const c0=closeModal;closeModal=function(...A){pgHelp='';pgQty='';pgWt='';return c0.apply(this,A)}}
{const f0=OH.wtacc;OH.wtacc=function(...A){pgWt='';return f0.apply(this,A)}}
// 買完就收起數量；指引直接指定店鋪時，切到那一家
$('card').addEventListener('click',e=>{const m=e.target.closest('button')?.dataset.m;if(m==='buy'||m==='mbuy')pgQty=''},true);
$('card').addEventListener('toggle',e=>{const d=e.target;if($('modal').classList.contains('pg')&&d.dataset?.shop&&d.open&&d.dataset.shop!==pgShop&&d.isConnected){pgShop=d.dataset.shop;shopModal()}},true);
