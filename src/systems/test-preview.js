// 僅限本期測試。整筆試玩提交須排除於正式發行之外。
// 只傳遞一次場景名稱。試玩中整個遊戲區塊的儲存介面使用記憶體，重開即回正常資料。
const previewHost=['test.jiuxiao-test.pages.dev','jiuxiao-test.pages.dev'].includes(location.hostname);
const previewKey='jx-first-round-preview';
const summitScenes=['peak','polish','swiftBase','shortLife','summitReward'];
const voidScenes=['voidGate','voidPill','voidInjury','fusionLearn','fusionShort','fusionReady','fusionResume'];
const tribScenes=['thunder','wardCraft','wardBuy','wardArt','tribInjury','lawSeek','lawStudy'];
const yingScenes=['mind','demons','soulPill','infant','failedYing','soul'];
// 九幽主線、仙道階靈物、法則的場景圖
const artScenes=['jyDoor','jyArrive','jyCity','jyKey','jyCore','jyLord','jyFight','jyEnds','jyOuter','jyMiddle','jyFin','jyLord1','jyLord2','jyLord3','jyLord4','jadeHave','jadeNone',...['taichu','zhulong','jixie','chixiao','beiming','tianshu'].map(k=>'lwGet_'+k),'lwDoneA','lwDoneB','lawJade',...['fire','thunder','ice','soul','star'].flatMap(k=>['lawUp_'+k,'lawMax_'+k])];
const tipScenes=['oldFateA','oldFateB','tipBak','tipIos','tipAndroid'];
// 五種人物 × 七個境界的首頁圖；仙階標籤與巔峰守關
const faceSets=[['ren','f','人族女'],['yao','m','半妖男'],['yao','f','半妖女'],['mo','m','古魔男'],['mo','f','古魔女']];
const faceScenes=faceSets.map(([r,s])=>`face_${r}_${s}`),checkScenes=[...faceScenes,'guardianFight','roadTrip','mountGuide','goldTag','peakGate'];
const newVisits=['freeMorning','openDoor','myShare','twoStools','restDay','twoKnocks','signature','stoneSeat','honeyShare','slowPetal','fiveSteps','ownTrail','lastStroke','warmTea','quietDay','safeReturn','myTurn','whiteWolf'];
const previewTales={
  v2_chain:['',['喊話問對岸的情況','去獵人棚找材料']],
  v2_scroll:['o',['收起殘卷，記下這裡的位置','取出來對照','引開傀儡，趁機取卷']],
  v2_chart:['b',['小心展開，晾乾','找湖邊的漁人，問暗礁的傳說','只在礁邊立標，喊船改道']],
  v2_sib:['',['勸他們先救人，米錢另想辦法','背她回村找大夫']],
  v2_salvage:['',['先幫忙把船上的人接上岸','追問底艙裝的是什麼']],
  v2_escort:['x',['先幫他處理傷口','陪他去村外探查仇家的動向','談崩了，仇家拔出了刀。']],
  v2_flood:['d',['查看堤壩和水痕','幫忙築堤，搬沙袋堵缺口']],
  v2_relief:['',['問村民烽火為什麼點起來','幫忙收拾糧食，安置老弱']],
  v2_annals:['b',['幫他整理稿紙，看缺的是哪一段','先查看村口石碑的刻字']],
  v2_turtle:['',['問船戶河妖長什麼樣','運功探查水下的東西']],
  v2_salt:['',['查看鹹泉和鹽灘','取一點鹽花給村民看']],
  v2_coffin:['',['陪老人進義莊查看','先在村裡打聽有沒有人認識他']],
  v2_lamp:['',['問她許了什麼願','教她看水流，選放燈的位置']],
  v2_locust:['t',['問村民老槐的來歷','不動酒，替樹澆水、培土','在樹下給孩子們講外面的故事']],
  v2_watch:['b',['跟上去，問他在喊誰','陪他走完今晚這一圈','陪他在屋前坐一會兒，聽他講往事']]
};
const previewScenes=[...checkScenes,...tipScenes,...artScenes,...summitScenes,...voidScenes,...tribScenes,...yingScenes,...newVisits,...Object.keys(previewTales),'natal','spirit','arrays','freeDay','firstHill','swordRack','tassel','lake','ruin','dan','solo','fear','cloudSea','river','manual','equip','study','lantern','kite','mapHome','porridge','spar','foundation','recover','well','journey','tea','lamp','herbs','empty','injury','school','ferry','visit','path','mason','season','rain','migration','migrationHigh','apprentice'];
const previewScene=(()=>{
  if(!previewHost)return '';
  try{
    const k=sessionStorage.getItem(previewKey);
    sessionStorage.removeItem(previewKey);
    return previewScenes.includes(k)?k:'';
  }catch{return ''}
})();
const localStorage=(()=>{
  if(!previewScene){try{return window.localStorage}catch{return null}}
  const data=new Map();
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
})();
if(previewHost)document.addEventListener('DOMContentLoaded',()=>{
  const backKey=previewKey+'-return',groupKey=previewKey+'-group';
  let selected='';
  const launch=k=>{
    try{if(selected)sessionStorage.setItem(groupKey,selected);sessionStorage.setItem(previewKey,k)}catch{alert('請允許此分頁使用暫存空間後再試。');return}
    location.reload();
  };
  const chooser=document.createElement('dialog');
  // 選了分類就換成那一類的清單，返回再回到分類
  const page=(t,html)=>{const q=s=>chooser.querySelector(s);q('h3').textContent=t||'本版功能試玩';q('[data-groups]').hidden=q('[data-note]').hidden=!!t;q('#previewChoices').innerHTML=html||'';q('.card').scrollTop=0};
  chooser.className='modal';
  chooser.innerHTML=`<div class="card"><h3>本版功能試玩</h3>
    <p class="small" data-note>獨立試玩角色，不占存檔槽。重新整理就回到原遊戲。</p>
    <div class="pick" data-groups><button data-group="recent">近期功能</button><button data-group="a">仙途指引</button><button data-group="b">因果簿</button><button data-group="c">情緣來訪</button><button data-group="d">江湖委託</button><button data-group="e">場景圖驗收</button><button data-group="f">提示與舊執念存檔</button><button data-group="g">人物圖驗收</button><button data-group="h">五階標籤、巔峰守關、天工玉</button></div>
    <div id="previewChoices" class="pick"></div><div class="row"><button data-dismiss>返回</button></div></div>`;
  document.body.append(chooser);
  chooser.onclick=e=>{
    const b=e.target.closest('button');if(!b)return e.target===chooser&&chooser.close();
    if(b.dataset.scene)return launch(b.dataset.scene);
    if(b.hasAttribute('data-dismiss'))return chooser.querySelector('[data-groups]').hidden?page():chooser.close();
    if(!b.dataset.group)return;
    const list={
      recent:[['guardianFight','化神守關・戰鬥招式與戰報'],['roadTrip','歷練與遊歷・尋訪各地故事'],['mountGuide','坐騎・九霄天麟與靈寵騎乘'],
              ['goldTag','行囊・一至六階材料與妖丹'],['peakGate','築基巔峰・突破守關'],['lake','墜星湖秘境'],['jyDoor','九幽入口・選路']],
      a:[['peak','煉虛巔峰・準備到達瓶頸'],['polish','打磨根基・還差半年'],['swiftBase','打磨根基・天賦加速'],
         ['shortLife','打磨根基・壽元不足一年'],['summitReward','九霄圓滿・領獎'],
         ['voidGate','煉虛・心魔關與五道天雷'],['voidPill','煉虛準備・破虛渡厄丹'],['voidInjury','衝擊煉虛・傷後恢復'],
         ['fusionLearn','法則融合・還差一道大成'],['fusionShort','法則融合・靈石不足'],['fusionReady','法則融合・冰火同源'],['fusionResume','法則融合・接續閉關'],
         ['thunder','渡劫化神・三道天雷'],['wardCraft','渡劫準備・試畫護身符'],['wardBuy','渡劫準備・符鋪有貨'],
         ['wardArt','渡劫準備・本命法寶'],['tribInjury','渡劫失利・恢復傷勢'],['lawSeek','化神・尋找天地靈物'],['lawStudy','化神・參悟法則'],
         ['mind','衝元嬰・心境偏低'],['demons','衝元嬰・化解心魔'],['soulPill','衝元嬰・煉定魂丹'],
         ['infant','衝元嬰・兩道關卡'],['failedYing','衝關失利・養傷恢復'],['soul','元嬰・元神出竅'],
         ['natal','金丹・祭煉本命法寶'],['spirit','金丹・天地靈物'],['arrays','金丹・陣護洞府'],['lake','初探秘境・墜星湖開啟'],['ruin','初探秘境・湖未開'],['dan','結丹準備・降塵丹'],['manual','築基換功・尋找二階功法'],['equip','初得法寶・裝備'],['study','功法參悟・中篇'],['foundation','築基準備・有料煉丹'],['recover','首次衝關失敗後・養傷'],['path','入宗與散修・回府準備後'],['herbs','有料回府'],['empty','沒料沒錢'],['injury','帶傷回府']],
      b:[['v2_chain','斷崖鐵索・用側索慢慢修'],['v2_scroll','殘卷拼圖・放回原處'],['v2_chart','濕透的航海圖・交給漁會'],
         ['v2_sib','谷口的採藥兄妹・跟大夫學辨草'],['v2_salvage','沉貨打撈・當面開箱驗看'],['v2_escort','歸鄉的鏢師・掩護村民撤走'],
         ['v2_flood','大水將至・護送老弱到高處'],['v2_relief','援軍未到・留在交接點'],['v2_annals','青石鎮志・兩種說法都記下'],
         ['v2_turtle','河妖傳聞・叫船戶來幫忙'],['v2_salt','曬鹽灘的鹹泉・試曬一小盤'],['v2_coffin','荒村義莊・安撫亡者'],['v2_lamp','河燈祈願・標出水線'],['v2_locust','村口老槐・聽孩子們說話'],['v2_watch','夜巡更夫・聽他說話'],['lantern','林口的長明燈・相處選擇'],['well','井繩與水脈・井底的選擇'],['mason','石匠的女兒・半身像'],['school','荒村學堂・選擇字帖去留'],['ferry','渡船老伯・重回渡口']],
      g:faceSets.map(([r,s,n])=>[`face_${r}_${s}`,`${n}・七個境界`]),
      h:[['goldTag','五階粉金標籤・行囊'],['peakGate','築基巔峰・挑戰境界守關'],['jadeHave','天工玉・持有兩顆'],['jadeNone','天工玉・沒有']],
      f:[['oldFateA','舊執念存檔・悔婚雪恥'],['oldFateB','舊執念存檔・奇藥救親'],['tipBak','備份提醒'],['tipIos','封面・iPhone'],['tipAndroid','封面・Android']],
      e:[['jyDoor','九幽入口・選路'],['jyArrive','初到幽冥城'],['jyCity','幽冥城內・闖關'],['jyKey','萬妖嶺・奪界心鑰'],['jyCore','界心・三種處置'],['jyLord','九幽之主・決戰前'],['jyFight','九幽之主・決戰'],['jyEnds','九幽之門・封門／毀門／取而代之'],['jyOuter','外圍・血原'],['jyMiddle','中層・骨海'],['jyFin','九幽終局・三種結局'],['jyLord1','成為九幽之主・魔帥叛亂'],['jyLord2','成為九幽之主・十二宗門'],['jyLord3','成為九幽之主・故人來訪'],['jyLord4','成為九幽之主・子民請命'],['jadeHave','天工玉・持有兩顆'],['jadeNone','天工玉・沒有'],
         ['lwGet_taichu','收服太初星髓'],['lwGet_zhulong','收服燭龍殘魄'],['lwGet_jixie','收服寂滅黑雷'],['lwGet_chixiao','收服赤霄真火'],['lwGet_beiming','收服北冥冰髓'],['lwGet_tianshu','收服天樞星核'],
         ['lwDoneA','煉化完成・太初、燭龍、寂滅'],['lwDoneB','煉化完成・赤霄、北冥、天樞'],['lawJade','玉簡領悟・五道法則小成'],
         ...[['fire','火'],['thunder','雷'],['ice','冰'],['soul','魂'],['star','星']].flatMap(([k,n])=>[['lawUp_'+k,n+'之法則・參悟大成'],['lawMax_'+k,n+'之法則・參悟圓滿']])],
      d:[['migration','化神・查獸群遷徙（標準）'],['migrationHigh','化神・查獸群遷徙（高名聲）'],['apprentice','煉虛・鐵匠傳藝']],
      c:[['freeMorning','謝清虛再訪・圈起來的清早'],['openDoor','無名再訪・換我來開門'],
         ['myShare','紅綃再訪・這一塊歸我'],['twoStools','方寸再訪・第二張凳子'],
         ['restDay','謝清虛初訪・粥棚今日歇半晌'],['twoKnocks','無名初訪・叩兩聲門'],
         ['signature','顧言再訪・第一張落款'],['stoneSeat','月見清再訪・石上半日晴'],
         ['honeyShare','紅綃初訪・多算了一份'],['slowPetal','方寸初訪・慢一拍的花瓣'],
         ['fiveSteps','赫連驕再訪・這回不必退了'],['ownTrail','阿蠻再訪・今天我自己來'],
         ['lastStroke','顧言初訪・最後那一筆'],['warmTea','月見清初訪・等茶涼的人'],
         ['quietDay','應無塵再訪・今日不練劍'],['safeReturn','韓烈再訪・沒說出口的擔心'],
         ['myTurn','赫連驕初訪・這次換我來'],['whiteWolf','阿蠻初訪・大白想你了'],
         ['freeDay','陸行舟再訪・留給自己的一日'],['firstHill','許知意再訪・寫給自己的那一頁'],['swordRack','應無塵初訪・空著的半尺'],['tassel','韓烈初訪・最後一扣'],['solo','小蓮再訪・獨自採藥'],['fear','秦霜再訪・半步'],['cloudSea','陸行舟初訪・雲海'],['river','許知意初訪・書頁'],['kite','蘇晚晴再訪・放紙鳶'],['mapHome','林玄風再訪・歸途'],['porridge','小蓮初訪・栗子粥'],['spar','秦霜初訪・慢劍'],['journey','莫問再訪・遠行之前'],['tea','蘇晚晴初訪・溫茶'],['lamp','林玄風初訪・晚霞'],['season','花眠再訪・藥廬'],['rain','莫問初訪・荒坡撐傘'],['visit','花眠初訪・歷練結算']]
    }[b.dataset.group];
    selected=b.dataset.group;page(b.textContent,list.map(([k,t])=>`<button data-scene="${k}">${t}</button>`).join(''));
  };
  const addControls=el=>{
    const row=document.createElement('div');row.className='row';row.dataset.preview='1';
    const add=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=e=>{e.stopPropagation();fn()};row.append(b)};
    add(previewScene?'切換試玩':'本版功能試玩',()=>{page();chooser.showModal()});
    if(previewScene){add('重置試玩',()=>launch(previewScene));add('退出試玩',()=>{
      try{sessionStorage.setItem(backKey,sessionStorage.getItem(groupKey)||'groups')}catch{}
      location.reload();
    })}
    el.prepend(row);
  };
  addControls(document.querySelector('.acts'));
  const card=$('card');
  const decorate=()=>{
    // 從因果簿返回會重建結算 HTML，原本控制列的點擊處理不會隨 HTML 還原。
    const row=card.querySelector('[data-preview]');
    if(row&&!row.firstElementChild?.onclick)row.remove();
    if(previewTales[previewScene]&&card.querySelector('[data-m=close]')&&!card.querySelector('[data-m=previewTale]')){
      const st=svSt(previewScene),rec=S.echoBook?.[previewScene];
      if(st.s===3&&!st.x||st.x&&rec&&rec.seen==null)
        card.querySelector('.row')?.insertAdjacentHTML('afterend',`<button data-m="previewTale">試玩・過 ${ECHO_DAYS} 日回${TNAREA[SV2[previewScene].a]}</button>`);
    }
    if(previewScene==='lantern'&&S?.echoBook?.linLamp?.seen==null&&card.querySelector('.echo-note')&&!card.querySelector('[data-m=previewLantern]')){
      card.querySelector('.row').insertAdjacentHTML('afterend',`<button data-m="previewLantern">試玩・過 ${ECHO_DAYS} 日回黑霧山脈</button>`);
    }
    if(previewScene==='well'&&card.querySelector('[data-m=close]')&&!card.querySelector('[data-m=previewWell]')){
      const st=svSt('v2_well');
      if(st.s===3&&!st.x||st.x&&(S.echoBook?.v2_well&&S.echoBook.v2_well.seen==null)){
        card.querySelector('.row')?.insertAdjacentHTML('afterend',`<button data-m="previewWell">試玩・過 ${ECHO_DAYS} 日再到荒村</button>`);
      }
    }
    if(previewScene==='mason'&&S?.echoBook?.v2_mason?.seen==null&&card.querySelector('.echo-note')&&!card.querySelector('[data-m=previewMason]')){
      card.querySelector('.row').insertAdjacentHTML('afterend',`<button data-m="previewMason">試玩・過 ${ECHO_DAYS} 日再到青石村</button>`);
    }
    if(!card.querySelector('h3')||card.querySelector('[data-preview]'))return;
    if(previewScene||card.querySelector('[data-m=introok],[data-m=begin]'))addControls(card);
  };
  new MutationObserver(decorate).observe(card,{childList:true});decorate();
  if(!previewScene){
    let back;
    try{back=sessionStorage.getItem(backKey);sessionStorage.removeItem(backKey);sessionStorage.removeItem(groupKey)}catch{}
    if(back)setTimeout(()=>{
      page();chooser.showModal();
      Array.from(chooser.querySelectorAll('[data-group]')).find(b=>b.dataset.group===back)?.click();
    },0);
    return;
  }
  closeModal();
  const actor=Object.assign(newChar('試玩・青禾'),{sex:'m',race:'ren',realm:1,m:12,age:204,day:0,
    flags:{explored:1},fate:{id:'free',done:true,mail:null,hist:[],nextDailyM:9999999}});
  const order={migration:'h14',migrationHigh:'h14',apprentice:'h15'}[previewScene];
  if(order)Object.assign(actor,{realm:WT_HW[order].t,fame:previewScene==='migrationHigh'?8:7});
  start({S:actor});
  // 各場景看的是原本的指引，境界守關與強化材料的一次性提示先標成看過
  Object.assign(S.flags,{xtMatSeen:1,xtPk:{zhuji:1,jindan:1,yuanying:1,huashen:1,lianxu:1}});
  if(order){
    // 真實月板、接單與交付，僅展開並定位指定委託。
    wtOpenCard=order;
    wtModal();
    requestAnimationFrame(()=>card.querySelector(`[data-m="wtacc"][data-id="${order}"]`)?.closest('li')?.scrollIntoView({block:'center'}));
  }else if(checkScenes.includes(previewScene)){
    S.m=600;S.xj=90;S.stones=9999;S.law={fire:1};S.unl=null;S.flags.xt={xt4:1,xt4b:1,xt4c:1};
    if(previewScene==='guardianFight'){
      S.realm=5;S.stage=R().st.length-1;S.xw=need();S.bag={heal:3,tl:2,zp1:1,zp2:1};guardModal('huashen');
    }else if(previewScene==='roadTrip'){
      S.realm=4;S.stage=0;areaModal();
    }else if(previewScene==='mountGuide'){
      S.realm=5;dfTab='mount';dfModal();
    }else if(previewScene==='goldTag'){
      S.realm=4;S.stage=1;S.bag={heal:3,calm:2,core1:2,core2:2,core3:2,core5:1,dscale:1,herb:2,copper:2,meteor:6};for(const k in ITEMS)if(TIER[k]===5&&!/\d$/.test(k)||k==='core4')S.bag[k]=2;
      pgBagTab='all';bagModal();
    }else if(previewScene==='peakGate'){
      S.realm=2;S.stage=R().st.length-1;S.xw=need();S.base=3;S.bag={heal:3,hus:2,jcd:1};
      for(const [t,s] of [['jian','wpn'],['jia','arm']]){const a=mkArt(t,3,1);a.lv=4;S.arts.push(a);S.eq[s]=a.u}
      preBreak();
    }else facePreview(faceScenes.indexOf(previewScene)*7);
  }else if(tipScenes.includes(previewScene)){
    if(/^oldFate/.test(previewScene))initFate(previewScene==='oldFateA'?'revenge':'cure');
    else if(previewScene==='tipBak'){S.realm=2;S.flags.bakR=1;tipBak()}
    else coverShow(previewScene==='tipIos'?'ios':'android',false,true);
  }else if(artScenes.includes(previewScene)){
    const jy=i=>EVENTS.find(e=>e.id==='tn_'+i),at=id=>AREAS.find(a=>a.id===id),[k,x]=previewScene.split('_');
    S.realm=6;S.stage=2;S.gg=9;S.xj=95;S.stones=99999;S.bag={calm:2,hus:2,heal:3};S.talent=['naling'];S.flags.xt={xt7:1};S.law={star:1};
    for(const [t,s] of [['jian','wpn'],['jia','arm']]){const a=mkArt(t,6,0);a.lv=9;S.arts.push(a);S.eq[s]=a.u}
    Object.assign(getJy(),{act:3,clues:['stele','scroll','key']});Object.assign(S.flags,{jyHeart:1,jyHeartGone:1,jyHeart2:'t'});
    const story=(id,s)=>{(S.tn??={})[id]={s:s-1,x:0,f:'',h:[],m:S.m,d:0,v:0};showEvent(at('jiuyou'),jy(id+'_'+s))};
    if(k==='jyDoor')jyEntryModal(AREAS.indexOf(at('jiuyou')));
    else if(k==='jyArrive')story('jy_youming',1);
    else if(k==='jyCity')story('jy_youming',3);
    else if(k==='jyKey'){Object.assign(getJy(),{act:2,clues:['stele','scroll']});showEvent(at('beast'),mkJyEv('beast',3))}
    else if(k==='jyCore')story('jy_jiexin',3);
    else if(k==='jyLord')story('jy_boss',1);
    else if(k==='jyFight')story('jy_boss',2);
    else if(k==='jyEnds')story('jy_boss',3);
    else if(k==='jyOuter')story('jy_canbei',1);
    else if(k==='jyMiddle')story('jy_shoumen',1);
    else if(k==='jyFin'){S.karma=0;S.dao={id:'su',m:S.m};S.flags.su={s:'saved',m:1};jiuyouFinaleModal()}
    else if(/^jyLord\d/.test(k)){S.flags.jyLord=1;story('jy_lord',+k.slice(-1))}
    else if(/^jade/.test(k)){S.arts=[mkArt('jian',3,1,'',[],{lv:6,u:'w'}),mkArt('jia',4,1,'',[],{lv:3,u:'a'})];S.eq={wpn:'w',arm:'a',acc:null};S.bag=k==='jadeHave'?{meteor:99,tgy:2}:{meteor:99};pgQi='fix';qiModal()}
    else if(k==='lwGet')showEvent(at('lake'),EVENTS.find(e=>e.id==='lw_'+x));
    else if(/^lwDone/.test(k)){S.lw=(k==='lwDoneA'?['taichu','zhulong','jixie']:['chixiao','beiming','tianshu']).map(id=>({...lwOf(id),p:11,need:12}));seclude(1)}
    else if(k==='lawJade'){S.law={};S.lawPick=5;dfTab='lw';dfModal()}
    else{S.law={[x]:k==='lawUp'?1:2};S.lawStudy={k:x,p:119};S._lawk=1;seclude(1)}
  }else if(summitScenes.includes(previewScene)){
    S.realm=6;S.stage=R().st.length-1;S.xj=95;S.stones=0;S.useStone=0;
    S.talent=previewScene==='swiftBase'?['dao']:[];
    S.law={fire:2,ice:2};S.lawFuse='fire+ice';
    S.flags.xt=Object.fromEntries(XIANTU_STEPS.filter(t=>t.id!=='xt8').map(t=>[t.id,1]));
    S.xw=previewScene==='peak'?need()-100:need();
    S.base=previewScene==='peak'?0:previewScene==='summitReward'?10:9.5;
    if(previewScene==='shortLife'){S.age=life()*12-10;S.bag={fruit:1}}
  }else if(voidScenes.includes(previewScene)){
    S.realm=previewScene.startsWith('fusion')?6:5;
    S.bag={};S.xj=95;S.gg=9;S.stones=0;S.flags.xt={xt7:1};
    if(S.realm===5){
      S.law={ice:1};S.stage=R().st.length-1;S.xw=need();S.bag.hus=5;
      if(previewScene==='voidPill')S.bag.poxu=1;
      if(previewScene==='voidInjury'){S.inj=12;S.rf=1;S.xw=Math.floor(need()*.85)}
    }else{
      S.law={ice:2,fire:2};S.stones=FUSE_COST;
      if(previewScene==='fusionLearn'){S.law={ice:2,soul:1};S.lw=[{...lwOf('canglang'),p:0,need:6}]}
      if(previewScene==='fusionShort')S.stones=FUSE_COST-500;
      if(previewScene==='fusionResume'){S.lawStudy={k:'fuse:fire+ice',p:228};S.stones=0}
    }
  }else if(tribScenes.includes(previewScene)){
    S.realm=previewScene==='lawSeek'||previewScene==='lawStudy'?5:4;
    S.stones=0;S.bag={};S.xj=90;S.flags.xt={xt7:1};
    if(S.realm===4){S.stage=R().st.length-1;S.xw=need()}
    if(previewScene==='thunder')S.bag.hus=3;
    if(previewScene==='wardCraft'){S.tal.known=['hus'];S.bag={fz2:2,ink:2}}
    if(previewScene==='wardBuy')S.stones=mprice(FSHOP.find(t=>t.id==='hus'));
    if(previewScene==='wardArt'){
      const armor=mkArt('jia',4,0);armor.natal=1;S.arts.push(armor);S.eq.arm=armor.u;
    }
    if(previewScene==='tribInjury'){S.rf=1;S.inj=36;S.xw=Math.floor(need()*.5)}
    if(previewScene==='lawStudy'){S.lw=[{...lwOf('canglang'),p:0,need:6}];S.stones=LAWCOST[0]}
  }else if(yingScenes.includes(previewScene)){
    S.realm=previewScene==='soul'?4:3;S.xj=80;S.stones=0;S.bag={};
    if(S.realm===3){S.stage=R().st.length-1;S.xw=need()}
    if(previewScene==='mind'){S.xj=35;S.bag.calm=1}
    if(previewScene==='demons')S.demon=2;
    if(previewScene==='soulPill'){
      S.alch.xp=ALV[3];Object.assign(S.bag,RECIPES.find(r=>r.id==='dhd').mat);
    }
    if(previewScene==='infant'){S.bag.dhd=1;S.bag.calm=1}
    if(previewScene==='failedYing'){S.rf=1;S.inj=12;S.xw=Math.floor(need()*.85)}
  }else if(['natal','spirit','arrays'].includes(previewScene)){
    S.realm=3;
    const sword=mkArt('jian',3,0);
    S.arts.push(sword);S.eq.wpn=sword.u;
    if(previewScene!=='natal')sword.natal=1;
    if(previewScene==='spirit')S.stones=0;
    if(previewScene==='arrays'){
      S.lw=[{...lwOf('canglang'),p:0,need:6}];
      S.zhen={xp:ZLV[1],arr:{juling:1},tu:['juling','zp1','yangling']};
      S.stones=ZF.yangling.st[0];Object.assign(S.bag,ZF.yangling.cost[0]);
    }
  }else if(['lake','ruin','dan'].includes(previewScene)){
    S.realm=2;S.flags.xt={xt4:1,xt4b:1,xt4c:1};
    if(previewScene==='lake')S.m=108;
    if(previewScene==='dan'){S.stage=R().st.length-1;S.xw=need();S.bag.jcd=1}
  }else if(previewTales[previewScene]){
    const id=previewScene,[f,h]=previewTales[id],area=(ECHOES[id].field?AREAS:TOURS).find(a=>a.id===SV2[id].a);
    if(id==='v2_chart')S.m=108; // 第十年，墜星湖實際開啟。
    S.realm=Math.max(2,SV2[id].r);S.tn={[id]:{s:h.length,x:0,f,h:[...h],m:S.m-1,d:svClock()-30,v:0}};
    OH.previewTale=()=>{
      if(!passDays(ECHO_DAYS))return;
      if(!svSt(id).x)showEvent(area,svSeg(id,4));
      else if(echoFor(area,null)===id)echoShow(area,id);
      save();render();
    };
    showEvent(area,svSeg(id,h.length+1));
  }else if(['manual','equip','study'].includes(previewScene)){
    S.realm=2;
    if(previewScene!=='manual'){
      learnGf('liuyun');S.gf='liuyun';
      S.arts.push(mkArt('jian',1,0));
      if(previewScene==='study')S.eq.wpn=S.arts[0].u;
    }
  }else if(previewScene==='lantern'){
    S.sex='f';S.flags.lin={s:'saved',m:1};
    const req=arcReq(CHAR_ARCS.lin[0].ch[2].l);
    if(req?.it)give(req.it);
    OH.previewLantern=()=>{
      if(!passDays(ECHO_DAYS))return;
      const area=AREAS.find(a=>a.id==='mist');
      if(lampReady(area))echoShow(area,'linLamp');
      save();render();
    };
    romMeet('lin');
  }else if(['foundation','recover'].includes(previewScene)){
    S.flags.xtPathSeen=1;S.stage=R().st.length-1;S.xw=need();
    S.alch.xp=ALV[1];S.stones=0;
    Object.assign(S.bag,RECIPES.find(r=>r.id==='zjd').mat);
    if(previewScene==='recover')Object.assign(S,{xw:Math.floor(need()*.7),rf:1,fails:1,inj:12});
  }else if(previewScene==='well'){
    const area=TOURS.find(a=>a.id==='north');
    S.tn={v2_well:{s:2,x:0,f:'d',h:['幫忙下井，把繩子撿上來','順著水氣往井壁的裂縫探'],m:11,d:330,v:0}};
    OH.previewWell=()=>{
      if(!passDays(ECHO_DAYS))return;
      if(!svSt('v2_well').x)showEvent(area,svSeg('v2_well',4));
      else if(echoFor(area,null)==='v2_well')echoShow(area,'v2_well');
      save();render();
    };
    showEvent(area,svSeg('v2_well',3));
  }else if(previewScene==='mason'){
    S.tn={v2_mason:{s:3,x:0,f:'he',h:['幫她找好一點的石料','你自己上山去搬','就用這半塊刻個半身像'],m:11,d:330,v:0}};
    const area=TOURS.find(a=>a.id==='home');
    OH.previewMason=()=>{
      if(!passDays(ECHO_DAYS))return;
      const id=echoFor(area,null);
      if(id){echoShow(area,id);save();render()}
    };
    showEvent(area,svSeg('v2_mason',4));
  }else if(previewScene==='school'){
    S.tn={v2_school:{s:3,x:0,f:'a',h:['幫忙修屋頂','出錢買瓦','認真回答他'],m:11,d:330,v:1}};
    showEvent(TOURS.find(a=>a.id==='north'),svSeg('v2_school',4));
  }else if(previewScene==='ferry'){
    S.tn={v2_ferry:{s:4,x:1,f:'bc',h:['幫他撐一趟船','陪他等一個傍晚','替他撐船去接人','兩位老人自己撐船過河。'],m:11,d:330,v:0}};
    S.echoBook={v2_ferry:{choice:ECHOES.v2_ferry.choice,day:270}};
    const area=TOURS.find(a=>a.id==='east');
    curArea=area;
    modal('<h3>重回渡口</h3><p>過了些時日，你又來到清河渡口。</p><div class="row"><button data-m="echo" data-id="v2_ferry">先看原筆</button><button data-m="previewEcho">走到船邊</button></div>');
    OH.previewEcho=()=>{const id=echoFor(area,null);if(id)echoShow(area,id)};
  }else if([...newVisits,'visit','season','rain','journey','tea','lamp','kite','mapHome','porridge','spar','solo','fear','cloudSea','river','freeDay','firstHill','swordRack','tassel'].includes(previewScene)){
    if(previewScene==='freeMorning'||previewScene==='openDoor'){
      const morning=previewScene==='freeMorning',id=morning?'xieqx':'wuming',day=svClock()-REVISIT_DAYS;
      S.realm=4;S.sex='f';S.flags[id]=1;S.fav[id]=75;
      S.rom={[id]:{stg:3,tr:75,arc:1,f:morning?{sharedRaincoat:1}:{blankPlaque:1}}};
      S.visits=[{id,event:morning?'restDay':'twoKnocks',reason:morning?'sunshine':'knock',state:'read',
        queued:day,sent:day,readDay:day,readVia:'meet'}];
    }else if(previewScene==='myShare'||previewScene==='twoStools'){
      const honey=previewScene==='myShare',id=honey?'hongxiao':'fangcun',day=svClock()-REVISIT_DAYS;
      S.realm=4;S.sex=honey?'m':'f';S.flags[id]=1;S.fav[id]=75;
      S.rom={[id]:{stg:3,tr:75,arc:1,f:honey?{honeySecret:1}:{praisedLotus:1}}};
      S.visits=[{id,event:honey?'honeyShare':'slowPetal',reason:honey?'honey':'gear',state:'read',queued:day,sent:day,readDay:day,readVia:'meet'}];
    }else if(previewScene==='restDay'||previewScene==='twoKnocks'){
      const rain=previewScene==='restDay',id=rain?'xieqx':'wuming';
      S.realm=3;S.sex='f';S.flags[id]=1;S.fav[id]=65;
      S.rom={[id]:{stg:2,tr:65,arc:1,f:rain?{sharedRaincoat:1}:{blankPlaque:1}}};
    }else if(previewScene==='signature'||previewScene==='stoneSeat'){
      const guyan=previewScene==='signature',id=guyan?'guyan':'yuejian',day=svClock()-REVISIT_DAYS;
      S.realm=4;S.sex='f';S.flags[id]=1;S.fav[id]=75;
      S.rom={[id]:{stg:3,tr:75,arc:guyan?2:1,f:guyan?{woreGuyanTalisman:1}:{quietLake:1}}};
      S.visits=[{id,event:guyan?'lastStroke':'warmTea',reason:guyan?'brush':'lake',state:'read',queued:day,sent:day,readDay:day,readVia:'meet'}];
    }else if(previewScene==='honeyShare'||previewScene==='slowPetal'){
      const honey=previewScene==='honeyShare',id=honey?'hongxiao':'fangcun';
      S.realm=3;S.sex=honey?'m':'f';S.flags[id]=1;S.fav[id]=65;
      S.rom={[id]:{stg:2,tr:65,arc:1,f:honey?{honeySecret:1}:{praisedLotus:1}}};
    }else if(previewScene==='fiveSteps'||previewScene==='ownTrail'){
      const helian=previewScene==='fiveSteps',id=helian?'helian':'aman',day=svClock()-REVISIT_DAYS;
      S.realm=4;S.sex='m';S.flags[id]=1;S.fav[id]=75;
      S.rom={[id]:{stg:3,tr:75,arc:helian?2:1,f:helian?{respectedPride:1}:{pettedWolf:1}}};
      S.visits=[{id,event:helian?'myTurn':'whiteWolf',reason:helian?'watch':'wolf',state:'read',queued:day,sent:day,readDay:day,readVia:'meet'}];
    }else if(previewScene==='lastStroke'||previewScene==='warmTea'){
      const guyan=previewScene==='lastStroke',id=guyan?'guyan':'yuejian';
      S.realm=3;S.sex='f';S.flags[id]=1;S.fav[id]=65;
      S.rom={[id]:{stg:2,tr:65,arc:guyan?2:1,f:guyan?{woreGuyanTalisman:1}:{quietLake:1}}};
    }else if(previewScene==='quietDay'||previewScene==='safeReturn'){
      const ying=previewScene==='quietDay',id=ying?'ying':'han',day=svClock()-REVISIT_DAYS;
      S.realm=4;S.sex='f';S.flags[id]=1;S.fav[id]=75;
      S.rom={[id]:{stg:3,tr:75,arc:ying?2:4,f:ying?{sharedRack:1}:{taughtKnot:1}}};
      S.visits=[{id,event:ying?'swordRack':'tassel',reason:ying?'space':'knot',state:'read',queued:day,sent:day,readDay:day,readVia:'meet'}];
    }else if(previewScene==='myTurn'||previewScene==='whiteWolf'){
      const helian=previewScene==='myTurn',id=helian?'helian':'aman';
      S.realm=3;S.sex='m';S.flags[id]=1;S.fav[id]=65;
      S.rom={[id]:{stg:2,tr:65,arc:helian?2:1,f:helian?{respectedPride:1}:{pettedWolf:1}}};
    }else if(previewScene==='swordRack'||previewScene==='tassel'){
      const ying=previewScene==='swordRack',id=ying?'ying':'han';
      S.realm=3;S.sex='f';S.flags[id]=1;S.fav[id]=65;
      S.rom={[id]:{stg:2,tr:65,arc:ying?2:4,f:ying?{sharedRack:1}:{taughtKnot:1}}};
    }else if(previewScene==='freeDay'||previewScene==='firstHill'){
      const lu=previewScene==='freeDay',id=lu?'lu':'xu',day=svClock()-REVISIT_DAYS;
      S.realm=3;S.sex=lu?'f':'m';S.flags[id]=1;S.fav[id]=75;
      S.rom={[id]:{stg:3,tr:75,arc:lu?4:3,f:lu?{askedSeaTrip:1}:{wroteBlankPage:1}}};
      S.visits=[{id,event:lu?'cloudSea':'river',reason:lu?'sea':'page',state:'read',queued:day,sent:day,readDay:day,readVia:'meet'}];
    }else if(previewScene==='cloudSea'||previewScene==='river'){
      const lu=previewScene==='cloudSea',id=lu?'lu':'xu';
      S.sex=lu?'f':'m';S.realm=2;S.flags[id]=1;
      S.rom={[id]:{stg:2,tr:65,arc:lu?4:3,f:lu?{askedSeaTrip:1}:{wroteBlankPage:1}}};S.fav[id]=55;
    }else if(previewScene==='kite'||previewScene==='mapHome'){
      const su=previewScene==='kite',id=su?'su':'lin',day=svClock()-REVISIT_DAYS;
      S.sex=su?'m':'f';S.flags[id]=su?{ok:1}:{s:'saved',m:1};
      S.rom={[id]:{stg:3,tr:75,arc:3,f:su?{healedCold:1}:{tendedLamp:1}}};S.fav[id]=75;
      S.visits=[{id,event:su?'tea':'lamp',state:'read',reason:su?'warm':'dusk',queued:day,sent:day,readDay:day,readVia:'meet'}];
    }else if(['porridge','spar','solo','fear'].includes(previewScene)){
      const lian=['porridge','solo'].includes(previewScene),id=lian?'lian':'qin';
      S.realm=2;
      if(lian){S.flags.oldman={q:2};S.flags.lian2=1}else S.flags.qin=1;
      S.rom={[id]:{stg:2,tr:65,arc:1,f:lian?{drankNightTea:1}:{quietTea:1}}};S.fav[id]=55;
      if(['solo','fear'].includes(previewScene)){
        const day=svClock()-REVISIT_DAYS;
        S.rom[id].stg=3;
        S.visits=[{id,event:lian?'porridge':'spar',state:'read',reason:lian?'breakfast':'sword',queued:day,sent:day,readDay:day,readVia:'meet'}];
      }
    }else if(previewScene==='tea'||previewScene==='lamp'){
      const tea=previewScene==='tea',id=tea?'su':'lin';
      S.sex=tea?'m':'f';S.flags[id]=tea?{fate:'ally'}:{s:'saved',m:1};
      S.rom={[id]:{stg:2,tr:65,f:tea?{healedCold:1}:{tendedLamp:1}}};S.fav[id]=55;
    }else if(previewScene==='journey'){
      S.sex='f';S.flags.mowen=1;S.rom={mowen:{stg:3,tr:75,f:{visitedGrave:1}}};S.fav.mowen=75;
      const day=svClock()-REVISIT_DAYS;
      S.visits=[{id:'mowen',event:'rain',state:'read',reason:'umbrella',queued:day,sent:day,readDay:day,readVia:'meet'}];
    }else if(previewScene==='rain'){
      S.sex='f';S.flags.mowen=1;S.rom={mowen:{stg:2,tr:65,f:{visitedGrave:1}}};S.fav.mowen=55;
    }else{
      S.flags.huamian=1;S.rom={huamian:{stg:2,tr:65,arc:2,f:{plantedSeeds:1}}};S.fav.huamian=55;
      if(previewScene==='season'){
        S.rom.huamian.stg=3;
        const day=svClock()-REVISIT_DAYS;
        S.visits=[{id:'huamian',event:'spring',state:'read',reason:'sprout',queued:day,sent:day,readDay:day,readVia:'meet'}];
      }
    }
    curArea=AREAS[0];notes=[];showResult('你沿著山徑走出百草谷，回望時，谷口已起了薄霧。');
    card.querySelector('.row').insertAdjacentHTML('afterend',`<button data-m="previewLater">試玩・過 ${VISIT_DAYS} 日再回，前往人際</button>`);
    OH.previewLater=()=>{if(passDays(VISIT_DAYS)){save();render();relModal()}};
  }else if(previewScene!=='path'){
    S.flags.xtPrep=true;
    if(previewScene==='herbs')S.bag.herb=2;
    if(previewScene==='empty')S.stones=0;
    if(previewScene==='injury'){S.inj=6;S.bag.heal=1}
  }
  save();render();
});
/* 人物圖驗收：35 張依序切換，並直接在手機上量有沒有載入、變形、要不要捲動 */
function facePreview(i){
  let bar=document.querySelector('.face-bar');
  if(!bar){bar=document.createElement('div');bar.className='face-bar';bar.innerHTML='<button type="button" aria-label="上一張">‹</button><p></p><button type="button" aria-label="下一張">›</button>';document.body.append(bar);
    const [a,b]=bar.querySelectorAll('button');a.onclick=()=>facePreview((+bar.dataset.i+34)%35);b.onclick=()=>facePreview((+bar.dataset.i+1)%35)}
  bar.dataset.i=i;const [race,sex,n]=faceSets[Math.floor(i/7)];
  Object.assign(S,{race,sex,realm:i%7,stage:0,xw:0,hx:''});S.flags.bakR=6;closeModal();render();h2Hide();
  const p=bar.querySelector('p'),im=$('h2Art'),name=`${i+1}／35　${n}・${rn()}`;p.innerHTML=`<b>${name}</b><small>載入中…</small>`;
  // 放在人物腳下、境界名上方，不擋臉
  bar.style.top=Math.round($('h2').querySelector('.h2-realm').getBoundingClientRect().top-62)+'px';
  const show=()=>{if(+bar.dataset.i!==i)return;
    const own=im.getAttribute('src').includes(`-${PG_ART[S.realm]}.jpg`)&&im.naturalWidth>0,fit=getComputedStyle(im).objectFit==='cover'||Math.abs(im.clientWidth/im.clientHeight-im.naturalWidth/im.naturalHeight)<.02,sc=document.documentElement.scrollHeight<=innerHeight+1;
    p.innerHTML=`<b>${name}</b><small>${[[own,'圖已載入'],[fit,'沒有變形'],[sc,'不用捲動']].map(([ok,t])=>`<span class="${ok?'g':'r'}">${ok?'✓':'✗'} ${t}</span>`).join('　')}</small>`};
  im.complete&&im.naturalWidth?requestAnimationFrame(show):(im.addEventListener('load',show,{once:true}),setTimeout(show,6000));
}
