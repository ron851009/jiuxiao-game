/* V17.6.22：江湖委託板第一批（12 種骨架＋13 件手寫，2026-12-18 定稿「江湖委託第一批處理文」）
   主畫面第一行改成「閉關／委託板／下一步」。每月 5 張、五格上限、接單鎖價、完成不重出、下一步只指路不發獎。 */
const WT_SLOTS=[null,[20,22,23,27,40],[59,66,70,78,117],[171,194,205,228,342],[450,510,540,600,900],[1080,1224,1296,1440,2160],[2250,2550,2700,3000,4500]];
const WT_LOC={home:'青石村',east:'清河渡口',north:'邊城荒村',valley:'百草谷',mist:'黑霧山脈',ruin:'古修遺跡',beast:'萬妖嶺'};
/* 各境界路線：t＝常用路線（下山遊歷的地點、委託人），x＝歷練路線（外出歷練的地點、委託人、會遇到的敵人） */
const WT_ROUTE={
  1:{t:['home','村裡的老郎中'],x:['valley','老藥農','花斑蛇']},
  2:{t:['east','鏢局的老鏢師'],x:['mist','山裡的獵戶','赤練蛇妖']},
  3:{t:['north','退伍的老兵'],x:['ruin','考據古蹟的老學究','石麒麟']},
  4:{t:['east','江上的船家'],x:['beast','妖市的狐族商人','冰魄雪狼']},
  5:{t:['home','村長'],x:['beast','老樹精','黑熊妖王']},
  6:{t:['north','逃難的鐵匠'],x:['ruin','收破爛的貨郎','魔修殘魂']}
};
/* 修復百藝「部分靈石＋材料」：各境界的材料與估值（估值從該格報酬先扣） */
const WT_MAT={1:['ink',8],2:['herb',13],3:['core1',39],4:['ginseng',125],5:['core2',140],6:['core2',140]};
/* 每境界、每種骨架各自走哪條路線（t＝常用路線、x＝歷練路線），依內容與委託人綁定，卡面與入口一致 */
const WT_RT={1:'xtttttttxxtt',2:'xxtxxtxtxxxt',3:'xxtxxtxtxxxt',4:'xxtxtxxtxxxt',5:'xxtxxtxtxxxx',6:'xxtxxxxtxxxt'};
/* 12 種骨架：k＝做法；d＝六個境界各自的內容（定稿表格） */
const WT_SK=[
  {n:'採集',r:'x',k:'gather',d:['取凝露草 1 株','取寒鐵樣礦 1 份','拓碑 1 張','取赤銅樣礦 1 份','拾祭壇落枝 1 束','拓殘陣碑紋 1 張']},
  {n:'護送',r:'x',k:'escort',d:['引藥車回村','送獵戶出霧','送拓片出遺跡','護送藥箱','帶採集隊撤回','護送修復隊撤回']},
  {n:'緝拿',r:'t',k:'catch',d:['攔偷藥人','攔冒領貨箱的人','查冒領撫卹者','查換船契者','查私吞井料的管事','查盜賣爐料的人']},
  {n:'修復百藝',r:'t',k:'fix',d:['修委託藥鋤','修獵戶提燈','補拓碑架','修避寒掛燈','修祭壇風鈴','修測陣盤']},
  {n:'調查',r:'t',k:'probe',d:['查藥箱短少','查空營地足印','辨拓片遭調包','查兩箱貨的錯簽','辨祭壇破損原由','找出失準陣眼']},
  {n:'談判',r:'t',k:'talk',d:['談曬藥地共用','談碼頭交貨先後','談流民倉輪用','談礦路輪行','談修井用水','談遺跡通道輪用']},
  {n:'護法',r:'t',k:'ward',d:['替郎中守藥爐','護獵戶療傷','守學究拓碑','守商人施避寒術','守老樹精療傷','守貨郎封存陣片']},
  {n:'跑腿交付',r:'t',k:'carry',d:['藥單交老郎中','封貨單交老鏢師','尋人信交老兵','船單交船家','井繩清單交村長','修爐工單交鐵匠']},
  {n:'除妖',r:'x',k:'slay',d:['驅走藥田的花斑蛇','清礦口的赤練蛇妖','擊退碑旁的石麒麟','擊退雪線的冰魄雪狼','擊退攔路的黑熊妖王','驅散陣邊的魔修殘魂']},
  {n:'尋人',r:'x',k:'seek',d:['找採藥學徒','找走失的獵戶助手','找抄碑人','找迷路的商隊跑腿','找失聯的採枝工','找失聯的修陣學徒']},
  {n:'守衛',r:'t',k:'guard',d:['守曬藥架','守霧外路標','守拓片存放處','守雪線貨棧','守祭壇留言處','守封陣路標']},
  {n:'交易斡旋',r:'t',k:'trade',d:['新草換乾藥','鏢隊併貨','舊鐵換工具','兩船交換艙位','祭壇修材互換','修爐零件互換']}
];
/* 15 件手寫委託（短名＝下一步大字） */
// 第二輪清冊序號固定。報價按格封頂，選項依序是做法、結果、報酬成數、名聲、因果。
const WT_CASES={};
function wtCase(id,t,loc,kind,n,c,o,choices,opts={}){
  WT_CASES['j'+id]={t,loc,kind,n,c,o,choices,s:n,hw:1,...opts};
}
wtCase(76,2,'east','rescue','渡口救人','渡船船主',
  '清河漲水，送貨的少年掉進河裡，抓著漂浮的木匣不敢鬆手。腳上的舊纜繞在廢樁上，越繃越緊，把他往橋墩拖。岸上有人拿著長繩。船主正拉住船尾，怕船一鬆就撞上橋墩。',
  [['讓岸上拋繩穩住人，再慢慢放鬆樁上的纜','少年抓穩繩子，你才鬆纜。眾人把他拉上岸、剪掉殘纜。他嗆了幾口水，腳踝要養幾天。船貨無損。'],
   ['下水托住少年，解開腳上的舊纜','你在他撞上橋墩前便解開纜繩。少年只擦破了皮。你裹著船主的棉襖，喝了兩碗熱湯才緩過來。'],
   ['接手船尾纜，請船主靠船割纜','船主一刀割斷舊纜，把人抱上船。少年無恙，船舷卻擦上橋墩，船主得賠那幾箱泡水的貨。'],
   ['先搬貨上岸，喊人留意下游','貨保住了，少年卻被急流沖走。漁夫在下游救起了他，請大夫來治嗆水和腳傷。',8]],
  {slot:3,fixed:78,tip:'救回少年領全額，先搬貨領八成。交付時可用 39 靈石換神行符。'});
wtCase(87,5,'beast','judge','山林放生','山腳的獵戶',
  '萬妖嶺山腳，獵戶解開套索，捧出一隻跛腳小獸。後腿的舊傷已結痂，牠能覓食，卻跑不過盤旋的鷹。短密的腳印在背風石洞前來回交疊，洞口有絨毛和乾草窩。通往河岸的淺印只有一行，到水邊便斷了。',
  [['放回背風石洞','小獸鑽進草窩。後來獵戶捎來口信，洞口又有了新腳印，他也把附近的套索全拆了。',10,0,1],
   ['放進河岸草叢','小獸聽見鷹叫，受驚竄入草叢。獵戶沿岸尋了很久，再沒找到牠。',8],
   ['交給村長暫養','村長後來告訴你，小獸兩日不進食。第三天清早，他和獵戶把牠送回了背風石洞。',8]],
  {slot:2,fixed:1296,tip:'看足跡找回原窩領全額，另兩種安置領八成。回報不另耗時。'});
wtCase(50,5,'home','guard','送村老就醫','青石村村長',
  '村老高燒不退，郎中催你送他去鄰鎮：「心脈還穩，顛不得，也拖不得太久。」山道兩個時辰能到，有段碎石坡。官道平坦，有茶棚換水，走三個半時辰多半得敲門求宿，天亮才有大夫。',
  [['走山道','車輪剛壓上碎石，村老的手就從扶手上滑下來。日頭快落山了，車夫回頭等你拿主意。',[
    ['下車攙他慢慢過坡','你讓車夫先把空車趕下坡。醫館收治時村老還清醒，能親口向藥童說明病情。'],
    ['不減速，趕在關門前抵達','車子猛地一顛，村老昏厥。等你們停車穩住他，醫館已關門。藥童聽見急促的敲門聲，趕來收治留宿。',8]]],
   ['走官道，沿途換水','村老在茶棚喝了水。當晚你敲開醫館側門，陪他熬過一夜。天剛亮大夫便來診治，燒終於慢慢退了。']],
  {slot:3,tip:'平穩送達領全額，顛簸加重領八成。接單時可從實得報酬扣 188 換兩顆回春丹。'});
