/* ===== V17.6.49 第五批：事件、結果、出關、主線信件與確認視窗 =====
   全部在 modal 之後統一重排：前幾批已經換過樣式的不動；戰鬥、渡劫、衝關、控火、描符、坐化見 pages-act.js */
let pgInj=null,pgInjS=null,pgSay=0;
const PG_ART=['mortal','lianqi','zhuji','jindan','yuanying','huashen','lianxu'],pgRealmArt=()=>{const a=realmArt();return a.mask?a:PG_ART[S.realm]||'zhuji'};
// 會讓進度、存檔或靈寵回不來的按鈕：用紅字，旁邊的「再想想」改成主要按鈕
const PG_RISK='[data-m=new],[data-m=sldelok],[data-m=imok],[data-m=oquit],[data-m=otraitor],[data-m=lifego2],[data-m=pfreeok]';

/* 選項：把括號裡的勝算、花費移到右邊；勝算低與性命之憂用紅字 */
function pgChoice(b){
  const t=b.querySelector('b');if(!t||b.querySelector('em'))return;
  const m=t.textContent.match(/^(.+?)（([^（）]+)）$/);if(!m)return;
  const [hd,...rest]=m[2].split(/[・，,]/),odd=hd.match(/勝算\s*(\d+)%/),num=/^\d+$/.test(hd)&&/靈石/.test(m[1]);
  if(!odd&&!num&&hd.length>8)return;
  const bad=odd?+odd[1]<40:num&&/交出|留下|賠/.test(m[1]);
  t.textContent=m[1];
  b.insertAdjacentHTML('beforeend',`<em class="${bad?'warn':/必定成功/.test(hd)?'gtxt':''}">${num?(bad?'−'+hd:hd+' 靈石'):esc(hd.replace(/([\u4e00-\u9fff])(\d)/,'$1 $2'))}</em>`);
  if(rest.length){const s=rest.join('・');t.insertAdjacentHTML('afterend',`<small class="${/性命|斃命|失敗|負傷/.test(s)?'warn':''}">${esc(s)}</small>`)}
}

/* 結果文字：句尾的「心境+3」「得凝露草×2」移到下方小格，其餘照原文；認不得的一律留在文字裡 */
let pgNames=null;
function pgGain(s){
  let m=s.match(/^(?:得到|獲得|得)?([\u4e00-\u9fff]{2,10}?)\s*([+＋−-])\s*(\d+(?:\.\d+)?)(%| ?年| ?個月)?(（基礎\d+＋苦勞\d+）)?$/);
  if(m)return {n:m[1].endsWith('靈石')?'靈石':m[1],v:(m[2]==='+'||m[2]==='＋'?1:-1)*m[3],u:(m[4]||'').trim(),...(m[5]?{note:m[5]}:{})};
  if(m=s.match(/^(?:重傷之下)?修為散失\s*(\d+)$/))return {n:'修為',v:-m[1],u:''};
  if(m=s.match(/^(?:得到|獲得|又得|另得|得)\s*(\d+)\s*塊?靈石$/))return {n:'靈石',v:+m[1],u:''};
  if(m=s.match(/^(?:你收穫了|你取到了|你取得|你採得|布包裡有|裡面有|還有|只抓到|任務完成得|得到|獲得|取得|又得|另得|得)?([^×]+?)(?:×(\d+))?$/)){
    pgNames??=new Set(Object.values(ITEMS).map(x=>x.n));
    if(pgNames.has(m[1])&&(m[2]||m[0]!==m[1]))return {n:m[1],v:+(m[2]||1),u:''};
  }
  return null;
}
function pgSplit(text){
  const G=[],out=[];
  for(const s of text.match(/[^。！？」]*[。！？」]+|[^。！？」]+$/g)||[]){
    const end=s.match(/[。！？」]*$/)[0];let b=s.slice(0,s.length-end.length).trim();const g=[];
    if(!/[！？」]/.test(end)&&!/「/.test(b))for(;;){
      const i=Math.max(b.lastIndexOf('，'),b.lastIndexOf('、')),x=pgGain(b.slice(i+1).trim());
      if(!x)break;g.unshift(x);b=i<0?'':b.slice(0,i);if(i<0)break;
    }
    if(g.length&&b==='重傷之下')b='';
    G.push(...g);if(b||!g.length)out.push(g.length?b+(end||'。'):s);
  }
  return {text:out.join('').trim(),G};
}
const pgBad=g=>/心魔|業障|傷/.test(g.n)?g.v>0:g.v<0;
function pgGains(G,hurtMo){
  const L=[];for(const g of G){const o=L.find(x=>x.n===g.n&&x.u===g.u&&(x.v>0)===(g.v>0));o?o.v=Math.round((o.v+g.v)*10)/10:L.push({...g})}
  if(!L.length&&!hurtMo)return null;
  return pgEl(`<div class="pg-gain">${hurtMo?`<div class="wide bad"><span>${S.inj>24?'重傷':'負傷'}</span><b>要養 ${hurtMo} 個月</b></div>`:''}${L.map(g=>`<div class="${g.note||(g.n+g.u).length+(itFind(g.n)&&!/[一二三四五]階妖丹$/.test(g.n)?2:0)>6?'wide':''}"><span>${itMark(esc(g.n))}</span><b class="${pgBad(g)?'warn':'gtxt'}">${g.v>0?'+':'−'}${Math.abs(g.v)}${g.u}${g.note?`<small>${g.note}</small>`:''}</b></div>`).join('')}</div>`);
}

