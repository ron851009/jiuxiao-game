/* ===== V17.6.46 第四批：宗門主頁、拜入宗門、任務詳情、上繳、報備、個人頁、照料、療傷、自訂閉關、存檔與小視窗 ===== */
let pgSect='good',pgIntroTab='a',pgTurn=null;
const pgKv=L=>`<div class="pg-kv">${L.map(([a,b])=>`<div><small>${a}</small>${b}</div>`).join('')}</div>`;
const pgLines=L=>`<section class="pg-card pg-ln">${L.map(([a,b,k])=>`<div><span>${a}</span><span class="${k||''}">${b}</span></div>`).join('')}</section>`;
const pgClear=c=>{for(const e of [...c.children])if(!e.matches('h3,.row:not(.inline)'))e.remove()};
const pgPut=(c,...L)=>{pgClear(c);c.querySelector('h3').after(...L.filter(Boolean))};
const pgBox=(...L)=>{const d=document.createElement('div');d.className='pg-list';d.append(...L.filter(Boolean));return d};
// 內容少的視窗改從底部展開
function pgSheet(c,right){
  $('modal').classList.add('sht');c.classList.add('sht','pg-sheet');
  if(right)c.querySelector('h3').insertAdjacentHTML('beforeend',`<small>${right}</small>`);
}

