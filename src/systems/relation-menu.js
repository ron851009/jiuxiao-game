function relModal(){
  const L=Object.entries(NPC).filter(([id,p])=>p.met());
  modal(`<h3>人際</h3>${visitInbox()}<p class="small">點人物查看詳情、喜好與攻略。好感範圍 −100 到 100：進度條以中線為 0，往右為好感（異性粉色、同性藍色），往左紅色是惡感。</p>${L.length?`<div class="pick">${L.map(([id,p])=>{const v=favGet(id);return `<button data-m="rd" data-id="${id}"><b>${p.n}${S.dao?.id===id||(p.romance()&&!p.dead()&&npcSex(id)&&!isSameSex(id))?' <span class="heart">♡</span>':''}${p.dead()?' <span class="small">（已故）</span>':''}</b><small>${p.role()}・好感 ${v}・${favTier(v)}</small>${favBar(v,0,id)}</button>`}).join('')}</div>`:'<p class="empty">還沒有結識任何人。歷練和遊歷中，會遇到許多人。</p>'}<div class="row"><button class="go" data-m="close">關閉</button></div>`);
}
function relDetail(id){
  const p=NPC[id];if(!p)return relModal();
  const v=favGet(id),g=GIFT[id],cd=(S.giftCD?.[id]??-99)+6-S.m;
  const owned=[...g.love,...g.like].filter(k=>has(k));
  modal(`<h3>${p.n}</h3><p class="small">${p.role()}・常見於：${p.where}</p>
  <h4>好感</h4><p><b class="gold">${v}・${favTier(v)}</b></p>${favBar(v,1,id)}
  <h4>喜好</h4><p>喜歡：${g.like.map(k=>ITEMS[k].n).join('、')}<br>最愛：${g.love.map(k=>ITEMS[k].n).join('、')}</p>
  ${p.dead()?'':`<h4>贈禮</h4>${cd>0?`<p class="small">剛送過禮，${cd}個月後才能再送。</p>`:owned.length?`<ul class="items">${owned.map(k=>`<li><div><b>${itCard(k,1)}</b><span class="sub">持有 ×${pqCount(k)}</span><small>${g.love.includes(k)?'最愛・好感+15':'喜歡・好感+8'}</small></div><button data-m="gift" data-id="${id}:${k}">贈送</button></li>`).join('')}</ul>`:'<p class="small">身上沒有對方喜歡的東西。</p>'}`}
  ${id==='lin'&&S.echoBook?.linLamp?'<button data-m="echo" data-id="linLamp">相關往事・林口的長明燈</button>':''}
  <h4>往事</h4>${p.log().length?`<ol class="steps">${p.log().map(x=>`<li>${x}</li>`).join('')}</ol>`:'<p class="small">—</p>'}
  ${p.romance()?`<h4>情緣攻略${S.dao?.id===id?' <span class="heart">♡</span>':''}</h4><p>目前：${p.dead()?'斯人已逝。':loveStage(v)}</p><p class="small">${p.tip}</p>`:''}
  <div class="row"><button data-m="rlist">返回人際</button><button class="go" data-m="close">關閉</button></div>`);
}
function giveGift(arg){
  const [id,k]=arg.split(':');const g=GIFT[id];if(!g||!has(k)||NPC[id].dead()||(S.giftCD?.[id]??-99)+6>S.m)return;
  take(k);const n=g.love.includes(k)?15:8;favAdd(id,n);S.giftCD??={};S.giftCD[id]=S.m;
  log(`托人將${ITEMS[k].n}送給${NPC[id].n}。好感+${n}。`,'dim');
}

