/* ===== V17.6.45 第三批：靈田、靈寵、大陣、靈物錄、坐騎、行囊、法寶、功法、人際、人物、任務 =====
   與 pages.js 相同：內容與按鈕由原函式產生，這裡只重排版面；切回舊版首頁時不套用 */
let pgLw='mine',pgBagTab='',pgRelTab='talk';
const pgBtns=(L,n)=>{const d=document.createElement('div');d.className='pg-btns'+(n?' n'+n:'');d.append(...L);return d};
const pgFold=(k,t,s,open)=>pgEl(`<details class="fold pg-fold" data-fold="${k}" ${foldO(k,!!open)}><summary>${t}<small>${s}</small></summary><div></div></details>`);
const pgBar=(w,c='')=>`<div class="pg-bar"><i class="${c}" style="width:${clamp(w,0,100)}%"></i></div>`;
// 好感：由左往右；粉色異性、藍色同性、紅色惡感
const pgFav=(v,id)=>pgBar(Math.abs(v),v<0?'neg':isSameSex(id)?'same':'fav');
const pgStat=(...L)=>`<div class="pg-stat">${L.filter(Boolean).map(x=>`<span>${x}</span>`).join('')}</div>`;
// 依小標題把內容分段
function pgSecs(c){
  const out=[{t:'',h:null,els:[]}];
  for(const e of [...c.children]){if(e.matches('h3,.tabs,.row:not(.inline)'))continue;if(e.tagName==='H4')out.push({t:e.textContent.trim(),h:e,els:[]});else out[out.length-1].els.push(e)}
  return out;
}
// 清單一列改成卡片：單一短按鈕放右側，多顆排在下方
function pgLi(li,o={}){
  const b=li.querySelector('b'),sub=li.querySelector('.sub'),sm=li.querySelector('small'),btns=[...li.querySelectorAll('button:not(.ex-det)')],em=li.querySelector(':scope>em');
  const L=sm?sm.innerHTML.split(/<br>/).filter(x=>x.trim()&&x.trim()!=='—'):[];
  const card=pgEl(`<section class="pg-card${o.gold?' gold-b':''}"><div class="pg-r"><div><b class="pg-big">${o.name||b.innerHTML}</b>${(o.sub??sub?.textContent)?` <span class="pg-sub">${o.sub??sub.textContent}</span>`:''}${L.map((x,i)=>`<small class="${i===0&&o.first!==0?'gtxt':''}">${x}</small>`).join('')}</div></div>${o.mid||''}</section>`);
  const one=btns.length===1&&btns[0].textContent.length<5;
  if(one){btns[0].className='pg-k'+(o.go&&!btns[0].disabled?' go':'');card.firstElementChild.append(btns[0])}
  else if(btns.length){btns.forEach(x=>{x.removeAttribute('style');x.className=''});card.append(pgBtns(btns,btns.length===2||btns.length===4?2:3))}
  if(em){em.className='pg-em '+em.className;card.firstElementChild.append(em)}
  return card;
}
// 選單鈕改成「說明＋右側按鈕」的卡片
const PG_ACT={pcare:'安排',padopt:'收養',padback:'決定',pfeedall:'全餵'};
function pgPick(pick){return [...pick.querySelectorAll('button')].map(b=>{
  const s=pgEl(`<section class="pg-card pg-r"><div><b>${b.querySelector('b').innerHTML}</b>${b.querySelector('small')?`<small>${b.querySelector('small').innerHTML}</small>`:''}</div></section>`);
  b.textContent=/^孵化/.test(s.querySelector('b').textContent)?'孵化':PG_ACT[b.dataset.m]||'餵養';b.className='pg-k';s.append(b);return s})}