/* 宗門主頁與拜入宗門 */
function pgOrg(c){
  if(!S.org)return pgJoin(c);
  const old=[...c.querySelectorAll('.pick button')],by=m=>old.find(b=>b.dataset.m===m),cur=orgCur(),cr=S.org.c,q=quota(),r=S.org.r,acad=inAcad(),left=duesLeft();
  const go=(b,t,k)=>{b.className='pg-k'+(k||'');b.removeAttribute('style');b.textContent=t;return b},card=(b,s,btn,k='')=>{const e=pgEl(`<section class="pg-card pg-r ${k}"><div><b>${b}</b>${s}</div></section>`);if(btn)e.append(btn);return e};
  const L=[],mc=by('omcrisis'),pay=by('opay'),pr=by('opromo'),ms=by('omaster')||old.find(b=>!b.dataset.m&&/師/.test(b.textContent)),db=by('odabi')||old.find(b=>!b.dataset.m&&/大比|大賽/.test(b.textContent)),ex=by('oexam');
  if(mc)L.push(card(`<span class="warn">${mc.querySelector('b').textContent.replace('【緊急】','')}</span>`,`<small>${mc.querySelector('small').textContent}</small>`,go(mc,'救援',' go'),'gold-b'));
  const head=pgEl(`<section class="pg-card gold-b"><div class="pg-r"><img class="pg-ic" src="./img/icons/sect.webp" alt=""><div><b class="pg-big">${acad?`第 ${Math.floor((S.m-S.org.m0)/12)+1} 年`:rankName()}</b><small>累計${cur} ${S.org.earned||0}${acad?'・學制三十年':S.org.paidAll?`・累計年貢 ${S.org.paidAll}`:''}</small></div></div></section>`);
  if(pr){const n=r+1,cost=promoCost(n),t=pr.querySelector('small').textContent.replace(/(\d+)貢獻（帳上\d+）/,(m,x)=>`${x-cr} 貢獻`).replace('還需：','還差：');head.insertAdjacentHTML('beforeend',pgBar(cr/cost*100)+pgStat(`晉升${SRANK[n]}`,`${cur} ${cr}／${cost}`)+(pr.disabled?`<p class="warn">${t}</p>`:''));go(pr,pr.disabled?'未達':'晉升',pr.disabled?'':' go');head.firstElementChild.append(pr)}
  L.push(head);
  if(S.org.strike)L.push(pgEl('<section class="pg-card"><b class="warn">已被記過一次</b><small>今年再繳不足就會被降級</small></section>'));
  if(pay)L.push(card('今年年貢',left?`<small class="warn">還差 ${left}，${12-S.m%12} 個月後結算</small>`:`<small class="gtxt">${duesCovered()?'已由預繳涵蓋':'已經繳清'}</small>`,go(pay,left?cr&&cr<left?`先繳 ${cr}`:'繳年貢':'已繳')));
  if(ms)L.push(card(ms.querySelector('b').textContent,`<small>${ms.querySelector('small').textContent}</small>`,ms.dataset.m?go(ms,ms.disabled?'已請教':'請教'):null));
  const lec=[...c.querySelectorAll('[data-m=olec]')];
  if(lec.length){const e=pgEl('<section class="pg-card"><b>講堂聽講</b> <span class="pg-sub">一個月</span></section>');lec.forEach(b=>b.className='');e.append(pgBtns(lec,4));L.push(e)}
  if(ex)L.push(card('院試',`<small>${ex.querySelector('small').textContent}</small>`,go(ex,ex.disabled?'已考過':'應考')));
  const grid=pgEl('<div class="pg-tiles"></div>'),tile=(b,t,s)=>{if(!b)return;b.className='pg-card';b.innerHTML=`<b>${t}</b><small>${s}</small>`;grid.append(b)},B=board();
  tile(by('otask'),acad?'書院委託':'宗門任務',`${storyList().length?`找上門 ${storyList().length}・`:''}可接 ${B.filter(t=>!t.st).length}`);
  tile(by('oshop'),acad?'院值殿':'貢獻堂','丹藥、功法、材料');tile(by('ocavem'),acad?'書院洞府':'宗門洞府',`修煉 +${caveB()+sectRootB()}%`);tile(by('oturn'),'上繳所得',`材料換${cur}`);
  if(db)tile(db,acad?'書院大賽':'宗門大比',db.disabled?db.querySelector('small').textContent.replace(/^每十年一次，/,''):'今年舉行・一個月');
  tile(by('ointro'),acad?'書院介紹':'宗門介紹',S.org.guest?'優劣、客卿待遇':acad?'優劣、學制':'優劣、職位表');L.push(grid);
  const lv=by('oleave');lv.className='pg-card pg-go';lv.innerHTML=`<b>${lv.querySelector('b').textContent}</b><small>${acad||S.org.guest?'不受追究':r<=1?'退宗或叛逃':'只能叛逃'}</small>`;L.push(lv);
  const help=[acad?null:pgEl(`<p>${q?'年貢年底自動從帳上扣繳；帳上不夠時，執事堂會提前三個月提醒，閉關中也會把你叫醒。':S.org.guest?'客卿長老不必繳年貢，也不能晉升。':'核心弟子以上免繳年貢。'}${duesNote()?`（${duesNote()}）`:''}</p>`),pgEl(`<p>${cur}靠任務、上繳材料與${acad?'大賽':'大比'}取得，可用來兌換${acad?'':'與晉升'}。</p>`)].filter(Boolean);
  const t=c.querySelector('h3').textContent;pgPut(c,pgBox(...L));
  pgShell(c,'org',{title:t,right:`<span>${cur} <b>${cr}</b></span>`,help,label:'返回'});
}
const pgSectWhy=k=>h2Lock('join')?'煉氣後可拜入':sectOk2(k)?'':sectWhy2(k);
function pgJoin(c){
  const guest=c.querySelector('[data-m=ojoin][data-id=guest]'),info=c.querySelector('h3~p:not(.warn):not(.small)'),lock=c.querySelector(':scope>p.warn'),help=c.querySelector('p.small'),box=pgBox(),acad=[...c.querySelectorAll('[data-m=oexam],[data-m=ojoin][data-id=acad]')];
  const G=Object.keys(SECTS).filter(k=>!SECTS[k].evil),E=Object.keys(SECTS).filter(k=>SECTS[k].evil);
  if(lock)box.append(lock);if(S.flags.traitor||S.flags.evil||S.flags.alumni)box.append(pgEl(`<p class="small">${info.innerHTML}</p>`));
  if(guest){const s=pgEl(`<section class="pg-card gold-b pg-r"><div><b>青雲宗客卿長老</b><small>${guest.querySelector('small').textContent}</small></div></section>`);guest.className='pg-k go';guest.textContent='入宗';s.append(guest);box.append(s)}
  if(pgSect==='acad'){
    box.append(pgEl(`<section class="pg-card"><b class="pg-big">天衍書院</b><small>${ACADINFO.intro}</small></section>`),pgEl(pgLines([['擅長',ACADINFO.good],['優勢',ACADINFO.pros],['劣勢',ACADINFO.cons,'warn']])));
    const [pay,ex]=['ojoin','oexam'].map(m=>acad.find(b=>b.dataset.m===m)),tried=S.flags.acadTry===year(),fee=acadFee(),row=(t,s,b,l)=>{const e=pgEl(`<section class="pg-card pg-r"><div><b>${t}</b>${s}</div></section>`);if(b){b.className='pg-k';b.textContent=l;e.append(b)}return e};
    box.append(row('考入學院試',`<small class="${S.realm<1||tried?'warn':''}">${S.realm<1?'需煉氣期':tried?'今年已考過，明年再來':`免學費・一個月・把握 ${acadExamP()}%`}</small>`,ex,'應考'),row('繳學費入學',`<small class="${S.realm<1||S.stones<fee?'warn':''}">${S.realm<1?'需煉氣期':`需 ${fmtStones(fee)} 靈石・持有 ${fmtStones(S.stones)}`}</small>`,pay,'入學'));
  }else for(const k of pgSect==='evil'?E:G){
    const s=SECTS[k],sr=sectRootInfo(k),why=pgSectWhy(k);
    box.append(pgEl(`<button type="button" class="pg-card pg-task pg-r" data-m="pgpeek" data-id="${k}"><div><b>${s.n} <span class="pg-sub">${s.tag}</span></b><small>${why?`<span class="warn">${why}</span>`:s.pros}</small></div><span class="${sr.pct?'gtxt':'pg-sub'}">${sr.pct?`靈脈 +${sr.pct}%`:'無契合'}</span></button>`))}
  box.classList.add('tight');
  pgPut(c,pgEl(`<div class="tabs">${[['good',`正道 ${G.length}`],['evil',`邪道 ${E.length}`],['acad','書院']].map(([k,t])=>pgBtn('pgsect',k,t,k===pgSect?'on':'')).join('')}</div>`),box);
  pgShell(c,'join',{title:'拜入宗門',right:'<span>散修</span>',help:[help],label:'返回'});
}
const pgSectInfo=(k,join)=>{
  const s=SECTS[k],sr=sectRootInfo(k),rk=S.realm>=3?2:S.realm>=2?1:0,Q=i=>Math.round(SQUOTA[i]*(s.q||1));
  return [pgEl(`<section class="pg-card"><small class="pg-txt">${s.intro}</small></section>`),
    pgEl(pgLines([['擅長',s.good],['靈脈',sr.req?`偏重「${sr.req}」，你的${S.root.n}${sr.pct?`${sr.tag} +${sr.pct}%`:'無額外契合'}`:'不重五行靈根，沒有靈脈加成',sr.pct?'gtxt':''],['優勢',s.pros],['劣勢',s.cons,'warn']])),
    pgEl(pgLines([join&&['入門',SRANK[rk]],['年貢',S.org?.guest?'客卿不必繳':`${join?rk>=2?'核心弟子以上免繳':`每年 ${Q(rk)}`:`外門 ${Q(0)}、內門 ${Q(1)}，核心弟子以上免繳`}`],['功法',s.gf.map(g=>`《${GF[g].n}》`).join('')]].filter(Boolean)))]};
