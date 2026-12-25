/* ===== V17.6.79：封面（加到主畫面教學）與備份提醒 =====
   打開遊戲先看到封面，按「進入遊戲」才進去；備份提醒只在首頁閒著的時候出現，不打斷事件、戰鬥與其他視窗。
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
  return `<section class="cv-tip"><b>${apart?'加到主畫面更好玩':'先加到主畫面，再開始玩'}</b><p>全螢幕遊玩，存檔也較不易被清除。</p>
    <ol>${L.map(([i,t])=>`<li>${i==='app'?'<img src="./icon-192.png" alt="">':tipIc(i)}<span>${t}</span></li>`).join('')}</ol>
    ${apart?`<p class="r">${ios?'主畫面版':'那一邊'}和這裡的存檔是分開的：先匯出存檔碼，再到${ios?'主畫面版':'那一邊'}按「已有存檔？匯入」貼上。</p>`:ios||app?'<p class="r">主畫面版和瀏覽器的存檔是分開的，先加好再開始，就不用搬存檔。</p>':''}
    <div>${apart?'<button type="button" data-cv="code">先匯出存檔碼</button>':''}<button type="button" data-cv="no">不再提示</button></div></section>`;
}
function coverShow(os=tipApp()||TIPV.get('home')?'':tipOS(),app=tipInApp()){
  $('cover')?.remove();
  const e=document.createElement('dialog');e.id='cover';e.setAttribute('aria-label','九霄修仙錄');
  e.innerHTML=`<div class="cv-in"><header><h1>九霄修仙錄</h1><p>${S&&!creating?`${esc(S.name)}・${rn()}${R().st[S.stage]}${S.dead?'・已坐化':''}`:'一介凡人，問道九霄'}</p></header>${os?coverTip(os,app):''}
    <footer><button type="button" class="go" data-cv="go">進入遊戲</button><small>${esc(h2VerNo())}</small></footer></div>`;
  e.addEventListener('cancel',x=>x.preventDefault());
  e.onclick=x=>{const k=x.target.closest('[data-cv]')?.dataset.cv;if(!k)return;
    if(k==='no'){TIPV.set('home',1);e.querySelector('.cv-tip').remove();return}
    e.close();e.remove();tipAt=Date.now()-TIP_GAP+3e3;if(k==='code')tipExport()};
  document.body.append(e);e.showModal();e.querySelector('.go').focus({preventScroll:true});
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