/* 洞府：靈田、靈寵、大陣、靈物錄、坐騎 */
function pgEstate(c){
  const tabs=c.querySelector('.tabs'),yl=c.querySelector('.ylblk'),names={field:'靈田',pet:'靈寵',zhen:'大陣',lw:'靈物錄',mount:'坐騎'};
  tabs.removeAttribute('style');
  for(const k of Object.keys(names)){const b=tabs.querySelector(`[data-id=${k}]`);if(b){if(b.firstChild.nodeType===3)b.firstChild.textContent=names[k];tabs.append(b)}}
  yl?.remove();
  const box=document.createElement('div');box.className='pg-list';
  const top=[...c.querySelectorAll(':scope>p.gold,:scope>p.ylnote')];top.forEach(e=>e.remove());
  const T={field:pgField,pet:pgPets,zhen:pgArr,lw:pgLwPage,mount:pgMount}[dfTab](c,box,yl);
  box.prepend(...top);
  for(const e of [...c.children])if(!e.matches('h3,.tabs,.row:not(.inline)')&&e!==box&&!T.keep?.includes(e))e.remove();
  tabs.after(...(T.keep||[]),box);
  pgShell(c,'df-'+dfTab,{title:T.title,right:`<span>${T.right}</span>`,help:T.help,back:'cave',backName:'洞府',main:T.main});
}
function pgField(c,box,yl){
  const help=c.querySelector('p.small'),F=S.field,lis=[...c.querySelector('.items').children],ex=c.querySelector('[data-m=fexp]');
  lis.forEach((li,i)=>{
    const pl=F.p[i],n=`第${cnNum(i+1)}塊`,bs=[...li.querySelectorAll('button')];
    if(!pl){const s=pgEl(`<section class="pg-card"><b>${n}</b> <span class="pg-sub">${bs.length?'空著，選一種種子':'空著'}</span>${bs.length?'':'<small class="warn">身上沒有種子，坊市藥材行有賣</small>'}</section>`);
      if(bs.length){bs.forEach(b=>{const k=b.dataset.id.split(':')[1];b.textContent+=` ×${S.bag[k]}`});s.append(pgBtns(bs,bs.length<3?2:3))}box.append(s);return}
    const l=plotLeft(pl),all=Math.max(1,Math.ceil(SEEDS[pl.s].m/growMul())),har=li.querySelector('[data-m=fharv]'),dr=li.querySelector('[data-m=fdreg]');
    const s=pgEl(`<section class="pg-card${l?'':' gold-b'}"><div class="pg-r">${l?'':'<img class="pg-ic" src="./img/icons/field.webp" alt="">'}<div><b>${n}　${ITEMS[SEEDS[pl.s].o].n}</b><small class="${l?'':'gtxt'}">${l?`還要 ${l} 個月`:'可以收成了'}</small></div></div>${l?pgBar((all-l)/all*100):''}</section>`);
    if(dr){dr.className='pg-k';dr.textContent='催熟';s.firstElementChild.append(dr)}
    har.className='pg-k'+(l?'':' go');har.textContent=l?'未熟':'收成';s.firstElementChild.append(har);box.append(s)});
  if(ex){const p=PLOTC[F.n],s=pgEl(`<section class="pg-card pg-r"><div><b>開墾第${cnNum(F.n+1)}塊</b><small class="${ex.disabled?'warn':''}">需 ${p} 靈石・持有 ${fmtStones(S.stones)}</small></div></section>`);ex.className='pg-k';ex.textContent='開墾';s.append(ex);box.append(s)}
  if(yl){const b=yl.querySelector('button'),P=yl.querySelector('.ylpend'),s=pgEl(`<section class="pg-card pg-r"><div><b>靈泉引靈</b><small>每年一次、耗時一個月，替修煉、靈田或靈寵加成</small>${P?[...P.children].map(x=>`<small class="gtxt">待使用・${x.textContent}</small>`).join(''):''}</div></section>`);b.className='pg-k';b.textContent=b.disabled?'今年已引':'引靈';s.append(b);box.append(s)}
  return {title:'靈田',right:`生長 ×${growMul().toFixed(2)}`,help:[help]};
}
function pgPets(c,box){
  const help=c.querySelector('p.small:not(.ylnote)'),P=S.pets||[],ul=c.querySelector('.items'),notes=[...help.querySelectorAll(':scope>.gold,:scope>.warn')];
  notes.forEach(e=>{if(e.previousSibling?.nodeName==='BR')e.previousSibling.remove();e.remove()});
  const picks=[...c.querySelectorAll(':scope>.pick')].flatMap(pgPick),is=(e,m)=>e.querySelector(`[data-m=${m}]`)||m==='pfeedall'&&e.querySelector('button').disabled;
  box.append(...picks.filter(e=>is(e,'padback')||is(e,'padopt')),...notes.map(e=>{const p=document.createElement('p');p.className='small';p.append(e);return p}));
  if(ul)[...ul.children].forEach((li,i)=>{
    const p=P[i],L=li.querySelector('small').innerHTML.split('<br>'),care=careTxt(p),info=L.filter((x,j)=>j&&!/託人照料中/.test(x)&&x.trim()),bs=[...li.querySelectorAll('button')],more=bs.find(b=>b.dataset.m==='pmore');
    const s=pgEl(`<section class="pg-card"><b class="pg-big">${li.querySelector('b').innerHTML}</b> <span class="pg-sub">${li.querySelector('.sub').textContent}</span>${info.map((x,j)=>`<small class="${j?'':'gtxt'}">${x.replace(/^效果：/,L[0].split('・')[0]+'・')}</small>`).join('')}${care?`<small>${care.replace('<br>','')}</small>`:''}${pgBar(p.exp/(p.lv*20)*100)}${pgStat(`經驗 ${p.exp}／${p.lv*20}`,`<span class="${p.loy<30?'warn':''}">忠誠 ${p.loy}</span>`,`壽 ${Math.floor(p.age/12)}／${PLIFE[p.st]} 年`)}</section>`);
    bs.forEach(b=>{b.className=/^(pfeed|pdreg)$/.test(b.dataset.m)&&!petOpen.has(p.u)?'go':''});
    if(more){more.textContent=petOpen.has(p.u)?'收起':'更多';bs.push(bs.splice(bs.indexOf(more),1)[0])}
    s.append(pgBtns(bs,3));box.append(s)});
  box.append(...picks.filter(e=>!is(e,'padback')&&!is(e,'padopt')));
  if(P.length<3)box.append(pgEl(`<section class="pg-card"><b>空位 ${3-P.length}</b><small>歷練時可能遇到受傷的幼獸；坊市與御獸宗偶爾有靈獸蛋</small></section>`));
  return {title:'靈寵',right:`${P.length}／3 隻`,help:[help]};
}
function pgArr(c,box){
  const help=c.querySelector('p.small'),z=zInit(),lis=[...c.querySelectorAll('.items>li')],on=lis.filter(li=>li.querySelector('.sub')),go=c.querySelector('[data-m=tab-zhen]');
  for(const li of on)box.append(pgLi(li,{gold:1}));
  const d=document.createElement('div');for(const li of lis)if(!on.includes(li))d.append(pgEl(`<div class="pg-row dim"><div><b>${li.querySelector('b').innerHTML}</b></div><small>尚未佈下</small></div>`));
  if(d.children.length)box.append(d);
  let main;if(go&&!h2Lock('zhen')){go.className='go';go.textContent='佈陣・升層';main=go}
  return {title:'洞府大陣',right:`生效中 ${on.length} 座`,help:[help],main};
}
function pgLwPage(c,box){
  const help=c.querySelector('p.small:not(.ylnote)'),law=c.querySelector('[data-fold=law]'),L=S.lw||[],rank=[...c.querySelectorAll('details.fold')].filter(e=>e!==law),ul=c.querySelector(':scope>.items'),fuse=c.querySelector('[data-m=lwfuse]');
  const seen=LW.filter(e=>L.some(x=>x.id===e.id)||(S.lwSeen||[]).includes(e.id)).length;
  const chips=pgEl(`<div class="pg-chips">${[['mine','我的靈物'],['law','參悟法則'],['rank',`靈物榜 ${seen}/${LW.length}`]].map(([k,t])=>pgBtn('pglw',k,t,pgLw===k?'on':'')).join('')}</div>`);
  if(pgLw==='law'&&law){law.className='pg-bare';law.open=true;box.append(law)}
  else if(pgLw==='rank')box.append(...rank);
  else{
    if(ul)[...ul.children].forEach((li,i)=>{const x=L[i],done=x.p>=x.need,b=li.querySelector('button');li.querySelector('small').innerHTML=li.querySelector('small').innerHTML.replace(/・煉化 \d+\/\d+（閉關推進）/,'');const s=pgLi(li,{gold:done,mid:done?'':pgBar(x.p/x.need*100)+pgStat(`煉化 ${x.p}／${x.need}`,'每閉關一個月進一格')});if(b&&/^選來/.test(b.textContent))b.textContent='選來融合';if(b&&fuseSel.includes(i))b.classList.add('on');box.append(s)});
    if(L.length<3)box.append(pgEl(`<section class="pg-card"><b>空位 ${3-L.length}</b><small>歷練時，越危險的地方越可能遇到高排名的靈物</small></section>`));
    const s=pgEl(`<section class="pg-card pg-r"><div><b>融合</b><small class="${fuse?'':'warn'}">${fuse?'兩成會失敗':'需選兩縷同類、都煉化完的靈物'}</small></div></section>`);
    if(fuse){fuse.className='pg-k go';fuse.textContent='融合';s.append(fuse)}box.append(s);
  }
  return {title:'靈物錄',right:`擁有 ${L.length}／3`,help:[help],keep:[chips]};
}
function pgMount(c,box){
  const cur=curMount(),info=c.querySelector('p.small'),H=[...c.querySelectorAll('h4')],get=H.find(h=>h.textContent==='取得坐騎').nextElementSibling,uls=[...c.querySelectorAll('.items')],own=S.mounts.length?uls.shift():null,pets=uls.shift(),off=c.querySelector('[data-m=mride][data-id=""]');
  const cards=[];
  if(own)[...own.children].forEach((li,i)=>{const m=S.mounts[i],d=MOUNT[m.k],on=S.mount===m.u,brk=!d.live&&m.dur<50,sm=li.querySelector('small').innerHTML.split('<br>'),care=d.live?careTxt(m).replace('<br>',''):'',bs=[...li.querySelectorAll('button')];
    const s=pgEl(`<section class="pg-card${on?' gold-b':''}"><b class="pg-big">${tn(MGR[m.k],d.n)}</b>${on?' <span class="pg-sub gold">騎乘中</span>':''}<small class="gtxt">${d.fx}</small><small>${sm[1]||''}</small>${care?`<small>${care}</small>`:''}${pgBar(d.live?m.loy:m.dur)}${pgStat(d.live?`<span class="${m.loy<40?'warn':''}">忠誠 ${m.loy}${m.loy<40?'，效果減半':''}</span>`:`<span class="${brk?'warn':''}">耐久 ${m.dur}</span>`,d.live?(S.m-m.fed>6?'<span class="warn">餓了</span>':'半年內要餵一次'):brk?'<span class="warn">必須維修</span>':'低於 50 要先維修')}</section>`);
    bs.forEach(b=>b.className='');if(on&&off){off.className='';bs.push(off)}
    if(bs.length)s.append(pgBtns(bs,bs.some(b=>b.dataset.m==='mrep')?1:bs.length===1?1:3));cards.push([on,s])});
  box.append(...cards.sort((a,b)=>b[0]-a[0]).map(x=>x[1]));
  if(!cards.length&&!pets)box.append(pgEl('<p class="empty">還沒有坐騎。</p>'));
  if(pets){box.append(pgEl('<h4>靈寵騎乘</h4>'));for(const li of [...pets.children]){const on=li.querySelector('.sub'),s=pgLi(li,{gold:!!on});if(on&&off&&!off.closest('.pg-card')){off.className='pg-k';off.textContent='下來';s.firstElementChild.append(off)}box.append(s)}}
  if(off&&!off.closest('.pg-card'))box.append(pgBtns([off],1));
  const [ways,keep]=get.innerHTML.split('<br>'),f=pgFold('pg-mount','取得坐騎','六種方法',!cards.length&&!pets);
  f.lastElementChild.innerHTML=ways.replace(/。$/,'').split('・').map(x=>`<p>${x}</p>`).join('');box.append(f);
  return {title:'坐騎',right:cur?`路程 <b>−${Math.round(mRed()*100)}%</b>`:'步行',help:[pgEl(`<p>${info.innerHTML}</p>`),pgEl(`<p>${keep||''}</p>`)]};
}

