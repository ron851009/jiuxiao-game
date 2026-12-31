/* ===== V17.6.41：新首頁與第一層選單。只負責顯示與導覽，規則都沿用原有函式。舊首頁保留在 .wrap，可從選單切回 ===== */
const H2_KEY='jx_home';
let h2On=(()=>{try{return window.localStorage.getItem(H2_KEY)!=='old'}catch{return true}})();
let h2Parent='';
let h2Open='',h2Mo=12;
const H2_ART=['mortal','lianqi','zhuji','jindan','yuanying','huashen','lianxu'];
/* 主圖依種族、性別、境界選圖；人族男性與缺種族性別的舊存檔用原本那組。
   這批圖是 720×1280 直式：每張三個數字是 [往下裁幾 %, 漩渦中心的水平 %, 垂直 %]，後兩個以原圖計 */
const RACE_ART={
  ren_f:['human-female',[36,50,30],[40,50,30],[40,50,30],[40,50,30],[6,50,24],[20,51,34],[34,66,32]],
  yao_m:['half-fox-male',[45,50,30],[34,50,28],[42,50,30],[42,50,30],[18,50,29],[4,50,26],[30,64,36]],
  yao_f:['half-cat-female',[52,46,36],[40,50,31],[40,52,32],[24,50,30],[30,49,36],[4,46,27],[15,50,24]],
  mo_m:['ancient-male',[40,50,31],[40,50,31],[40,52,32],[34,50,28],[2,50,24],[0,50,22],[10,50,24]],
  mo_f:['ancient-female',[42,50,31],[42,50,31],[42,52,32],[22,55,30],[4,50,30],[4,49,25],[16,50,26]]
};
const artBad=new Set();
function realmArt(r=S?.realm){
  const k=H2_ART[r]||'mortal',L=RACE_ART[`${S?.race}_${S?.sex}`],p=L?.[H2_ART.indexOf(k)+1],n=p&&`${L[0]}-${k}`;
  return n&&!artBad.has(n)?{n,src:`./img/art/${n}.jpg`,mask:`./img/art/${n}-mask.webp`,y:p[0],cx:p[1],cy:p[2]}:{n:k,src:`./img/art/${k}.webp`};
}
// 下一個境界的圖先在背景載好，升境界時不會閃，之後離線也看得到
let artPre='';
function artNext(){
  const k=`${S.race}_${S.sex}_${S.realm}`;if(artPre===k||!RACE_ART[`${S.race}_${S.sex}`])return;artPre=k;
  setTimeout(()=>{if(!S||S.dead)return;for(const a of [realmArt(),realmArt(Math.min(6,S.realm+1))])for(const u of [a.src,a.mask])if(u)new Image().src=u},2500);
}
const H2_TABS=[['craft','百藝'],['world','江湖'],['cave','洞府'],['sect','宗門'],['bag','行囊']];
const h2Ic=k=>`<img class="h2-ic" src="./img/icons/${k}.webp" alt="" width="48" height="48" draggable="false">`;
// 執念未了結：委託板、仙途指引、任務、人際先不出現，了結後開放
// 讀檔時別的系統會先呼叫，所以用函式宣告；h2Ready 之前一律視為不限制
var h2Ready;
function h2Fate(){const f=S?.fate;return !!(f&&f.id!=='free'&&!f.done)}
// 執念期間精簡只套用在改版後才開始的角色（S.unl：第一世、S.nq：所有新角色）；改版前的存檔保留江湖
function h2Slim(){return !!(S?.unl||S?.nq)&&h2Fate()}
function h2Quiet(){return !!h2Ready&&h2On&&h2Slim()}
const H2_KEYHOLE='<svg class="h2-lk" viewBox="0 0 24 24" aria-label="未開放"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.500v11h-13V10zm2.200 0h5.600V7a2.800 2.800 0 0 0-5.600 0z"/></svg>';
const h2Old=a=>document.querySelector(`.acts [data-a="${a}"]`)?.click();
const h2Num=v=>Math.round(v*10)/10;
const h2Alert=()=>{
  const A=[],ahe=h2Ahe();
  if(saveFail)A.push(['尚未儲存進度','先備份存檔碼','save','存檔']);
  if(ahe!==null&&h2AheBad(ahe))A.push([h2AheTxt(ahe).replace('還能撐','只剩'),S.fate.sleep?'記得續棺':'閉關前先續命','fate',S.fate.sleep?'續棺':'續命']);
  if(hurt())A.push([`傷勢未癒・${S.inj} 個月`,'修煉只剩七成','heal','療傷']);
  if(S.flags.traitor===1&&S.m<(S.flags.huntEnd||0))A.push([`${trN()}叛徒・執法堂追捕中`,`還要躲 ${secMoFmt(S.flags.huntEnd-S.m)}`]);
  if(S.org?.strike)A.push(['已被記過一次','今年再不足就降級','task','做任務']);
  if(S.guilt>0)A.push([`心中有愧・${S.guilt} 個月`,'修煉 −15%']);
  return A;
};
const h2Mentor=()=>{if(!S.org||!hasMaster())return '';const id=masterId(),n=S.npc?.[id];return n?.alive&&!n.crisis&&(n.st===1||n.st===2)?id:''};
const h2Urgent=()=>questList().some(q=>q.left!==null&&q.left<=2);
// 阿禾（或玉棺）剩幾個月
const h2Ahe=()=>{const f=S.fate;return !f||f.id!=='cure'||f.done||f.aheDead||f.phase<1?null:Math.max(0,f.sleep?f.coffinUntil-S.m:f.sick|0)};
const h2AheBad=m=>m<=(S.fate.sleep?120:36);
const h2AheTxt=m=>`阿禾${S.fate.sleep?'的玉棺':''}還能撐 ${secMoFmt(m)}`;
function h2Adv(){const g=h2Fate()&&!S.fate.mail?fateCurrentGuide():null,p=g&&fateProg(g.txt);return !!(p&&p.a<p.b&&g.txt.includes('外出歷練'))}

/* 分階段開放：只有第一世新角色有 S.unl；第二世、舊存檔沒有這個欄位，全部開放。開過就不再鎖回。切到舊版首頁時照舊規則，不上鎖 */
const H2_LOCK={get lq(){return rx('踏入煉氣後開放')},home:'第一次歷練回來後開放',zhen:'得到陣圖後開放',rel:'遇見第一位故人後開放',lw:'遇見第一縷靈物後開放',mount:'得到坐騎或可騎乘的二次進化靈寵後開放'};
const H2_NEED={explore:'lq',tour:'lq',world:'lq',wt:'lq',shop:'lq',quest:'lq',join:'lq',art:'lq',craft:'home',alch:'home',tal:'home',qi:'home',cave:'home','df-field':'home','df-pet':'home',array:'home',zhen:'zhen',rel:'rel','df-lw':'lw','df-mount':'mount'};
function h2Lock(k){if(!h2Ready)return '';const n=H2_NEED[k];return h2On&&S?.unl&&n&&!S.unl[n]?H2_LOCK[n]:''}
const H2_WHEN={
  lq:()=>S.realm>=1,home:()=>!!S.flags.explored,
  zhen:()=>zKnownPlans().length>2||(S.zhen?.xp||0)>0||['zpu','canpan','zp1','zp2','zp3','zp4','zp5'].some(k=>has(k)),
  rel:()=>Object.values(NPC).some(n=>n.met?.())||Object.values(S.wn||{}).some(w=>w.k>0)||Object.values(S.tn||{}).some(t=>t?.s>0),
  lw:()=>!!(S.lw?.length||S.lwSeen?.length),mount:()=>!!(S.mounts?.length||S.ride||(S.pets||[]).some(p=>p.st>=2&&PRIDE[p.sp]))
};
const H2_NEWS={home:'初次歷練歸來，百藝與洞府已開放。',zhen:'得到陣圖，百藝的陣法已開放。',lw:'見過天地靈物，洞府的靈物錄已開放。',mount:'有了坐騎，洞府的坐騎已開放。'};
function h2Unlock(){
  if(!S?.unl||S.dead||creating||S.needMode||$('modal').open)return;
  let hit='';
  for(const k in H2_WHEN){if(S.unl[k]||!H2_WHEN[k]())continue;S.unl[k]=1;hit=k==='lq'?k:hit||k;if(h2On&&H2_NEWS[k])log(H2_NEWS[k],'gold')}
  if(!hit)return;
  if(hit==='lq'&&h2On&&S.fate?.id==='cure'&&!S.fate.done&&!S.fate.aheDead)log('【主線】坊市與歷練已開放，可以為阿禾尋藥了。到「主線」送續命藥材回青石村。','gold');
  save();if(hit==='lq'&&h2On)h2Open='newqi';
}
let h2TipT=0;
function h2Tip(t){const e=$('h2Tip');e.textContent=t;e.hidden=false;clearTimeout(h2TipT);h2TipT=setTimeout(()=>{e.hidden=true},2600)}