function pgPeek(k){
  const s=SECTS[k];if(!s)return;
  modal(`<h3>${s.n}・門派</h3><div class="row"></div>`);const c=$('card'),why=pgSectWhy(k);
  pgPut(c,pgBox(...pgSectInfo(k,1),why?pgEl(`<p class="warn">${why}</p>`):null));
  pgShell(c,'peek',{title:s.n,right:`<span>${s.tag}</span>`,label:'返回',main:why?null:pgEl(`<button type="button" class="go" data-m="ojoin" data-id="${k}">拜入${s.n}</button>`)});
}
function pgIntroPage(c){
  const acad=inAcad(),tb=c.querySelector('table'),note=tb?.nextElementSibling,t=c.querySelector('h3').textContent.replace('・介紹',''),tab=tb?pgIntroTab:'a',box=pgBox();
  if(acad)box.append(pgEl(`<section class="pg-card"><small class="pg-txt">${ACADINFO.intro}</small></section>`),pgEl(pgLines([['擅長',ACADINFO.good],['優勢',ACADINFO.pros],['劣勢',ACADINFO.cons,'warn'],['學制','三十年，沒有職位也不用繳費，結業後自由']])));
  else if(tab==='a'){box.append(...pgSectInfo(sid0(),0));if(S.org.guest)box.append(pgEl('<p class="small">你是客卿長老：不必繳年貢、不能晉升，洞府修煉 +30%。</p>'))}
  else{const e=pgEl('<section class="pg-card pg-tb"></section>');e.append(tb);box.append(e,note)}
  pgPut(c,tb?pgEl(`<div class="tabs">${[['a','特色'],['b','職位']].map(([k,n])=>pgBtn('pgintro',k,n,k===tab?'on':'')).join('')}</div>`):null,box);
  pgShell(c,'intro',{title:t,right:acad?'':`<span>${SECTS[sid0()].tag}</span>`,label:'返回'});
}

