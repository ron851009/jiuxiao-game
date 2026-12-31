// World content is keyed by local tier, never the legacy colour index.
const skyAtlas={1:{
 lands:['沉星靈海','懸空遺府','太古戰場','裂界深淵','浮雲仙城','渡界天舟','寒川古鎮'],
 sites:['礁岸 潮井 海市 潛舟 塔港 珊瑚洞','浮橋 機房 風廊 藏庫 丹臺 玉階','沙壘 救護營 陣眼 軍庫 塚群 哨塔','裂谷 斷索 索營 井臺 黑泉 天井','西市 司簿房 雲渠 風亭 城關 茶樓','桅頂 尾艙 舷梯 帆樓 渡臺 貨棧','北堤 燈市 古祠 渡船 窯場 冰洞'],
 folk:['採珠女漪娘','守府石靈阿拙','退伍醫官晏直','探路人烏衡','城吏葉葵','掌舵人杜汀','燒窯人賀春'],
 beasts:['鯨','傀','狻猊','螭','隼','鯉','狼'],
 schools:['金烏殿 鍛體 把烈陽火種送到熄爐的村寨','寒月宮 調息 為冰河船工輪值守夜','御獸宗 馴獸 將誤入城內的幼獸引回山林','正一道宮 護道 拆除吸人元氣的邪符','噬魂教 奪魂 收束戰場遊魂供魔燈燃燒','太虛丹庭 丹道 替疫船配製解毒散','星衡陣院 陣道 校準海市防潮陣','天工神府 器道 為浮橋換上新機括'],
 tiers:[
  '潮生草 沉輝石 澄潮丹 霽海符 潮音鏡 回瀾陣 觀瀾訣 碧鱗',
  '月燈蕊 浮金 返照丹 定星符 綴雲劍 明鏡陣 存神錄 銀鬃',
  '絮空藤 界隙砂 合虛丹 鎖空符 九曲梭 折光陣 渡虛篇 裂光'],
 arc:'靈脈將竭',
 plot:[
 ['停流的泉','守泉人把井繩遞給你。明明是漲潮時分，桶底卻只有鹹泥。城裡還有三日存水。','先分水給病坊','循井壁查水痕'],
 ['空了的渠','你沿乾渠走到遺府，發現有人把引水印倒刻在石梁上。拆印會令空中樓閣失去浮力。','疏散住戶再拆印','留下印記追查施術者'],
 ['斷流的代價','一名陣師認下逆刻的罪。他以靈脈供養一座避難洞天，裡面還住著當年戰場的遺民。','公開名冊請各城接收','替遺民尋一處新泉'],
 ['裂口','煉虛後，你終於能撐開裂隙。水從縫中湧出，沿著三條不同的河床奔流。你只能穩住其中一條。','打通舊河道','把水送回洞天'],
 ['分水議','海口的漁人與洞天遺民都帶來了水契。你有最後一次調動河床的機會。','修復靈脈，採集增產','另闢洞天，開放雙地採集','獨攬泉眼，奪得靈石但市價上漲']]
}};
const skyOpenAt=[0,3,6,9,0,5,8];
const skyPace=()=>Math.min(11,(S.realm-1-3*S.sky.at)*4+S.stage);
const skyRank=()=>Math.min(S.realm,S.sky.at*3+3);
const skyBook=()=>skyAtlas[S.sky.at], skyJ=()=>S.journey;
const skyLabel=r=>'一二三四五六七八九'[r-1]+'階';
function skyStuff(r=skyRank(),w=S.sky.at){
  const names=skyAtlas[w].tiers[r-3*w-1].split(' ');
  names[7]=skyLabel(r)+'妖丹';return names
}
function skySetup(d,w){
  let j=d.journey;if(j.stock)return;
  const r=3*w+1;
  Object.assign(j,{stock:{},gear:r,manual:r,tracks:{},journal:[],trust:{},craft:{},known:{[r]:1},arms:{[r]:1},arc:[],rank:0});
  j.stock[r+'.0']=4;j.stock[r+'.1']=4;j.stock[r+'.2']=1;j.stock[r+'.3']=2;

}
function skyCount(t,r=skyRank()){return skyJ().stock[r+'.'+t]||0}
function skyTake(t,n=1,r=skyRank()){
  if(skyCount(t,r)<n)return false;
  skyJ().stock[r+'.'+t]-=n;return true
}
function skyGive(t,n=1,r=skyRank()){
  skyJ().stock[r+'.'+t]=skyCount(t,r)+n;
  return skyStuff(r)[t]+' ×'+n
}
function skyNote(t,where='洞府'){
  const j=skyJ();j.notes.unshift(t);j.notes.length=Math.min(j.notes.length,8);
  j.journal.unshift([S.m,where,t]);log(t,'gold')
}
function skyDone(t,where){
  skyNote(t,where);skyCommit();skyHome();
  const note=$('jxSky')?.querySelector('.realmNote');
  if(note&&skyJ()?.notes[0]===t){
    note.classList.add('fresh');note.textContent=t+' ›'
  }
}
function skyTime(months){
  if(hallCheckTime)hallCheckTime(months);
  const j=skyJ();
  if(S.age+months>=life()*12){S.m+=life()*12-S.age;S.age=life()*12;die('壽元耗盡');return false}
  S.age+=months;S.m+=months;S.inj=Math.max(0,(S.inj||0)-months);
  skyPartner(S,months);
  S.pets=(S.pets||[]).filter(p=>{
    p.age+=months;p.fed=S.m;
    if(p.age<PLIFE[p.st]*12)return true;
    skyNote(petN(p)+'壽盡，在洞府長眠。');return false
  });
  return true
}
function skyXP(pct){
  if(S.sky.top!==S.sky.at||S.realm>skyRank())return 0;
  const n=Math.max(0,Math.min(need()-S.xw,Math.floor(need()*pct/100)));S.xw+=n;return n
}
function skyMenu(){
  const j=skyJ(),a=skyBook();
  if(j.card)return skyEncounter();
  if(j.exploring)return skyBtn('vault','繼續秘境或撤退');
  if(S.realm>skyRank())return (inHall()&&j.job?hallBrief()+skyBtn('sect',hallDeskLabel()):'')+skyBtn('gate','已成合體 · 選擇同行者前往九霄界');
  if(inHall())return hallMenu();
  return `<div class="skyGrid">${[
    ['rest',S.inj?'調養 '+S.inj+' 月':S.xw>=need()?'突破 · '+rn():'閉關修煉'],
    ['plot',a.arc],['road','歷練與遊歷'],['vault',S.sky.at===1?'潮下秘境':'星海試煉'],
    ['path',S.sky.at===1?'法則與空間':'合道與道域'],['sect','宗門與散修'],
    ['board','江湖委託'],['bag','行囊與百藝'],['shop','坊市'],['journal','因果簿'],['cave','功法與法寶']
  ].map(x=>skyBtn(...x)).join('')}</div>${skyCrownMenu()}`
}
function skyRead(offset){
  const entries=skyJ().journal;
  skyPage('journal','<h2>因果簿 · '+skyNames[S.sky.at]+'</h2>'+
    (entries.slice(offset,offset+15).map(([m,w,t])=>`<p><b>${date(m)}　${esc(w)}</b><br>${esc(t)}</p>`).join('')||'此界尚無足跡。')+
    (offset?skyBtn('journal:'+(offset-15),'較近的經歷'):'')+(offset+15<entries.length?skyBtn('journal:'+(offset+15),'更早的經歷'):''))
}
function skyTrainingStep(){
  if(S.inj>0)return 'heal';
  if(S.sky.at<S.sky.top)return 'visit';
  if(S.xw<need())return 'train';
  if(!lastStage())return 'stage';
  const r=skyRank(),j=skyJ();
  if(r>=7)return S.realm===9?'end':skyDaoLocked()?'path':'ascend';
  if(r===5&&!lawAny())return 'law';
  if(r===6)return !j.outcome||!j.fold?'fold':'ascend';
  return 'trial'
}
function skyTraining(k){
  const j=skyJ(),r=skyRank(),step=skyTrainingStep();
  if(step==='heal'){const n=S.inj;if(skyTime(n))skyDone('調養 '+n+' 月，傷勢已癒。');return}
  if(step==='visit')return skyPage('rest','<p>壓境期間不能突破。請返回真身所在界域。</p>'+skyBtn('gate','界門'));
  if(step==='train'){
    const gain=16+Math.floor(S.wx/2)+j.manual+(S.dao?3:0)+(j.school===1?5:0)+(taught(1)?4:0)+(j.array?(taught(6)?13:8):0)+(j.domain===1?6:0);
    const n=Math.ceil(need()/R().g/480);
    const total=n*Math.ceil(100*(need()-S.xw)/need()/gain),left=life()*12-S.age;
    const advice='修至圓滿需 '+total+' 月，餘壽 '+left+' 月。'+(total>=left?'期間將耗盡壽元。':left-total<3*n?'請預留渡劫與療傷時間。':'')+'長期閉關會消耗壽元，低悟性可先布陣、改修本階功法，或服丹縮短修行。';
    if(k==='rest')return skyPage('rest',`<h2>洞府靜修</h2><p>每期 ${n} 月，修為 +${gain}%，心境 +5。${j.array?'陣盤已啟。':''}</p><p>${advice}</p>`+skyBtn('meditate','修行一期')+skyBtn('full','修至本階圓滿'));
    const count=k==='full'?Math.ceil(100*(need()-S.xw)/need()/gain):1;
    if(!skyTime(n*count))return;
    S.xj=Math.min(100,S.xj+5*count);
    skyXP(count*gain);return skyDone('靜修 '+n*count+' 月，運轉'+skyStuff(j.manual)[6]+'。')
  }
  if(step==='stage'){
    S.stage++;S.xw=0;return skyDone('水到渠成，晉入'+rn()+R().st[S.stage]+'。')
  }
  if(r>=7)return skyFinalStep();
  if(step==='law')return skyPage('rest','<p>至少要有一道法則小成，才能渡煉虛天劫。</p>'+skyBtn('path','參悟法則'));
  if(r===6){
    if(step==='fold')return skyPage('rest','<p>請先在裂界深淵領會空間之力，並處理靈脈危機。</p>'+skyBtn('path','空間之力')+skyBtn('plot',skyBook().arc));
    S.realm=7;S.stage=0;S.xw=0;return skyDone('界隙合攏，肉身與元神合一。九霄界門已開。')
  }
  if(k!=='risk')return skyPage('rest',`<h2>${rn(r+1)}天劫</h2><p>${r===5?'先過心魔關，再承受五道天雷。':'須承受三道天雷。'}渡劫失敗有身死風險。法寶可護身，護身靈符可代受雷傷。現有護符 ${skyCount(3)} 張。</p>`+skyBtn('risk','確認衝關')+skyBtn('bag','備妥護符'));
  breakThrough();save();render()
}
function skyInsight(k,a){
  const j=skyJ();
  if(S.sky.at===2)return skyDao(k,a);
  if(S.realm<5)return skyPage('path','<h2>觀星臺</h2>元嬰尚無法承接法則。可先行探索潮下秘境、蒐集材料。');
  if(k==='learn'&&LAWK.includes(a)&&lawLv(a)<3&&!lawCapped(a)&&skyCount(1)>=2){
    if(!skyTime(12))return;
    skyTake(1,2);(S.law??={})[a]=lawLv(a)+1;return skyDone('觀想十二月，'+LAWN[a]+'修至第'+lawLv(a)+'重。')
  }
  if(k==='fold'&&S.realm===6&&j.tracks[3]&&!j.fold&&(!inHall()||hallActive(3))){j.fold=1;return skyDone('你在裂界深淵縫合兩端崖壁。開啟折空，行旅縮至三日。')}
  skyPage('path',(inHall()&&S.realm===6&&!j.fold&&!hallActive(3)?'<p>須先領裂界深淵派令。在該地歷練後，交差前回來領悟折空。</p>'+skyBtn('assign:3','查看深淵派令'):'')+'<h2>化神 · 參悟法則</h2><p>每重消耗兩份'+skyStuff()[1]+'與十二月。每道分小成、大成、圓滿三重。小成不限道數，每世最多兩道修至大成或圓滿。每重增加降妖把握，至少一道小成方能渡劫。</p>'+
   LAWK.map(x=>skyBtn('learn:'+x,LAWN[x]+' · '+lawLv(x)+'/3'+(lawCapped(x)?' · 已有兩道大成':''),skyCount(1)>=2&&lawLv(x)<3&&!lawCapped(x))).join('')+
   skyBtn('fold',j.fold?'已掌握折空':S.realm!==6?'煉虛起可領悟折空':inHall()&&!hallActive(3)?'折空 · 尚需有效的深淵派令':!j.tracks[3]?'折空 · 請先到裂界深淵採集或歷練一次':'領悟折空',!!(S.realm===6&&j.tracks[3]&&!j.fold&&(!inHall()||hallActive(3)))))
}
function skyMarket(k,a){
  const j=skyJ(),r=skyRank(),names=skyStuff(),price=S.sky.at===1&&j.outcome===3?2:1;
  const costs=[15,20,70,65,180,150,200,90].map(n=>price*n);
  if(k==='buy'&&S.stones>=costs[a]&&![4,6].includes(a)){
    S.stones-=costs[a];skyDone('支付 '+costs[a]+' 靈石，購得'+skyGive(a),'坊市');return
  }
  if(k==='sell'&&[0,1,7].includes(a)&&skyTake(a)){
    const paid=j.bonus?.[14]?20:10;if(j.bonus)delete j.bonus[14];S.stones+=paid;return skyDone('出售'+names[a]+'，得靈石 '+paid+'。','坊市')
  }
  skyPage('shop','<h2>坊市 · '+skyLabel(r)+'</h2><p>靈石 '+S.stones+'　按當前境界供貨。</p>'+[0,1,2,3,5,7].map(i=>skyBtn('buy:'+i,names[i]+' · '+costs[i]+' 靈石',S.stones>=costs[i])).join('')+
    '<h2>出售</h2>'+[0,1,7].map(i=>skyBtn('sell:'+i,names[i]+' · '+(j.bonus?.[14]?20:10)+' 靈石',skyCount(i)>0)).join(''))
}
const skyRecipe=[[2,0],[1,1],[0,3],[1,2]];
function skyWorkshop(k,a){
  const r=skyRank(),j=skyJ(),names=skyStuff(),w=S.sky.at;
  const recipes=skyRecipe.map((x,i)=>i===2&&j.school===7?[0,2]:x).map(([a,b],i)=>[a,i===2&&j.bonus?.[15]?b-1:b]);
  if(taught(3))recipes[1][1]=0;
  const can=i=>recipes[i].every((n,t)=>skyCount(t)>=n);
  if(k==='make'&&skyRecipe[a]&&can(a)){
    const prof=['alch','tal','qi','zhen'][a];
    if(!skyTime(1))return;
    recipes[a].forEach((n,t)=>skyTake(t,n));
    S[prof]??={xp:0,arr:{}};S[prof].xp+=5;
    let product=a===2?names[4]:skyGive(a+2,1+(j.school===[5,3,7,6][a]?1:0));
    if(a===2){j.arms[r]=1;j.gear=r;j.craft.qi=1;if(j.bonus)delete j.bonus[15]}
    return skyDone('耗時一月，製成'+product+'。熟練度 +5。','百藝坊')
  }
  if(k==='dose'&&S.sky.top===w&&S.xw<need()&&skyTake(2,1,a))return skyDone('服下'+skyStuff(a)[2]+'，修為 +'+skyXP(a===r?(taught(5)?34:28):8)+'。');
  if(k==='circle'&&!j.array&&skyTake(5,1,a)){j.array=a;return skyDone('洞府布下'+skyStuff(a)[5]+'，閉關每期多得 '+(taught(6)?13:8)+'% 修為。')}
  if(k==='usecore'&&S.ins!==40&&skyTake(7,1,a)){S.ins=Math.min(40,(S.ins||0)+(taught(4)?8:5));return skyDone('煉化妖丹，衝關加成現為 '+S.ins+'%。')}
  if(k==='facility'){
    const [x,y]=recipes[a],prof=['alch','tal','qi','zhen'][a];
    const amount=a===2?'製成即裝備':j.school===[5,3,7,6][a]?'專長 · 一次兩件':'一次一件';
    return skyPage('facility','<h2>'+hallArts[a]+' · '+skyLabel(r)+'</h2><p>熟練度 '+(S[prof]?.xp||0)+'。耗時一月，熟練度 +5。'+amount+'。</p><p>'+names[0]+' '+skyCount(0)+' / '+x+'　'+names[1]+' '+skyCount(1)+' / '+y+'</p>'+skyBtn('make:'+a,'製作'+names[a+2],can(a))+skyBtn('wages','補充材料')+skyBtn('bag','查看行囊'))
  }
  let stock='';
  for(let g=3*w+1;g<=r;g++){
    const list=skyStuff(g);
    stock+='<h3>'+skyLabel(g)+'</h3>'+list.map((n,i)=>{
      const count=skyCount(i,g);if(!count)return '';
      return i===2?skyBtn('dose:'+g,n+' ×'+count+' · 服用',S.xw<need()&&S.sky.top===w):i===5?skyBtn('circle:'+g,n+' ×'+count+' · 布陣',!j.array):i===7?skyBtn('usecore:'+g,n+' ×'+count+' · 煉化',(S.ins||0)<40):'<p>'+n+' ×'+count+(i===3?' · 戰鬥護身':'')+'</p>'
    }).join('')
  }
  skyPage('bag','<h2>行囊</h2>'+stock+'<h2>百藝坊</h2><p>每次一月，成品為中品。法寶製成即裝備。</p>'+recipes.map(([x,y],i)=>skyBtn('make:'+i,names[i+2]+' · '+names[0]+'×'+x+'、'+names[1]+'×'+y,can(i))).join(''))
}
function skyCave(k,i){
  const j=skyJ(),r=skyRank(),n=skyStuff();
  if(k==='wear'&&j.arms[i]){j.gear=i;return skyDone('改佩'+skyStuff(j.gear)[4]+'。')}
  if(k==='readbook'&&j.known[i]){j.manual=i;return skyDone('改修'+skyStuff(j.manual)[6]+'。')}
  if(k==='study'&&!j.known[r]&&S.stones>=120){S.stones-=120;j.known[r]=1;j.manual=r;return skyDone('向藏書樓購習'+n[6]+'，已改修新法。')}
  if(k==='forge'&&j.seal&&!j.natal&&S.stones>=80&&skyCount(1)>=4){
    skyTake(1,4);S.stones-=80;j.natal={...j.seal,r};j.arms[r]=1;j.gear=r;return skyDone('舊銘重鑄於'+n[4]+'，本命護持重現。')
  }
  skyPage('cave',(inHall()?hallLibrary():'')+`<h2>洞府 · 藏器閣</h2><p>主修 ${skyStuff(j.manual)[6]} · ${skyLabel(j.manual)}中品</p><p>佩帶 ${skyStuff(j.gear)[4]} · ${skyLabel(j.gear)}中品。降妖時減傷，渡劫時護體。</p>`+
    Object.keys(j.known).map(t=>skyBtn('readbook:'+t,'改修'+skyStuff(+t)[6],j.manual!==+t)).join('')+
    Object.keys(j.arms).map(t=>skyBtn('wear:'+t,'佩帶'+skyStuff(+t)[4],j.gear!==+t)).join('')+
    skyBtn('study','購習'+n[6]+' · 120 靈石',!j.known[r]&&S.stones>=120)+skyBtn('bag','煉器與布陣')+
    (j.seal?`<p>本命源自${skyNames[j.seal.from]}「${esc(j.seal.n)}」${j.natal?'，已重鑄，降妖減傷額外 +6%。':''}</p>`+skyBtn('forge','重鑄 · 80 靈石與 '+n[1]+' ×4',!j.natal&&S.stones>=80&&skyCount(1)>=4):''))
}