wtCase(66,6,'north','talk','談難民安置','邊城村正',
  '荒村外有三十戶人家要過冬。村井只夠多供十二戶，開儲水窖還能供十二戶一個月，但村民得省著過冬。營地山泉只夠六戶喝一個月。牧戶肯讓荒地，條件是留下遷牧的路。難民代表要一塊能下種的地。',
  [['留牧道、開窖，分批劃地','二十四戶先入村，十二戶用井、十二戶用窖。六戶留營靠泉水。村正排班取水，村裡出工具，兩邊一起挖井。你在首月配水表上作證，水源未定前不再遷入。',10,1],
   ['只借棚舍一季，不開窖','十二戶住牧棚、飲井水，六戶留營靠山泉度過首月，另十二戶投親。泉水一乾就得再遷，地也得另談。',8],
   ['讓出兩成報酬雇匠打井','牧戶借地一季。十二戶用村井，六戶留營靠泉水輪工，另十二戶投親。你留下的錢買了井圈、請了工匠。新井若出水，先接營地六戶。',8,0,1]],
  {slot:3,tip:'談妥劃地開窖領全額，暫借或出資打井領八成。'});
function wtCaseEvent(a,d){
  const menu=a.path!=null?d.choices[a.path]:null;
  const choices=menu?menu[2]:d.choices;
  return {id:'wt_'+a.k,fixedReward:true,t:menu?menu[1]:d.o,ch:choices.map(([t,result,rate=10,f=0,y=0],i)=>{
    const active=()=>wtAccOf(a.k)===a&&!a.st&&S.m<a.m0+2;
    if(Array.isArray(rate))return {t,c:active,wtNext:()=>{if(!active())return;a.path=i;curEv=wtCaseEvent(a,d);save();renderEvent()}};
    const amount=Math.round(a.amt*rate/10)-(a.med?188:0);
    return {t:t+(rate===0?'（委託失效）':rate===8?'（八成）':''),r:()=>{
      if(!active())return '';
      if(!rate){wtFail(a.k);return result+'\n委託失效，沒有報酬。'}
      wtDone(a.k,amount);
      a.answer=i;
      if(f)S.fame=(S.fame||0)+f;
      if(y)S.karma=(S.karma||0)+y;
      const delta=(name,num)=>num?'　'+name+(num>0?'+':'')+num:'';
      return result+delta('名聲',f)+delta('因果',y)+'\n回委託板交付可領'+wtPrize(a)+'。';
    }};
  })};
}

const WT_HW={
  h1:{t:1,n:'藥鋪採藥',s:'百草谷採藥',c:'藥鋪老掌櫃',loc:'valley',amt:20,prog:3,
    o:'藥鋪老掌櫃搓著手：「谷口的低階靈草熟了，我這把老骨頭爬不動了。幫我採 3 株回來，工錢照付。」',
    how:'外出歷練 → 百草谷 → 谷口採集（谷口就在外圍，來回幾天、不會跨月），一次採齊 3 株，回委託板交付。背包裡舊有的靈草不算；無戰鬥。'},
  h2:{t:1,n:'坊市看價',s:'坊市看價',c:'藥鋪老掌櫃',amt:22,
    o:'老掌櫃遞來一張紙條：「凝露草最近漲得兇，你去清河坊市幫我看一眼藥材行的牌價，記下來告訴我，我再決定進不進貨。」',
    how:'清河坊市 → 買物 → 點開「藥材行」看凝露草單價，回委託板交報。不用買東西、不花錢。'},
  h3:{t:1,n:'閉關一月',s:'閉關一月',c:'不知名的前輩',amt:23,
    o:'委託板上貼著一張素箋：「修行貴在靜心。閉關滿一月者，贈靈石以資鼓勵。」落款是位不知名的前輩。',
    how:'按主畫面「閉關」，實際閉關滿一個月（只點按鈕不算），出關後回委託板交付。'},
  h4:{t:2,n:'護送藥材',s:'護送藥材',c:'鏢局的老鏢師',loc:'east',amt:78,
    guard:1,o:'清河渡口，老鏢師壓低聲音：「這箱藥材要送到鄰鎮，路上最近不太平。你陪一趟，繞遠路也行，硬闖也行，藥到就好。」',
    how:'下山遊歷 → 清河渡口，花十天護送。繞路一定拿 62 靈石；走近路迎戰劫匪，打退再多 16（合計 78）、名聲 +1。'},
  h5:{t:2,n:'清點行囊',s:'清點行囊',c:'一位老散修',amt:59,
    o:'一位老散修在委託板前嘆氣：「我上次出門忘帶傷藥，差點回不來。替我把行囊清點一遍，列張單子，我照著備。」',
    how:'在委託板依序清點傷藥、符籙、裝備耐久三項。不用買、不用消耗任何東西。',chk:['傷藥','符籙','裝備耐久']},
  h6:{t:3,n:'懸賞查案',s:'查清懸賞',c:'退伍的老兵',loc:'north',amt:194,
    o:'邊城荒村的告示欄貼著懸賞：村裡公倉夜裡少了糧，矛頭指向守倉的老兵之子。退伍的老兵找到你：「我兒子嘴笨，說不清。求你查個明白。」',
    how:'下山遊歷 → 邊城荒村（約十天）查證。查證完成 155 靈石；公布真相再多 39（合計 194）、名聲 +1；私下交給老兵只拿 155；退出沒有酬勞。'},
  h7:{t:3,n:'宗門談判',s:'談妥礦脈',c:'兩家小宗門',amt:228,
    o:'兩家小宗門為一條礦脈的開採順序吵了半年，誰也不服誰，聯名請一位局外人來主持。請帖上寫：「談成，酬謝從優；談崩，絕不怪罪。」',
    how:'在委託板選一種談法：各退一步會談成（228 靈石、名聲 +1）；抽籤也能談成（228 靈石、名聲不變）；按實力定份額會談崩（委託失效、不扣修為）。不需要加入宗門。'},
  h8:{t:4,n:'核對備品',s:'核對備品',c:'即將渡劫的道友',amt:450,
    o:'一位即將渡劫的道友把清單攤在你面前，手有點抖：「護身符、回春丹、避雷的法器……你幫我對一遍，我怕自己漏了什麼。」',
    how:'在委託板逐項核對委託人的示範備品。不消耗你自己的渡劫用品、不用真的渡劫。',chk:['護身符','回春丹','避雷法器']},
  h9:{t:4,n:'護法長老',s:'守護長老',c:'閉關療傷的長老',loc:'beast',amt:720,guard:1,
    o:'萬妖嶺邊，一位長老要在樹洞中閉關十日療傷，托你守在洞口：「這十日我不能動手。有人來擾，替我擋下。」',
    how:'外出歷練 → 萬妖嶺，守十天；遇干擾者迎戰或撤退。守滿 720 靈石、名聲 +1；撤退或戰敗沒報酬、不扣修為。'},
  h10:{t:5,n:'人間債',s:'了結舊債',c:'青石村的老婦人',loc:'home',amt:1224,
    o:'青石村一位老婦人托人帶話：你年輕時受過她家一飯之恩，如今她兒子欠了債主一筆錢，債主天天上門。她不求你還錢，只求「把這樁事了了」。',
    how:'下山遊歷 → 青石村（約十天）。出力調解或代為還清（錢由委託金直接交給債主，不經你的背包）。了結 1,224 靈石、因果 +1。'},
  h11:{t:5,n:'修繕老井',s:'修好老井',c:'青石村村長',loc:'home',amt:1440,
    o:'青石村村長領你到村口老井邊，井壁裂了道縫，水位一天比一天低：「這口井養了村子三代人。石匠在鄰村，料在山上，你幫我把這事張羅完。」',
    how:'下山遊歷 → 青石村（約十天）：查井壁裂縫、上山取修井石料、守著石匠施工到完工（無戰鬥）。完工 1,440 靈石、名聲 +1。'},
  h12:{t:6,n:'接續章節',s:'交裂口拓圖',c:'逃難的鐵匠',loc:'north',amt:2250,
    o:'委託板最下方壓著一張舊紙：北境裂口的拓圖，要交給邊城荒村逃難的鐵匠。',
    how:'下山遊歷 → 邊城荒村（約十天），把裂口拓圖交給逃難的鐵匠，不進九幽。完成 2,250 靈石。'},
  h13:{t:6,n:'守界關口',s:'守住界口',c:'守路標的老卒',loc:'north',amt:4500,guard:1,
    o:'邊城荒村外，守路標的老卒把一盞燈交到你手裡：「這條路是逃難的人進村的唯一通道。我守了三十年，今晚換你守十日，燈不能滅。」',
    how:'下山遊歷 → 邊城荒村，守十天；遇襲迎戰或撤退。守滿 3,600 靈石；守滿且沒受傷（燈未滅、路標未倒）補到 4,500、名聲 +2。'},
  h14:{t:5,n:'查獸群遷徙',s:'查獸群遷徙',c:'老樹精',loc:'beast',amt:960,slot:3,
    o:'萬妖嶺的獸群踩壞青石村的田，夜夜圍著村外水塘。獵戶怕牠們闖進獵場。老樹精託你查清緣故：「只趕走這一群，下一群還會來。」',
    how:'外出歷練 → 萬妖嶺。查清後疏通山澗（另守三夜）或冒險驅獸，戰敗失效。只回報拿八成。'},
  h15:{t:6,n:'鐵匠傳藝',s:'鐵匠傳藝',c:'逃難的鐵匠',loc:'north',amt:2700,slot:2,
    o:'邊城荒村的爐火重燃，逃難的鐵匠卻趕不完難民營的農具與修繕活。「上一個徒弟偷賣爐料，差點砸了招牌。手藝可以教，品性教不來。勞你替我看看人。」',
    how:'下山遊歷 → 邊城荒村。考較手藝與品性，提議試用或出面擔保。只看手藝拿八成。'}
};
/* 煉虛「接續章節」：主線九幽終局可開時，改成指路開終局（真的選了結局才算完成） */
const WT_H12A={s:'開九幽終局',o:'委託板最下方壓著一張舊紙，字跡熟悉：「北境裂口的事，該有個了結了。」——這是提醒你主線可以往下走，不是命令。',how:'任務 → 九幽之謎 → 前往北境・開啟九幽終局，真的選了破局之道才算完成；不想去可以放棄這張，不罰。'};
const WT_HW_ORDER={1:['h1','h2','h3'],2:['h4','h5'],3:['h6','h7'],4:['h8','h9'],5:['h10','h11'],6:['h12','h13']};
const WT_DAYS=10;
/* 下一步視窗用的一句話摘要（手寫委託；內容取自定稿） */
const WT_SM={h1:'一次採齊 3 株，無戰鬥',h4:'繞路拿 62；走近路迎戰劫匪，打退拿 78、名聲 +1',h6:'公布真相 194、名聲 +1；私下交給老兵 155；退出沒有酬勞',
  h9:'遇到干擾可迎戰或撤退；守滿 720、名聲 +1',h10:'出力調解或代為還清，了結 1,224、因果 +1',h11:'查裂縫、取石料、守著石匠完工，1,440、名聲 +1（無戰鬥）',
  h14:'查明遷徙緣由，守三夜或冒險驅獸；只回報拿八成',h15:'考較兩位學徒；只看手藝拿八成',
  h12:'把裂口拓圖交給逃難的鐵匠，2,250',h13:'遇襲可迎戰或撤退；守滿 3,600，沒受傷 4,500、名聲 +2'};