/* 行囊只放物品；名聲、因果、稱號、血脈移到個人頁的「身世」 */
const bagRaw=bagModal;
function pgBag(c){
  const cats=[...c.querySelectorAll('.bag-cats>details')],names={pills:'丹藥',tal:'符陣',book:'典籍',ore:'礦材',mat:'藥材'},op=cats.find(d=>d.open),cnt=cats.map(d=>d.querySelectorAll('li').length);
  if(op)pgBagTab=op.dataset.bag;bagOpenCats.clear();
  // 預設「全部」：照分類一段一段列；只有一類時不必分頁
  const one=cats.find(d=>d.dataset.bag===pgBagTab),all=!one&&cats.length>1,cur=one||cats[0],box=document.createElement('div');if(all)pgBagTab='all';else if(cur)pgBagTab=cur.dataset.bag;
  for(const d of all?cats:cur?[cur]:[]){const ul=d.querySelector('.items');if(all)box.append(pgEl(`<h4>${names[d.dataset.bag]}</h4>`));for(const li of ul.children){
      const b=li.querySelector('[data-m=use]'),em=li.querySelector('em'),sub=li.querySelector('.sub'),sm=li.querySelector('small'),n=li.querySelector('b'),id=li.dataset.id;
      sub.className='pg-sub';sub.textContent=' '+sub.textContent.replace('持有 ','');n.append(sub);
      if(em&&em.textContent.length>6){em.remove();sm.insertAdjacentHTML('beforeend',`<br><span class="${/無|弱|需|不/.test(em.textContent)?'warn':''}">${em.textContent}</span>`)}}
    box.append(ul)}
  if(!cats.length)box.append(pgEl('<p class="empty">空空如也。去百草谷走走吧。</p>'));
  for(const e of [...c.children])if(!e.matches('h3,.row:not(.inline)'))e.remove();
  if(cats.length)c.querySelector('h3').after(pgEl(`<div class="tabs">${cats.length>1?pgBtn('pgbag','all','全部',all?'on':''):''}${cats.map((d,i)=>pgBtn('pgbag',d.dataset.bag,`${names[d.dataset.bag]} ${cnt[i]}`,!all&&d===cur?'on':'')).join('')}</div>`),box);
  else c.querySelector('h3').after(box);
  pgShell(c,'bag',{title:'行囊',right:`<span>靈石 <b>${fmtStones(S.stones)}</b></span>`,back:''});
}
function pgLife(){
  const again=$('modal').open&&$('card').querySelector('h3')?.textContent==='身世',y=again?$('card').scrollTop:0;
  bagRaw();const c=$('card'),h=c.querySelector('h3');h.textContent='身世';
  const T=c.querySelector('details[data-fold=titles]'),bl=[...c.querySelectorAll('h4')].find(e=>e.textContent==='出身與血脈'),bls=[];
  for(let e=bl?.nextElementSibling;e&&!e.matches('.row:not(.inline)');e=e.nextElementSibling)bls.push(e);
  const box=document.createElement('div');box.className='pg-list';
  box.append(pgEl(`<section class="pg-card"><div class="pg-r"><b>名聲</b><span class="gold">${S.fame||0}・${fameT()}</span></div><small>${FAMED[fameT()]}</small></section>`),pgEl(`<section class="pg-card"><div class="pg-r"><b>因果</b><span class="gold">${karmaText()}</span></div><small>${karmaDesc()}</small></section>`));
  const s=pgEl('<section class="pg-card pg-blood"><b>出身與血脈</b></section>');s.append(...bls);box.append(s);
  T.classList.add('pg-fold');T.open=FOLD.titles??!!T.querySelector('.seg');box.append(T);
  for(const e of [...c.children])if(!e.matches('h3,.row:not(.inline)'))e.remove();
  h.after(box);pgShell(c,'life',{title:'身世',back:''});c.scrollTop=y;
}
H2_GO.life=pgLife;
H2_GO.array=()=>{dfTab='zhen';dfModal()};
{const me=H2_GO.me;H2_GO.me=function(){me();const b=$('card').querySelector('[data-id=realm]');b?.insertAdjacentHTML('beforebegin','<button data-m="h2go" data-id="life"><b>身世</b><small>名聲、因果、稱號、血脈</small></button>')}}
{const on=()=>h2On&&$('card').querySelector('h3')?.textContent==='身世',t0=OH.title,b0=OH.bup;
 OH.title=(...A)=>{if(!on())return t0(...A);S.title=S.title===A[0]?'':A[0];save();render();H2_GO.life()};
 OH.bup=(...A)=>{if(!on())return b0(...A);bloodUp();save();render();H2_GO.life()}}