// 每個角色與事件各存一筆。已送達的信件不再重判關係，也不重選來意。
const VISIT_DAYS=30,REVISIT_DAYS=90;
const visitKey=v=>v.id+':'+v.event;
function visitAgain(id,event,r){
  if(!(r?.stg>=3||S.dao?.id===id))return;
  const v=S.visits?.find(v=>v.id===id&&v.event===event&&v.state==='read');
  if(!v)return;
  const since=visitReadKnown(v)?v.readDay:v.confirmedDay;
  if(Number.isFinite(since)&&svClock()-since>=REVISIT_DAYS)return v;
}
const visitEvents=[
  {id:'huamian',event:'spring',reason:r=>r?.stg>=2?(r.f?.plantedSeeds?'sprout':r.f?.moonWatch?'moon':''):''},
  {id:'huamian',event:'herbs',reason:r=>{
    const first=visitAgain('huamian','spring',r);
    if(!first)return '';
    return visitReadKnown(first)&&first.readVia==='meet'&&first.reason==='sprout'?'bud':'season';
  }},
  {id:'mowen',event:'rain',reason:r=>r?.stg>=2&&r.f?.visitedGrave?'umbrella':''},
  {id:'mowen',event:'journey',reason:r=>visitAgain('mowen','rain',r)?'farewell':''},
  {id:'su',event:'tea',reason:r=>r?.stg>=2&&r.f?.healedCold?'warm':''},
  {id:'lin',event:'lamp',reason:r=>r?.stg>=2&&r.f?.tendedLamp?'dusk':''},
  {id:'su',event:'dayOff',reason:r=>visitAgain('su','tea',r)?'rest':''},
  {id:'lin',event:'homeward',reason:r=>visitAgain('lin','lamp',r)?'return':''},
  {id:'lian',event:'porridge',reason:r=>r?.stg>=2&&r.f?.drankNightTea?'breakfast':''},
  {id:'qin',event:'spar',reason:r=>r?.stg>=2&&r.f?.quietTea?'sword':''},
  {id:'lian',event:'solo',reason:r=>visitAgain('lian','porridge',r)?'herbsRoad':''},
  {id:'qin',event:'fear',reason:r=>visitAgain('qin','spar',r)?'confide':''},
  {id:'lu',event:'cloudSea',reason:r=>r?.stg>=2&&r.f?.askedSeaTrip?'sea':''},
  {id:'xu',event:'river',reason:r=>r?.stg>=2&&r.f?.wroteBlankPage?'page':''},
  {id:'lu',event:'freeDay',reason:r=>visitAgain('lu','cloudSea',r)?'leisure':''},
  {id:'xu',event:'firstHill',reason:r=>visitAgain('xu','river',r)?'outing':''},
  {id:'ying',event:'swordRack',reason:r=>r?.stg>=2&&r.f?.sharedRack?'space':''},
  {id:'han',event:'tassel',reason:r=>r?.stg>=2&&r.f?.taughtKnot?'knot':''},
  {id:'ying',event:'quietDay',reason:r=>visitAgain('ying','swordRack',r)?'company':''},
  {id:'han',event:'safeReturn',reason:r=>visitAgain('han','tassel',r)?'safe':''},
  {id:'helian',event:'myTurn',reason:r=>r?.stg>=2&&r.f?.respectedPride?'watch':''},
  {id:'aman',event:'whiteWolf',reason:r=>r?.stg>=2&&r.f?.pettedWolf?'wolf':''},
  {id:'helian',event:'fiveSteps',reason:r=>visitAgain('helian','myTurn',r)?'near':''},
  {id:'aman',event:'ownTrail',reason:r=>visitAgain('aman','whiteWolf',r)?'alone':''},
  {id:'guyan',event:'lastStroke',reason:r=>r?.stg>=2&&r.f?.woreGuyanTalisman?'brush':''},
  {id:'yuejian',event:'warmTea',reason:r=>r?.stg>=2&&r.f?.quietLake?'lake':''},
  {id:'guyan',event:'signature',reason:r=>visitAgain('guyan','lastStroke',r)?'name':''},
  {id:'yuejian',event:'stoneSeat',reason:r=>visitAgain('yuejian','warmTea',r)?'sun':''},
  {id:'hongxiao',event:'honeyShare',reason:r=>r?.stg>=2&&r.f?.honeySecret?'honey':''},
  {id:'fangcun',event:'slowPetal',reason:r=>r?.stg>=2&&r.f?.praisedLotus?'gear':''},
  {id:'hongxiao',event:'myShare',reason:r=>visitAgain('hongxiao','honeyShare',r)?'sesame':''},
  {id:'fangcun',event:'twoStools',reason:r=>visitAgain('fangcun','slowPetal',r)?'seat':''},
  {id:'xieqx',event:'restDay',reason:r=>r?.stg>=2&&r.f?.sharedRaincoat?'sunshine':''},
  {id:'wuming',event:'twoKnocks',reason:r=>r?.stg>=2&&r.f?.blankPlaque?'knock':''},
  {id:'xieqx',event:'freeMorning',reason:r=>visitAgain('xieqx','restDay',r)?'riverbank':''},
  {id:'wuming',event:'openDoor',reason:r=>visitAgain('wuming','twoKnocks',r)?'door':''}
];
function visitReadKnown(v){
  return Number.isFinite(v.readDay)&&['meet','letter'].includes(v.readVia);
}
function visitReason(def){
  const id=def.id;
  if(!romOk(id)||isSameSex(id)||(S.dao&&S.dao.id!==id))return '';
  return def.reason(S.rom?.[id]);
}
function visitSync(){
  const list=S.visits||[],now=svClock();
  let changed=false;
  for(const v of list){
    if(v.state==='waiting'&&now-v.sent>=VISIT_DAYS){v.state='letter';changed=true}
    // 一期舊檔缺少實際讀取時間或方式，只另記首次確認日。
    if(['huamian:spring','mowen:rain','su:tea','lin:lamp','lian:porridge','qin:spar','lu:cloudSea','xu:river','ying:swordRack','han:tassel','helian:myTurn','aman:whiteWolf','guyan:lastStroke','yuejian:warmTea','hongxiao:honeyShare','fangcun:slowPetal','xieqx:restDay','wuming:twoKnocks'].includes(visitKey(v))&&v.state==='read'&&!visitReadKnown(v)&&!Number.isFinite(v.confirmedDay)){
      v.confirmedDay=now;changed=true;
    }
  }
  for(const def of visitEvents){
    if(list.some(v=>visitKey(v)===visitKey(def))||!visitReason(def))continue;
    list.push({id:def.id,event:def.event,state:'queued',queued:now});changed=true;
  }
  if(changed)S.visits=list;
  return changed;
}
function visitDeliver(){
  visitSync();
  const list=S.visits||[];
  if(list.some(v=>v.state==='waiting'))return '';
  for(const v of list){
    if(v.state!=='queued')continue;
    const def=visitEvents.find(d=>visitKey(d)===visitKey(v));
    const reason=def&&visitReason(def);
    if(!reason)continue;
    Object.assign(v,{state:'waiting',sent:svClock(),reason});
    return '<p class="gold">洞府外有人留了口信</p>';
  }
  return '';
}
function visitPending(){
  visitSync();
  return (S.visits||[]).filter(v=>['waiting','letter'].includes(v.state)&&visitEvents.some(d=>visitKey(d)===visitKey(v)));
}
function visitInbox(){
  const pending=visitPending();
  return pending.map(v=>{
    const letter=v.state==='letter';
    const which=pending.some(w=>w!==v&&w.id===v.id)?(v.event==='spring'?'初訪・':'藥廬・'):'';
    return `<button data-m="visitRead" data-id="${visitKey(v)}"${letter&&v.id==='huamian'?' class="huamian-letter"':''}>${NPC[v.id].n}・${which}${letter?'讀口信':'洞府外的來訪'}</button>`;
  }).join(' ');
}
function visitText(v,letter){
  if(v.event==='solo')return letter?
    '「我想獨自走一趟山路，從採藥到曬藥，自己做完一整帖。竹簍都背上了，還是忍不住繞來告訴你。等我回來，說給你聽。」':
    '「這一趟，我想獨自去採藥。」你剛要起身，小蓮就笑著把你按回石凳上。「從認葉子到曬乾，整帖藥我都想自己來。你等著聽我講就好。」';
  if(v.event==='fear')return letter?
    '「有件事，提筆幾次才寫得下來。我也會怕。每回身後有人要護，我就怕自己慢了半步。這句話，我頭一次說給人聽。」':
    '「我也會怕。」秦霜低頭看著自己的手。「身後有人的時候，總怕這一劍慢了半步。」她沉默了一會兒，輕輕吐了口氣。「頭一次把這話說出口，倒比練劍還難。」';
  if(v.event==='cloudSea')return letter?
    '「還記得你問我幾時去東海嗎？山後有道石脊，雨歇天晴，能看見雲海漫過群峰，像極了潮頭。下回遇上這樣的天氣，咱們一道去看可好？」':
    '「東海的事我可記著呢。」陸行舟指向山後。「有道石脊，雨後初晴才看得到雲海翻過山口，一浪接一浪。我頭一回見，就想著該帶你也去看看。」';
  if(v.event==='river')return letter?
    '「你寫下要一起去看大江大河的那頁紙，我翻了好多回。有句話當時沒好意思寫在旁邊。我最盼著的，其實是那兩個字——一起。」':
    '「那頁紙上，你寫了大江大河。」許知意攤開書，指尖卻停在前頭。「一直想告訴你，我偷偷讀得最多的，是這兩個字。」你低頭一看，是『一起』。';
  if(v.event==='dayOff')return letter?
    '「我在帳本上給自己圈了一天空白。以往歇一天，總想著要少做幾筆生意。這回我想去河堤看人放紙鳶。你哪天也得空，咱們就挑那天。日子好商量，這一筆我可不打算抹掉。」':
    '「有樁事想同你商量。」她翻開隨身的小曆，指著一個空圈。「那天我給自己放個假，想去河堤放紙鳶。你要是也得空，肯不肯替我牽一會兒線？」她抿嘴笑了。「我會算風向，偏偏一個人放，跑得再快也飛不起來。」';
  if(v.event==='homeward')return letter?
    '「往常出門，我只在圖上畫去路。這回收拾行囊，竟先沿著山脊畫了一條回程的小徑。筆停下來時，才發覺畫到了你門前。若你也喜歡這條路，改日一起走走。」':
    '他將山圖攤在膝上。「從前出門，總想著往哪裡去，走到哪裡算哪裡。這回我先畫了歸途。」你順著墨線望去，那一筆恰好停在洞府門前。他有些不好意思地笑了。「想給自己留一條回家的路。往後走到這裡，我可以敲門嗎？」';
  if(v.event==='porridge')return letter?
    '「你上回在丹坊喝完藥茶，叫我別熬夜等。我聽進去啦，現在早起還趕得上熬一鍋爺爺教的栗子粥。今早去敲門，你出門了。下回你來，我再煮熱的，鍋底那層最甜。」':
    '「上回喝完藥茶，你叫我別熬夜等。瞧，今天我改趕早啦。」她揭開蓋子，栗香混著熱氣湧出來。「小時候爺爺上山前，總把栗子壓碎了熬進粥裡。我試了好幾回，今天終於像了。你嚐嚐？」';
  if(v.event==='spar')return letter?
    '「那日你在劍坪喝完茶，說火候正好。我近來練了一式慢劍，收勢總嫌早了半息，想請你陪我拆幾招。你得空再來，茶我會等你到了才泡。秦霜」':
    '「那日你喝完茶，說火候正好。」她將兩柄木劍並在掌上，讓你先挑。「我新練的一式，收勢總嫌早了半息。想請你陪我拆幾招，替我看看火候。」她頓了頓。「練完，一起喝茶。」';
  if(v.event==='journey')return letter?
    '「我要出趟遠門。走了半天，又折回來給你留這張紙。從前去哪裡，從來不必跟誰說。如今想想，還是想讓你知道。別擔心，這次我知道自己要回哪裡。」':
    '「我要出一趟遠門。」他轉著舊酒壺，像是覺得自己有些好笑。「以前去哪裡，從來不必跟誰說。現在倒好，走了半天，又覺得該回來告訴你一聲。」他抬眼望著你。「別擔心，這次我知道自己要回哪裡。」';
  if(v.event==='tea')return letter?
    '「你替我驅寒那天，手腕上那股暖意，我一直記得。今日提了壺茶來，偏巧你出門了。下回得空，換我給你溫一杯。說好了，那天不談買賣。」':
    '「先說好，今天不談買賣。」她斟了杯茶，將茶盞往你面前推了推。「上次你替我驅寒的事，我可沒忘。」她捧起自己的杯子，輕輕吹了口氣。「這回，換我替你暖暖手。」';
  if(v.event==='lamp')return letter?
    '「那天咱們一同剪過燈芯，後來我每回點燈，總會想起你。今日有人替我守著林口，原想邀你坐到天黑。等下回得閒，我們再一起看晚霞吧。」':
    '「還記得咱們一起剪燈芯的那盞燈嗎？今日林口有人替我照看。」他望著漸沉的夕陽。「往常到了這個時辰，我總惦記著還有誰沒有下山。今天難得空下來，便想來看看你。」他笑了笑。「可願陪我坐到天黑？」';
  if(v.event==='rain')return '「那天在荒坡上，你把傘往我這邊挪，自己倒淋濕了半邊肩膀。我一直記得。下次下雨，換我撐傘。」';
  if(v.event==='herbs'){
    const memory=v.reason==='bud'?'「還記得咱們蹲在石階旁看嫩芽的那天嗎？」':'';
    return memory+'「我想去照看一季藥廬，試試自己從育苗到收藥，能把一畦草藥照料成什麼樣。還沒動身，想先告訴你一聲。等我回來，再慢慢說給你聽。」';
  }
  return v.reason==='sprout'?(letter?'「咱們種下的朝暮蘭冒了第一點嫩芽。我在旁邊插了根小竹籤，等你回來也找得到。」':'「快來看。」她牽你蹲下，撥開一片落葉。你們種下的朝暮蘭，剛冒出第一點嫩芽。'):'「這回月圓，我好好睡了一覺。醒來時靈草正開花，我忽然想起那晚，你替我披上外袍。」';
}
const visitStories={
  'xieqx:freeMorning':{
    title:'圈起來的清早',
    meet:['謝清虛拿出一張粥棚的輪值表。紙上密密麻麻都是他的字，唯獨每旬最後一個清早，畫了個小圈。',
      '「頭一回畫圈，手一抖，差點又把自己的名字填進去。」',
      '他把紙折好，袖裡滾出一顆扁扁的青石子。接著又一顆。',
      '「小時候我在河邊打水漂，一塊石頭能跳七下。昨日去試，只剩兩下了。」',
      '你打趣道：「誰有這麼大的本事，能讓你把粥勺放下來？」',
      '「這回是我自己告的假。」他挑出最薄的一顆，攤在掌心給你看。',
      '「想約你去河邊玩一早上。趁我還只會兩下，你贏面大些。」'],
    letter:['「我把每旬末尾的清早圈了起來。粥棚的人問我那日有什麼要緊事，我說，去河邊玩。」',
      '「說出口才發覺，原來這也能算個正經答覆。」',
      '「若哪個清早你也得閒，來找我打水漂吧。那塊又薄又圓的石子，我替你留著。」','——謝清虛']
  },
  'wuming:openDoor':{
    title:'換我來開門',
    meet:['門上響了兩聲。你開門時，無名還舉著手，像在斟酌第三下該不該敲。',
      '「能不能跟我換個位置？」',
      '片刻後，你站在自家洞府外頭。門裡傳來他的聲音，悶悶的。',
      '「好了。」',
      '你照他的敲法，輕輕叩了兩聲。第二聲才落，門就開了。',
      '「我一直想知道，聽見這兩聲，會是什麼心情。」',
      '他垂眼看了看自己的手，笑了一下。「原來連等人敲完，都嫌久。」',
      '這次他替你扶住門，往旁邊讓了半步。「快進來。」'],
    letter:['「有件事想同你商量。下回見面，換你敲兩聲，讓我來開門，好不好？」',
      '「我試著一手敲門，一手開。試了三回，總覺得少了點什麼。」',
      '「後來想明白了。門外得是你。」','——無名']
  },
  'hongxiao:myShare':{
    title:'這一塊歸我',
    meet:['紅綃在石桌上攤開一張油紙。裡頭一塊芝麻糖，比她的手掌還大。',
      '「別找了，今天就我一個。也沒人託我帶話。」',
      '她說山下出了個新糖攤。排到跟前，攤主問她家裡幾個孩子，好替她分好。她張口就要報數，忽然改了主意。',
      '「我說，一個都沒有。這一塊歸我。」',
      '她笑得眼睛都彎了，拿刀背敲開脆糖，挑了芝麻最多的一角。',
      '「先說好。我肯分你一半，是因為今兒想跟你一塊吃。」'],
    letter:['「今日買糖，頭一回只照自己的口味挑。芝麻多，蜜少，咬起來喀嚓響。」',
      '「原打算留半塊等你。走到半路，沒忍住。」',
      '「下回一塊去吧。你挑你愛的，我也想嚐一口。」','——紅綃']
  },
  'fangcun:twoStools':{
    title:'第二張凳子',
    meet:['方寸一手提著張小凳，一手拎著工具箱。你剛要讓他進門，他已經蹲下來，仔細量起你常坐的那張凳子。',
      '「差了兩寸。難怪。」',
      '他說工坊添了張凳子，擺在他旁邊。試坐了幾回，總覺得哪裡不對。',
      '「我坐著剛好。換你坐，手肘就得一直抬著。」',
      '他把兩張凳子並起來，示意你坐下。這一回，他終於沒忍住，問出了口。',
      '「往後你來工坊，願不願意坐我旁邊？」'],
    letter:['「工坊裡多了張小凳。原先擺在案子對面，坐下去，正好被一疊圖紙擋住。」',
      '「我把它挪到旁邊了。來的時候，替我試試高矮。」','——方寸',
      '紙上畫了兩張凳子。兩張之間的距離，改了又改。']
  },
  'xieqx:restDay':{
    title:'粥棚今日歇半晌',
    meet:['謝清虛臂彎裡搭著兩件乾透的蓑衣。天上連一片雲也沒有。',
      '「還記得咱們一同分粥那日麼？最後來取粥的那位老丈，今日把我的勺子收走了。」',
      '你一怔。他笑著補了一句：「說我盛了這麼多碗，偏偏沒給自己留一碗。趕我出來歇半晌，他替我守棚。」',
      '他將一件蓑衣鋪在草坡上，另一件並排鋪好。',
      '「那日只顧著替人遮雨。今日天好，想請你一道曬曬太陽。」'],
    letter:['「粥棚有人替手，偷得半日閒。帶了兩件蓑衣來，挑了好一會兒，才挑中一處向陽的草坡。」',
      '「原來蓑衣鋪在地上，比坐在棚裡的木板凳上舒服得多。下回你也來試試。」','——謝清虛']
  },
  'wuming:twoKnocks':{
    title:'叩兩聲門',
    meet:['門上輕輕響了兩聲。你等了一會兒，門外的人也在等。',
      '你照樣在門上叩了兩下。門外傳來一聲很輕的笑。',
      '「那天你說，木牌上寫什麼，可以等我自己想好。」',
      '無名攤開手，指節上沾著一點門漆。「回去以後，我想先自己挑一個敲門的法子。」',
      '「往後我來，就敲兩聲。你若方便，也回我兩聲。」',
      '他退到門外，抬起手，眼裡有了些許期待。「能不能……再試一回？」'],
    letter:['「我來過。在門上敲了兩聲，隔了一會兒，又敲了兩聲。」',
      '「木牌的事，你肯讓我自己想。這回我想好了，以後來找你，就這麼敲門。」',
      '「聽見了，若你也想見我，就回兩聲。」','——無名']
  },
  'guyan:signature':{
    title:'第一張落款',
    meet:['顧言從袖裡取出兩張符樣，並排放在石桌上。你一眼就認出了左邊那道微微上挑的彎。',
      '「我就知道你認得。」他笑起來，這才把壓在紙角的手挪開。',
      '底下端端正正寫著「顧言」兩個字。',
      '「明日要下山教人畫符。以往發給大家的符樣，我總怕寫上名字，叫人挑出錯來。」',
      '他把筆蘸飽了墨，往你身邊挪了挪。「借我一刻鐘好不好？我想先講給你聽。」'],
    letter:['「明日頭一回下山教人畫符。我在符樣上落了款，寫了兩遍，頭一遍竟把自己的名字寫錯了。」',
      '「紙背畫了兩道符，猜猜哪道是我畫的？不許先翻過來看名字。」','——顧言',
      '紙背兩道符，收筆處都帶著一個熟悉的小彎。']
  },
  'yuejian:stoneSeat':{
    title:'石上半日晴',
    meet:['月見清走到窗邊，側過頭看了一會兒日影。「還趕得上。」',
      '他領你繞到洞府背後。原本冰涼的石頭曬透了，坐上去，暖意一點點透過衣裳。',
      '「前些天經過這裡，我一個人坐到日落。」',
      '你問他今日可帶了茶。他搖頭，往旁邊讓了半個身位。',
      '「上回只顧著等茶涼，沒留神你坐的地方背著風沒有。今日我試過了，這邊暖。」'],
    letter:['「洞府後有塊平石，午後有日頭，山風也吹不到。你得空時，去坐一坐。」',
      '「若見我在那裡，不必回去取茶。等你取來，最暖的那一刻便過了。」','——月見清']
  },
  'hongxiao:honeyShare':{
    title:'多算了一份',
    meet:['紅綃坐在門檻上，低著頭，拿刀尖挑一個打死了的繩結。',
      '「上回你說封口鬆。瞧，這回誰也別想打開了。」',
      '結一鬆，罐底滾出兩顆歪歪扭扭的蜜糖。她拈起一顆，自己先咬了一口。',
      '「那幫小鬼學會熬糖了。分糖時硬把我也算進去，還問那個替我保密的人愛不愛吃甜。」',
      '她把另一顆推到你手邊。「我哪知道。這不，來問你了。」'],
    letter:['「孩子們把靈蜂蜜熬成了糖，分的時候，連你那份都算了。」',
      '「不許笑。我只說有個人替我撿過蜜罐，嘴很嚴。你愛不愛吃甜？下回親口告訴我。」','——紅綃',
      '紙角畫了個罐子，封口上足足繞了七圈繩。']
  },
  'fangcun:slowPetal':{
    title:'慢一拍的花瓣',
    meet:['方寸把一朵拆去半邊外殼的赤銅蓮擱在桌上。「上回你說想看清齒輪……」',
      '他想了想，又改口。「是我想拆給你看。」',
      '他扳動小簧。花瓣依次張開，最後一片等了片刻，才輕輕落到你指尖。',
      '「這裡多加了一齒。試了三晚，才讓它慢這一拍。」',
      '你問為什麼。他伸指輕輕碰了碰那片花瓣。「上回開得太快。你低下頭的時候，已經開完了。」'],
    letter:['「新做的赤銅蓮，末一瓣開得慢些。我把齒輪畫在紙上，這回你能看清它怎麼咬合了。」',
      '「圖上還少了一齒。那一齒，我想等你來，當面裝上去。」','——方寸',
      '圖紙一角，細細描著兩張並排的小凳。']
  },
  'helian:fiveSteps':{
    title:'這回不必退了',
    meet:['赫連驕在石階上挑了個位置坐下，拿掌心的火烘著兩隻涼透的茶盞。',
      '「今日練功又出了岔子？」你正要依著舊例走開幾步，袖口卻被她一把攥住。',
      '「站住。我好端端的。」','她鬆了手，將一隻暖好的茶盞推到身旁。',
      '「你這人，叫你退五步，你就記得退五步。也不問問我，今日想不想有人坐近些。」',
      '你在她身邊坐下。她低著頭吹茶，耳尖比掌心的火還紅。'],
    letter:['「我在你門前坐了一會兒。石階夠寬，坐兩個人綽綽有餘。」',
      '「下次見我坐在那兒，別又規規矩矩地退開五步。」','「旁邊的位置，給你留的。」','——赫連驕']
  },
  'aman:ownTrail':{
    title:'今天我自己來',
    meet:['門外響起一聲輕快的招呼。你探頭往阿蠻身後看了看，她立刻伸開雙臂擋住你的視線。',
      '「別找了，大白在山裡帶小狼呢！」','她拉著你走到山徑旁，蹲下來指著一排淺淺的爪印。那串腳印到了岔口，便拐向另一頭。',
      '「以前每到這兒，我都說，大白，咱們去看他吧。」','她用指尖沿著自己的鞋印，一路畫到你腳邊。',
      '「今天牠不來，我才發現，原來我一個人也把這條路走得這麼熟。」'],
    letter:['「今天沒帶大白，牠忙著教小狼認路。」','「我走到岔口，還是習慣喊了牠一聲。喊完才想起來，今天是我自己想來看你。」',
      '「所以這回的信，只有我一個人的名字。」','——阿蠻']
  },
  'guyan:lastStroke':{
    title:'最後那一筆',
    meet:['顧言攤開一張薄紙。紙上只有一道彎彎的墨痕，末尾俐落地往上一挑。',
      '「上回那張護身符，你一下就收進衣襟裡了。其實，我差一點就把它揉掉了。」',
      '他指著紙上的墨痕。「師兄們收筆都很直，我一緊張，就會在這裡拐個小彎。」',
      '「今日師父把一疊符混在一塊兒，我一眼就認出自己畫的那張。」',
      '他抬起頭，這次沒急著問你好不好看。','「以後，我想把這一筆留下來。」'],
    letter:['「你收下的那張護身符，最後一筆是歪的。我一直想找機會跟你說。」',
      '「今天又畫了一張，這回是我故意讓它彎的。」','「下次若在一堆符裡認出我的筆跡，記得告訴我。」','——顧言',
      '落款的最後一筆，輕輕向上挑了個彎。']
  },
  'yuejian:warmTea':{
    title:'等茶涼的人',
    meet:['月見清來時，壺口竟冒著熱氣。','你接過茶盞，忍不住笑了。「我還以為寒月宮的茶，生來就是冷的。」',
      '「起初也是熱的。」他垂眼看了看杯裡的茶葉。「從前在湖邊，常常坐著坐著，就忘了喝。」',
      '你們靜靜地喝完一盞。他提起茶壺，又替你續上。','「那天你陪我坐了一刻鐘。」',
      '「我回去才發覺，那是我頭一回，盼著茶涼得慢一些。」'],
    letter:['「今日帶了熱茶來。等了一陣，茶又涼成了那晚冰湖邊的滋味。」',
      '「這才想起，上回只問你喜不喜歡湖邊的清靜，倒忘了問你，茶愛喝熱的，還是涼的？」',
      '「下回見面，再答我就好。」','——月見清']
  },
  'ying:quietDay':{
    title:'今日不練劍',
    meet:['應無塵來時，手裡沒提劍。','你往他身後看了一眼。他說：「留在劍架上了。」',
      '「今日不練劍？」','他點了點頭，在你身旁坐下。遠處松濤一陣一陣，誰也沒再開口。',
      '直到一片落葉打著旋兒飄進茶盞，你才想起還沒問他來意。','「我想來陪你坐一會兒。」',
      '他伸手拈去那片葉子。','「已經坐了好一會兒了。」你笑道。','「嗯。」他把茶又添滿了。「再坐一會兒。」'],
    letter:['「今日不練劍，便想來陪你坐一會兒。」','「在門前石階上坐了半晌，才發現從這裡能聽見兩處松濤，遠近各一道。」',
      '「下回，你也聽聽。」','——應無塵']
  },
  'han:safeReturn':{
    title:'沒說出口的擔心',
    meet:['「來來來，陪我過兩招！」','韓烈隔著老遠便喊了起來。可等你擺好架勢，他反倒繞著你走了一圈。',
      '「手抬高點。嗯……這邊呢？動著疼不疼？」','你收了招。「你究竟是來切磋，還是來探傷的？」',
      '「誰說我……」韓烈噎了一下，伸手撥了撥劍穗，末了自己先笑了。',
      '「好吧。我聽說你出門了，總想親眼看看你平安回來。」','「看見了。這下能回去睡個好覺啦！」'],
    letter:['「我來找你切磋。你若回來了，記得捎個信。」','底下又添了幾個大字。','「不切磋也成！」',
      '「就寫個『安』字，讓我知道你好好的。」','——韓烈']
  },
  'helian:myTurn':{
    title:'這次換我來',
    meet:['赫連驕站在洞府前，抬手指了指背風的石凳。「坐。趕了這麼久的路，歇一歇。」',
      '還沒等你答話，她已走開五步，背過身去。','你看著她的背影，忽然想起火山靈脈旁，那瓶擱在地上的燙傷膏。',
      '「怎麼，連幾步都記得？」','「你那時候倒是很懂得替人留面子。」',
      '她一揚下巴，守在山徑口。「這次換我來。你只管歇著，誰來我都替你擋了。」'],
    letter:['「上回在火山邊，你放下藥就退開五步。別以為我沒數。」',
      '「你若也有哪天累了，來找我。我替你守著，半句都不問。」','「五步，絕不偷看。」','——赫連驕']
  },
  'aman:whiteWolf':{
    title:'大白想你了',
    meet:['門外先探進來一顆毛茸茸的腦袋。你才伸手，大白便熟門熟路地把下巴擱進你掌心。',
      '「大白想你了，非拉著我往這兒跑！」阿蠻從牠背後探出頭來。',
      '你撓著大白的下巴，隨口問：「那牠怎麼知道我住哪兒？」',
      '「我帶的路呀，我一早就想來……」','阿蠻忽然住了口。大白抖抖耳朵，仰頭看她。',
      '「好啦，是我也想你了！」她蹲到你身邊，笑著揉亂了大白一身銀毛。'],
    letter:['「大白想你了。今天到了你門口，怎麼哄都不肯走。」','「牠還記得你撓下巴的手法呢。」',
      '紙上印著一枚沾墨的爪印，旁邊擠著小小一行字。','「還有，我也想你了。」','——阿蠻']
  },
  'lu:freeDay':{
    title:'留給自己的一日',
    meet:['陸行舟難得沒有穿著那身整整齊齊的宗門弟子服。他靠在洞府外的樹下，嘴裡叼著一根草葉，見你回來，笑著抬了抬手。',
      '「今天我把該交代的事情都交代完了。」',
      '「師弟們問我去哪兒，我說不知道。」',
      '他自己說著說著，竟笑出了聲。',
      '「以前總覺得，若是哪天真能閒下來，一定要走得遠遠的。」',
      '他轉過頭看你。「結果真有這麼一天，我倒先走到你這兒來了。」',
      '「今日有空嗎？陪我坐一會兒就好。」'],
    letter:['「難得給自己留了一日清閒，原想四處走走，走著走著，竟到了你這裡。」',
      '「你不在，我便在樹下睡了一覺。」','「睡得很好。」',
      '「下回若你也有空，咱們一起偷個閒。」','——陸行舟']
  },
  'xu:firstHill':{
    title:'寫給自己的那一頁',
    meet:['許知意抱著一本新冊子，站在洞府門前。',
      '「還記得那張寫著大江大河的紙嗎？」',
      '她翻開冊子的第一頁。上面記著幾處山川的名字，旁邊還畫了歪歪斜斜的小路。',
      '「從前總想著，等什麼都準備好了，再去看看外面的世界。」',
      '「可我發現，想去的地方愈來愈多，準備好的那一天卻總也等不到。」',
      '她抬起頭，眼睛亮亮的。「所以我決定，先從最近的那座山開始。」',
      '「我想自己去看看。回來以後，第一個說給你聽。」'],
    letter:['「我替自己寫了一張出遊的單子。」','「第一處地方離書院不遠，走上半日便到了。」',
      '「這一次，我想先自己去。」','「等我回來，再告訴你，那裡的山水與書上寫的究竟有什麼不同。」','——許知意']
  },
  'ying:swordRack':{
    title:'空著的半尺',
    meet:['應無塵站在洞府外，手裡提著劍。你問他是不是有事。',
      '「沒有。」','他答得極快，卻也沒有離開的意思。過了好一會兒，他才開口。',
      '「前些日子，我重新整理了劍架。」','「有人問我，明明只用一柄劍，為何還要空出半尺。」',
      '你看著他，等他繼續說。應無塵別開視線。','「我說，有人偶爾會來。」',
      '山風拂過，他握劍的手指微微收緊。','「那個位置，還給你留著。」'],
    letter:['「劍架修好了。」','「原先那半尺，沒有動。」','「若路過，隨時可以來。」','——應無塵',
      '紙箋背後似乎還寫過一句話，又被他仔細劃去了。']
  },
  'han:tassel':{
    title:'最後一扣',
    meet:['韓烈一見到你，便把藏在背後的手伸了出來。掌心裡躺著一條編得整整齊齊的劍穗。',
      '「你看看！這回最後一扣，總沒繞反吧？」',
      '你仔細看了看，果然一絲不差。他頓時咧嘴笑了起來。',
      '「我就說嘛，連那麼難的劍招我都能練會，還能輸給幾根線？」',
      '說完，他又小聲嘀咕了一句。「就是拆了二十多回……」',
      '見你笑了，他抓了抓後腦勺。「答應過你的事，總得做好才成。」'],
    letter:['「上回你教我的繩結，我總算學會了！」','「最後一扣繞過去，再從底下穿回來，對吧？」',
      '「這次我自己看了好幾遍，肯定沒錯。」','「等下回見面，我再拿給你瞧瞧！」','——韓烈']
  }
};
function visitBody(v,letter){
  const story=visitStories[visitKey(v)];
  if(story){
    const lines=letter?story.letter:story.meet;
    return `<h4>${story.title}</h4>`+lines.map(t=>`<p>${esc(t)}</p>`).join('');
  }
  const lead=v.event==='solo'?(letter?'紙角黏著一小片藥葉。':'小蓮背著竹簍，鞋帶紮得緊緊的。'):
    v.event==='fear'?(letter?'秦霜的信上，頭一行有幾道淡淡的劃痕。':'秦霜在門檻旁坐下，把劍擱在膝上。'):
    v.event==='cloudSea'?(letter?'陸行舟在信末畫了幾筆山勢。':'陸行舟遠遠就朝你揮手。'):
    v.event==='river'?(letter?'許知意寄來一張夾過書的薄箋。':'許知意抱著一本舊書，頁間露出一角紙。'):
    v.event==='dayOff'?(letter?'蘇晚晴在信角畫了一隻小紙鳶。':'蘇晚晴今日兩手空空，連算盤也沒帶。'):
    v.event==='homeward'?(letter?'林玄風的信背面，畫著一條蜿蜒的小徑。':'林玄風坐在石階上，手裡握著一卷山圖。'):
    v.id==='lian'?(letter?'小蓮的字擠到紙邊，最後一行又折了回去。':'小蓮抱著一隻裹了布巾的小陶罐，笑得眉眼彎彎。'):
    v.id==='qin'?(letter?'秦霜留下的短箋，折得方方正正。':'秦霜倚在門旁，臂彎裡多了一柄木劍。'):
    v.id==='su'?(letter?'蘇晚晴的信箋上，印著一圈淡淡的茶漬。':'蘇晚晴提著一只小茶壺站在門外。'):
    v.id==='lin'?(letter?'林玄風留了張便箋，字跡端正。':'林玄風來時，天色還沒有完全暗下來。'):
    v.id==='mowen'?(letter?'莫問留了一張折成三折的紙箋。':'莫問倚在洞府門邊，見你回來，直起身笑了笑。'):
    (letter?'花眠留下了一張折好的花箋。':'花眠坐在洞府外的石階上，見你回來，笑著站起身。');
  const text=visitText(v,letter);
  return `<p>${lead}</p><p>${text}</p>`;
}
function visitRead(home=false,key){
  const v=visitPending().find(v=>home?v.state==='waiting':visitKey(v)===key);
  if(!v)return false;
  const letter=v.state==='letter',name=NPC[v.id].n;
  const body=visitBody(v,letter);
  Object.assign(v,{state:'read',readDay:svClock(),readVia:letter?'letter':'meet'});
  save();render();
  modal(`<h3>${name}・${letter?'口信':'來訪'}</h3>${body}<div class="row"><button data-m="${home?'close':'rlist'}">${home?'回洞府':'返回人際'}</button></div>`);
  return true;
}