const wtGuard=d=>!!(d.guard||(!d.hw&&['escort','ward','guard'].includes(d.sk.k)));
const wtBaseDays=d=>d.loc?(TOURS.some(x=>x.id===d.loc)?10:30):0;
/* 只估算、不動坐騎耐久或騎乘次數（預覽用） */
/* 傳送實際用不用得成：自有洞府傳送陣免費；選了傳送但靈石不夠付，出發時會自動取消、改騎乘或步行 */
const wtTpOk=()=>tpOwn()||(!!S.tpNext&&(S.stones||0)>=TP_COST());
const wtTpShort=()=>!tpOwn()&&!!S.tpNext&&(S.stones||0)<TP_COST();
function wtDaysEst(d){if(!d.loc)return 0;if(wtGuard(d))return WT_DAYS;if(d.k==='h1')return wtTeachDays();const b=wtBaseDays(d);if(wtTpOk())return 1;const r=mRed();return Math.max(1,Math.round(b*(1-r)))}
/* 真的出發：只在按下入口時呼叫一次 */
function wtDays(d){if(!d.loc)return 0;if(wtGuard(d))return WT_DAYS;if(d.k==='h1')return wtTeachDays();return travelDays(wtBaseDays(d))}
/* 煉氣教學採藥：谷口就在百草谷外圍，走一趟不跨月（最多五天） */
const wtTeachDays=()=>Math.max(0,Math.min(5,29-(S.day||0)));
function wtDaysTxt(d){const n=wtDaysEst(d);return wtGuard(d)?`守 ${n} 天，固定、不另算路程`:n<1?'當天來回':n<=1?'一日來回':n>=30?'約一個月':`約 ${n} 天`}
const wtTier=()=>clamp(S.realm||0,1,6);
const wtFameOk=()=>(S.fame||0)>=8;
function wtS(){S.wt??={};const w=S.wt;w.cards??=[];w.acc??=[];w.done??={};
  if(w.m!==S.m)wtRoll();else wtTeach();
  /* 逾期：接單當月與下一個月都可交，之後失效 */
  const before=w.acc.length;w.acc=w.acc.filter(a=>S.m<a.m0+2);if(w.acc.length<before)log('有江湖委託逾期未交，已經失效。','dim');
  return w}
function wtDef(k){if(WT_CASES[k])return {...WT_CASES[k],k};if(WT_HW[k])return {hw:1,...WT_HW[k],k};const [t,i]=k.split('-').map(Number);const sk=WT_SK[i],R=WT_ROUTE[t],r=WT_RT[t][i],rt=R[r];
  return {k,t,sk,i,r,n:sk.n,c:rt[1],loc:rt[0],foe:R.x[2],d:sk.d[t-1],calm:t===1&&['escort','ward','guard'].includes(sk.k)}}
/* 煉氣三件教學：上一件交付後，當月就把下一件換進它的格子（替換、不追加；那格已接就等下個月） */
function wtTeach(){const w=S.wt;if(wtTier()!==1)return;const O=WT_HW_ORDER[1];
  for(let i=1;i<O.length;i++){const k=O[i];if(w.done[k]||w.cards.some(c=>c.k===k)||w.acc.some(a=>a.k===k))continue;
    if(!w.done[O[i-1]])return;const amt=WT_HW[k].amt,si=WT_SLOTS[1].indexOf(amt);
    /* 保留格：直接放進去（萬一那格之前已放了骨架且沒人接，就換掉；已接的不動） */
    const j=w.cards.findIndex(c=>c.slot===si);if(j>=0)w.cards[j]={k,slot:si,amt};else w.cards.push({k,slot:si,amt});w.cards.sort((a,b)=>a.slot-b.slot);return}}