/* 目前沒完成的里程碑：先看本境界，再看較早的；點進去看不算完成，按略過才換下一項 */
function h2Mile(){
  const L=XIANTU_STEPS.filter(s=>(S.org||s.id!=='xt2b')&&!xtClaimed()[s.id]&&xtUnlocked(s)&&!s.ok()&&!S.flags.h2skip?.[s.id]);
  return L.find(s=>s.req===S.realm)||L[0]||null;
}
const h2MileName=m=>m.n.replace(/（.*/,'');
const H2_MILE={
  xt2:()=>xtField()?[`拜入宗門或書院，或完成 3 件支線（${Math.min(3,Object.values(S.qdone||{}).filter(v=>v===1).length)}/3）`,[['org','宗門／書院'],['tour','下山遊歷']]]:['先外出歷練一次',[['explore','外出歷練']]],
  xt2b:()=>['完成 1 次宗門或書院任務',[['task','接任務']]],
  xt3:()=>['開啟靈石輔修，再閉關 1 個月',[['sec','去閉關']]],
  xt3b:()=>h2Lock('craft')?['先歷練一趟，開放百藝',[['explore','外出歷練']]]:['煉丹、制符、煉器，任一做一次',[['craft','去百藝']]]
};
const h2MileTxt=m=>H2_MILE[m.id]?.()[0]||m.d;
function h2MileSheet(){
  const m=h2Mile(),own=H2_MILE[m.id]?.();let body;
  if(own)body=`<p>${own[0]}</p><div class="h2-btns">${own[1].map(([k,t],i)=>`<button type="button" class="${i?'':'go'}" data-h="${k}">${t}</button>`).join('')}</div>`;
  else{const d=document.createElement('div');d.innerHTML=rx(S.realm===2?xtZhuji(m.id):S.realm===3?xtGold(m.id):'');const x=d.querySelector('.xt-line');body=`<p>${m.d}</p>${x?`<div class="h2-guide"><div class="xt-prep">${x.outerHTML}</div></div>`:''}`}
  return [h2MileName(m),`${m.stage}里程碑`,`${body}<p class="h2-note">獎勵：<span class="au">${m.rw}</span></p>${h2Row('','mq','全部里程碑','查看進度與獎勵')}<button type="button" class="h2-skip" data-h="mskip">略過這一項</button>`];
}

