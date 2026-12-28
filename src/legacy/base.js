const EVENTS=[
  {a:'valley',w:3,t:'谷中晨霧未散，一片凝露草沾著露水。',ch:[
    {t:'仔細採集',r:()=>{const n=rnd(2,4);give('herb',n);return `採得凝露草${n}株。`}}]},
  {a:'valley',w:3,lv:[0,1],t:'一株百年紫參長在崖縫，旁邊盤著一隻花背毒蛛。',ch:[
    {t:()=>win(1),r:()=>{if(fight(1)){give('ginseng');give('core1');return '毒蛛斃命。你取得百年紫參與一階妖丹。'}wound(6);return '被毒蛛咬中，毒入經脈，負傷而回。'}},
    {t:'以碎石引開毒蛛',c:()=>S.wx>=6,r:()=>{if(Math.random()*100<lk(S.wx/12*100)){give('ginseng');return '你聲東擊西，趁隙摘走紫參。'}return '毒蛛不為所動，你只好作罷。'}},
    {t:'不冒此險',r:()=>'你記下位置，轉身離開。'}]},
  {a:'valley',w:2,c:()=>!S.flags.oldman,t:'山徑上，一位採藥老人扭傷了腳，竹簍翻倒在地。',ch:[
    {t:'背他回村（多耗一個月）',r:()=>{if(!passMonth())return '';S.karma++;S.flags.oldman={h:1,m:S.m};give('qi');return '老人連聲道謝，硬塞給你一枚聚氣丹。'}},
    {t:'視而不見',r:()=>{S.karma--;S.flags.oldman={h:0,m:S.m};return '你繞了過去。身後的呻吟聲漸漸遠了。'}}]},
  {a:'valley',w:2,t:'谷底有一眼溫熱的靈泉，靈氣比洞府濃郁許多。',ch:[
    {t:'在泉邊打坐',r:()=>{const g=Math.round(rate()*3);addXw(g);S.xj=clamp(S.xj+5,0,100);return `你在泉邊打坐半月，修為+${g}，心境+5。`}}]},
  {a:'valley',w:2,t:'濃霧突至，你在谷中迷了路。',ch:[
    {t:'憑直覺走',r:()=>{if(Math.random()<.3+S.wx*.04){const n=rnd(10,25);S.stones+=n;return `霧散時，你發現一具前人遺骸，身旁的錢袋裡有${n}塊靈石。`}if(!passMonth())return '';return '你在霧中繞了一個月才走出來。'}},
    {t:'原地等候',r:()=>{if(!passMonth())return '';return '霧散了，一無所獲。'}}]},
  {a:'valley',w:2,c:()=>has('herb'),t:'一位行腳藥商路過，說要收購凝露草，出價比坊市高。',ch:[
    {t:()=>`全部賣給他（${(S.bag.herb||0)*11}靈石）`,r:()=>{const n=S.bag.herb||0;S.stones+=n*11;take('herb',n);return `賣出凝露草${n}株，得靈石${n*11}。`}},
    {t:'留著自己用',r:()=>'藥商聳聳肩走了。'}]},
  {a:'mist',w:3,c:()=>!S.flags.lin,t:'林間血跡未乾，一名青衫修士倚樹喘息。他自稱林玄風，被妖狼所傷。',ch:[
    {t:'以丹藥相救',c:()=>['heal','qi','calm'].some(i=>has(i)),r:()=>{take(['heal','qi','calm'].find(i=>has(i)));S.flags.lin={s:'saved',m:S.m};S.karma+=2;return '你餵他服下丹藥。他記住了你的名字。'}},
    {t:'以自身靈力為他逼出妖毒（耗修為、一個月）',c:()=>!['heal','qi','calm'].some(i=>has(i)),r:()=>{const cost=Math.min(Math.floor(S.xw),Math.ceil(need()*.15));S.xw-=cost;if(!passMonth())return '';S.flags.lin={s:'saved',m:S.m};S.karma+=2;return `你耗去${cost}修為，替他逼出妖毒。一個月後他已能起身，臨別時記下了你的名字。`}},
    {t:'取其儲物袋',r:()=>{S.stones+=120;S.flags.lin={s:'robbed',m:S.m};S.karma-=3;const before=S.xj;S.xj=Math.max(0,S.xj-5);return `你取走他的儲物袋。他看著你，一句話也沒說。靈石+120、因果-3、心境-${before-S.xj}。`}},
    {t:'離開',r:()=>{S.flags.lin={s:'left',m:S.m};return '你沒有停步。'}}]},
  {a:'mist',w:4,lv:[1,1],t:'三頭妖狼從林中包抄而來。',ch:[
    {t:()=>win(3),r:()=>{if(fight(3)){const n=rnd(2,3),g=rnd(10,30);give('core1',n);S.stones+=g;return `斬殺妖狼，取得一階妖丹${n}枚，又在狼穴拾得${g}塊靈石。`}wound(8);return '寡不敵眾，負傷突圍。'}},
    {t:'轉身就逃',r:()=>{if(Math.random()*100<50+S.gg*4)return '你一路狂奔，甩掉了狼群。';wound(4);return '逃得狼狽，被狼爪劃傷。'}}]},
  {a:'mist',w:2,t:'黑風蟒盤踞在山澗，鱗片在霧中泛著冷光。牠還沒發現你。',ch:[
    {t:()=>win(5),r:()=>{if(fight(5)){give('core2',2);give('calm');return '一番死鬥，你斬下蟒首，取得二階妖丹兩枚（蟒腹一枚、巢中蛻皮裡還裹著一枚），又在巢中找到一枚清心丹。'}wound(12);S.xj=Math.max(0,S.xj-5);return '黑風蟒一尾掃來，你重傷遁走。'}},
    {t:'悄悄退走',r:()=>'你屏住氣息，退出了山澗。'}]},
  {a:'mist',w:3,t:'三名劫修攔住去路：「留下靈石，饒你不死。」',ch:[
    {t:()=>`交出一半靈石（${Math.floor(S.stones/2)}）`,r:()=>{const n=Math.floor(S.stones/2);S.stones-=n;const before=S.xj;S.xj=Math.max(0,S.xj-3);return `你交出一半靈石，忍氣吞聲地離開。靈石-${n}、心境-${before-S.xj}。`}},
    {t:()=>win(4),r:()=>{if(fight(4)){const n=rnd(40,80);S.stones+=n;return `三名劫修倒地，你從他們身上搜出${n}塊靈石。`}const n=S.stones;S.stones=0;wound(8);return `你不敵受傷，${n}塊靈石盡數被奪。`}},
    {t:()=>`以神識震懾（神識${shenshi()}）`,c:()=>S.realm>=2||shenshi()>=55,r:()=>'你的神識威壓驟然放開，三人神魂一震，臉色大變拱手讓路。'}]},
  {a:'mist',w:2,t:'一面石壁刻滿模糊的劍痕，似是前人參悟所留。',ch:[
    {t:'駐足參悟一年',r:()=>{for(let i=0;i<11;i++)if(!passMonth())return '';if(Math.random()<.2+S.wx*.06){S.ins=(S.ins||0)+8;S.xj=clamp(S.xj+5,0,100);return '一年後，你從劍痕中看出靈氣運轉的另一種可能。下次衝關+8%，心境+5。'}return '一年過去，你只看出一片亂刻。'}},
    {t:'離開',r:()=>'你沒有時間浪費在幾道刻痕上。'}]},
  {a:'ruin',w:3,t:'殘破禁制後，一座石台上放著一個玉盒。',ch:[
    {t:()=>`強破禁制（勝算${odds(6)}%，有反噬之險）`,r:()=>{if(fight(6))return ruinLoot();wound(12);backlash();S.xj=Math.max(0,S.xj-8);return '禁制反噬，你被震得口吐鮮血。'}},
    {t:'研究禁制紋路',c:()=>S.wx>=7,r:()=>{if(Math.random()*100<lk(S.wx*8))return ruinLoot();for(let i=0;i<2;i++)if(!passMonth())return '';return '你研究了三個月，仍無法看透。'}},
    {t:'離開',r:()=>'玉盒雖好，命更重要。'}]},
  {a:'ruin',w:3,t:'一具石傀儡守在墓道口，眼中亮起兩點紅光。',ch:[
    {t:()=>win(6),r:()=>{if(fight(6)){const n=rnd(80,160);S.stones+=n;const got=Math.random()*100<lk(40);if(got)give('pei');return `傀儡崩碎，你在墓道中找到一隻錢袋。靈石+${n}。${got?'得到培元丹×1。':''}`}wound(12);return '傀儡力大無窮，你被一拳擊飛。'}},
    {t:'退走',r:()=>'你退出了墓道。'}]},
  {a:'ruin',w:2,t:'一具盤坐的骸骨，手中握著殘破手札：「吾困於築基巔峰三百年……」',ch:[
    {t:'收殮骸骨',r:()=>{S.karma++;S.xj=clamp(S.xj+8,0,100);return '你將他葬在遺跡外。心中一片澄明，心境+8。'}},
    {t:'翻找遺物',r:()=>{S.stones+=60;S.xj=Math.max(0,S.xj-3);return '你從骸骨身上找到60塊靈石，卻覺得有些不安。'}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.lin?.s==='saved'&&!S.flags.linDone&&S.m-S.flags.lin.m>=60&&aliveNpc('lin'),t:'「恩公留步！」一名修士御風而來，正是當年的林玄風。',ch:[
    {t:'與他敘舊',r:()=>{S.flags.linDone=1;give(S.realm===1?'zjd':'pei');give('calm',2);return `林玄風取出${S.realm===1?'一枚築基丹':'一枚培元丹'}和兩枚清心丹：「當年若非恩公，林某早已埋骨山林。」`}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.lin?.s==='robbed'&&!S.flags.linDone&&S.m-S.flags.lin.m>=60&&aliveNpc('lin'),t:'「當年那個儲物袋，用得可還順手？」林玄風擋在你面前，修為已不在你之下。',ch:[
    {t:()=>win(lvl()+1),r:()=>{S.flags.linDone=1;if(fight(lvl()+1)){S.stones+=100;S.karma--;return '你擊退了林玄風，從他身上又得到100塊靈石。這段仇，結得更深了。'}const n=Math.floor(S.stones/2);S.stones-=n;wound(18);return `你重傷倒地，被奪走${n}塊靈石。林玄風冷冷道：「兩清了。」`}},
    {t:'賠罪（交出200靈石）',c:()=>S.stones>=200,r:()=>{S.flags.linDone=1;S.stones-=200;S.karma++;const before=S.xj;S.xj=Math.max(0,S.xj-5);return `你交出靈石，低頭賠罪。林玄風沉默良久，拂袖而去。靈石-200、心境-${before-S.xj}。`}}]},
  /* ---- 百草谷：新增 ---- */
  {a:'valley',w:2,lv:[0,1],t:'村裡的少年追著一隻靈雞滿谷跑，眼看就要摔下山坡。',ch:[
    {t:'幫他抓雞',r:()=>{S.karma++;S.stones+=5;return '你一把撈住靈雞。少年千恩萬謝，把攢了半年的5塊靈石塞給你。'}},
    {t:'不理會',r:()=>'少年的叫聲在山谷裡迴盪了很久。'}]},
  {a:'valley',w:2,lv:[0,1],t:'老樹上掛著一個靈蜂巢，蜂蜜的甜香混著靈氣飄散開來。',ch:[
    {t:'取蜜',r:()=>{if(Math.random()*100<lk(45+S.gg*5)){const n=rnd(1,2);give('honey',n);return `你取得靈蜂蜜${n}罐。`}wound(2);give('honey');return '被靈蜂螫得滿頭包，總算取到一罐蜜。'}},
    {t:'算了',r:()=>'你嚥了嚥口水，繞開蜂巢。'}]},
  {a:'valley',w:1,lv:[0,2],t:'古松下擺著一局殘棋，白衣人朝你招手：「來一局？」',ch:[
    {t:'坐下對弈',r:()=>{if(Math.random()<.15+S.wx*.07){S.ins=(S.ins||0)+5;return '你險勝半子。白衣人大笑而去，你回想棋路，忽覺靈氣運轉也該如此。下次衝關+5%。'}S.xj=clamp(S.xj+3,0,100);return '你輸得心服口服。抬頭時，白衣人和棋盤都不見了。心境+3。'}},
    {t:'婉拒',r:()=>'白衣人也不勉強，自己對著殘局落了一子。'}]},
  {a:'valley',w:1,lv:[0,2],c:()=>!S.flags.jade,t:'溪石間閃著一點青光，是半塊碎裂的玉佩，紋路古怪。',ch:[
    {t:'撿起收好',r:()=>{S.flags.jade=1;return '玉佩入手微涼。你總覺得，它在等什麼。'}},
    {t:'不撿',r:()=>{S.flags.jade=-1;return '你把玉佩留在溪中。'}}]},
  {a:'valley',w:2,lv:[0,1],t:'暴雨傾盆，山洪眼看就要下來了。',ch:[
    {t:'躲進山洞（耗一個月）',r:()=>{if(!passMonth())return '';give('qi',2);return '你在山洞裡等了一個月，意外發現前人留下的兩枚聚氣丹。'}},
    {t:'冒雨趕路',r:()=>{if(Math.random()*100<40+S.gg*5)return '你踩著泥濘搶在山洪前出了谷。';wound(3);return '腳下一滑，被洪水沖出半里，負傷而回。'}}]},
  {a:'valley',w:3,lv:[2,2],t:'一頭白鹿在溪邊飲水，見了你也不逃，只是回頭看了一眼。',ch:[
    {t:'跟著牠走',r:()=>{give('ginseng',2);S.xj=clamp(S.xj+5,0,100);return '白鹿帶你到一處隱秘山坳，那裡長著兩株百年紫參。心境+5。'}},
    {t:'獵殺取丹',r:()=>{give('core2');S.karma-=2;S.xj=Math.max(0,S.xj-8);return '白鹿沒有反抗。你取得二階妖丹，卻怎麼也忘不了牠最後的眼神。心境−8。'}}]},
  {a:'valley',w:3,lv:[2,2],t:'一名年輕散修攔住你，恭恭敬敬地請築基前輩指點修行。',ch:[
    {t:'指點他一個月',r:()=>{if(!passMonth())return '';S.karma++;S.xj=clamp(S.xj+6,0,100);S.stones+=30;return '教學相長，你自己也溫故知新。散修奉上30塊靈石。心境+6。'}},
    {t:'沒空',r:()=>'散修失望地退開。'}]},
  {a:'valley',w:3,lv:[1,2],c:()=>S.flags.garden,t:'老人留下的祖傳藥圃，靈草又長成了。',ch:[
    {t:'採收',r:()=>{const n=rnd(3,5);give('herb',n);let x=`採得凝露草${n}株`;if(Math.random()*100<lk(35)){give('ginseng');x+='，還有一株百年紫參'}return x+'。'}}]},
  {a:'valley',w:2,c:()=>S.flags.oldman?.h===1&&!S.flags.oldman.q&&S.m-S.flags.oldman.m>=36,t:'一個小姑娘找到你：「我叫小蓮。爺爺病得很重，大夫說只有黑霧山脈的火靈芝能救。」',ch:[
    {t:'答應替她找',r:()=>{S.flags.oldman.q=1;S.flags.oldman.qm=S.m;return '小蓮紅著眼眶向你磕頭。你得在兩年內把火靈芝帶回來。'}},
    {t:'愛莫能助',r:()=>{S.flags.oldman.q=-1;return '小蓮咬著嘴唇，轉身跑了。'}}]},
  {a:'valley',w:0,pri:1,c:()=>S.flags.oldman?.q===1&&has('lingzhi'),t:'你帶著火靈芝回到村裡。老人躺在床上，氣若游絲。',ch:[
    {t:'將火靈芝交給小蓮',r:()=>{take('lingzhi');S.flags.oldman.q=2;S.flags.garden=1;S.karma+=2;S.xj=clamp(S.xj+10,0,100);return '三天後，老人能下床了。他把祖傳藥圃的位置告訴你：「往後谷裡的靈草，有你一份。」心境+10。'}},
    {t:'火靈芝留給自己',r:()=>{S.flags.oldman.q=-2;S.karma-=3;S.xj=Math.max(0,S.xj-10);return '你沒有進門。一個月後，村裡辦了喪事。心境−10。'}}]},
  /* ---- 黑霧山脈：新增 ---- */
  {a:'mist',w:3,c:()=>S.flags.oldman?.q===1&&!has('lingzhi'),t:'岩縫中長著一株赤紅的火靈芝，一頭火鱗蜥正盤在旁邊。',ch:[
    {t:()=>win(3),r:()=>{if(fight(3)){give('lingzhi');return '火鱗蜥倒下，你小心摘下火靈芝。'}wound(6);return '火鱗蜥噴出烈焰，你負傷退走。火靈芝還在那裡。'}},
    {t:'先撤，改日再來',r:()=>'你記下了位置。'}]},
  {a:'mist',w:2,lv:[1,2],c:()=>!S.flags.su,t:'一名女散修叫住你：「我叫蘇晚晴，盯上了一條黑風蟒。一人難敵，兩人五五分，如何？」',ch:[
    {t:()=>`聯手（勝算${odds(3)}%）`,ally:{n:'蘇晚晴',v:'祭出飛劍，斬向'},r:()=>{const fate=Math.random()<.65?'alive':'dead';S.flags.su={m:S.m,fate};if(fight(3)){give('core2');S.stones+=50;return (allyHit?'兩人合力斬殺黑風蟒。':'你斬殺了黑風蟒，蘇晚晴在旁掠陣。')+'分完戰利品，蘇晚晴笑著說：「後會有期。」'}wound(6);return '黑風蟒太強，蘇晚晴拼死把你拖出戰場。「欠我一次。」她說。'}},
    {t:'婉拒',r:()=>{S.flags.su={m:S.m,fate:'none'};return '蘇晚晴聳聳肩，獨自往深山去了。'}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.su?.fate==='alive'&&!S.flags.su.d&&S.m-S.flags.su.m>=96&&aliveNpc('su'),t:'蘇晚晴的傳訊符飛到你手中：「古修遺跡深處有一座完整的洞府，敢不敢一起去？」',ch:[
    {t:()=>`同行（勝算${odds(5)}%）`,ally:{n:'蘇晚晴',v:'祭出飛劍，斬向'},r:()=>{S.flags.su.d=1;S.flags.su.ok=1;if(fight(5)){give('fruit');give(S.realm<=1?'zjd':'pei');return `你們破開洞府禁制，分得延壽果與${S.realm<=1?'築基丹':'培元丹'}。蘇晚晴說：「下一次，換你找我。」`}wound(12);return '洞府機關兇險，兩人都帶傷而回，一無所獲。'}},
    {t:'回信婉拒',r:()=>{S.flags.su.d=1;return '你回了信。從此再沒收到她的消息。'}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.su?.fate==='dead'&&!S.flags.su.d&&S.m-S.flags.su.m>=96,t:'坊市裡有人在議論：一個叫蘇晚晴的女散修，死在了古修遺跡深處。',ch:[
    {t:'默然',r:()=>{S.flags.su.d=1;S.xj=Math.max(0,S.xj-10);return '你想起那句「後會有期」。心境−10。'}}]},
  {a:'mist',w:2,lv:[2,2],t:'一頭二階妖狼王帶著狼群，堵住了下山的路。',ch:[
    {t:()=>win(7),r:()=>{if(fight(7)){give('core2',2);return '狼王伏誅，你取得二階妖丹兩枚。'}wound(10);return '狼王兇悍，你負傷殺出重圍。'}},
    {t:()=>`以神識震懾（把握${Math.round(clamp(35+shenshi()*.5,35,95))}%）`,r:()=>{if(Math.random()*100<clamp(35+shenshi()*.5,35,95))return '狼王在你的神識壓迫下低伏耳朵，帶著狼群退入霧中。';wound(4);return '狼王不吃這一套，你挨了一爪才脫身。'}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.oldman?.q===1&&!has('lingzhi')&&S.m-S.flags.oldman.qm>=24,t:'小蓮披著麻衣找到你：「爺爺走了。他走前說，不怪你。」她遞來一本手抄藥經。',ch:[
    {t:'收下藥經',r:()=>{S.flags.oldman.q=-3;S.xj=Math.max(0,S.xj-8);S.ins=(S.ins||0)+5;return '你翻開藥經，裡頭夾著一張紙：「修仙之人，莫忘人間。」心境−8，下次衝關+5%。'}}]},
  /* ---- 古修遺跡：新增 ---- */
  {a:'ruin',w:0,pri:1,c:()=>S.flags.jade===1,t:'懷中的碎玉佩忽然發燙。石壁上浮現的紋路，正好缺了半塊玉佩的形狀。',ch:[
    {t:'把玉佩嵌進去',r:()=>{S.flags.jade=2;give('fruit');give(S.realm<=1?'zjd':'pei');S.ins=(S.ins||0)+5;return `石壁無聲滑開，裡面是一間密室。你取得延壽果、${S.realm<=1?'築基丹':'培元丹'}，又從壁上的刻字中有所領悟（下次衝關+5%）。`}}]},
  {a:'ruin',w:2,lv:[2,2],t:'遺跡深處有一座劍塚，萬劍斜插，劍意森然。',ch:[
    {t:()=>`以神識感應劍意（把握${Math.round(clamp(25+S.wx*4+shenshi()*.25,25,95))}%，有反噬之險）`,r:()=>{if(Math.random()*100<clamp(25+S.wx*4+shenshi()*.25,25,95)){S.ins=(S.ins||0)+10;S.ssB=(S.ssB||0)+3;return '你以神識沉入萬劍殘意七天七夜，若有所得。下次衝關+10%，神識+3。'}S.xj=Math.max(0,S.xj-6);wound(3);backlash();return '劍意反噬，神識刺痛。心境−6。'}},
    {t:'不敢造次',r:()=>'你朝劍塚行了一禮，退了出去。'}]},
  {a:'ruin',w:2,lv:[1,2],t:'一處廢棄陣眼裡，嵌著尚未耗盡的靈石。',ch:[
    {t:'撬下靈石',r:()=>{const n=rnd(50,120);S.stones+=n;if(Math.random()<.3){if(fight(5))return `你撬下${n}塊靈石，順手解決了被驚動的守衛傀儡。`;wound(8);return `你撬下${n}塊靈石，卻驚動了守衛傀儡，帶傷逃出。`}return `你撬下${n}塊靈石。`}},
    {t:'不動為妙',r:()=>'你沒碰陣眼。'}]}
];