// 上方插圖：預設是沒有人物的山水；art 是境界插圖，fx 是疊在上面的漩渦或天雷
function pgSky(o){
  if(o.ls)return lsSky(o.art.src);
  const g='linear-gradient(#0d0f0e40,#0d0f0e00 40%,#0d0f0e00 60%,#0d0f0e)',u=n=>n.src?`url(${n.src})`:`url(./img/art/${n}.webp)`,y=o.art?.src?`--ay:${o.art.y}%;`:'';
  return pgEl(`<div class="pg-art${o.fx?' fx':''}"${o.fx?` style="${y}background-image:${g},${u(o.fx)},linear-gradient(#0f0f1866,#0f0f1866),${u(o.art)}"`:o.art?` style="${y}background-image:${g},${u(o.art)}"`:''}>${o.fx==='fx_vortex'&&o.art?.mask?`<i class="pg-fg" style="background-image:${g},linear-gradient(#0f0f1826,#0f0f1826),${u(o.art)};--mk:url(${o.art.mask})"></i>`:''}</div>`);
}
/* 整頁場景：上方山水、中間文字、底部固定選項。文字太長時只捲動中間 */
function pgScene(c,o){
  const h=c.querySelector('h3'),dif=h.querySelector('.dif'),dock=[...(o.dock||[])].filter(Boolean),top=o.y||0;
  const say=document.createElement('div'),ft=document.createElement('div');say.className='pg-say';ft.className='pg-dock';
  for(const e of [...c.children])if(e!==h&&!dock.includes(e))say.append(e);
  ft.append(...dock);h.classList.add('pg-old');
  $('modal').classList.add('pg');c.classList.add('pg','pg-scene');if(o.art)c.classList.add('art');c.classList.toggle('boss',!!o.boss);c.classList.toggle('plc',!!o.plc);c.classList.toggle('lsc',!!o.ls);
  const t=[...h.childNodes].filter(n=>n!==dif).map(n=>n.textContent).join('');
  c.append(pgSky(o),pgEl(`<header class="pg-hd"><h2>${esc(o.title||t)}</h2><div>${dif?dif.outerHTML:o.right||''}</div></header>`),say,ft);
  say.scrollTop=top;return {say,ft};
}
const pgLast=c=>[...c.children].reverse().find(e=>e.classList.contains('row')&&!e.classList.contains('inline'));
// 主要按鈕放右邊、用金色
const pgMain=(row,b)=>{for(const x of row.children)x.classList.toggle('go',x===b);row.append(b)};