function pgTask1(c,i){
  const t=board()[i],ev=EVENTS.find(e=>e.id===t.e),li=k=>[...c.querySelectorAll('.steps li')].find(e=>e.textContent.startsWith(k)),txt=k=>li(k)?.innerHTML.replace(/^[^：]*：/,'')||'',ps=[...c.querySelectorAll(':scope>p')],story=ps.find(p=>!p.classList.contains('small')),seg=c.querySelector('.team-seg'),go=c.querySelector('[data-m=ogo]'),n=teamSel.length,h=c.querySelector('h3').textContent.replace(/^任務牌：/,'');
  const [sug,...rest]=txt('建議').split('・'),need=Math.min(5,Math.max(0,S.realm+Math.floor(DLV[t.d]/2))),box=pgBox(story,pgEl(pgKv([[orgCur(),`約 ${Math.round(25*tier()*tCm(t))}`],['耗時','一個月'],t.team?['你分得',`${Math.round((1+.5*n)/(n+1)*100)}%`]:['難度',DIFF[t.d]]])));
  story.classList.add('pg-story');
  box.append(pgEl(`<section class="pg-card"><b>完成獎勵</b><small class="pg-txt">${txt('完成獎勵')}</small></section>`),pgEl(`<section class="pg-card"><b class="${need>S.realm?'warn':''}">建議${sug}</b><small>${rest.join('・')}。失敗會負傷，並記為失敗。</small></section>`));
  if(seg){const bs=[...seg.children],e=pgEl(`<section class="pg-card"><div class="pg-r"><b>組隊</b><span class="pg-sub">隊友 ${n}／3・勝算 +${teamSel.reduce((a,id)=>a+mateB(id),0)}%</span></div></section>`);e.append(pgBtns(bs,3));box.append(e)}
  const help=[pgEl(`<p>發布：${txt('發布')}</p>`),pgEl(`<p>途中可能另得：${txt('途中可能')}。</p>`),pgEl(`<p>失敗：${txt('失敗')}。</p>`)];if(seg)help.push(pgEl(`<p>${ps.find(p=>/^隊友會/.test(p.textContent)).innerHTML}</p>`));
  go.className='go';pgPut(c,box);
  pgShell(c,'task1',{title:/任務$/.test(h)&&h.length<9?tTitle(ev).slice(0,10):h,right:`<span class="${t.d>=4?'warn':''}">${DIFF[t.d]}${t.team?'・組隊':''}</span>`,help,label:'返回',main:go});
}
function pgTurnPage(c){
  const cur=orgCur(),ul=c.querySelector('.items'),help=c.querySelector('p.small'),box=document.createElement('div');
  if(ul){for(const li of ul.children){
    const b=li.querySelector('button'),id=b.dataset.id,n=S.bag[id],v=upVal(id),op=pgTurn?.id===id,nm=li.querySelector('b'),sub=li.querySelector('.sub');
    nm.insertAdjacentHTML('beforeend',` <span class="pg-sub">×${n}</span>`);sub.outerHTML=`<small>每個換 ${v} ${cur}</small>`;
    if(!op){b.dataset.m='pgturn';b.textContent='上繳';continue}
    const k=pgTurn.n=clamp(pgTurn.n,1,n);li.classList.add('open');b.remove();
    li.append(pgEl(`<span class="pg-price">共 ${v*k}</span>`),pgEl(`<span class="qty-act">${pgBtn('pgturn','','取消')}<span class="qty-box">${pgBtn('pgturnq','-1','−',k<=1?'off':'')}<b class="qty-n">${k}</b>${pgBtn('pgturnq','1','＋',k>=n?'off':'')}</span>${pgBtn('pgturngo',id,`上繳 ${k} 個`,'go')}</span>`));
  }
  const w=document.createElement('div');w.className='shop-buy';w.append(ul);box.append(w)}else box.append(c.querySelector('.empty'));
  pgPut(c,box);pgShell(c,'turn',{title:'上繳所得',right:`<span>${cur} <b>${S.org.c}</b></span>`,help:[help],label:'返回'});
}
function pgBao(c){
  const cr=S.org.c,free=S.org.r>=2,left=duesLeft(),w=[...c.querySelectorAll('p .warn')][0],x=c.querySelector('[data-m=obaox]'),box=pgBox(pgEl(`<section class="pg-card"><b>預繳年貢，閉關中不會被叫醒</b><small>${free?'核心弟子以上免繳年貢，不必再報備':`今年還差 ${left}，之後每年 ${quota()}`}。貢獻不夠的用靈石補，每點 ${DUES_ST} 靈石（現有 ${S.stones||0}）。</small>${S.org.pre?`<small class="gtxt">已預繳 ${S.org.pre} 年</small>`:''}</section>`));
  for(const b of [...c.querySelectorAll('[data-m=obaoy]')]){const y=+b.dataset.id,A=baoAmts(y),sp=baoSplit(y),lack=sp.us-(S.stones||0);
    const s=pgEl(`<section class="pg-card pg-r"><div><b>${y} 年</b><small>共 ${A.reduce((a,v)=>a+v,0)} 貢獻</small><small class="${b.disabled?'warn':''}">${b.disabled&&lack>0?`還差 ${lack} 靈石`:b.disabled?'預繳年數已滿':sp.us?`貢獻 ${sp.uc}＋靈石 ${sp.us}`:'只用貢獻'}</small></div></section>`);b.className='pg-k';b.textContent=b.disabled?'不足':'報備';s.append(b);box.append(s)}
  if(x){const s=pgEl(`<section class="pg-card pg-r"><div><b>取消報備</b><small>${x.querySelector('small').innerHTML}</small></div></section>`);x.className='pg-k';x.textContent='取消';s.append(x);box.append(s)}
  if(w)box.append(pgEl(`<p class="small warn">${w.innerHTML.replace(/^注意：/,'')}</p>`));
  const ps=[...c.querySelectorAll(':scope>p')],help=[ps[0],pgEl('<p>預繳期間就算晉升、年貢變多，也照原本的數字抵扣。九幽魔潮這類大事，仍然會把你驚醒。</p>')];
  if(duesHalf(duesNextE())||duesHalf(duesNextE()+24))help.push(pgEl('<p>新弟子前三個要繳的年底半價，預繳時逐年照實際金額算。</p>'));
  pgPut(c,box);pgShell(c,'bao',{title:'閉關報備',right:`<span>貢獻 <b>${cr}</b></span>`,help,label:'返回'});
}