/* 法寶：裝備中的可直接強化、修復 */
function pgArt(c){
  const sec=pgSecs(c),help=sec[0].els,eqs=['wpn','arm','acc'].map(s=>[s,eqA(s)]),find=k=>sec.find(x=>x.t.startsWith(k)),tot=find('裝備中').els[0],[t1,t2]=tot.innerHTML.split('<br>'),lis=[...find('裝備中').els[1].children],natal=find('本命法寶'),forge=!h2Lock('qi');
  const box=document.createElement('div');box.className='pg-list';
  box.append(pgEl(`<div class="pg-slots">${eqs.map(([s,a])=>`<div class="${a?'on':''}"><small>${SLOTN[s]}</small>${a?tnm(a.gr,esc(a.n))+artPlus(a):'空'}</div>`).join('')}</div>`),pgEl(`<p class="small">${t1.replace(/^裝備合計：/,'')}</p>`));
  if(forge&&jadeRow()&&S.arts.some(enhLeft))box.append(pgEl(jadeRow()));
  eqs.forEach(([s,a],i)=>{if(!a)return;const li=lis[i],un=li.querySelector('button'),bs=[un];
    un.textContent='卸下';
    const o=ORE(a.gr),left=enhLeft(a),L=[];
    if(forge&&(!a.anc||left)){
      bs.push(pgEl(`<button type="button" data-m="enh" data-id="${a.u}" ${enhOk(a)?'':'disabled'}>${left?'強化':'已定型'}</button>`));if(left)L.push(enhCost(a));
      if(!a.anc&&!a.natal&&a.dur<100){bs.push(pgEl(`<button type="button" data-m="rep" data-id="${a.u}" ${has(o)?'':'disabled'}>修復</button>`));L.push(`修復需${matItemHtml(o,1)}`);if((S.qi.scrap||0)>=2)bs.push(pgEl(`<button type="button" data-m="repScrap" data-id="${a.u}">碎屑修復</button>`))}}
    if(!forge&&left)bs.push(pgBtnEl('pgenh','','強化'));
    if(natal?.els.some(e=>e.querySelector?.(`[data-m=natal][data-id="${a.u}"]`)))bs.push(pgBtnEl('pgnatal',a.u,'祭煉'));
    const eff=effText(a),dur=eff.match(/・耐久(\d+)\/100/);
    const card=pgEl(`<section class="pg-card"><b class="pg-big">${artCard(a)}</b><small class="gtxt">${artSub(a)}${eff.replace(/・耐久\d+\/100/,'')}・${enhTxt(a)}</small>${dur?pgBar(+dur[1])+pgStat(`<span class="${+dur[1]<30?'warn':''}">耐久 ${dur[1]}／100</span>`,L.join('・')):L.length?`<small>${L.join('・')}</small>`:''}${left?`<small>${forge?ENH_NOTE:ENH_WAIT}</small>${forge?jadeLine(a):''}`:''}</section>`);
    bs.forEach(b=>b.className=b.dataset.m==='pgenh'?'off':'');card.append(pgBtns(bs,bs.length>4?3:Math.max(2,bs.length)));box.append(card)});
  if(natal)help.push(pgEl(`<p>${natal.els[0].innerHTML}</p>`));
  help.push(pgEl(`<p>${t2||''}</p>`));
  const inv=find('儲物'),iu=inv.els[0];box.append(pgEl(`<h4>儲物${iu.matches('ul')?` ${iu.children.length}`:''}</h4>`));
  if(iu.matches('ul')){box.append(pgEl(`<p class="small">${forge?'裝備後可在這裡強化，或到百藝的煉器頁強化。':ENH_WAIT+'。'}</p>`));for(const li of [...iu.children])box.append(pgLi(li))}else box.append(iu);
  box.append(pgEl(MELT_NOTE),pgEl('<button type="button" class="pg-card pg-go" data-m="matsrc"><b>強化材料哪裡來</b><small>各階用什麼、去哪裡拿</small></button>'));
  for(const x of sec.slice(1))if(!/^(裝備中|本命法寶|儲物)/.test(x.t)){const f=pgFold('pg-set-'+x.t.replace(/\d.*$/,''),x.t.replace(/・?套裝.*$/,''),x.t.match(/\d\/3/)?.[0]||'');f.lastElementChild.append(...x.els);box.append(f)}
  for(const e of [...c.children])if(!e.matches('h3,.row:not(.inline)'))e.remove();
  c.querySelector('h3').after(box);
  pgShell(c,'art',{title:'法寶',right:`<span>${t1.match(/勝算\+\d+%/)[0].replace('+',' <b>+')}</b></span>`,help,back:''});
}
const pgBtnEl=(m,id,t)=>pgEl(pgBtn(m,id,t));
$('card').addEventListener('click',e=>{
  const b=e.target.closest('button'),m=b?.dataset.m,f={enh:[enhArt,'強化法寶'],rep:[repairArt,'修復法寶'],repScrap:[repairArtScrap,'碎屑修復法寶']}[m];
  if(!f||b.disabled||!h2On||$('card').querySelector('h3')?.textContent!=='法寶')return;
  e.stopImmediatePropagation();const u=b.dataset.id,run=()=>{f[0](u);save();render();const t=qMsg;qMsg='';artModal();if(t)showCraftPop(f[1],t)};
  m==='enh'?enhAsk(u,run):run();
},true);