function skySect(k,i){
  if(inHall())return hallRoute(k,i);
  if(skyJ().notice&&S.m>skyJ().notice.end)return skyBoard('board');
  const j=skyJ(),duty=skyDuties[skyDuty()],list=skyBook().schools.map(s=>s.split(' ')),joined=Number.isInteger(j.school);
  if(k==='join'&&!j.job&&!joined&&list[i]&&S.stones>=20){
    S.stones-=20;j.school=i;j.rank=0;j.credit=0;return skyDone('繳納二十靈石立籍'+list[i][0]+'，隨堂修習'+list[i][1]+'。')
  }
  if(k==='quit'&&joined){delete j.school;delete j.job;j.credit=0;j.rank=0;return skyDone('交還令牌，辭去宗務，未用貢獻一併結清。')}
  if(k==='work'&&!j.notice&&!j.job){j.job={end:S.m+6,place:(j.jobs||0)%7};if(skyOpenAt[j.job.place]>skyPace())j.job.place=0;skyCommit()}
  if(j.job&&S.m>j.job.end){delete j.job;return skyDone('任務逾期，已撤榜，沒有扣除原有報酬。')}
  if(k==='pay'&&j.job?.done){
    const extra=skyService();
    delete j.job;j.jobs=(j.jobs||0)+1;S.stones+=joined?80:120;
    if(joined){j.credit+=10;j.rank=Math.min(3,Math.floor(j.credit/20))}
    S.fame++;return skyDone('交還任務憑據，名聲 +1，'+(joined?'貢獻 +10，靈石 +80。':'靈石 +120。')+skyGive(0,1)+extra,'任務堂')
  }
  if(k==='lesson'&&joined&&j.rank&&j.lastLesson!==S.m){
    j.lastLesson=S.m;S.xj=Math.min(100,S.xj+5);return skyDone('聽完'+list[j.school][1]+'課，心境安定。'+skyGive(j.school%2),'講堂')
  }
  const boons=['降妖戰力提高','閉關每期 +5%','攜寵降妖威力提高','製符多一張','獵獸多一枚妖丹','煉丹加一枚','陣盤成雙','鍛器免一份礦石'];
  const title=joined?list[j.school][0]:'散修';
  skyPage('sect','<h2>'+title+' · 名聲 '+S.fame+'</h2>'+
    (joined?'<p>'+['門人','執事','客卿','長老'][j.rank]+' · 貢獻 '+j.credit+'，每二十晉一級。'+boons[j.school]+'。'+duty[4]+'。</p>'+skyBtn('lesson','講堂 · 執事起每月聽課一次',j.rank&&j.lastLesson!==S.m):'<p>散修可接護送委託。入門須繳二十靈石，同時只可在一處立籍。</p>')+
    (j.job?'<p>'+skyBook().lands[j.job.place]+' · '+(joined?list[j.school][2]:'護送商隊至下一處落腳點')+'。期限 '+date(j.job.end)+'。</p>'+'<p>'+duty[0]+'</p>'+skyBtn('errand',j.job.done?'差事已辦妥':j.job.secure?'沿清出的小徑 · 一月':'隨隊辦差 · 兩月內往返',!j.job.done&&S.m+(j.job.secure?1:2)<=j.job.end)+skyBtn('urgent',duty[1]+' · 一月'+(duty[2]>=0?'、'+skyStuff()[duty[2]]+' ×1':''),!j.job.done&&skyReady(duty[2])&&S.m<j.job.end)+skyBtn('pay','交差領取報酬',j.job.done):skyBtn('work',j.notice?'先結清江湖委託':joined?list[j.school][2]:'承接商隊護送',!j.notice))+
    (joined?skyBtn('quit','離開門派，放棄宗務與貢獻'):list.map(([n,skill],idx)=>skyBtn('join:'+idx,n+' · '+skill+' · '+boons[idx],!j.job&&S.stones>=20)).join('')))
}
function skyMain(k,i){
  const b=skyBook(),j=skyJ(),n=j.arc.length,step=b.plot[n];
  if(j.outcome)return skyPage('plot','<h2>'+b.arc+'</h2><p>'+esc(j.resolution)+'</p>'+(inHall()?(j.registry.methods||[]).map((x,t)=>x?'<p>'+b.plot[t][0]+' · '+esc(x.record)+'</p>':'').join(''):'')+skyBtn('journal','翻閱因果'));
  const req=[0,3,6,9,11][n],ready=skyPace()>=req,where=[0,1,2,3,4][n];
  const gate=ready&&(S.sky.at!==2||n!==4||j.whole)&&(n!==3||S.sky.at===2||j.fold);
  if(inHall()&&hallPlot(k,i,n,gate,where))return;
  if(k==='decide'&&gate&&Number.isInteger(i)&&i>=0&&step[i+2]){
    if(!skyTime(1))return;
    j.arc.push(i);
    if(i===0)S.fame+=2;else S.stones+=35;
    const summary=(inHall()?hallReport(n,i):'')+step[0]+' · '+step[i+2]+'。'+(i===0?'名聲 +2。':'靈石 +35。');
    if(n===4){
      j.outcome=i+1;
      j.resolution=skyEnding(i);
      return skyDone(summary+j.resolution,b.arc)
    }
    return skyDone(summary+skyGive(n%2,2),b.arc)
  }
  const min=1+3*S.sky.at+Math.floor(req/4);
  skyPage('plot','<h2>'+b.arc+' · '+(n+1)+'/5</h2>'+
    (n?'<p>上回你決定'+b.plot[n-1][j.arc[n-1]+2]+'。</p>':'')+
    (gate?'<h3>'+b.lands[where]+' · '+step[0]+'</h3><p>'+step[1]+'</p>'+(inHall()?hallPlan(n):'')+step.slice(2).map((v,h)=>skyBtn('decide:'+h,v)).join(''):'<p>待'+rn(min)+REALMS[min].st[req%4]+(ready?(S.sky.at===2?'，並在合道與道域圓道':'，並領會折空'):'')+'後，可前往'+b.lands[where]+'。</p>'))
}
function skyEnding(i){
  if(S.sky.at===2)return skyFinish(i);
  if(i===2){S.stones+=900;S.fame-=15}
  return ['舊泉重新流過村田。此界每趟採集多得一份原料。','洞天穩住了。每趟可同時採到兩種材料。','你從水契中抽走九百靈石，居民開始囤貨，坊市開價加倍，名聲 −15。'][i]
}
function skyVault(k,i){
  if(inHall()&&!skyJ().exploring&&!hallActive(0))return hallOffer(0);
  const j=skyJ(),b=skyBook(),path=j.vault||[],phase=path.length;
  const routes=S.sky.at===1?[
    ['沉船外的刻度','石板每隔一刻便露出一道紅線，退潮時只剩三道。','潛入船腹取水圖','爬上桅頂量潮'],
    ['回流的水','兩股暗流分別通往船庫與風井，石上留下三道爪印。','沿艙壁探船庫','借浮木過風井'],
    ['海眼','守潮獸纏著一隻銅箱，牠的尾巴被鎖在錨鏈裡。','剪斷錨鏈放生','引開守獸取箱']]:skyTrials();
  if(k==='retreat'&&j.exploring){j.exploring=false;return skyDone('記下原路退回。所得已收妥，下次從原處繼續。')}
  if(phase>=3)return skyPage('vault','<h2>已探遍三處</h2><p>寶匣已空，前次所得仍在行囊。</p>'+(j.exploring?skyBtn('retreat','撤退'):''));
  const row=routes[phase],risk=(phase+1)*10;
  // The expiry month itself is a valid reporting month. Never advance past it on a dive.
  const allowed=!inHall()||(hallActive(0)&&S.m+1<=j.job.end);
  const explain=!inHall()?'':allowed?'深入需一月，'+date(j.job.end)+'前可交差。':
    !hallActive(0)?'原派令已失效。可撤退保留所有所得，回宗再領令。':
    '已到交差月，再深入一月將逾期。'+(j.job.done?'已達標，請立即撤退，保留所得並回堂交差。':'請先回宗處理派令。');
  if(allowed&&k==='dive'&&(i===0||i===1)){
    if(!skyTime(1))return;
    const safe=j.chart||j.domain===2||j.union===1;
    if(i===1&&!safe&&Math.random()*100<risk){j.chart=1;S.inj=3;j.exploring=false;return skyDone('試探時受傷三月，已找到安全通道，下次可避險。','秘境')}
    j.exploring=phase<2;j.vault=path;path.push(i);hallCheck(0,'vault');j.chart=i===0?1:0;
    skyDone(row[2+i]+'，取得'+skyGive([0,1,7][phase],i?3:2)+(j.chart&&phase<2?'。已記下避險線索。':'。'),'秘境');return
  }
  skyPage('vault','<h2>'+row[0]+'</h2><p>'+row[1]+'</p><p>'+explain+'</p>'+skyBtn('dive:0',row[2]+' · 穩妥',allowed)+skyBtn('dive:1',row[3]+' · 受傷 '+(j.chart||j.domain===2||j.union===1?0:risk)+'%',allowed)+(j.exploring?skyBtn('retreat','撤退，保留所得及線索'):inHall()?skyBtn('sect','回宗務堂'):''))
}
function skyRoad(){
  if(inHall())return hallMap();
  const j=skyJ(),b=skyBook();
  skyPage('road','<h2>縱遊'+skyNames[S.sky.at]+'</h2><p>每趟一月，折空後三日。故事、日常採材與普通戰鬥各自獨立。</p>'+
    b.lands.map((n,i)=>{
      const gate=skyOpenAt[i],r=1+3*S.sky.at+Math.floor(gate/4);
      return skyBtn('place:'+i,(i<4?'歷練':'遊歷')+' · '+n+(skyPace()<gate?' · '+rn(r)+REALMS[r].st[gate%4]+'開放':j.tracks[i]?.open?' · 有續章':''),skyPace()>=gate)
    }).join(''))
}
function skyField(k,i){
  const j=skyJ(),b=skyBook(),name=b.lands[i],r=skyRank();
  if(!name||skyPace()<skyOpenAt[i])return;
  if(inHall()&&!hallActive(i))return hallOffer(i);
  const names=skyStuff(),beast=b.tiers[(r-1)%3].split(' ')[7]+b.beasts[i];
  const huntOdds=Math.min(98,55+S.gg+3*j.gear+2*LAWK.reduce((s,l)=>s+lawLv(l),0)+(j.school===0?10:0)+(S.pets?.length?(j.school===2?15:5):0)+(j.natal?8:0)+(j.union===2?10:0));
  if(k==='place')return skyPage('place','<h2>'+name+'</h2><p>'+b.folk[i]+' · 交情 '+(j.trust[i]||0)+'</p>'+
    (inHall()?'<p>'+hallJobTitle(j.job)+' · '+date(j.job.end)+'止</p>'+(i===0?skyBtn('vault','潮下秘境'):''):'')+
    (inHall()&&[1,4].includes(i)&&j.job.kind==='site'&&!j.job.done?skyBtn('survey:'+i,(i===1?'巡查機房':'核對貨冊')+' · 一月，不開新故事',S.m<j.job.end):'')+
    skyBtn('story:'+i,j.tracks[i]?.open?'循上回的線索探訪':'走訪當地')+
    skyBtn('gather:'+i,'採集'+names[i%2]+' · 得靈石 '+(j.tribute?36:24))+
    skyBtn('hunt:'+i,'對戰'+skyLabel(r)+beast+' · 逐回合交手')+
    skyBtn('ward:'+i,'耗一符鎮獸 · 免受傷',skyCount(3)>0)+skyBtn('road','其他去處'));
  if(k==='ward'&&!skyCount(3))return;
  if(inHall()&&S.m>=j.job.end&&(!j.fold||(S.day||0)+3>=30))return skyPage('place','<p>行程會超過交差期限。請回宗交件或交還派令。</p>'+skyBtn('sect','回宗務堂'));
  const days=(S.day||0)+3,free=j.bonus?.[9];
  const mo=free?0:j.fold?Math.floor(days/30):1;
  if(!skyTime(mo))return;
  if(j.fold)S.day=(days+(free?27:0))%30;
  if(free)delete j.bonus[9];
  j.tracks[i]??={turn:0};
  if(k==='story')return skyStart(i);
  if(k==='gather'){
    hallCheck(i,'gather');
    S.stones+=j.tribute?36:24;return skyDone('在'+b.sites[i].split(' ')[rnd(0,5)]+'採得'+skyGive(i%2,2+(j.heritage===1?1:0)+(S.sky.at===1&&j.outcome===1?1:0))+(S.sky.at===1&&j.outcome===2?'、'+skyGive(1-i%2):'')+(j.free?'、'+skyGive(7):'')+'。靈石 +'+(j.tribute?36:24)+'。',name)
  }
  if(k==='ward'&&!skyTake(3))return;
  if(k==='hunt')return skyDuel(i,beast,huntOdds);
  hallCheck(i,'win');S.stones+=40;return skyDone('擊退'+beast+'，得'+skyGive(7,j.school===4?2:1)+(j.union===2?'、'+skyGive(1):'')+'、靈石 40。',name)
}
function skyRoute(k,a){
  const i=Number(a),j=skyJ();
  if(j.duel)return;
  if(j.card)return k==='answer'?skyAnswer(i):skyHome();
  if(j.exploring)return ['vault','retreat','dive'].includes(k)?skyVault(k,i):skyHome();
  if(inHall()){
    if(!j.registry)return schoolIntro(true);
    if(['friends','meet','talk','reunion','history'].includes(k))return hallFriends(k,i);
    if(k==='mandate')return skyMain(k,i);
    if(k==='dockets')return hallDockets(i);
    if(k==='aid')return hallAid(i);
    if(k==='chapter')return hallChapter(i);
    if(k==='room')return hallRoom();
    if(['wages','barter','supply','stipend'].includes(k))return hallWages(k,i);
    if(k==='facility'&&hallArts[i])return skyWorkshop(k,i);
    if(k==='inheritance'||k==='lecture')return hallLibrary(k);
    if(['survey','assign','take','work','errand','urgent','sect','pay','join','quit','lesson','cancel','exam','promote'].includes(k))return hallRoute(k,i)
  }
  if(['lead','feed','sit','heritage'].includes(k))return skyBond(k,i);
  if(['board','accept','withdraw','deliver'].includes(k))return skyBoard(k,i);
  if(k==='journal')return skyRead(i||0);
  if(k==='road')return skyRoad();
  if(['place','story','hunt','ward','gather'].includes(k))return skyField(k,i);
  if(['shop','sell','buy'].includes(k))return skyMarket(k,i);
  if(['path','learn','fold'].includes(k))return skyInsight(k,a);
  if(['rest','risk','meditate','full'].includes(k))return skyTraining(k);
  if(['bag','make','dose','circle','usecore'].includes(k))return skyWorkshop(k,i);
  if(['study','cave','forge','wear','readbook'].includes(k))return skyCave(k,i);
  if(['plot','decide'].includes(k))return skyMain(k,i);
  if(['vault','retreat','dive'].includes(k))return skyVault(k,i);
  if(k==='errand'||k==='urgent')return skyRunDuty(k==='urgent');
  if(['join','quit','work','sect','pay','lesson','errand'].includes(k))return skySect(k,i);
  skyExtra(k,i)
}
// Explicit branch only for the standing lord who opted in at first ascent.
function skyCrownMenu(){
  const c=S.sky.crown;
  if(!c||c.end||!S.sky.hold[0]?.flags?.jyLord||c.step>=3&&S.sky.at!==2||c.step<3&&S.sky.at!==1)return '';
  return skyBtn('court','九幽行營 · '+['安置先遣隊','爭取盟友','靈脈之爭','界外遠征','天門和議','最後的詔令'][c.step])
}
function skyCourt(k){
  if(!skyCrownMenu())return;
  const c=S.sky.crown,j=skyJ(),i=c.step,b=skyBook(),r=skyRank();
  const [title,desc,act,result]=[
    ['霧中的營火','舊部帶著家小越界。海邊的漁人不肯讓出水井，士卒也無心作戰。','用靈藥交換井水','軍醫開了一間義診所。漁村同意讓眷屬暫住。'],
    ['一條窄路','商隊承諾帶路穿過懸空遺府。府中機關仍在運作，你得先護住嚮導。','攻下遺府前哨','你拿到航線，約束前哨不可攔截平民。'],
    ['無主的泉','靈脈的去處已定。舊臣請求吞噬一條支流，城使帶著互市的契約來了。','吞噬支流，收編水師','天舟水師併入行營。失水村落在城門外掛滿了白幡。'],
    ['沒有補給的艦隊','你重踏九霄。先遣隊的戰船卡在天門，得用本地礦髓重鑄龍骨。','修船並突破封鎖','新龍骨經得起星流沖刷，船隊在天門立下營地。'],
    ['人質的條件','九霄天城扣下了你的信使。他們願意用人質換取停戰，舊臣提議強攻。','奪回信使','信使捧著燒焦的和約回來。他問，下回還要他去送嗎？'],
    ['王座與天衡','天道已有歸宿。行營只剩最後一塊天衡碎片，吞下它能讓九幽自行維繫，代價是與天城決裂。','吞噬碎片，九幽自立','天城關閉了軍港。九幽迎來第一個不靠掠奪維持的冬天。你仍可獨自穿行三界。']
  ][i];
  const cost=[0,3,7,1,3,7][i],n=[2,1,3,4,2,3][i],price=30+20*(i%3);
  const attack=[1,3,4].includes(i),odds=Math.min(95,55+5*j.rank+3*j.gear+(j.natal?8:0));
  const tier=[4,5,6,7,8,9][i],ok=r>=tier&&(!(i===2||i===5)||j.outcome);
  const gate=ok&&skyCount(cost)>=n&&S.stones>=price&&!S.inj;
  const where='九幽行營';
  if(k==='peace'||k==='dismiss'){
    c.end=k;
    if(k==='peace')S.fame+=8;
    return skyDone(k==='peace'?'你命全軍撤回，雙方交換使節，名聲 +8。今後只以旅人身分往來。':'你解散遠征軍，將軍印封存。今後獨自行走三界。',where)
  }
  if(k==='advance'&&gate){
    if(!skyTime(2))return;
    skyTake(cost,n);S.stones-=price;
    if(attack&&Math.random()*100>=odds){S.inj=3;return skyDone('突圍失利，軍需用盡。負傷三月，調養後可重新備戰。',where)}
    c.step++;(c.record??=[]).push([S.m,title]);
    if(i===2||i===5){S.fame-=10;j.tribute=1}
    if(i===5)c.end='independent';
    return skyDone(result+(j.tribute&&[2,5].includes(i)?' 名聲 −10，此界採集另得 12 靈石。':''),where)
  }
  skyPage('court',`<h2>${title}</h2><p>${desc}</p><p>${rn(tier)}起 · ${b.arc}${i%3===2?'須結案':'可並行'}。此役耗時兩月，需 ${skyStuff()[cost]} ×${n}、靈石 ${price}。${attack?'勝算 '+odds+'%，戰敗損失軍需並負傷三月。':''}${S.inj?'先回洞府調養。':''}</p>`+
    skyBtn('advance',act,gate)+skyBtn('peace','議和，結束本世遠征')+skyBtn('dismiss','撤軍歸隱，結束本世遠征'))
}