/* 個人頁：狀態與天賦直接列出 */
function pgMe(){
  h2All();const st=[...$('card').querySelectorAll('.items>li')].map(li=>[li.firstElementChild.textContent,!!li.querySelector('.warn'),!!li.querySelector('button')]);
  h2Me();const c=$('card'),kv=[...c.querySelectorAll('.h2-kv>div')].map(d=>[d.querySelector('dt').textContent,d.querySelector('dd').textContent]),dao=c.querySelector('[data-id=dao]'),org=c.querySelector('p.small').textContent.replace(/^出身 /,''),box=pgBox();
  if(S.title)box.append(pgEl(`<p class="gold">「${esc(S.title)}」</p>`));
  box.append(pgEl(pgKv(kv.map(([a,b])=>[a,esc(a==='名聲'?b.split('・')[0]:b)]))));
  for(const [t,bad,heal] of st){const i=t.indexOf('：'),e=pgEl(`<section class="pg-card pg-r"><div><b class="${bad?'warn':''}">${esc(i>0?t.slice(0,i):t)}</b>${i>0?`<small>${esc(t.slice(i+1))}</small>`:''}</div></section>`);if(heal)e.append(pgEl('<button type="button" class="pg-k" data-m="h2go" data-id="heal">療傷</button>'));box.append(e)}
  if((S.talent||[]).length)for(const k of S.talent)box.append(pgEl(`<section class="pg-card"><b>天賦　${TALENTS[k].n}</b><small>${TALENTS[k].d}</small></section>`));
  else box.append(pgEl('<section class="pg-card"><b>天賦</b><small>尚未覺醒。歷練、遊歷、百藝與行善時，都有機會覺醒</small></section>'));
  const row=(id,t,s)=>pgEl(`<button type="button" class="pg-card pg-go" data-m="h2go" data-id="${id}"><b>${t}</b><small>${s}</small></button>`);
  if(dao)box.append(row('dao',dao.querySelector('b').textContent,'相處、贈禮'));
  box.append(row('life','身世','名聲、因果、稱號、血脈'),row('realm','境界表','各境界與突破條件'));
  pgPut(c,box);pgShell(c,'me',{title:esc(S.name),right:'',label:'返回'});c.querySelector('.pg-hd').insertAdjacentHTML('afterend',`<p class="small pg-org">${esc(org)}</p>`);
}
{const me=H2_GO.me;H2_GO.me=function(){if(!h2On)return me();pgMe()};H2_GO.all=function(){H2_GO.me()}}
// 只有文字的頁面：天賦、紀事、版本、章回、境界表
function pgPlain(c){
  let h=c.querySelector('h3');if(!h){h=pgEl('<h3>境界表</h3>');c.prepend(h);c.querySelector('.rt-h')?.remove()}
  const L=[...c.children].filter(e=>!e.matches('h3,.row:not(.inline)'));pgPut(c,pgBox(...L));
  pgShell(c,'plain',{title:h.textContent,label:'返回'});
}
for(const k of ['log','talent','ver','hist']){const f=H2_GO[k];H2_GO[k]=function(){f();if(h2On&&$('modal').open)pgPlain($('card'))}}

