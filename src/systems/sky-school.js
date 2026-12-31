// The cover has no active traveller. Only an in-game gate may use the saved unlocks.
function realmCard(i,action,hint,enabled){
  return `<button type="button" class="realmArt ra${i}" ${action} ${enabled?'':'disabled'}><b>${skyNames[i]}</b><small>${hint}</small></button>`
}
function freeRealms(on){
  return '<h2>三界問道</h2><p>新的一世，從凡塵啟程。</p>'+
    realmCard(0,'data-cv="mortal"','已開啟 · 入世修行',true)+
    realmCard(1,'','未解鎖 · 渡元嬰劫後飛升')+
    realmCard(2,'','未解鎖 · 煉虛巔峰突破合體')+
    (on&&S.sky?.top&&!S.dead?'<div class="cv-b"><button data-cv="returnGate">以'+esc(S.name)+'的身分前往界門</button></div>':'')+
    '<div class="cv-b"><button data-cv="ok">返回封面</button></div>'
}
const hallBoons=['烈陽淬體，降妖更有把握','月下調息，每期閉關多得 5% 修為','御獸合擊，攜寵時提升降妖把握','一紙雙印，製符多一張','引魂取丹，擊敗妖獸多得一枚妖丹','丹火分爐，每爐多出一枚丹藥','雙星布陣，製作陣盤成雙','巧用餘料，鍛器節省一份礦石'];
const hallRanks=['外門','內門','親傳','執事','長老'],hallGoals=[0,30,80,160,260];
function inHall(){return S?.sky?.at===1&&!S.sky.crown}
function schoolName(i=skyJ().school){return skyAtlas[1].schools[i].split(' ')[0]}
function validSchool(i){return Number.isInteger(i)&&i>=0&&i<8}
function schoolIntro(old){
  const lord=!old&&skyCanLead(1);
  skyPage(old?'records':'enrol','<h2>'+(old?'玄靈 · 補錄門籍':'八宗接引')+'</h2><p>'+
    (old?'選定修行之所。你已在本界安頓，保留原來行囊、在辦委託和故人，不再領取行裝。':'上界使者展開八面令旗。選一座山門拜入，確認同行人選後才動身。')+'</p>'+
    (lord?skyBtn('enrol:-1','九幽之主 · 不入宗門，率軍出征')+'<p>選擇以下宗門即走普通飛升路線，保留王位，本世不再出征。</p>':'')+
    hallBoons.map((s,i)=>skyBtn((old?'register:':'enrol:')+i,schoolName(i)+' · '+s)).join(''))
}
function hallInit(j,i){
  if(j.registry||!validSchool(i))return;
  j.school=i;
  j.rank=[0,3,3,4][j.rank]??0;
  j.credit??=0;
  j.merit=Math.max(hallGoals[j.rank],j.credit,j.merit||0);
  j.registry={since:S.m,pay:S.m,bonds:[0,0,0],visits:[],exams:[]};
}
function hallRegister(i){
  const j=skyJ();
  if(!inHall()||j.registry||j.card||j.exploring||!validSchool(i)||$('jxSky').dataset.page!=='records')return;
  hallInit(j,i);skyDone('在'+schoolName()+'補錄弟子令，舊日行程與委託照舊。','宗務堂')
}
const hallRoutes=[
 ['巡查藥圃','潮水漫過藥圃，漪娘要用一株還帶根的潮生草驗鹽。','採集一趟，記下藥性','漪娘照著葉緣的鹽斑，在低處挖出一條退水溝。'],
 ['探訪遺府','石靈在機房聽見陌生人聲。宗門請你帶回見聞，查清府內近況。','走訪一次，帶回見聞','阿拙把你的見聞刻在門楣，給後來尋訪的人留了路標。'],
 ['前哨巡防','軍醫晏直要把傷兵送出戰場，獸群卻堵住了唯一的路。','戰勝妖獸或用符驅散','最後一輛傷兵車離開了沙壘。'],
 ['丈量裂隙','兩岸的索樁每天靠近一寸。烏衡把測距線繫在你的腕上。','採樣校準索樁，煉虛可悟折空','你按兩岸的礦砂流向調整索樁，縫隙不再擴大。'],
 ['護送藥商','葉葵查出有人假冒藥行領貨。護送商隊入市後，替她走訪市民。','走訪一次，核對市情','葉葵對過商隊和街坊的口供，親自把貨交到藥行。'],
 ['天舟護航','杜汀要運一艙陣材。飛魚會逐光撞船，請你守住尾艙。','降妖或耗符清路','貨艙沒有再進水。杜汀把有船印的回條交給了你。'],
 ['古鎮冬防','賀春擔心寒潮凍裂北堤，請你找些耐寒的藤根試編護堤網。','出鎮採集一次','賀春把藤繩織進堤網，冰塊被擋在渡口外。']
];
const hallTests=[
 ['入門試問','師兄把最後一盞避風燈交給你。山道上有兩隊人都想趕夜路。','護送傷者，請商隊等天明','搭棚收留兩隊，自己守夜'],
 ['授業試煉','一卷殘經只剩最後一頁。師尊讓你定下傳法的規矩。','拓下殘頁，與師弟一起校驗','先閉關試行一周天，再作註解'],
 ['執事試令','外派弟子遲了三日。宗門催你結案，同行的腳夫卻說有人被困。','召回原隊逐一問明路線','親自走一趟山口，查找足跡'],
 ['長老議席','兩個山村都想要宗門駐守，但可用的弟子只夠守一處。','召兩村來議，合建巡哨','自己駐守一村，把弟子留給另一村']
];
function hallEarn(n){const j=skyJ();j.merit+=n;j.credit+=n;return '功績、貢獻各 +'+n+'。'}
function hallJobTitle(x){return x.title||(validSchool(skyJ().school)?'舊令 · '+schoolName()+'差事':'舊令 · 護送商隊')}
function hallActive(p){
  const x=skyJ().job;
  return !!x&&x.place===p&&S.m<=x.end&&skyOpenAt[p]<=skyPace()
}
function hallBrief(){
  const j=skyJ(),x=j.job,c=x||j.notice;
  return `<p class="schoolMark">${schoolName()}　${hallRanks[j.rank]}弟子令 · 功績 ${j.merit} · 貢獻 ${j.credit}</p>`+
    (c?'<p>'+(x?hallJobTitle(x)+' · '+skyBook().lands[x.place]:'外派 · '+skyNotices[0][c.i][0])+'　'+(S.m>c.end?'已逾期':(x?.done?'可交差 · ':'')+date(c.end)+'止')+'</p>':'')
}
// A warning lives only on this page. Each response goes through slotRun and
// slotFresh again. Never persist consent or replay it on a different order.
let hallCheckTime=null;
function hallExecute(k,a){
  if(k!=='recovery')return skyPlay(k,a);
  // A numeric choice is a healing duration. healGo caps it before checking.
  if(a!=='wander')return healGo(a);
  if(hallCheckTime)hallCheckTime(6);
  wander();
  if(!S.dead){save();render()}
}
function hallAction(button,k,a){
  const job=skyJ().job,root=$('jxSky');
  if(k==='deadline'){
    const view=root.querySelector('main'),p=view?.pendingOrder;
    if(!p||p.job!==job||p.month!==S.m||p.end!==job.end||!job.done)return skyHome();
    delete view.pendingOrder;
    if(a==='pay')return hallDesk('pay');
    root.dataset.page=p.page;
    root.replaceChildren(p.frame);
    root.scrollTop=p.scroll;
    if(a==='continue')return hallExecute(p.k,p.a);
    if(p.k==='recovery')setDialogOpen('modal',true);
    return
  }
  if(!job?.done||S.m>job.end)return hallExecute(k,a);
  // A synchronous stop before the first cost also prevents fall-through
  // (e.g. breakthrough normally saves and renders after skyTime).
  const stop={};
  hallCheckTime=months=>{if(S.m+months>job.end){stop.months=months;throw stop}};
  try{return hallExecute(k,a)}
  catch(e){if(e!==stop)throw e}
  finally{hallCheckTime=null}
  if(k==='recovery')setDialogOpen('modal',false);
  const pending={job,month:S.m,end:job.end,k,a,page:root.dataset.page,frame:root.firstElementChild,scroll:root.scrollTop};
  const extra=[skyStuff()[1]+' ×1',S.inj?'傷勢減輕一月':'','',skyStuff()[3]+' ×1','因果 +1','丹道熟練 +2','陣道熟練 +2','器道熟練 +2'][skyDuty()];
  skyPage('deadline','<h2>派令已達標，尚未交差</h2><p>'+esc(hallJobTitle(job))+' · '+date(job.end)+'截止。</p>'+
    '<p>「'+esc((button.querySelector('b')||button).textContent.trim())+'」需 '+stop.months+' 月，預計到 '+date(S.m+stop.months)+'，將超過期限。</p>'+
    '<p>繼續將失去'+hallPayText(job.points||10)+(extra?'另失去'+esc(extra)+'。':'')+'已入袋的材料會保留。</p>'+
    skyBtn('deadline:pay','先交差 · 暫不執行原行動')+skyBtn('deadline:cancel','取消 · 返回原頁')+
    skyBtn('deadline:continue','放棄這筆報酬，仍要繼續'));
  root.querySelector('main').pendingOrder=pending
}
function hallDeskLabel(){
  const x=skyJ().job;
  return x&&S.m>x.end?'宗務堂 · 已逾期，返堂撤單':x?.done?'宗務堂 · 交差':'宗務堂 · 派遣'
}
function hallMenu(){
  const j=skyJ();
  return hallBrief()+`<div class="skyGrid">${[
    ['rest',S.inj?'調養 '+S.inj+' 月':S.xw>=need()?'突破 · '+rn():'洞府閉關'],
    ['sect',hallDeskLabel()],['plot','靈脈將竭 · '+j.arc.length+'/5'],
    ['road',j.job&&S.m<=j.job.end?'持令出行':'外派地圖'],['path','法則與折空'],['cave','藏經閣 · 法寶'],
    ['bag','行囊與百藝'],['shop','坊市'],['board','外派委託'],['journal','因果簿'],
    ['room','弟子洞府'],['wages','貢獻堂'],['friends','同門'],['history','宗門紀事']
  ].map(x=>skyBtn(...x)).join('')}${hallActive(0)?skyBtn('vault','潮下秘境'):''}</div><h3>百藝院</h3><div class="skyGrid">${hallArts.map((n,i)=>skyBtn('facility:'+i,n)).join('')}</div>`
}
function hallPass(i){
  const v=skyOpenAt[i];
  return skyPace()>=v?'':rn(4+Math.floor(v/4))+REALMS[4+Math.floor(v/4)].st[v%4]+'開放'
}
function hallMap(){
  const j=skyJ();
  skyPage('road','<h2>外派地圖</h2><p>持令方可出行。每趟一月，折空後三日。交差前可在當地續查，逾期不影響已取得的材料與舊線索。</p>'+
    skyBook().lands.map((n,i)=>{
      const suffix=j.tracks[i]?.open?' · 有續章':'';
      return hallActive(i)?skyBtn('place:'+i,n+' · 持令前往'+suffix):
        skyBtn('assign:'+i,n+' · '+(hallPass(i)||hallRoutes[i][0]+suffix+' · 查看派令'),!hallPass(i))
    }).join('')+skyBtn('sect','回宗務堂'))
}
function hallOffer(i){
  const j=skyJ(),name=skyBook().lands[i],row=hallRoutes[i];
  if(!name||hallPass(i))return hallMap();
  const list=[[i,row[0],row[1],row[2],12,10]];
  if(i===0&&(!j.vault||j.vault.length<3))list.push([7,'秘境勘查','海眼下的沉船裡藏著古水圖。把一段安全航路帶回宗門。','探明一處新區域',8,20]);
  if([0,2,5].includes(i))list.push([10+i,'急令 · 解圍','巡哨傳回求援煙信，獸群衝散了隊伍。','親自迎戰取勝或用符鎮獸',3,20]);
  skyPage('order','<h2>'+name+'</h2>'+hallBrief()+hallOrders(i)+list.map(([code,title,why,goal,months,pts])=>
    '<h3>'+title+'</h3><p>'+why+'</p><p>'+goal+'。'+months+' 月內交差。'+hallPayText(pts)+'</p>'+
    skyBtn('take:'+code,j.job||j.notice?'先結清在辦差事':'領令 · '+title,!j.job&&!j.notice)).join('')+skyBtn('sect','宗務堂'))
}
function hallPayText(p){return '功績、貢獻各 '+p+'，名聲 1，靈石 '+(p*8)+'，當階藥材一份。'}
function hallTake(i){
  const j=skyJ();
  if(j.job||j.notice||!Number.isInteger(i))return hallDesk();
  const v=i===7,t=i===8,u=[10,12,15].includes(i),p=v?0:t?(j.jobs||0)%7:u?i-10:i;
  if((!t&&(!hallRoutes[p]||hallPass(p)))||v&&j.vault?.length===3)return;
  const place=t&&hallPass(p)?0:p;
  j.job={place,kind:t?'master':v?'vault':u?'rescue':'site',title:t?skyBook().schools[j.school].split(' ')[2]:v?'秘境勘查':u?'急令 · 解圍':hallRoutes[place][0],points:v||u?20:10,end:S.m+(t?6:v?8:u?3:12)};
  skyNote('領取'+j.job.title+'，前往'+skyBook().lands[place]+'，'+date(j.job.end)+'前回報。','宗務堂');
  skyCommit();if(inHall()&&skyJ().registry)hallDesk()
}
function hallCheck(p,what){
  if(!inHall()||!hallActive(p))return;
  const x=skyJ().job;
  if(x.done||!x.kind||x.kind==='master')return;
  if((x.kind==='rescue'?'win':x.kind==='vault'?'vault':['gather','visit','win','gather','visit','win','gather'][p])!==what)return;
  x.done=true;
  skyNote((x.kind==='site'?hallRoutes[p][3]:x.kind==='vault'?'水路已標上圖紙。':'巡哨點齊隊友，交還了求援信。')+' 已可回宗交差。',skyBook().lands[p])
}
function hallDesk(k,i){
  const j=skyJ(),x=j.job,d=skyDuties[j.school],at=skyBook().lands;
  if(x&&S.m>x.end){delete j.job;return skyDone('派令已逾期，撤回派令。已得物資與未完的故事仍保留。','宗務堂')}
  if(j.notice&&S.m>j.notice.end)return skyBoard('board');
  if(k==='cancel'&&x){delete j.job;return skyDone('交還派令，未領報酬。','宗務堂')}
  if(k==='pay'&&x?.done){
    const pts=x.points||10,bonus=skyService();
    delete j.job;j.jobs=(j.jobs||0)+1;S.stones+=8*pts;S.fame++;
    return skyDone(hallJobTitle(x)+'交差。'+hallEarn(pts)+'名聲 +1，靈石 +'+8*pts+'。'+skyGive(0)+bonus+hallHandIn(x,true),'宗務堂')
  }
  let out='<h2>宗務堂</h2>'+hallBrief();
  const exam=skyBtn('exam',j.rank===4?'已任長老':'晉升'+hallRanks[j.rank+1]+' · 功績 '+hallGoals[j.rank+1],j.rank<4);
  if(!x)out+=j.notice?skyBtn('board','續辦外派委託'):skyBtn('road','地方派令 · 歷練、急令與秘境')+
    '<h3>師門差事</h3><p>'+skyBook().schools[j.school].split(' ')[2]+'。六月內交回。'+hallPayText(10)+d[4]+'。</p>'+skyBtn('work','領師門令')+skyBtn('board','外派委託');
  else {
    const t=!x.kind||x.kind==='master';
    out+='<p>'+(t?d[0]:x.kind==='site'?hallRoutes[x.place][2]:x.kind==='vault'?'探明一處新區域':'親自降妖或耗符鎮獸')+'。'+hallPayText(x.points||10)+'</p>';
    if(t&&!x.done)out+=skyBtn('errand',x.secure?'循獸徑 · 一月':'隨隊辦差 · 兩月',S.m+(x.secure?1:2)<=x.end)+skyBtn('urgent',d[1]+' · 一月'+(d[2]>=0?'、'+skyStuff()[d[2]]+' ×1':''),skyReady(d[2])&&S.m<x.end);
    out+=(x.done?skyBtn('pay','交差領取報酬'):'')+skyBtn('place:'+x.place,'持令前往'+at[x.place],hallActive(x.place))+hallHandIn(x)+skyBtn('cancel','交還派令 · 不領報酬')
  }
  skyPage('sect',out+'<h3>宗門事務</h3>'+exam+skyBtn('wages','貢獻堂 · 俸祿與換取')+skyBtn('plot','靈脈將竭 · '+j.arc.length+'/5'))
}
function hallExam(k,i){
  const j=skyJ(),r=j.rank,row=hallTests[r];if(!row)return hallDesk();
  const min=[4,4,5,6][r],ok=j.merit>=hallGoals[r+1]&&skyRank()>=min;
  if(k==='promote'&&ok&&[0,1].includes(i)&&$('jxSky').dataset.exam===String(r)){
    j.registry.exams[r]=i;j.rank++;
    if(i)S.xj=Math.min(100,S.xj+5);else S.fame+=2;
    const teacher=hallFolk[j.school][0][0];
    const vow=r===0?'你向'+teacher+'奉茶行拜師禮，正式列入門牆。':'';
    if(!r)j.registry.oath={teacher,m:S.m,choice:i};
    return skyDone(vow+row[i+2]+'。'+(i?'你向師門交回手記，心境漸定。':'眾人簽名作證，你的處置傳遍宗門。')+'晉升'+hallRanks[j.rank]+'。','宗務堂')
  }
  skyPage('exam','<h2>'+row[0]+'</h2><p>晉升'+hallRanks[r+1]+'需'+rn(min)+'，累積功績 '+hallGoals[r+1]+'。目前 '+j.merit+'。</p><p>'+row[1]+(r===0?'通過後向'+hallFolk[j.school][0][0]+'拜師。':'')+'</p>'+skyBtn('promote:0',row[2]+' · 名聲 +2',ok)+skyBtn('promote:1',row[3]+' · 心境 +5',ok));
  $('jxSky').dataset.exam=String(r)
}
function hallRoute(k,i){
  const j=skyJ();
  if(k==='survey'&&hallActive(i)&&[1,4].includes(i)&&j.job.kind==='site'&&!j.job.done&&S.m<j.job.end&&skyTime(1)){
    hallCheck(i,'visit');return skyDone(i===4?'核過入市的貨冊，藥行收到了原封的貨箱。':'巡遍機房，風聲來自連通下層的傳音筒。已把路線交給石靈。',skyBook().lands[i])
  }
  if(k==='assign')return hallOffer(i);
  if(k==='take'||k==='work')return hallTake(k==='work'?8:i);
  if(k==='exam'||k==='promote')return hallExam(k,i);
  if(['errand','urgent'].includes(k)&&j.job&&(!j.job.kind||j.job.kind==='master'))return skyRunDuty(k==='urgent');
  return hallDesk(k,i)
}

