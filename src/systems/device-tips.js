/* ===== V17.6.81：封面（選道途、選存檔、加到主畫面教學）與備份提醒 =====
   打開遊戲先看到封面：自由問道（有存檔先選存檔）、繼續遊戲、匯入存檔；備份提醒只在首頁閒著的時候出現，不打斷事件、戰鬥與其他視窗。
   裝置層級的紀錄放 jx_tip_*，跟存檔分開 */
var COVER_ON=true;
const TIPV={get:k=>{try{return localStorage.getItem('jx_tip_'+k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem('jx_tip_'+k,String(v))}catch{}}};
const TIP_WEEK=7*864e5,TIP_GAP=45e3;
let tipAt=0;
const tipApp=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
const tipOS=(u=navigator.userAgent)=>/iPhone|iPod|iPad/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1?'ios':/Android/.test(u)?'android':'';
const tipInApp=(u=navigator.userAgent)=>/\bLine\/|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/.test(u);
const tipIdle=()=>!!S&&!S.dead&&!creating&&!S.needMode&&!!S.fate&&!S.fate.mail&&!curEv&&!BT&&!TB&&!h2Open&&!document.hidden&&!$('cover')&&!$('modal').open&&!$('hmodal').open&&!document.querySelector('.tip-card');
const tipOff=()=>{document.querySelector('.tip-card')?.remove();tipAt=Date.now()};
// 開存檔頁，直接捲到備份區的匯出
function tipExport(){
  tipOff();saveModal();const t=$('exTx');if(!t)return;
  const c=t.closest('.pg-card')||t;c.classList.add('gold-b');c.scrollIntoView({block:'center'});
}
function tipBak(){
  S.flags.bakR=Math.max(S.flags.bakR||0,S.realm);TIPV.set('bak',Date.now());save();
  const e=pgEl('<section class="tip-card" role="dialog" aria-label="備份提醒"><p>進度只存在這台裝置，建議匯出存檔碼備份，換手機才帶得走。</p><div><button type="button">之後再說</button><button type="button" class="go">立即匯出</button></div></section>');
  const [no,go]=e.querySelectorAll('button');no.onclick=tipOff;go.onclick=tipExport;document.body.append(e);
}
const TIP_IC={share:'<path d="M12 3v12M8 6.500 12 3l4 3.500M7 10H5v11h14V10h-2"/>',add:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',dots:'<circle cx="12" cy="5" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="12" cy="19" r="1.200"/>',web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'};
const tipIc=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${TIP_IC[k]}</svg>`;
/* iPhone 的主畫面版（以及 App 內建瀏覽器）跟這裡的存檔是分開的，所以要在開始玩之前就提示；已經有存檔的，先教匯出 */
function coverTip(os,app){
  const ios=os==='ios',apart=(ios||app)&&!!S&&!creating;
  const L=[...(app?[['web',`先用 ${ios?'Safari':'Chrome'} 開啟這一頁`]]:[]),...(ios?[['share','點「分享」，在畫面下方或「⋯」裡'],['add','往下滑，選「加入主畫面」']]:[['dots','點右上角的選單'],['add','選「加到主畫面」或「安裝應用程式」']]),['app','之後從主畫面的圖示進來玩']];
  return `<b>${apart?'加到主畫面更好玩':'先加到主畫面，再開始玩'}</b><p>全螢幕遊玩，存檔也較不易被清除。</p>
    <ol>${L.map(([i,t])=>`<li>${i==='app'?'<img src="./icon-192.png" alt="">':tipIc(i)}<span>${t}</span></li>`).join('')}</ol>
    ${apart?`<p class="r">${ios?'主畫面版':'那一邊'}和這裡的存檔是分開的：先匯出存檔碼，再到${ios?'主畫面版':'那一邊'}按「匯入存檔」貼上。</p>`:ios||app?'<p class="r">主畫面版和瀏覽器的存檔是分開的，先加好再開始，就不用搬存檔。</p>':''}
    <div class="cv-b">${apart?'<button type="button" data-cv="code">先匯出存檔碼</button>':''}<button type="button" class="go" data-cv="ok">知道了</button></div>`;
}
const cvSlots=()=>{initSlots();return Array.from({length:SLOT_MAX},(_,i)=>i+1).filter(k=>readSlotData(k)).map(k=>[k,readSlotMeta(k)])};
const cvRealm=o=>rnOf(o)+((REALMS[o.realm]||REALMS[0]).st?.[o.stage]||'');
const cvRow=([k,o],b)=>`<li><div><b>${esc(o.name)}</b><em>${cvRealm(o)}</em><small>第${cnNum(o.gen||1)}世・${o.age} 歲・${RACE[o.race]?.[0]||'人族'}${o.dead?'・<i class="r">已坐化</i>':`・${fmtSlotTime(o.ts).slice(5,10)}`}</small></div>${b}</li>`;
// 選存檔：列出每個角色，下面一格創新角色；槽位全滿才需要選一格取代
function coverSlots(rep){
  const L=cvSlots(),full=L.length>=SLOT_MAX;
  return `<b>${rep?'選一格取代':'選擇存檔'}</b>${rep?'<p>舊角色會留到新角色建立完成，才被取代。</p>':''}
    <ul>${L.map(x=>cvRow(x,rep?`<button type="button" class="r" data-cv="rep" data-k="${x[0]}">取代</button>`:`<button type="button" class="go" data-cv="load" data-k="${x[0]}">繼續</button>`)).join('')}
    ${rep?'':`<li class="n"><div><b>＋ 創新角色</b><small${full?' class="r"':''}>${full?`${cnNum(SLOT_MAX)}格都滿了，要選一格取代`:`還有 ${SLOT_MAX-L.length} 格空位`}</small></div><button type="button" data-cv="${full?'full':'new'}">${full?'選一格':'開始'}</button></li>`}</ul>
    <div class="cv-b"><button type="button" data-cv="${rep?'mortal':'free'}">返回</button></div>`;
}
function coverRep(k){
  const o=readSlotData(k),m=readSlotMeta(k);if(!o)return coverSlots();
  return `<b>取代「${esc(m.name)}」？</b><p>${cvRealm(m)}・第${cnNum(m.gen||1)}世・${m.age} 歲</p><p class="r">新角色按下「入山修行」後，這個角色就會被取代，無法復原。想留著，請先複製存檔碼備份。</p>
    <textarea rows="2" readonly aria-label="存檔碼">${enc(JSON.stringify(o))}</textarea>
    <div class="cv-b"><button type="button" data-cv="copy">複製存檔碼</button></div>
    <div class="cv-b"><button type="button" data-cv="full">返回</button><button type="button" class="r" data-cv="new" data-k="${k}">確定取代</button></div>`;
}
function coverShow(os=tipApp()?'':tipOS(),app=tipInApp(),tip=os&&!TIPV.get('home')){
  $('cover')?.remove();
  const has=cvSlots().length>0,on=!!S&&!creating,cr=creating&&has,go=on||cr,e=document.createElement('dialog');
  e.id='cover';e.setAttribute('aria-label','九霄修仙錄');
  e.innerHTML=`<div class="cv-art"><img src="./img/art/cover.webp" alt=""></div>
    <div class="cv-in"><h1>九霄修仙錄</h1><p class="cv-sub">一世修仙<span></span>選擇道途</p>
    <button type="button" class="cv-c${go?'':' go'}" data-cv="free"><span><b>自由問道</b><small>無主線約束，人族入道・三界行旅</small></span></button>
    <div class="cv-c off" aria-disabled="true"><span><b>執念入道</b><small>待開放・敬請期待</small></span></div>
    <div class="cv-b">${go?`<button type="button" class="go" data-cv="go"><b>${on?'繼續遊戲':'繼續創角'}</b><small>${on?`${esc(S.name)}・${rn()}${R().st[S.stage]||''}${S.dead?'・已坐化':''}`:'還沒入山修行'}</small></button>`:''}<button type="button" data-cv="imp">匯入存檔</button></div>
    <p class="cv-v"><span>${esc(h2VerNo())}</span>${os?'<button type="button" data-cv="tip">加到主畫面玩更好 ›</button>':''}</p></div>`;
  const sheet=(h,t='')=>{e.querySelector('.cv-sh')?.remove();if(h)e.append(pgEl(`<div class="cv-sh" data-cv="ok"><section class="cv-st" role="group" data-t="${t}">${h}</section></div>`))};
  // 封面本身馬上關掉，只留一張影像（變黑之前擋住連點）：先整頁淡到全黑，再露出後面，新舊文字不會疊在一起（不支援 popover 的舊系統就直接切換）
  const shut=()=>{
    const g=e.showPopover&&e.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.createElement('div'):null;
    if(g){sheet();g.id='coverOut';g.popover='manual';g.setAttribute('aria-hidden','true');g.append(...e.childNodes)}
    e.close();e.remove();tipAt=Date.now()-TIP_GAP+3e3;
    if(g){document.body.append(g);try{g.showPopover();for(const c of g.children)c.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).finished.then(()=>{g.style.pointerEvents='none'});g.animate([{opacity:1},{opacity:1,offset:.45},{opacity:0}],{duration:600,fill:'forwards'}).finished.finally(()=>g.remove())}catch{g.remove()}}
  };
  const act={
    ok(){if(e.querySelector('.cv-st')?.dataset.t==='tip')TIPV.set('home',1);sheet()},
    tip(){sheet(coverTip(os||'ios',app),'tip')},
    code(){TIPV.set('home',1);shut();tipExport()},
    go:shut,
    free(){sheet(freeRealms(on),'realms');e.querySelector('[data-cv=mortal]').focus({preventScroll:true})},
    returnGate(){if(on&&S.sky?.top&&!S.dead){shut();if(!skyBlocked())threeGate()}},
    mortal(){cvSlots().length?sheet(coverSlots()):shut()},
    full(){sheet(coverSlots(1))},
    rep(k){sheet(coverRep(k))},
    copy(b){const t=e.querySelector('textarea'),ok=()=>{b.textContent='已複製'},no=()=>{t.focus();t.select();b.textContent='請長按上面的文字拷貝'};
      navigator.clipboard?.writeText?navigator.clipboard.writeText(t.value).then(ok,no):no()},
    load(k){
      if(k===curSlot&&on)return shut();
      const o=readSlotData(k);if(!o)return sheet(coverSlots());
      shut();setCurSlot(k);loadSave(o)},
    new(k){
      const t=k||(readSlotData(curSlot)?Array.from({length:SLOT_MAX},(_,i)=>i+1).find(n=>!readSlotData(n)):curSlot);if(!t)return sheet(coverSlots(1));
      shut();setCurSlot(t);clearDraft();closeModal();creating=false;inherit=null;pendW=null;S=null;creation()},
    imp(){
      shut();if(!S){introNext=null;creation()}OH.svopen();
      const t=$('imTx'),c=t?.closest('.pg-card')||t;if(c){c.classList.add('gold-b');c.scrollIntoView({block:'center'})}}
  };
  e.addEventListener('cancel',x=>{x.preventDefault();if(e.querySelector('.cv-sh'))act.ok()});
  e.onclick=x=>{const b=x.target.closest('[data-cv]');if(!b||b.disabled||b.classList.contains('cv-sh')&&x.target!==b)return;const k=b.dataset.cv;act[k]?.(k==='copy'?b:+b.dataset.k||0)};
  document.body.append(e);e.showModal();e.querySelector('.go').focus({preventScroll:true});if(tip)act.tip();
}
// 讀檔後才跳出來的視窗會疊到封面上面，重新把封面放回最上層
{const f=setDialogOpen;setDialogOpen=function(id,open){const r=f.apply(this,arguments),c=$('cover');if(open&&c?.open){c.close();c.showModal()}return r}}
const tipBase=new WeakMap();
function tipTick(){
  if(!S||creating||S.dead){document.querySelector('.tip-card')?.remove();return}
  if(document.hidden)return;
  // 舊存檔沒有紀錄：第一次看到時的境界當起點，不補跳，也不改存檔
  if(S.flags.bakR===undefined&&!tipBase.has(S))tipBase.set(S,S.realm);
  const now=Date.now(),last=+TIPV.get('bak');if(!last||last>now)TIPV.set('bak',now);
  if(!tipIdle()||now-tipAt<TIP_GAP)return;
  if(S.realm>(S.flags.bakR??tipBase.get(S))||last&&now-last>=TIP_WEEK)tipBak();
}
setInterval(tipTick,1000);
if(COVER_ON&&!previewScene)coverShow();