function pgGf(c){
  const sec=pgSecs(c),P=sec[0].els,g=GF[S.gf],ch=gfCh(),can=c.querySelector('[data-m=canwu]'),stats=[...c.querySelector('.items').children],sk=SKILL[S.gf]||SKILL.tuna,over=P.find(e=>e.classList.contains('warn')),tail=P.slice(P.indexOf(c.querySelector('.items'))+1).filter(e=>e.matches('p'));
  const find=k=>sec.find(x=>x.t===k),box=document.createElement('div');box.className='pg-list';
  box.append(pgEl(`<section class="pg-card gold-b"><div class="pg-r"><img class="pg-ic" src="./img/icons/gf.webp" alt=""><div><b class="pg-big">${tn(g.gr,g.n)}</b> <span class="pg-sub">主修${g.el?`・${g.el}屬性`:''}</span><small class="${over?'warn':'gtxt'}">${over?over.textContent:S.gf==='tuna'?`可修至${rn(gfMaxR(S.gf))}期`:ch>=3?'全篇大成':`已參悟：${CHN[ch]}`}</small></div></div>${S.gf==='tuna'?'':pgBar([0,50,75,100][ch]||0)+pgStat('上篇 五成','中篇 七成半','下篇 十成')}</section>`));
  box.append(pgEl(`<div class="pg-g2">${stats.map((li,i)=>{const [,n,d]=GFK[i],v=li.querySelector('b').textContent.replace(n,'').trim();return `<section class="pg-card"><small>${n}・${d}</small><b>${v}</b></section>`}).join('')}</div>`));
  box.append(pgEl(`<section class="pg-card"><b>鬥技　${sk[0]}</b><small>威力 ${sk[1]} 倍${SKD[S.gf]?'・'+SKD[S.gf]:''}</small></section>`),...tail);
  const f=pgFold('pg-gf','功法詳情','上限、進化');f.lastElementChild.innerHTML=gfInfo(S.gf).split('<br>').map(x=>`<p>${x}</p>`).join('');box.append(f);
  for(const [k,t] of [['功法進化','功法進化'],['已學功法','其他功法']]){const x=find(k);if(!x)continue;const L=[...x.els[0].children];box.append(pgEl(`<h4>${t} ${L.length}</h4>`),...L.map(li=>pgLi(li,{first:0})))}
  let main;if(can){main=can;can.className='go';can.innerHTML=`參悟${CHN[ch+1]}<small>半年・把握 ${canwuRate()}%</small>`}
  for(const e of [...c.children])if(!e.matches('h3,.row:not(.inline)'))e.remove();
  c.querySelector('h3').after(box);
  pgShell(c,'gf',{title:'功法',right:`<span>已學 ${S.gfs.length} 部</span>`,help:[pgEl('<p>篇章越深，四項數值越完整：上篇五成、中篇七成半、下篇十成。境界超過功法上限後，效果減半。</p>')],back:'',main});
}