const hallArts=['煉丹房','符房','器房','陣房'];
const hallSecret=['焚影斬','抱月息','同心契','迴墨訣','歸魂引','文武火','兩儀扣','百鍊身'];
const hallEffect=['開戰時震懾敵人一回合','靜修每期再增 4% 修為','餵食時忠誠額外增加 5','製符時少用一份礦材','煉化妖丹時額外提升 3 點衝關加成，上限仍為 40','服用同階丹藥多得 6% 修為','布陣後每期再增 5% 修為','佩帶本階法寶時額外減傷 5%'];
function taught(n){return inHall()&&skyJ().school===n&&!!skyJ().registry?.art}
function hallWages(k,i){
  const j=skyJ(),h=j.registry,n=skyStuff(),costs=[3,4,12,10,0,20,0,18],period=Math.floor((S.m-h.pay)/12);
  const pay=[20,30,45,65,90][j.rank];
  if(k==='stipend'&&period>0){
    h.pay+=period*12;S.stones+=pay;
    return skyDone('領本期俸祿 '+pay+' 靈石，舊期不補領。','貢獻堂')
  }
  if(k==='barter'&&costs[i]&&j.credit>=costs[i]){
    j.credit-=costs[i];return skyDone('支出貢獻 '+costs[i]+'，換得'+skyGive(i)+'。','貢獻堂')
  }
  if(k==='supply'&&skyTime(1)){
    return skyDone('在後圃輪值一月，領取'+skyGive(0)+'、'+skyGive(1)+'。','貢獻堂')
  }
  skyPage('wages','<h2>貢獻堂</h2>'+hallBrief()+
    '<p>俸祿每十二月領一次，過期不累積。下一期 '+date(h.pay+(Math.max(0,period)+1)*12)+'。支出不扣功績。</p>'+
    skyBtn('stipend','領本期俸祿 · '+pay+' 靈石',period>0)+skyBtn('supply','照料後圃一月 · 領當階藥草、礦材各一')+
    '<h3>'+skyLabel(skyRank())+'庫藏</h3>'+[0,1,2,3,5,7].map(t=>skyBtn('barter:'+t,n[t]+' · 貢獻 '+costs[t],j.credit>=costs[t])).join(''))
}
function hallLibrary(k){
  const j=skyJ(),h=j.registry,i=j.school;
  if(k==='inheritance'&&!h.art&&j.rank>=2&&h.bonds[0]>=2&&skyTime(1)){
    h.art=1;return skyDone('師尊親授'+hallSecret[i]+'。'+hallEffect[i]+'。','藏經閣')
  }
  if(k==='lecture'&&j.rank&&j.lastLesson!==S.m){
    j.lastLesson=S.m;S.xj=Math.min(100,S.xj+5);return skyDone('聽完'+schoolName()+'早課，收下'+skyGive(i%2)+'。','藏經閣')
  }
  return '<h3>'+schoolName()+' · '+hallSecret[i]+'</h3><p>'+hallBoons[i]+'。傳承效果為'+hallEffect[i]+'。</p>'+
    skyBtn('inheritance',h.art?'已受傳承':'親傳弟子 · 師尊信任 2 後研修一月',!h.art&&j.rank>=2&&h.bonds[0]>=2)+
    skyBtn('lecture','內門起每月聽課一次 · 心境與材料',j.rank&&j.lastLesson!==S.m)
}
function hallRoom(){
  skyPage('room','<h2>'+schoolName()+' · 弟子洞府</h2><p>壽元餘 '+(life()*12-S.age)+' 月。'+(S.inj?'尚需調養 '+S.inj+' 月。':'身體安好。')+'</p>'+
  skyBtn('rest',S.inj?'安心養傷 · 無須貢獻':'閉關或突破')+skyBtn('people','道侶、靈寵與故人')+skyBtn('bag','整理行囊')+skyBtn('cave','研讀功法與重鑄'))
}

