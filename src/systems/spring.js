/* ===== V1.0.32：洞府引靈（靈泉陣眼） ===== */
const YLN=['修煉室','藥圃','靈獸區'];
const ylHerb=()=>[2,2,3,3,4,5,6][S.realm]||2, ylLoy=()=>[4,5,6,8,10,12,14][S.realm]||4;
const ylTxt=i=>[`下次閉關的第一年，修為收益 +10%`,`下次成功收成，多 ${ylHerb()} 株當次採收的靈草`,`下次成功餵養，忠誠多 ${ylLoy()} 點`][i];
const ylKey=['cult','field','pet'];
function ylPending(){const y=S.yl||{};return ylKey.map((k,i)=>y[k]?ylTxt(i):null)}
const YLS={playing:false};
const ylDoneYear=()=>S.yl?.y===year();
function ylBlock(){const P=ylPending().map((t,i)=>t?`<li>${YLN[i]}：${t}</li>`:'').join(''),done=ylDoneYear();
  return `<div class="ylblk"><b>靈泉陣眼</b><small>引靈泉之氣入三處設施。每處引滿兩股，就給那處一次加成（每年限引靈一次，每次耗時一個月；同類只留一份）。</small>${P?`<ul class="ylpend">${P}</ul>`:'<small>目前沒有待使用的加成。</small>'}<button class="yl-action" data-m="ylopen" ${done?'disabled':''}>${done?'今年已引靈':'開始引靈'}</button></div>`}
{const dm=dfModal;dfModal=function(){dm();const c=$('card'),tabs=c.querySelector('.tabs');if(!tabs)return;tabs.insertAdjacentHTML('beforebegin',ylBlock());
  const y=S.yl||{};tabs.querySelectorAll('button[data-m="dft"]').forEach(b=>{if((b.dataset.id==='pet'&&y.pet)||(b.dataset.id==='field'&&y.field))b.insertAdjacentHTML('beforeend','<span class="ylstar">✦</span>')});
  if(dfTab==='pet'&&y.pet)c.querySelector('.tabs').insertAdjacentHTML('afterend',`<p class="small ylnote">✦ 引靈加成待使用：${ylTxt(2)}。</p>`);
  if(dfTab==='field'&&y.field)c.querySelector('.tabs').insertAdjacentHTML('afterend',`<p class="small ylnote">✦ 引靈加成待使用：${ylTxt(1)}。</p>`)}}