/* 人際：三類人物用分頁切換 */
function pgPeople(kind){return function(c){
  const nRel=Object.values(NPC).filter(p=>p.met()).length,nWn=Object.values(S.wn||{}).filter(s=>s.k>0).length,nTn=Object.keys(TNP).filter(k=>S.tn?.[k]?.s>0).length,help=[],box=document.createElement('div');box.className='pg-list';
  if(kind==='rel'){
    const visits=[...c.querySelectorAll(':scope>[data-m=visitRead]')],p=c.querySelector('p.small'),pick=c.querySelector('.pick'),emp=c.querySelector(':scope>.empty');
    visits.forEach(b=>{const s=pgEl(`<section class="pg-card gold-b pg-r"><div><b>${b.textContent}</b></div></section>`);b.textContent='查看';b.classList.add('pg-k','go');s.append(b);box.append(s)});help.push(pgEl('<p>點人物可看往來、喜好與往事。好感 −100 到 100：粉色是異性、藍色是同性，紅色是惡感。</p>'));
    if(pick)for(const b of [...pick.children]){const v=favGet(b.dataset.id),id=b.dataset.id,n=NPC[id];b.className='pg-card pg-man';b.innerHTML=`<div class="pg-r"><div><b class="pg-big">${b.querySelector('b').innerHTML}</b> <span class="pg-sub">${n.role()}</span></div><span class="${v<0?'warn':v>0?'gold':'pg-sub'}">${favTier(v)} ${v}</span></div>${pgFav(v,id)}<small>見於：${n.where}</small>`;box.append(b)}
    if(emp)box.append(emp);
    const T=[...c.querySelectorAll('p.small')];help.push(...T.filter(e=>e!==p));
  }else for(const e of [...c.children])if(!e.matches('h3,.row:not(.inline)'))box.append(e);
  for(const e of [...c.children])if(!e.matches('h3,.row:not(.inline)'))e.remove();
  c.querySelector('h3').after(pgEl(`<div class="tabs">${[['rlist','故友',nRel,'rel'],['wnlist','江湖過客',nWn,'wn'],['tnlist','人間故人',nTn,'tn']].map(([m,t,n,k])=>pgBtn(m,'',`${t} ${n}`,k===kind?'on':'')).join('')}</div>`),box);
  pgShell(c,'people-'+kind,{title:'人際',right:'',help,back:'world',backName:'江湖'});
}}