// Debut, an action, and a later consequence for each member of the player's own school.
const hallFolk=[
 [['湛燁','練武場上，師尊熄了你的劍火，指著火圈裡的巢。','先把幼鳥移到樹下','一對火燕年年來試劍臺築巢。你已能把劍光收在一枝之外。'],
  ['洛纓','她獨守烽臺三夜，佩刀燙得連鞘都熔了。','替她值最後一更','你送回的刀鞘還掛在她腰間。她說這回輪到她替你守夜。'],
  ['阮栗','他第一次領到獸牙，怕被笑話，不敢說是撿的。','陪他去庫房更正戰簿','阮栗帶新人出獵，回來時逐一報了每個人的功勞。']],
 [['澹臺素','師尊把脈後，讓你聽冰下緩慢的水聲。','循水脈調勻呼吸','河冰再結，你聽得出哪一處的水流受阻。她已備好鑿冰的鉤子。'],
  ['舒照','她巡夜回來總把藥湯倒進花盆，嫌服藥耽誤當值。','與她商定分班養傷','窗下的藥花開了，她如今每晚能睡足兩個時辰。'],
  ['莫白','他一入定便聽見溺水那夜的槳聲。','在岸邊陪他繫好船繩','他搖著那條小船來接你，手上已不再冒汗。']],
 [['陶野','師尊的老鷹不肯再戴眼罩，總往西山飛。','跟去找牠眷戀的舊巢','飛回來的是兩隻小鷹。老師替老鷹留下的木架，現在剛好夠站。'],
  ['孟離','獸欄的黑豹夜夜撞牆，她找不到傷口。','拆下牆外鳴響的風鈴','豹子又肯進食。她把那串風鈴掛去了無獸的小徑。'],
  ['魏梨','他偷偷餵迷路的小鹿，擔心放回山裡會挨餓。','陪他循蹄印找鹿群','鹿群經過山門時，一頭長角的鹿在魏梨身旁停了許久。']],
 [['晏平川','師尊割開一張保命符，露出夾在兩層紙間的舊墨。','追回同批受潮的符紙','門口多了試符臺。此後每批護身符都有人親手試過。'],
  ['呂青','城東兩家共用門牌，避火符總護錯灶房。','陪她挨家重摹門楣','油坊失火那夜，兩戶人家的符光同時亮起。'],
  ['古桐','他手傷未癒，畫到最後一筆總會打顫。','替他做一副托腕','他用左手寫來一張平安符，背面畫著你做的托腕。']],
 [['祁朔','師尊在魂燈旁守著一本無名冊，說第一頁是他的兄長。','聽他念完失散者的故鄉','第一頁終於有了筆跡。原來師尊也有不敢叫出口的小名。'],
  ['燕歸','她要收起空了的燈，燈裡卻一直哼著童謠。','順著歌聲找來唱歌的人','賣糖的老婦每年來換一次燈芯。燕歸也學會了那支歌。'],
  ['謝茫','他想借妖丹留住亡犬的氣息，卻怕拘住牠的魂。','和他把舊項圈埋在樹下','新來的小狗趴在樹蔭下。他說，牠有自己的名字。']],
 [['梅寄雪','師尊把一爐好丹分成小份，要送去給買不起整瓶的人。','試量半份丹藥的火候','診棚新貼了按人分量的藥單。師尊要你親手添上第一味藥。'],
  ['顧溪','她懷疑藥渣裡還有毒，船醫卻急著要用藥。','陪她另煎一鍋比對','船醫送來兩口新鍋，舊銅鍋底下果真滲了綠鏽。'],
  ['安棠','他把家鄉的野草分錯了類，連夜翻書尋根。','挖出整株讓他看根鬚','他寄來新編的藥圖，在葉子旁邊仔細畫了根。']],
 [['衡九','師尊指著潮陣的缺口，問你誰會從這裡出海。','為夜航的小船留出活門','歸來的漁船掛著一盞青燈，活門認燈亮起，潮水退開。'],
  ['容微','她發現山陣每到黃昏便偏移半尺。','陪她量影，標出真正的北方','她把舊陣樁做成日晷，站在山上也能辨準方向。'],
  ['岑響','他練習困陣時，把自己鎖在了石林裡。','隔石敲出出陣的步數','石林裡多了一條可循聲退出的小徑。這次是他領你出來。']],
 [['魯越','師尊收回一批輕劍，說鋒利有餘，護手卻太短。','逐把量取劍主的掌寬','工坊裡掛滿木製掌模，每把劍都能握穩了。'],
  ['秋梧','她把斷掉的橋軸扛進院子，問為何裂紋都在同一側。','跟她到橋下看車轍','兩條新車道分開了重車輕車，橋軸再沒偏磨。'],
  ['江硯','他的機關鳥只飛一次就摔碎了，紙條還在鳥腹裡。','一起把信送到山下','母親的回信綁在一隻木鳥腳上，這回牠穩穩落進他掌心。']]
];
function hallFriends(k,i){
  const j=skyJ(),h=j.registry,L=hallFolk[j.school];
  if(k==='history'){
    const rows=j.journal.filter(x=>['宗務堂','藏經閣','貢獻堂','同門',skyBook().arc,'江湖委託','任務堂'].includes(x[1]));
    return skyPage('history','<h2>'+schoolName()+'紀事</h2><p>'+date(h.since)+' · 登記弟子令</p>'+(h.oath?'<p>'+date(h.oath.m)+' · 拜入'+esc(h.oath.teacher)+'門下</p>':'')+skyBtn('dockets:0','外派案卷與地方回信')+rows.slice(0,40).map(([m,w,t])=>'<p>'+date(m)+' · '+w+'<br>'+esc(t)+'</p>').join('')+(rows.length>40?skyBtn('journal','較早紀錄見因果簿'):''))
  }
  if(!L[i])return skyPage('friends','<h2>'+schoolName()+' · 同門</h2>'+L.map(([name],p)=>skyBtn('meet:'+p,['師尊','師門前輩','同期弟子'][p]+' · '+name+'　信任 '+h.bonds[p])).join('')+skyBtn('history','宗門紀事'));
  const [name,scene,act,later]=L[i],last=h.visits[i],age=last==null?0:S.m-last;
  if(k==='talk'&&last==null&&skyTime(1)){
    h.visits[i]=S.m;h.bonds[i]+=2;
    return skyDone(name+' · '+act+'。你們約好一年後再見。信任 +2。','同門')
  }
  if(k==='reunion'&&age>=12&&!h.again?.[i]){
    (h.again??={})[i]=S.m;h.bonds[i]+=2;
    S.xj=Math.min(100,S.xj+3);
    return skyDone(name+' · '+later+' 信任 +2，心境安定。','同門')
  }
  skyPage('meet','<h2>'+name+' · 信任 '+h.bonds[i]+'</h2>'+
    hallNext(i)+(last==null?'<p>'+scene+'</p>'+skyBtn('talk:'+i,act+' · 一月'):
    '<p>'+date(last)+' · '+act+'。</p>'+(h.again?.[i]?'<p>'+later+'</p>':skyBtn('reunion:'+i,age<12?date(last+12)+'再會':'重逢 · 詢問近況',age>=12)))+skyBtn('friends','返回同門'))
}
// The crisis is a separate writ, issued only for its own scene, never a free travel pass.
function hallPlot(k,i,n,gate,p){
  const j=skyJ(),h=j.registry,L=hallFolk[j.school],x=j.job;
  const briefs=[
    L[0][0]+'攤開靈海水圖。宗門的藥田先乾了，山下的病坊也斷了水。師尊派你和'+L[2][0]+'去井邊，查明潮水去了哪裡。',
    '帶回的鹽泥裡有遺府陣砂。'+L[1][0]+'認出那是引水印的填料，請你上浮橋追查刻印的人。',
    '從遺府帶回的水契印著舊軍號。師門派你向戰場的醫官借閱傷兵冊，查出水渠通往何處。',
    L[0][0]+'把帶隊令交給你。'+L[2][0]+'領人鋪繩，你帶著陣師下到裂口，須先以折空護住兩岸。',
    '仙城請八宗分水。'+L[1][0]+'為你帶來沿途的見證，師門將遵守你在議席上立下的水契。'
  ];
  if(j.rank<n){hallRankGate(n);return true}
  if(!gate)return false;
  if(k==='mandate'&&hallPass(p)===''&&h.writ!==n){h.writ=n;skyCommit();return skyMain('plot')}
  if(h.writ===n)return false;
  skyPage('plot','<h2>'+schoolName()+' · 靈脈將竭 '+(n+1)+'/5</h2><p>'+briefs[n]+'</p><p>專令只供本幕，耗時一月。'+(x||j.notice?'請留意另案期限。':'')+'結案功績與貢獻各 '+(20+n*5)+'。</p>'+skyBtn('mandate','領令前往'+skyBook().lands[p]));
  return true
}
function hallReport(n,i){
  const j=skyJ(),h=j.registry;
  delete h.writ;
  const ally=i===0?1:2;
  h.bonds[ally]++;
  return hallResolve(n,i)+'回報'+schoolName()+'，'+hallFolk[j.school][ally][0]+'信任 +1。'+hallEarn(20+n*5)
}
// Ordinary disciples earn authority by passing each examination. Prior decisions stay settled.
const hallPlans=[
 ['隔火尋泉','沿井壁點細火找暗流','劍光沿樑排查引印','護送避難者穿越獸道','在湧浪前燒出警戒線','立烽臺通報放水時辰','巡哨弟子守住山路',2,3],
 ['聽潮調息','辨井底兩股潮聲','按脈息找出浮橋異震','替傷兵調息辨水毒','領眾人踏著退潮換索','按夜潮排供水班次','值夜人可以輪班歇息',1,0],
 ['靈蹤引路','放水獺尋淡水窩','讓靈隼銜線繞過懸樑','憑馱獸氣味找遷移舊道','引飛獸牽繩渡裂口','為遷徙獸群劃飲水岸','獸欄收容了失群幼獸',2,0],
 ['水紋符','拓下井底鹽紋','用透紙符辨認逆印','逐頁顯出病冊水漬','給索隊分發傳音符','以雙聯契防冒領','兩岸都能驗明憑據',0,3],
 ['魂燈問渡','循溺者殘響探枯井','替困在石樑的亡魂引路','補齊陣亡者的村籍','將魂燈掛在濃霧兩端','替絕戶保留祭泉用水','守燈人領回失散的姓名牌',1,7],
 ['分爐驗水','煎井鹽驗病因','用藥液顯出刻痕新舊','分送解毒湯換取診簿','以丹霧標出滲水處','為病坊立潔水標準','病坊留下了驗水的方子',2,2],
 ['雙陣對勘','測出斷流前的水位','另設小陣托住浮橋','比對軍陣與暗渠方位','在索樁外加回流陣','刻下輪灌時辰盤','渠首多了一層防洪陣',0,1],
 ['機關分洪','沉下銅尺量井淤','查驗石樑的起吊孔','拆查軍用汲水輪','用絞盤穩住兩岸長索','設計可拆的分水閘','工坊留下一副可替換的閘軸',1,1]
];
const hallExtra=[10,15,30,45,0];
function hallPlan(n){
  const j=skyJ(),h=j.registry,d=hallPlans[j.school],active=h.aid===n;
  return '<h3>'+schoolName()+' · '+d[0]+'</h3><p>'+d[n+1]+'。由'+hallFolk[j.school][d[7]][0]+'協力。結案後對方信任 +1，領'+skyStuff()[d[8]]+'一份。'+
    (hallExtra[n]?'另記功績 '+hallExtra[n]+'，不增加貢獻。':'')+'</p>'+
    (h.visits[0]==null?'<p>先與師尊相識即可採用。也可直接依下方選項行事。</p>'+skyBtn('meet:0','拜訪師尊'):
    skyBtn('aid:'+n,active?'已採用 · 改回常規處理':'加用此法，再選下方處置'))
}
function hallAid(n){
  const j=skyJ(),h=j.registry;
  if(h.writ!==n||j.arc.length!==n||h.visits[0]==null||j.rank<n||j.outcome)return;
  if(h.aid===n)delete h.aid;else h.aid=n;
  skyCommit();skyMain('plot')
}
function hallRankGate(n){
  const j=skyJ(),r=j.rank,left=Math.max(0,hallGoals[r+1]-j.merit);
  skyPage('plot','<h2>靈脈將竭 · '+skyBook().plot[n][0]+'</h2><p>本幕由'+hallRanks[n]+'及以上主責。你現在是'+hallRanks[r]+'，已辦的專令與舊案進度都會保留。</p>'+
    '<p>下一步升'+hallRanks[r+1]+'，須達'+rn([4,4,5,6][r])+'，功績 '+j.merit+' / '+hallGoals[r+1]+'。'+
    (left?'還差 '+left+'。巡查或師門差事各記 10，秘境新路或解圍急令各記 20。拜訪同門也有機會合辦差事。':'功績已足，請到宗務堂應試。')+'</p>'+
    skyBtn('exam','查看晉升考核')+skyBtn('sect','前往宗務堂')+skyBtn('friends','拜訪同門'))
}
function hallResolve(n,i){
  const j=skyJ(),h=j.registry,d=hallPlans[j.school];
  if(h.aid!==n)return '';
  delete h.aid;
  const [who,item]=d.slice(7);
  h.bonds[who]++;j.merit+=hallExtra[n];
  const record=d[n+1]+'。'+(n===4?d[6]+'。':'')+hallFolk[j.school][who][0]+'信任 +1，'+skyGive(item)+(hallExtra[n]?'，另記功績 '+hallExtra[n]:'')+'。';
  (h.methods??=[])[n]={m:S.m,i,record};
  return record
}