/* 下一個大境界：里程碑都做完、也沒接委託時顯示 */
const H2_PREP={1:['zjd','calm'],2:['jcd','calm'],3:['dhd','calm'],4:['hus','heal'],5:['poxu','hus']};
const H2_PREPTXT={get zjd(){return rn(2)+'成功率 +20%'},get jcd(){return rn(3)+'成功率 +15%、品質提升'},dhd:'心魔關成功率 +15%',calm:'成功率 +8%、心魔影響減半',hus:'替你擋一次重傷或致命傷',heal:'渡劫時回復肉身',poxu:'心魔關更穩、天雷傷害降低'};
const h2Rate=()=>S.realm===3?['合計成功率',chanceTotal3()]:S.realm===4?['扛過天劫後的成功率',chanceAfterTrib()]:S.realm===5?['過心魔關與天劫後的成功率',chance()]:['成功率',chance()];
function h2Goal(){
  if(capDone()||S.realm>=REALMS.length-1)return null;
  const nx=rn(S.realm+1),left=Math.max(0,Math.ceil(need()-S.xw)),law=S.realm===5&&!lawAny();
  if(canBreak())return {tag:'下一步',t:`可以衝擊${nx}`,s:hurt()?'帶傷在身，建議先療傷':h2Rate().join(' ')+'%',go:'break',act:'前往',c:'gold'};
  if(!S.realm)return {tag:'下一步',t:'先閉關，修滿就能引氣入體',go:'sec',act:'前往'};
  return {tag:'下一步',t:`準備衝擊${nx}`,s:law?'還缺一道小成的法則':lastStage()?`修為還差 ${left}`:`先修到${rn()}${R().st[R().st.length-1]}`,go:'goal',act:'看看'};
}
const h2LawOk=()=>!!S.lawStudy||S.lawPick>0||LAWK.some(k=>lawHeld(k));
function h2GoalSheet(){
  const nx=rn(S.realm+1),[lb,v]=h2Rate(),left=Math.max(0,Math.ceil(need()-S.xw)),list=[];
  list.push(`<div class="h2-row flat"><span><b>${rn()}${R().st[R().st.length-1]}、修為修滿</b><small class="${lastStage()&&!left?'g':'r'}">${lastStage()?left?`修為還差 ${left}`:'已修滿':`目前${R().st[S.stage]}，這一階還差 ${left}`}</small></span></div>`);
  if(S.realm===5&&!lawAny())list.push(h2Row('','gp-law','參悟一道法則到小成',`<q class="r">${S.lawStudy?`參悟中 ${Math.floor((S.lawStudy.p||0)/12)}／10 年`:h2LawOk()?'到靈物錄參悟，每層閉關十年':'還沒有天地靈物，要先在歷練時收服一縷'}</q>`));
  if(hurt())list.push(h2Row('','heal','先把傷養好',`<q class="r">還要 ${S.inj} 個月，帶傷衝關 −10%</q>`));
  if(S.demon>0)list.push(`<div class="h2-row flat"><span><b>化解心魔</b><small class="r">心魔 ×${S.demon}，行善可化解</small></span></div>`);
  for(const id of H2_PREP[S.realm]||[]){const n=pqCount(id),from=id==='hus'?'制符房可畫':id==='poxu'?'丹房可煉':`坊市 ${price(id)} 靈石`;
    list.push(h2Row('','gp-'+id,ITEMS[id].n,`${H2_PREPTXT[id]}・${n?`<q class="g">行囊有 ${n}</q>`:from}`))}
  return [`準備衝擊${nx}`,`目前${lb} ${v}%`,`${list.join('')}<p class="h2-note">丹藥與符籙可備可不備，沒有也能衝關。</p>`];
}
const h2WtDue=()=>(S.wt?.acc||[]).find(a=>a.st===2||a.m0+2-S.m<=1);
/* 指引固定一行：主線 → 可領獎 → 仙途指引（當下建議、未完成的里程碑）→ 已接的委託 → 下一個大境界 */
function h2Line(){
  const f=S.fate;
  if(!f)return {tag:'主線',t:FATE_OPEN?'選擇「執念入道」或「自由問道」':'自由問道：沒有主線約束',go:'fate',act:FATE_OPEN?'選擇':'確定',c:'gold'};
  if(f.id!=='free'&&f.mail)return {tag:'來信',t:f.mail.title,s:f.mail.from,go:'fate',act:'查看',c:f.mail.urgent?'red':'gold'};
  if(h2Fate()){
    const g=fateCurrentGuide(),p=g&&fateProg(g.txt),sub=g?String(g.sub).replace(/^[^・]*小任務\s*\d+\/\d+・/,''):'';
    const flaw=f.id==='cure'?(f.flaw?`已握破綻 ${f.flaw} 條`:''):`已握宿敵破綻 ${f.flaw||0} 條`;
    return {tag:'主線',t:g?(p?g.txt.replace(p.full,''):g.txt):'持續修煉中',p,s:[sub,flaw].filter(Boolean).join('・'),go:'fate',act:fateBlocked()?'前往':'詳情',c:fateBlocked()?'red':''};
  }
  const bar=$('mqBar');
  if(bar.classList.contains('ready')){const m=$('mqTxt').textContent.match(/^【.*?】(.+) 已達成（(.+)）$/);return {tag:$('mqTag').textContent,t:m?m[1]+'・已達成':$('mqTxt').textContent,s:m?'獎勵：'+m[2]:'',go:'mq',act:$('mqAct').textContent.replace(/\s*›/,''),c:'gold'}}
  const hint=$('xtAdvice');
  if(hint.innerHTML&&!hint.querySelector('.xt-path')){
    const t=!S.realm?(canBreak()?'突破後開放歷練與江湖':'先閉關，修滿就能引氣入體'):
      (hint.querySelector('.xt-line span')||hint.querySelector('button')).textContent;
    return {tag:'指引',t,go:'guide',act:'看看',c:S.flags.h2seen===t?'':'gold',key:t};
  }
  const m=h2Mile();
  if(m)return {tag:'指引',t:h2MileName(m),s:h2MileTxt(m),go:'mile',act:'看看',c:S.flags.h2seen===m.id?'':'gold',key:m.id};
  const n=wtNext();
  if(S.wt?.acc?.length&&n&&!n.go)return {tag:'委託',t:n.big,s:n.sub.replace(/^下一步・/,''),go:'next',act:'前往'};
  return h2Goal()||{tag:'任務',t:'查看里程碑與獎勵',go:'mq',act:'查看'};
}
/* 首頁指引只有一行：去掉贅字，太長就只留第一句；全文在點進去的頁面 */
const H2_CUT=[[/^.*(小任務.*(完成|圓滿)|整備已足)！請?/,''],[/^.*一戰負傷，/,''],[/，備好(百年紫參).*/,'，備$1'],[/，備好火靈芝與千年雪蓮.*/,'，備兩味主藥'],[/^煉築基丹需(.+?)或對應丹方.*/,'煉築基丹需$1或丹方'],[/^(.{2}巔峰)有境界守關.*/,'可挑戰境界守關'],[/^四階以上法寶要用妖丹強化.*/,'四階法寶強化材料'],[/^煉築基丹還缺(.+、.+)。$/,'缺$1'],[/^煉築基丹還缺/,'築基丹缺'],[/^築基丹可助衝關，清河坊市丹鋪售/,'坊市築基丹'],[/累計/g,''],[/^持有.{2}，(?=可參悟)/,''],[/^衝關未成，/,''],[/^材料已齊，可試煉/,'材料齊，可煉'],[/^材料齊(.*)輔助.*/,'材料齊$1'],[/有機會遇見/,'找'],[/^三道線索已齊・/,''],[/^已至.{2}中期、修為受阻！/,''],[/^點擊(主線|前往)?/,''],[/^蠱母已到手！(?=.)/,''],[/^(靈氣已盈|傷勢已癒)，/,''],[/^請?在洞府(按)?/,''],[/請(先)?/g,'$1'],[/「?外出歷練」?(或|／)「?下山遊歷」?/g,'歷練或遊歷'],[/「?宗門・書院」?/g,()=>S?.org?inAcad()?'書院':'宗門':'宗門或書院'],[/宗門／書院任務/g,'任務'],[/任選丹、符、器、陣，(累計)?/,''],[/(進行|前往)(?=歷練|「)/g,''],[/[「」]/g,''],[/。$/,'']];
function h2Short(t,n=15){
  for(const [a,b] of H2_CUT)t=t.replace(a,b);
  // 兩種材料寫不下就只說缺幾種，點進去看全文；× 與數字只佔半格
  if(/^缺.+、/.test(t)&&t.replace(/[×\d]/g,'').length+t.replace(/[^×\d]/g,'').length*.6>n)t=`築基丹還缺 ${t.split('、').length} 種材料`;
  if(t.length>n)t=t.replace(/（[^（）]*）/g,'');
  if(t.length>n){const c=t.split(/[，；。！]/)[0];if(c.length>3)t=c}
  return t.replace(/[・，]$/,'');
}
function h2LineHtml(L){
  const max=Math.floor((Math.min(innerWidth,440)-176)/15),n=max-(L.p?3:0),d=L.go==='mile'&&L.s?h2Short(L.s,99):'',t=d&&d.length<=n?d:h2Short(L.t,n);
  const s=L.go!=='mile'&&L.s&&!L.p&&t.length+L.s.length<max?` <small>${esc(L.s)}</small>`:'';
  return `<button type="button" class="h2-box h2-line ${L.c||''}" data-h="line"><i>${L.tag}</i><span><b>${esc(t)}</b>${L.p?`<em>${L.p.a}/${L.p.b}</em>`:''}${s}</span><em>${L.act} ›</em></button>`;
}
/* 最多兩條：最急的提醒一條、指引一條；沒有提醒時才把阿禾的倒數放上來 */
function h2Strip(A,ahe){
  const rest=A.length-1+(ahe!==null&&!h2AheBad(ahe)?1:0)+(S.demon>0?1:0);
  if(A.length){const [t,s,h,b]=A[0];return `<section class="h2-box h2-warn"><p><b>${t}</b><small>${s}</small></p>${rest?`<button type="button" class="h2-all" data-h="all"><u>還有 ${rest}</u></button>`:''}${h||!rest?`<button type="button" data-h="${h||'all'}">${b||'狀態'} ›</button>`:''}</section>`}
  return ahe!==null?`<button type="button" class="h2-box h2-ahe" data-h="fate"><span>${h2AheTxt(ahe)}</span><em>主線 ›</em></button>`:'';
}
function h2Panel(){
  const rt=rate(true),left=Math.max(0,Math.ceil(need()-S.xw)),last=lastStage(),ready=canBreak(),stall=fateBlocked();
  const mo=rt>0?Math.ceil(left/rt):0,adv=h2Adv(),cap=capDone();
  const title=last?BRK[rk()][S.realm]:rn()+R().st[S.stage+1];
  let info=`<span>修為還差 ${left}</span>`,big='',one='';
  if(stall)info='<span class="r">先了結執念</span>';
  else if(cap)info='<span class="g">根基已圓滿</span>';
  else if(atRealmCap())info=`<span>根基 ${h2Num(S.base||0)}/10</span>`;
  else if(atNeck())info='<span class="g">修為已滿</span>';
  else if(last&&hurt())info='<span class="r">先療傷再衝關</span>';
  else if(last&&mo)info=`<span>約 ${secMoFmt(mo)}後可${S.realm===4?'渡劫':'突破'}</span>`;
  if(last&&S.realm&&S.realm<REALMS.length-1&&!stall){
    const c=[];
    if(S.realm===5&&!lawAny())c.push('<span class="r">法則未小成</span>');
    if(S.demon>0)c.push(`<span class="r">心魔 ×${S.demon}</span>`);
    if(S.ins>0)c.push(`<span class="g">衝關 +${Math.min(S.ins,40)}%</span>`);
    // 條件和標題同一行；放不下由 h2Render 量過再另起一行
    one=c.map(x=>`<i>・</i>${x}`).join('');
  }
  if(cap)big='<button type="button" class="h2-big line" data-h="cap"><b>圓滿坐化</b><small>結束此世，多帶一項前世印記</small></button>';
  else if(ready)big=`<button type="button" class="h2-big" data-h="break"><b>${S.realm===4?'渡劫':'突破'}</b><small>${esc($('bBreakSub').textContent)}</small></button>`;
  if(gdOn&&peakNow()==='lianxu'&&gdReady('lianxu')){const pk=`<button type="button" class="h2-big line" data-h="peak"><b>境界守關</b><small>${GUARD.lianxu.n}${gdS('lianxu').w?'':'・首勝未得'}</small></button>`;big=big?`<div class="h2-pk2">${pk}${big.replace('結束此世，','')}</div>`:pk}
  const a=h2Ahe();
  let sec=['自訂年月',''];
  if(stall)sec=['修為停滯','r'];else if(cap)sec=['已無寸進',''];else if(a!==null&&a<=secxCap()*12)sec=[a>12?`最多 ${Math.floor((a-1)/12)} 年`:a>1?`最多 ${a-1} 個月`:'先續命','r'];
  else if(atNeck())sec=['打磨根基',''];else if(S.realm>=5)sec=['最長百年',''];
  const ex=hurt()?['帶傷易重傷','r']:adv?['主線 +1','au']:['一月',''],to=adv?['主線 +1','au']:['十日起',''];
  const b=(k,n,[s,c],go)=>{const lk=h2Lock(k);return `<button type="button" class="${lk?'lock':go?'go':''}" data-h="${k}"><b>${n}</b><small class="${lk?'':c}">${lk?rn(1)+'開放':s}</small></button>`};
  return `<section class="h2-box h2-act"><div class="h2-hd"><b>${title}</b><p>${info}</p>${one?`<p>${one}</p>`:''}</div>${big}<div class="h2-three">${b('sec','閉關',sec,!big&&!stall)}${b('explore','歷練',ex)}${b('tour','遊歷',to)}</div></section>`;
}
// Only fetch the small, installation-cached pack on an actual image failure.
// Never put a thumbnail under the original URL. Recovery only touches the art.
let offlinePaintings;
function watchPainting(view,key,selector,portrait){
  const pictures=selector?[...view.querySelectorAll(selector)]:[];
  const face=portrait&&view.querySelector(portrait);
  const scene=!selector&&!portrait;
  const url=pictures[0]?.getAttribute('src')||'./img/realms/'+key+'.webp';
  const probe=pictures[0]||new Image();
  function paint(src){
    for(const img of pictures){img.src=src;img.hidden=false}
    if(face)face.style.backgroundImage='url("'+src+'")';
    if(scene)view.style.setProperty('--scene','url("'+src+'")')
  }
  async function missing(){
    probe.onerror=null;
    // A read-only page can be detached and restored by the back button.
    if(!view.isConnected)return view.addEventListener('artresume',missing,{once:true});
    let timer,busy=false,done=false,delay=5000;
    function stop(){
      done=true;clearTimeout(timer);
      window.removeEventListener('online',retry)
    }
    function later(){timer=setTimeout(retry,delay);delay=Math.min(90000,delay*2)}
    function retry(){
      clearTimeout(timer);
      if(!view.isConnected){stop();return view.addEventListener('artresume',missing,{once:true})}
      if(view.closest('[hidden]'))return stop();
      if(done||busy)return;
      if(document.hidden||!navigator.onLine)return later();
      busy=true;
      const full=new Image();
      full.onload=()=>{stop();paint(url)};
      full.onerror=()=>{busy=false;later()};
      full.src=url
    }
    window.addEventListener('online',retry);
    later();
    offlinePaintings??=fetch('./img/standby.json').then(r=>r.json()).catch(()=>offlinePaintings=null);
    const mini=(await offlinePaintings)?.[key];
    if(done)return;
    if(mini)paint('data:image/webp;base64,'+mini);
    else for(const img of pictures)img.hidden=true
  }
  probe.onerror=missing;
  if(!pictures.length)probe.src=url;
  if(probe.complete&&!probe.naturalWidth)missing()
}

