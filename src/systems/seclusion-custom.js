/* ===== V17.6.16：自訂閉關年數、壽元提醒、閉關年貢預估 ===== */
const SECX_CN=['零','一','二','三','四','五','六','七','八','九','十'];
function secxCn(n){if(n<=10)return SECX_CN[n];if(n===100)return '百';const t=Math.floor(n/10),u=n%10;return (t>1?SECX_CN[t]:'')+'十'+(u?SECX_CN[u]:'')}
// 閉關長度的中文寫法：一月、一年、三年、五十年、四年七個月
function secDurTxt(n){if(n===1)return '一月';if(n%12===0)return secxCn(n/12)+'年';return (n>=12?secxCn(Math.floor(n/12))+'年':'')+secxCn(n%12)+'個月'}
const secMoFmt=m=>m>=12?`${Math.floor(m/12)} 年${m%12?` ${m%12} 個月`:''}`:`${m} 個月`;
// 剩幾個月壽元；閉關 n 個月要 n 小於它才不會在閉關中坐化
const lifeLeft=()=>life()*12-S.age;
let lifeSkip=false;
// 預估這次閉關實際會閉多久、修為或根基加多少（照目前每月修為）
function secxEst(n){
  if(atNeck()){
    const b=S.base||0;if(b>=10)return {mo:0,base:1,bg:0,full:1};
    const sp=hasT('dao')?2:1,m=Math.min(n,Math.ceil((10-b)*12/sp));
    return {mo:m,base:1,bg:Math.min(10-b,m*sp/12)};
  }
  const rt=rate(true),yb=S.yl?.cult?rt*.1:0;
  const blocked=typeof fateBlocked==='function'&&fateBlocked();
  const left=blocked?Math.max(0,Math.floor(need()*.9)-S.xw):R().need.slice(S.stage).reduce((a,b)=>a+b,0)-S.xw;
  if(blocked&&left<=0)return {mo:n,stall:1,gain:0};
  if(rt<=0)return {mo:n,gain:0};
  const r1=(rt+yb)*12,mo=left<=r1?Math.ceil(left/(rt+yb)):12+Math.ceil((left-r1)/rt);
  if(mo>=n)return {mo:n,gain:Math.round(rt*n+yb*Math.min(n,12))};
  return blocked?{mo:n,gain:Math.round(left),stallAt:mo}:{mo,neck:1,gain:Math.round(left)};
}
// 照年底結算的實際規則，推算閉關 mo 個月期間每次年底怎麼扣（預繳 → 貢獻 → 靈石）
function duesForecast(mo,burn){
  if(!inSect()||S.org.guest)return null;const q=quota();if(!q)return null;duesLedger();
  let c=S.org.c||0,s=S.stones||0,pre=S.org.pre||0,paid=S.org.paid||0,use=!!burn,rk=S.org.r||0,strike=S.org.strike||0,qq=q;const sc=stoneCost(),rows=[];let sUsed=0,cUsed=0;
  for(let i=1;i<=mo;i++){const m=S.m+i;
    if(use){if(s>=sc)s-=sc;else use=false}
    if(m%12||m-S.org.m0<12)continue;
    qq=quotaAt(m,rk);if(qq<=0){paid=0;strike=0;continue}
    const cov=(S.org.preE||[]).includes(m);let rem=qq-paid;const r={y:m/12,q:qq,src:[],short:0,covered:rem<=0||cov};
    if(cov){rem=0;r.src.push('預繳')}else if(rem<=0)r.src.push('已繳');paid=0;
    if(rem>0){const d=Math.min(rem,c);c-=d;cUsed+=d;rem-=d;if(d)r.src.push('貢獻')}
    if(rem>0){const d=Math.min(rem,Math.floor(s/DUES_ST));s-=d*DUES_ST;sUsed+=d*DUES_ST;rem-=d;if(d)r.src.push('靈石')}
    r.short=rem;rows.push(r);
    // 照年底記過規則：連續兩年不足降級；外門弟子連續三年不足逐出
    if(rem>0){strike++;if(strike>=2&&rk>0){rk--;strike=0;r.demote=SRANK[rk];r.newQ=quotaBase(rk)}else if(strike>=3){r.expel=1;break}}else strike=0;
  }
  return {q,rows,k:rows.length,c0:S.org.c||0,s0:S.stones||0,pre0:S.org.pre||0,sUsed,cUsed,burn:!!burn,short:rows.filter(r=>r.short>0)};
}
function duesFcHtml(F,full){
  if(!F||!F.k)return '';const ok=F.rows.filter(r=>!r.short),bad=F.short;
  return `<h4>宗門年貢（${sectN()}${rankName()}・今年 ${F.q}${duesNote()?`・${duesNote()}`:''}）</h4><ul class="steps">
  ${F.rows.filter(r=>r.demote).map(r=>`<li class="warn">連續兩年不足：九霄曆 ${r.y} 年底會被降為${r.demote}（之後每年年貢 ${r.newQ}）。</li>`).join('')}
  ${F.rows.some(r=>r.expel)?`<li class="warn">外門弟子連續三年不足會被逐出宗門：照這樣閉關，九霄曆 ${F.rows.find(r=>r.expel).y} 年底就會被逐出。</li>`:''}
  <li>${full?'若閉滿，':''}會經過 <b class="gold">${F.k}</b> 次年底結算，共應繳 <b>${F.rows.reduce((a,r)=>a+r.q,0)}</b>${F.rows.some(r=>r.expel)?'（算到被逐出那年為止）':''}。</li>
  <li>可用：預繳 ${F.pre0} 年、貢獻 ${F.c0}、靈石 ${F.s0}（每點貢獻 ${DUES_ST} 靈石）${F.burn?'；靈石輔修開著，已先扣掉輔修會用的靈石再算':''}。</li>
  ${ok.length?`<li><span class="gtxt">九霄曆 ${ok[0].y}${ok.length>1?`～${ok[ok.length-1].y}`:''} 年${bad.length?'中繳得起的年份':'的年貢繳得起'}</span>，年底執事堂照順序自動扣，不會叫醒你${F.sUsed?`（其中以靈石補繳約 ${F.sUsed}）`:''}。</li>`:''}
  ${bad.length?`<li class="warn">九霄曆 ${bad[0].y} 年起繳不齊（${bad[0].y} 年差 ${bad[0].short}${bad.length>1?`，共 ${bad.length} 年不足`:''}）：那一年年底前會叫醒你一次。只繳得出一部分時，已扣的不退，仍會記過一次。</li>`:''}
  </ul>`;
}
// 閉關前壽元檢查：會在閉關中壽盡就先提醒。kind：sec（閉關、參悟）或 heal（療傷）
function lifeGate(kind,n,rep){
  if(lifeSkip||!S||S.dead)return false;
  const left=lifeLeft();if(n<left)return false;
  const safe=left-1,alt=safe>=12?Math.floor(safe/12)*12:safe;
  const law=kind==='sec'&&S._lawk&&S.lawStudy,what=kind==='heal'?'閉關療傷':law?'閉關參悟':'閉關';
  const est=kind==='sec'&&!law?secxEst(n):null;
  modal(`<h3>壽元提醒</h3><p>你即將${what}<b>${secDurTxt(n)}</b>，但剩餘壽元只有 <b class="warn">${secMoFmt(Math.max(0,left))}</b>。</p>
  <p class="small">${est&&est.neck&&est.mo<left?`照目前速度約 ${secMoFmt(est.mo)}後會到瓶頸提前出關，但修煉若變慢就來不及。`:''}閉滿的話，會在閉關中壽元耗盡、就此坐化。</p>
  <div class="pick">${alt>0?`<button class="go" data-m="lifecut" data-id="${kind}:${alt}:${rep?1:0}"><b>改${what}${secDurTxt(alt)}</b><small>剩餘壽元內能閉的最長${alt>=12?'整年數':'時間'}</small></button>`:''}
  <button data-m="lifego" data-id="${kind}:${n}:${rep?1:0}"><b>仍要${what}${secDurTxt(n)}</b><small>壽元耗盡時坐化，此世結束</small></button></div>
  <div class="row"><button${alt>0?'':' class="go"'} data-m="close">取消</button></div>`);
  return true;
}
function lifeRun(kind,n,rep){
  if(kind==='heal'){healGo(n);return}
  if(secludeWithDuesCheck(n,!!rep))return;
  if(!S.dead){save();render()}
}
// 自訂閉關面板
let secxY=0;
const secxCap=()=>S.realm>=5?100:10;
const secxQuick=()=>S.realm>=5?[10,30,50,100]:[1,3,5,10];
const secxMax=()=>Math.min(secxCap(),Math.floor((lifeLeft()-1)/12));
function secxOpen(){
  if(!S||S.dead)return;S._lawk=0;
  const mx=secxMax();if(!secxY||secxY>secxCap())secxY=S.realm>=5?10:3;
  secxY=Math.max(1,Math.min(secxY,Math.max(1,mx)));secxModal();
  // 打開時停在頂部：主按鈕在面板最下方，iPhone 會因自動選取它而捲到底
  document.activeElement?.blur?.();
  const top=()=>{const c=$('card'),d=$('modal');if(c)c.scrollTop=0;if(d)d.scrollTop=0};
  top();requestAnimationFrame(top);setTimeout(top,60);
}
function secxSet(v){const mx=secxMax();secxY=Math.max(1,Math.min(Math.round(+v)||1,Math.max(1,mx)));secxModal()}
function secxModal(){
  const mx=secxMax(),y=secxY,n=y*12,left=lifeLeft();
  const head=`<h3>自訂閉關</h3><p class="small">選的是「最多閉多久」：修為到瓶頸、九幽魔潮、師尊死劫，或年貢繳不齊時，會提前出關。</p>`;
  const stop=capDone()?'你已修至此界的盡頭，根基也已圓滿，再閉關不會有寸進。':atNeck()&&(S.base||0)>=10?'根基已穩固至極，再閉關也不會推進時間。當設法突破。':mx<1?`剩餘壽元只有 ${secMoFmt(Math.max(0,left))}，不到一年，請改用「閉關一月」。`:'';
  if(stop){modal(`${head}<p class="warn">${stop}</p><div class="row"><button class="go" data-m="close">關閉</button></div>`);return}
  const E=secxEst(n),mo=E.mo||n;
  const seg=secxQuick().map(v=>`<button data-m="secxy" data-id="${v}" class="${v===y?'on':''}" ${v>mx?'disabled':''}>${v} 年</button>`).join('');
  const gain=E.base?`<li>已在瓶頸：這次閉關改為<b>打磨根基</b>，預估 <b class="gold">+${E.bg.toFixed(1)}</b>（目前 ${(S.base||0).toFixed(1)}/10，滿 10 就停）${E.mo<n?`，約 ${secMoFmt(E.mo)}後打磨圓滿出關`:''}。</li>`
    :E.stall?'<li class="warn">心結未解，修為已停在九成，閉關不會增加修為。</li>'
    :`<li>預估修為 <b class="gold">+${E.gain}</b>${E.neck?`<span class="secx-tag">約 ${secMoFmt(E.mo)}到瓶頸</span><br><span class="small">到${rn()}${R().st[R().st.length-1]}瓶頸就提前出關，不會閉滿 ${y} 年。</span>`:''}${E.stallAt?`<br><span class="small warn">心結未解：約 ${secMoFmt(E.stallAt)}後修為停在九成。</span>`:''}</li>
      <li class="small">打磨根基另計：到瓶頸之後再閉關才會打磨（目前根基 ${(S.base||0).toFixed(1)}/10）。</li>`;
  const F=duesForecast(mo,S.useStone&&!E.base&&!E.stall);
  const due=[];for(const q of S.quests||[]){if(!q.due)continue;const l=q.due-S.m;if(l<mo)due.push(`支線「${QDEF[q.id].n}」：約 ${secMoFmt(Math.max(0,l))}後到期，閉關中會失敗`)}
  if(typeof cureRisk==='function')due.push(...cureRisk(mo));due.push(...careRisk(mo));
  const long=n>=120;
  modal(`${head}<div class="seg">${seg}</div>
  <div class="secx-y"><button data-m="secxy" data-id="${y-1}" ${y<=1?'disabled':''} aria-label="少一年">−</button><label class="secx-box"><input id="secxIn" type="number" inputmode="numeric" min="1" max="${mx}" value="${y}" style="width:${String(y).length*.62+.3}em" aria-label="閉關年數"><span>年</span></label><button data-m="secxy" data-id="${y+1}" ${y>=mx?'disabled':''} aria-label="多一年">＋</button></div>
  <p class="small" style="text-align:center">可選 1～${mx} 年・${rn(5)}${S.realm>=5?'以後每次最多 100 年':'以前每次最多 10 年'}・剩餘壽元 <b class="${left<120?'warn':''}">${secMoFmt(left)}</b></p>
  ${mx<secxCap()?`<p class="warn" style="text-align:center">剩餘壽元只夠選到 ${mx} 年；閉到壽元耗盡會在閉關中坐化，所以不給選。</p>`:''}
  <div class="pick"><button class="go" data-m="secxgo"><b>閉關 ${y} 年</b><small>${E.neck?`預計 ${secMoFmt(E.mo)}後到瓶頸出關`:E.base&&E.mo<n?`預計 ${secMoFmt(E.mo)}後根基圓滿出關`:`閉滿到九霄曆 ${Math.floor((S.m+n)/12)+1} 年`}</small></button></div>
  <h4>修為</h4><ul class="steps">${gain}</ul>
  ${duesFcHtml(F,!E.neck&&!E.base)}
  ${due.length?`<h4>這段時間會到期或受影響</h4><ul class="steps">${due.map(x=>`<li class="warn">${esc(x)}</li>`).join('')}</ul>`:''}
  <h4>其他</h4><ul class="steps small"><li>頓悟只在選十年以上的閉關才會發生（這次${long?'會':'不會'}）。</li><li>閉關一年以上，出關前可能遇到心境試煉。</li>${F&&F.short.length&&S.realm>=2?'<li>想先預繳年貢，可到宗門「洞府閉關」或執事堂辦閉關報備。</li>':''}</ul>
  <div class="row"><button data-m="close">取消</button></div>`);
  const inp=$('secxIn');if(inp)inp.addEventListener('change',()=>secxSet(inp.value));
}
