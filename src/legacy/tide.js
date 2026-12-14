EVENTS.push(
  {a:'any',w:5,c:moOn,foe:'魔物',el:'邪',d:3,t:'地面裂開，一群渾身冒著黑氣的魔物爬了出來，朝最近的村子湧去。',ch:[
    {t:()=>`擋住牠們（勝算${odds(lvl()+1,'邪')}%）`,r:()=>{if(fight(lvl()+1,'邪')){S.karma++;S.fame=(S.fame||0)+1;S.mo.def=(S.mo.def||0)+1;awaken('pomo',.05);return `魔物散成黑煙，留下${gv('mojing',1,2)}。村民們跪在路邊。名聲+1。`}wound(8);return '魔物太多，你負傷退走。那個村子……沒能保住。'}},
    {t:'帶村民撤走',r:()=>{S.karma++;goodDeed();return '你帶著村民翻過了兩座山。身後，村子燒了一整夜。'+XJ(-2)}}]},
  {a:'any',w:3,c:moOn,t:'一座小城的城門緊閉，城頭上的守軍向你喊話：「仙師！城裡還有三千人，求你助我們守三天！」',ch:[
    {t:()=>`登城死守三天（勝算${odds(lvl()+2,'邪')}%）`,r:()=>{if(!passDays(3))return '';if(fight(lvl()+2,'邪')){S.karma+=2;S.fame=(S.fame||0)+2;S.mo.def=(S.mo.def||0)+2;return `三天後魔物退了。全城百姓為你立了生祠。得${gv('mojing',2,3)}。名聲+2。`}wound(12);return '你重傷被抬下城頭，但你拖住了魔物，援軍趕到了。'}},
    {t:'愛莫能助',r:()=>{IG();return '你走了。三天後，你聽說那座城沒了。'}}]},
  {a:'any',w:2,c:moOn,t:'魔潮過後的廢墟裡，你撿到一塊還在發燙的魔晶，旁邊是一具守城士兵的屍體。',ch:[{t:'收起魔晶，替他收屍',r:()=>{S.karma++;return `得${gv('mojing',1)}。`}}]},
  {a:'any',w:0,pri:1,c:()=>moOn()&&!S.mo.boss&&S.m>=S.mo.end-8&&S.realm>=2,foe:'九幽魔將',el:'邪',d:4,t:'裂口中央，一個三丈高的魔將踏出地面。牠所到之處，草木成灰。各宗門的修士都在往後退。',ch:[
    {t:()=>`迎戰魔將（勝算${odds(lvl()+3,'邪')}%・有性命之憂）`,r:()=>{if(fight(lvl()+3,'邪')){S.mo.boss=1;S.karma+=3;S.fame=(S.fame||0)+3;S.flags.slayMo=1;awaken('pomo',.6);give('star',2);give('fruit');return '魔將轟然倒下，裂口開始合攏。九霄上下都在傳頌你的名字。得星辰砂×2、延壽果。名聲+3。'}wound(20);if(mortal(.12))return '';return '你被魔將一掌拍飛，重傷遁走。'}},
    {t:'退走',r:()=>'你退了。總會有別人去的……吧。'}]}
);
for(const [n,k] of [['帶隊清剿城外的魔物',1],['護送百姓撤離魔潮',0],['修補被魔物衝破的護山陣',0],['深入裂口偵察',2],['獵殺一頭魔化的妖王',2]])
  EVENTS.push({a:'sect',w:.6,gen:1,c:()=>inSect()&&!isEvil()&&moOn(),d:3,foe:'魔物',el:'邪',t:`魔潮告急，宗門下令：${n}。`,ch:[{t:()=>win(lvl()+k,'邪'),r:()=>{if(fight(lvl()+k,'邪')){if(S.mo)S.mo.def=(S.mo.def||0)+1;return `任務完成，得${gv('mojing',1,2)}。`+gain(40+k*15)};wound(6);return '你負傷而回。'+gain(8)}}]});
