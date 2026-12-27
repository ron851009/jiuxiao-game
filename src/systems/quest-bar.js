function renderMqBar(){
  const bar=$('mqBar'),tag=$('mqTag'),txt=$('mqTxt'),act=$('mqAct');
  if(!bar||!S)return;
  const hint=$('xtAdvice'),html=xtMat()||xtPeak()||(xtNearYing()||S.realm>=4?xtLateGuide():S.realm===3?xtGold():S.realm===2?(xtNearDan()?xtJindan():xtZhuji()):xtAdvice()||xtFoundation()||xtPath());
  hint.innerHTML=rx(html);hint.style.display=html?'grid':'none';hint.hidden=!html;
  xtWatchPath(hint);
  const visible=s=>S.org||s.id!=='xt2b';
  const cl=xtClaimable().filter(visible),cur=XIANTU_STEPS.find(s=>visible(s)&&!xtClaimed()[s.id]&&xtUnlocked(s)),jy=getJy(),jyReady=jyFinaleReady();
  bar.classList.remove('ready','jy');
  if(cl.length){
    bar.classList.add('ready');bar.dataset.tab='guide';
    tag.textContent='任務';txt.textContent=`【${cl[0].stage}】${cl[0].n} 已達成（${cl[0].rw}）`;act.textContent='領獎 ›';
  }else if(jyReady){
    bar.classList.add('ready','jy');bar.dataset.tab='jiuyou';
    tag.textContent='九幽';txt.textContent='三道線索已齊・九幽終局已解鎖';act.textContent='開啟 ›';
   }else if(html||cur?.id==='xt3'||!cur&&!S.flags.xtDone){
    bar.dataset.tab='guide';tag.textContent='任務';txt.textContent='查看里程碑與獎勵';act.textContent='查看 ›';
  }else if(cur){
    bar.dataset.tab='guide';
    tag.textContent='任務';txt.textContent=`【${cur.stage}】${cur.n}：${cur.d}`;act.textContent='查看 ›';
  }else{
    bar.classList.add('jy');bar.dataset.tab='jiuyou';
    tag.textContent='九幽';
    txt.textContent=jy.act<3?`九幽之謎・已尋得線索 ${jy.clues.length}/3`:(jy.ending?`已達成結局「${JIUYOU_ENDINGS.find(e=>e.id===jy.ending)?.n||''}」`:`線索已齊・修至${rn(6)}開啟終局`);
    act.textContent='查看 ›';
  }
}