function h2Render(){
  if(S?.sky?.at&&!S.dead){$("h2").hidden=true;return}
  document.documentElement.classList.toggle('jx-h2',h2On);
  const root=$('h2');root.hidden=!h2On;
  if(!h2On||!S)return;
  const fate=h2Slim(),advance=!S.dead&&canBreak()&&!capDone()&&!fateBlocked();
  $('h2Main').innerHTML=`<section id="valley"><img class="vMountains" alt="" src="./mortal/valley.webp" fetchpriority="high">
    <div class="vHero"><img alt="" src="./mortal/traveller.webp"></div>
    <header>
      <button data-h="me" class="portrait" aria-label="人物資料"></button>
      <button data-t="path" class="vGauge h2-realm"><strong id="vTitle"></strong><span id="vValue"></span><i><b></b></i></button>
      <div class="vStats"><span id="vStone"></span><span id="vAge"></span>${advance?'<button class="riseNow" data-h="break">可突破</button>':''}</div>
      <button data-h="menu" aria-label="選單" class="vMenu"><i></i>選單</button>
    </header>
    <div class="vName">凡塵界<small>九霄</small></div>
    <nav aria-label="隨身" class="vSide">${valleyQuick.map(([k,t,ic])=>
      `<button ${k==='paths'?'data-t':'data-h'}="${k}"><i><img src="./img/icons/${ic}.webp" alt=""></i><b>${t}</b></button>`).join('')}</nav>
    <button data-h="book" class="vBook">因果簿</button>
    <aside class="vFlags">
      <button data-sky="gate">${S.jyPend===1?'九幽去留':S.realm>=4&&!S.sky?.top?'飛升安頓':'界門'}</button>
      ${moOn()?'<button data-h="tide">魔潮 '+(S.mo.end-S.m)+'月</button>':''}
      ${advance?'':capDone()||canBreak()?'<button data-t="path">晉境</button>':h2Alert().length?'<button data-t="path">近況</button>':''}
    </aside>
    <footer>
      <div class="vStrip"><button data-h="log" id="vDate"></button><button data-h="mind" id="vMind"></button></div>
      <nav aria-label="修行行程">${valleyActions.map(([k,t],i)=>
      `<button ${k==='sect'?'data-t':'data-h'}="${k}" style="--x:${-i*100}%"><img alt="" src="./mortal/scrolls.webp"><b>${t}</b></button>`).join('')}</nav>
    </footer></section>`;
  const view=$('valley');
  const picture=view.querySelector('.vMountains');
  picture.onerror=()=>{
    picture.onerror=null;
    view.classList.add('plain');
    picture.src=realmArt().src;
  };
  watchPainting(view,'traveller','.vHero img');
  watchPainting(view,'scrolls','footer img','.portrait');
  for(const img of view.querySelectorAll('.vSide img'))img.onerror=()=>img.hidden=true;
  // 圖檔讀取可能早於事件註冊完成。
  for(const img of view.querySelectorAll('.vMountains,.vSide img'))if(img.complete&&!img.naturalWidth)img.onerror?.();
  const limit=need();
  $('vTitle').textContent=rn()+(R().st[S.stage]||'');
  $('vValue').textContent='修為 '+Math.floor(S.xw)+' / '+limit;
  view.querySelector('.vGauge b').style.width=clamp(S.xw*100/limit,0,100)+'%';
  $('vStone').textContent='靈石 '+fmtStones(S.stones);
  $('vAge').textContent='壽元 '+$('age').textContent;
  $('vDate').textContent=$('date').textContent;
  $('vMind').textContent=hurt()?'負傷 '+S.inj+' 月':'心境 '+Math.round(S.xj);
  view.classList.toggle('full',advance);
  if(advance)$('vTitle').textContent+=' ›';
  if(h2Open)h2Draw();
  if(fate)S.flags.h2fate=1;
  else if(S.flags.h2fate&&!S.dead&&!$('modal').open){delete S.flags.h2fate;save();if(!h2Fate())h2Show('opened')}
}

