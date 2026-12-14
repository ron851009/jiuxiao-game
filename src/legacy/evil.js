EVENTS.push(
  {a:'any',w:2,c:()=>!isEvil()&&kCD('lastCult',10),foe:'血煞宗弟子',t:'村口傳來尖叫。幾個穿血衣的人正把村民往麻袋裡塞——是血煞宗的人，在抓活人煉血。',ch:[
    {t:()=>`出手救人（勝算${odds(lvl()+1)}%）`,r:()=>{S.flags.lastCult=S.m;if(fight(lvl()+1)){S.karma+=2;S.fame=(S.fame||0)+1;goodDeed();return `血衣人倒了一地。村民跪著謝你。你在他們身上搜出${gv('core2',1)}。名聲+1。`}wound(8);return '你寡不敵眾，負傷退走。'}},
    {t:'這不關我的事',r:()=>{S.flags.lastCult=S.m;IG();return '你走開了。身後的尖叫聲停得很突然。'}}]},
  {a:'any',w:2,c:()=>!isEvil()&&kCD('lastCult',10),t:'一個面色蒼白的書生攔住你，壓低聲音：「道友，噬魂教收人。入了教，功法、丹藥、靈石，要什麼有什麼。」',ch:[
    {t:'聽他說下去',r:()=>{S.flags.lastCult=S.m;return '他塞給你一張紙條，上面寫著噬魂教分壇的暗號。（宗門頁可以拜入噬魂教）'}},
    {t:'一掌把他打走',r:()=>{S.flags.lastCult=S.m;S.karma++;return '書生化作一縷黑煙逃了。'}}]},
  {a:'any',w:1,c:()=>!isEvil()&&kCD('lastCult',10),foe:'邪修',t:'山谷裡燃著一座祭壇，七個凡人被綁在柱子上。祭壇中央，一個邪修正在念咒。',ch:[
    {t:()=>`打斷儀式（勝算${odds(lvl()+2)}%）`,r:()=>{S.flags.lastCult=S.m;if(fight(lvl()+2)){S.karma+=3;S.fame=(S.fame||0)+2;goodDeed();return `祭壇崩塌，七個人都活了下來。你從邪修身上找到${gv('star',1)}。名聲+2。`}wound(10);return '邪修的咒術太強，你重傷退走。'}},
    {t:'悄悄離開',r:()=>{S.flags.lastCult=S.m;IG();return '你離開時，祭壇的火光照亮了半邊天。'}}],d:3},
  {a:'any',w:3,c:()=>isEvil()&&kCD('lastPurge',12),foe:'正道修士',t:'一隊正道修士攔住你：「邪教妖人，今日替天行道！」',ch:[
    {t:()=>win(lvl()+1),r:()=>{S.flags.lastPurge=S.m;if(fight(lvl()+1))return `正道修士敗退，丟下${gv('core2',1)}。`;wound(10);return '你重傷遁走。'}},
    {t:'遁走',r:()=>{S.flags.lastPurge=S.m;if(chk(40+S.gg*4))return '你甩開了他們。';wound(5);return '你挨了一劍才逃掉。'}}]}
);
