const BEV=[
  {a:'beast',w:4,t:'一群赤目妖猿從樹冠撲下，每一頭都有三階的氣息。',ch:[
    {t:()=>win(11),r:()=>{if(fight(11)){const g=rnd(100,250);give('core3');S.stones+=g;return `妖猿四散，你取得三階妖丹一枚，又在猿窟找到${g}塊靈石。`}wound(12);return '猿群圍攻，你負傷殺出。'}},
    {t:'遁走',r:()=>{if(Math.random()*100<50+S.gg*4)return '你化作一道遁光脫身。';wound(6);return '遁走時被猿爪撕開一道血口。'}}]},
  {a:'beast',w:2,t:'金翅雕王盤旋在山巔，翼展遮天。牠是萬妖嶺的一方妖王。',ch:[
    {t:()=>`${win(13)}・有性命之憂`,r:()=>{if(fight(13)){give('core3',2);give('lotus');return '一場死戰，雕王墜落。你取得三階妖丹兩枚，又從牠巢中得到一株千年雪蓮。'}wound(18);if(mortal(.15))return '';return '雕王一爪貫胸，你重傷逃回。'}},
    {t:'避其鋒芒',r:()=>'你伏在岩下，直到雕王的影子遠去。'}]},
  {a:'beast',w:3,t:'絕壁上開著一株千年雪蓮，崖底盤著一條冰蛟。',ch:[
    {t:()=>win(12),r:()=>{if(fight(12)){give('lotus');give('core3');return '冰蛟伏誅，雪蓮到手，另得三階妖丹一枚。'}wound(12);return '冰蛟寒氣入骨，你負傷而退。'}},
    {t:'攀崖暗取',r:()=>{if(Math.random()*100<lk(30+S.gg*5)){give('lotus');return '你貼著絕壁攀上去，冰蛟始終沒有察覺。得到千年雪蓮×1。'}wound(8);return '腳下一滑，驚動冰蛟，負傷逃走。'}}]},
  {a:'beast',w:2,t:'一名狐族女子攔住你：「我族幼崽從未傷人，求仙師高抬貴手。」她身後躲著幾隻小狐。',ch:[
    {t:'放她們走',r:()=>{S.karma+=2;if(Math.random()*100<lk(50)){give('star');return '狐女留下一撮星辰砂作為謝禮，帶著幼崽隱入山林。'}return '狐女深深一拜，帶著幼崽隱入山林。'}},
    {t:'斬妖除魔',r:()=>{give('core3',2);S.karma-=3;S.xj=Math.max(0,S.xj-8);return '你取得三階妖丹兩枚。小狐的哭聲，你很久都忘不掉。心境−8。'}}]},
  {a:'beast',w:2,t:'山坳裡藏著一座妖市，化形妖修與散修在此私下交易。',ch:[
    {t:'以兩枚三階妖丹換一株千年雪蓮',c:()=>has('core3',2),r:()=>{take('core3',2);give('lotus');return '交易完成。'}},
    {t:'花800靈石買一份星辰砂',c:()=>S.stones>=800,r:()=>{S.stones-=800;give('star');return '你買下了一小瓶星辰砂。'}},
    {t:'看看就走',r:()=>'妖市的東西太貴了。'}]},
  {a:'beast',w:2,t:'山洞裡坐著一具金丹修士的遺骸，儲物戒還戴在手上。',ch:[
    {t:'收殮遺骸',r:()=>{S.karma++;S.xj=clamp(S.xj+8,0,100);return '你將他葬在洞外。心境+8。'}},
    {t:'取下儲物戒',r:()=>{S.stones+=600;give('nyd');S.xj=Math.max(0,S.xj-5);return '儲物戒裡有600塊靈石和一枚凝元丹。心境−5。'}}]},
  {a:'lake',w:3,t:'湖底沉著點點星光，是墜星湖特有的星辰砂。',ch:[
    {t:'潛下去採集',r:()=>{const n=rnd(1,2);give('star',n);return `採得星辰砂${n}份。`}}]},
  {a:'lake',w:2,t:'夜裡湖面平靜如鏡，倒映著整條星河。',ch:[
    {t:'對湖參悟',r:()=>{if(Math.random()<.3+S.wx*.05){S.ins=(S.ins||0)+15;return '你看見星河在湖中流轉，也看見了自己的道。下次衝關+15%。'}S.xj=clamp(S.xj+5,0,100);return '星河很美，但你什麼也沒悟到。心境+5。'}}]},
  {a:'lake',w:2,t:'一頭星紋玄龜從湖心浮起，龜甲上的星紋緩緩轉動。牠是秘境的守護獸。',ch:[
    {t:()=>`${win(lvl()+1)}・有性命之憂`,r:()=>{if(fight(lvl()+1)){give('core3');S.stones+=500;return '玄龜沉入湖底，留下一枚三階妖丹與500塊靈石。'}wound(15);if(mortal(.1))return '';return '玄龜一擊震碎你的護體靈光，你重傷遁走。'}},
    {t:'退開',r:()=>'玄龜沒有追來。'}]},
  {a:'lake',w:1,c:()=>!S.flags.starArt,t:'湖畔立著一塊石碑，刻著一部功法：《星衍訣》。字跡在月光下若隱若現。',ch:[
    {t:'參悟石碑',r:()=>{if(Math.random()<.3+S.wx*.05){S.flags.starArt=1;learnGf('xingyan');return '你將二階功法《星衍訣》刻進了心裡。可在功法頁改修。'}S.xj=Math.max(0,S.xj-5);return '字跡太淡，你看得頭昏眼花。心境−5。'}}]},
  {a:'lake',w:2,t:'一座寶箱半埋在湖岸，兩名散修已經為它打了起來。',ch:[
    {t:()=>`加入爭奪（勝算${odds(lvl())}%）`,r:()=>{if(fight(lvl())){const n=rnd(300,800);S.stones+=n;let x=`你奪下寶箱，裡面有${n}塊靈石`;if(Math.random()<.3){give('fruit');x+='和一枚延壽果'}return x+'。'}wound(10);return '兩人聯手對付你，你負傷而退。'}},
    {t:'讓給他們',r:()=>{S.karma++;return '你轉身走了。'}}]},
  {a:'lake',w:1,t:'湖邊的草葉上凝著星露，傳說能延人壽元。',ch:[
    {t:'收集星露服下',r:()=>{S.lifeB=(S.lifeB||0)+10;return `壽元+10年，增至${life()}年。`}}]},
  /* 連續劇情的新篇章 */
  {a:'*',w:0,pri:1,c:()=>S.flags.lin?.s==='saved'&&S.flags.linDone&&!S.flags.lin2&&S.realm>=3&&aliveNpc('lin'),t:'林玄風也結了丹，特地趕來賀你：「當年山林裡那一救，林某記了一輩子。」',ch:[
    {t:'與他共飲',r:()=>{S.flags.lin2=1;give('nyd',2);S.xj=clamp(S.xj+8,0,100);return '兩個金丹修士喝得酩酊大醉。他留下兩枚凝元丹。心境+8。'}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.lin?.s==='robbed'&&S.flags.linDone&&!S.flags.lin2&&S.realm>=3&&aliveNpc('lin'),t:'一名年輕修士找到你：「家師林玄風壽元將盡，臨終前想見您一面。」',ch:[
    {t:'去見他',r:()=>{S.flags.lin2=1;S.karma+=2;S.xj=clamp(S.xj+5,0,100);return '病榻上的林玄風笑了笑：「那個儲物袋，就當我送你的。」三天後，他走了。心境+5。'}},
    {t:'不去',r:()=>{S.flags.lin2=1;return '你沒有去。這段因果，就這樣斷了。'}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.su?.ok&&!S.flags.su2&&S.realm>=3&&aliveNpc('su'),t:'蘇晚晴開了一座「晚晴閣」，專做散修生意。她親自來請你喝茶：「我說過，下一次換你找我。結果還是我找你。」',ch:[
    {t:'赴約',r:()=>{S.flags.su2=1;give('dhd');give('star');return '她送你一枚定魂丹和一份星辰砂：「衝元嬰時用得上。別死了。」'}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.oldman?.q===2&&!S.flags.lian2&&S.realm>=2&&aliveNpc('lian'),t:'小蓮長大了，已是清河一帶有名的丹師。她特地來找你：「爺爺說，藥圃的靈草有你一份，丹道也該有你一份。」',ch:[
    {t:'向她請教丹道',r:()=>{S.flags.lian2=1;S.alch.xp+=15;return `小蓮手把手教了你三天。丹道經驗+15，現為${ATITLE[alchLv()]}。`}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.oldman?.q===-3&&!S.flags.lian2&&S.realm>=2&&aliveNpc('lian'),t:'小蓮已嫁人生子。她帶著孩子來找你，一起去爺爺墳前上香。',ch:[
    {t:'同去',r:()=>{S.flags.lian2=1;S.xj=clamp(S.xj+6,0,100);S.ins=(S.ins||0)+3;return '孩子問你為什麼不會老。你答不上來。心境+6，下次衝關+3%。'}}]}
];
