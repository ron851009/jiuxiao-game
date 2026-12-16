EVENTS.push(
  {a:'any',w:3,c:()=>(S.fame||0)<=-5&&S.m-(S.flags.lastHunt??-99)>=24,t:'三名白衣修士攔住你的去路，領頭的冷聲道：「你的惡行，我們都聽說了。今日替天行道。」',ch:[
    {t:()=>win(lvl()+1),r:()=>{S.flags.lastHunt=S.m;if(fight(lvl()+1)){S.stones+=rnd(60,150);return '三人敗走，留下一地法器殘片和幾袋靈石。你的惡名，更響了。'}wound(10);return '你寡不敵眾，重傷遁走。'}},
    {t:'認錯賠罪（交出200靈石）',c:()=>S.stones>=200,r:()=>{S.flags.lastHunt=S.m;S.stones-=200;S.fame+=2;S.karma++;return '你低頭認錯，交出靈石。領頭的修士看了你很久，說：「好自為之。」名聲+2。'}}]},
  {a:'any',w:2,c:()=>(S.fame||0)<=-5&&!S.flags.dark,t:'一個披著黑袍的散修從陰影裡走出來，笑得很和氣：「道友的事蹟，在我們這邊可是很受推崇的。」他遞來一卷血紅色的功法。',ch:[
    {t:'收下',r:()=>{S.flags.dark=1;learnGf('xuesha');S.karma-=2;return '玄階功法《血煞功》：修煉極快、戰力強，但運轉逆行，修了它，突破更難，心魔也更凶。可在功法頁改修。'}},
    {t:'拒絕',r:()=>{S.flags.dark=-1;S.xj=clamp(S.xj+3,0,100);return '黑袍人也不惱，笑著退回陰影裡：「道友想通了，隨時來找我們。」心境+3。'}}]},
  {a:'any',w:3,c:()=>(S.fame||0)>=15&&S.m-(S.flags.lastChal??-99)>=24,t:'一名背劍的年輕修士在你面前站定，抱拳道：「久仰大名，特來討教！」圍觀的人越聚越多。',ch:[
    {t:()=>`應戰（勝算${odds(lvl())}%）`,r:()=>{S.flags.lastChal=S.m;if(fight(lvl())){S.fame++;S.stones+=qRew(80);return '你點到為止，對方心服口服，留下彩頭。圍觀眾人喝彩不斷。名聲+1。'}S.fame-=2;wound(6);return '你一招落敗。消息比風跑得還快。名聲−2。'}},
    {t:'婉拒',r:()=>{S.flags.lastChal=S.m;S.fame--;return '「原來是浪得虛名。」年輕修士冷笑而去。名聲−1。'}}]},
  {a:'tour',w:0,pri:1,c:()=>(S.fame||0)>=15&&!S.flags.sectInvite&&!inSect()&&!S.flags.evil&&!(S.flags.traitor===1&&S.flags.trSect==='qingyun')&&!S.flags.ban?.qingyun,t:'一位青雲宗的長老親自登門：「道友俠名遠播，本宗願以客卿長老之位相邀。」他身後的弟子捧著一個錦盒。',ch:[
    {t:'收下見面禮，容後再議',r:()=>{S.flags.sectInvite=1;give(S.realm<=2?'zjd':'nyd');S.stones+=300;return `長老笑著留下錦盒：裡面是${S.realm<=2?'一枚築基丹':'一枚凝元丹'}和三百靈石。「宗門的大門，隨時為道友敞開。」（可在「宗門・書院」以客卿長老身分加入）`}}]}
);
