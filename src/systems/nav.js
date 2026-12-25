/* ===== V17.6.43：關閉視窗＝回上一頁；點視窗外的空白＝按那個視窗的關閉或返回 =====
   navStack 是玩家一路打開的頁面，navRoot 是出發前的首頁底部選單。
   沒有關閉或返回鈕的視窗（事件、戰鬥、渡劫、創角、二選一…）點空白不會有反應。 */
let navStack=[],navRoot='',navHomed=false,navCur=null,navAt=0,navN=0,navDeep=0;
const navOpen=()=>$('modal').open,navTitle=()=>$('card').querySelector('h3')?.textContent||'';
const navReset=()=>{navStack=[];navRoot='';navHomed=false;navCur=null};
{const m0=modal;modal=function(...A){
  const top=navStack[navStack.length-1],t0=navOpen()?navTitle():null;
  if(t0!==null&&navCur&&navCur===top){top.c=$('card').scrollTop;top.d=$('modal').scrollTop}
  const r=m0.apply(this,A),t=navTitle();
  navN++;navCur=top&&top.t===t?top:null;
  if(t0!==t||!t)navAt=Date.now();
  queueMicrotask(navTidy);
  return r;
}}
// 同時有「返回某頁」與「關閉」時合成一顆，回到實際的上一頁
function navTidy(){
  if(!navOpen())return;
  const row=[...$('card').querySelectorAll('.row')].pop(),x=row?.querySelector('button[data-m=close]');
  if(!x||x.textContent.trim()!=='關閉')return;
  const b=[...row.querySelectorAll('button')].find(e=>/^(org|rlist|qlist|tnlist|wnlist|wtback|rd)$/.test(e.dataset.m)&&/^(返回|回到|回委託板)/.test(e.textContent.trim()));
  if(b){b.remove();x.textContent='返回'}
}
// 登記成「頁面」：重複打開就退回那一頁；同組（百藝四房）互切視為同一層
function navPage(key,fn,o={}){
  return function(...A){
    const k=o.id?key+':'+A[0]:key,n0=navN,own=!navDeep&&!(o.skip&&o.skip());
    navDeep++;let r;
    try{r=fn.apply(this,A)}finally{navDeep--}
    if(!own||navN===n0||!navOpen())return r;
    const i=navStack.findIndex(e=>e.k===k),top=navStack[navStack.length-1],g=typeof o.g==='function'?o.g():o.g;
    if(i>=0)navStack.length=i+1;
    else if(g&&top?.g===g)navStack[navStack.length-1]={k,g};
    else navStack.push({k,g});
    navCur=navStack[navStack.length-1];
    navCur.go=()=>fn.apply(this,A);navCur.t=navTitle();
    navFoot();
    return r;
  };
}
// 新樣式整頁的底部鍵：不是從該選單進來的，就只寫「返回」
function navFoot(){
  const b=$('card').querySelector('.pg-ft [data-m=h2back]');
  if(b&&(navStack.length>1||(navRoot||navHomed)&&navRoot!==b.dataset.id)){if(b.textContent!=='取消')b.textContent='返回';b.dataset.id=''}
}
function navHome(){const k=navRoot;closeModal();navReset();if(k&&h2On&&S&&!S.dead&&!creating&&!S.flee&&!S.pendJ&&!S.jud)h2Show(k)}
function navBack(){
  if(navCur&&navCur===navStack[navStack.length-1])navStack.pop();
  while(S&&!S.dead&&!creating&&!curEv&&navStack.length){
    const e=navStack[navStack.length-1],n=navN;
    navDeep++;
    try{e.go()}catch(err){console.warn(err)}finally{navDeep--}
    if(navN!==n&&navOpen()){
      navCur=e;e.t=navTitle();navFoot();
      const c=e.c||0,d=e.d||0,put=()=>{if(navCur===e){$('card').scrollTop=c;$('modal').scrollTop=d}};
      put();requestAnimationFrame(put);
      return;
    }
    navStack.pop();
  }
  navHome();
}
function navClose(){
  const b=$('card').querySelector('button[data-m=close]');
  if(b&&/^(回洞府|留在洞府)/.test(b.textContent.trim())){closeModal();navReset();return}
  navBack();
}
Object.assign(OH,{
  h2back:k=>{if(!k)return navBack();closeModal();navReset();h2Show(k)},
  svback:()=>creating?creation(inherit,true):navBack()
});
{const P={areaModal:[areaModal,f=>areaModal=f],tourModal:[tourModal,f=>tourModal=f],shopModal:[shopModal,f=>shopModal=f],wtModal:[wtModal,f=>wtModal=f],
  bagModal:[bagModal,f=>bagModal=f],artModal:[artModal,f=>artModal=f],gfModal:[gfModal,f=>gfModal=f],dfModal:[dfModal,f=>dfModal=f],
  orgModal:[orgModal,f=>orgModal=f],boardModal:[boardModal,f=>boardModal=f],shopModal2:[shopModal2,f=>shopModal2=f],turnModal:[turnModal,f=>turnModal=f],caveModal:[caveModal,f=>caveModal=f],sectIntro:[sectIntro,f=>sectIntro=f],
  questModal:[questModal,f=>questModal=f],
  realmTableModal:[realmTableModal,f=>realmTableModal=f],healModal:[healModal,f=>healModal=f],secxModal:[secxModal,f=>secxModal=f],dkLogModal:[dkLogModal,f=>dkLogModal=f]};
 for(const [k,[fn,set]] of Object.entries(P))set(navPage(k,fn));}
