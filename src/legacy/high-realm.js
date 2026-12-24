EVENTS.push(
  {a:'valley',w:2.2,c:()=>S.realm>=2,t:'你在百草谷深處採藥時，察覺一處長滿青苔的岩壁後方靈氣異動——竟是一座前代丹修坐化的「藥王殘洞」，洞口還留著半殘的防護陣紋。',ch:[
    {t:'以陣道拆解殘陣（無傷開啟）',c:()=>zhenLv()>=1,r:()=>{zInit().xp+=2;give('ginseng',2);give('lingzhi');return '你循著陣眼拆解殘陣，洞門無聲滑開。裡面採得百年紫參二株、火靈芝一株！'+fieldReward('fang')}},
    {t:()=>win(4),r:()=>{if(fight(4)){give('ginseng',2);give('lingzhi');return '你強行破開石門並斬退守護毒蟲，在洞中採得百年紫參二株與火靈芝一株。'}wound(6);return '殘陣與毒氣齊發，你被震傷退回。'}},
    {t:'記下位置，改日再來',r:()=>'你斂息退開，免去一場無謂風險。'}
  ]},
  {a:'mist',w:2.2,c:()=>S.realm>=3,t:'黑霧山脈深處忽起腥風，林木俯伏——一頭三階妖王正率獸巡山，妖氣直逼而來！',ch:[
    {t:()=>win(7),r:()=>{if(fight(7)){give('core3');give('star');return '一番激戰後你斬退三階妖王，奪得三階妖丹與星辰砂各一枚！'}wound(14);return '妖王威壓如山，你吐血遁走。'}},
    {t:'藉機關木鳶／隱匿陣無傷脫身',c:()=>hasMount('muyuan')||has('zp4'),r:()=>{if(!hasMount('muyuan')&&has('zp4'))take('zp4');return '你催動法門斂去氣息遠遁，妖王巡過林梢卻未曾察覺。'}},
    {t:'屏息伏地賭牠沒看見',r:()=>{if(chk(45+S.gg*3))return '你死死壓住靈力波動，妖王自頭頂掠過，有驚無險。';wound(10);return '一縷靈氣外洩，被妖王餘波掃中！'}}
  ]},
  {a:'ruin',w:2.2,c:()=>S.realm>=4&&S.m>=(S.flags?.voidHallCD||0),t:'重訪古修遺跡深處時，空間驟然扭曲，現出一座半懸於裂縫中的「虛空殘殿」，殿內石台上放著奇珍。',ch:[
    {t:'以玉符胚穩住裂縫（耗玉符胚×1）',c:()=>has('fz3'),r:()=>{S.flags.voidHallCD=S.m+600;take('fz3');give('meteor',2);give('fruit');return '玉符胚化作清光定住裂縫，你從容取走星隕鐵二塊與延壽果一枚。'}},
    {t:'強行探手奪寶（風險極高）',r:()=>{S.flags.voidHallCD=S.m+600;if(chk(40+S.wx*4)){give('meteor');give('fruit');return '你在裂縫合攏前搶出星隕鐵與延壽果！'}wound(16);return '空間亂流撕裂護體靈光，你負傷抽身。'}},
    {t:'太過凶險，轉身退去',r:()=>'面對虛空裂縫，你選擇明哲保身。'}
  ]}
);