/* 小視窗 */
function pgWn(c,id){
  const p=wnFind(id),s=S.wn[id],ps=[...c.querySelectorAll(':scope>p')],st=ps.find(e=>e.textContent.startsWith('相遇')),h=c.querySelector('h4');
  st.replaceWith(pgEl(pgKv([['相遇',`${s.k} 次`],['好感',s.f],['喜歡',s.k>=2?ITEMS[p.like]?.n||'—':'還不清楚']])));
  if(h){const n=h.nextElementSibling,e=pgEl(`<section class="pg-card"><b>心事${s.q===2?'・已了':''}</b><small class="pg-txt">${n.innerHTML.replace('（已了）','')}</small></section>`);h.replaceWith(e);n.remove()}
  pgSheet(c);
}
function pgCare(c){
  const T=careTargets(),ps=[...c.querySelectorAll(':scope>p')],ul=c.querySelector('.items'),foot=c.querySelector(':scope>.row'),rowBtns=[...foot.children],pick=c.querySelector(':scope>.pick'),yb=(m,k,r)=>CARE_YRS.map(y=>pgEl(`<button type="button" data-m="${m}" data-id="${k}${y}" ${(S.stones||0)>=r*y?'':'disabled'}>${y} 年<small>${r*y}</small></button>`)),box=pgBox();
  if(ul){for(const li of [...ul.children]){const k=li.dataset.ck,o=careFind(k),t=T.find(x=>x.o===o),on=careOn(o),op=careOpen===k;
      const e=pgEl(`<li class="pg-card${on?'':' gold-b'}" data-ck="${k}"><b class="pg-big">${esc(t.n)}</b><small>忠誠 ${o.loy}・每年 ${t.rate} 靈石${on?'':'・未託付'}</small>${on?`<small class="gtxt">${careTxt(o).replace(/^<br>/,'')}</small>`:''}</li>`);
      if(on){const bs=[...li.querySelectorAll('.cbtns button')];bs.forEach(b=>b.className='');bs[0].textContent=op?'收起':'續託';e.append(pgBtns(bs,2))}
      if(!on||op)e.append(pgBtns(yb('pcy1',k+':',t.rate),5));box.append(e)}
    if(T.length>1){box.append(pgEl('<h4>全部一起託付</h4>'),pgBtns([...pick.querySelectorAll('[data-m=pcarey]')].map(b=>{b.innerHTML=`${b.dataset.id} 年<small>${careCost(+b.dataset.id)}</small>`;return b}),5))}
    const x=pick.querySelector('[data-m=pcarex]');if(x){const s=pgEl(`<section class="pg-card pg-r"><div><b>全部取消</b><small>${x.querySelector('small').textContent}</small></div></section>`);x.className='pg-k';x.textContent='取消';s.append(x);box.append(s)}
  }else box.append(...ps.filter(p=>/沒有/.test(p.textContent)));
  const help=ps.filter(p=>!/沒有需要/.test(p.textContent)&&p.isConnected);pgPut(c,box);
  pgShell(c,'care',{title:'託人照料',right:`<span>靈石 <b>${fmtStones(S.stones)}</b></span>`,help,label:'返回'});
  c.querySelector('.pg-ft').replaceChildren(...rowBtns.sort((a,b)=>(a.dataset.m==='pcgo')-(b.dataset.m==='pcgo')));rowBtns.forEach(b=>b.className=b.dataset.m==='pcgo'?'go':'');
}
function pgHeal(c){
  const ul=c.querySelector('.steps'),bs=[...c.querySelectorAll('[data-m=healgo]')];if(!ul)return pgSheet(c);
  const L=[...ul.children];c.querySelector('h3').nextElementSibling.remove();
  ul.replaceWith(pgEl(`<p>${L[0].innerHTML}</p>`),pgEl(`<p class="small">${L[2].innerHTML}</p>`));bs[0].classList.add('go');c.querySelector('.pick').classList.add('two');
  c.querySelector(':scope>.row button').textContent='關閉';pgSheet(c,`還要 ${S.inj} 個月自癒`);
}
function pgSecx(c){
  const go=c.querySelector('[data-m=secxgo]');if(!go){const p=c.querySelector('p.warn');pgPut(c,pgBox(p));return pgShell(c,'secx',{title:'自訂閉關',label:'取消'})}
  const seg=c.querySelector('.seg'),yb=c.querySelector('.secx-y'),ps=[...c.querySelectorAll(':scope>p')],lim=ps.find(p=>/^可選/.test(p.textContent.trim())),low=ps.find(p=>/只夠選到/.test(p.textContent)),H=pgSecs(c),find=k=>H.find(x=>x.t.startsWith(k)),gain=[...find('修為').els[0].children],due=find('這段時間'),fc=find('宗門年貢'),oth=find('其他').els[0];
  seg.className='pg-btns n4';lim.className='small pg-lim';
  const box=pgBox(seg,yb,lim,low),E=secxEst(secxY*12),g0=gain[0],bad=E.stall;
  box.append(pgEl(`<section class="pg-card"><div class="pg-r"><div><b>${E.base?'打磨根基':'預估修為'}</b><small>${go.querySelector('small').textContent}</small></div><b class="pg-big ${bad?'warn':'gtxt'}">${bad?'+0':E.base?`+${E.bg.toFixed(1)}`:`+${E.gain}`}</b></div>${bad?`<small class="warn">${g0.textContent}</small>`:[...g0.querySelectorAll('.small')].map(e=>`<small class="${e.classList.contains('warn')?'warn':''}">${e.innerHTML}</small>`).join('')}</section>`));
  if(due){const L=[...due.els[0].children].map(e=>e.textContent),e=pgEl(`<section class="pg-card pg-plus"><b class="warn">會受影響</b>${L.map(t=>{const m=t.match(/^(.*?)：忠誠從 (\d+) 降到 (\d+)(.*)$/);return m?`<div class="pg-r"><span>${esc(m[1])}忠誠${m[4]?`<small>${esc(m[4].replace(/^[，、]/,''))}</small>`:''}</span><span class="warn">${m[2]} → ${m[3]}</span></div>`:`<div class="pg-r"><span class="warn">${esc(t)}</span></div>`}).join('')}</section>`);
    if(L.some(t=>/忠誠/.test(t)))e.append(pgBtns([pgEl('<button type="button" data-m="pcare">託人照料</button>')],1));box.append(e)}
  if(fc){const F=duesForecast(E.mo||secxY*12,S.useStone&&!E.base&&!E.stall),sh=F.short.length,sum=F.rows.reduce((a,r)=>a+r.q,0),lis=[...fc.els[0].children],e=pgFold('pg-secxd',`宗門年貢`,sh?'<span class="warn">繳不齊</span>':'<span class="gtxt">繳得起</span>',!!sh);e.querySelector('summary').childNodes[0].textContent=`宗門年貢・共 ${sum}`;e.lastElementChild.append(...lis.map(l=>pgEl(`<p class="${l.className}">${l.innerHTML}</p>`)));box.append(e)}
  const f=pgFold('pg-secxo','其他提醒','頓悟、心境試煉、根基');f.lastElementChild.append(...[...oth.children,...gain.slice(1)].map(l=>pgEl(`<p>${l.innerHTML}</p>`)));box.append(f);
  go.className='go';go.textContent=`閉關 ${secxY} 年`;const help=ps.find(p=>/^選的是/.test(p.textContent));
  pgPut(c,box);const left=lifeLeft();pgShell(c,'secx',{title:'自訂閉關',right:`<span class="${left<120?'warn':''}">壽元還有 ${Math.floor(left/12)} 年</span>`,help:[help],label:'取消',main:go});
}
function pgSave(c){
  const ul=c.querySelector('.items'),ex=$('exTx'),im=$('imTx'),cp=c.querySelector('[data-m=excopy]'),ig=c.querySelector('[data-m=imgo]'),bk=c.querySelector('[data-m=svback]'),ps=[...c.querySelectorAll(':scope>p')],msg=ps.find(p=>p.classList.contains('gold')),info=ps.find(p=>p.classList.contains('small')),box=pgBox(msg,LS?null:info),emp=[];
  for(const li of [...ul.children]){const b=li.querySelector('b'),nw=li.querySelector('[data-m=slnew]'),cur=/使用中/.test(li.textContent);
    if(nw){const s=pgEl(`<section class="pg-card pg-r"><div><b>${nw.dataset.i} 號槽</b> <span class="pg-sub">空的${cur?'・使用中':''}</span></div></section>`);nw.className='pg-k';s.append(nw);cur?box.append(s):emp.push(s);continue}
    const [n,...nm]=b.textContent.split('・');box.append(pgLi(li,{gold:cur,first:0,name:esc(nm.join('・')),sub:`${n}${li.querySelector('.sub')?'・'+li.querySelector('.sub').textContent:''}`}))}
  if(emp.length){box.append(emp[0]);if(emp.length>1){const f=pgFold('pg-slots','其他空槽',emp.slice(1).map(e=>e.querySelector('button').dataset.i).join('、')+' 號');f.lastElementChild.append(...emp.slice(1));box.append(f)}}
  box.append(pgEl('<h4>備份</h4>'));
  const mk=(t,s,b,l,tx)=>{const e=pgEl(`<section class="pg-card"><div class="pg-r"><div><b>${t}</b><small class="${s[1]||''}">${s[0]}</small></div></div></section>`);if(b){b.className='pg-k';b.textContent=l;e.firstElementChild.append(b)}if(tx){tx.rows=1;e.append(tx)}return e};
  box.append(ex?mk('匯出',[`複製存檔碼，存到備忘錄（共 ${ex.value.length} 字）`],cp,'複製',ex):mk('匯出',['目前槽位還沒有進行中的存檔']),mk('匯入',[`貼上存檔碼，會覆蓋 ${curSlot} 號槽`,'warn'],ig,'檢查',im));
  pgPut(c,box);pgShell(c,'save',{title:'存檔',right:`<span>${curSlot} 號槽</span>`,help:LS?[info]:[],label:'返回'});
  bk.className='';bk.textContent=creating?'返回創角':'返回';c.querySelector('.pg-ft').replaceChildren(bk);
}

