for(const a of ['mist','ruin']){
  EVENTS.push({a,w:1.8,c:()=>S.realm>=2&&(S.karma||0)<=-4,foe:'心魔幻影',t:'荒野霧氣驟寒，一道模糊卻眼熟的血色虛影擋在路中——那是過往因你奪寶或見死不救而積鬱的惡念心魔化身！',ch:[
    {t:()=>win(lvl()+1),r:()=>{if(fight(lvl()+1)){if((S.demon||0)>0)S.demon--;S.xj=clamp(S.xj+3,0,100);return '你一劍斬散心魔幻影，道心頓輕！心境+3。'}wound(8);S.xj=Math.max(0,S.xj-8);return '幻影反噬入腦，你氣血翻湧、心境大損。'}},
    {t:'強行穩住心神繞道而行',r:()=>{S.xj=Math.max(0,S.xj-5);return '你默念清心訣硬撐著避開幻影，心境−5。'}}
  ]});
}
EVENTS.push({a:'lake',w:2.6,c:()=>inSect()&&S.flags?.dbRival&&S.flags.dbRival.sid===sid0()&&!(S.flags.dbRival.n==='韓烈'&&NPC.han?.dead?.()),foe:'奪寶散修',get t(){return `墜星湖岸邊一處靈寶光柱沖天，幾名散修正在爭搶。忽見一道熟悉身影落在你身側——竟是昔日宗門大比交手過的${S?.flags?.dbRival?.n||'同門勁敵'}！「道友別來無恙，不如聯手退敵，寶物平分如何？」`},ch:[
  {t:()=>`與同門聯手退敵（勝算${odds(Math.max(1,lvl()-1))}%）`,ally:{n:()=>S.flags.dbRival?.n||'同門勁敵',v:'劍光一閃，刺向'},r:()=>{const rn=S.flags.dbRival?.n||'同門勁敵';delete S.flags.dbRival;if(fight(Math.max(1,lvl()-1))){give('meteor');give('fruit');S.xj=clamp(S.xj+4,0,100);return `${allyHit?`你與${rn}默契合擊，輕易擊退散修！`:`你擊退散修，${rn}在旁接應。`}兩人依約平分戰利品，你得星隕鐵一塊、延壽果一枚。`}wound(6);return '敵眾我寡，你們各自突圍而去。'}},
  {t:'拱手謝絕，各自尋寶',r:()=>{delete S.flags.dbRival;return '對方含笑點頭，轉身掠向湖心深處。'}}
]});
for(const a of ['mist','ruin']){
  EVENTS.push({a,w:2.0,c:()=>S.flags?.lin?.s==='robbed'&&!S.flags.linAvenged&&!S.flags.linDone&&aliveNpc('lin')&&S.realm>=2,foe:'林玄風',t:'一道凌厲劍光攔住去路，來人竟是當年你在黑霧山脈奪走儲物袋的林玄風！他修為已大進，目光冰冷：「昔日落難之辱，今日正好一併清算！」',ch:[
    {t:()=>win(lvl()+2),r:()=>{if(fight(lvl()+2)){S.flags.linAvenged=1;S.flags.linDone=1;S.stones+=260;give('star');return '激戰之下你再度壓制林玄風，他吐血遠遁，再不敢尋仇。你取得其遺落的靈石 260 與星辰砂一枚！'}wound(10);S.stones=Math.max(0,S.stones-100);return '你落入下風，負傷突圍，慌亂中遺失 100 靈石。'}},
    {t:'賠償 200 靈石了結舊怨',c:()=>S.stones>=200,r:()=>{S.stones-=200;S.flags.linAvenged=1;S.flags.linDone=1;S.karma=(S.karma||0)+1;S.xj=clamp(S.xj+4,0,100);return '林玄風沉默片刻，收下靈石收劍入鞘：「從此兩不相欠。」因果+1、心境+4。'}}
  ]});
}
for(const a of ['valley','mist']){
  EVENTS.push({a,w:1.8,c:()=>inSect()&&S.realm>=1&&!S.flags?.dbIntel,get t(){return `山道旁，一名身穿${S&&inSect()&&SECTS[sid0()]?SECTS[sid0()].n:'本宗'}服飾的同門弟子靠在樹下調息，袖口染血。見你走近，連忙拱手求援。`},ch:[
    {t:'施以援手並護送一程',r:()=>{S.flags.dbIntel=1;S.karma=(S.karma||0)+1;const g=gain(40);const hint=masterCrisis()?'對方臨別時還低聲提醒：「近來聽聞師尊閉關處靈氣不穩，師兄／師姐回宗後務必多加留意！」':'';return `你助同門穩住傷勢，對方感激不盡，私下告知你下屆宗門大比種子對手的招式破綻（下屆大比首戰佔得先機）！${g}${hint}`}},
    {t:'點頭致意，繼續趕路',r:()=>'你匆匆離去，未作停留。'}
  ]});
}
