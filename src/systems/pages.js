/* ===== V17.6.42：第二層頁面換新樣式。內容與按鈕仍由原函式產生，這裡只重排版面；切回舊版首頁時不套用 ===== */
let pgHelp='',pgShop='pills',pgQty='',pgWt='',pgAll=false;
const pgBtn=(m,id,t,c='')=>`<button type="button" data-m="${m}" data-id="${id}" class="${c}">${t}</button>`;
// 整頁外框：大標題、右上資訊、說明收進「？」、底部固定返回
function pgShell(c,key,o){
  $('modal').classList.add('pg');c.classList.add('pg');
  c.querySelector('h3').classList.add('pg-old');
  const help=(o.help||[]).filter(Boolean),box=document.createElement('div');
  box.className='pg-help';box.hidden=pgHelp!==key;box.append(...help);
  c.insertAdjacentHTML('afterbegin',`<header class="pg-hd"><h2>${o.title}</h2><div>${o.right||''}${help.length?`<button type="button" class="pg-q" data-m="pghelp" data-id="${key}" aria-label="說明" aria-expanded="${pgHelp===key}">？</button>`:''}</div></header>`);
  const tabs=c.querySelector('.tabs');
  (tabs||c.querySelector('.pg-hd')).after(box);
  let row=[...c.children].reverse().find(e=>e.classList.contains('row')&&!e.classList.contains('inline'));
  if(!row){row=document.createElement('div');c.append(row)}
  row.className='row pg-ft';row.innerHTML=pgBtn('h2back',o.back||'',o.back?'返回'+o.backName:o.label||'返回首頁');
  if(o.main)row.append(o.main);
  c.append(row);
  pgFit(c);
  // 有些頁面在這之後還會補內容，排好後再量一次
  queueMicrotask(()=>{if(c.classList.contains('pg')&&row.isConnected)pgFit(c)});
}
// 所有整頁共用：放得下就從底部展開、高度跟著內容，返回鍵緊接在內容下面；放不下才用整頁捲動
function pgFit(c){
  const m=$('modal'),set=v=>{m.classList.toggle('fit',v);c.classList.toggle('fit',v)};
  set(true);if(c.scrollHeight>c.clientHeight+1)set(false);
}
const pgCraftTabs=tabs=>{for(const b of [...tabs.children]){const [t,k]={'tab-alch':['煉丹','alch'],'tab-tal':['制符','tal'],'tab-qi':['煉器','qi'],'tab-zhen':['陣法','zhen']}[b.dataset.m]||[b.textContent,''];b.textContent=t;if(k&&h2Lock(k))b.remove()}};
const pgEl=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
function pgDan(c){
  const r=RECIPES[alSel],l=alchLv(),nx=ALV[l+1],lock=rLock(r),strip=c.querySelector('.fustrip'),tabs=c.querySelector('.tabs');
  const help=[];for(let e=tabs.nextElementSibling;e&&e!==strip;){const n=e.nextElementSibling;help.push(e);e=n}
  pgCraftTabs(tabs);
  // 丹方：學會的都列出，其餘收合
  strip.className='pg-chips';let hid=0;
  // 主線要煉的丹排第一個，未學會也不收起
  {const b=[...strip.children].find(b=>RECIPES[+b.dataset.id].cure);if(b)strip.prepend(b)}
  [...strip.children].forEach((b,i)=>{const R=RECIPES[+b.dataset.id];if(rLock(R))b.classList.add('locked');if(!pgAll&&i>5&&!R.cure&&rLock(R)&&+b.dataset.id!==alSel){b.hidden=true;hid++}});
  if(hid||pgAll)strip.insertAdjacentHTML('afterend',pgBtn('pgall','',pgAll?'收起未學會的丹方':`還有 ${hid} 種未學會的丹方`,'pg-more'));
  const brew=c.querySelector('[data-m=brew]'),man=c.querySelector('[data-m=dkman]'),log=c.querySelector('[data-m=dklog]'),ul=c.querySelector('.items');
  const can=!lock&&hasMat(r);
  ul.insertAdjacentHTML('beforebegin',`<section class="pg-card"><div class="pg-r"><b class="pg-big">${itCard(r.id,1)}</b></div><p class="gtxt">${ITEMS[r.id].d}</p><p class="pg-mat">${matHtml(r.mat)}</p>${lock?`<p class="warn">${r.realm>S.realm?`需${rn(5)}期`:`未學會：需${ATITLE[r.lv]}或對應丹方${r.cure?`（目前${ATITLE[l]}，多煉丹可提升）`:''}`}</p>`:`<p class="pg-rate">成功率 <b class="gold">${alchRate(r)}%</b>・耗時一個月</p>`}<p class="small">${ATITLE[r.t+1].replace('丹師','')}丹方</p>${r.cure?'<p class="gold">此丹只能親手控火</p>':''}</section>`);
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
  pgShell(c,'shop-'+shopTab,{title:'清河坊市',right:`<span>靈石 <b>${fmtStones(S.stones)}</b></span>`,help,back:h2Slim()?'':'world',backName:'江湖'});
}
// 會打起來的委託：驅退，以及途中有敵人的護送、護法、守衛
const pgFight=d=>d.hw?['h4','h9','h13','h14'].includes(d.k):!d.calm&&['slay','escort','ward','guard'].includes(d.sk.k);
function pgWtPage(c){
  const w=wtS(),lock=w.acc.length>0,tab=pgWt||(lock?'acc':'new'),uls=[...c.querySelectorAll('.wt-list')];
  const accUl=lock?uls[0]:null,newUl=w.cards.length?uls[uls.length-1]:null;
  const help=c.querySelector('h3').nextElementSibling;
  const notes=[...c.querySelectorAll(':scope>p')].filter(p=>p!==help);
  c.querySelectorAll('h4').forEach(e=>e.remove());
  const bty=c.querySelector('.bty-list');bty.remove();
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
  if(tab==='bty')for(const li of [...bty.children]){const b=li.querySelector('button'),[a,z]=li.querySelector('.sub').textContent.split('・懸賞 '),s=pgEl(`<section class="pg-card"><div class="pg-r"><b>${li.querySelector('b').innerHTML}</b><span class="pg-price">${z}</span></div><div class="wt-row"><div class="wt-tx"><span>${a}</span><small>${li.querySelector('small').innerHTML}</small></div><div class="wt-act"></div></div></section>`);b.className='pg-k';s.querySelector('.wt-act').append(b);box.append(s)}
  else if(tab==='acc'){if(accUl)[...accUl.children].forEach((li,i)=>box.append(make(li,w.acc[i],wtDef(w.acc[i].k),true)));else box.innerHTML='<p class="empty">目前沒有接下的委託。</p>'}
  else{box.append(...notes);if(newUl)[...newUl.children].forEach((li,i)=>{const q=wtQuote(w.cards[i]);box.append(make(li,q,wtDef(q.k),false))})}
  notes.forEach(p=>{if(p.parentNode===c)p.remove()});uls.forEach(u=>u.remove());
  c.querySelector('h3').insertAdjacentHTML('afterend',`<div class="tabs">${pgBtn('pgwt','new',`可接 ${w.cards.length}`,tab==='new'?'on':'')}${pgBtn('pgwt','acc',`已接 ${w.acc.length}`,tab==='acc'?'on':'')}${pgBtn('pgwt','bty','懸賞榜',tab==='bty'?'on':'')}</div>`);
  c.querySelector('.row').before(box);
  pgShell(c,'wt',{title:'委託板',right:tab==='bty'?'':'<span>下月初換新</span>',help:[help],back:'world',backName:'江湖'});
}
/* ===== V17.6.44 第二批：制符、煉器、陣法、任務清單、貢獻堂、洞府閉關 ===== */
let pgAllT=false,pgQi='make',pgZhen='arr',pgTask='';
try{if(h2On)exAff=window.localStorage.getItem('jx_exaff')==='1'}catch{if(h2On)exAff=false}
const pgIntro=(tabs,stop)=>{const L=[];for(let e=tabs.nextElementSibling;e&&!stop(e);e=e.nextElementSibling)L.push(e);return L};
const pgLv=(t,x,nx)=>`<span>${t} ${x}${nx?`/${nx}`:''}</span>`;
function pgTal(c){
  const f=c.querySelector('.fux');if(f){f.replaceWith(...f.childNodes)}
  const tabs=c.querySelector('.tabs'),fut=c.querySelector('.futabs'),help=pgIntro(tabs,e=>e===fut),l=talLv(),right=pgLv(TTITLE[l],S.tal.xp,TLV[l+1]);
  pgCraftTabs(tabs);
  const bBook=fut.querySelector('[data-id=book]'),bDraw=fut.querySelector('[data-id=draw]');fut.remove();
  if(FUS.tab==='book'){
    const p=c.querySelector('.fubook').previousElementSibling;help.unshift(p);
    pgShell(c,'talbook',{title:'符譜',right:`<span>已學 ${S.tal.known.length}/${TAL.length}</span>`,help,back:'craft',backName:'百藝'});
    bDraw.className='';bDraw.textContent='返回制符';c.querySelector('.pg-ft').replaceChildren(bDraw);return;
  }
  // 一張都沒學會、也沒點開哪一張：不替玩家選，顯示空狀態
  const none=!S.tal.known.length&&!FUS.pick;
  const t=TAL.find(z=>z.id===FUS.sel),kn=S.tal.known.includes(t.id),strip=c.querySelector('.fustrip'),sel=c.querySelector('.fusel'),pw=FUPOW[FUMAP[t.id]];
  const draw=c.querySelector('[data-m=draw]'),fum=c.querySelector('[data-m=fum]'),h4=[...c.querySelectorAll('h4')].pop();
  // 學會的排前面，其餘收合
  const isK=b=>S.tal.known.includes(b.dataset.id);
  strip.className='pg-chips';strip.append(...[...strip.children].sort((a,b)=>isK(b)-isK(a)));
  let hid=0;[...strip.children].forEach((b,i)=>{if(none)b.classList.remove('on');if(!isK(b)){b.classList.add('locked');if(!pgAllT&&i>5&&(none||b.dataset.id!==t.id)){b.hidden=true;hid++}}});
  if(hid||pgAllT)strip.insertAdjacentHTML('afterend',pgBtn('pgallt','',pgAllT?'收起未學會的符':`還有 ${hid} 種未學會的符`,'pg-more'));
  const why=sel.querySelector('.warn'),own=[...sel.querySelectorAll('small')].find(e=>e.textContent.startsWith('身上：')),low=S.realm<GREALM[t.g],can=!draw.disabled;
  if(none)sel.replaceWith(pgEl('<section class="pg-card" data-empty="tal"><b>還沒有學會的符</b><p>往東遊歷結識符師，或用下面的「摸索新符」悟出符方。</p><small>點上面的符，可以先看效果和材料。</small></section>'));
  else sel.replaceWith(pgEl(`<section class="pg-card"><div><div class="pg-r"><b class="pg-big">${itCard(t.id,1)}</b></div><p class="gtxt">中品：${pw[1]}</p><p>${GN[t.g]}符方・靈紋 ${t.r.join('・')}</p><p class="pg-mat">${matItemHtml(GPAPER[t.g],1)}・${matItemHtml('ink',1)}</p><p>一次 ${GYIELD[t.g]} 張・耗時一個月</p>${kn&&!low?`<p class="pg-rate">成功率 <b class="gold">${talRate(t)}%</b></p>`:''}${own?`<p>${own.textContent}</p>`:''}</div>${why?`<p class="warn">${why.textContent}</p>`:''}</section>`));
  const row=fum.closest('.row');
  const man=pgEl('<section class="pg-card pg-r"><div><b>手動描符</b><small>自己沿筆順描，畫得準就出上品</small></div></section>');fum.textContent='描符';fum.className='pg-k';man.append(fum);if(!none)row.before(man);row.remove();
  const fold=pgEl(`<details class="fold pg-fold" data-fold="pg-rune" ${foldO('pg-rune',false)}><summary>摸索新符<small>已學靈紋 ${S.tal.runes.length}/${RUNES.length}</small></summary><div></div></details>`);
  h4.before(fold);for(let e=h4.nextElementSibling;e&&!e.classList.contains('craft-exit');){const n=e.nextElementSibling;fold.lastElementChild.append(e);e=n}h4.remove();
  bBook.className='pg-card pg-go';bBook.innerHTML='<b>符譜</b><small>十種符的效果</small>';fold.after(bBook);
  draw.className='go';draw.textContent=none?'尚無可畫的符':!kn?'未學會':low?'境界不足':can?'繪製':'材料不足';
  pgShell(c,'tal',{title:'制符',right,help,back:'craft',backName:'百藝',main:draw});
}
function pgForge(c){
  const tabs=c.querySelector('.tabs'),l=qiLv(),{b,gr,el}=qSel,help=pgIntro(tabs,e=>e.tagName==='H4');pgCraftTabs(tabs);
  const sec={};let k='';
  for(const e of [...c.children]){if(e.tagName==='H4'){k=e.textContent.slice(0,2);sec[k]=[];e.remove();continue}if(!k||e.classList.contains('craft-exit'))continue;sec[k].push(e);e.remove()}
  const fix=sec['修復'],ride=sec['坐騎'],nFix=fix.reduce((n,e)=>n+e.querySelectorAll('li').length,0),box=document.createElement('div');box.className='pg-list';
  tabs.after(...help,pgEl(`<div class="pg-chips">${[['make','煉製'],['fix',`修復強化 ${nFix}`],['ride','坐騎法寶']].map(([a,t])=>pgBtn('pgqi',a,t,pgQi===a?'on':'')).join('')}</div>`),box);
  let main=null;
  if(pgQi==='make'){
    const label=(t,h)=>pgEl(`<p class="pg-lb"><b>${t}</b><span>${h}</span></p>`),chips=(seg,n)=>{seg.className='pg-chips'+n;return seg};
    const runes=sec['四、'].find(e=>e.classList.contains('runes')),act=sec['四、'].find(e=>e.classList.contains('row')),ash=act.querySelector('[data-m=qash]'),forge=act.querySelector('[data-m=forge]');
    const elSeg=sec['三、'][0];for(const x of elSeg.children){const id=ELMAT[x.dataset.id],n=S.bag[id]||0;x.textContent=`${x.dataset.id}・${n?`有 ${n}`:'缺料'}`;if(x.disabled)x.classList.add('locked')}
    if(runes)for(const x of runes.children)x.type='button';
    const v0=AVAL[b][gr],effN={jian:'戰鬥勝算 +',jia:'受到的傷害減少 ',jie:'閉關修煉 +',ding:'丹、符、器成功率 +'}[b],lockL=l<gr-1,lockR=S.realm<REQR[gr],mat=matHtml(QMATS[gr])+(el?`、${matItemHtml(ELMAT[el],1)}`:'');
    box.append(label('圖譜',QDESC[b].replace(/^[^：]*：/,'').replace(/。$/,'').replace('。','，')),chips(sec['一、'][0],' four'),label('品階','決定主材'),chips(sec['二、'][0],' four'),
      label('屬性','可不選・只對劍有用'),chips(elSeg,''),label('靈紋',runes?'可不選・下品刻 1 道、中品 2、上品 3':'還沒學會可刻的靈紋'));
    if(runes){box.append(chips(runes,' four'));const on=qSel.runes.filter(r=>S.tal.runes.includes(r));if(on.length)box.append(pgEl(`<p class="small">${on.map(r=>`${r}：${MODD[r]}`).join('　')}</p>`))}
    box.append(pgEl(`<section class="pg-card"><div class="pg-r"><b class="pg-big">${tn(gr,ABASE[b].n)}</b><span class="pg-rate">成功率 <b class="gold">${qiRate(gr)}%</b></span></div><p class="gtxt">${effN}${Math.round(v0)}%（下品）～${Math.round(v0*1.3)}%（上品）</p><p class="pg-mat">${mat}</p><p>耗時一個月${REQR[gr]?`・${rn(REQR[gr])}期才能驅使`:''}</p>${lockL?`<p class="warn">需${QTITLE[gr-1]}</p>`:''}${lockR?`<p class="warn">需${rn(REQR[gr])}期的靈力</p>`:''}</section>`));
    if(ash){const s=pgEl(`<section class="pg-card pg-r"><div><b>廢符灰燼助燃</b><small>成功率 +3%・餘 ${S.tal.ash} 份</small></div></section>`);ash.className='pg-sw'+(qSel.ash?' on':'');ash.textContent='';ash.setAttribute('role','switch');ash.setAttribute('aria-checked',!!qSel.ash);ash.setAttribute('aria-label','廢符灰燼助燃');s.append(ash);box.append(s)}
    main=forge;main.className='go';main.textContent=!forge.disabled?'開爐煉製':lockL?'造詣不足':lockR?'境界不足':'材料不足';
    help.push(pgEl(`<p>屬性輔材：${Object.entries(ELMAT).map(([e,id])=>`${e}用${ITEMS[id].n}`).join('、')}。遇到相剋的對手，勝算再 +15%（火剋寒、寒剋火、雷剋邪祟）。</p>`),pgEl('<p>靈紋：學會符籙的攻、守、聚、心、土、遁紋後，才能篆刻在法寶上。</p>'));
    if(runes)help.push(pgEl(`<p>${S.tal.runes.filter(r=>MODD[r]).map(r=>`${r}：${MODD[r]}`).join('　')}</p>`));
  }else{if(pgQi==='fix'&&jadeRow())box.append(pgEl(jadeRow()));box.append(...(pgQi==='fix'?fix.filter(e=>!e.matches('.jade')):ride))}
  pgShell(c,'qi',{title:'煉器',right:pgLv(QTITLE[l],S.qi.xp,QLV[l+1]),help,back:'craft',backName:'百藝',main});
}
// 陣法清單：學會的做成卡片放前面，沒學的只留一行
function pgZhenList(ul){
  const box=document.createElement('div');box.className='pg-list';const dim=document.createElement('div');
  for(const li of [...ul.children]){
    const n=li.querySelector('b').innerHTML,sub=li.querySelector('.sub')?.textContent||'',sm=li.querySelector('small'),btns=[...li.querySelectorAll('button')],em=li.querySelector('em');
    if(sub.includes('未學陣圖')&&!btns.length&&!/第\d+層/.test(sub)){dim.append(pgEl(`<div class="pg-row dim"><div><b>${n}</b><small>${sm.innerHTML.split('<br>')[0].replace(/^佈成後：|^戰鬥中佈下：/,'')}</small></div><small class="warn">未學陣圖</small></div>`));continue}
    let h=sm.innerHTML,rate='';h=h.replace(/([・，]?)成功率(\d+)%(・?)/,(m,a,x,b)=>{rate=x;return a&&b?'・':''});
    const L=h.split('<br>').filter(x=>x.trim()),ready=btns.some(b=>!b.disabled);
    const card=pgEl(`<section class="pg-card${ready?' gold-b':''}"><div class="pg-r"><div><b class="pg-big">${n}</b>${sub?` <span class="pg-sub">${sub}</span>`:''}</div>${rate?`<span class="pg-rate">成功率 <b class="gold">${rate}%</b></span>`:''}</div>${L.map((x,i)=>`<p class="${i||/^現在/.test(x)?'':'gtxt'}">${x}</p>`).join('')}</section>`);
    if(btns.length||em){const a=document.createElement('div');a.className='pg-act';for(const b of btns){b.className=b.disabled?'':'go';a.append(b)}if(em)a.append(em);card.append(a)}
    box.append(card);
  }
  if(dim.children.length)box.append(dim);
  return box;
}
function pgZhenPage(c){
  const tabs=c.querySelector('.tabs'),cats=c.querySelector('.zhen-cats'),help=pgIntro(tabs,e=>e===cats),D=[...cats.children],l=zhenLv(),z=zInit();pgCraftTabs(tabs);
  const op=D.find(d=>d.open);if(op)pgZhen=op.dataset.zhen;zhenOpenCats.clear();
  const cur=D.find(d=>d.dataset.zhen===pgZhen)||D[0],inn=cur.querySelector('.zhen-in');
  const names={arr:'洞府大陣',pan:'戰鬥陣盤',sect:inAcad()?'書院陣法':'宗門陣法',tu:`陣圖 ${(z.tu||[]).length}/${Object.keys(ZTU).length}`};
  const box=document.createElement('div');box.className='pg-list';
  for(const e of [...inn.children]){if(e.tagName==='UL')box.append(pgZhenList(e));else if(cur.dataset.zhen==='arr'||cur.dataset.zhen==='pan')help.push(e);else if(cur.dataset.zhen==='tu'){
    box.append(pgEl(`<section class="pg-card"><b>已學陣圖</b><p>${(z.tu||[]).map(k=>ZTU[k]).concat((z.szl||[]).map(s=>SZ[s][0])).join('、')||'還沒有'}</p></section>`),pgEl(`<section class="pg-card"><b>還沒學的</b><p>${Object.keys(ZTU).filter(k=>!(z.tu||[]).includes(k)).map(k=>ZTU[k]).join('、')||'都學會了'}</p></section>`),pgEl(`<p class="small">${e.innerHTML.split('<br>').pop()}</p>`))}else box.append(e)}
  cats.replaceWith(pgEl(`<div class="pg-chips four">${D.map(d=>pgBtn('pgzhen',d.dataset.zhen,names[d.dataset.zhen],d===cur?'on':'')).join('')}</div>`),box);
  pgShell(c,'zhen',{title:'陣法',right:pgLv(ZT[l],z.xp,ZLV[l+1]),help,back:'craft',backName:'百藝'});
}
const pgCtr=()=>`<span>${orgCur()} <b>${S.org.c}</b></span>`;
function pgBoard(c){
  const help=c.querySelector('h3').nextElementSibling,H=[...c.querySelectorAll('h4')],picks=[...c.querySelectorAll('.pick')],hall=picks.pop(),call=picks.pop(),nC=call?call.children.length:0,L=board();
  const tab=pgTask==='call'&&nC?'call':pgTask==='hall'||!nC?'hall':'call';H.forEach(e=>e.remove());
  const box=document.createElement('div');box.className='pg-list tight';
  if(tab==='call')for(const b of [...call.children]){b.className='pg-card pg-task call';box.append(b)}
  else [...hall.children].forEach((b,i)=>{const t=L[i],ev=EVENTS.find(e=>e.id===t.e),d=b.querySelector('.dif'),p=t.st?null:tkPreview(t);b.className='pg-card pg-task pg-r';
    b.innerHTML=`<div><b>${d.outerHTML}${esc(tTitle(ev).replace(/^任務牌：/,'').replace(/。$/,''))}</b><small>${t.st===1?'已完成':t.st===-1?'<span class="warn">失敗</span>':`靈石 ${p.s}<br>${t.rew.map(x=>itMark(rewLb(x))).join('、')}`}</small></div>${t.st?'':`<span class="pg-price tk-c"><small>${orgCur()}</small>${p.c}</span>`}`});
  if(tab==='hall')box.append(...hall.children);
  call?.remove();
  hall.replaceWith(pgEl(`<div class="tabs">${pgBtn('pgtask','call',`找上門 ${nC}`,tab==='call'?'on':'')}${pgBtn('pgtask','hall',`${inAcad()?'書院委託':'任務堂'} ${L.filter(t=>!t.st).length}`,tab==='hall'?'on':'')}</div>`),box);
  if(!nC)c.querySelector('[data-m=pgtask]').disabled=true;
  pgShell(c,'task',{title:inAcad()?'書院委託':'宗門任務',right:pgCtr(),help:[help,pgEl(`<p>右側金字是完成後實際入帳的${orgCur()}，看你選哪個做法。點任務可看詳情、把握與組隊。</p>`)],back:'sect',backName:'宗門'});
}
function pgTrade(c){
  const seg=c.querySelector('.ex-tabs'),aff=c.querySelector('.ex-aff'),ul=c.querySelector('.items'),p=c.querySelector('h3').nextElementSibling,L=shopList(),left=quota()?duesLeft():0;
  p.remove();seg.className='tabs';for(const b of seg.children){const n=b.querySelector('small').textContent;b.querySelector('small').remove();b.textContent+=' '+n}
  if(left)seg.after(pgEl(`<section class="pg-r pg-due"><span class="${duesShort()?'warn':''}">今年年貢${duesTxt()}<small class="pg-sub">${duesWhy()}</small></span><button type="button" class="pg-k" data-m="opay" ${S.org.c?'':'disabled'}>${S.org.c&&S.org.c<left?`先繳 ${S.org.c}`:'繳年貢'}</button></section>`));
  aff.className='pg-swr';aff.setAttribute('role','switch');aff.setAttribute('aria-checked',exAff);aff.removeAttribute('aria-pressed');aff.innerHTML=`<span>只看換得起的</span><i class="pg-sw${exAff?' on':''}"></i>`;
  if(ul)for(const li of ul.children){
    const b=li.querySelector('[data-m=obuy]'),sub=li.querySelector('.sub'),em=li.querySelector('em'),i=+(b?.dataset.i??li.querySelector('.ex-det')?.dataset.id),x=L[i];
    sub.className='pg-price';if(x){sub.textContent=x.c;if(!em&&S.org.c<x.c)sub.classList.add('warn')}li.firstElementChild.after(sub);
    if(b?.disabled)b.textContent=x&&shopRank(x)?'未達':x&&shopLeft(x)<1?'換完':'不足';
  }
  pgShell(c,'trade',{title:inAcad()?'院值殿':'貢獻堂',right:pgCtr(),back:'sect',backName:'宗門'});
}
// 閉關預估：以目前每月修為直接相乘，遇瓶頸為止
function pgEst(n){
  if(atNeck())return '打磨根基';
  if(S.inj>0)return S.inj>=n?'先養傷':'養傷後修煉';
  const left=Math.max(0,Math.ceil(R().need.slice(S.stage).reduce((a,b)=>a+b,0)-S.xw)),v=Math.round(rate(true)*n);
  return v>=left?`約 +${left}，到瓶頸`:`修為約 +${v}`;
}
function pgCave(c){
  const p=c.querySelector('h3').nextElementSibling,B=[...c.querySelectorAll('[data-m=ocave],[data-m=secx]')],stone=c.querySelector('[data-m=ostone]'),bao=c.querySelector('[data-m=obao]'),heal=c.querySelector('[data-m=healm]'),plus=c.querySelector('.steps'),fold=c.querySelector('details.fold'),h4=plus.previousElementSibling;
  const grid=pgEl('<div class="pg-cave"></div>');
  for(const b of B){const n=+b.dataset.id||0;b.innerHTML=n?`${b.textContent}<small>${pgEst(n)}</small>`:'自訂年數<small>自己填要閉關多久</small>';grid.append(b)}
  p.replaceWith(grid);c.querySelectorAll(':scope>.seg,:scope>.pick').forEach(e=>e.remove());
  const add=[];
  if(heal){const s=pgEl(`<section class="pg-card pg-r"><div><b class="warn">閉關療傷</b><small>${heal.querySelector('small').textContent}</small></div></section>`);heal.className='pg-k';heal.textContent='療傷';s.append(heal);add.push(s)}
  const lis=[...plus.children],st=lis.find(e=>e.textContent.startsWith('靈石輔修'));
  const s=pgEl(`<section class="pg-card pg-r"><div><b>靈石輔修</b><small>${st.textContent.replace(/^靈石輔修：[開關]，閉關時/,'')}</small></div></section>`);
  stone.removeAttribute('style');stone.className='pg-sw'+(S.useStone?' on':'');stone.textContent='';stone.setAttribute('role','switch');stone.setAttribute('aria-checked',!!S.useStone);stone.setAttribute('aria-label','靈石輔修');s.append(stone);add.push(s);
  if(bao){const e=pgEl(`<section class="pg-card pg-r"><div><b>閉關報備</b><small>${bao.disabled?'<span class="warn">'+rn(2)+'以上才能報備</span>':S.org.pre?`已預繳 ${S.org.pre} 年，不會被年貢叫醒`:'預繳年貢，閉關中不會被叫醒'}</small></div></section>`);bao.removeAttribute('style');bao.className='pg-k';bao.textContent=S.org.pre?'查看':'報備';e.append(bao);add.push(e)}
  const rows=lis.filter(e=>e!==st).map(e=>{const m=e.innerHTML.match(/^(.*)：(?:閉關時)?修煉 ([+−]\d+%)(.*)$/);return m&&!/warn|ylnote/.test(e.innerHTML)?`<div class="pg-r"><span>${m[1].replace(/^洞府（(.*)）$/,'$1').replace(/^宗門靈脈/,'靈脈')}${m[3]?`<small>${m[3].replace(/^，/,'')}</small>`:''}</span><span class="gtxt">${m[2]}</span></div>`:`<div class="pg-r"><span>${e.innerHTML}</span></div>`});
  add.push(pgEl(`<section class="pg-card pg-plus"><b class="gold">目前的加成</b>${rows.join('')}</section>`));
  const table=fold.querySelector('table');
  if(table){const nx=S.org.r+1<SRANK.length?`下一級：${SRANK[S.org.r+1]} +${SCAVE[S.org.r+1]+(SECTS[sid0()].cave||0)}%`:'已是最高';const d=pgEl(`<details class="fold pg-fold" data-fold="pg-cave" ${foldO('pg-cave',false)}><summary>洞府等級<small>${nx}</small></summary><div></div></details>`),note=table.nextElementSibling;table.previousElementSibling.remove();d.lastElementChild.append(table,note);add.push(d)}
  const help=[...fold.children].filter(e=>e.tagName!=='SUMMARY');help.unshift(pgEl('<p>按鈕下的修為是照目前設定估算，實際會受心境、頓悟與靈石存量影響。</p>'));
  h4.remove();plus.remove();fold.remove();grid.after(...add);
  pgShell(c,'cave',{title:S.org?inAcad()?'書院洞府':'宗門洞府':'洞府閉關',right:`<span>每月修為 <b>${Math.round(rate(true))}</b></span>`,help,back:S.org?'sect':'',backName:'宗門'});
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
  if(seg){const b=seg.querySelector('button');b.innerHTML=`<b>傳送陣</b><small>${TP_COST()} 靈石・一日來回</small><em class="${S.tpNext?'gold':''}">${S.tpNext?'使用':'不使用'}</em>`;pick.after(seg);if(tpShort())b.querySelector('em').outerHTML='<em class="warn">靈石不足</em>';const w=c.querySelector('.tp-warn');if(w)seg.after(w)}
  const row=c.querySelector('.row');if(row)row.querySelector('button').textContent='關閉';
}
Object.assign(OH,{
  h2back:k=>{closeModal();if(k)h2Show(k)},
  pghelp:k=>{const b=$('card').querySelector('.pg-help'),q=$('card').querySelector('.pg-q');if(!b)return;b.hidden=!b.hidden;pgHelp=b.hidden?'':k;q?.setAttribute('aria-expanded',String(!b.hidden));if(!b.hidden)$('card').scrollTop=0},
  // 收起時，選著的若是未學會的，改選第一個學會的（材料夠的優先），不讓它留在上面
  pgall:()=>{pgAll=!pgAll;const r=RECIPES[alSel];if(!pgAll&&rLock(r)&&!r.cure){const ok=RECIPES.map((x,i)=>i).filter(i=>!rLock(RECIPES[i])&&!RECIPES[i].cure);alSel=ok.find(i=>hasMat(RECIPES[i]))??ok[0]??0}alchModal()},
  // 收起時放掉玩家點開的那張：有學會的改選學會的，沒有就回到空狀態
  pgallt:()=>{pgAllT=!pgAllT;if(!pgAllT&&!S.tal.known.includes(FUS.sel)){FUS.pick=0;const k=TAL.filter(t=>S.tal.known.includes(t.id));if(k.length)FUS.sel=(k.find(t=>S.realm>=GREALM[t.g])||k[0]).id}talModal()},
  pgqi:k=>{pgQi=k;qiModal();$('card').scrollTop=0},
  pgzhen:k=>{pgZhen=k;zhenModal();$('card').scrollTop=0},
  pgtask:k=>{pgTask=k;boardModal();$('card').scrollTop=0},
  exaff:()=>{exAff=!exAff;try{window.localStorage.setItem('jx_exaff',exAff?'1':'0')}catch{}shopModal2()},
  pgshop:k=>{pgShop=k;pgQty='';shopModal();$('card').scrollTop=0},
  pgq:id=>{pgQty=id;if(id)shopQty[id]=1;shopModal()},
  pgwt:k=>{pgWt=k;wtModal()}
});
{const m0=modal;modal=function(...A){$('modal').classList.remove('pg','sht','fit');return m0.apply(this,A)}}
{const P=(fn,dec,t)=>function(...A){const r=fn.apply(this,A),h=$('card').querySelector('h3');if(h2On&&$('modal').open&&(!t||h&&t.includes(h.textContent)&&!h.classList.contains('pg-old')))dec($('card'));return r};
  talModal=P(talModal,pgTal,['洞府符房']);qiModal=P(qiModal,pgForge,['洞府器房']);zhenModal=P(zhenModal,pgZhenPage,['洞府陣房']);
  boardModal=P(boardModal,pgBoard,['任務清單','委託清單']);shopModal2=P(shopModal2,pgTrade,['貢獻堂','院值殿']);caveModal=P(caveModal,pgCave,['洞府閉關']);
  alchModal=P(alchModal,pgDan);shopModal=P(shopModal,pgShopPage);wtModal=P(wtModal,pgWtPage);
  areaModal=P(areaModal,c=>pgTrip(c,0));tourModal=P(tourModal,c=>pgTrip(c,1))}
{const c0=closeModal;closeModal=function(...A){FUS.pick=0;pgHelp='';pgQty='';pgWt='';pgTask='';pgQi='make';pgZhen='arr';if(h2On&&!FUS.active)FUS.tab='draw';return c0.apply(this,A)}}
// 從貢獻堂繳年貢、從洞府報備，做完留在原頁
{const on=k=>h2On&&navStack[navStack.length-1]?.k===k,pay=OH.opay;
 OH.opay=(...A)=>{if(!on('shopModal2'))return pay(...A);payDues();save();render();shopModal2()};
 for(const m of ['obaoy','obaox','obaob']){const f=OH[m];OH[m]=(...A)=>{const cave=on('caveModal');f(...A);if(cave&&S.org)caveModal()}}}
{const f0=OH.wtacc;OH.wtacc=function(...A){pgWt='';return f0.apply(this,A)}}
// 買完就收起數量；指引直接指定店鋪時，切到那一家
$('card').addEventListener('click',e=>{const m=e.target.closest('button')?.dataset.m;if(m==='buy'||m==='mbuy')pgQty=''},true);
$('card').addEventListener('toggle',e=>{const d=e.target;if($('modal').classList.contains('pg')&&d.dataset?.shop&&d.open&&d.dataset.shop!==pgShop&&d.isConnected){pgShop=d.dataset.shop;shopModal()}},true);