// 守關者：上方換成牠的畫像，右上角標「守關者・地點」
// 八地的事件、結果與戰鬥用該地的場景圖
const pgPl=()=>gdOn&&curArea&&PLACE[curArea.id]?{art:'../place/'+curArea.id,plc:1}:{};
const pgGd=k=>!curArea?.gd?lsArt(k)||pgPl():{art:'../boss/'+gdImg(curArea.gd),boss:1,title:GUARD[curArea.gd].n,right:`<span class="gold">${gdTag(curArea.gd)}・${gdP(curArea.gd).n}</span>`};
function pgEvent(c){
  const pick=c.querySelector(':scope>.pick'),bar=c.querySelector(':scope>.talbar'),row=pgLast(c);if(!pick)return;
  pick.querySelectorAll('button').forEach(pgChoice);
  pgScene(c,{dock:[bar,pick,row],y:pgSay,right:curArea?.tour?'遊歷':'',...pgGd('ev')});
  if(curEv&&(pgInj===null||pgInjS!==curEv)){pgInj=S.inj||0;pgInjS=curEv}
}
function pgResult(c,row){
  const G=[],more=row.querySelector('[data-m=area2],[data-m=tourmore]'),home=row.querySelector('[data-m=close]');let span='';
  for(const p of [...c.querySelectorAll(':scope>p')]){
    if(p.children.length)continue;
    const tm=p.textContent.match(/^（此行共耗時(.+?)）$/)||p.textContent.match(/^（路程.+共耗時(.+?)）$/);
    if(tm){span=tm[1];if(/^（此行/.test(p.textContent))p.remove();else p.className='small';continue}
    const r=pgSplit(p.textContent);if(!r.G.length)continue;
    G.push(...r.G);if(r.text)p.textContent=r.text;else p.remove();
  }
  const add=pgInj!==null&&(S.inj||0)>pgInj?S.inj:0;pgInj=null;pgInjS=null;
  const g=pgGains(G,add),ps=[...c.querySelectorAll(':scope>p')].pop();
  if(g)(ps||c.querySelector('h3')).after(g);
  const go=more&&!hurt()?more:row.querySelector('.go')||home;if(go)pgMain(row,go);
  pgScene(c,{dock:[row],right:span?'耗時 '+span:'',...pgGd('res')});
}
function pgMail(c){
  const box=c.querySelector('.mail-box'),opts=c.querySelector('.fate-opts'),row=pgLast(c);
  box.replaceWith(...box.children);pgScene(c,{dock:[opts,row]});
}

/* 出關：要處理的事可以直接點過去，辦完按返回會回到這一頁 */
function pgTodo(){
  const L=[],add=(t,go,k)=>L.push([t,go,k]);
  if(hurt())add(`傷勢未癒，還要 ${S.inj} 個月`,'療傷','heal');
  for(const p of S.pets||[])if(!careOn(p)&&p.loy<40&&!inS('yushou'))add(`${petN(p)}忠誠剩 ${p.loy}`,'餵養','pet');
  for(const m of S.mounts||[])if(MOUNT[m.k]?.live&&!careOn(m)&&m.loy<50)add(`${MOUNT[m.k].n}忠誠剩 ${m.loy}`,'餵養','mount');
  if(S.org&&inSect()&&!S.org.guest&&duesShort()>0)add(`今年年貢還差 ${duesShort()}`,'處理','org');
  for(const q of S.quests||[])if(q.due&&q.due-S.m<=3)add(`支線「${QDEF[q.id].n}」`,`剩 ${Math.max(0,q.due-S.m)} 個月`,'side');
  return L;
}
function pgOut(c,html){
  const row=pgLast(c),box=pgBox(),again=row.querySelector('[data-m=ocave]'),x=row.querySelector('[data-m=close]');let span='';
  for(const e of [...c.children]){
    if(e===row||e.matches('h3'))continue;
    const m=e.matches('p')&&!e.children.length&&e.textContent.match(/^閉關(.+?)，修為增長(\d+)。([^]*)$/);
    if(m){span='閉關'+m[1];box.append(pgEl(`<div class="pg-gain"><div><span>修為</span><b class="gtxt">+${m[2]}</b></div><div><span>年歲</span><b>${Math.floor(S.age/12)}／${life()}</b></div></div>`));if(m[3].trim())box.append(pgEl(`<p class="warn">${esc(m[3])}</p>`));continue}
    if(e.matches('ul')){for(const li of [...e.children])if(/快到期了。$|^傷勢未癒/.test(li.textContent))li.remove();
      if(!e.children.length){if(box.lastElementChild?.matches('h4'))box.lastElementChild.remove();continue}
      for(const li of [...e.children])box.append(pgEl(`<p class="pg-li">${li.innerHTML}</p>`));continue}
    if(e.textContent.trim())box.append(e);
  }
  const T=pgTodo();
  if(T.length)box.append(pgEl('<h4>要處理的事</h4>'),...T.map(([t,g,k])=>pgEl(`<button type="button" class="pg-li" data-m="pgtodo" data-id="${k}"><span>${esc(t)}</span><span class="warn">${g} ›</span></button>`)));
  pgPut(c,box);
  x.textContent='回洞府';if(again)again.textContent=again.textContent.replace(/^繼續閉關（(.+)）$/,'再閉$1');pgMain(row,x);
  const btn=[...row.children];pgShell(c,'cg',{title:'出關',right:`<span>${span}</span>`});c.querySelector('.pg-ft').replaceChildren(...btn);
  const top=navStack[navStack.length-1];if(top?.k!=='cg')navStack.push({k:'cg'});
  navCur=navStack[navStack.length-1];navCur.t=navTitle();navCur.go=()=>modal(html);
}
OH.pgtodo=k=>{
  if(k==='pet'||k==='mount'){dfTab=k;return dfModal()}
  if(k==='heal')return healModal();
  if(k==='side')return questModal('side');
  if(k==='org')return orgModal();
};