function ylOpen(){
  modal(`<div class="ylx" id="ylx"><h3>洞府・引靈</h3><p class="small">點陣眼切換流向，在靈珠抵達陣眼前接好路線。每股靈氣送到指定設施才算數，每處要各引兩股才有加成。</p>
  <div class="ylpanel"><div class="ylbar"><b id="yltg">準備引靈</b><span id="yltm">24 秒</span></div>
  <div class="ylboard"><canvas id="ylmap" width="720" height="330"></canvas><span class="ylmark">靈泉</span>
  <button type="button" class="ylgate" id="ylg0" style="left:29%;top:50%"></button><button type="button" class="ylgate" id="ylg1" style="left:55%;top:25%"></button><button type="button" class="ylgate" id="ylg2" style="left:55%;top:75%"></button>
  ${YLN.map((n,i)=>`<div class="ylroom" id="ylr${i}" style="top:${[15,50,85][i]}%">${n}<strong>0</strong></div>`).join('')}</div>
  <div class="ylfoot"><span id="ylmsg">把六股靈氣送到指定設施。</span><button type="button" class="yl-action" id="ylstart">開始引靈</button></div></div>
  <div id="ylres"></div>
  <div class="row"><button data-m="ylback">回洞府</button></div></div>`);
  const nodes={spring:[.15,.5],center:[.29,.5],upper:[.55,.25],lower:[.55,.75],room0:[.80,.15],room1:[.80,.50],room2:[.80,.85]};
  const dest=[[0,1],[1,2]],routes=[['center','upper','lower'],['upper','room0','room1'],['lower','room1','room2']];
  const dur=24,tot=6,per=dur/tot,legs=[1,1.05,1.05],ctx=$('ylmap').getContext('2d'),root=$('ylx');
  const G=[0,1,2].map(i=>$('ylg'+i)),Rm=[0,1,2].map(i=>$('ylr'+i));
  Object.assign(YLS,{sw:[0,0,1],tg:[],dl:[0,0,0],pulse:null,el:0,prev:null,playing:false,idx:0,score:0,root});
  const pt=n=>[nodes[n][0]*720,nodes[n][1]*330];
  const line=(a,b,br)=>{ctx.beginPath();ctx.moveTo(...pt(a));ctx.lineTo(...pt(b));ctx.lineCap='round';ctx.lineWidth=br?5:3;ctx.strokeStyle=br?'#a1d5b6':'#3d6365';ctx.stroke()};
  const draw=()=>{ctx.clearRect(0,0,720,330);const g=ctx.createRadialGradient(255,155,20,330,165,400);g.addColorStop(0,'#254750');g.addColorStop(1,'#132229');ctx.fillStyle=g;ctx.fillRect(0,0,720,330);
    line('spring','center',true);routes.forEach(([f,u,d],i)=>{line(f,u,YLS.sw[i]===0);line(f,d,YLS.sw[i]===1)});
    const p=YLS.pulse;if(!p)return;const br=p.branch===0?'upper':'lower';const path=[['spring','center'],['center',br],[br,'room'+p.room]][p.leg];
    const a=pt(path[0]),b=pt(path[1]),st=legs.slice(0,p.leg).reduce((s,v)=>s+v,0),t=Math.min(1,Math.max(0,(YLS.el-p.i*per-st)/legs[p.leg]));
    ctx.save();ctx.shadowBlur=23;ctx.shadowColor='#bdff8e';ctx.fillStyle='#ebffd0';ctx.beginPath();ctx.arc(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,8,0,Math.PI*2);ctx.fill();ctx.restore()};
  const ui=()=>{const ch=[['上陣眼','下陣眼'],['修煉室','藥圃'],['藥圃','靈獸區']];
    G.forEach((g,i)=>{g.textContent=YLS.sw[i]?'↘':'↗';g.setAttribute('aria-label',`陣眼 ${i+1}，流向${ch[i][YLS.sw[i]]}，點擊切換`)});
    const cur=YLS.playing?YLS.tg[YLS.idx]:null;Rm.forEach((r,i)=>{r.toggleAttribute('data-target',i===cur);r.querySelector('strong').textContent=YLS.dl[i]});
    $('yltg').textContent=YLS.playing?(YLS.idx<tot?`第 ${YLS.idx+1} 股 → ${YLN[cur]}`:'引靈即將結束'):YLS.tg.length?`引靈結束・${YLS.score}/${tot}`:'準備引靈';
    $('yltm').textContent=(YLS.tg.length?Math.max(0,dur-YLS.el).toFixed(1):dur)+' 秒';draw()};
  const upd=()=>{const p=YLS.pulse,l=YLS.el-p.i*per;
    if(p.leg===0&&l>=legs[0]){p.branch=YLS.sw[0];p.leg=1}
    if(p.leg===1&&l>=legs[0]+legs[1]){p.room=dest[p.branch][YLS.sw[p.branch+1]];p.leg=2}
    if(p.leg===2&&l>=legs[0]+legs[1]+legs[2]){if(p.room===YLS.tg[p.i]){YLS.dl[p.room]++;YLS.score++;$('ylmsg').textContent=`已聚靈・${YLN[p.room]}　${YLS.score}/${tot}`}else $('ylmsg').textContent=`走錯路・靈氣流向${YLN[p.room]}　${YLS.score}/${tot}`;YLS.pulse=null;YLS.idx++}};
  const tick=now=>{if(!YLS.playing)return;if(!root.isConnected){YLS.playing=false;return}
    if(document.hidden){YLS.prev=null;requestAnimationFrame(tick);return}
    if(YLS.prev!==null)YLS.el=Math.min(dur,YLS.el+Math.min(.08,(now-YLS.prev)/1000));YLS.prev=now;
    if(!YLS.pulse&&YLS.idx<tot&&YLS.el>=YLS.idx*per)YLS.pulse={i:YLS.idx,leg:0,branch:null,room:null};
    if(YLS.pulse)upd();
    if(YLS.el>=dur){YLS.playing=false;$('ylstart').disabled=true;$('ylstart').textContent='今年已完成引靈';$('ylmsg').textContent=YLS.score===tot?'六股全中，三處設施各聚兩股靈氣。':`本輪成功引導 ${YLS.score} 股靈氣。`;ylFinish()}
    ui();if(YLS.playing)requestAnimationFrame(tick)};
  G.forEach((g,i)=>g.addEventListener('click',()=>{YLS.sw[i]=1-YLS.sw[i];ui()}));
  if(ylDoneYear()){$('ylstart').disabled=true;$('ylstart').textContent='今年已引靈';$('ylmsg').textContent='靈泉今年已引過一次，明年元月再來。'}
  $('ylstart').addEventListener('click',()=>{if(YLS.playing||ylDoneYear())return;if(!passMonth())return;(S.yl??={}).y=year();save();render();$('ylres').innerHTML='';
    const L=[0,0,1,1,2,2];for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
    Object.assign(YLS,{tg:L,dl:[0,0,0],score:0,idx:0,el:0,prev:null,playing:true,pulse:{i:0,leg:0,branch:null,room:null}});
    $('ylstart').disabled=true;$('ylstart').textContent='引靈中';$('ylmsg').textContent='先看目標，再點陣眼轉向。';ui();requestAnimationFrame(tick)});
  for(const t of ['selectstart','contextmenu','dragstart'])root.addEventListener(t,e=>e.preventDefault());
  if(!YLS.visBound){document.addEventListener('visibilitychange',()=>{YLS.prev=null});YLS.visBound=1}
  ui();
}
/* 結算：每處各自判定，引滿兩股才給；同類只留一份 */
function ylFinish(){S.yl??={};const out=[];
  YLS.dl.forEach((n,i)=>{if(n>=2){const had=!!S.yl[ylKey[i]];S.yl[ylKey[i]]=1;out.push(`<li class="ok">${YLN[i]}：${ylTxt(i)}${had?'（原本已有一份，不重複疊加）':''}</li>`)}else out.push(`<li>${YLN[i]}：${n}/2 股，未獲得加成</li>`)});
  const earned=YLN.filter((_,i)=>YLS.dl[i]>=2);
  if(earned.length)log('洞府引靈：'+earned.join('、')+'得到加成。','dim');
  save();render();
  $('ylres').innerHTML=`<h4>本輪加成</h4><ul class="steps">${out.join('')}</ul>`;
}
Object.assign(OH,{ylopen:()=>ylOpen(),ylback:()=>{YLS.playing=false;dfModal()}});
/* 修煉室：下次閉關的第一年 +10%（打磨根基、閉關療傷不算，也不消耗） */
let YLA=null;
{const rt=rate;rate=function(){const r=rt.apply(this,arguments);if(YLA&&YLA.left>0&&secluding){YLA.left--;YLA.used++;YLA.extra+=r*.1;return r*1.1}return r}}
{const sc=secludeCore;secludeCore=function(n){if(!(S.yl&&S.yl.cult)||atNeck())return sc(n);YLA={left:12,used:0,extra:0};try{return sc(n)}finally{const u=YLA.used,ex=YLA.extra;YLA=null;if(u>0){delete S.yl.cult;log(`靈泉之氣助你修行：這次閉關前 ${u} 個月修為收益 +10%，多得 ${Math.round(ex)} 修為。`,'gold')}}}}
/* 藥圃：下次成功收成多幾株 */
{const hv=harvest;harvest=function(i){const pl=S.field?.p[i];const ready=pl&&plotLeft(pl)<=0;const before={...S.bag};hv(i);
  if(ready&&S.yl?.field&&!S.field.p[i]){const got=Object.keys(S.bag).find(k=>(S.bag[k]||0)>(before[k]||0)&&!String(k).startsWith('sd_'))||SEEDS[pl.s].o;const n=ylHerb();give(got,n);delete S.yl.field;dfMsg=(dfMsg||'')+`靈泉之氣滋養靈田，多收 ${n} 株${ITEMS[got].n}。`}}}
/* 靈獸區：下次成功餵養多加忠誠 */
function ylAfterFeed(p){
  if(!S.yl?.pet)return;
  const n=Math.min(ylLoy(),100-p.loy);
  const sep=/[。！？]$/.test(dfMsg||'')?'':'。';
  if(n<=0){dfMsg+=`${sep}牠的忠誠已滿，靈泉之氣留到下次餵養。`;return}
  p.loy+=n;
  delete S.yl.pet;
  dfMsg+=`${sep}靈泉之氣讓牠格外親近你，忠誠再+${n}。`;
}