/* 還沒輪到的煉氣教學（委託板上顯示鎖著的格子） */
function wtTeachPending(){if(wtTier()!==1)return [];const w=S.wt;return WT_HW_ORDER[1].filter(k=>!w.done[k]&&!w.cards.some(c=>c.k===k)&&!w.acc.some(a=>a.k===k))}
// 只在本月抽單時比較玩法，保留原手寫格與原洗牌順序。
const WT_EXTRA={5:'h14',6:'h15'};
function wtPlay(k){if(WT_CASES[k])return WT_CASES[k].kind;
  const d=wtDef(k),kind=d.hw?k:d.sk.k;
  return ({escort:'guard',ward:'guard',h4:'guard',h9:'guard',h13:'guard',
    trade:'talk',h7:'talk',h10:'talk',h1:'gather',h5:'check',h8:'check',
    h6:'probe',h14:'probe',h11:'fix',h12:'carry',h15:'judge'})[kind]||kind;
}
function wtDraw(pool,cards){
  const kinds=cards.map(c=>wtPlay(c.k));
  const i=pool.findIndex(k=>{const kind=wtPlay(k);return kinds.filter(x=>x===kind).length<2});
  return pool.splice(Math.max(0,i),1)[0];
}
// 月初展示的名聲可能改變，接單才鎖價。交付只讀已鎖定的分支額。
function wtQuote(c){
  const d=WT_CASES[c.k];
  if(d){
    if(d.fixed)return {...c,amt:d.fixed};
    const cap=WT_SLOTS[d.t][c.slot],fm=wtFameOk();
    return {...c,fm:+fm,amt:fm?cap:Math.round(cap*2/3)};
  }
  if(c.k!=='h14')return c;
  const fm=wtFameOk();
  return {...c,fm:+fm,amt:fm?1440:960};
}
const WT_PACKS={
  h14:{960:[{tl:1},{pj:2}],768:[{pj:2}],1440:[{fy:1},{tl:1,lei:1},{pj:2}],1152:[{tl:1,lei:1}]},
  h15:{2700:[{meteor:2,core3:1,stones:1452}],2160:[{meteor:1,core3:1,stones:1302}]}
};
function wtPacks(a){
  const items=WT_PACKS[a.k]?.[a.amt];
  return items?[...items,{stones:a.amt}]:[];
}
function wtPackName(pack){
  return Object.entries(pack).map(([id,n])=>id==='stones'?n+' 靈石':ITEMS[id].n+' ×'+n).join('＋');
}
// 化神、煉虛的手寫委託：不論選哪一份，都另附一份高階材料
const WT_PLUS={h14:['另附四階妖丹×1',()=>'core4'],h15:['另附五階妖丹或龍鱗碎片×1',()=>chk(50)?'core5':'dscale']};
function wtPrize(a){
  if(a.med)return '靈石 '+(a.st===2?a.amt:a.amt-188)+'＋回春丹 ×2';
  return WT_PACKS[a.k]?WT_PLUS[a.k][0]+'；任選一份・'+wtPacks(a).map(wtPackName).join('／'):'靈石 '+a.amt;
}
function wtCaseSlot(k,cards,used,free,caps){
  const d=WT_CASES[k],slot=d.slot;
  if(!free(k)||used.has(slot))return;
  const card=wtQuote({k,slot});
  if(card.amt>caps[slot])return;
  cards.push(card);used.add(slot);
}
function wtRoll(){const w=S.wt,t=wtTier(),caps=WT_SLOTS[t];w.m=S.m;
  const taken=new Set(w.acc.map(a=>a.k)),free=k=>!w.done[k]&&!taken.has(k);
  const cards=[],used=new Set();
  /* 煉氣教學：照順序只出「第一件還沒做完的」；它已接著沒交就不出下一件。還沒輪到的教學格保留、不放骨架 */
  const first=WT_HW_ORDER[t].find(k=>!w.done[k]);let hk=first&&free(first)?first:null;
  let extra=WT_EXTRA[t];
  if(t===2&&w.done.h4)wtCaseSlot('j76',cards,used,free,caps);
  if(t===6)wtCaseSlot('j66',cards,used,free,caps);
  if(t===5){
    wtCaseSlot('j87',cards,used,free,caps);
    const cycle=['h11','h14','j50'];
    const start=(cycle.indexOf(w.lastFourth)+1)%cycle.length;
    const next=cycle.slice(start).concat(cycle.slice(0,start)).find(k=>free(k)&&(k!=='h11'||hk==='h11'));
    if(next)w.lastFourth=next;
    if(next!=='h11'&&hk==='h11')hk=null;
    if(next!=='h14')extra=null;
    if(next==='j50')wtCaseSlot(next,cards,used,free,caps);
  }
  if(t===1)for(const k of WT_HW_ORDER[1])if(!w.done[k])used.add(WT_SLOTS[1].indexOf(WT_HW[k].amt));
  if(hk){const amt=WT_HW[hk].amt;let si=caps.findIndex(c=>c===amt);if(si<0)si=caps.findIndex(c=>c>=amt);if(si<0)si=4;used.add(si);
    const card={k:hk,slot:si,amt};if(hk==='h12'&&typeof jyFinaleReady==='function'&&jyFinaleReady())card.v='a';cards.push(card)}

  if(extra&&free(extra)){
    const {slot,amt}=WT_HW[extra],card=wtQuote({k:extra,slot,amt});
    if(!used.has(slot)&&card.amt<=caps[slot]){cards.push(card);used.add(slot)}
  }
  const pool=WT_SK.map((_,i)=>`${t}-${i}`).filter(free);
  /* 自己的亂數（以月份與境界為種子），不動遊戲本身的亂數 */
  let sd=(S.m*2654435761+t*97+[...String(S.name||S.n||'')].reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0)|0,7))>>>0;const rr=()=>((sd=Math.imul(1664525,sd)+1013904223>>>0)/4294967296);
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(rr()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  const fm=wtFameOk();
  for(let si=0;si<5&&pool.length;si++){if(used.has(si))continue;const base=Math.round(caps[si]*2/3);cards.push({k:wtDraw(pool,cards),slot:si,amt:fm?Math.min(caps[si],Math.round(base*1.5)):base,fm:fm?1:0})}
  w.cards=cards.sort((a,b)=>a.slot-b.slot)}
const wtHigh=c=>c.slot===4;
const wtLocN=d=>d.loc?WT_LOC[d.loc]:'';
const wtTour=id=>TOURS.findIndex(x=>x.id===id),wtArea=id=>AREAS.findIndex(x=>x.id===id);
function wtTitle(d,a){if(d.hw)return (a?.v==='a'||d.k==='h12'&&a?.v==='a')?'接續章節':d.n;return `${d.n}・${d.d}`}
function wtShort(d,a){if(d.k==='h12'&&a?.v==='a')return WT_H12A.s;if(d.hw)return d.s;return d.loc?`前往${WT_LOC[d.loc]}`:d.n}
function wtFx(d){
  const fx={gather:'到了就能取得，無戰鬥。',escort:d.calm?`花十天護送，無戰鬥。`:`花十天護送；遇到${d.foe}可以繞路（拿八成）或迎戰（打退拿全額、名聲 +1）。`,
    catch:'找到人後勸他交還失主，或交給委託人。',fix:'修好器物，材料由委託人供應。',probe:'查清後選擇公布（全額、名聲 +1）或私下了結（八成）。',
    talk:'談到雙方都滿意拿全額，照規矩裁定拿八成。',ward:d.calm?'守十天，無戰鬥。':`守十天；遇到干擾可以迎戰或撤退，守成拿全額、名聲 +1。`,carry:'送到就算完成。',
    slay:`驅退${d.foe}；打贏拿全額、名聲 +1，打輸可以再去。`,seek:'找到後帶回本人（全額、因果 +1），或只替他傳話（八成）。',
    guard:d.calm?'守十天，無戰鬥。':`守十天；遇襲可以迎戰或撤退，守成拿全額、名聲 +1。`,trade:'選擇抽成（全額）或讓利（八成、因果 +1）。'}[d.sk.k];
  return fx}
function wtHow(d,a){if(d.choices)return (wtTour(d.loc)>=0?'下山遊歷':'外出歷練')+' → '+wtLocN(d)+'（'+wtDaysTxt(d)+'）。'+d.tip;if(d.k==='h12'&&a?.v==='a')return WT_H12A.how;if(d.hw)return d.how;return `${d.r==='x'?'外出歷練':'下山遊歷'} → ${WT_LOC[d.loc]}（${wtDaysTxt(d)}），${wtFx(d)}`}
/* 詳情第一行：手寫委託用原文；一般委託沒有開場白，用委託人與要辦的事湊一句 */
function wtOpen(d,a){if(d.k==='h12'&&a?.v==='a')return WT_H12A.o;if(d.o)return d.o;return d.c&&d.d?`${d.c}託你：${d.d}。`:''}
function wtAccOf(k){return (S.wt?.acc||[]).find(a=>a.k===k)}
/* 下一步：只指路、不發獎 */
/* V17.6.24：下一步先挑「來得及辦的」那張；全都來不及才退回第一張 */
const wtIsLate=a=>{const d=wtDef(a.k);return a.st!==2&&!!d.loc&&!(d.k==='h12'&&a.v==='a')&&wtLate(a,d)};
function wtPick(){const A=S.wt.acc;return A.find(a=>a.st===2)||A.find(a=>!wtIsLate(a))||A[0]||null}
function wtNext(){if(!S||S.dead)return null;const w=wtS();const a=wtPick();
  if(a){const d=wtDef(a.k);
    if(a.st===2)return {big:'回板交付',sub:WT_PACKS[a.k]?'報酬任選一份':`可領 ${a.amt} 靈石`,k:a.k};
    if(wtIsLate(a))return {big:wtShort(d,a).replace(/^前往/,''),sub:'來不及辦完',k:a.k};
    let sub;if(d.prog)sub=`下一步・${a.p||0}/${d.prog}`;else if(d.chk)sub=`下一步・${(a.p||0)}/${d.chk.length}`;else if(d.loc&&!(d.k==='h12'&&a.v==='a'))sub=`下一步・${WT_LOC[d.loc]}`;else sub='下一步・委託';
    return {big:wtShort(d,a),sub,k:a.k}}
  if(wtRealmDone())return {big:'看仙途指引',sub:'下一步・仙途',go:'guide'};
  return {big:'未接委託',sub:'還未接取江湖委託',go:'none'}}