function pgPerson(c,id){
  const p=NPC[id],v=favGet(id),r=p.romance()?romOf(id):null,sec=pgSecs(c),find=k=>sec.find(x=>x.t.startsWith(k)),loose=[...c.querySelectorAll(':scope>[data-m=echo]')],romm=c.querySelector('[data-m=romm]'),romp=c.querySelector('[data-m=romp]'),dead=p.dead(),arcP=[...c.querySelectorAll('p.small')].find(e=>e.textContent.startsWith('專屬劇情'));
  const nPast=p.log().length,tab=pgRelTab,box=document.createElement('div');box.className='pg-list';
  const rom=find('情緣 ')||sec.find(x=>x.t==='情緣'),love=find('情緣攻略'),help=[];
  const P=T=>[...(T?.els||[])];
  if(tab==='like'){
    for(const line of find('喜好').els[0].innerHTML.split('<br>')){const [a,b]=line.split('：');box.append(pgEl(`<section class="pg-card"><b>${a}</b><small>${b}</small></section>`))}
    if(love){const [now,tip]=P(love);box.append(pgEl(`<section class="pg-card"><b>${now.textContent}</b><small>${tip.innerHTML}</small></section>`))}
    if(rom){const t=P(rom).find(e=>/看起來是|更懂/.test(e.textContent));if(t)box.append(pgEl(`<section class="pg-card"><small>${t.innerHTML}</small></section>`))}
  }else if(tab==='past'){
    const news=find('近況');if(news)box.append(pgEl('<h4>近況</h4>'),...news.els);
    box.append(pgEl('<h4>往事</h4>'),...(nPast?P(find('往事')).filter(e=>e.tagName==='OL'):[pgEl('<p class="empty">還沒有共同的往事。</p>')]),...loose);loose.forEach(b=>b.className='pg-card pg-go');
  }else{
    const aid=find('送藥修復')||find('送丹相救');
    if(aid){const s=pgEl(`<section class="pg-card gold-b"><b class="warn">${aid.t}</b></section>`);s.append(...aid.els);box.append(s)}
    const kindSec=find('目前關係'),kind=kindSec?.els[0]?.textContent||'';
    box.append(pgEl(`<section class="pg-card"><div class="pg-r"><b class="pg-big">${dead?'已故':favTier(v)}${S.dao?.id===id?' <span class="heart">♡ 道侶</span>':''}</b><span class="gold">好感 ${v}</span></div>${pgFav(v,id)}${pgStat(kind?`關係：${kind}`:'',rom?`情緣：${STG[r.stg]}`:'',r&&rom?`信任 ${r.tr}`:'')}${arcP?`<small>${arcP.innerHTML}</small>`:''}</section>`));
    if(!dead){const gift=find('贈禮'),e=gift?.els[0];if(e){const s=pgEl(`<section class="pg-card"><b>贈禮</b>${e.matches('p')?`<small class="warn">${e.innerHTML}</small>`:''}</section>`);if(e.matches('ul'))s.append(e);box.append(s)}}
    for(const b of kindSec?[...kindSec.els].flatMap(e=>[...e.querySelectorAll('[data-m=relkind]')]):[]){const n=b.dataset.id.split(':')[1],need=+b.textContent.match(/\d+/)[0],is=relationship(id)===n,s=pgEl(`<section class="pg-card pg-r"><div><b>結為${n}</b><small class="${!is&&v<need?'warn':''}">${is?'目前的關係':v<need?`好感還差 ${need-v}（需 ${need}）`:`需好感 ${need}`}</small></div></section>`);b.className='pg-k';b.textContent=is?'已是':b.disabled?'未達':'結為';s.append(b);box.append(s)}
    if(romp){const s=pgEl(`<section class="pg-card pg-r"><div><b>求結為道侶</b><small class="${romp.disabled?'warn':''}">需好感 85、信任 70、關係到交心</small></div></section>`);romp.className='pg-k'+(romp.disabled?'':' go');romp.textContent=romp.disabled?'未達':'求結';s.append(romp);box.append(s)}
    if(rom){const t=P(rom).find(e=>e.textContent.startsWith('每次相處'));if(t)help.push(t)}
  }
  let main;if(romm){main=romm;romm.className='go';romm.textContent='相處十日'}
  const role=c.querySelector('h3').nextElementSibling;help.unshift(role);
  for(const e of [...c.children])if(!e.matches('h3,.row:not(.inline)'))e.remove();
  c.querySelector('h3').after(pgEl(`<div class="tabs">${[['talk','往來'],['like','喜好'],['past',`往事 ${nPast}`]].map(([k,t])=>pgBtn('pgrel',k+':'+id,t,k===tab?'on':'')).join('')}</div>`),box);
  pgShell(c,'person',{title:p.n,right:`<span>${p.role()}</span>`,help,back:'',main});
}