function skyExtra(k,i){
  if(['court','advance','peace','dismiss'].includes(k))return skyCourt(k);
  if(S.sky.at!==2)return;
  if(['union','domain','cultivate','rescue','whole'].includes(k))return skyDao(k,i);
  skyAfter(k)
}
// Only the duration of one action borrows BT. The world record owns the
// encounter and is the sole input after a reload, including all spent charges.
function skyDuel(place,beast,p){
  const j=skyJ(),r=skyRank();
  const old=BT;
  try{
    BT=j.duel={sky:1,name:beast,place,kind:'b',stun:j.bonus?.[12]||taught(0)?1:0,p:Math.min(.89,p/100),hp:100,mp:j.heritage===2?100:70,mmp:100,
      ehp:110+place*5,turn:0,log:[],atk:.96*(1-Math.min(.4,j.gear*.025+(taught(7)&&j.gear===r ? .05 : 0)+(j.natal?.r===j.gear ? .06 : 0)))};
    if(j.bonus)delete j.bonus[12];nextIntent()
  }finally{BT=old}
  skyCommit();skyHome()
}
function skyArena(b){
  const j=skyJ(),pack=skyStuff(),ally=actPet();
  const intent=b.stun?'困陣中，不會出手':b.intent.k==='charge'?'蓄力 · 下回合才重擊':b.intent.k==='smash'?'重擊將至 · 建議防禦':b.intent.d;
  const fight=(id,text,yes)=>skyBtn('strike:'+id,text,yes);
  return '<h2>'+esc(b.name)+' · 第 '+(b.turn+1)+' 回</h2><p>敵方 '+Math.round(b.ehp)+'　'+esc(intent)+'</p>'+
   '<p>生命 '+Math.round(b.hp)+'　靈力 '+b.mp+'　法寶減傷 '+Math.round((1-b.atk/.96)*100)+'%</p>'+
   '<div class="skyGrid">'+fight('atk','攻擊')+fight('skill',skyStuff(j.manual)[6]+' · 30 靈力',b.mp>=30)+
   fight('def','防禦 · 回氣')+fight('bind',pack[3]+' ×'+skyCount(3)+' · 定身',skyCount(3)>0)+
   fight('heal',pack[2]+' ×'+skyCount(2)+' · 療傷',skyCount(2)>0&&b.hp<100)+
   fight('exit','撤離 · 無掉落')+(ally?fight('pet',petN(ally)+(b.petUsed?' · 已助戰':' · 出戰'),!b.petUsed):'')+'</div>'+
   '<p>'+b.log.slice(-3).map(esc).join('<br>')+'</p>'
}
function skyStrike(a){
  const b=skyJ().duel;
  if(!b||!['atk','skill','def','pet','bind','heal','exit'].includes(a))return;
  if(a==='exit')return skyFinishBattle(b,null);
  if(a==='bind'&&!skyTake(3)||a==='heal'&&(b.hp>=100||!skyTake(2)))return;
  if(a==='pet'&&(!actPet()||b.petUsed)||a==='skill'&&b.mp<30)return;
  const old=BT;
  try{BT=b;b.out=null;battleAct(a)}finally{BT=old}
  if(b.out!==null)return skyFinishBattle(b,b.out);
  b.log=b.log.slice(-8);skyCommit();skyHome()
}
function skyFinishBattle(b,win){
  const j=skyJ();if(j.duel!==b)return;
  delete j.duel;
  const where=skyBook().lands[b.place];
  if(win===null)return skyDone('收勢離開'+b.name+'的領地，沒有取得獸材。',where);
  if(!win){
    if(j.guard)return skyDone('天衡護持，落敗無傷。',where);
    S.inj=3;return skyDone('被'+b.name+'擊退，負傷三月。',where)
  }
  hallCheck(b.place,'win');
  if(j.job&&!j.job.done&&j.job.place===b.place)j.job.secure=true;
  S.stones+=40;
  skyDone('擊退'+b.name+'，得'+skyGive(7,j.school===4?2:1)+(j.union===2?'、'+skyGive(1):'')+'、靈石 40。',where)
}
// 長途路線不需材料。捷徑各自消耗當地資源，舊在辦單保留日期。
const skyDuties=[
 ['燃燈塔積雪封路。沿石窟遞火可保住火種。','以礦芯封存陽火',1,'每家灶上都重新燃起了火','引火燒礦，交差多一份礦材'],
 ['漏水的渡棚裡擠滿了傷者。等換班的船到也來得及。','用草藥煎驅寒湯',0,'船老大把最後一床被子讓給了小旅客','照料病患，交差療傷一月'],
 ['山口獸群聞見外人氣味，正往鬧市擠。可從上游慢慢驅趕。','借靈寵引獸歸巢',-1,'母獸循著足印找回幼崽','助戰靈寵能直接帶路'],
 ['祠門上七道符互相勾連。可等正午逐道揭除。','以符壓住邪氣',3,'廟祝清點香客，一個也沒落下','拆解邪符取回一張符'],
 ['無名的魂魄不肯入燈。可尋訪生前好友寫回本名。','以妖丹作引',7,'燈下顯出故人的輪廓，指向故鄉','超度遊魂，另得一點因果'],
 ['染病的人無法進城。隨船跟診可找出病源。','取丹試出毒性',2,'船井洗淨後再也沒人發病','辨藥增加丹道熟練'],
 ['潮聲掩住了報時鐘。可守到落潮觀察陣腳。','立陣測出水差',5,'提前一刻鳴鐘，市船全數入港','校時增加陣道熟練'],
 ['橋梁裂開，輕車還能慢過。可分批卸貨改道。','以礦釘固定橋軸',1,'最後一輛馬車安穩過橋','修橋增加器道熟練'],
 ['妖藤纏住門軸，劍氣會傷到守衛。可逐戶疏散。','用已鍛新劍截根',-2,'殘藤落地，天門重新啟閉','鍛造本階新法寶可快速解圍'],
 ['日晷與曆書差了一季。可逐日校準星軌。','佈陣重排星位',5,'農夫在第一場春雨前收到新曆','校曆後下一次出行免去路程'],
 ['天網越掙越緊。可從巢邊召來鳥群接應。','餵草藥安撫靈禽',0,'一隻隻靈禽從鬆開的網眼飛出','護生後靈寵增加忠誠'],
 ['颶風已捲走半村屋瓦。可就地用木板封窗。','畫符定住風口',3,'村塾第一個恢復授課','護村增加符道熟練'],
 ['魔影已喊出你的乳名。可請來照心師辨真偽。','以妖丹照破幻身',7,'魔影伏在地上，化回受驚的小獸','破幻後下一戰敵人首輪受制'],
 ['救濟所斷炊。可帶眾人慢慢找齊五穀。','分發辟穀丹',2,'饑民吃過東西，跟上了南下的隊伍','交差時可收穫額外藥材'],
 ['各港坐標不同，靠沿岸船隻接力也能送信。','合陣接通兩岸',5,'回港的船都帶回一封平安信','交差時下一次售貨得雙份靈石'],
 ['老爐裂了一道縫。可以守在爐前輪流添炭。','取礦鑄爐膽',1,'整條街的屋簷開始滴水','交差後下一爐煉器少用一礦'],
 ['商隊出城遇見阻路山石。可隨隊繞行小路。','用符移石',3,'貨箱全數交到了貨主手中','不必入宗']
];
function skyDuty(){
  const j=skyJ();return Number.isInteger(j.school)?j.school+(S.sky.at-1)*8:16
}
function skyReady(t){
  return t===-1?!!actPet():t===-2?!!skyJ().craft.qi&&skyJ().gear===skyRank():skyCount(t)>0
}
function skyRunDuty(fast){
  const j=skyJ(),job=j.job,index=skyDuty(),[,how,t,story]=skyDuties[index];
  const duration=fast?1:job?.secure?1:2;
  if(!job||job.done||S.m+duration>job.end||fast&&!skyReady(t)||!skyTime(duration))return;
  if(fast&&t>=0)skyTake(t);
  job.done=true;job.fast=fast;
  return skyDone('抵達'+skyBook().lands[job.place]+'，'+(fast?how:job.secure?'沿先前清出的獸徑趕路':'按原路線辦差')+'。'+story+'。請回任務堂交差。','任務堂')
}
function skyService(){
  const j=skyJ(),idx=skyDuty();
  if(idx===0||idx===3||idx===13)return '　另得'+skyGive(idx===0?1:idx===3?3:0);
  if(idx===1&&S.inj){S.inj--;return '　療傷一月'}
  if(idx===4){S.karma=(S.karma||0)+1;return '　因果 +1'}
  const skill={5:'alch',6:'zhen',7:'qi',11:'tal'}[idx];
  if(skill){S[skill]??={xp:0};S[skill].xp+=2;return '　熟練 +2'}
  if(idx===10)for(const p of S.pets||[])p.loy=Math.min(100,p.loy+5);
  if([9,12,14,15].includes(idx))(j.bonus??={})[idx]=1;
  return [9,10,12,14,15].includes(idx)?'　'+skyDuties[idx][4]:''
}
const skyNotices=[
 [['挖井的錢','漁村募足了鑿井的錢，卻請你查清水底敲擊聲。','帶水鏡下潛','原來是船匠困在倒扣的船裡。村民借錢救了人。','先向船廠尋人','失蹤者的姐姐帶來長索，找到了敲船求救的木匠。',0],
 ['渡頭的藥','來接藥的是兩位同名的婦人，各帶一張半濕的單子。','另配一份','一位是病人，一位是她的鄰居。多出的一份救了隔壁孩子。','請開方人核對','兩張單子合在一起才是一帖完整的藥。',2],
 ['夜學','半妖學徒想在城裡辦一間夜學，工坊卻在夜裡催工。','贈照夜符','趁著窯火冷卻，學徒們可以讀一頁書。','陪他去談工時','坊主答應放人，自己也來學字。',3],
 ['船腹下的秤','糧商稱貨時船底下有人偷偷拉繩。','投礦探深','水鬼鬆了手，多年短秤的祕密終於揭開。','請他上岸復秤','前後的差額足足養得活一船人。',1],
 ['北堤祭','古魔守堤人無法跨過驅魔陣，想送兄長最後一程。','開一座副陣','守堤人在香爐前放下了兄長的刀。','領人沿堤送行','長堤上多了一列無聲的燈。',5],
 ['還珠','一隻傷蚌要把珍珠還給曾救牠的人，卻不知那人姓名。','以丹引靈','蚌珠映出了船醫的臉。','登報找船醫','認出蚌殼的人送來了船醫的回信。',7]],
 [['殘關','天門外一戶人家守著空關，等一個遲到百年的調令。','送信符進城','值守的回函准了一家人回鄉。','親自翻舊檔','你找到了被錯投到另一座關的調令。',3],
 ['鳴玉之爭','兩個石匠都說自己聽出了玉裡的曲子。','贈原礦合試','兩塊玉同時敲響才是一首完整的曲子。','做一次盲聽','兩人都聽得出對方的手藝，願意交換磨法。',1],
 ['星港客棧','客棧想留一間房給迷航的船，可總有醉客闖進來。','立認船陣','房門只認迷航的舊船牌。','守一晚門','你帶醉客看了半夜漂回的船。此後他也來守門。',5],
 ['一碗冰水','天城急索治熱病的冰水，雪峰卻正在崩塌。','送去靈草降溫','病人退了熱，採冰人也平安下山。','從冷庫接水','商戶同意開放儲冰窖。',0],
 ['雨契','山民請你贖回賣給雲師的十年雨水。','以妖丹換雨','雲師取丹平息亂雲，山中落下頭一場雨。','代修引水道','山路旁的水車重新轉動。',7],
 ['燈塔輪值','守塔的老人不肯離開，怕徒弟接不住塔火。','用丹護住徒弟心脈','塔火越過兩人交握的手指。','在旁護持一夜','天亮時老人鬆手，火還在燃燒。',2]]
];
function skyBoard(k,i){
  if(!skyJ().notice&&skyJ().job&&S.m>skyJ().job.end)return skySect('sect');
  const j=skyJ(),L=skyNotices[S.sky.at-1],done=j.delivered||[];
  if(j.notice&&S.m>j.notice.end){delete j.notice;return skyDone('已超過約定交期，委託退還發榜人。','江湖委託')}
  const order=L.map((_,n)=>(n+S.m)%L.length).filter(n=>!done.includes(n)).slice(0,2);
  if(k==='accept'&&!j.job&&!j.notice&&order.includes(i)){
    j.notice={i,end:S.m+4,reward:90+5*skyRank()};skyCommit()
  }
  const c=j.notice;
  if(!c)return skyPage('board','<h2>'+(inHall()?'宗門外派委託':'江湖委託')+'</h2>'+(inHall()?'<p>由宗務堂核發專程通行令。交件另記功績及貢獻各 10。</p>':'')+'<p>每月換榜，四個月交件。與宗務合計限接一件。'+(j.job?'請先結清宗務。':'')+'</p>'+
    (order.length?order.map(n=>skyBtn('accept:'+n,L[n][0]+' · '+(90+skyRank()*5)+' 靈石',!j.job)).join(''):'本界委託均已完成。'));
  const [name,body,option,a,other,b,t]=L[c.i];
  if(k==='deliver'&&[0,1].includes(i)&&!done.includes(c.i)){
    const duration=i?3:1;
    if(S.m+duration>c.end||!i&&!skyCount(t)||!skyTime(duration))return;
    if(!i)skyTake(t);
    S.stones+=c.reward;S.fame++;(j.delivered??=[]).push(c.i);delete j.notice;
    return skyDone((inHall()?hallEarn(10):'')+name+' · '+(i?other:option)+'。'+(i?b:a)+' 名聲 +1、靈石 +'+c.reward+'、'+skyGive(1)+'。','江湖委託')
  }
  if(k==='withdraw'){delete j.notice;return skyDone('交還未辦委託，無報酬。','江湖委託')}
  skyPage('board','<h2>'+name+'</h2><p>'+body+'</p><p>'+date(c.end)+'前 · '+c.reward+' 靈石</p>'+
    skyBtn('deliver:0',option+' · 一月、'+skyStuff()[t]+' ×1',S.m<c.end&&skyCount(t)>0)+
    skyBtn('deliver:1',other+' · 三月',S.m+3<=c.end)+skyBtn('withdraw','交還委託'))
}
function skyCompany(section){
  const j=skyJ(),r=skyRank(),pet=S.pets||[];
  const kin=S.dao?.id;
  const companion=(kin?skyBtn('sit','與'+(NPC[kin]?.n||'道侶')+'同修一月 · 信任與心境',j.bondAt!==S.m):''),animals=pet.map((p,i)=>'<p>'+esc(petN(p))+' · 忠誠 '+p.loy+' · '+(p.lv||1)+' 級</p>'+
      skyBtn('lead:'+i,p.act?'留在洞府':'帶出助戰')+skyBtn('feed:'+i,'餵食'+skyStuff()[0]+' · 忠誠 +'+(taught(2)?10:5),skyCount(0)>0&&p.loy<100)).join('');
  if(section==='pets')return animals||'<p>本界尚無同行靈寵。</p>';
  if(section==='partner')return kin?'<p>'+esc(NPC[kin]?.n||kin)+' · 信任 '+(S.rom?.[kin]?.tr??50)+'</p>'+companion:'<p>本界尚無同行道侶。</p>';
  return '<h2>結伴修行</h2>'+companion+animals+(kin||pet.length?'':'<p>本界尚無同行者。</p>')+
    '<h2>異族傳承</h2><p>半妖巡守以血息追蹤靈獸，古魔醫者以魂火護體。每界只可向一方問道，花費兩月與一枚本階妖丹。保留原身分。</p>'+
    (j.heritage?'<p>已學 '+(j.heritage===1?'聽血 · 採集另得一份':'守魂 · 開戰額外三十靈力')+'</p>':
    skyBtn('heritage:1','半妖 · 聽血，採集多一份',skyCount(7)>0)+skyBtn('heritage:2','古魔 · 守魂，開戰靈力 +30',skyCount(7)>0))
}
function skyBond(k,i){
  const j=skyJ(),p=S.pets?.[i];
  if(k==='heritage'&&!j.heritage&&[1,2].includes(i)&&skyCount(7)>0&&skyTime(2)){
    skyTake(7);j.heritage=i;return skyDone(i===1?'半妖巡守牽著你辨認林間的血息，找到靈獸藏起的藥。':'古魔醫者教你把一線魂火留在掌心，交戰時可多用一招。','異族傳承')
  }
  if(k==='lead'&&p){
    if(!p.act)for(const q of S.pets)q.act=0;
    p.act=p.act?0:1;skyCommit();return skyPeople()
  }
  if(k==='feed'&&p&&p.loy<100&&skyTake(0)){
    p.loy=Math.min(100,p.loy+(taught(2)?10:5));p.fed=S.m;
    return skyDone(petN(p)+'吃完靈草，靠在你身旁。忠誠 '+p.loy+'。','同行')
  }
  if(k==='sit'&&S.dao&&j.bondAt!==S.m&&skyTime(1)){
    if(!S.dao)return skyDone('修行結束時，伴侶已在你身旁安然辭世。','同行');
    const d=((S.rom??={})[S.dao.id]??={stg:3,tr:50});
    j.bondAt=S.m;d.tr=Math.min(100,(d.tr??50)+2);S.xj=Math.min(100,S.xj+4);
    return skyDone('兩人循彼此吐納調息，信任 '+d.tr+'、心境 '+S.xj+'。隔月可再約。','同行')
  }
}