/* 交期文字：跟委託板清單同一個判斷 */
const wtDueTxt=a=>a.m0+2-S.m<=1?'本月底前要交':'下個月底前要交';
/* 這一步實際要做什麼（給下一步視窗） */
function wtStepTxt(a,d){
  if(d.k==='h12'&&a.v==='a')return ['任務 → 九幽之謎 → 前往北境・開啟九幽終局','真的選了破局之道才算完成；不想去可以放棄這張','前往九幽之謎'];
  if(d.k==='h2')return ['清河坊市 → 買物 → 點開「藥材行」看凝露草單價','不用買東西、不花錢','去清河坊市'];
  if(d.k==='h3')return ['按主畫面「閉關」，閉關滿一個月','只點按鈕不算，要真的閉滿；出關後回委託板交付','去閉關'];
  if(d.chk)return [`在委託板${d.k==='h8'?'逐項核對':'依序清點'}：${d.chk.join('、')}`,`已完成 ${a.p||0}/${d.chk.length}・不消耗任何東西`,'去委託板'];
  if(d.k==='h7')return ['在委託板選一種談法','各退一步／按實力定份額／抽籤定先後，結果各不同','去委託板'];
  const tour=TOURS.some(x=>x.id===d.loc),ent=wtShort(d,a)==='前往'+WT_LOC[d.loc]?`${WT_LOC[d.loc]}・${d.n}`:wtShort(d,a);
  return [`${tour?'下山遊歷':'外出歷練'} → ${WT_LOC[d.loc]} → 委託入口「${ent}」`,`${wtDaysTxt(d)}・${d.hw?(d.tip||WT_SM[d.k]||''):wtFx(d)}`,`前往${WT_LOC[d.loc]}`]}
function wtNextModal(){const w=wtS(),a=wtPick();
  if(!a){modal(`<h3>下一步</h3><p>幫幫江湖中人！每月委託板都有新的委託。</p><div class="row"><button class="go" data-m="wtnxgo">前往委託板</button><button data-m="close">關閉</button></div>`);return}
  const d=wtDef(a.k),late=wtIsLate(a),done=a.st===2,[t2,s2,go2]=wtStepTxt(a,d);
  const li=(st,ic,b,sm)=>`<li class="${st}"><i>${ic}</i><div>${st==='now'?`<b>${b}</b>`:b}${sm?`<small>${sm}</small>`:''}</div></li>`;
  const step2=done?li('done','✔',esc(t2.replace(/ → 委託入口.*$/,'')),'')
    :late?li('now','▶',`<span class="warn">來不及在期限內辦完</span>`,`要 ${wtDaysEst(d)} 天，交期只剩 ${Math.max(0,wtDaysLeft(a))} 天（${wtDueTxt(a)}）。${wtTpShort()&&!wtGuard(d)?`傳送要 ${TP_COST()} 靈石、身上只有 ${S.stones||0}，會改騎乘或步行。`:''}建議放棄這張，下個月再接新的。`)
    :li('now','▶',esc(t2),esc(s2));
  const step3=li(done?'now':'','○'.replace('○',done?'▶':'○'),'回委託板交付',WT_PACKS[a.k]?wtPrize(a)+'・'+wtDueTxt(a):`可領 ${a.amt} 靈石${a.mat?`＋${ITEMS[a.mat].n}`:''}・${wtDueTxt(a)}`);
  const btn=done?'去委託板交付':late?'去委託板放棄':go2;
  const more=w.acc.length>1?`<p class="small">另外還接了 ${w.acc.length-1} 張，到委託板可以看全部。</p>`:'';
  modal(`<h3>下一步</h3><p class="nx-goal">替<b>${esc(d.c)}</b>辦「${esc(wtTitle(d,a))}」</p><ol class="nx-steps">${li('done','✔',`接下委託「${esc(wtTitle(d,a))}」`,'')}${step2}${step3}</ol>${more}<div class="row"><button class="go" data-m="wtnxgo" data-id="${a.k}">${btn}</button><button data-m="close">關閉</button></div>`)}
function wtNextGo(){const n=wtNext();if(!n)return;if(n.go==='guide')return questModal('guide');return wtNextModal()}
/* 視窗裡的「去做這一步」：這時才真的跳過去 */
OH.wtnxgo=k=>{closeModal();const a=k?wtAccOf(k):null;if(!a)return wtModal();const d=wtDef(k);
  if(a.st===2||wtIsLate(a)||d.chk||d.k==='h7')return wtModal();
  if(d.k==='h12'&&a.v==='a')return jiuyouFinaleModal();
  if(d.k==='h2'){shopTab='buy';return shopModal()}
  if(d.k==='h3')return secxOpen();
  if(d.loc)return TOURS.some(x=>x.id===d.loc)?tourModal():areaModal();
  return wtModal()};
function wtNextRender(){const b=$('bNext');if(!b||!S)return;const n=wtNext();
  if(!n){b.classList.add('nextb');b.firstChild.textContent='下一步';$('nextSub').textContent='';return}
  b.firstChild.textContent=n.big;$('nextSub').textContent=n.sub;b.classList.toggle('nextb',n.go!=='none');
  const w=S.wt,sub=$('wtSub');if(sub)sub.textContent=w.acc.length?`已接 ${w.acc.length}・可接 ${w.cards.length}`:`本月 ${w.cards.length} 張・可接 ${w.cards.length}`}
/* 委託板 */
let wtOpenCard=null;
function wtModal(){const w=wtS(),t=wtTier(),cap=WT_SLOTS[t].reduce((s,x)=>s+x,0);
  const accHtml=w.acc.map(a=>{const d=wtDef(a.k);let st,btn='';
    if(a.st===2){st='<span class="gold">已完成，可以交付</span>';btn=`<button class="go" data-m="wtpay" data-id="${a.k}">交付・${WT_PACKS[a.k]||a.k==='j76'?'任選一份':a.med?'靈石與謝藥':'靈石 '+a.amt}</button>`}
    else if(d.chk){const p=a.p||0;st=`清點 ${p}/${d.chk.length}`;btn=`<button class="go" data-m="wtchk" data-id="${a.k}">${d.chk[p]}${d.k==='h8'?'：核對':'：清點'}</button>`}
    else if(d.k==='h7'){st='主持兩宗談判';btn=['各退一步、輪流開採','按實力定份額','抽籤定先後'].map((x,i)=>`<button data-m="wttalk" data-id="${i}">${x}</button>`).join('')}
    else if(d.k==='h12'&&a.v==='a'){st='九幽終局尚未開啟';btn=`<button class="go" data-m="wtnav" data-id="${a.k}">前往九幽之謎</button>`}
    else if(d.k==='h2'){st='還沒去藥材行看價';btn=`<button class="go" data-m="wtnav" data-id="${a.k}">去清河坊市</button>`}
    else if(d.k==='h3'){st='還沒閉關滿一個月';btn=`<button class="go" data-m="wtnav" data-id="${a.k}">去閉關</button>`}
    else if(d.prog){st=`採集 ${a.p||0}/${d.prog}・在${WT_LOC[d.loc]}`;btn=`<button class="go" data-m="wtnav" data-id="${a.k}">前往${WT_LOC[d.loc]}</button>`}
    else {st=`在${WT_LOC[d.loc]}`;btn=`<button class="go" data-m="wtnav" data-id="${a.k}">前往${WT_LOC[d.loc]}</button>`}
    if(wtIsLate(a))st+='・<span class="warn">來不及在期限內辦完</span>';
    const left=a.m0+2-S.m;
    return `<li><div><b>${esc(wtTitle(d,a))}</b><span class="sub">${esc(d.c)}・${wtPrize(a)}${a.mat?`（含${ITEMS[a.mat].n}）`:''}</span><small>${st}・${left<=1?'<span class="warn">本月底前要交</span>':'下個月底前要交'}<br>${esc(wtHow(d,a))}</small></div><div class="wt-act">${btn}<button data-m="wtdrop" data-id="${a.k}">放棄</button></div></li>`}).join('');
  const locked=w.acc.length>0;
  const acceptAttrs='data-m="wtacc"'+(locked?' disabled':'');
  const cardHtml=w.cards.map(raw=>{const c=wtQuote(raw),d=wtDef(c.k),op=wtOpenCard===c.k;
    const mat=!d.hw&&d.sk.k==='fix'?WT_MAT[d.t]:null;
    const acc=c.k==='j50'?`<button class="go" ${acceptAttrs} data-id="j50">全領靈石</button><button ${acceptAttrs} data-id="j50:m">換兩顆回春丹</button>`:mat?`<button class="go" ${acceptAttrs} data-id="${c.k}">全領靈石 ${c.amt}</button><button ${acceptAttrs} data-id="${c.k}:m">靈石 ${c.amt-mat[1]}＋${ITEMS[mat[0]].n}</button>`:`<button class="go" ${acceptAttrs} data-id="${c.k}">接單</button>`;
    return `<li><div><b>${esc(wtTitle(d,c))}</b><span class="sub">${esc(d.c)}・${d.loc?WT_LOC[d.loc]:'委託板'}・${wtPrize(c)}${c.fm?'<span class="gold">（名聲 ×1.5）</span>':''}${wtHigh(c)?'<span class="gold">（本月高價）</span>':''}</span>
      <small>${op?`${wtOpen(d,c)?esc(wtOpen(d,c))+'<br>':''}${esc(wtHow(d,c))}${d.k==='h6'?'<br><span class="warn">選退出就沒有酬勞。</span>':''}`:esc(wtHow(d,c))}</small></div><div class="wt-act">${acc}<button data-m="wtdet" data-id="${c.k}">${op?'收起':'詳情'}</button></div></li>`}).join('');
  const ym=`九霄曆${Math.floor(S.m/12)+1}年${S.m%12+1}月`;
  modal(`<h3>江湖委託板</h3><p class="small">${ym}・每月初刷新 5 張，五張全做最多 ${cap} 靈石。接單時就鎖定報酬；接單當月與下個月都可以交，逾期失效。做完的委託不會再出現，湊不滿五張就少一張。</p>
  ${w.acc.length?`<h4 class="wt-active">已接的委託</h4><ul class="items wt-list">${accHtml}</ul>`:''}
  <h4>本月可接</h4>${locked?'<p class="small">一次只能接一件，交付、放棄或失敗後可接下一件</p>':''}${wtTeachPending().length?`<p class="small">新手教學依序解鎖：${wtTeachPending().map(k=>`「${WT_HW[k].n}」`).join('→')}，交付上一件後就會出現（這些格子先留著）。</p>`:''}${w.cards.length?`<ul class="items wt-list${locked?' wt-locked':''}">${cardHtml}</ul>`:wtRealmDone()?'<p class="small">這個境界的江湖委託你都做完了。可以看看「仙途指引」，或繼續外出歷練、下山遊歷；突破到下一個境界會有新的委託。</p>':'<p class="small">本月的委託都接下了。下個月初會再刷新。</p>'}
  <h4>懸賞榜</h4>${gdBtyList()}
  <div class="row"><button class="go" data-m="close">關閉</button></div>`)}
