const TEV=[
  /* 回鄉 */
  {a:'home',w:3,t:'你回到父母墳前。墳頭的草長了又枯，碑上的字被雨水洗淡了。',ch:[
    {t:'除草、上香',r:()=>{S.xj=clamp(S.xj+8,0,100);return '你在墳前坐到天黑。心境+8。'}}]},
  {a:'home',w:2,t:'村塾的老先生還在教書，背更駝了。孩子們搖頭晃腦地念著你小時候念過的句子。',ch:[
    {t:'坐在窗外聽一會兒',r:()=>{S.xj=clamp(S.xj+5,0,100);if(Math.random()<.3){S.ins=(S.ins||0)+3;return '「知止而後有定。」你忽然懂了這句話。心境+5，下次衝關+3%。'}return '讀書聲裡，你想起很多事。心境+5。'}}]},
  {a:'home',w:2,c:()=>S.fame>=3,t:'村民聽說你在外頭斬妖除魔，提著雞蛋臘肉擠滿了你家舊屋。',ch:[
    {t:'收下心意',r:()=>{S.xj=clamp(S.xj+8,0,100);return '你吃了一頓多年沒吃過的家常飯。心境+8。'}}]},
  {a:'home',w:2,t:'舊屋的屋頂塌了一角，院子裡長滿野草。',ch:[
    {t:'花一個月修好它',r:()=>{if(!passMonth())return '';S.xj=clamp(S.xj+6,0,100);return '修屋的那個月，你睡得特別好。心境+6。'}},
    {t:'就讓它這樣吧',r:()=>'你在院子裡站了一會兒就走了。'}]},
  {a:'home',w:0,pri:1,c:()=>(S.flags.dog||0)===0,t:'村口大樹下，兒時玩伴王二狗正在放牛：「聽說你上山修仙了？修仙好玩嗎？」',ch:[
    {t:'跟他一起放一天牛',r:()=>{S.flags.dog=1;const before=S.xj;S.xj=clamp(S.xj+5,0,100);return `二狗說他想娶隔壁的阿秀。夕陽下，兩個少年躺在草地上，說了很多傻話。心境+${S.xj-before}。`}}]},
  {a:'home',w:0,pri:1,c:()=>S.flags.dog===1&&S.age>=DOG[1]*12,t:'王二狗要成親了，新娘是阿秀。他硬拉著你：「喜酒你一定要喝！」',ch:[
    {t:'送上賀禮（20靈石）',c:()=>S.stones>=20,r:()=>{S.flags.dog=2;S.stones-=20;S.karma++;S.xj=clamp(S.xj+6,0,100);return '二狗喝得滿臉通紅，一直說你是他這輩子最好的兄弟。'}},
    {t:'喝杯酒就走',r:()=>{S.flags.dog=2;return '你喝了一杯就悄悄離席。屋裡的笑聲，好像離你很遠。'}}]},
  {a:'home',w:0,pri:1,c:()=>S.flags.dog===2&&S.age>=DOG[2]*12,t:'王二狗抱著孫子在門口曬太陽，鬍子已經花白：「你怎麼……一點都沒老？」',ch:[
    {t:'笑而不答',r:()=>{S.flags.dog=3;return '他的孫子怯生生地叫你「叔叔」。二狗糾正他：「叫爺爺，這是爺爺的兄弟。」'}}]},
  {a:'home',w:0,pri:1,c:()=>S.flags.dog===3&&S.age>=DOG[3]*12,t:'阿秀託人捎信：二狗病了，想見你最後一面。',ch:[
    {t:'留下陪他一個月',r:()=>{if(!passMonth())return '';S.flags.dog=4;S.flags.dogVisited=1;S.flags.dogEnd=S.age+12*rnd(2,6);S.karma++;return '你們聊了很多放牛時的事。他說：「你要好好修，替我看看天上是什麼樣子。」'}},
    {t:'贈他一枚延壽果',c:()=>has('fruit'),r:()=>{take('fruit');S.flags.dog=4;S.flags.dogVisited=1;S.flags.dogEnd=S.age+12*rnd(12,18);S.karma+=2;return '二狗的病好了。他拉著你的手哭了：「這輩子，值了。」'}}]},
  {a:'home',w:0,pri:1,c:()=>S.flags.dog===4&&S.age>=S.flags.dogEnd,t:'你回到青石村，向村人問起王二狗。村人帶你去了他的墓前。',ch:[
    {t:'上一炷香',r:()=>{S.flags.dog=5;S.xj=clamp(S.xj-5,0,100);S.ins=(S.ins||0)+6;return '你望著碑上的名字，想起兩個人在村口放牛的下午。原來這就是修仙。心境−5，下次衝關+6%。'}}]},
  /* 往東 */
  {a:'east',w:3,t:'渡口茶棚裡，說書人拍響驚堂木。',ch:[
    {t:'坐下來聽',r:()=>{S.xj=clamp(S.xj+5,0,100);return S.fame>=3?'說的竟是你斬妖除魔的事，添油加醋，聽得你哭笑不得。心境+5。':'說的是三百年前一位劍仙的故事。你聽得入神。心境+5。'}}]},
  {a:'east',w:3,t:'一支商隊缺護衛，管事開價一個月30靈石。',ch:[
    {t:'跟商隊走一個月',r:()=>{if(!passMonth())return '';S.stones+=30;return '一路平安無事，你拿到30塊靈石。'}},
    {t:'不去',r:()=>'商隊吆喝著上路了。'}]},
  {a:'east',w:2,t:'渡口茶館裡，幾位散修正為一段功法爭得面紅耳赤。',ch:[
    {t:'加入論道',r:()=>{const g=Math.round(rate()*6);addXw(g);return `你們爭到深夜，各有所得。修為+${g}。`}}]},
  {a:'east',w:2,t:'江上一位老漁翁在船頭垂釣，魚簍空空，他卻不急。',ch:[
    {t:'上船陪他坐坐',r:()=>{S.xj=clamp(S.xj+6,0,100);if(Math.random()<.25){S.ins=(S.ins||0)+4;return '「網收得太急，魚就跑了。」你默然良久。心境+6，下次衝關+4%。'}return '一整個下午，誰也沒說話。心境+6。'}}]},
  {a:'east',w:2,c:()=>S.stones>=10,t:'人群中有人撞了你一下，錢袋不見了。',ch:[
    {t:'追！',r:()=>{if(Math.random()*100<45+S.gg*5)return '你三步追上小賊，奪回錢袋。他還是個孩子，你沒為難他。';const n=Math.floor(S.stones*.2);S.stones-=n;return `小賊鑽進巷子不見了，你丟了${n}塊靈石。`}},
    {t:'算了',r:()=>{const n=Math.floor(S.stones*.2);S.stones-=n;S.xj=clamp(S.xj+2,0,100);return `破財消災，丟了${n}塊靈石。`}}]},
  {a:'east',w:0,qo:1,c:()=>qFree('scholar'),t:'渡口邊，一個窮書生跪在藥鋪前：「我娘病重，只有百年紫參能救，求求您……」藥鋪掌櫃把他轟了出來。',ch:[
    {t:'答應幫他找紫參',r:()=>{addQuest('scholar');return '書生朝你磕了三個頭。你得在一年內把紫參帶來。'}},
    {t:'愛莫能助',r:()=>{S.qdone.scholar=-1;return '你轉身離開。'}}]},
  {a:'east',w:0,pri:1,c:()=>qOn('scholar')&&has('ginseng'),t:'書生還在渡口等你，人瘦了一圈。',ch:[
    {t:'交出百年紫參',r:()=>{take('ginseng');endQuest('scholar',true);S.flags.scholar={m:S.m};S.fame++;S.karma+=2;return '書生的娘活了下來。他說：「此恩，必報。」名聲+1。'}}]},
  {a:'east',w:0,pri:1,c:()=>S.flags.scholar&&!S.flags.discount&&S.m-S.flags.scholar.m>=120,t:'渡口新來的縣令親自來迎你，正是當年那個窮書生。',ch:[
    {t:'敘舊',r:()=>{S.flags.discount=1;return '他已打點好清河坊市：往後你在坊市的藥材行、符鋪、器鋪買東西，大多八折。只有丹鋪的丹藥本來就賣得貼近成本，掌櫃苦著臉說實在讓不了價。'}}]},
  {a:'east',w:0,qo:1,c:()=>qFree('escort')&&S.realm>=1,t:'威遠鏢局的總鏢頭抱拳：「這趟鏢沿途有劫修，想請仙師護送兩程，事成酬謝150靈石。」',ch:[
    {t:'接下這趟鏢',r:()=>{addQuest('escort');return '你和鏢局約好，下次往東時一同上路。'}},
    {t:'不接',r:()=>{S.qdone.escort=-1;return '總鏢頭嘆了口氣。'}}]},
  {a:'east',w:0,pri:1,c:()=>qOn('escort'),t:'鏢車行至半途，林中衝出一群劫修。',ch:[
    {t:()=>win(qOn('escort').step?4:3),r:()=>{const q=qOn('escort');if(fight(q.step?4:3)){if(q.step){endQuest('escort',true);S.stones+=qRew(150);S.fame++;return '第二程也平安抵達。總鏢頭奉上酬金，從此逢人便說你的名號。名聲+1。'}q.step=1;return '劫修被你擊退。下次往東，還有最後一程。'}endQuest('escort',false);wound(8);S.fame--;return '你負傷倒地，鏢車被劫。名聲−1。'}}]},
  /* 往北 */
  {a:'north',w:3,t:'官道旁擠滿逃荒的流民，一個母親抱著餓得哭不出聲的孩子。',ch:[
    {t:'施捨20靈石',c:()=>S.stones>=20,r:()=>{S.stones-=20;S.karma+=2;S.fame++;return '這些靈石換成米糧，夠一村人撐過冬天。名聲+1。'}},
    {t:'視而不見',r:()=>{S.karma--;return '你加快了腳步。'}}]},
  {a:'north',w:2,t:'邊城守將聽說有修士路過，請你助陣擊退來犯的妖獸。',ch:[
    {t:()=>win(3),r:()=>{if(fight(3)){S.stones+=50;S.fame++;return '妖獸退去，守將奉上50靈石。名聲+1。'}wound(6);return '妖獸太多，你負傷退回城中。'}},
    {t:'推辭',r:()=>'守將沒有勉強。'}]},
  {a:'north',w:2,t:'一片古戰場，白骨半埋，殺伐之氣經年不散。',ch:[
    {t:'參悟殺伐之意（有反噬之險）',r:()=>{if(Math.random()<.3+S.wx*.05){S.ins=(S.ins||0)+8;return '你在戰場中央坐了三天，從殺意裡看見了守護。下次衝關+8%。'}wound(6);backlash();S.xj=Math.max(0,S.xj-6);return '殺意入體，你心神大亂，負傷而退。心境−6。'}},
    {t:'繞道而行',r:()=>'你遠遠行了一禮。'}]},
  {a:'north',w:2,t:'荒村夜宿，一位老嫗端來一碗熱粥，什麼也沒問。',ch:[
    {t:'留下一塊靈石',r:()=>{S.xj=clamp(S.xj+6,0,100);return '那碗粥，比你吃過的任何丹藥都暖。心境+6。'}}]},
  {a:'north',w:0,qo:1,c:()=>qFree('demon')&&S.realm>=1,t:'荒村村長跪在你面前：「仙師救命！村後山洞有妖物，每晚都拖走牲口，前天拖走了人……」',ch:[
    {t:'答應除妖',r:()=>{addQuest('demon');return '你得在一年內再往北來，除掉這個禍害。'}},
    {t:'愛莫能助',r:()=>{S.qdone.demon=-1;S.karma--;return '村長的哭聲一直跟著你出了村。'}}]},
  {a:'north',w:0,pri:1,c:()=>qOn('demon'),t:'你摸進村後山洞。黑暗中，一雙綠瑩瑩的眼睛亮了起來。',ch:[
    {t:()=>win(S.realm>=2?3:5),r:()=>{if(fight(S.realm>=2?3:5)){endQuest('demon',true);const paid=qRew(80);S.stones+=paid;S.fame+=3;S.karma+=2;return `妖物伏誅。全村老小送你到村口，硬塞給你一袋靈石。靈石+${paid}、名聲+3、因果+2。`}wound(10);return '妖物兇悍，你負傷退出山洞。期限之內還能再來。'}}]},
  /* 不分方向 */
  {a:'tour',w:0,qo:1,c:()=>qFree('child'),t:'一個婦人哭著拉住你：「我家狗娃跑進百草谷，三天沒回來了！」',ch:[
    {t:'答應去找',r:()=>{addQuest('child');return '你得在三個月內去百草谷把孩子找回來。'}},
    {t:'愛莫能助',r:()=>{S.qdone.child=-1;S.karma--;return '婦人跌坐在地上。'}}]},
  {a:'tour',w:0,qo:1,c:()=>qFree('hermit'),t:'山道旁，一個邋遢老頭攔住你：「小娃娃，資質平平，倒有幾分靈性。敢不敢接老夫三道考題？」',ch:[
    {t:'請前輩出題',r:()=>{addQuest('hermit');return '老頭哈哈一笑：「急什麼，下次遇見再說。」轉眼就不見了。'}},
    {t:'不必了',r:()=>{S.qdone.hermit=-1;return '老頭撇撇嘴，鑽進林子裡。'}}]},
  {a:'tour',w:0,pri:1,c:()=>qOn('hermit'),t:'邋遢老頭又出現了，蹺著腳坐在石頭上：「第幾題來著？算了，聽好——」',ch:[
    {t:()=>`作答（把握約${Math.round(Math.min(.95,.35+S.wx*.06)*100)}%）`,r:()=>{const q=qOn('hermit');const Q=['「靈氣是你的，還是天地的？」','「閉關百年，與睡覺百年，差別在哪？」','「若此生修不成，你修的是什麼？」'];const ask=Q[q.step];if(Math.random()<Math.min(.95,.35+S.wx*.06)){q.step++;if(q.step>=3){endQuest('hermit',true);learnGf('guiyuan');return `${ask}你答完，老頭沉默很久，丟給你一卷竹簡：一階功法《歸元吐納訣》。可在功法頁改修、參悟，日後還能進化。`}return `${ask}老頭點點頭：「勉強算過。」還剩${3-q.step}題。`}endQuest('hermit',false);return `${ask}老頭搖搖頭，嘆了口氣，再也沒有出現過。`}}]}
];
const CHILDEV={a:'valley',w:0,pri:1,c:()=>qOn('child'),t:'你在谷中搜尋走失的孩子，地上有一串小小的腳印。',ch:[
  {t:'循著腳印找',r:()=>{if(Math.random()<.7){endQuest('child',true);S.karma+=2;S.fame++;S.xj=clamp(S.xj+8,0,100);return '你在一個樹洞裡找到了縮成一團的狗娃。婦人抱著孩子哭成淚人。名聲+1，心境+8。'}return '腳印在溪邊斷了。時間不多了。'}}]};