Object.assign(OH,{
  pgsect:k=>{pgSect=k;orgModal();$('card').scrollTop=0},pgpeek:k=>pgPeek(k),pgintro:k=>{pgIntroTab=k;sectIntro()},
  pgturn:id=>{pgTurn=id?{id,n:1}:null;turnModal()},pgturnq:d=>{if(pgTurn){pgTurn.n+=+d;turnModal()}},
  pgturngo:id=>{const n=pgTurn?.id===id?pgTurn.n:0;if(!S.org||!UPJ.includes(id)||n<1||!has(id,n))return;const v=upVal(id)*n;take(id,n);S.org.c+=v;S.org.earned=(S.org.earned||0)+v;pgTurn=null;save();render();turnModal()}
});
{const is=(...T)=>x=>T.includes(x),P=(fn,dec,t)=>function(...A){const r=fn.apply(this,A),h=$('card').querySelector('h3');if(h2On&&(S||creating)&&$('modal').open&&(h?!h.classList.contains('pg-old')&&t(h.textContent,A):t(null)))dec($('card'),...A);return r};
  orgModal=P(orgModal,pgOrg,x=>['宗門・書院','天衍書院'].includes(x)||!!S?.org&&x===SECTS[sid0()]?.n);sectIntro=P(sectIntro,pgIntroPage,x=>/・介紹$/.test(x||''));
  leaveModal=P(leaveModal,c=>pgSheet(c),x=>!!x);taskDetail=P(taskDetail,pgTask1,x=>!['任務清單','委託清單'].includes(x));turnModal=P(turnModal,pgTurnPage,is('上繳所得'));baoModal=P(baoModal,pgBao,is('執事堂・閉關報備'));
  realmTableModal=P(realmTableModal,pgPlain,x=>x===null);wnDetail=P(wnDetail,pgWn,(x,A)=>!!A&&wnFind(A[0])?.n===x);tnDetail=P(tnDetail,c=>pgSheet(c),(x,A)=>!!A&&TNP[A[0]]?.n===x);
  careModal=P(careModal,pgCare,is('託人照料'));healModal=P(healModal,pgHeal,is('閉關療傷'));secxModal=P(secxModal,pgSecx,is('自訂閉關'));saveModal=P(saveModal,pgSave,is('存檔'))}
{const b0=OH.pcareb;OH.pcareb=()=>h2On&&navStack[navStack.length-1]?.k==='secxModal'?secxModal():b0()}
// 相關往事看完，回到原本的人物頁
{const e0=OH.echoBack;OH.echoBack=()=>{if(h2On&&navStack.length){echoBack='';navBack()}else e0()}}
{const c0=closeModal;closeModal=function(...A){pgSect='good';pgIntroTab='a';pgTurn=null;return c0.apply(this,A)}}