function wtRealmDone(){const t=wtTier(),w=S.wt;return Object.keys(WT_CASES).filter(k=>WT_CASES[k].t===t).every(k=>w.done[k])&&WT_SK.every((_,i)=>w.done[`${t}-${i}`])&&WT_HW_ORDER[t].every(k=>w.done[k])&&(!WT_EXTRA[t]||w.done[WT_EXTRA[t]])}
function wtDone(k,amt){const a=wtAccOf(k);if(!a||a.st===2)return;a.st=2;if(amt!=null)a.amt=amt}
function wtFail(k){S.wt.acc=S.wt.acc.filter(a=>a.k!==k)}
Object.assign(OH,{
  wtdet:k=>{wtOpenCard=wtOpenCard===k?null:k;wtModal()},
  wtacc:(id,click)=>{const w=wtS();if(w.acc.length)return;
    const [k,m]=id.split(':'),i=w.cards.findIndex(c=>c.k===k);if(i<0)return;const c=wtQuote(w.cards[i]),d=wtDef(k);
    const a={k,amt:c.amt,m0:S.m,st:0,v:c.v};
    if(k==='h14'||WT_CASES[k])a.fm=c.fm;
    if(k==='j50'&&m==='m')a.med=1;
    if(m==='m'&&!d.hw&&d.sk.k==='fix'){const [id2,val]=WT_MAT[d.t];a.mat=id2;a.amt=c.amt-val}
    if(k==='h3')a.sec=0;
    w.cards.splice(i,1);w.acc.push(a);log(`接下江湖委託「${wtTitle(d,a)}」。`,'dim');save();render();
    // 同標題的視窗會保留原捲動位置，僅接單成功時先歸零。
    $('card').scrollTop=0;$('modal').scrollTop=0;wtModal();
    // 歸頂後「放棄」或「前往」可能移到原接單位置，只擋原處連點。
    if(click?.detail){
      const {clientX,clientY}=click,until=performance.now()+400;
      $('card').querySelector('.wt-list .wt-act')?.addEventListener('click',e=>{
        if(e.detail&&!$('card').scrollTop&&performance.now()<until&&Math.hypot(e.clientX-clientX,e.clientY-clientY)<8)e.stopPropagation();
      });
    }},
  wtdrop:k=>{const a=wtAccOf(k);if(!a)return;wtFail(k);log(`放棄了江湖委託「${wtTitle(wtDef(k),a)}」。`,'dim');save();render();wtModal()},
  wtnav:k=>{closeModal();const a=wtAccOf(k),d=wtDef(k);if(!a)return;
    if(d.k==='h12'&&a.v==='a')return jiuyouFinaleModal();if(d.k==='h2'){shopTab='buy';return shopModal()}if(d.k==='h3')return secxOpen();
    if(d.loc)return wtTour(d.loc)>=0?tourModal():areaModal()},
  wtchk:k=>{const a=wtAccOf(k),d=wtDef(k);if(!a||!d.chk||a.st===2)return;a.p=(a.p||0)+1;if(a.p>=d.chk.length)wtDone(k);save();render();wtModal()},
  wttalk:i=>{const a=wtAccOf('h7');if(!a||a.st===2)return;i=+i;
    if(i===1){wtFail('h7');log('你提議按實力定份額。弱的那家當場拂袖而去，談判破裂。委託失效，沒有酬勞，不扣修為。','dim');save();render();wtModal();return}
    a.ch=i;if(i===0)S.fame=(S.fame||0)+1;wtDone('h7',228);
    log(i===0?'你讓兩家各退一步、輪流開採，雙方都服氣。談成，名聲+1。':'兩家抽籤定了先後。輸的一方雖不情願，總算照辦。談成（名聲不變）。','gold');save();render();wtModal()},
  wtpick:id=>{
    const [k,i]=id.split(':'),w=wtS(),a=wtAccOf(k);
    if(!a||a.st!==2||w.done[k]||!/^\d$/.test(i))return;
    const pack=wtPacks(a)[i];if(!pack)return;
    w.acc=w.acc.filter(x=>x.k!==k);w.done[k]=1;
    for(const [item,n] of Object.entries(pack)){
      if(item==='stones')S.stones+=n;
      else give(k==='h14'?pqKey(item,2):item,n);
    }
    const plus=WT_PLUS[k][1]();give(plus);
    log(`交付江湖委託「${WT_HW[k].n}」：${wtPackName(pack)}，另附${ITEMS[plus].n}×1。`,'gold');
    save();render();wtModal();$('card').querySelector('h3').insertAdjacentHTML('afterend',`<p class="gold">委託人另外塞給你一份謝禮：${ITEMS[plus].n}×1。</p>`);
  },
  wtpay:id=>{const [k,option]=id.split(':');const w=wtS(),a=wtAccOf(k);if(!a||a.st!==2||w.done[k])return;const d=wtDef(k);
    if(k==='j76'){
      if(!['cash','charm'].includes(option))return modal(`<h3>渡口救人・交付</h3><p>船主備了兩份謝禮，請你選一份。</p><div class="pick"><button data-m="wtpay" data-id="j76:cash">靈石 ${a.amt}</button><button data-m="wtpay" data-id="j76:charm">靈石 ${a.amt-39}＋神行符 ×1</button><button data-m="wtback">取消</button></div>`);
      if(option==='charm'){a.amt-=39;a.mat='shx'}
    }
    if(WT_PACKS[k]){
      const buttons=wtPacks(a).map((pack,i)=>`<button data-m="wtpick" data-id="${k}:${i}">${wtPackName(pack)}</button>`).join('');
      return modal(`<h3>${d.n}・交付</h3><p>${WT_PLUS[k][0]}。任選一份，選定即結算。${k==='h14'?'符籙均為中品。':''}</p><div class="pick">${buttons}<button data-m="wtback">取消</button></div>`);
    }
    w.acc=w.acc.filter(x=>x.k!==k);w.done[k]=1;S.stones+=a.amt;if(a.mat)give(a.mat);if(a.med)give("heal",2);
    const extra={h7:'兩宗聯名的感謝回信也送到了。',h10:'過了幾日，老婦人托人捎來一封回信，字歪歪扭扭，只有一句：「了了，謝謝。」'}[k]||'';
    log(`交付江湖委託「${wtTitle(d,a)}」：靈石 +${a.amt}${a.mat?`、${ITEMS[a.mat].n} ×1`:''}${a.med?"、回春丹×2":""}。`,'gold');
    save();render();wtModal();if(extra)$('card').querySelector('h3').insertAdjacentHTML('afterend',`<p class="gold">${extra}</p>`)}
});
/* 地點入口：接了單，到地點的「外出歷練／下山遊歷」視窗最上方會出現這張單專屬的入口 */
function wtHere(loc){return (S.wt?.acc||[]).filter(a=>a.st!==2&&wtDef(a.k).loc===loc&&!(a.k==='h12'&&a.v==='a'))}
/* V17.6.23 甲案：交期內還剩幾天（交期＝接單隔月的最後一天，第 30 天當天辦完也算） */
const wtDaysLeft=a=>(a.m0+1-S.m)*30+(29-(S.day||0));
/* 出發前預估：今天＋來回路程＋辦事天數，超過交期就不讓出發 */
const wtLate=(a,d)=>wtDaysEst(d)>wtDaysLeft(a);
function wtEntries(ids){const L=ids.flatMap(id=>wtHere(id).map(a=>({a,d:wtDef(a.k),id})));if(!L.length)return '';
  return `<h4>江湖委託</h4><div class="pick">${L.map(({a,d,id})=>wtLate(a,d)?`<button disabled><b>${esc(d.n)}・${WT_LOC[id]}</b><small class="warn">來不及在期限內辦完（要 ${wtDaysEst(d)} 天，只剩 ${Math.max(0,wtDaysLeft(a))} 天${wtTpShort()&&!wtGuard(d)?`；傳送費 ${TP_COST()} 靈石不夠，改騎乘／步行`:''}）</small></button>`:`<button data-m="wtgo" data-id="${a.k}"><b>${esc(wtShort(d,a)==='前往'+WT_LOC[id]?`${WT_LOC[id]}・${d.n}`:wtShort(d,a))}</b><small>${esc(d.c)}・${d.hw?'':esc(d.d)+'・'}${wtDaysTxt(d)}</small></button>`).join('')}</div>`}
{const a0=areaModal;areaModal=function(){a0();const h=wtEntries(AREAS.map(x=>x.id).filter(id=>WT_LOC[id]&&AREAS.find(x=>x.id===id)?.ok()));if(h)$('card').querySelector('h3').insertAdjacentHTML('afterend',h)}}
{const t0=tourModal;tourModal=function(){t0();const h=wtEntries(['home','east','north'].filter(id=>wtTour(id)>=0));if(h)$('card').querySelector('h3').insertAdjacentHTML('afterend',h)}}
function wtFightCh(lbl,win,lose){return {t:()=>`${lbl}（勝算${odds(lvl())}%）`,r:()=>fight(lvl())?win():lose()}}
function wtEvent(a,d){if(d.choices)return wtCaseEvent(a,d);const loc=d.loc,F=d.foe,k=a.k,ok=(t,amt,fx)=>{wtDone(k,amt);if(fx)fx();return t+'\n委託完成，回委託板交付。'};
  const fail=t=>{wtFail(k);return t+'\n這張委託失效了（沒有報酬，不扣修為、不掉東西）。'};
  const fame=n=>()=>{S.fame=(S.fame||0)+n},karma=n=>()=>{S.karma=(S.karma||0)+n};
  const base={id:'wt_'+k,t:'',ch:[]};
  if(d.hw){switch(k){
    case 'h1':return {...base,t:`${d.o}\n\n百草谷口，靈草一叢一叢長在石縫邊。`,ch:[{t:'谷口採集（採 3 株）',r:()=>{a.p=3;return ok('你蹲在谷口，挑了 3 株長得最好的低階靈草，用布包好。',20)}}]};
    case 'h4':return {...base,foe:'劫匪',t:`${d.o}\n\n往鄰鎮有兩條路：遠路安全，近路聽說有劫匪出沒。`,ch:[
      {t:'繞遠路走（十天，安全）',r:()=>ok('你們繞了遠路，雖然慢些，藥材一箱不少地送到了鄰鎮。',62)},
      wtFightCh('走近路，迎戰劫匪',()=>ok('劫匪從林子裡衝出來，被你三兩下打散。藥材準時送到。名聲+1。',78,fame(1)),()=>fail('劫匪人多勢眾，你護著老鏢師退了回來。'))]};
    case 'h6':return {...base,t:`${d.o}\n\n你查了公倉的門鎖、地上的拖痕和守夜人的口供，真相漸漸清楚。`,ch:[
      {t:'公布真相',r:()=>ok('你在村口把證據一件一件攤開。老兵之子的冤屈洗清了，真正的偷糧人低下了頭。名聲+1。',194,fame(1))},
      {t:'把證據私下交給老兵',r:()=>ok('你把證據交給老兵。他捧著那疊紙，說要自己去跟村長談。',155)},
      {t:'退出不管',r:()=>fail('你把懸賞撕下來還給老兵，說這事你管不了。')}]};
    case 'h9':return {...base,foe:'來擾的妖修',t:`${d.o}\n\n第七天夜裡，樹林裡有東西在靠近。`,ch:[
      wtFightCh('迎戰來犯者',()=>ok('你守在洞口，把來犯的妖修打退。十日期滿，長老出關，朝你點了點頭。名聲+1。',720,fame(1)),()=>fail('來犯者太強，你只得撤離。長老被迫提前出關。')),
      {t:'撤退',r:()=>fail('你沒有冒險，退出了洞口。')}]};
    case 'h10':return {...base,t:`${d.o}\n\n債主今天又上門了，嗓門大得半條街都聽得見。`,ch:[
      {t:'出力調解，以工抵債',r:()=>ok('你陪著她兒子去見債主，談定了寬限與以工抵債的辦法。老婦人拉著你的手，半天說不出話。因果+1。',1224,karma(1))},
      {t:'代為還清（由委託金支付）',r:()=>ok('委託金直接交到債主手上，借據當場燒了。因果+1。',1224,karma(1))},
      {t:'中途放棄',r:()=>fail('你終究沒有插手這樁家務事。')}]};
    case 'h14':return {...base,foe:'護幼母獸',t:`${d.o}\n\n水源・上游落石堵住大半山澗，只剩一道細流。泥地上滿是渴獸刨的坑。\n足跡・蹄印繞開獵戶的陷阱，急亂地直奔水塘。牠們在找水，並非被獵人追趕。\n傷獸・幼獸嘴唇乾裂，漸漸落在後頭。母獸頻頻回望，再拖下去，恐怕要闖村搶水了。${wtDaysLeft(a)<3?'\n交期不足三日，已來不及守三夜。':''}`,ch:[
      {t:'下水搬石引澗復流，守水塘三夜（全額・因果 +1）',c:()=>wtDaysLeft(a)>=3,r:()=>{
        if(!passDays(3))return '';
        return ok('第三夜，最後一隻幼獸也跟著母獸回了嶺。田地保住了，獵場也平安。老樹精記下這份人情。因果 +1。',a.amt,karma(1))}},
      wtFightCh('當日入嶺驅獸，恐傷幼獸',()=>ok('獸群退回深山，村民鬆了口氣。一隻幼獸卻在混戰中受了傷。老樹精說：「你趕走的是渴，不是禍。」名聲 +1，因果 -1。',a.amt,()=>{fame(1)();karma(-1)()}),()=>fail('護幼母獸猛撲過來，你沒能趕走獸群。')),
      {t:'只回報缺水的真因（八成）',r:()=>ok('村民和獵戶只得自己搬石守夜。報酬八成。',Math.round(a.amt*.8))}]};
    case 'h15':return {...base,t:`${d.o}\n\n阿鑄・淬火一次就準，手藝最好。可他把廢件踢進爐灰，問起來還說是旁人放的。\n石頭・錘法穩，手藝中等，做得慢。打壞了自己拿來請教，歇手時還替營裡的老婦人白修了一把鋤頭。\n大牛・力氣最大，自知悟性不高，只求做粗活、學看火。鐵匠已答應留他做爐務助手，不在兩名傳藝人選之中。`,ch:[
      {t:'薦石頭，試用三個月、每日清點爐料（全額）',r:()=>ok('鐵匠放心收下石頭。手藝得慢慢磨，這陣子師父仍要多費力，好在營裡的農具不會斷供。因果 +1。',a.amt,karma(1))},
      {t:'薦阿鑄，親自擔保、約法三章（全額）',r:()=>ok('你出面擔保，與阿鑄約定：不藏廢件、不瞞錯處、不私取爐料。爐前三兩錘落下，活計快了，鐵匠的絕活也有了傳人。名聲 +1。',a.amt,fame(1))},
      {t:'只看手藝，點阿鑄，不作擔保（八成）',r:()=>ok('「我知道他手巧，可這人靠得住嗎？」鐵匠仍拿不定主意。考較只做了一半，報酬八成。',Math.round(a.amt*.8))}]};
    case 'h11':return {...base,t:`${d.o}\n\n你先查了井壁的裂縫，再上山取了修井的石料，守著石匠一塊一塊砌好。`,ch:[
      {t:'守著石匠完工',r:()=>ok('井壁補好了，第二天清晨，井水漲回了原來的高度。名聲+1。',1440,fame(1))},
      {t:'中途放棄',r:()=>fail('你把石料留下，先走了。')}]};
    case 'h12':return {...base,t:`${d.o}\n\n逃難的鐵匠接過拓圖，對著光看了很久：「是這裡……我們村就是從這道裂口逃出來的。」`,ch:[{t:'把拓圖交給鐵匠',r:()=>ok('鐵匠把拓圖收進懷裡，說要帶給還在找路的鄉親。',2250)}]};
    case 'h13':return {...base,foe:'夜襲的魔修',t:`${d.o}\n\n第九夜，風裡傳來魔氣。`,ch:[
      wtFightCh('守住燈與路標',()=>{const clean=(S.inj||0)<=(a.inj0||0);return ok(clean?'你守住了燈，路標一塊沒倒。十日期滿，老卒接過燈，眼眶紅了。名聲+2。':'你守住了界口，但燈滅過一回、你也帶了傷。名聲+2。',clean?4500:3600,fame(2))},()=>fail('魔修太強，你帶著老卒退回村裡。')),
      {t:'撤退',r:()=>fail('你把燈交還老卒，撤回了村裡。')}]};
  }}
  const tx=`${d.c}託你：${d.d}。\n\n（${d.n}・${WT_LOC[loc]}）`,s=d.sk.k,full=a.amt,eight=Math.round(a.amt*.8);
  switch(s){
    case 'gather':return {...base,t:tx,ch:[{t:'動手取得',r:()=>ok('東西到手，記在委託紀錄裡，回去交差。',full)}]};
    case 'carry':return {...base,t:tx,ch:[{t:'送到委託人手上',r:()=>ok(`你把東西交到${d.c}手上。`,full)}]};
    case 'fix':return {...base,t:tx,ch:[{t:'動手修好',r:()=>ok('委託人備好了材料，你花了些工夫修好了。',full)}]};
    case 'catch':return {...base,t:tx,ch:[{t:'勸他把東西交還失主',r:()=>ok('你先確認了失主和證據，那人低頭把東西還了回去。',full)},{t:'把人交給委託人',r:()=>ok('證據確鑿，你把人交給了委託人處置。',full)}]};
    case 'probe':return {...base,t:tx,ch:[{t:'公布查到的真相',r:()=>ok('你把來龍去脈說清楚，大家都服氣。名聲+1。',full,fame(1))},{t:'私下了結',r:()=>ok('你把事情私下處理掉，沒有聲張。',eight)}]};
    case 'talk':return {...base,t:tx,ch:[{t:'談到雙方都滿意',r:()=>ok('你兩頭奔走，終於談出一個雙方都點頭的辦法。',full)},{t:'照規矩裁定',r:()=>ok('你照規矩定了先後，有一方不太高興，但還是照辦了。',eight)}]};
    case 'trade':return {...base,t:tx,ch:[{t:'撮合成交，照例抽成',r:()=>ok('買賣談成，你照行規抽了成。',full)},{t:'讓利給雙方',r:()=>ok('你沒拿抽成，把好處讓給了雙方。因果+1。',eight,karma(1))}]};
    case 'seek':return {...base,t:tx,ch:[{t:'帶回本人',r:()=>ok('你找到了人，一路把他帶回來。家人團聚。因果+1。',full,karma(1))},{t:'只替他傳話',r:()=>ok('你找到了人，他說還不能回去，你替他把話帶到。',eight)}]};
    case 'slay':return {...base,foe:F,t:tx,ch:[wtFightCh(`驅退${F}`,()=>ok(`你把${F}趕得遠遠的。名聲+1。`,full,fame(1)),()=>{return `${F}比想像中難纏，你先退了回來。這張委託還在，可以再來。`}),{t:'先回去',r:()=>'你決定先回去準備。這張委託還在。'}]};
    case 'escort':if(d.calm)return {...base,t:tx,ch:[{t:'一路護送（十天）',r:()=>ok('一路平安，順利送到。',full)}]};
      return {...base,foe:F,t:tx+`\n\n半路上，${F}擋住了去路。`,ch:[{t:'繞路走',r:()=>ok('你們繞了遠路，平安抵達。',eight)},wtFightCh(`迎戰${F}`,()=>ok(`你打退了${F}，護送的人毫髮無傷。名聲+1。`,full,fame(1)),()=>fail(`${F}太強，你護著人退了回去。`))]};
    case 'ward':case 'guard':if(d.calm)return {...base,t:tx,ch:[{t:'守滿十天',r:()=>ok('十天平平靜靜地過去。',full)}]};
      return {...base,foe:F,t:tx+`\n\n守到第八天，${F}找上門來。`,ch:[wtFightCh(`迎戰${F}`,()=>ok(`你擋下了${F}，守滿了十天。名聲+1。`,full,fame(1)),()=>fail(`你擋不住${F}，只得撤退。`)),{t:'撤退',r:()=>fail('你沒有冒險，撤了回來。')}]};
  }
  return base}