function pgQuest(c){
  const seg=c.querySelector('.seg'),box=document.createElement('div');box.className='pg-list pg-quest';let help=[],right='';
  const cl=xtClaimable(),L=questList();
  if(seg){seg.className='tabs';seg.removeAttribute('style');const [a,b,d]=seg.children;a.textContent=`里程碑${cl.length?' '+cl.length:''}`;d.textContent=`支線${L.length?' '+L.length:''}`}
  if(mqTab==='guide'){
    const adv=c.querySelector('.pick'),p=c.querySelector('p.small'),all=c.querySelector('[data-m=xtall]'),dm=xtClaimed();help=[p];
    right=`完成 ${XIANTU_STEPS.filter(s=>dm[s.id]).length}／${XIANTU_STEPS.length}`;
    if(all){const s=pgEl(`<section class="pg-card gold-b"><div class="pg-r"><b>${cl.length} 項可領獎</b></div></section>`);all.className='pg-k go';all.textContent='全部領取';s.firstElementChild.append(all);const inn=cl.length>2?pgFold('pg-claim','逐項領取',cl.map(x=>x.n).slice(0,2).join('、')+'…'):null;if(inn)s.append(inn);
      for(const it of c.querySelectorAll('.mq-item.claim')){const b=it.querySelector('.mq-btn'),r=pgEl(`<div class="pg-row"><div><b>${it.querySelector('.mq-hd b').textContent.replace(/^【.*?】/,'')}</b><small>${it.querySelector('.mq-rw').textContent.replace(/^獎勵：/,'')}</small></div></div>`);b.className='pg-k';b.textContent='領取';r.append(b);(inn?inn.lastElementChild:s).append(r);it.remove()}
      box.append(s)}
    if(adv&&!adv.contains(all)&&adv.children.length)box.append(adv);
    const list=c.querySelector('.mq-list');
    for(const e of [...list.children]){
      if(e.matches('.mq-fold')){const [t,s]=e.children;e.className='pg-card pg-go';e.innerHTML=`<b>${t.textContent.replace(/ \d+ 項$/,'')}</b><small>${t.textContent.match(/\d+ 項/)[0]}・${/展開/.test(s.textContent)?'展開':'收起'}</small>`;box.append(e);continue}
      if(!e.matches('.mq-item')){box.append(e);continue}
      const pr=e.querySelector('.xt-prep'),bs=pr?[...pr.querySelectorAll('button')]:[],go=bs.find(b=>!/Skip$|^skip$/.test(b.dataset.xtgo)),rest=bs.filter(b=>b!==go),hint=pr?.querySelector('.xt-line span,small,p')?.textContent||'',st=e.querySelector('.mq-st').textContent,done=e.classList.contains('done');
      const s=pgEl(`<section class="pg-card${done?' pg-done':''}"><div class="pg-r"><div><b>${e.querySelector('.mq-hd b').textContent.replace(/^【(.*?)】/,(m,x)=>done||/^較/.test(st)?`${x}・`:'')}</b>${st==='進行中'?'':` <span class="pg-sub">${st}</span>`}<p>${e.querySelector('.mq-d').innerHTML}</p>${hint?`<small>${esc(hint)}</small>`:''}<small class="gold">${e.querySelector('.mq-rw').textContent}</small></div></div></section>`);
      if(go){go.className='pg-k';go.textContent=go.textContent.replace(/ ?›$/,'');s.firstElementChild.append(go)}
      if(rest.length){rest.forEach(b=>b.className='');s.append(pgBtns(rest,rest.length>1?2:1))}
      box.append(s)}
  }else{
    if(mqTab==='jiuyou')right=`線索 ${getJy().clues.length}／3`;else right=`${L.length} 件`;
    for(const e of [...c.children])if(!e.matches('h3,.tabs,.row:not(.inline)')){if(mqTab==='side'&&e.matches('p.small'))help=[e];else box.append(e)}
  }
  for(const e of [...c.children])if(!e.matches('h3,.tabs,.row:not(.inline)'))e.remove();
  (seg||c.querySelector('h3')).after(box);
  pgShell(c,'quest-'+mqTab,{title:c.querySelector('h3').textContent==='任務'?'任務':c.querySelector('h3').textContent,right:`<span>${right}</span>`,help,back:h2Quiet()?'':'world',backName:'江湖'});
}

Object.assign(OH,{
  pglw:k=>{pgLw=k;dfModal();$('card').scrollTop=0},
  pgbag:k=>{pgBagTab=k;bagModal();$('card').scrollTop=0},
  pgrel:a=>{const [k,id]=a.split(':');pgRelTab=k;relDetail(id);$('card').scrollTop=0},
  pgenh:()=>showCraftPop('強化法寶',`${ENH_WAIT}。完成第一次外出歷練，百藝就會開放。`),
  pgnatal:u=>{const a=S.arts.find(x=>x.u===u);if(a)modal(`<h3>祭煉本命</h3><p>將 <b class="gold">${artCard(a)}</b> 祭煉為本命法寶：效果×1.3、永不損耗。強化次數照舊，不會增加。</p><p class="warn">一生只能祭煉一件，祭煉後無法更改。</p><div class="row"><button data-m="close">再想想</button><button class="go" data-m="natal" data-id="${u}">確定祭煉</button></div>`)}
});
{const P=(fn,dec,t)=>function(...A){const r=fn.apply(this,A),h=$('card').querySelector('h3');if(h2On&&S&&$('modal').open&&h&&!h.classList.contains('pg-old')&&t(h.textContent,A))dec($('card'),...A);return r},is=(...T)=>x=>T.includes(x);
  dfModal=P(dfModal,pgEstate,is('洞府經營'));bagModal=P(bagModal,pgBag,is('行囊'));artModal=P(artModal,pgArt,is('法寶'));gfModal=P(gfModal,pgGf,is('功法'));
  relModal=P(relModal,pgPeople('rel'),is('人際'));wnList=P(wnList,pgPeople('wn'),is('江湖過客'));tnList=P(tnList,pgPeople('tn'),is('人間故人'));
  relDetail=P(relDetail,pgPerson,(x,A)=>NPC[A[0]]?.n===x);questModal=P(questModal,pgQuest,is('任務','支線','里程碑獎勵'))}
{const x0=xtGo;xtGo=function(k){if(k==='laws'||k==='fusion')pgLw='law';return x0.apply(this,arguments)}}
{const c0=closeModal;closeModal=function(...A){pgLw='mine';pgBagTab='';pgRelTab='talk';return c0.apply(this,A)}}