/* 第一層選單 */
const h2Row=(ic,h,n,s,r='')=>{const lk=h2Lock(h);return `<button type="button" class="h2-row${lk?' lock':''}" data-h="${h}">${ic?h2Ic(ic):''}<span><b>${n}</b><small>${lk||s}</small></span><em>${lk?H2_KEYHOLE:r+' ›'}</em></button>`};
const h2Tile=(ic,h,n,s)=>{const lk=h2Lock(h);return `<button type="button" class="h2-tile${lk?' lock':''}" data-h="${h}">${h2Ic(ic)}<b>${n}</b><small>${lk||s}</small>${lk?H2_KEYHOLE:''}</button>`};
const h2New=L=>L.map(([i,n,s])=>`<div class="h2-row flat">${h2Ic(i)}<span><b>${n}</b><small>${s}</small></span></div>`).join('');
/* V17.6.47：宗門主頁併入底部選單，一次點到 */
function h2Sect(){
  const mc=masterCrisis(),mt=h2Mentor(),ac=inAcad(),q=quota(),cur=orgCur(),c=S.org.c,left=duesLeft(),r=S.org.r,y=year();
  const row=(b,sub,h,t,k='',bad)=>`<div class="h2-row h2-org"><span><b>${b}</b><small class="${bad?'r':''}">${sub}</small></span>${h?`<button type="button" data-h="${h}" class="${k}" ${k==='off'?'disabled':''}>${t}</button>`:''}</div>`;
  const tile=(ic,h,n,sub,off)=>`<button type="button" class="h2-row" data-h="${h}" ${off?'disabled':''}>${h2Ic(ic)}<span><b>${n}</b><small>${sub}</small></span></button>`;
  let up='',btn='';
  if(!ac&&!S.org.guest&&r+1<SRANK.length){
    const n=r+1,cost=promoCost(n),need=[];if(!rankOk(n))need.push(rankReq(n));if(c<cost)need.push(`${cost-c} 貢獻`);if(n===3&&(S.org.best||0)<2)need.push('大比前三');
    up=`<div class="h2-bar"><i style="width:${clamp(c/cost*100,0,100)}%"></i></div><div class="h2-sub"><span class="${need.length?'r':'g'}">${need.length?`晉升${SRANK[n]}：差 ${need.join('、')}`:`可以晉升${SRANK[n]}`}</span><span>${c}／${cost}</span></div>`;
    if(!need.length)btn='<button type="button" data-h="opromo" class="go">晉升</button>';
  }
  const dy=y%10<=5&&S.org.dbY!==y?y-y%10+5:y-y%10+15,db=dabiCan(),tried=S.org.exY===y,ask=S.org.mY===y,st=storyList().length;
  return [orgN(),`${cur} ${c}`,
    (mc?`<button type="button" class="h2-row bad" data-h="crisis"><span><b>師尊遇劫・速往救援</b><small>剩 ${Math.max(1,mc.dl-S.m)} 個月，逾期恐將隕落</small></span><em>前往 ›</em></button>`:'')
    +(mt?`<button type="button" class="h2-row bad" data-h="mentor"><span><b>師尊${S.npc[mt].st===2?'道基受損':'重傷'}</b><small>可送丹藥相救</small></span><em>送丹 ›</em></button>`:'')
    +`<div class="h2-rank"><div class="h2-row h2-org">${h2Ic('sect')}<span><b>${ac?`第 ${Math.floor((S.m-S.org.m0)/12)+1} 年`:rankName()}</b><small>累計${cur} ${S.org.earned||0}${ac?'・學制三十年':S.org.paidAll?`・累計年貢 ${S.org.paidAll}`:''}</small></span>${btn}</div>${up}</div>`
    +(S.org.strike?'<div class="h2-row bad"><span><b>已被記過一次</b><small>今年再繳不足就會被降級</small></span></div>':'')
    +(q?left?row(`今年年貢${duesTxt()}`,`${duesWhy()}・${12-S.m%12} 個月後結算`,c?'opay':'task',c?c<left?`先繳 ${c}`:'繳年貢':'做任務','',duesShort()>0):row('今年年貢',duesCovered()?'已由預繳涵蓋':'已經繳清'):'')
    +(!ac&&!mc&&hasMaster()?row('請師父指點',ask?'今年已請教過':'一個月・每年一次','omaster',ask?'已請教':'請教',ask?'off':''):!ac&&masterDead()?row('師尊已仙逝','無法再請教'):'')
    +(ac?`<div class="h2-lec"><b>講堂聽講</b><small>一個月</small><div>${[['alch','丹道'],['tal','符道'],['qi','器道'],['zhen','陣道']].map(([k,n])=>`<button type="button" data-h="olec-${k}">${n}</button>`).join('')}</div></div>`+row('院試',tried?'今年已考過':`一個月・每年一次・把握 ${examP()}%`,'oexam',tried?'已考過':'應考',tried?'off':''):'')
    +`<div class="h2-grid h2-sg">${tile('task','task',ac?'書院委託':'宗門任務',`${st?`找上門 ${st}・`:''}可接 ${board().filter(t=>!t.st).length}`)}${tile('trade','trade',ac?'院值殿':'貢獻堂','丹藥、功法、材料')}${tile('hall','hall',ac?'書院洞府':'宗門洞府',`修煉 +${caveB()+sectRootB()}%`)}${tile('bag','oturn','上繳所得',`材料換${cur}`)}${tile('art','odabi',ac?'書院大賽':'宗門大比',db?'今年舉行・一個月':`九霄曆 ${dy} 年`,!db)}${tile('gf','ointro',ac?'書院介紹':'宗門介紹',ac?'學制、退學':S.org.guest?'待遇、辭去客卿':'職位表、離宗')}</div>`];
}
const H2_SHEET={
  craft:()=>['百藝','丹・符・器・陣',`<div class="h2-grid">${h2Tile('pill','alch','煉丹','開爐煉製丹藥')}${h2Tile('talis','tal','制符','繪製符籙')}${h2Tile('forge','qi','煉器','鍛造法寶')}${h2Tile('array','zhen','陣法','佈陣、升層')}</div>`],
  world:()=>{const v=visitPending().length,w=S.wt;return ['江湖',`名聲 ${S.fame||0}`,
    h2Row('wt','wt','委託板',$('wtSub').textContent.split('・')[0],h2WtDue()?h2WtDue().st===2?'<q class="au">可以交付</q>':'<q class="r">本月底前要交</q>':w?.cards?.length?`<q class="au">可接 ${w.cards.length}</q>`:'')
    +h2Row('shop','shop','清河坊市','買賣丹藥、藥材、書籍')
    +h2Row('quest','quest','任務',`<q class="${h2Urgent()?'r':xtClaimable().length||jyFinaleReady()?'au':''}">${h2Urgent()?'有支線快到期':$('qcount').textContent}</q>`)
    +h2Row('rel','rel','人際','好感・情緣',v?`<q class="au">口信 ${v}</q>`:'')]},
  cave:()=>['洞府','田・寵・陣・靈物',`<div class="h2-grid">${h2Tile('field','df-field','靈田','播種、收成')}${h2Tile('pet','df-pet','靈寵','餵養、進化、出戰')}${h2Tile('array','array','洞府大陣','看生效中的陣法')}${h2Tile('lw','df-lw','靈物錄','收服、煉化、融合')}</div>${h2Row('mount','df-mount','坐騎','縮短外出路程')}`],
  sect:h2Sect,
  bag:()=>['行囊',`靈石 ${fmtStones(S.stones)}`,h2Row('bag','bag','全部物品','丹藥・材料・雜物')+h2Row('art','art','法寶','裝備・本命')+h2Row('talent','talent','天賦',(S.talent||[]).length?`已覺醒 ${S.talent.length} 項`:'尚未覺醒')],
  menu:()=>{const pv=[...document.querySelectorAll('.acts [data-preview] button')];return ['選單',h2VerNo(),
    '<div class="h2-grid">'+H2_TABS.filter(([k])=>k!=='sect').map(([k,t])=>'<button class="h2-tile" data-t="'+k+'">'+h2Ic(k)+'<b>'+(k==='world'&&h2Slim()?'坊市':t)+'</b><small>'+(h2Lock(k)||'')+'</small></button>').join('')+'</div>'+
    (h2Slim()?'':h2Row('wt','wt','江湖委託',$('wtSub').textContent))+h2Row('','log','修仙紀事','此生經歷')+h2Row('','all','全部狀態','傷勢、加成與提醒')+
    h2Row('','save','存檔','切換角色、備份存檔碼')+h2Row('','help','玩法說明','各系統的規則')+h2Row('','ver','版本說明','這一版改了什麼')
    +(S.fate&&S.fate.id!=='free'&&S.fate.done?h2Row('','fate','主線紀錄','回顧本世執念'):'')
    +pv.map((b,i)=>h2Row('','pv-'+i,b.textContent,'只有測試站才有')).join('')
    +h2Row('','old','切回舊版首頁','隨時可以再切回來')+h2Row('','reset','<q class="r">重新開始</q>','放棄目前角色')]},
  sec:h2Sec,
  guide:()=>{const L=h2Line();return ['仙途指引',rn(),`<div class="h2-guide">${$('xtAdvice').innerHTML}</div>${h2Row('','mq','里程碑與獎勵','達成就能領取')}`]},
  newqi:()=>{const f=h2Slim(),a=h2Ahe();return [`踏入${rn(1)}期`,'新開放',h2New([['mount','歷練、遊歷','出門找機緣、遇見人'],f?['shop','坊市','買賣丹藥、藥材、書籍']:['world','江湖','委託板、坊市、任務'],['sect','拜入宗門','先前只能看，現在可以拜師'],['art','法寶','在行囊裡裝備'],...(a!==null?[['pill','送藥回鄉',h2AheTxt(a)+'，到「主線」送藥']]:[])])+'<p class="h2-note">第一次歷練回來，再開放百藝與洞府</p>']},
  mile:h2MileSheet,
  goal:h2GoalSheet,
  opened:()=>['執念了結','新開放',h2New([['world','江湖','「坊市」變回「江湖」'],['wt','委託板','接江湖委託，賺靈石'],['rel','人際','遇過的人，好感都還記著'],['quest','任務','里程碑、九幽之謎']])+'<p class="h2-note">往後和自由問道一樣</p>'],
  tide:()=>['九幽魔潮',`剩 ${S.mo.end-S.m} 個月`,'<p class="h2-note">九幽之門的封印鬆動，魔物從北境裂口湧出。這段期間外出會遇到魔物攻村、小城求援；故人與師尊也可能負傷。守住的村、城越多，魔潮的後患越小。</p>']
};
  H2_SHEET.paths=()=>['山河地圖','選擇行程',
    [['explore','歷練',AREAS],['tour','遊歷',TOURS]].map(([go,n,places])=>
      h2Row('',go,n,places.filter(a=>a.ok()).map(a=>esc(a.n.split('・').pop())).join('、'))).join('')];
  H2_SHEET.path=()=>['修行','每月修為 +'+h2Num(rate(true)),
    (!FATE_OPEN&&S.fate&&S.fate.id!=='free'?'<p>執念入道重新製作中，此存檔可繼續遊玩。</p>':'')+'<div class="h2-low">'+h2Strip(h2Alert(),h2Ahe())+h2Panel()+h2LineHtml(h2Line())+'</div>'+
    h2Row('','realm','境界一覽','境界與壽元')+h2Row('','log','修仙紀事','此生經歷')];
  const valleyQuick=[['bag','行囊','bag'],['gf','功法','gf'],['quest','任務','quest'],['paths','地圖','world']];
  const valleyActions=[['sec','閉關'],['explore','歷練'],['tour','遊歷'],['sect','宗門']];

