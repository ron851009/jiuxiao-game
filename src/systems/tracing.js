/* ---------- 符房介面 ---------- */
const FUS={tab:'draw',sel:null,active:false,pick:0};
const fuIcon=(id,sz)=>{const d=FUD[FUMAP[id]];return `<i class="fuic${sz?' '+sz:''}" style="--t:${d.ink}">${FUICON[FUMAP[id]]}</i>`};
const fuBonus=t=>clamp(Math.round((talRate(t)-55)/5),-4,8);
function fuPaperStatic(id){const d=FUD[FUMAP[id]];let h='';for(const st of d.strokes)for(let i=1;i<st.length;i++)h+=fuSeg(st[i-1],st[i],d.ink+'55',false);return h}
function fuSeg(a,b,color,guide){const len=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);return `<span class="${guide?'fuline guide':'fuline'}" style="left:${a[0]/3.2}%;top:${a[1]/3.6}%;width:${len/3.2}%;transform:translateY(-50%) rotate(${ang}rad);${guide?'':`background:${color}`}"></span>`}
talModal=function(){
  const l=talLv(),x=S.tal.xp,nx=TLV[l+1];
  // 玩家沒有自己點開未學會的符時，一律選已學會的（材料夠不夠都可以看）
  if(!FUS.sel||!TAL.some(t=>t.id===FUS.sel)||!FUS.pick&&!S.tal.known.includes(FUS.sel))FUS.sel=(TAL.find(t=>S.tal.known.includes(t.id))||TAL[0]).id;
  const head=`<h3>洞府符房</h3>${craftTabs('t')}<p>${TTITLE[l]}・符道經驗 ${x}${nx?` / ${nx}`:'（已至此版頂點）'}。照符方繪製，每次耗時一個月。</p>${bar(nx?x/nx*100:100,'xpb')}<p class="small">累積：符方 ${S.tal.known.length} / ${TAL.length}・靈紋 ${S.tal.runes.length} 種${hasT('tal')?'・符骨天賦 +15%':''}</p>`;
  const sub=`<div class="futabs"><button data-m="futab" data-id="draw" class="${FUS.tab==='draw'?'on':''}">畫符</button><button data-m="futab" data-id="book" class="${FUS.tab==='book'?'on':''}">符譜</button></div>`;
  let body='';
  if(FUS.tab==='book'){
    body=`<p class="small">十種符的階級、靈紋與三種品級的效果。能不能畫，要看你學會了哪些符方。</p><div class="fubook">${TAL.map(t=>{const pw=FUPOW[FUMAP[t.id]],kn=S.tal.known.includes(t.id);return `<article><div><strong>${itCard(t.id,1)}</strong><small>${GN[t.g]}符方・${t.r.join('・')}｜${FUD[FUMAP[t.id]].effect}${kn?'':'・尚未學會'}</small><p>下品　${pw[0]}<br>中品　${pw[1]}<br>上品　${pw[2]}</p></div></article>`}).join('')}</div>`;
  }else{
    const t=TAL.find(z=>z.id===FUS.sel),kn=S.tal.known.includes(t.id),lowR=S.realm<GREALM[t.g],pp=GPAPER[t.g],okM=has(pp)&&has('ink'),can=kn&&!lowR&&okM;
    const strip=`<div class="fustrip">${TAL.map(z=>`<button data-m="fusel" data-id="${z.id}" class="${z.id===FUS.sel?'on':''}${S.tal.known.includes(z.id)&&S.realm>=GREALM[z.g]&&has(GPAPER[z.g])&&has('ink')?'':' dim'}">${tnm(itGr(z.id),ITEMS[z.id].n)}</button>`).join('')}</div>`;
    const why=!kn?'尚未學會這張符方（往東遊歷結識符師，或在符房摸索新符）':lowR?`靈力不足，需${rn(GREALM[t.g])}期`:!okM?'材料不足':'';
    const own=[3,2,1].map(g=>pqKey(t.id,g)).filter(k=>S.bag[k]>0).map(k=>`${FUG3[pqGrade(k)]}×${S.bag[k]}`).join('、');
    body=`${strip}<div class="fusel"><div class="fuinfo"><b>${itCard(t.id,1)}</b><small>${GN[t.g]}符方・靈紋 ${t.r.join('・')}</small><small>${matItemHtml(pp,1)}・${matItemHtml('ink',1)}・一次成符 ${GYIELD[t.g]} 張・耗時一個月</small>${kn&&!lowR?`<small>繪製成功率 ${talRate(t)}%（中品）</small>`:''}${own?`<small>身上：${own}</small>`:''}${why?`<small class="warn">${why}</small>`:''}</div></div>
    <div class="row"><button data-m="draw" data-id="${t.id}" class="${can?'craft-ready':''}" ${can?'':'disabled'}>繪製</button><button class="go" data-m="fum" data-id="${t.id}" ${can?'':'disabled'}>手動描符</button></div>`;
    const runes=S.tal.runes.length?`<div class="runes">${S.tal.runes.map(r=>`<button data-m="rune" data-id="${r}" class="${pickR.includes(r)?'on':''}">${r}</button>`).join('')}</div><p class="small">選三道靈紋試畫（材料：${matItemHtml('fz1',1)}、${matItemHtml('ink',1)}），不耗時間。對上未知的符方就能悟出新符。</p><div class="row inline"><button data-m="tryr" class="${pickR.length===3&&has('fz1')&&has('ink')?'craft-ready':''}" ${pickR.length===3&&has('fz1')&&has('ink')?'':'disabled'}>試畫 ${pickR.join('・')||'—'}</button></div>`:'<p class="empty">你還不懂任何靈紋。可在清河坊市買《符道入門》，或往東遊歷時結識符師。</p>';
    body+=`<h4>摸索新符（已學靈紋 ${S.tal.runes.length}/${RUNES.length}）</h4>${runes}`;
  }
  modal(`<div class="fux">${head}${sub}${body}</div><div class="row craft-exit"><button class="go" data-m="close">出符房</button></div>`);
  talMsg='';
  restoreCraftStrip();
};
function fuOpen(id){
  const t=TAL.find(z=>z.id===id);if(!t)return talModal();FUS.sel=id;
  if(!S.tal.known.includes(id)||S.realm<GREALM[t.g]||!has(GPAPER[t.g])||!has('ink'))return talModal();
  const b=fuBonus(t),pw=FUPOW[FUMAP[id]];
  modal(`<div class="fux"><h3>手動描符・${ITEMS[id].n}</h3><p class="small">從金色圓點按下，沿虛線描到菱形終點再抬手。一次只提示一筆，畫對就留下墨跡；漏畫、偏離或太早抬手，只重畫這一筆，但每失手一次筆跡扣 4 分。也可以重畫整張（已扣的分不退）。</p>
  <p class="small">筆跡平均 90 分以上上品、75 分以上中品、55 分以上下品，不到 55 分符紙燃成灰燼。${b>0?`你的符道造詣讓成績 +${b} 分。`:b<0?`符道尚淺（或帶傷），成績 ${b} 分。`:''}</p>
  <ul class="dkeff"><li>${fuIcon(id,'sm')}<b>下品</b>：${pw[0]}</li><li>${fuIcon(id,'sm')}<b>中品</b>：${pw[1]}</li><li>${fuIcon(id,'sm')}<b>上品</b>：${pw[2]}</li></ul>
  <p class="small">耗${ITEMS[GPAPER[t.g]].n}與硃砂墨各一、一個月，一次成符 ${GYIELD[t.g]} 張。按下「開始」就扣材料；中途離開或重新整理，以已畫的筆數結算。</p>
  <div class="row"><button data-m="tal">取消</button><button class="go" data-m="fugo" data-id="${id}">開始描符</button></div></div>`);
}
function fuStart(id){
  const t=TAL.find(z=>z.id===id);if(!t||FUS.active||!S.tal.known.includes(id)||S.realm<GREALM[t.g]||!has(GPAPER[t.g])||!has('ink'))return;
  notes=[];take(GPAPER[t.g]);take('ink');
  if(!passMonth())return;
  S.tal.xp+=inS('xuanfu')?2:1;S.drawing={id,sc:[],pen:0,b:fuBonus(t)};save();fuPlay();
}
function fuPlay(){
  const D=S.drawing,d=FUD[FUMAP[D.id]];
  modal(`<div class="fux fuplay" id="fux"><div class="fuhead"><b>${fuIcon(D.id,'sm')}${ITEMS[D.id].n}</b><span id="fuprog"></span></div>
  <div class="fupaper" id="fupaper"><div class="fuboard" id="fuboard" aria-label="符紙。依金色起點描到菱形終點。"></div></div>
  <p id="fumsg" class="fumsg">依序描完每一筆即可成符。</p>
  <div class="row"><button data-m="fuquit">放棄這張</button><button data-m="furedo">重畫整張</button></div></div>`);
  Object.assign(FUS,{active:true,ptr:null,trail:[],live:null,d});
  const board=$('fuboard'),root=$('fux');
  root.addEventListener('contextmenu',e=>e.preventDefault());root.addEventListener('selectstart',e=>e.preventDefault());root.addEventListener('dragstart',e=>e.preventDefault());
  const loc=e=>{const r=board.getBoundingClientRect();return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*360/r.height]};
  const begin=e=>{const g=d.strokes[D.sc.length];if(FUS.ptr!==null||e.button!==0||!g)return;e.preventDefault();const p=loc(e);
    if(Math.hypot(p[0]-g[0][0],p[1]-g[0][1])>25){$('fumsg').textContent='這一筆要從金色圓點開始。';return}
    FUS.ptr=e.pointerId;FUS.trail=[p];try{board.setPointerCapture(e.pointerId)}catch{};fuRender()};
  const move=e=>{if(e.pointerId!==FUS.ptr)return;const p=loc(e),l=FUS.trail[FUS.trail.length-1];if(FUS.trail.length>=300||Math.hypot(p[0]-l[0],p[1]-l[1])<2)return;FUS.live.insertAdjacentHTML('beforeend',fuSeg(l,p,'#683b25',false));FUS.trail.push(p)};
  const end=e=>{if(e.pointerId!==FUS.ptr)return;FUS.trail.push(loc(e));const g=d.strokes[D.sc.length];const sc=fuScore(FUS.trail,g);FUS.ptr=null;FUS.trail=[];
    if(sc===null){D.pen++;$('fumsg').textContent='這一筆再試一次。順著虛線描到菱形再抬手。（筆跡 −4）'}
    else{D.sc.push(sc);if(D.sc.length===d.strokes.length){save();fuEnd('done');return}$('fumsg').textContent='這一筆完成，從新的金色圓點繼續。'}
    save();fuRender()};
  const cancel=e=>{if(e.pointerId!==FUS.ptr)return;FUS.ptr=null;FUS.trail=[];fuRender()};
  if(window.PointerEvent){board.addEventListener('pointerdown',begin);board.addEventListener('pointermove',move);board.addEventListener('pointerup',end);board.addEventListener('pointercancel',cancel);board.addEventListener('lostpointercapture',cancel)}
  else{const tw=h=>ev=>{const f=ev.changedTouches[0];if(!f)return;ev.preventDefault();h({pointerId:f.identifier,button:0,clientX:f.clientX,clientY:f.clientY,preventDefault(){}})};
    board.addEventListener('touchstart',tw(begin),{passive:false});board.addEventListener('touchmove',tw(move),{passive:false});board.addEventListener('touchend',tw(end),{passive:false});board.addEventListener('touchcancel',()=>{FUS.ptr=null;FUS.trail=[];fuRender()})}
  fuRender();
}
function fuRender(){
  const D=S.drawing,d=FUS.d,board=$('fuboard');if(!D||!board)return;const g=d.strokes[D.sc.length];let h='';
  for(let s=0;s<D.sc.length;s++){const st=d.strokes[s];for(let i=1;i<st.length;i++)h+=fuSeg(st[i-1],st[i],g?'#623720':d.ink,false)}
  if(g){for(let i=1;i<g.length;i++)h+=fuSeg(g[i-1],g[i],'',true);const a=g[0],z=g[g.length-1];h+=`<span class="fupt start" style="left:${a[0]/3.2}%;top:${a[1]/3.6}%"></span><span class="fupt end" style="left:${z[0]/3.2}%;top:${z[1]/3.6}%"></span>`}
  h+='<div class="fulive"></div>';board.innerHTML=h;FUS.live=board.querySelector('.fulive');
  $('fuprog').textContent=g?`第 ${D.sc.length+1}／${d.strokes.length} 筆${D.pen?`・失手 ${D.pen}`:''}`:'完成';
}
function fuScore(input,guide){
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const samp=(pts,sp)=>{const o=[pts[0]];for(let i=1;i<pts.length;i++){const c=Math.max(1,Math.ceil(dist(pts[i-1],pts[i])/sp));for(let j=1;j<=c;j++)o.push(lerp(pts[i-1],pts[i],j/c))}return o};
  if(input.length<2||dist(input[0],guide[0])>25||dist(input[input.length-1],guide[guide.length-1])>29)return null;
  const tr=samp(input,5),cp=samp(guide,11);let cur=0,err=0;
  for(const p of tr){if(cur<cp.length&&dist(p,cp[cur])<=24)cur++;err+=Math.min(...cp.map(q=>dist(p,q)))}
  const mean=err/tr.length,cov=cur/cp.length;if(cov<.9||mean>20)return null;
  return Math.max(0,Math.round(100-mean*3-(1-cov)*100));
}
/* 結算：沒畫完的筆算 0 分 */
function fuSettle(){
  const D=S.drawing;if(!D)return null;delete S.drawing;
  const t=TAL.find(z=>z.id===D.id),n=FUD[FUMAP[D.id]].strokes.length,avg=(D.sc||[]).reduce((a,b)=>a+b,0)/n;
  const score=Math.round(avg-4*(D.pen||0)+(D.b||0)),g=score>=90?3:score>=75?2:score>=55?1:0,before=talLv();
  let m,k;
  S.tal.xp+=inS('xuanfu')?2:1;
  if(g){give(pqKey(D.id,g),GYIELD[t.g]);(S.cnt??={}).draw=(S.cnt.draw||0)+1;m=`手動描符，筆跡 ${score} 分，成符：${ITEMS[pqKey(D.id,g)].n} ${GYIELD[t.g]} 張。`;k='gold';m+=awaken('tal',.03,true)}
  else{S.tal.ash=(S.tal.ash||0)+1;m=`手動描符，筆跡 ${score} 分，靈力在紙上散了，符紙燃成灰燼。收集到 1 份廢符灰燼。`;k='red'}
  if(talLv()>before){m+=`符道精進，晉為${TTITLE[talLv()]}！`;k='gold'}
  log(`畫符一月：${m}`,k);save();
  return {id:D.id,g,score,m,done:(D.sc||[]).length===n};
}
function fuEnd(why){FUS.active=false;const R=fuSettle();if(!R)return;render();fuResult(R,why==='quit'?'你放下了筆。':'')}
function fuResult(R,pre){
  const t=TAL.find(z=>z.id===R.id),d=FUD[FUMAP[R.id]],again=S.tal.known.includes(R.id)&&S.realm>=GREALM[t.g]&&has(GPAPER[t.g])&&has('ink');
  let ink='';for(const st of d.strokes)for(let i=1;i<st.length;i++)ink+=fuSeg(st[i-1],st[i],R.g?d.ink:'#5a4a3c',false);
  modal(`<div class="fux"><h3>${R.g?'成符':'符紙燃成灰燼'}</h3><div class="fupaper res ${R.g?'':'burnt'}" ${R.g?`data-complete="${FUMAP[R.id]}" style="--aura:${d.aura}"`:''}><div class="fuboard">${ink}</div></div>
  <p>${pre?pre+'<br>':''}${esc(R.m)}${R.g?`<br><span class="gold">成符效果：${FUPOW[FUMAP[R.id]][R.g-1]}</span>`:''}</p>
  <div class="row"><button data-m="tal">回符房</button>${again?`<button class="go" data-m="fum" data-id="${R.id}">再畫一張</button>`:''}</div></div>`);
}
Object.assign(OH,{futab:id=>{FUS.tab=id;talModal()},fusel:id=>{FUS.sel=id;FUS.pick=1;talModal()},fum:id=>fuOpen(id),fugo:id=>fuStart(id),fuquit:()=>fuEnd('quit'),furedo:()=>{if(S.drawing){S.drawing.sc=[];save();$('fumsg').textContent='重新起筆。已扣的分不退。';fuRender()}},tal:()=>talModal()});
/* 重新整理時，若有一張符沒畫完，依記錄結算 */
{const rd=render;render=function(){const out=rd.apply(this,arguments);if(S&&!S.dead&&S.drawing&&!FUS.active&&!creating){const R=fuSettle();if(R){rd.apply(this,arguments);setTimeout(()=>fuResult(R,'上次畫符中途中斷了，依已畫的筆數結算：'),0)}}return out}}