function xtField(){return !!(S.flags.explored||S.practice?.field>0||S.flags.xt?.xt2)}
// field 也來自遊歷，只供十四階認列。舊檔已領 xt2 時不重教。
function xtExplored(){return !!(S.flags.explored||(S.flags.xt?.xt2&&!S.flags.xtTripPending))}
function xtDeparture(first){
  xtPathOwner=null;
  if(first&&S.realm===1&&!S.flags.xt?.xt3b&&!XIANTU_STEPS.find(x=>x.id==='xt3b').ok())S.flags.xtPrep=true;
  else delete S.flags.xtPrep;
}
function xtRecipe(){
  return RECIPES.findIndex(r=>['heal','qi'].includes(r.id)&&!r.cure&&!rLock(r)&&hasMat(r));
}
function xtAdvice(manual=false){
  if(S.dead)return '';
  const btn=(k,t)=>`<button type="button" data-xtgo="${k}">${t}</button>`;
  if(!S.realm)return canBreak()?btn('break','引氣入體・查看突破機會'):btn('rest','引氣入體・選擇閉關多久');
  if(!xtExplored()&&S.realm===1)return btn('field','初次歷練・選個去處，結算後回洞府');
  if(!xtExplored()||(!manual&&!S.flags.xtPrep))return '';
  const field=btn('field','再去歷練');
  let detail,primary,alternative;
  if(hurt()){
    const pill=pqCount('heal')>0;
    detail=pill?'可服回春丹減輕傷勢':`閉關療傷約需 ${healNeed()} 個月`;
    primary=pill?btn('bag','查看行囊 ›'):btn('heal','閉關療傷 ›');
    alternative=S.useStone?'':btn('rest','一般閉關');
  }else{
    const r=RECIPES[xtRecipe()];
    if(r){
      const mats=Object.entries(r.mat).map(([k,n])=>(n===2?'兩':n===1?'一':n)+itemUnit(k)+ITEMS[k].n).join('和');
      detail=`${mats}可煉${ITEMS[r.id].n}`;
      primary=btn('pill','去丹房 ›');
    }else{
      detail=S.useStone?'可再出門尋找煉丹材料':'可先閉關，不耗靈石';
      primary=S.useStone?btn('field','再去歷練 ›'):btn('rest','去閉關 ›');
    }
    alternative=r||!S.useStone?field:'';
  }
  return `<div class="xt-prep">${manual?'':'<small>仙途指引</small>'}
    <div class="xt-line"><span>${manual?'<small>下一步：</small>':''}${esc(detail)}</span>${primary}</div>
    <div class="xt-actions">${alternative}${manual?'':btn('skip','略過')}</div></div>`;
}
// 真正外出過才接續，不能拿下山遊歷的 field 代替首次外出。
let xtPathOwner=null,xtObserver;
function xtPath(manual=false){
  if(S.dead||S.realm!==1||!S.flags.explored||S.flags.xtPrep||S.org||S.flags.xt?.xt2||
    Object.values(S.qdone||{}).filter(v=>v===1).length>=3)return '';
  if(!manual&&((S.flags.xtPathSeen&&xtPathOwner!==S)||S.visits?.some(v=>v.state==='waiting')))return '';
  const body=`想拜入宗門或書院，可先去看看；想當散修，就下山遊歷完成 3 件支線。江湖委託不計入。
    <div class="xt-actions"><button type="button" data-xtgo="sect">宗門／書院 ›</button><button type="button" data-xtgo="tour">下山遊歷</button>${manual?'':'<button type="button" data-xtgo="pathSkip">略過</button>'}</div>`;
  return manual?`<details class="xt-prep xt-path"><summary>入宗與散修指引</summary>${body}</details>`:
    `<div class="xt-prep xt-path"><small>仙途指引</small>${body}</div>`;
}
// 只在主畫面看得見時記一次，彈窗底下的 render 不算曝光。
function xtWatchPath(hint){
  xtObserver?.disconnect();
  const el=hint.querySelector('.xt-path');
  if(!el||S.flags.xtPathSeen)return;
  const owner=S;
  const mark=()=>{
    if(owner!==S||!el.isConnected||document.hidden||document.querySelector('dialog[open]'))return;
    const rect=el.getBoundingClientRect();
    if(rect.height&&rect.top>=0&&rect.top+rect.height/2<=innerHeight){
      owner.flags.xtPathSeen=1;xtPathOwner=owner;xtObserver?.disconnect();save();
    }
  };
  if(!xtObserver){
    document.addEventListener('close',()=>xtObserver?.check?.(),true);
    document.addEventListener('visibilitychange',()=>xtObserver?.check?.());
  }
  xtObserver=new IntersectionObserver(mark,{threshold:[0,.5,1]});
  xtObserver.check=mark;
  xtObserver.observe(el);
}
// 最後一層八成起提示。首次失敗後修為可能跌出門檻，仍能查看復原方法。
function xtFoundation(manual=false){
  if(S.dead||S.realm!==1||!lastStage()||!xtExplored()||S.flags.xtPrep||(!S.rf&&S.xw<need()*.8))return '';
  if(!manual&&(S.flags.xtFoundationSkip||S.visits?.some(v=>v.state==='waiting')))return '';
  const btn=(k,t)=>`<button type="button" data-xtgo="${k}">${t}</button>`;
  const r=RECIPES.find(r=>r.id==='zjd'),cost=price('zjd');
  let detail,go,alt='';
  if(hurt()){
    detail=S.rf?'衝關未成，先養好傷勢，再補回修為。':'衝關前可先養好傷勢。';
    go=btn('heal','閉關療傷 ›');
    if(has('heal'))alt=btn('bag','查看回春丹');
  }else if(S.rf&&S.xw<need()*.8){
    detail=S.useStone?'傷勢已癒，可閉關補回修為。靈石輔修已開。':'傷勢已癒，可先免費閉關補回修為。';
    go=btn('rest','去閉關 ›');
  }else if(S.zjdN||S.ins>=40){
    detail=S.zjdN?'築基丹藥力尚在，連服效果遞減。':'心有所悟已達上限，無需再服築基丹。';
    go=canBreak()?btn('break','查看衝關 ›'):btn('rest','查看閉關 ›');
  }else if(has('zjd')){
    detail='行囊已有築基丹，衝關前可服用提升把握。';
    go=btn('bag','查看行囊 ›');
  }else if(!rLock(r)&&hasMat(r)){
    detail='材料已齊，可試煉築基丹輔助衝關。';
    go=btn('foundationPill','去丹房 ›');
  }else{
    const buy=SHOP.includes('zjd')&&S.stones>=cost;
    const missing=Object.entries(r.mat).filter(([k,n])=>!has(k,n))
      .map(([k,n])=>ITEMS[k].n+'×'+(n-pqCount(k)));
    detail=buy?`築基丹可助衝關，清河坊市丹鋪售 ${cost} 靈石。`:
      rLock(r)?`煉築基丹需${ATITLE[r.lv]}或對應丹方，可先歷練累積資源。`:
      `煉築基丹還缺${missing.join('、')}。`;
    go=buy?btn('foundationShop','去坊市 ›'):btn('field','外出歷練 ›');
    if(missing.length)alt=btn('foundationSource','材料來源');
  }
  return `<div class="xt-prep"><small>${BRK[rk()][1]}・丹藥可選</small>
    <div class="xt-line"><span>${esc(detail)}</span>${go}</div>
    <div class="xt-actions">${alt}${manual?'':btn('foundationSkip','略過')}</div></div>`;
}
// 主畫面只提示一項。任務卡各自保留入口，直接讀原階段判定。
function xtZhuji(id){
  if(S.dead||S.realm!==2||(!id&&(S.flags.xtZhujiSkip||S.visits?.some(v=>v.state==='waiting'))))return '';
  const step=XIANTU_STEPS.find(s=>['xt4','xt4b','xt4c','xt5'].includes(s.id)&&(!id||id===s.id)&&!S.flags.xt?.[s.id]&&!s.ok());
  if(!step)return '';
  let detail,action,label;
  if(step.id==='xt4'){
    const lake=AREAS.find(a=>a.id==='lake');
    detail=lake?.ok()&&!S.flags.starArt?'墜星湖已開，遇到石碑可試悟二階《星衍訣》。':'歷練有機會得到二階功法，學會即達標，無須改修。';
    action='field';label='選歷練地';
  }else if(step.id==='xt4b'){
    const art=S.arts.find(a=>S.realm>=REQR[a.gr]);
    const offer=QSHOP.filter(x=>x.art&&S.realm>=REQR[x.art[1]]&&!x.lim).sort((a,b)=>mprice(a)-mprice(b))[0];
    if(art){
      detail='已有可用法寶，在「儲物」選一件裝備即可。';action='equip';label='看法寶';
    }else if(Object.entries(QMATS[1]).every(([k,n])=>has(k,n))){
      detail='材料已齊，可煉一階法寶，記得裝備。';action='forgeArt';label='去煉器';
    }else if(offer&&S.stones>=mprice(offer)){
      detail=`清河坊市器鋪有可用法寶，${mprice(offer)} 靈石起。買到後需裝備。`;action='gearShop';label='去坊市';
    }else{
      detail='可先歷練攢靈石，再到清河坊市器鋪挑選法寶。';action='field';label='選歷練地';
    }
  }else if(step.id==='xt5'){
    const open=AREAS.find(a=>a.id==='lake').ok();
    detail=hurt()?'秘境有風險，出發前可先養好傷勢。':open?'今年墜星湖開啟，入湖歷練即可達標，留意危險。':'墜星湖每十年開一次，今年未開。古修遺跡也算，風險較高。';
    action=hurt()?'heal':'field';label=hurt()?'閉關療傷':'選歷練地';
  }else{
    const alt=S.gfs.find(k=>k!=='tuna'&&GF[k]&&gfChOk(k,2));
    if(S.gf!=='tuna'&&canwuOk())detail=`可花半年參悟《${GF[S.gf].n}》中篇，成功才算提升。`;
    else if(alt)detail=`可改修《${GF[alt].n}》後再參悟中篇，需半年。`;
    else if(S.gf!=='tuna')detail=`《${GF[S.gf].n}》中篇需到${canwuNeedTxt()}才能參悟。`;
    else detail='基礎吐納術無篇章，先學其他功法再參悟。';
    action=S.gf==='tuna'&&!alt?'field':'manuals';label=action==='field'?'選歷練地':'看功法';
  }
  return xtStageHint(step,id,'zhujiSkip',detail,action,label);
}
function xtStageHint(step,manual,skip,detail,action,label){
  const btn=(k,t)=>`<button type="button" data-xtgo="${k}">${t}</button>`;
  const line=`<div class="xt-line"><span>${esc(detail)}</span>${btn(action,label+' ›')}</div>`;
  return manual?`<details class="xt-prep xt-path"><summary>查看指引</summary>${line}</details>`:
    `<div class="xt-prep"><small>仙途指引・${step.n}</small>${line}<div class="xt-actions">${btn(skip,'略過')}</div></div>`;
}
// 金丹：優先給能當下行動的建議；任務頁按原階段查閱，不代為祭煉或佈陣。
function xtGold(id){
  if(S.dead||S.realm!==3||(!id&&(S.flags.xtGoldSkip||S.visits?.some(v=>v.state==='waiting'))))return '';
  const pending=k=>XIANTU_STEPS.find(s=>s.id===k&&(!id||id===k)&&!S.flags.xt?.[k]&&!s.ok());
  const natal=pending('xt6a'),spirit=pending('xt6'),arrays=pending('xt6b');
  const hint=(s,...args)=>xtStageHint(s,id,'goldSkip',...args);
  if(spirit&&hurt())return hint(spirit,'收服靈物可能遭到反噬，建議先養好傷勢。','heal','閉關療傷');
  if(natal){
    if(['wpn','arm','acc'].some(eqA))return hint(natal,'可將一件法寶祭煉為本命，一經選定便無法更改。','equip','查看祭煉');
    if(S.arts.some(a=>S.realm>=REQR[a.gr]))return hint(natal,'先裝備心儀的法寶，再考慮祭煉本命。','equip','看法寶');
    if(matOk(QMATS[1]))return hint(natal,'可先煉製一件適合自己的法寶。','forgeArt','去煉器');
  }
  let missing;
  if(arrays){
    const arr=S.zhen?.arr||{},plans=zKnownPlans();
    const known=Object.entries(ZF).filter(([k])=>!arr[k]&&plans.includes(k)).map(([,f])=>f);
    const trained=known.filter(f=>zhenLv()>=f.need);
    const ready=trained.find(f=>matOk(f.cost[0])&&S.stones>=f.st[0]);
    if(ready){
      const detail=Object.values(arr).some(v=>v>0)?`再佈置一種不同的陣法即可達標，可試${ready.n}。`:
        ready===ZF.juling?'可先佈置聚靈陣，提升洞府修煉效率。':`可先佈置${ready.n}，累計兩種不同陣法即可達標。`;
      return hint(arrays,detail,'arrays','查看陣法');
    }
    if(!known.length)missing=hint(arrays,'還需學會另一種洞府大陣，升層不算新陣法。','plans','查看陣圖');
    else if(!trained.length)missing=hint(arrays,'陣道品級尚不足，可先查看佈陣要求。','arrays','查看陣法');
    else if(trained.some(f=>matOk(f.cost[0])))missing=hint(arrays,'材料已齊，靈石尚不足，可先查看佈陣費用。','arrays','查看陣法');
    else missing=hint(arrays,'佈陣材料尚未備齊，可先查看所需材料。','arrays','查看材料');
  }
  if(spirit){
    const area=AREAS.find(a=>a.ok()&&LW.some(e=>lwArea(e.r)===a.id&&S.realm>=lwReq(e.r)));
    if(area)return hint(spirit,`到${area.n}歷練有機會遇見天地靈物，可嘗試收服。`,'field','選歷練地');
  }
  if(natal)return hint(natal,'尚無可裝備的法寶，可先到器房查看所需材料。','forgeArt','去煉器');
  return missing||'';
}
function xtNearDan(){
  return !S.dead&&S.realm===2&&lastStage()&&(S.rf||S.xw>=need()*.8);
}
function xtJindan(manual=false){
  if(!xtNearDan()||(!manual&&(S.flags.xtDanSkip||S.visits?.some(v=>v.state==='waiting'))))return '';
  const r=RECIPES.find(r=>r.id==='jcd'),cost=price('jcd');
  let detail,action,label;
  if(hurt()){
    detail='結丹前可先養好傷勢。';action='heal';label='閉關療傷';
  }else if(S.rf&&S.xw<need()*.8){
    detail=S.useStone?'可閉關補回修為，靈石輔修已開。':'可先免費閉關補回修為。';action='rest';label='去閉關';
  }else if(S.jcd){
    detail='降塵丹的品質加成已生效。';action=canBreak()?'break':'rest';label=canBreak()?'查看衝關':'查看閉關';
  }else if(has('jcd')){
    detail='行囊已有降塵丹，結丹前服用可提升金丹品質。';action='bag';label='查看行囊';
  }else if(!rLock(r)&&hasMat(r)){
    detail='材料已齊，可試煉降塵丹輔助結丹。';action='danPill';label='去丹房';
  }else if(S.stones>=cost){
    detail=`清河坊市丹鋪有降塵丹，售 ${cost} 靈石，可提升金丹品質。`;action='foundationShop';label='去坊市';
  }else{
    detail='沒有降塵丹也能結丹，可先查看衝關條件。';action=canBreak()?'break':'field';label=canBreak()?'查看衝關':'選歷練地';
    if(action==='field')detail='降塵丹並非必需，可先歷練累積資源。';
  }
  return `<div class="xt-prep"><small>仙途指引・結丹準備（丹藥可選）</small>
    <div class="xt-line"><span>${esc(detail)}</span><button type="button" data-xtgo="${action}">${label} ›</button></div>
    ${manual?'':'<div class="xt-actions"><button type="button" data-xtgo="danSkip">略過</button></div>'}</div>`;
}
function xtNearYing(){
  return S.realm===3&&lastStage()&&(S.rf||S.xw>=need()*.8);
}
function xtYing(manual=false){
  const soul=S.realm===4;
  if(S.dead||(!soul&&!xtNearYing()))return '';
  const skipped=soul?S.flags.xtSoulSkip||S.flags.xt?.xt7:S.flags.xtYingSkip;
  if(!manual&&(skipped||S.visits?.some(v=>v.state==='waiting')))return '';
  const title=soul?'元神出竅':rk()==='ren'?'斬魔成嬰':BRK[rk()][3];
  const hint=(...info)=>xtGateHint(manual,title,soul?'soulSkip':'yingSkip',...info);
  if(soul)return hint(S.ysUsed?'本世已用過元神出竅，往後遇險要多留心。':
    '遇致命一擊時，元神可出竅保命一次，代價是重傷三年、當前修為減半。','soul','看境界表');
  if(hurt())return hint(S.rf?'衝關失利，先養好傷勢再作打算。':'帶傷衝關會降低突破機會，宜先療傷。','heal','閉關療傷');
  const ready=canBreak();
  if(S.rf&&!ready)return hint(S.useStone?'可閉關補回修為，靈石輔修已開。':'可先免費閉關補回修為。','rest','去閉關');
  if(S.xj<50){
    const tip=hasT('calm')?'靜心天賦能讓遊歷回復的心境加倍。':'下山遊歷可舒緩心緒。';
    return hint('心境偏低，'+tip+(!S.qx&&has('calm')?'衝關前也可服清心丹。':''),'yingTour','下山遊歷');
  }
  const dc=demonChance();
  if(S.demon&&dc<95)return hint(`心魔尚有 ${S.demon} 層。遊歷行善有機會化解心魔，提高過關把握。`,'yingTour','下山遊歷');
  const gate=`先過心魔關，再判定${rk()==='ren'?'成嬰':rn(4)}。`;
  if(dc<95&&!S.dh){
    const aid=has('dhd')?'定魂丹':has('dhf')?'定魂符':'';
    if(aid)return hint(gate+`衝關前可用行囊裡的${aid}助過心魔關。`,ready?'break':has('dhd')?'bag':'yingTalisman',ready?'查看衝關':'查看行囊');
    const recipe=RECIPES.find(r=>r.id==='dhd');
    if(!rLock(recipe)&&hasMat(recipe))return hint('材料已齊，可試煉定魂丹，提高心魔關的成功率。','yingPill','去丹房');
    const cost=price('dhd');
    if(S.stones>=cost)return hint(`清河坊市丹鋪有定魂丹，售 ${cost} 靈石，可助過心魔關。`,'foundationShop','去坊市');
  }
  const note=dc>=95?'心魔關成功率已達上限。':S.dh?'定魂加成已生效。':'定魂丹並非必需。';
  return ready?hint(gate+note+`合計成功率 ${chanceTotal3()}%。`,'break','查看衝關'):
    hint(gate+'可先閉關累積修為。','rest','查看閉關');
}
function xtGateHint(manual,title,skip,detail,action,label){
  return `<div class="xt-prep"><small>仙途指引・${title}</small>
    <div class="xt-line"><span>${esc(detail)}</span><button type="button" data-xtgo="${action}">${label} ›</button></div>
    ${manual?'':`<div class="xt-actions"><button type="button" data-xtgo="${skip}">略過</button></div>`}</div>`;
}
// 一道法則小成即可衝關。融合是突破後的選擇，分開記錄兩次略過。
function xtVoidGuide(manual){
  const fusion=S.realm===6;
  if(!manual&&(S.visits?.some(v=>v.state==='waiting')||(fusion?S.flags.xtFuseSkip:S.flags.xtVoidSkip)))return '';
  const hint=(...info)=>xtGateHint(manual,fusion?'法則融合':BRK[rk()][5],fusion?'fuseSkip':'voidSkip',...info);
  if(fusion){
    if(S.lawFuse)return '';
    const st=S.lawStudy;
    if(st?.k?.startsWith('fuse:')){
      const name=FUSE[st.k.slice(5)]?.n||'法則';
      return hint(`${name}已融合 ${st.p||0}／240 個月，可分次閉關，不必再繳靈石。`,'fusion','看進度');
    }
    if(st)return hint(`正在參悟${LAWN[st.k]}。先完成這一層，再考慮融合。`,'laws','看進度');
    const pair=Object.keys(FUSE).find(key=>key.split('+').every(k=>lawLv(k)>=2));
    if(!pair){
      const count=lawHi().length;
      return hint(`兩道法則達到大成才能融合。${count?'已有一道大成，可再選一道參悟。':'每世最多兩道大成，先看看各自的效果。'}`,'laws','看法則');
    }
    const need=`融合「${FUSE[pair].n}」需 ${FUSE_COST} 靈石`;
    return hint(need+(S.stones<FUSE_COST?'，目前尚不足。每世只能選一組。':'、閉關二十年。每世只能選一組。'),'fusion','看融合');
  }
  if(!lastStage()||(!S.rf&&S.xw<need()*.8))return '';
  if(hurt())return hint('先養好傷，再闖心魔關、渡五道天雷。','heal','閉關療傷');
  if(S.rf&&!canBreak())return hint('上回衝關失利，可先閉關補回修為。'+(S.useStone?'靈石輔修已開。':''),'rest','去閉關');
  const gate='先過心魔關，再渡五道天雷，最後判定突破。';
  if(!S.pxd&&has('poxu'))return hint('行囊裡的破虛渡厄丹可助過心魔關，並減輕五道天雷的傷害。','voidPill','看丹藥');
  const tip=S.pxd?'破虛渡厄丹已生效。':has('hus')?'可備好護身符抵雷。':'';
  return canBreak()?hint(gate+tip,'break','查看衝關'):hint(gate+'可先閉關補足修為。'+(S.useStone?'靈石輔修已開。':''),'rest','去閉關');
}
// 修為到頂的那一次會出關，下次閉關才開始打磨。領獎只看原 xt8。
function xtSummit(manual){
  if(!manual&&(S.flags.xtSummitSkip||S.visits?.some(v=>v.state==='waiting')))return '';
  const hint=(detail,route='rest',label='看閉關')=>xtGateHint(manual,'九霄圓滿','summitSkip',detail,route,label);
  const left=lifeLeft();
  if(left<=12)return hint(`壽元僅餘 ${secMoFmt(Math.max(0,left))}，不宜整年閉關。可先找找延壽之物。`,'bag','看行囊');
  if(!atRealmCap())return hint('先將巔峰修為修滿。到瓶頸出關後，再閉關才會打磨根基。'+(S.useStone?'靈石輔修已開。':''));
  const mo=secxEst(120).mo;
  return hint(`已到瓶頸，再閉關約需 ${secMoFmt(mo)} 打磨根基至 10/10。`+
    (left<=mo?'剩餘壽元不足，先留意年限。':'可分次進行。'));
}
function xtLateGuide(manual=false){
  if(S.dead)return '';
  if(S.realm===6&&lastStage()&&S.xw>=need()*.8&&!S.lawStudy){
    const final=XIANTU_STEPS.find(st=>st.id==='xt8');
    if(!S.flags.xt?.xt8&&!S.flags.xtDone&&!final.ok())return xtSummit(manual);
    if(!manual&&capDone())return '';
  }
  if(S.realm===6||S.realm===5&&lawAny())return xtVoidGuide(manual);
  const law=S.realm===5;
  if(!law&&!(S.realm===4&&lastStage()&&(S.rf||S.xw>=need()*.8)))return xtYing(manual);
  if(!manual&&(S.visits?.some(v=>v.state==='waiting')||(law?S.flags.xtLawSkip:S.flags.xtTribSkip)))return '';
  const hint=(...info)=>xtGateHint(manual,law?'參悟法則':BRK[rk()][4],law?'lawSkip':'tribSkip',...info);
  if(law){
    const held=LAWK.find(lawHeld);
    if(S.lawPick>0)return hint('玉簡裡留有感悟，可選一道法則直接修至小成。','laws','看法則');
    if(S.lawStudy)return hint('已有法則在參悟中。閉關可分次進行，先查看進度。','laws','看進度');
    if(!held)return hint('參悟法則要先持有天地靈物。歷練時可留意收服的機會。','field','選歷練地');
    const cost=LAWCOST[0];
    return hint(`持有${LWC[held][0]}，可參悟${LAWN[held]}。開始時需 ${cost} 靈石，${S.stones<cost?'目前尚不足。':'無須先煉化靈物。'}`,'laws','看法則');
  }
  if(hurt())return hint('帶傷渡劫會影響最後的突破，宜先療傷。','heal','閉關療傷');
  const ready=canBreak();
  if(S.rf&&!ready)return hint('上回衝關失利，可先閉關補回修為。'+(S.useStone?'靈石輔修已開。':''),'rest','去閉關');
  const shield=['wpn','arm'].map(eqA).find(a=>a&&a.dur>0);
  const gate='先扛過三道天雷，再判定突破。';
  if(has('hus')){
    const grade=pqGrade(pqBestKey('hus'));
    const tip=grade===1?'下品護身符可能失手，仍會承受全額雷傷。':`渡劫時可祭${grade===3?'上':'中'}品護身符，抵擋一道天雷的${grade===3?'九':'七'}成傷害。`;
    return hint(gate+tip,ready?'break':'yingTalisman',ready?'查看衝關':'查看行囊');
  }
  if(shield){
    const tip=shield.natal?'本命法寶每場可減輕一次雷傷，不耗耐久。':'可用已裝備的法寶減輕雷傷，會耗耐久。';
    return hint(gate+tip,ready?'break':'equip',ready?'查看衝關':'看法寶');
  }
  if(S.arts?.some(a=>['wpn','arm'].includes(ABASE[a.b]?.slot)&&a.dur>0&&S.realm>=REQR[a.gr]))
    return hint('佩上趁手的武器或護甲，渡劫時可用它抵擋天雷。','equip','看法寶');
  const ward=TAL.find(t=>t.id==='hus');
  if(S.tal?.known?.includes('hus')&&S.realm>=GREALM[ward.g]&&has(GPAPER[ward.g])&&has('ink'))
    return hint('符紙與硃砂墨已齊，可試畫護身符，渡劫時用來減輕雷傷。','ward','去符房');
  const sale=FSHOP.find(x=>x.id==='hus');
  // 顯示建議時不呼叫會重置年度庫存的 mleft。
  if(S.stones>=mprice(sale)&&(S.mstock?.y!==year()||(S.mstock.hus||0)<sale.lim))
    return hint(`清河坊市符鋪有護身符，售 ${mprice(sale)} 靈石，可助抵雷傷。`,'wardShop','去符鋪');
  const tip=has('heal')?'回春丹能先回復肉身，但當道雷仍要硬抗。':'運功護體可減輕雷傷，肉身撐不住會有性命之危。';
  return hint(gate+tip,ready?'break':'rest',ready?'查看衝關':'看閉關');
}
function xtGo(k){
  if(k==='summitSkip'){S.flags.xtSummitSkip=1;save();render();return}
  if(k==='voidPill'){
    const key=pqBestKey('poxu');
    if(key)bagOpenCats.add(bagCat(key));
    bagModal();
    $('card').querySelector(`[data-m=use][data-id="${key}"]`)?.closest('li')?.scrollIntoView({block:'center'});
    return;
  }
  if(k==='voidSkip'||k==='fuseSkip'){S.flags[k==='voidSkip'?'xtVoidSkip':'xtFuseSkip']=1;save();render();return}
  if(k==='tribSkip'||k==='lawSkip'){S.flags[k==='tribSkip'?'xtTribSkip':'xtLawSkip']=1;save();render();return}
  if(k==='pkSkip'||k==='peak'){const id=peakNow();if(id)(S.flags.xtPk??={})[id]=1;save();render();return k==='peak'&&id?guardModal(id):undefined}
  if(k==='matSkip'){S.flags.xtMatSeen=1;save();render();return}
  if(k==='matsrc'){S.flags.xtMatSeen=1;save();return matSrc()}
  if(k==='ward')return talModal();
  if(k==='wardShop'){shopTab='buy';shopModal();$('card').querySelector('[data-shop=talismans]').open=true;return}
  if(k==='laws'||k==='fusion'){
    dfTab='lw';dfModal();
    const fold=$('card').querySelector('[data-fold=law]');
    if(fold){
      fold.open=true;
      const row=k==='fusion'&&fold.querySelector('[data-m=fusego]:enabled')?.closest('li');
      (row||fold).scrollIntoView({block:row?'center':'start'});
    }
    return;
  }
  if(k==='yingSkip'||k==='soulSkip'){S.flags[k==='yingSkip'?'xtYingSkip':'xtSoulSkip']=1;save();render();return}
  if(k==='yingTour')return tourModal();
  if(k==='yingTalisman'){bagOpenCats.add('tal');return bagModal()}
  if(k==='yingPill'){alSel=RECIPES.findIndex(r=>r.id==='dhd');alchModal();return}
  if(k==='soul')return realmTableModal();
  if(k==='goldSkip'){S.flags.xtGoldSkip=1;save();render();return}
  if(k==='arrays'||k==='plans'){zhenOpenCats.add(k==='plans'?'tu':'arr');return zhenModal()}
  if(k==='danSkip'){S.flags.xtDanSkip=1;save();render();return}
  if(k==='danPill'){alSel=RECIPES.findIndex(r=>r.id==='jcd');alchModal();return}
  if(k==='zhujiSkip'){S.flags.xtZhujiSkip=1;save();render();return}
  if(k==='manuals')return gfModal();
  if(k==='equip')return artModal();
  if(k==='forgeArt'){qSel={b:'jian',gr:1,el:'',runes:[],ash:false};return qiModal()}
  if(k==='gearShop'){shopTab='buy';shopModal();$('card').querySelector('[data-shop=gear]').open=true;return}
  if(k==='foundationSkip'){S.flags.xtFoundationSkip=1;save();render();return}
  if(k==='foundationPill'){alSel=RECIPES.findIndex(r=>r.id==='zjd');alchModal();return}
  if(k==='foundationShop'){shopTab='buy';shopModal();$('card').querySelector('[data-shop=pills]').open=true;return}
  if(k==='foundationSource'){
    const source={herb:'百草谷採集',ginseng:'百草谷尋找紫參',core2:'黑霧山脈挑戰黑風蟒，有戰敗風險'};
    const rows=Object.entries(RECIPES.find(r=>r.id==='zjd').mat).filter(([k,n])=>!has(k,n))
      .map(([k,n])=>`<p>${ITEMS[k].n}・缺 ${n-pqCount(k)}<br>${source[k]}</p>`).join('');
    modal(`<h3>築基丹・材料來源</h3>${rows}<p class="small">歷練途中有機會遇見，未必每趟都有。</p><div class="row"><button data-xtgo="field">選歷練地點</button><button data-m="close">返回</button></div>`);
    return;
  }
  if(['pathSkip','sect','tour'].includes(k)){
    S.flags.xtPathSeen=1;xtPathOwner=null;save();render();
    if(k==='sect')orgModal();
    if(k==='tour')tourModal();
    return;
  }
  if(k==='skip'){delete S.flags.xtPrep;save();render();return}
  if(k==='bag'){bagOpenCats.add('pills');bagModal()}
  if(k==='heal')healModal();
  if(k==='rest')secxOpen();
  if(k==='field')areaModal();
  if(k==='break')preBreak();
  if(k==='pill'&&xtRecipe()>=0){alSel=xtRecipe();alchModal()}
}
/* 第一次拿到天階以上法寶：提示強化材料哪裡來，看過或略過就不再出現 */
function xtMat(){
  if(S.dead||S.flags.xtMatSeen||h2Fate()||!S.arts?.some(a=>a.gr>=4))return '';
  return xtGateHint(false,'強化材料','matSkip','四階以上法寶要用妖丹強化：守關者、江湖委託、黑市都拿得到。','matsrc','看來源');
}
const MAT_SRC=[
  ['三階以下','寒鐵、赤銅、星隕鐵','一階用寒鐵，二階赤銅，三階星隕鐵：坊市器鋪、歷練、古修遺跡守關者。'],
  ['四階','星隕鐵＋三階妖丹','三階妖丹：守關者、萬妖嶺、黑市、宗門極難任務。星隕鐵：坊市器鋪、貢獻堂、古修遺跡守關者、宗門難任務。'],
  ['五階','星辰砂＋四階妖丹','四階妖丹：守關者、貢獻堂（每月 2 顆）、黑市偶爾、「查獸群遷徙」委託、元嬰以後的萬妖嶺。星辰砂：貢獻堂、黑市、墜星湖、宗門極難以上任務。'],
  ['六階','星辰砂＋五階妖丹＋龍鱗碎片','五階妖丹：煉虛守關者、「鐵匠傳藝」委託、宗門絕境任務、九幽深處。龍鱗碎片：萬妖嶺與巡山大妖、宗門絕境任務、拍賣偶爾、九幽深處。'],
  ['天工玉','天工玉','強化時放一顆，成功率 +15%。只有宗門極難、絕境任務冒險辦成才有機會得到。']
];
function matSrc(){
  modal(`<h3>強化材料哪裡來</h3><ul class="items">${MAT_SRC.map(([g,m,t],i)=>`<li><div><b>${i===4?itCard('tgy'):i?tn(i+3,'法寶　'+m):`${g}法寶　${m}`}</b><small>${t}</small></div></li>`).join('')}</ul><p class="small">主材用量隨強化等級增加：四、五階三倍，六階四倍。妖丹與碎片每次 1 份，+7 以上 2 份。</p><div class="row"><button data-m="close">返回</button></div>`);
}
OH.matsrc=()=>matSrc();
OH.enhjade=()=>{enhJade=!enhJade;const y=$('card').scrollTop;/法寶/.test($('card').querySelector('h3')?.textContent||'')?artModal():qiModal();$('card').scrollTop=y};
