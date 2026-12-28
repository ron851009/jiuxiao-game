/* ===== V17.6.51 第六批：戰鬥、渡劫、衝關、手動控火、手動描符、坐化 =====
   只重排版面，按鈕與數值仍由原函式產生。戰鬥的攻擊、鬥技、防禦固定在底部，道具用完也不會移位 */
let pgLock=0,pgFought=false;
const pgPair=(sp,b,w='')=>{const m=sp.textContent.trim().match(/^(.*?)[\s・]*(\d[\d ／/%.]*)$/)||[0,sp.textContent,''],d=pgEl(`<div class="${w}"><div><span>${esc(m[1].replace(/（強敵）/,''))}</span><b>${esc(m[2])}</b></div></div>`);if(b)d.append(b);return d};
const pgStats=(...L)=>{const d=document.createElement('div');d.className='pg-st';d.append(...L);return d};
const pgLast2=(log,n)=>{const P=[...log.children];P.slice(0,Math.max(0,P.length-n)).forEach(p=>p.remove());return log};

// 只重新排列 renderBattle 產生的實際按鈕。分類、戰報和返回不經過 battleAct。
const btIcon=k=>`<svg aria-hidden="true" viewBox="0 0 96 96"><use href="#du-${k}"/></svg>`;
function btSheet(c,dock,views){
  const panel=pgEl('<section class="du-sheet" role="dialog" aria-labelledby="du-title" hidden><header><b id="du-title"></b><button type="button">返回戰鬥</button></header></section>');
  const back=panel.querySelector('button'),title=panel.querySelector('b');
  let opener=null,view=null;
  for(const [k,[label,nodes]] of Object.entries(views)){
    if(!nodes.length)continue;
    const wrap=pgEl('<div class="du-view" hidden></div>');
    wrap.append(...nodes);panel.append(wrap);
    const trigger=dock.querySelector('[data-du="'+k+'"]');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.onclick=()=>{
      opener=trigger;view=wrap;title.textContent=label;
      if(k==='log'&&!wrap.querySelector('.blog').childElementCount){
        const b=BT;
        wrap.querySelector('.blog').replaceChildren(...b.log.map(x=>{
          const p=document.createElement('p');p.textContent=x;
          if(b.ally&&x.startsWith(b.ally.n))p.className='gold';
          return p;
        }));
      }
      wrap.hidden=false;panel.hidden=false;dock.inert=true;
      wrap.scrollTop=k==='log'?wrap.scrollHeight:0;
      back.focus({preventScroll:true});
    };
  }
  back.onclick=()=>{
    panel.hidden=true;view.hidden=true;dock.inert=false;
    opener.focus({preventScroll:true});
  };
  panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back.click()}};
  c.append(panel);
}
function pgBattle(c){
  // 讀取舊戰局時可能沒有顯示過事件頁。傷勢於離開戰鬥後才結算。
  pgInj=BT.injBefore??S.inj??0;pgInjS=curEv;
  const b=BT,grid=c.querySelector('.bgrid'),B=[...grid.children];
  const takeBtn=k=>B.find(x=>x.dataset.id===k),group=k=>B.filter(x=>x.dataset.id.startsWith(k+':'));
  const gd=b.gd?.id,art=pgGd('bt'),stun=b.stun>0,k=stun?'stun':b.intent.k;
  const warn=k==='smash'||k==='charge',rec=k==='smash'?'def':'atk';
  const hints={charge:'建議攻擊，本回合敵人只蓄力',smash:'建議防禦，減少受到的傷害',guard:'建議攻擊，對方本回合減傷一半',stun:'建議攻擊，對方無法行動',rage:'建議攻擊，留意反擊傷害'};
  const intent={atk:'即將進攻',charge:'蓄力（下回合重擊）',smash:'本回合重擊將至',guard:'正在防守',rage:'猛烈進攻',stun:'困敵陣鎮住對方'}[k]||'留意對方';
  const loc=gd?gdP(gd).n+' ／ '+gdTag(gd):curArea?.n||'對戰';
  const tag=b.boss?'強敵':b.rk?BEAST_RK[b.rk]+'階妖獸':'';
  const gauge=(t,x,m,color)=>`<div class="du-stat ${color}"><div><span>${t}</span><b>${Math.round(x)} / ${m}</b></div><i><i style="width:${clamp(x/m*100,0,100)}%"></i></i></div>`;
  const dock=pgEl('<div class="pg-bt"></div>');
  const {say}=pgScene(c,{dock:[dock],...art});
  c.classList.add('duel');
  const stage=pgEl('<div class="du-stage"></div>'),hd=c.querySelector('.pg-hd');
  if(gd)stage.style.setProperty('--du-face',GD_FACE[gd]||.18);
  c.insertBefore(stage,say);stage.append(c.querySelector('.pg-art'),hd,say);
  hd.innerHTML=`<div><span>${esc(loc)}</span><b>第 ${(b.turn||0)+1} 回合</b></div>
    <div><h2>${esc(b.name)}</h2><strong>${tag}</strong></div>${gauge(fk().hp,b.ehp,b.emhp||100,'foe')}`;
  const report=pgEl('<div class="du-report"></div>');
  const note=c.querySelector('.intent');
  report.append(note);
  if(b.ally)report.append(c.querySelector('.small.gold'));
  const log=c.querySelector('.blog');
  log.replaceChildren();
  report.append(log);
  const status=[['困敵陣',b.stun],['殺陣',b.sha],['守陣',b.shou],['隱匿陣',b.yin]].filter(([,n])=>n>0);
  const active=status.length>0;
  const desc=hints[k]||(b.mp>=30?'建議攻擊，也可使用鬥技':'建議攻擊，不耗靈力');
  say.innerHTML=`<div class="du-intent${warn?' danger':''}" role="status"><div><b>${intent}</b><span>敵方意圖</span></div><small>${stun?'建議攻擊，對方被困'+b.stun+'回合':desc}</small></div>
    <div class="du-self"><div><b>自身</b><span>${b.ally?'同行・'+esc(b.ally.n)+'　':''}${rn()}${R().st[S.stage]}</span></div>
    <div>${gauge('生命',b.hp,100,'hp')}${gauge('靈力',b.mp,b.mmp||100,'mp')}</div></div>`;
  const actions=['atk','skill','def'].map(takeBtn),pet=takeBtn('pet'),gx=takeBtn('gx'),pill=takeBtn('pill'),fu=group('t'),pan=group('z');
  const quick=takeBtn('quick'),out=['flee','dun','yield'].map(takeBtn).filter(Boolean);
  const views={log:['戰報',[report]],pet:['靈寵出擊',pet?[pet]:[]],gx:['守關技',gx?[gx]:[]],pill:['服用丹藥',pill?[pill]:[]],talisman:['祭出符籙',fu],pan:['布置陣法',pan],flee:['撤退與脫身',out.length>1?out:[]]};
  const skillName=actions[1].querySelector('b').textContent;
  const strong=actions[1].querySelector('small').textContent.includes('相剋');
  const tools=(key,name,sub,off=false)=>`<button type="button" data-du="${key}" ${off?'disabled':''}><i>${btIcon(key==="panStatus"?"pan":key)}</i><span><b>${name}</b><small>${sub}</small></span></button>`;
  const companion=actPet(),petLabel=companion?esc(petN(companion)):'靈寵';
  let support='';
  if(pet||b.petUsed)support+=tools('pet',petLabel+'・靈寵',b.petUsed?'本戰已出擊':'每戰一次・可出擊',!!b.petUsed);
  if(active){
    const [[name,left]]=status;
    const remain=status.map(([label,n])=>label+' '+n+' 回合').join('、');
    support+=tools('pan',status.length===1?name+'運轉中':status.length+' 陣運轉中',status.length===1?'剩 '+left+' 回合':status.map(([label,n])=>label[0]+n).join('・')+' 回合');
    views.pan[1].unshift(pgEl('<p class="gold">'+remain+'。'+(pan.length?'選擇要布置的陣法。':'已無可用陣盤。')+'</p>'));
  }
  const qty=xs=>xs.reduce((n,x)=>n+S.bag[x.dataset.id.slice(2)],0);
  // 只記本戰出現過的類別。點擊仍由現有可用動作決定，運轉中從上排查看陣法。
  const slots=b.toolSlots??={};
  function slot(key,name,count,unit,running=false){
    if(count||running)slots[key]=true;
    if(!slots[key])return '';
    const sub=running?'運轉中':count?count+' '+unit:'已用盡';
    return tools(running?'panStatus':key,name,sub,running||!count);
  }
  const kit=slot('pill','丹藥',pill?pqCount('heal'):0,'顆')+slot('talisman','符籙',qty(fu),'張')+
    slot('pan','陣盤',active?0:qty(pan),'面',active)+(gd?tools('gx','守關技',gx?'每戰一次':'本戰已用',!gx):'');
  dock.innerHTML=`<button type="button" class="du-line" data-du="log"><b>${b.turn?"上回戰報":"戰報"}</b><span>${esc(b.log.at(-1)||'查看戰況')}</span><em>展開 〉</em></button>
    <div class="du-aid">${support||`<span>${quick?'首回合可選速戰速決':'防禦可減傷六成，並回復 20 靈力'}</span>`}</div>
    <div class="main"></div><div class="its">${kit||'<span>本回合沒有其他道具</span>'}</div><div class="esc"></div>`;
  // 按鈕保留原 data-m、data-id 與 disabled。原有重擊提示也用文字標出。
  actions.forEach((x,i)=>{
    const id=x.dataset.id;
    x.classList.toggle('go',id===rec);
    if(id===rec)x.setAttribute('aria-description','本回合建議');
    const label=['攻擊','鬥技','防禦'][i],cost=['不耗靈力',strong?'耗30靈力・相剋':'耗 30 靈力','減傷六成・回20靈力'][i];
    x.innerHTML=`<i>${btIcon(id)}</i><b>${label}</b><small>${cost}</small>`;
    if(i===1)x.querySelector('b').insertAdjacentHTML('beforeend','<span>'+esc(skillName)+'</span>');
    dock.querySelector('.main').append(x);
  });
  const last=dock.querySelector('.esc');
  if(out.length>1)last.innerHTML=`<button type="button" data-du="flee">${btIcon('flee')}撤退／脫身 〉</button>`;
  else if(out.length){const x=out[0];x.insertAdjacentHTML('afterbegin',btIcon('flee'));last.append(x)}
  if(quick){
    // 說明留在速戰按鈕外，點說明不會直接結算。
    const quickNote=quick.querySelector('small');
    quickNote.id='du-quick-note';quickNote.textContent=quickNote.textContent.replace('・','\n');
    quick.setAttribute('aria-describedby',quickNote.id);
    quick.querySelector('b').insertAdjacentHTML('afterbegin',btIcon('quick'));
    last.append(quick,quickNote);
  }
  else last.append(pgEl('<span>每回合回復 8 靈力</span>'));
  btSheet(c,dock,views);pgFought=true;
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