function h2SecOpts(){return S.realm>=5?[1,12,120,600,1200]:[1,12,36,60,120]}
function h2Sec(){
  const O=h2SecOpts();if(!O.includes(h2Mo))h2Mo=12;
  const n=h2Mo,full=atNeck()&&(S.base||0)>=10,E=full?{mo:0}:secxEst(n),mo=E.mo||n,left=lifeLeft(),bad=[];
  const got=full?'':E.base?`根基 +${h2Num(E.bg)}`:E.stall?'<q class="r">修為停滯</q>':`約 +${E.gain} 修為`;
  if(!full){
    if(mo>=left)bad.push(`壽元只剩 ${secMoFmt(Math.max(0,left))}，閉滿會坐化`);
    if(typeof cureRisk==='function')bad.push(...cureRisk(mo));
    for(const q of S.quests||[]){if(q.due&&q.due-S.m<mo)bad.push(`支線「${QDEF[q.id].n}」會在閉關中到期`)}
    bad.push(...careRisk(mo));
  }
  const tip=full?(capDone()?'根基已圓滿，再閉關不會有寸進':'根基已滿，再閉關不會推進。當設法突破'):E.neck?`約 ${secMoFmt(E.mo)}後到瓶頸，會提前出關`:E.base?'修為已滿，這次閉關打磨根基':n>=120?'修到瓶頸會自動出關；十年以上才可能頓悟':'修到瓶頸會自動出關';
  const m=xjMod(),g=S.gf&&GF[S.gf];
  return ['修煉',`每月修為 +${h2Num(rate(true))}`,`<div class="h2-box in"><div class="h2-hd"><b>閉關 ${secDurTxt(n)}</b><span class="g">${got}</span></div>
    <div class="h2-six">${O.map(v=>`<button type="button" data-h="mo-${v}" class="${v===n?'on':''}">${secDurTxt(v)}</button>`).join('')}<button type="button" data-h="custom">自訂</button></div>
    <button type="button" class="h2-tog" data-h="stone" aria-pressed="${!!S.useStone}"><b>靈石輔修</b><small>月耗 ${stoneCost()}・修煉 +${50+Math.round(zhenB('juling')*.5)}%</small><em class="${S.useStone?'au':''}">${S.useStone?'開':'關'}</em></button>
    ${bad.length?`<ul class="h2-bad">${bad.slice(0,3).map(t=>`<li>${esc(t)}</li>`).join('')}${bad.length>3?`<li>另有 ${bad.length-3} 項，按「自訂」可看全部</li>`:''}</ul>`:''}
    <button type="button" class="h2-big one" data-h="start" ${full?'disabled':''}><b>開始閉關</b></button><p class="h2-tip">${tip}</p></div>
    <div class="h2-box in h2-xj"><b class="${m>1?'g':m<1?'r':''}">心境 ${Math.round(S.xj)}：修煉 ×${m}${m>1?'（80 以上）':''}</b><small>閉關會讓心境慢慢下降，遊歷行善可回復</small></div>
    ${hurt()?`<button type="button" class="h2-row bad" data-h="heal"><span><b>傷勢未癒・還要 ${S.inj} 個月</b><small>修煉只剩七成</small></span><em>療傷 ›</em></button>`:''}
    ${h2Row('gf','gf','功法','參悟・進化',g?`<q>${esc(g.n)}${S.gf==='tuna'?'':' '+CHN[gfCh()]}</q>`:'')}`];
}
function h2Draw(){
  const s=$('h2Sheet'),mk=H2_SHEET[h2Open];
  if(!mk||h2Open==='sect'&&!S.org||h2Open==='tide'&&!moOn()||h2Open==='guide'&&!$('xtAdvice').innerHTML||h2Open==='mile'&&!h2Mile()||h2Open==='goal'&&h2Goal()?.go!=='goal')return h2Hide();
  const [t,r,b]=mk(),top=s.querySelector('.h2-body')?.scrollTop||0,same=s.dataset.k===h2Open;
  s.dataset.k=h2Open;s.hidden=false;$('h2Dim').hidden=false;s.setAttribute('aria-label',t);
  s.innerHTML=`<div class="h2-shd"><b>${t}</b><span>${r}</span></div><div class="h2-body">${b}</div><button type="button" class="h2-close" data-h="x">${h2Parent?'返回選單':'關閉'}</button>`;
  if(same)s.querySelector('.h2-body').scrollTop=top;
  for(const e of $('h2Nav').children)e.classList.toggle('on',e.dataset.t===h2Open);
}
function h2Show(k){
  h2Parent=h2Open==='menu'&&H2_TABS.some(([id])=>id===k)?'menu':'';
  h2Open=k;h2Draw()
}
function h2Hide(){h2Parent='';h2Open='';$('h2Sheet').hidden=true;$('h2Dim').hidden=true;for(const e of $('h2Nav').children)e.classList.remove('on')}