OH.wtgo=k=>{const a=wtAccOf(k);if(!a||a.st===2||!S||S.dead)return;const d=wtDef(k);
  /* 甲案：來不及就擋下，不扣日數、坐騎、傳送，也不動委託清單 */
  if(wtLate(a,d)){modal(`<h3>來不及在期限內辦完</h3><p>「${esc(wtTitle(d,a))}」要 ${wtDaysEst(d)} 天才辦得完，但交期只剩 ${Math.max(0,wtDaysLeft(a))} 天（${wtDueTxt(a)}）。現在出發會在路上過了交期、拿不到報酬，所以先不出發。${wtTpShort()&&!wtGuard(d)?`<br>你選了傳送，但傳送要 ${TP_COST()} 靈石、身上只有 ${S.stones||0}，出發時會改成騎乘或步行，所以照那個天數算。`:''}</p><p class="small">沒有花任何時間或東西。可以放棄這張，或下次早點出發。</p><div class="row"><button data-m="wtback">回委託板</button><button class="go" data-m="close">關閉</button></div>`);return}
  closeModal();
  touring=false;const g=wtGuard(d)||d.k==='h1';if(!g)useTp();const td=wtDays(d);if(!g)S.tpNext=0;const started=practiceClock();a.inj0=S.inj||0;if(!passDays(td))return;practiceGain('field',started,.3);
  if(!wtAccOf(k))return;
  log(`前往${WT_LOC[d.loc]}辦江湖委託「${wtTitle(d,a)}」，${wtGuard(d)?`守了${td}日`:td?`來回${td}日`:'當天來回'}。`,'dim');
  showEvent({id:'wt',n:`江湖委託・${WT_LOC[d.loc]}`},wtEvent(a,d));
  if(WT_PACKS[k]||d.choices)save()};