/* 突破大境界：整頁新境界插圖；其他大字喜訊、提醒與確認從底部展開 */
function pgBig(c){
  pgScene(c,{dock:[pgLast(c)],art:pgRealmArt()});c.classList.add('rise');
}
function pgAsk(c){
  const wrap=c.querySelector(':scope>.dkx,:scope>.fux');if(wrap){wrap.classList.add('pg-wrap')}
  pgSheet(c);c.classList.add('pg-ask');
  const row=wrap?wrap.querySelector('.row:last-child'):pgLast(c);
  for(const li of c.querySelectorAll(':scope>ul>li')){const m=li.textContent.match(/^(.+?)：(?:忠誠從 (\d+) 降到 (\d+)(.*)|(會.+))$/);if(!m)continue;
    const ul=li.parentElement;ul.className='pg-lis';li.className='pg-li';li.innerHTML=m[5]?`<span>${esc(m[1])}</span><span class="warn">${esc(m[5])}</span>`:`<span>${esc(m[1])}忠誠${m[4]?`<small>${esc(m[4].replace(/^，/,''))}</small>`:''}</span><span class="warn">${m[2]} → ${m[3]}</span>`}
  const r=row?.querySelector('.risk');
  if(r&&row.children.length===2){const safe=[...row.children].find(x=>x!==r);row.prepend(r);r.classList.remove('go');safe.classList.add('go')}
}
function pgDress(html){
  const c=$('card'),q=s=>c.querySelector(s);
  if(!h2On||!navOpen())return;
  // 開場、創角與入道方式：從底部展開（這時還沒有角色，或角色剛建立）
  if(!S||creating||q('.fate-mode-btn,[data-m=fate_confirm]')){if(q('h3')&&!/\b(pg|sht)\b/.test(c.className))pgAsk(c);return}
  if(S.dead)return q('[data-m=reborn]')&&!c.classList.contains('pg')?pgDeath(c):undefined;
  c.querySelectorAll(PG_RISK).forEach(b=>b.classList.add('risk'));
  if(c.classList.contains('pg')||c.classList.contains('sht'))return;
  const h=q('h3');
  if(q('[data-ls]'))return pgLs(c);
  const row=pgLast(c),t=h?.textContent;
  if(pgAct(c,q,row))return;
  if(!h)return;
  if(q('[data-m=ch],[data-m=fr],[data-m=jd]'))return pgEvent(c);
  if(q('.mail-box')&&q('.fate-opts')&&row)return pgMail(c);
  if(row?.querySelector('[data-m=area2],[data-m=tourmore],[data-m=place],[data-m=judge],[data-m=flee],[data-m=cgshow],[data-m=dbnext]')||row&&t===curArea?.n&&!q(':scope>.items'))return pgResult(c,row);
  if(t==='出關'&&row&&q('h4,ul'))return pgOut(c,html);
  if(c.classList.contains('win')&&/^晉入/.test(t)&&row)return pgBig(c);
  pgAsk(c);
}
let mdLast=['',''];
const lsNow=c=>c.querySelector('.pg-art.ls')?.style.getPropertyValue('--ls')||'';
{const m0=modal;modal=function(...A){
  // 剛打開、或換了一張場景圖，內容才從全黑淡入；同一頁更新不重播
  const dlg=$('modal'),fresh=!dlg.open,art0=lsNow($('card'));
  dlg.classList.remove('pg-in');
  mdLast=[A[0],A[1]||''];
  const s=$('card').querySelector('.pg-say'),same=s&&navOpen()?navTitle():null,y=s?.scrollTop||0,r=m0.apply(this,A),n=navN;
  pgSay=same&&same===navTitle()?y:0;
  queueMicrotask(()=>{if(n!==navN)return;pgDress(A[0]);const a=lsNow($('card'));if(fresh||a&&a!==art0)dlg.classList.add('pg-in')});
  return r;
}}
// 結果頁沒有視窗外的空白：點上方山水等於按「回洞府」，事件進行中不會有反應
$('card').addEventListener('click',e=>{
  if(!e.target.closest('.pg-art')||Date.now()-navAt<600)return;
  const b=navExit();if(b&&!b.disabled)b.click();
});
