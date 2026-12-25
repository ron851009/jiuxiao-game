/* ===== V17.6.77：橫式場景圖（九幽主線、仙道階靈物、法則） =====
   圖檔是 16:9 橫式，鋪滿畫面上半部（約 58%），下緣漸暗接到標題；左右裁掉的部分用 LS_X 決定保留哪一側 */
const LW_ART={taichu:'lingwu-taichu-xingsui',zhulong:'lingwu-zhulong-canpo',jixie:'lingwu-jimie-heilei',chixiao:'lingwu-chixiao-zhenhuo',beiming:'lingwu-beiming-bingsui',tianshu:'lingwu-tianshu-xinghe'};
// 「九幽之謎」任務裡的另一套終局
const JY_FIN_ART={seal:'14-ascend-gate',devour:'15-demon-form',dao:'16-companion-star'};
const JY_LORD_ART=['17-three-generals','18-sect-army','19-guide-lantern','20-city-crowd'];
const JY_END_ART={seal:'07-ending-seal',break:'08-ending-destroy',lord:'09-ending-throne'};
// 主角不在正中央的圖：水平對齊位置（%），其餘置中
const LS_X={'jiuyou/03-jiexin-key':58,'jiuyou/04-jiexin-heart':57,'jiuyou/06-final-battle':58,'jiuyou/07-ending-seal':62,'jiuyou/08-ending-destroy':26,'jiuyou/09-ending-throne':10,'jiuyou/12-broken-stele':54,'law/faze-fire':20};
// 第一次看到的圖等下載好才淡入，不會先閃一塊空白或露出一半
const lsSeen=new Set();
function lsSky(src){
  const e=pgEl(`<div class="pg-art ls" style="--ls:url(${src});--lx:${LS_X[src.slice(6,-4)]??50}%"><i></i></div>`);
  if(!lsSeen.has(src)){e.classList.add('wait');const m=new Image(),ok=()=>{lsSeen.add(src);e.classList.remove('wait')};m.onload=ok;m.onerror=()=>e.classList.remove('wait');m.src=src}
  return e;
}
const lsOf=p=>({art:{src:`./img/${p}.jpg`,ls:1},ls:1});
// lsE：正在進行的事件；lsR：這次結果專用的圖（三種結局）。換事件就清掉
let lsE=null,lsR='';
{const f=showEvent;showEvent=function(a,e){lsE={a,e};lsR='';return f.apply(this,arguments)}}
{const f=jyZhan;jyZhan=function(k){const r=f.apply(this,arguments);if(r)lsR='jiuyou/'+JY_END_ART[k];return r}}
/* 這一頁該放哪張：k＝ev 事件、bt 戰鬥、res 結果；沒有指定圖就回傳 null，照舊 */
function lsPick(k){
  if(!lsE||!curArea||lsE.a!==curArea||curArea.gd)return null;
  if(k==='res'&&lsR)return lsR;
  const e=lsE.e,id=e.id||'',n=e.tnSeg;
  if(id.startsWith('jy_act3_'))return k==='bt'?null:'jiuyou/03-jiexin-key';
  // 仙道階靈物：遇到、收服、反噬都用牠自己的圖
  if(e.lw&&LW_ART[id.slice(3)])return 'lingwu/'+LW_ART[id.slice(3)];
  if(curArea.id!=='jiuyou')return null;
  if(e.tnId==='jy_youming')return n===1?'jiuyou/01-jiuyou-gate':'jiuyou/02-youming-city';
  if(e.tnId==='jy_jiexin')return 'jiuyou/04-jiexin-heart';
  if(e.tnId==='jy_boss')return n===3?'jiuyou/11-lord-defeated':n===2&&k!=='ev'?'jiuyou/06-final-battle':'jiuyou/10-lord-hall';
  if(e.tnId==='jy_lord')return 'jiuyou/'+JY_LORD_ART[n-1];
  // 其餘照地層：外圍血原、中層骨海、深處幽冥城
  return [null,'jiuyou/12-broken-stele','jiuyou/13-bone-field','jiuyou/02-youming-city'][e.L]||null;
}
const lsArt=k=>{const p=lsPick(k);return p?lsOf(p):null};
/* 視窗標題帶 data-ls 的整頁：九幽選路、法則領悟、靈物煉化完成 */
function pgLs(c){
  const p=c.querySelector('[data-ls]').dataset.ls,pick=c.querySelector(':scope>.pick'),big=c.classList.contains('big');
  pgScene(c,{dock:[pick,pgLast(c)],y:pgSay,...lsOf(p)});if(big)c.classList.add('rise');
}

/* 里程碑頁：法則領悟、融合、靈物煉化完成。閉關或事件途中達成時先記下，等手上的事跑完再依序顯示，
   看完回到原本要出現的畫面（出關、結果），不會被後面的視窗蓋掉 */
let mileQ=[],mileBack=null;
function mile(title,text,art,back){
  mileQ.push({s:S,h:`<h3${art?` data-ls="${art}"`:''}>${esc(title)}</h3><p>${esc(gx(text))}</p><div class="row"><button class="go" data-m="mileok">繼續</button></div>`});
  if(back)mileBack=back;
  queueMicrotask(mileShow);
}
function mileShow(){
  // 坐化或換了存檔，之前記下的就不再顯示
  mileQ=S&&!S.dead?mileQ.filter(x=>x.s===S):[];
  if(!mileQ.length){mileBack=null;return}
  const c=$('card');
  if(navOpen()&&c.querySelector('[data-m=mileok]'))return;
  if(!mileBack&&navOpen()){
    const [h,k]=/\b(pg|sht)\b/.test(c.className)?mdLast:[c.innerHTML,c.className.replace(/^card ?/,'')];
    mileBack=()=>modal(h,k);
  }
  modal(mileQ[0].h,'big win');
}
OH.mileok=()=>{
  mileQ.shift();if(mileQ.length){closeModal();return mileShow()}
  const b=mileBack;mileBack=null;b?b():closeModal();
};
const lawMile=(k,lv,back)=>mile(`${LAWN[k]}・${LAWLV[lv]}`,`天地間的${LAWN[k].slice(0,1)}意在你心中成形。${LAWD[k](lv)}。${S.realm===5&&lv===1&&atNeck()?'\n衝擊'+rn(6)+'的門檻已經跨過。':''}`,'law/faze-'+k,back);
// 仙道階六件才有完成頁；其餘照舊只寫紀事
function lwMile(x){
  const a=LW_ART[x.id];if(!a)return;
  const c=x.c||lwOf(x.id).c;mile(`${lwOf(x.id).n}・煉化完成`,`${lwRk(x)}已為你所用，${LWC[c][1].split('；')[0]}。`,'lingwu/'+a);
}
