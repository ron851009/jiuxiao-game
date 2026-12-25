const DKS={active:false};
const dkBoost=r=>clamp(Math.round((alchRate(r)-55)/4),-4,8)+fuseB('dk');
function dkPhases(id,b){return DKR[id].ph.map(([n,l,h])=>[n,clamp(l-b,0,100),clamp(h+b,0,100)])}
const dkRank=rt=>rt>=.92?4:rt>=.80?3:rt>=.63?2:rt>=.40?1:0;
function dkPill(id,g,big){const d=DKR[id];return `<span class="dkpill${big?' big':''}" data-pattern="${d.pt}" data-g="${g||0}" style="--essence:${d.c}">${d.mk}</span>`}
function dkEffShort(id,g){
  const m=PQM[g];
  if(id==='qi'||id==='pei'||id==='nyd'||id==='yyd')return `修為 +${Math.round((ITEMS[id].xw||0)*m)}`;
  if(id==='heal')return `傷勢減 ${{1:4,2:6,3:8,4:12}[g]} 個月`;
  if(id==='calm')return `衝關突破 +${Math.round(8*m)}%，壓心魔、防反噬`;
  if(id==='zjd')return `${rn(2)} +${Math.round(20*m)}%（連服遞減）`;
  if(id==='jcd')return `${rn(3)} +${Math.round(15*m)}%，提升${rn(3)}品質`;
  if(id==='dhd')return `${rn(4)}心魔關 +${Math.round(15*m)}%`;
  return (ITEMS[pqKey(id,g)].d||'').replace(/^[^。]*適用。/,'');
}
function dkOpen(i){
  i=+i;const r=RECIPES[i];if(!r||rLock(r))return alchModal();
  const id=r.id,b=dkBoost(r),ok=hasMat(r);
  const ml=matHtml(r.mat);
  const ef=[1,2,3,4].map(g=>`<li>${dkPill(id,g)}<div><b>${PQN[g]}</b>：${dkEffShort(id,g)}</div></li>`).join('');
  modal(`<div class="dkx"><h3>手動控火・${ITEMS[id].n}</h3>
  <p class="small">按住升火、放開降溫，讓白線停在綠區（&lt;40% 炸爐；40/63/80/92% 分別成下／中／上／極品）。</p>
  <p class="small">材料：${ml}・耗時一月・綠區${b>0?`加寬 ${b*2}`:b<0?`縮窄 ${-b*2}`:'標準'}（開始即扣料，中途離開照現況結算）。</p>
  <ul class="dkeff">${ef}</ul>
  <div class="row"><button data-m="alch">取消</button><button class="go" data-m="dkgo" data-id="${i}" ${ok?'':'disabled'}>${ok?'開始煉丹':'材料不足'}</button></div></div>`);
}
let dkStarting=0;
function dkStart(i){
  i=+i;const r=RECIPES[i];if(!r||rLock(r)||!hasMat(r)||DKS.active)return;
  notes=[];for(const [k,n] of Object.entries(r.mat))take(k,n);
  let pm;dkStarting=1;try{pm=passMonth()}finally{dkStarting=0}if(!pm)return;
  S.alch.xp+=inS('baihua')?2:1;const b=dkBoost(r);
  S.brewing={i,id:r.id,b,dur:DKR[r.id].dur,st:0,el:0,lv:alchLv()};save();
  dkPlay();
}
function dkPlay(){
  const B=S.brewing,d=DKR[B.id],ph=dkPhases(B.id,B.b);
  modal(`<div class="dkx dkplay" id="dkx"><div class="dkhead"><b>${ITEMS[B.id].n}</b><span id="dkph"></span></div>
  <div class="dkscene" id="dkscene"><div class="dkstove"><div class="dklid"></div><div class="dkpot">丹</div><div class="dkfire"></div></div><div class="dkpd" id="dkpd"></div></div>
  <div class="dkstats"><span id="dktmp"></span><span>剩餘 <b id="dktime"></b> 秒・穩定 <b id="dkst"></b> 秒</span></div>
  <div class="dktrack"><div class="dkband" id="dkband"></div><div class="dkneedle" id="dkneedle"></div></div>
  <div class="dkscale"><span>低溫</span><span id="dknext"></span><span>高溫</span></div>
  <button type="button" class="dkfirebtn" id="dkfire">按住升火</button>
  <div class="row"><button data-m="dkquit">放棄這爐</button></div></div>`);
  Object.assign(DKS,{active:true,held:false,ptr:null,heat:d.init,el:B.el||0,st:B.st||0,prev:0,lastSave:0,ph,dur:B.dur});
  const fire=$('dkfire'),root=$('dkx');DKS.root=root;
  const rel=()=>{DKS.held=false;DKS.ptr=null;fire.classList.remove('held')};
  fire.addEventListener('pointerdown',e=>{if(!DKS.active||DKS.ptr!==null||e.button!==0)return;e.preventDefault();DKS.ptr=e.pointerId;try{fire.setPointerCapture(e.pointerId)}catch{};DKS.held=true;fire.classList.add('held')});
  for(const t of ['pointerup','pointercancel','lostpointercapture'])fire.addEventListener(t,e=>{if(e.pointerId===DKS.ptr)rel()});
  root.addEventListener('contextmenu',e=>e.preventDefault());root.addEventListener('selectstart',e=>e.preventDefault());
  DKS.kd=e=>{if(!DKS.active||e.code!=='Space')return;e.preventDefault();if(!e.repeat&&DKS.ptr===null){DKS.held=true;fire.classList.add('held')}};
  DKS.ku=e=>{if(!DKS.active||e.code!=='Space')return;e.preventDefault();if(DKS.ptr===null)rel()};
  DKS.vis=()=>{rel();DKS.prev=0};DKS.rel=rel;
  window.addEventListener('keydown',DKS.kd);window.addEventListener('keyup',DKS.ku);window.addEventListener('blur',DKS.vis);document.addEventListener('visibilitychange',DKS.vis);
  dkDraw();requestAnimationFrame(dkFrame);
}
function dkPi(at){const n=DKS.ph.length;return Math.min(n-1,Math.floor(at*n/DKS.dur))}
function dkDraw(){
  const p=DKS.ph[dkPi(DKS.el)],pi=dkPi(DKS.el),nx=DKS.ph[pi+1],until=DKS.dur*(pi+1)/DKS.ph.length-DKS.el;
  $('dkph').textContent=`${p[0]}・${pi+1}/${DKS.ph.length}`;
  $('dktime').textContent=Math.max(0,DKS.dur-DKS.el).toFixed(1);$('dkst').textContent=DKS.st.toFixed(1);
  {const e=$('dktmp'),low=DKS.heat<p[1],hi=DKS.heat>p[2];e.textContent=low?'火候偏低，按住升火':hi?'火候偏高，放開降溫':'火候正好';e.className=low||hi?'warn':'gtxt'}
  $('dknext').textContent=nx?`約 ${Math.max(0,Math.ceil(until))} 秒後轉入「${nx[0]}」`:'維持火候直到出爐';
  const bd=$('dkband');bd.style.left=p[1]+'%';bd.style.width=(p[2]-p[1])+'%';$('dkneedle').style.left=DKS.heat+'%';
  const sc=$('dkscene');sc.style.setProperty('--glow',DKS.heat/120);sc.style.setProperty('--flame',.42+DKS.heat/125);
}
function dkFrame(now){
  if(!DKS.active)return;
  if(!DKS.root.isConnected){dkEnd('left');return}
  if(document.hidden){DKS.prev=0;requestAnimationFrame(dkFrame);return}
  const dt=DKS.prev?Math.min(.08,(now-DKS.prev)/1000,DKS.dur-DKS.el):0;DKS.prev=now;
  const p=DKS.ph[dkPi(DKS.el+dt/2)];
  DKS.heat=Math.min(100,Math.max(0,DKS.heat+dt*(DKS.held?42:-30)));
  if(DKS.heat>=p[1]&&DKS.heat<=p[2])DKS.st+=dt;
  DKS.el+=dt;
  if(now-DKS.lastSave>800&&S.brewing){S.brewing.st=DKS.st;S.brewing.el=DKS.el;save();DKS.lastSave=now}
  if(DKS.el>=DKS.dur){dkEnd('done');return}
  dkDraw();requestAnimationFrame(dkFrame);
}
function dkCleanup(){DKS.active=false;window.removeEventListener('keydown',DKS.kd);window.removeEventListener('keyup',DKS.ku);window.removeEventListener('blur',DKS.vis);document.removeEventListener('visibilitychange',DKS.vis)}
/* 結算：依 S.brewing 記下的穩定秒數，沒煉完的時間算失手 */
function dkSettle(why){
  const B=S.brewing;if(!B)return null;delete S.brewing;
  const r=RECIPES[B.i]||RECIPES.find(x=>x.id===B.id),rt=Math.min(1,(B.st||0)/B.dur),g=dkRank(rt),before=alchLv();
  let t,k;
  S.alch.xp+=inS('baihua')?2:1;
  if(g){give(pqKey(B.id,g));(S.cnt??={}).brew=(S.cnt.brew||0)+1;t=`手動控火，穩定率 ${Math.round(rt*100)}%，成丹：${ITEMS[pqKey(B.id,g)].n}。`;k='gold';t+=awaken('alch',.04,true)}
  else{S.alch.dregs=(S.alch.dregs||0)+1;t=`手動控火，穩定率 ${Math.round(rt*100)}%，火候失控，炸爐了，材料盡毀。收集到 1 份靈藥渣。`;k='red';if(Math.random()<.3){wound(2);t+='你被爐火灼傷。'}}
  if(alchLv()>before){t+=`丹道精進，晉為${ATITLE[alchLv()]}！`;k='gold'}
  dkRec({a:'man',id:B.id,ok:!!g,g,n:g?1:0,rt:Math.round(rt*100),hurt:/灼傷/.test(t),why:why||''});
  log(`煉丹一月：${t}`,k);save();
  return {id:B.id,i:B.i,g,rt,t};
}
function dkEnd(why){
  if(DKS.active){DKS.rel&&DKS.rel();if(S.brewing){S.brewing.st=DKS.st;S.brewing.el=DKS.el}}
  dkCleanup();const R=dkSettle(why==='quit'?'quit':why==='left'?'left':'');if(!R)return;render();
  if(why==='left')return; /* 視窗被別的畫面取代：結果已寫進紀事 */
  dkResult(R,why==='quit'?'你中途撤了火。':'');
}
function dkResult(R,pre){
  const r=RECIPES[R.i];const again=r&&!rLock(r)&&hasMat(r);
  modal(`<div class="dkx"><h3>${R.g?'開爐成丹':'炸爐'}</h3><div class="dkscene res" data-g="${R.g}">${R.g?dkPill(R.id,R.g,1):'<div class="dkboom">✕</div>'}</div>
  <p>${pre?pre+'<br>':''}${esc(R.t)}</p>
  <div class="row"><button data-m="alch">回丹房</button>${again?`<button class="go" data-m="dkman" data-id="${R.i}">再煉一爐</button>`:''}</div></div>`);
}
/* 丹房清單：每張可煉的丹方旁多一個「手動控火」 */
{const am=alchModal;alchModal=function(){am();$('card').querySelectorAll('button[data-m="brew"]').forEach(btn=>{const w=document.createElement('span');w.className='dkbtns';btn.replaceWith(w);w.append(btn);const m=document.createElement('button');m.dataset.m='dkman';m.dataset.id=btn.dataset.i;m.textContent='手動控火';m.disabled=btn.disabled;if(!btn.disabled)m.className='craft-ready';w.append(m)})}}
Object.assign(OH,{dkman:id=>dkOpen(id),dkgo:id=>dkStart(id),dkquit:()=>dkEnd('quit'),alch:()=>alchModal()});
/* 九陽續髓丹：只在奇藥救親奪得蠱母後出現，只能親手控火 */
const cureRecipeOn=()=>{const f=S?.fate;return !!(f&&f.id==='cure'&&f.gumuGot&&!f.done&&!f.aheDead)};
{const am2=alchModal;alchModal=function(){if(RECIPES[alSel]?.cure&&!cureRecipeOn())alSel=0;am2();const ci=RECIPES.findIndex(r=>r.cure);if(!cureRecipeOn())$('card').querySelector(`button[data-m="alsel"][data-id="${ci}"]`)?.remove();if(RECIPES[alSel]?.cure){$('card').querySelectorAll('button[data-m="brew"]').forEach(b=>b.remove());const li=$('card').querySelector('.items li small');li&&li.insertAdjacentHTML('beforeend','<br><b class="gold">此丹只能親手控火。</b>')}}}
{const dr=dkResult;dkResult=function(R,pre){dr(R,pre);if(S?.fate?.id==='cure'&&R&&R.id==='jysd'){fateCheckProgress();save();render()}}}
/* 重新整理時，若有一爐沒煉完，依記錄結算 */
{const rd=render;render=function(){const out=rd.apply(this,arguments);if(S&&!S.dead&&S.brewing&&!DKS.active&&!creating){const R=dkSettle('reload');if(R){rd.apply(this,arguments);setTimeout(()=>dkResult(R,'上次煉丹中途中斷了，依當時的火候結算：'),0)}}return out}}