/* 坊市看價：打開「藥材行」就算看過牌價 */
document.addEventListener('toggle',e=>{const t=e.target;if(!S||!t?.matches?.('details[data-shop="herbs"]')||!t.open)return;const a=wtAccOf('h2');if(a&&a.st!==2){wtDone('h2',22);log('記下了藥材行凝露草的牌價。回委託板交報。','gold');save();render()}},true);
/* 閉關一月：接單後真的閉關滿一個月 */
{const sc=secludeCore;secludeCore=function(){const m0=S?.m;const r=sc.apply(this,arguments);try{if(S&&!S.dead&&S.m>m0){const a=wtAccOf('h3');if(a&&a.st!==2){a.sec=(a.sec||0)+(S.m-m0);if(a.sec>=1){wtDone('h3',23);log('閉關滿一個月，前輩的委託可以交付了。','gold')}}}}catch(e){}return r}}
/* 煉虛「接續章節」：真的選了破局之道才算完成 */
{const j0=OH.jyend;OH.jyend=function(){const r=j0.apply(this,arguments);try{const a=wtAccOf('h12');if(a&&a.v==='a'&&getJy().ending)wtDone('h12',2250)}catch(e){}return r}}
/* 主畫面：閉關面板加上一月／一年／十年（化神後五十年／百年）；下一步按鈕 */
{const s0=secxModal;secxModal=function(){s0();const h=$('card').querySelector('h3');if(!h)return;
  const L=[['c1','一月','p1'],['c12','一年','p12'],['c120','十年','p120']];if(S.realm>=5&&!capDone())L.push(['c600','五十年','p600'],['c1200','百年','p1200']);
  h.insertAdjacentHTML('afterend',`<div class="pick secq">${L.map(([a,n,p])=>{const src=document.querySelector(`.acts [data-a="${a}"]`);return `<button data-m="secq" data-id="${a}" ${src?.disabled?'disabled':''}><b>${n}</b><small>${esc($(p)?.textContent||'')}</small></button>`}).join('')}</div><p class="small">或在下面自訂年數：</p>`)}}
OH.secq=a=>{closeModal();document.querySelector(`.acts [data-a="${a}"]`)?.click()};
{const r0=render;render=function(){const out=r0.apply(this,arguments);try{const lc=$('longCave');if(lc)lc.style.display='none';wtNextRender()}catch(e){}return out}}
/* 委託地點辦完事：結果視窗改成「回委託板／回洞府」 */
{const rb0=resBtns;resBtns=function(){if(curArea?.id==='wt'&&!S.pendJ)return '<button data-m="wtback">回委託板</button><button class="go" data-m="close">回洞府</button>';return rb0.apply(this,arguments)}}
OH.wtback=()=>{closeModal();wtModal()};