alchModal=navPage('alch',alchModal,{g:'craft'});talModal=navPage('tal',talModal,{g:'craft'});qiModal=navPage('qi',qiModal,{g:'craft'});zhenModal=navPage('zhen',zhenModal,{g:'craft'});
{const g=()=>h2On?'people':'';relModal=navPage('relModal',relModal,{g});tnList=navPage('tnList',tnList,{g});wnList=navPage('wnList',wnList,{g})}
relDetail=navPage('rel',relDetail,{id:1});tnDetail=navPage('tn',tnDetail,{id:1});wnDetail=navPage('wn',wnDetail,{id:1});questDetail=navPage('quest',questDetail,{id:1});
pgPeek=navPage('peek',pgPeek,{id:1});matSrc=navPage('matsrc',matSrc);
saveModal=navPage('save',saveModal,{skip:()=>creating});
openFateModal=navPage('fate',openFateModal,{skip:()=>!S?.fate||S.fate.mail});
for(const k of ['me','log','all','talent','ver','hist','life'])H2_GO[k]=navPage('h2'+k,H2_GO[k]);
// 出門、閉關、療傷、突破之後時間已經過了：結果看完直接回主畫面
{const done=(fn,time)=>function(...A){const m=S?.m,s=S;try{return fn.apply(this,A)}finally{if(!time||S!==s||S?.m!==m)navReset()}};
 explore=done(explore);tourGo=done(tourGo);renderEvent=done(renderEvent);showResult=done(showResult);breakThrough=done(breakThrough);
 renderBattle=done(renderBattle);renderTrib=done(renderTrib);deathModal=done(deathModal);creation=done(creation);
 seclude=done(seclude,1);healGo=done(healGo,1)}
// 入宗成功：看完結果直接進宗門選單；已經有宗門就不會再入門一次
for(const m of ['ojoin','oexam']){const f=OH[m];OH[m]=(...A)=>{
  if(m==='ojoin'&&S.org)return orgModal();
  const had=!!S.org,r=f(...A);
  if(!had&&S.org){navReset();navRoot='sect';if(!navOpen())navHome()}
  return r}}
// 視窗真的關掉、沒有接著開下一個，就清掉這一路的紀錄
{const c0=closeModal;closeModal=function(...A){const r=c0.apply(this,A);setTimeout(()=>{if(!navOpen()&&!$('hmodal').open)navReset()});return r}}
document.addEventListener('click',e=>{if(!e.isTrusted||navOpen()||$('hmodal').open)return;navReset();// 從指引彈層進任何頁面：看完直接回首頁，不再跳出彈層
  if(e.target.closest?.('#h2')){navRoot=e.target.closest('[data-h=mq]')||/^(guide|mile|goal)$/.test(h2Open)?'':h2Open;navHomed=!navRoot}},true);
$('hmodal').addEventListener('close',()=>{if(!navOpen()&&navRoot&&!h2Open)navHome()});

/* 點空白：找出這個視窗的關閉或返回鈕，代按一次 */
function navExit(){
  const c=$('card'),q=s=>c.querySelector(s);
  if(!S&&!creating||S?.dead)return null;
  if(creating)return q('[data-m=svback]')||(q('[data-m=imok],[data-m=sldelok]')?q('[data-m=svopen]'):null);
  if(q('#dkx.dkplay,#fux.fuplay,[data-m=ch],[data-m=ba],[data-m=tb],[data-m=fr],[data-m=jd]'))return null;
  return q('[data-m=close]')||q('[data-m=mileok]')||q('[data-m=h2back]')||q('[data-m=svback]')||q('.pg-dock .row [data-m=place],.pg-dock .row [data-m=gdout]')
    ||q(['org','rlist','qlist','tnlist','wnlist','otask','rd','alch','tal','wtback','bagback','svopen','obaob','pcareb','ylback','echoBack','padback','pfreeno','area0'].map(m=>`.row [data-m=${m}],.pick [data-m=${m}]`).join());
}
let navDown=false;
$('modal').addEventListener('pointerdown',e=>{navDown=e.target===$('modal')});
$('modal').addEventListener('click',e=>{
  if(e.target!==$('modal')||!navDown)return;
  navDown=false;
  // 剛跳出來的視窗先擋一下，免得連點時還沒看到就關掉
  if(Date.now()-navAt<(navCur?250:600))return;
  const b=navExit();if(b&&!b.disabled)b.click();
});