// One later commission per friend, after the anniversary and the relevant promotion.
const hallLater=[
 [['火燕回巢前，新弟子想砍去礙劍的枝條。','改練收劍，樹下仍有燕聲','另設劍臺，舊臺成了觀鳥亭'],
  ['洛纓請你決定最後一批烽火油的去向。','送往邊臺，替夜哨省下砍柴的力氣','教守衛用鏡光傳警，將油留給雪夜'],
  ['阮栗領回一群不敢申功的獵戶。','分列每戶獵獲，請庫房照實分糧','立互救榜，讓負傷者也領到藥錢']],
 [['化冰的鉤子傳到你手裡。河心與淺灘同時響起裂聲。','先疏河心，渡船得以回港','先護淺灘，採藥人踩著冰回了家'],
  ['連日雪封，舒照又接下兩人的哨。','調內院弟子換班，留她在暖房值守','將夜哨縮到半程，沿途增設火盆'],
  ['莫白想在舊渡口教孩子辨水。','借他小舟，孩子學會繫救生繩','陪他畫暗流圖，船工也來聽課']],
 [['西山的幼鷹被人繫上送信筒。','拆筒改走山驛，鷹群飛回峭壁','只留下願意歸巢的成鷹替村子送急信'],
  ['孟離想借黑豹追蹤失散獸群。','沿舊徑清走風鈴，黑豹找到幼崽','留豹看守獸欄，眾人循氣味布下引路食盆'],
  ['山民想把魏梨的鹿群圈在祭壇。','留下蹄印拓本代牠們受祭','重開林道讓鹿群自己走過山門']],
 [['試符臺連毀三張好符，晏平川請你查明誰來擔責。','拆開受潮的木臺，木匠重新封了漆','先停發符紙，讓學徒輪流覆驗'],
  ['呂青畫的門牌被洪水沖掉，兩家都要先補符。','先護共用的油倉，兩家合守一夜','分符貼在兩處灶口，約好明晨重畫'],
  ['古桐把托腕送給手不穩的孩子，想辦一間符塾。','改教左手運筆，孩子寫出第一張平安符','請木匠製小托架，符塾從此不挑慣用手']],
 [['無名冊快要封卷，祁朔擔心叫錯故人的小名。','請家人親念，將聲音收在燈中','留下空白頁，讓遲歸的親人自行續寫'],
  ['換燈芯的人不再來，燕歸手裡只剩最後一根舊芯。','送燈到糖坊，老婦在窗前聽完童謠','請孩子們接唱，巷口又有人等著點燈'],
  ['謝茫想替看守魂燈的老犬安排晚年。','交回項圈，讓牠在院裡曬太陽','請小犬接夜班，老犬仍能巡一圈熟路']],
 [['疫船靠岸，梅寄雪問如何分僅剩的十份藥。','按病勢分裝，守住五個危重病人','先調稀作防疫湯，再為病人開新爐'],
  ['顧溪指著藥房換下的銅鍋，要你決定是否留樣。','存一塊鏽片，供新醫辨毒','熔鍋鑄成警鐘，提醒值夜人試藥'],
  ['安棠的藥圖被藥商割去了根鬚一欄。','補刻新圖送往各村，採藥人認回真根','在山門種一排活樣，請人帶葉來比對']],
 [['漁燈顏色被大霧吞沒，活門收不到訊號。','加一道聽潮陣，漁船循浪入港','把引航燈移上礁頂，留出一條窄道'],
  ['容微測得山影向東偏移，舊日晷已不能報時。','改照北辰校樁，夜哨先用上新刻度','重測四季山影，田戶有了新節令表'],
  ['岑響帶的徒弟想把出陣小徑封死。','保留暗門，讓誤入者聽鐘出陣','另開試陣場，讓學徒先學救人']],
 [['一名失去手指的劍客來找魯越要回舊劍。','照殘掌另鑄握柄，劍客重新握劍','將護手改成繫帶，劍客能靠手腕運劍'],
  ['秋梧要替老橋安排一次封橋修理。','架臨時木橋，輕車還能過河','請船幫接貨，老橋一次換完兩軸'],
  ['江硯的木鳥帶來一沓無人領取的家書。','替木鳥加一枚回程印，寄件人收回舊信','設一間山下信房，歸鄉人可以自行認領']]
];
function hallNext(i){
  const j=skyJ(),h=j.registry,d=hallLater[j.school][i],prior=h.after?.[i],rank=i+2;
  if(prior)return '<p>'+date(prior.m)+' · '+d[prior.pick+1]+'。</p>';
  if(j.rank<rank||h.again?.[i]==null)return '<p>重逢並升至'+hallRanks[rank]+'後，可與對方共事。</p>';
  const years=Math.floor((S.m-h.visits[i])/12);
  return '<p>相識已過 '+years+' 年。'+d[0]+'</p><p>共事一月，記功績 '+(15+i*5)+'。第一項對方信任 +2，第二項信任 +1、名聲 +1。</p>'+
    skyBtn('chapter:'+2*i,d[1])+skyBtn('chapter:'+(2*i+1),d[2])
}
function hallChapter(code){
  const j=skyJ(),h=j.registry,i=Math.floor(code/2),pick=code%2;
  if(!Number.isInteger(code)||code<0||code>=6||h.after?.[i]||h.again?.[i]==null||j.rank<i+2||!skyTime(1))return;
  (h.after??=[])[i]={pick,m:S.m};h.bonds[i]+=2-pick;S.fame+=pick;
  const points=15+i*5;j.merit+=points;
  skyDone(hallFolk[j.school][i][0]+' · '+hallLater[j.school][i][pick+1]+'。功績 +'+points+'，信任 +'+(2-pick)+(pick?'，名聲 +1':'')+'。','同門')
}
