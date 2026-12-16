const SEV=[
  {a:'sect',w:3,foe:'闖山妖獸',t:'輪到你巡山。後山的護山陣有一處缺口，一頭妖獸正試著鑽進來。',ch:[
    {t:()=>win(lvl()),r:()=>{if(fight(lvl()))return '妖獸伏誅，你順手補好了陣眼。'+gain(25);wound(4);return '你負傷把妖獸逼退，陣眼總算守住了。'+gain(10)}},
    {t:'敲響警鐘，叫師兄弟來',r:()=>'執事帶人趕來，把妖獸趕了出去。你只記了一份苦勞。'+gain(8)}]},
  {a:'sect',w:3,t:'執事派你看守藥園一個月：澆水、除蟲、防著嘴饞的靈猴。',ch:[
    {t:'老老實實照看',r:()=>{let x='一個月平安無事。'+gain(15);if(chk(30))x+=`執事多分了你${gv('herb',2)}。`;return x}},
    {t:'偷偷採幾株回去',r:()=>{if(chk(60))return `你得手了，得${gv('herb',3)}。`+gain(10);return '你被巡園的執事抓個正著。'+lose(20)}}]},
  {a:'sect',w:3,foe:'劫道散修',t:'一隊外門師弟要下山採買，執事派你護送。半路上，幾名散修攔住了去路。',ch:[
    {t:()=>win(lvl()+1),r:()=>{if(fight(lvl()+1))return '散修們落荒而逃。師弟們看你的眼神都變了。'+gain(35);wound(6);return '師弟們都平安回來了，可你掛了彩。'+gain(10)}},
    {t:'帶師弟們繞道（多花十日）',r:()=>{if(!passDays(10))return '';return '多走了十天山路，總算一個不少地回來。'+gain(15)}}]},
  {a:'sect',w:2,t:'宗門的寒鐵礦脈缺人看守。礦洞裡叮叮噹噹，礦工們一車一車往外推。',ch:[
    {t:'認真值守',r:()=>'一個月下來，礦上沒丟一塊鐵。'+gain(20)},
    {t:'私下挖些寒鐵',r:()=>{if(chk(60))return `沒人發現。你得${gv('iron',3)}。`+gain(20);return '礦上的帳對不上，查到了你頭上。'+lose(25)}}]},
  {a:'sect',w:2,foe:'叛逃弟子',t:'執法堂發下緝捕令：一名外門弟子盜了丹房的丹藥叛逃。\n你在山腳的破廟找到他。他跪在地上說，偷藥是為了救他病重的娘。',ch:[
    {t:()=>`押他回去（勝算${odds(lvl())}%）`,r:()=>{if(fight(lvl())){S.karma--;return '你把他押回執法堂。他被廢了修為，逐下山去。走的時候，他沒有回頭。'+gain(40)+XJ(-3)}wound(4);return '他拼了命，你一時大意，讓他跑了。'+gain(5)}},
    {t:'陪他回家看一眼娘，再押他回去（多花十日）',r:()=>{if(!passDays(10))return '';S.karma++;return '執法長老聽完原委，從輕發落，只罰他面壁三年。'+gain(25)+XJ(4)}},
    {t:'放他走',r:()=>{S.karma+=2;goodDeed();if(chk(30))return '你回報說沒找到人，可執法堂另有眼線。'+lose(30);return '你回報說沒找到人。他和他娘，大概已經走遠了。'+XJ(3)}}]},
  {a:'sect',w:2,t:'丹房缺人看爐火。丹師們忙得腳不沾地，沒空教你，只讓你盯著火候。',ch:[
    {t:'跟著看一個月',r:()=>{S.alch.xp+=2;return `你偷學了不少火候的門道。丹道經驗+2。`+gain(15)+awaken('alch',.03)}}]},
  {a:'sect',w:2,t:'執事罰沒做完功課的弟子去藏經閣抄經，你也被拉去充數。',ch:[
    {t:'抄經',r:()=>{if(chk(20+S.wx*5)){S.ins=(S.ins||0)+4;return '抄到第三卷時，你忽然停筆，想通了一處關竅。下次衝關+4%。'+gain(10)}return '抄得手腕發酸。'+gain(10)}}]},
  {a:'sect',w:3,foe:'同門師兄',t:'演武場上，一位同門師兄拱手相邀：「師弟，切磋一番？」',ch:[
    {t:()=>win(lvl()),r:()=>{if(fight(lvl()))return '你點到為止。圍觀的同門一陣喝彩。'+gain(20);wound(2);return '輸了一招半式，師兄伸手扶你起來。'+gain(5)}},
    {t:'婉拒',r:()=>'師兄笑了笑，換了別人。'}]},
  {a:'sect',w:1,d:3,foe:'作亂妖王',t:'山下的鎮子向宗門求援：有妖王作亂，已經吃了三個人。任務堂開出重賞，卻沒人敢接。',ch:[
    {t:()=>`接下（勝算${odds(lvl()+2)}%）`,r:()=>{if(fight(lvl()+2)){S.fame=(S.fame||0)+1;S.karma++;return '妖王伏誅。鎮民在宗門山腳立了一塊碑，刻的是你的名字。名聲+1。'+gain(100)}wound(10);return '妖王太強，你重傷而回。'}},
    {t:'不接',r:()=>'你把任務牌放了回去。'}]},
  /* 同門與師父 */
  {a:'sect',w:0,pri:1,c:()=>inQy()&&!S.flags.qin,t:'一位白衣女弟子在山門等你，抱著劍，神情冷淡：「我叫秦霜。執事讓我帶你熟悉宗門。」',ch:[
    {t:'跟著她走一圈',r:()=>{S.flags.qin=1;favAdd('qin',10);return '她話很少，卻把每一處該注意的地方都說得清清楚楚。走到後山時，她說：「那裡別去，去年有個師弟摔下去了。」'+gain(5)}},
    {t:'自己逛就好',r:()=>{S.flags.qin=1;return '秦霜點點頭，轉身就走，一點也不在意。'}}]},
  {a:'sect',w:0,pri:1,c:()=>inQy()&&S.flags.qin&&!S.flags.han,foe:'韓烈',t:'一個高大的內門弟子攔住你，上下打量：「新來的？我叫韓烈。聽說你有點本事，敢不敢跟我過兩招？」',ch:[
    {t:()=>`應戰（勝算${odds(lvl())}%）`,r:()=>{S.flags.han=1;if(fight(lvl())){favAdd('han',15);return '韓烈揉著肩膀大笑：「好！是條漢子。」從此他見了你，都會先打招呼。'+gain(10)}favAdd('han',-5);wound(2);return '韓烈把你撂倒在地：「也不過如此。」'}},
    {t:'不理他',r:()=>{S.flags.han=1;favAdd('han',-10);return '韓烈冷笑一聲：「縮頭烏龜。」'}}]},
  {a:'sect',w:0,pri:1,c:()=>inQy()&&!S.org.guest&&S.org.r>=1&&mentorReady()&&!S.flags.shen&&aliveNpc('shen'),t:'元嬰長老沈清崖看過你這些年的任務紀錄，把你叫到峰頂：「你可願入我門下？我門下規矩不多，只有一條：不許欺心。」',ch:[
    {t:'拜師',r:()=>{S.flags.shen=1;favAdd('shen',20);return '你行了拜師禮。沈清崖扶你起來：「從今往後，有不懂的，就上峰來問。」（宗門頁可以請師父指點）'}},
    {t:'婉拒',r:()=>{S.flags.shen=-1;return '沈清崖也不勉強，揮揮手讓你下山。'}}]},
  {a:'sect',w:0,pri:1,c:()=>inQy()&&S.flags.lin&&S.flags.lin.s!=='left'&&!S.flags.linSect&&aliveNpc('lin'),t:'任務堂新來的執事抬起頭，你愣住了——是林玄風。',ch:[
    {t:'上前相認',r:()=>{S.flags.linSect=1;if(S.flags.lin.s==='saved'){favAdd('lin',10);return '林玄風笑著拍拍你的肩：「原來恩公也入了青雲宗。往後任務堂有好差事，我先留給你。」'+gain(50)}favAdd('lin',-5);return '林玄風看了你很久，淡淡地說：「青雲宗門規森嚴，你好自為之。」'}},
    {t:'低頭走開',r:()=>{S.flags.linSect=1;return '你接了任務牌就走。他好像沒認出你，又好像認出了。'}}]},
  {a:'sect',w:2,c:()=>S.flags.qin===1&&favGet('qin')>=10&&aliveNpc('qin'),foe:'赤鱗妖蟒',t:'秦霜接了一趟除妖任務，路過你門口時停了一下：「赤鱗妖蟒，一個人不好打。你來不來？」',ch:[
    {t:()=>`同行（勝算${odds(lvl()+1)}%）`,r:()=>{S.flags.qin=2;if(fight(lvl()+1)){favAdd('qin',15);return '你替她擋了蟒尾一擊，她一劍斬下蟒首。回程時，她破天荒地多說了幾句話。'+gain(30)}favAdd('qin',8);wound(5);return '妖蟒太強，秦霜拖著你撤了回來：「下次，換我欠你。」'}},
    {t:'這次不去',r:()=>{favAdd('qin',-3);return '秦霜點點頭，一個人走了。'}}]},
  {a:'sect',w:2,c:()=>S.flags.qin===2&&favGet('qin')>=30&&aliveNpc('qin'),t:'醫堂傳來消息：秦霜在任務中為了護住兩個外門師弟，被妖毒所傷，昏迷不醒。',ch:[
    {t:'守在她床前（多留一個月）',r:()=>{if(!passMonth())return '';S.flags.qin=3;favAdd('qin',20);return '一個月裡，你每天替她運功逼毒。她醒來時，第一眼看見的是你，怔了很久，說：「你一直在？」'+XJ(4)}},
    {t:'把回春丹送去',c:()=>has('heal'),r:()=>{take('heal');S.flags.qin=3;favAdd('qin',12);return '醫堂說，那枚回春丹救了她的命。後來她問是誰送的，醫堂的人說了你的名字。'}},
    {t:'交給醫堂',r:()=>{favAdd('qin',2);return '一個月後，她康復了。'}}]},
  {a:'sect',w:0,pri:1,c:()=>S.flags.qin===3&&favGet('qin')>=50&&aliveNpc('qin'),t:'夜裡，秦霜一個人坐在後山的崖邊，就是她當年說「別去」的那個地方。她看見你，挪了個位置。',ch:[
    {t:'坐下來陪她',r:()=>{S.flags.qin=4;favAdd('qin',10);return '她說起那個摔下崖的師弟，是她的親弟弟。她從沒對別人說過。\n月亮很亮，兩個人誰也沒再說話。'+XJ(6)}}]},
  {a:'sect',w:1,c:()=>S.flags.han&&!S.flags.han2&&inQy()&&S.org.r>=1&&aliveNpc('han'),t:'丹房失竊，有人指證是韓烈偷的。你記得那天夜裡，他跟你一起在演武場練劍到天亮。',ch:[
    {t:'站出來替他作證',r:()=>{S.flags.han2=1;favAdd('han',25);S.karma++;return '執法堂查明真相，還了韓烈清白。他找到你，悶聲說了一句：「這份情，我記下了。」'+XJ(3)}},
    {t:'不想惹麻煩',r:()=>{S.flags.han2=1;favAdd('han',-20);S.karma--;ignoreHelp();return '韓烈被罰面壁三年。他出關那天，從你身邊走過，一眼也沒看你。'}}]}
];
