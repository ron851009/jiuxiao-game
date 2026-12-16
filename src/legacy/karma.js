const KEV=[
  /* 善有善報 */
  {a:'any',w:2,c:()=>(S.karma||0)>=5&&kCD('lastBless',12),t:'一隻雪白的靈兔從草叢裡探出頭，朝你點點頭，蹦蹦跳跳地往林子深處跑，跑幾步又回頭等你。',ch:[
    {t:'跟著牠',r:()=>{S.flags.lastBless=S.m;return `靈兔帶你來到一片隱秘的山坳，裡頭長滿了靈草。得${gv('herb',3,5)}、${gv('ginseng',1)}。好像有誰記得你的好。`}}]},
  {a:'any',w:2,c:()=>(S.karma||0)>=5&&kCD('lastBless',12),t:'一群妖獸把你圍在山坳裡，正要撲上來時，林中傳來一聲長嗥——一頭母狼帶著三頭已經長大的狼，擋在了你前面。',ch:[
    {t:'與狼群並肩',r:()=>{S.flags.lastBless=S.m;S.xj=clamp(S.xj+6,0,100);return `妖獸被狼群衝散了。母狼回頭看了你一眼，帶著孩子們消失在林中。你在妖獸逃散的地方撿到${stn(50,120)}。心境+6。`}}]},
  {a:'any',w:2,c:()=>(S.karma||0)>=5&&kCD('lastBless',12),t:'一個背著藥簍的年輕藥商攔住你，激動得說不出話：「恩公！您不記得我了？當年您救過我一命……」',ch:[
    {t:'收下他的謝禮',r:()=>{S.flags.lastBless=S.m;return `他硬是塞給你一包上好的藥材。得${gv('ginseng',2)}、${gv(S.realm>=2?'core2':'core1',1)}。`}}]},
  {a:'any',w:1,c:()=>(S.karma||0)>=5&&kCD('lastBless',12),t:'一位白髮老人攔住你，瞇著眼打量了半天：「你身上有功德之光。來，老夫替你點一點。」',ch:[
    {t:'恭敬受教',r:()=>{S.flags.lastBless=S.m;S.ins=(S.ins||0)+6;return '老人在你眉心一點，一股暖流化開。等你回過神，他已經不見了。下次衝關+6%。\n'+qy(.08)}}]},
  {a:'any',w:1,c:()=>(S.karma||0)>=8&&kCD('lastBless',12),t:'你正趕路，一道金光從雲端落下，在你面前化成一枚溫熱的果子。遠處傳來一聲清越的鶴鳴。',ch:[
    {t:'收下',r:()=>{S.flags.lastBless=S.m;return `善緣深厚，天亦有感。得${gv('fruit',1)}。`}}]},
  /* 惡有惡報 */
  {a:'any',w:2,c:()=>(S.karma||0)<=-5&&kCD('lastBad',8),t:'一名滿臉風霜的漢子攔住去路，雙眼通紅：「你可還記得那年被你見死不救、被你搶過的人？那是我爹。」',ch:[
    {t:()=>win(lvl()+1),r:()=>{S.flags.lastBad=S.m;if(fight(lvl()+1))return '你擊退了他。他倒在地上，沒有求饒，只是一直盯著你。你知道，他還會再來。';wound(10);const n=Math.floor(S.stones/2);S.stones-=n;return `你重傷倒地，${n}塊靈石被奪走。他冷冷地說：「這只是利息。」`}},
    {t:'賠罪（交出三百靈石）',c:()=>S.stones>=300,r:()=>{S.flags.lastBad=S.m;S.stones-=300;S.karma+=2;return '他接過靈石，眼淚掉了下來，什麼也沒說就走了。'}}]},
  {a:'any',w:2,c:()=>(S.karma||0)<=-5&&kCD('lastBad',8),t:'晴空萬里，你頭頂卻忽然聚起一小片烏雲，只罩著你一個人。',ch:[
    {t:'運功硬抗',r:()=>{S.flags.lastBad=S.m;if(Math.random()*100<20+S.gg*4)return '一道天雷劈下，被你硬生生扛住了。烏雲散去，像是天也拿你沒辦法。';wound(8);S.xj=Math.max(0,S.xj-5);return '一道天雷正中天靈蓋，劈得你渾身焦黑。旁人都說，這是報應。心境−5。'}},
    {t:'拔腿就跑',r:()=>{S.flags.lastBad=S.m;wound(4);return '烏雲追著你跑了十里路，最後還是劈了一道下來。'}}]},
  {a:'any',w:2,c:()=>(S.karma||0)<=-5&&kCD('lastBad',8),t:'你踩到一塊鬆動的石板。腳下一空，地面陷了下去——是有人專門為你設下的陷阱，坑底插滿了淬毒的竹刺。',ch:[
    {t:'翻身躍出',r:()=>{S.flags.lastBad=S.m;if(Math.random()*100<30+S.gg*5)return '你在半空中一個翻身，堪堪落在坑邊。坑邊的樹上刻著一行字：「血債血償。」';wound(10);return '竹刺貫穿了你的小腿，毒性順著血脈往上爬。你花了好幾天才把毒逼出來。'}}]},
  {a:'any',w:2,c:()=>(S.karma||0)<=-5&&kCD('lastBad',8),t:'夜裡打坐，你總覺得背後有人在看你。一回頭，是一張張你以為早已忘記的臉。',ch:[
    {t:'強行鎮定心神',r:()=>{S.flags.lastBad=S.m;S.xj=Math.max(0,S.xj-8);S.guilt=3;const nd=Math.random()<.15;if(nd)S.demon=(S.demon||0)+1;return `那些臉一夜沒有散去。心境−8，三個月內修煉速度−15%。${nd?'心底，好像多了點什麼。':''}`}}]},
  {a:'any',w:1,c:()=>(S.karma||0)<=-8&&kCD('lastBad',8),t:'一團黑霧在你面前凝聚成人形，是一個你曾經害死的人。他的怨氣，已經強到能化為厲鬼。',ch:[
    {t:()=>`${win(lvl()+2,'邪')}・有性命之憂`,r:()=>{S.flags.lastBad=S.m;if(fight(lvl()+2,'邪'))return '厲鬼在你劍下散成黑煙。可你知道，你欠下的，不只這一條。';wound(14);if(mortal(.05))return '';return '厲鬼的爪子穿透了你的護體靈光。你拼死逃出，三魂七魄都在發抖。'}}]}
];
