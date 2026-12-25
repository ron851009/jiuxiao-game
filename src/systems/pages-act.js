/* ===== V17.6.51 第六批：戰鬥、渡劫、衝關、手動控火、手動描符、坐化 =====
   只重排版面，按鈕與數值仍由原函式產生。戰鬥的防禦、法術、攻擊固定在最底一排，道具用完也不會移位 */
let pgLock=0,pgFought=false;
const pgPair=(sp,b,w='')=>{const m=sp.textContent.trim().match(/^(.*?)[\s・]*(\d[\d ／/%.]*)$/)||[0,sp.textContent,''],d=pgEl(`<div class="${w}"><div><span>${esc(m[1].replace(/（強敵）/,''))}</span><b>${esc(m[2])}</b></div></div>`);if(b)d.append(b);return d};
const pgStats=(...L)=>{const d=document.createElement('div');d.className='pg-st';d.append(...L);return d};
const pgLast2=(log,n)=>{const P=[...log.children];P.slice(0,Math.max(0,P.length-n)).forEach(p=>p.remove());return log};

function pgBattle(c){
  const b=BT,box=c.querySelector('.bstat'),[me,foe]=box.children,[l1,b1,l2,b2]=me.children,grid=c.querySelector('.bgrid'),B=[...grid.children],id=x=>x.dataset.id;
  l1.textContent=l1.textContent.replace(/^你・/,'你的');foe.children[0].textContent=foe.children[0].textContent.replace(b.name+(b.boss?'（強敵）':'')+'・','對方');
  const mine=pgStats(pgPair(l1,b1),pgPair(l2,b2)),his=pgStats(pgPair(foe.children[0],foe.children[1],'w'));
  const main=['def','skill','atk'].map(k=>B.find(x=>id(x)===k)).filter(Boolean),out=B.filter(x=>/^(dun|flee|yield|quick)$/.test(id(x))),it=B.filter(x=>!main.includes(x)&&!out.includes(x));
  for(const x of it){const t=x.querySelector('b');t.textContent=t.textContent.replace(/^[祭佈]/,'')}
  const def=main[0].querySelector('small');def.innerHTML=def.textContent.replace('・回20靈力','<br>靈力 +20');
  // 這回合就要挨重擊時，提醒防禦；其餘時候主要按鈕是攻擊
  main.find(x=>id(x)===(b.intent.k==='smash'&&!(b.stun>0)?'def':'atk'))?.classList.add('go');
  const row=(k,L)=>{if(!L.length)return null;const d=document.createElement('div');d.className=k;d.append(...L);return d};
  const dock=document.createElement('div');dock.className='pg-bt';dock.append(...[row('esc',out),row('its',it),row('main',main)].filter(Boolean));
  box.replaceWith(his);pgLast2(c.querySelector('.blog'),4).after(mine);grid.replaceWith(dock);
  pgScene(c,b.gd?{dock:[dock],...pgGd()}:{dock:[dock],right:b.boss?'<span class="warn">強敵</span>':b.rk?`<span>${BEAST_RK[b.rk]}階妖獸</span>`:'',...pgGd('bt')});pgFought=true;
}
const PG_TRIB={raw:1,guard:.55,art:.4,pill:1};
function pgTrib(c){
  const t=TB,L=tribL(),box=c.querySelector('.bstat'),[l1,b1,l2,b2]=box.children[0].children,grid=c.querySelector('.bgrid'),est=+(c.querySelector('.intent').textContent.match(/威力約(\d+)/)?.[1]||0),pick=document.createElement('div');
  const B=[...grid.children];pick.className='pick'+(B.length>4?' two':'');
  const hg=has('hus')?pqGrade(pqBestKey('hus')):0,heal=has('heal')?Math.round(35*PQM[pqGrade(pqBestKey('heal'))]):0;
  for(const x of B){const k=x.dataset.id,f=k==='hus'?[.5,.5,.3,.1][hg]:k.startsWith('t:')?.6:PG_TRIB[k]??1,d=Math.round(est*f),hp=k==='pill'?Math.min(tribMaxHp(),t.hp+heal):t.hp;
    if(!x.disabled)x.insertAdjacentHTML('beforeend',`<em class="warn">約 −${d}</em>`);
    if(!x.disabled&&d*1.1>=hp)x.querySelector('small').insertAdjacentHTML('beforeend','<span class="warn">・可能撐不住</span>')}
  // 傷得輕的放上面，硬抗放最後
  const dmg=x=>+(x.querySelector('em')?.textContent.match(/\d+/)?.[0]??1e6);
  pick.append(...B.filter(x=>x.dataset.id!=='raw').sort((a,b)=>(a.disabled-b.disabled)||dmg(b)-dmg(a)),B.find(x=>x.dataset.id==='raw'));
  l1.textContent=`肉身 ${Math.round(t.hp)}／${tribMaxHp()}`;
  box.replaceWith(pgEl(`<div class="pg-pips">${L.map((_,i)=>`<i class="${i<t.n?'on':i===t.n?'now':''}"></i>`).join('')}</div>`));
  pgLast2(c.querySelector('.blog'),2).after(pgStats(pgPair(l1,b1),pgPair(l2,b2)));grid.remove();
  pgScene(c,{dock:[pick],right:`<span>已扛過 ${t.n}／${L.length}</span>`,art:pgRealmArt(),fx:'fx_thunder'});pgFought=true;
}
function pgBreak(c,row){
  const h=c.querySelector('h3');h.childNodes[0].textContent=h.textContent.replace(/^衝關之前・/,'');
  const ps=[...c.querySelectorAll(':scope>p')].filter(p=>p.querySelector('b.gold')&&/%/.test(p.querySelector('b.gold').textContent)&&/font-size/.test(p.getAttribute('style')||''));
  const L=ps.flatMap(p=>[...p.querySelectorAll('b.gold')].map(b=>[b.previousSibling.textContent.replace(/[：｜\s]/g,'').replace(/^當前/,''),b.textContent]));
  if(L.length){ps[0].replaceWith(pgEl(`<div class="pg-odds${L.length>1?' two':''}">${L.map(([a,b])=>`<div><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join('')}</div>`));ps.slice(1).forEach(p=>p.remove())}
  pgMain(row,row.querySelector('[data-m=btgo]'));const pk=c.querySelector('.gdpk');
  if(pk){const go=row.querySelector('[data-m=btgo]');go.innerHTML=`<b>開始衝關</b><small>${go.textContent==='開始衝關'?rn(S.realm+1):go.textContent.replace(/・.*/,'')}</small>`;pk.append(go)}
  pgScene(c,{dock:[pk,row],y:pgSay,right:`<span>${rn()}${R().st[S.stage]}</span>`,art:pgRealmArt(),fx:'fx_vortex'});c.querySelector('.pg-art').classList.add('vx');
}

/* 開始前的說明：各品級並排，材料一列一項 */
const pgLi2=(a,b,k='')=>pgEl(`<div class="pg-li"><span>${a}</span><span class="${k}">${b}</span></div>`);
const pgGrades=L=>{const n=Math.max(...L.map(x=>x[2].length))>9&&L.length>3?2:L.length;return pgEl(`<div class="pg-q4 n${n}">${L.map(([i,t,d,s])=>`<div><span>${t}</span>${s?`<small>${s}</small>`:''}<small>${esc(d)}</small></div>`).join('')}</div>`)};
function pgPrep(c){
  const w=c.querySelector('.dkx,.fux'),row=w.querySelector('.row'),h=w.querySelector('h3'),go=row.querySelector('.go'),mat=([k,n])=>pgLi2(esc(ITEMS[k].n),`${S.bag[k]||0}／${n}`,(S.bag[k]||0)<n?'warn':'');
  let L;
  if(w.classList.contains('dkx')){
    const r=RECIPES[+go.dataset.id],b=dkBoost(r);
    L=[pgEl('<p>按住升火，放開降溫，讓白線停在綠區。</p>'),pgGrades([1,2,3,4].map(g=>[dkPill(r.id,g),PQN[g],dkEffShort(r.id,g),`穩定 ${[40,63,80,92][g-1]}%`])),...Object.entries(r.mat).map(mat),pgLi2('綠區・耗時',`${b>0?`加寬 ${b*2}`:b<0?`<b class="warn">縮窄 ${-b*2}</b>`:'標準'}・一個月`),pgEl('<p class="small">開始就扣材料；穩定不到 40% 會炸爐，中途離開照現況結算。</p>')];
  }else{
    const id=go.dataset.id,t=TAL.find(z=>z.id===id),b=fuBonus(t),pw=FUPOW[FUMAP[id]];
    L=[pgEl('<p>從金色圓點按下，沿虛線描到菱形再抬手。畫歪只重畫這一筆，每次扣 4 分；重畫整張，已扣的分不退。</p>'),pgGrades([1,2,3].map(g=>[fuIcon(id,'sm'),['下品','中品','上品'][g-1],pw[g-1],`${[55,75,90][g-1]} 分以上`])),...[[GPAPER[t.g],1],['ink',1]].map(mat),pgLi2('一次成符',`${GYIELD[t.g]} 張・一個月`)];
    if(b)L.push(pgLi2(b>0?'符道造詣':'符道尚淺（或帶傷）',`成績 ${b>0?'+':'−'}${Math.abs(b)} 分`,b>0?'gtxt':'warn'));
    L.push(pgEl('<p class="small">開始就扣材料；不到 55 分符紙燃成灰燼，中途離開以已畫的筆數結算。</p>'));
  }
  w.replaceChildren(h,...L,row);pgAsk(c);
}
// 控火、描符進行中：元件與監聽都沿用，只移動位置
function pgPlayBox(c,root,...base){
  $('modal').classList.add('pg');c.classList.add('pg','pg-play');const f=document.createElement('div');f.className='pg-base';f.append(...base);root.append(f);
}
function pgFire(c){
  const x=$('dkx'),q=s=>x.querySelector(s),st=q('.dkstats'),sc=q('.dkscale'),two=pgEl('<div class="pg-two"><div>剩餘（秒）</div><div>穩定（秒）</div></div>'),nx=$('dknext'),tmp=$('dktmp');
  two.children[0].append($('dktime'));two.children[1].append($('dkst'));st.replaceWith(two);
  two.after(sc);sc.replaceChild(tmp,nx);q('.dktrack').after(nx);
  pgPlayBox(c,x,$('dkfire'),q('.row'));
  const s=$('dkscene');s.style.setProperty('--stove',Math.max(.8,Math.min(1.9,s.clientHeight/175,s.clientWidth/190)));
}
function pgDraw(c){
  const x=$('fux'),mid=document.createElement('div');mid.className='pg-mid';x.querySelector('.fuhead').after(pgEl('<div class="pg-pips ink"></div>'),mid);mid.append($('fupaper'));
  pgPlayBox(c,x,x.querySelector('.row'));pgPips();
}
function pgPips(){const e=document.querySelector('#fux .pg-pips'),D=S?.drawing;if(e&&D&&FUS.d)e.innerHTML=FUS.d.strokes.map((_,i)=>`<i class="${i<D.sc.length?'on':i===D.sc.length?'now':''}"></i>`).join('')}
{const f=fuRender;fuRender=function(){f();pgPips()}}

function pgDeath(c){
  const ps=[...c.querySelectorAll(':scope>p:not(.mark)')],mk=c.querySelector('.mark');
  if(ps[0])ps[0].textContent=ps[0].textContent.replace(/，享年\d+歲/,'');
  if(ps[1]){ps[1].textContent=ps[1].textContent.replace(/^一生衝關失敗\d+次，/,'');ps[1].className='small'}
  (ps[1]||ps[0]||c.querySelector('h3')).after(pgEl(`<div class="pg-gain"><div><span>享年</span><b>${Math.floor(S.age/12)} 歲</b></div><div><span>衝關失敗</span><b>${S.fails||0} 次</b></div></div>`));
  if(mk)mk.className=S.mark?.k?'pg-mark':'small';
  pgScene(c,{dock:[pgLast(c)],right:`<span>第 ${S.gen||1} 世</span>`});c.classList.add('gone');
  if(pgFought){pgFought=false;pgLock=Date.now()}
}
function pgAct(c,q,row){
  if(q('.bgrid [data-m=ba]')&&BT){pgBattle(c);return true}
  if(q('.bgrid [data-m=tb]')&&TB){pgTrib(c);return true}
  if(pgFought){pgFought=false;pgLock=Date.now()}
  if(q('[data-m=btgo]')&&row){pgBreak(c,row);return true}
  if(q('#dkx.dkplay')){pgFire(c);return true}
  if(q('#fux.fuplay')){pgDraw(c);return true}
  if(q('[data-m=dkgo],[data-m=fugo]')&&q('.dkx,.fux')){pgPrep(c);return true}
  return false;
}
// 打完最後一下，結果頁的主要按鈕剛好在攻擊的位置：擋掉連按的那一下
$('card').addEventListener('click',e=>{if(e.isTrusted&&Date.now()-pgLock<450&&e.target.closest('.pg-dock,.row')){e.stopImmediatePropagation();e.preventDefault()}},true);
// 開場頁或重新載入時接續的視窗，在這些樣式就緒之前就打開了，補排一次
queueMicrotask(()=>pgDress($('card').innerHTML));