/* 第二層頁面 */
const h2Foot=(t='返回')=>`<div class="row"><button class="go" data-m="close">${t}</button></div>`;
function h2All(mind=false){
  const G={r:[],g:[],'':[]};
  for(const e of $('status').querySelectorAll(':scope>span')){const c=e.cloneNode(true),heal=!!c.querySelector('[data-heal]');c.querySelectorAll('button').forEach(b=>b.remove());
    G[e.classList.contains('r')?'r':e.classList.contains('g')||e.classList.contains('ylnote')?'g':''].push([c.textContent,heal])}
  // 首頁收進「還有」的，這裡都要找得到
  const ahe=h2Ahe();if(ahe!==null)G[h2AheBad(ahe)?'r':''].unshift([h2AheTxt(ahe),'fate']);
  for(const [t] of h2Alert())if(/^(已被記過|尚未儲存)/.test(t)&&!G.r.some(x=>x[0].includes('記過')&&/^已被/.test(t)))G.r.push([t,/^尚未/.test(t)?'save':'task']);
  const sec=(k,t)=>G[k].length?`<h4>${t}</h4><ul class="items">${G[k].map(([x,h])=>`<li><div class="${k==='r'?'warn':''}">${esc(x)}</div>${h?`<button data-m="h2go" data-id="${h===true?'heal':h}">${{fate:'主線',save:'存檔',task:'做任務'}[h]||'療傷'}</button>`:''}</li>`).join('')}</ul>`:'';
  modal(`<h3>${mind?'心境與狀態':'全部狀態'}</h3>${mind?`<p>心境 ${Math.round(S.xj)}／100　心境修煉倍率 ×${xjMod()}</p><p class="small">長期閉關會耗損心境。出門遊歷、行善能幫你平復心緒。</p>`:''}${sec('r','要處理')}${sec('g','有幫助')}${sec('','其他')}${G.r.length+G.g.length+G[''].length?'':'<p class="empty">目前沒有特別的狀態。</p>'}${h2Foot()}`);
}
function h2Me(){
  const d=S.dao?.id&&NPC[S.dao.id],kv=[['靈根',$('root').textContent],['根骨',S.gg],['悟性',S.wx],['根基',`${h2Num(S.base||0)}/10`],['神識',shenshi()],['名聲',`${S.fame||0}・${fameT()}`]];
  modal(`<h3>${esc(S.name)}</h3>${S.title?`<p class="gold">「${esc(S.title)}」</p>`:''}<dl class="h2-kv">${kv.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(String(v))}</dd></div>`).join('')}</dl>
    <p class="small">出身 ${RACE[S.race||'ren']?.[0]||'人族'}・${esc($('orgSub').textContent)}</p>
    <div class="pick"><button data-m="h2go" data-id="all"><b>全部狀態</b><small>傷勢、心魔、加成</small></button><button data-m="h2go" data-id="talent"><b>天賦</b><small>${(S.talent||[]).length?S.talent.map(k=>TALENTS[k]?.n).filter(Boolean).join('、'):'尚未覺醒'}</small></button>${d?`<button data-m="h2go" data-id="dao"><b>道侶・${d.n}</b><small>相處、贈禮</small></button>`:''}<button data-m="h2go" data-id="realm"><b>境界表</b><small>各境界與突破條件</small></button></div>${h2Foot()}`);
}
function h2Talent(){modal(`<h3>天賦</h3>${(S.talent||[]).length?`<ul class="items">${S.talent.map(k=>`<li><div><b>${TALENTS[k].n}</b><small>${TALENTS[k].d}</small></div></li>`).join('')}</ul>`:'<p class="empty">尚未覺醒。歷練、遊歷、煉丹、畫符與行善時，都有機會覺醒天賦。</p>'}${h2Foot()}`)}
function h2LogPage(){modal(`<h3>修仙紀事</h3><div class="chron"><ol class="h2-chron">${$('log').innerHTML}</ol></div>${h2Foot()}`)}
// 完整版號：測試站的 -test.N 只寫在 html.jx-test 的樣式變數裡，正式站讀不到，也就不會顯示
const h2TestTag=()=>document.documentElement.classList.contains('jx-test')?getComputedStyle(document.documentElement).getPropertyValue('--jx-test').replace(/["'\s]/g,''):'';
const h2VerNo=()=>document.querySelector('.foot .jx-release').textContent+h2TestTag();
function h2Ver(){
  const foot=document.querySelector('.foot');
  const text=h2TestTag()&&foot.dataset.testNote?h2VerNo()+'　'+foot.dataset.testNote:foot.textContent.trim();
  modal(`<h3>版本說明</h3><p>${esc(text)}</p>${h2Foot()}`);
}
function h2Array(){
  const z=zInit(),on=Object.keys(ZF).filter(k=>z.arr[k]>0).length+(z.sz?1:0);
  modal(`<h3>洞府大陣</h3><p class="small">生效中 ${on} 座</p><ul class="items">${Object.entries(ZF).sort(([a],[b])=>(z.arr[b]||0)-(z.arr[a]||0)).map(([k,f])=>{const l=z.arr[k]||0;return `<li><div><b>${tn(ZGR[k],f.n)}</b>${l?`<span class="sub">第${l}層・生效中</span>`:''}<small>${f.d(l||1)}</small></div>${l?'':'<em>尚未佈下</em>'}</li>`}).join('')}${z.sz?`<li><div><b>${tn(3,SZ[z.sz][0])}</b><span class="sub">宗門陣法・生效中</span><small>${SZ[z.sz][1]}</small></div></li>`:''}</ul><p class="gold">佈陣、升層請到「百藝 → 陣法」的陣房</p>${h2Foot()}`);
}
function h2Fated(){
  const f=S.fate,g=fateCurrentGuide(),p=g&&fateProg(g.txt),ahe=h2Ahe(),L=questList(),cl=xtClaimable().length;
  modal(`<h3>主線・${getFateDefs()[f.id]?.n||''}</h3><div class="h2-box in ${fateBlocked()?'h2-warn':''}"><small class="gold">${g?esc(g.sub):''}</small><p>${g?esc(p?g.txt.replace(p.full,''):g.txt):'持續推進中'}</p>${p?`<div class="h2-bar"><i style="width:${clamp(p.a/p.b*100,0,100)}%"></i></div><div class="h2-sub"><span>已完成 ${p.a} ${p.u}</span>${p.a<p.b?`<span class="r">還差 ${p.b-p.a} ${p.u}</span>`:'<span class="g">已達成</span>'}</div>`:''}${cureRecipeOn()?`<div class="h2-btns"><button class="go" data-m="h2go" data-id="cure">${rLock(RECIPES.find(r=>r.cure))?'前往丹房，提升丹道':'前往丹房'}</button></div>`:`<small>已握破綻 ${f.flaw||0} 條・${rn(3)}中期須了結執念，否則修為難以寸進</small>`}</div>
    ${ahe!==null?`<p><b class="${ahe<=36?'warn':'gold'}">${h2AheTxt(ahe)}</b></p>${h2Lock('shop')?`<p class="small">踏入${rn(1)}、坊市與歷練開放後，就能送藥回鄉續命。</p>`:cureActions(f)}`:''}
    <div class="pick"><button data-m="h2go" data-id="side"><b>支線${L.length?`・${L.length} 件`:''}</b><small>${h2Urgent()?'<span class="warn">有支線快到期</span>':'遊歷時接下的請託'}</small></button>
    <button data-m="h2go" data-id="miles"><b>里程碑獎勵${cl?`<span class="gold">・可領 ${cl}</span>`:''}</b><small>修行路上自動達成</small></button>
    <button data-m="h2go" data-id="hist"><b>章回紀錄・${(f.hist||[]).length} 則</b><small>回看走過的劇情</small></button></div>${h2Foot()}`);
}
function h2Hist(){const H=S.fate.hist||[];modal(`<h3>章回紀錄</h3>${H.length?`<div class="mail-hist h2-hist">${H.slice().reverse().map(x=>`<div>${esc(x)}</div>`).join('')}</div>`:'<p class="empty">尚無章回紀錄。</p>'}${h2Foot()}`)}

/* 所有入口 */
const H2_GO={
  cure:()=>{const i=RECIPES.findIndex(r=>r.cure);alSel=rLock(RECIPES[i])?0:i;return alchModal()},
  me:h2Me,mind:()=>h2All(true),book:openBook,log:h2LogPage,all:h2All,talent:h2Talent,ver:h2Ver,array:h2Array,hist:h2Hist,
  realm:()=>realmTableModal(),save:()=>saveModal(),help:()=>helpOpen(),reset:()=>confirmReset(),
  heal:()=>healModal(),fate:()=>openFateModal(),cap:()=>h2Old('c120'),break:()=>$('bBreak').click(),
  explore:()=>h2Old('explore'),tour:()=>h2Old('tour'),wt:()=>h2Old('wt'),next:()=>h2Old('next'),shop:()=>h2Old('shop'),quest:()=>h2Old('quest'),rel:()=>h2Old('rel'),
  gf:()=>h2Old('gf'),bag:()=>h2Old('bag'),art:()=>h2Old('art'),org:()=>S.org?h2Show('sect'):h2Old('sect'),oturn:()=>OH.oturn(),opay:()=>OH.opay(),opromo:()=>OH.opromo(),omaster:()=>OH.omaster(),odabi:()=>OH.odabi(),oexam:()=>OH.oexam(),ointro:()=>OH.ointro(),alch:()=>h2Old('alch'),
  tal:()=>talModal(),qi:()=>qiModal(),zhen:()=>zhenModal(),mq:()=>$('mqBar').click(),
  task:()=>OH.otask(),trade:()=>OH.oshop(),hall:()=>OH.ocavem(),crisis:()=>OH.omcrisis(),
  peak:()=>guardModal(peakNow()),mentor:()=>relDetail(h2Mentor()),dao:()=>relDetail(S.dao.id),side:()=>questModal('side'),miles:()=>questModal('guide'),
  custom:()=>secxOpen(),craft:()=>h2Show('craft'),
  start:()=>{S._lawk=0;if(secludeWithDuesCheck(h2Mo,false))return;if(!S.dead){save();render()}},
  old:()=>h2Switch(false)
};
// 逃亡、執法堂審問期間，這幾項仍可查看
const H2_FREE=['me','mind','book','log','all','talent','ver','realm','save','help','reset','old','hist'];
function h2Go(k){
  if(!S||creating)return;
  if(k==='x')return h2Parent?h2Show(h2Parent):h2Hide();
  if(k==='menu'||k==='tide')return h2Show(k);
  if(S.dead&&!H2_FREE.includes(k)&&!k.startsWith('pv-'))return;
  const lk=h2Lock(k);if(lk)return h2Tip(lk);
  if(k==='sec')return blocked()||h2Show('sec');
  if(k==='line'){const L=h2Line();if(L.go==='goal')return h2Show('goal');if(L.go!=='guide'&&L.go!=='mile')return h2Go(L.go);S.flags.h2seen=L.key;save();h2Show(L.go);return h2Render()}
  if(k==='mskip'){const m=h2Mile();if(m)(S.flags.h2skip??={})[m.id]=1;save();h2Hide();return h2Render()}
  if(k==='stone'){S.useStone=!S.useStone;save();return render()}
  if(k.startsWith('gp-')){const id=k.slice(3);h2Hide();if(id==='law'){if(!h2LawOk())return H2_GO.explore();dfTab='lw';pgLw='law';return dfModal()}if(id==='hus'){if(h2Lock('tal'))return h2Tip(h2Lock('tal'));FUS.sel='hus';FUS.pick=1;return talModal()}if(id==='poxu'){alSel=RECIPES.findIndex(r=>r.id==='poxu');return alchModal()}shopTab='buy';pgShop='pills';return shopModal()}
  if(k.startsWith('mo-')){h2Mo=+k.slice(3);return h2Draw()}
  if(k.startsWith('pv-'))return document.querySelectorAll('.acts [data-preview] button')[+k.slice(3)]?.click();
  h2Hide();
  if(!H2_FREE.includes(k)&&blocked())return;
  if(k.startsWith('olec-'))return OH.olec(k.slice(5));
  if(k.startsWith('df-')){dfTab=k.slice(3);return dfModal()}
  H2_GO[k]?.();
}
function h2Switch(on){h2On=on;try{window.localStorage.setItem(H2_KEY,on?'new':'old')}catch{}h2Hide();h2Render();window.scrollTo(0,0)}
$('h2').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target.id==='h2Dim')h2Hide();return}
  if(b.disabled||!S||creating)return;
  const t=b.dataset.t;
  if(b.dataset.xtgo){
    // 略過單項里程碑的建議時，那一項也不再提示
    const nm=/^(zhuji|gold)Skip$/.test(b.dataset.xtgo)&&$('h2Sheet').querySelector('.xt-prep small')?.textContent.split('・')[1],st=nm&&XIANTU_STEPS.find(x=>x.n===nm);
    if(st)(S.flags.h2skip??={})[st.id]=1;
    h2Hide();if(!blocked())xtGo(b.dataset.xtgo);return}
  if(!t){if(b.dataset.h)h2Go(b.dataset.h);return}
  if(h2Lock(t))return h2Tip(h2Lock(t));
  if(h2Open===t)return h2Hide();
  if(S.dead||blocked())return;
  if(t==='world'&&h2Slim()){h2Hide();return shopModal()}
  if(t==='sect'&&!S.org){h2Hide();return orgModal()}
  h2Show(t);
});
$('bNewHome').addEventListener('click',e=>{e.stopPropagation();h2Switch(true)});
OH.h2go=k=>{if(k!=='heal'&&!H2_FREE.includes(k)&&blocked())return;H2_GO[k]?.()};

/* 執念期間：主線頁集中一處；訪客與口信先不來，好感照記 */
{const o0=openFateModal;openFateModal=function(){return h2On&&h2Fate()&&!S.fate.mail?h2Fated():o0.apply(this,arguments)}}
{const v0=visitDeliver;visitDeliver=function(){return h2Quiet()?'':v0.apply(this,arguments)}}
{const p0=visitPending;visitPending=function(){return h2Quiet()?[]:p0.apply(this,arguments)}}
{const q0=questModal;questModal=function(){const r=q0.apply(this,arguments);
  if(h2Quiet()){const c=$('card');c.querySelector('.seg')?.remove();c.querySelectorAll('.xt-prep').forEach(e=>e.remove());c.querySelector('h3').textContent=mqTab==='side'?'支線':'里程碑獎勵'}return r}}
{const d0=relDetail;relDetail=function(){const r=d0.apply(this,arguments);if(h2Quiet())$('card').querySelector('[data-m=rlist]')?.remove();return r}}
/* 未開放的功能從別的頁面（指引、行囊）也進不去 */
{const G=(fn,k)=>function(){const lk=h2Lock(k);if(lk){if($('modal').open)closeModal();return h2Tip(lk)}return fn.apply(this,arguments)};
  areaModal=G(areaModal,'explore');tourModal=G(tourModal,'tour');shopModal=G(shopModal,'shop');wtModal=G(wtModal,'wt');artModal=G(artModal,'art');
  alchModal=G(alchModal,'alch');talModal=G(talModal,'tal');qiModal=G(qiModal,'qi');zhenModal=G(zhenModal,'zhen')}
{const o0=orgModal;orgModal=function(...A){const r=o0.apply(this,A);if(!S.org&&h2Lock('join')){const c=$('card');
  for(const b of c.querySelectorAll('[data-m=ojoin],[data-m=oexam]')){if(b.closest('.seg,.pick'))b.disabled=true;else b.outerHTML=`<em class="warn">${rn(1)}後可拜入</em>`}
  c.querySelector('h3')?.insertAdjacentHTML('afterend',`<p class="warn">踏入${rn(1)}後才能拜入，現在可以先看看各宗的長短處。</p>`)}return r}}
for(const k of ['ojoin','oexam']){const f0=OH[k];OH[k]=function(){if(!S.org&&h2Lock('join'))return;return f0.apply(this,arguments)}}
{const d0=dfModal;dfModal=function(){const r=d0.apply(this,arguments);for(const b of $('card').querySelectorAll('.tabs [data-m=dft]')){if({lw:h2Lock('df-lw'),mount:h2Lock('df-mount')}[b.dataset.id])b.remove()}return r}}
{const g0=careGate;careGate=function(){const r=g0.apply(this,arguments);if(r&&h2Lock('shop'))$('card').querySelector('[data-m=cureq]')?.remove();return r}}
{const r0=render;render=function(){h2Unlock();const out=r0.apply(this,arguments);h2Render();return out}}
{const c0=closeModal;closeModal=function(){const r=c0.apply(this,arguments);if(S&&!creating){h2Unlock();if(h2On)h2Render()}return r}}
addEventListener('resize',()=>{if(h2On&&S&&!creating)h2Render()});
h2Ready=true;
if(S&&!creating)h2Unlock();
h2Render();
