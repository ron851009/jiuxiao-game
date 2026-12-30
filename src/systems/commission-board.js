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
// 地方委託沿用原稿指定格位。骨架按名聲核價，手寫按額鎖價。
wtCase(2,1,'home','guide','送娃上學','私塾先生',
  '山腳的孩子今天頭回進學。昨夜一場雨，近路上的石階生了青苔，幸好山壁還釘著扶索。沿溪繞行平坦，趕到時早課怕是散了。最小的孩子抱緊了新書包。',
  [['收好書包，帶孩子逐個牽索上山','你走在最滑的那一側。最後一個孩子跨過門檻時，先生剛敲響上課的竹板。'],
   ['走溪邊大路，請先生留一份字帖','你們到時已在下課。先生留了字帖，孩子們坐在廊下補寫自己的名字。',8]],{slot:3,tip:'趕上早課領全額，繞道補課領八成。'});
wtCase(3,1,'home','probe','找偷雞賊','養雞的王嬸',
  '王嬸指著泥地的鞋印，認定隔壁少年偷雞。可那雙腳印只到籬笆外。雞舍門閂沒動，牆根小洞裡沾著黃毛，洞外一串五趾小印拖著雞羽。',
  [['循小印查洞，請王嬸補牆','柴堆下的黃鼠狼正咬著雞翅。王嬸堵好洞，送了兩顆蛋去給少年賠禮。'],
   ['只記下洞口和足跡，請她守夜','王嬸當晚看清了鑽洞的黃鼠狼，自己把雞舍修好了。',8],
   ['拿鞋印指認少年','少年捲起褲腳幫你鑽進柴堆，驚出一隻黃鼠狼。王嬸收回了託付。',0]],{slot:1,tip:'循跡查清領全額，只留線索領八成。誤指鄰人失效。'});
wtCase(4,1,'home','fix','修水車','青石村村長',
  '水車木軸裂了。上田昨夜剛灌過，下田的秧苗已捲了葉。木匠帶來新軸和一截竹槽，換軸得停水半天。',
  [['先架竹槽引水救下田，再換軸','竹槽只夠流一股細水，正好潤過最乾的幾畦。傍晚水車轉動，上下田都喝到了水。'],
   ['先停水換軸，照原次序放水','水車修好了，下田卻有一畦得補秧。村長把一部分工錢留給了補苗的人。',8]],{slot:2,tip:'村裡備料。保住秧苗領全額，只修好水車領八成。'});
wtCase(5,1,'home','probe','查井水味','老郎中',
  '村人說井水發苦。你用新吊桶打上來的水清甜，公用木桶倒出的水卻發褐。桶底夾層裡泡著一把苦楝葉，正有人排隊等著挑水。',
  [['換掉木桶，當眾比對兩桶水','村人聞過泡爛的葉子便明白了。你洗清夾層，又請人把枝條修短，井邊恢復了人聲。'],
   ['先封井送樣，等郎中來驗','郎中查出是桶底的苦葉。這半日裡，各家只好走遠路挑水。',8]],{slot:0,tip:'查明並恢復取水領全額，送樣待驗領八成。'});
wtCase(73,1,'home','judge','村口義診','義診郎中',
  '村口義診只剩兩包退熱散，三戶都排到了案前。郎中已在兩名發熱孩子的方子上畫了圈，第三戶是來替病癒的家人備藥。隊首卻是備藥的老人。',
  [['照圈發藥，替老人登記下次補領','老人把籃子挪開，還替抱孩子的母親扶住藥碗。郎中給他寫下了補領的日子。'],
   ['請郎中重排號牌，自己留下謄冊','你謄好了三家的病冊。郎中暫停看診，親自向老人解釋缺藥的緣故。',8]],{slot:1,fixed:22,tip:'依醫囑分藥並登記領全額，只謄冊領八成。'});
wtCase(74,1,'home','seek','找回風箏','村口的小滿',
  '小滿的燕子風箏掛在老榆樹上。那是姊姊離鄉前畫的，紙翅薄得透光。風箏線繞過枝杈，旁邊還有一窩雛鳥。',
  [['爬上樹，從枝杈背面解開線結','你把風箏平托下來，窩裡的雛鳥還在睡。小滿摸摸完整的紙翅，跑回家找線軸。'],
   ['借竹竿托住紙翅，請孩子剪線','風箏順著竹竿滑下來。小滿把斷線重新打結，這回選了曬場試飛。']],{slot:0,fixed:20,tip:'取回紙鳶即可，兩種做法同酬。'});
wtCase(15,2,'east','probe','查假銀票','錢莊掌櫃',
  '清河渡口的三家茶攤都收到了同號銀票。攤主說，換零錢的人每次都拿著同一塊藍漆船牌。那條船還沒離岸。',
  [['悄悄核船牌，請三名攤主分別認人','三人指向同一個貨郎。巡丁在他的錢袋裡找到整疊同號票，連刻版也查了出來。'],
   ['先扣下假票送回錢莊','錢莊及時停兌這一號銀票，卻沒追到刻版的人。',8],
   ['站在船頭高喊要搜藍牌船','有人從船尾跳進小艇，帶走了刻版。掌櫃無從追查，只好撤單。',0]],{slot:3,tip:'查到源頭領全額，止兌領八成。走漏風聲失效。'});
wtCase(17,2,'mist','check','查霧中燈','山口獵戶',
  '黑霧山脈的岔路上，採藥人常把藍光當成客棧的燈，走進亂石坡。你跟到一截枯骨旁，風一吹，磷火便貼著地面換了位置。',
  [['給真路掛高燈，帶獵戶辨認磷火','回程時又起了霧。獵戶只認高過頭頂的那盞燈，帶著兩個迷路的藥農回到山口。'],
   ['封住岔口，向獵戶說明火光來歷','獵戶終於敢進山了。岔口的繩子卻也封了近路，藥農得多走半里。',8]],{slot:2,tip:'辨明磷火並留下路標領全額，暫封岔口領八成。'});
wtCase(19,2,'east','guard','守說書場','渡口說書人',
  '第十晚，船工衝上臺扯住說書人的袖子。書裡那個捲款逃跑的船伕，竟用了他亡兄的真名。他帶來了兄長殉船的撫卹文書。臺下看客已經開始起鬨。',
  [['請他出示文書，讓說書人當場更正','說書人念完撫卹文書，重新給書裡的惡人起了名字。船工坐回長凳，安靜聽完了散場鼓。'],
   ['提早散場，另約兩人對證','你分開了兩人。次日說書人貼出更正，昨夜那場書卻沒能說完。',8],
   ['撤走，讓臺上自行處置','臺下的人都擠上了臺，說書人只得退票。',0]],{slot:4,guard:1,tip:'護場十日。查證後平安散場領全額，提早散場領八成，撤走失效。'});
wtCase(21,2,'east','guide','趕鐵嘴龜','清河船家',
  '渡船剛換的新纜又被咬起了毛。鐵嘴龜只咬那段沾著魚油的繩頭，旁邊曬乾的麻索卻完好。船家手裡有塊沾油的舊網。',
  [['用舊網把龜引到淺灘，洗淨繩頭','龜一路追著油味游遠。船家把魚油罈搬離纜樁，這回連一股麻絲都沒再斷。'],
   ['解開沾油的纜，改泊外樁','渡船暫時安全了，船家還要另找人修理那條舊纜。',8],
   ['放下舊網離開','船家趕在纜斷前移船，另請人來。',0]],{slot:4,tip:'保纜驅龜領全額，移泊領八成，撤離失效。'});
wtCase(77,2,'east','check','鏢局夜話','老鏢師',
  '老鏢師想替徒弟留下舊路圖。口述說第三更從西橋過河，押鏢簿卻寫著交了渡錢。你翻到那年的縣志，西橋直到次年才落成。',
  [['按渡錢記錄標出舊碼頭','老鏢師盯著那筆小錢，忽然記起當年替全隊擺渡的啞船夫，把船夫的名字也補在圖旁。'],
   ['把橋與渡口分成年代不同的兩條路','徒弟取來新圖對照。老鏢師把舊路畫成虛線，提醒後人別把兩趟鏢混成一趟。']],{slot:0,fixed:59,tip:'核清舊路與年代，兩種記法同酬。'});
wtCase(78,2,'east','guide','河燈祈願','夜渡船主',
  '船主替遠行的水手備了一排河燈。偏偏今晚有糧船進港，船頭靠一對紅燈認航道。船主看著滿筐紅紙，怕一番好意把人引上淺灘。',
  [['改用白紙罩，在回水灣寫願放燈','白燈慢慢聚在灣內。糧船循紅燈入港，水手隔水讀出了岸上人寫的平安二字。'],
   ['只在岸邊點燈，等糧船靠好再交還','船主守在燈旁直到卸貨，將沒寫完的心願帶回了船艙。',8]],{slot:2,fixed:70,tip:'分清航燈並陪放領全額，只點岸燈領八成。'});

wtCase(26,3,'north','guard','送糧入村','退伍老兵',
  '糧車被一群空著手的災民攔下。村裡按名冊發糧，一袋也少不得。老兵卻認出領頭的女人，她正是冊上失散的戶主，手裡還拿著半張糧票。',
  [['核對票根，帶領糧的各戶一同入村','兩半糧票合縫，老兵把失散戶領到車旁。糧袋在公倉前當眾開封，沒有一戶被漏掉。',10,1],
   ['先護車入倉，再派人接應','糧食如數入倉。等人帶著名冊折返，已有幾戶走遠，只好為他們留糧。',8]],{slot:4,tip:'核票接人領全額，先入倉領八成。'});
wtCase(28,3,'north','fix','修烽火台','守軍老卒',
  '東臺的引火槽漏油，修復後得試火。老卒拿出軍令，日間一股黑煙就是敵襲，試火得由兩臺同時掛白旗。西臺還沒收到消息。',
  [['先遣快馬約好白旗，再換槽試火','兩面白旗同時升起。你試出了槽底最後一道漏縫，封好後才交還火種。'],
   ['換槽後先試水，留待守軍驗火','新槽不再漏水。老卒扣下試火的工錢，留給明日兩臺同值的人。',8]],{slot:3,tip:'守軍備料。驗火領全額，僅試水領八成。'});
wtCase(34,3,'north','seek','找斥候','烽臺哨長',
  '受傷的斥候躺在乾溝裡，腿骨已折。巡兵正往一座被拆了橋板的木橋去。溝外有哨亭，斥候攥著一支示警響箭。',
  [['先用響箭通知哨亭，再就地固定傷腿','哨兵聽到約定的三聲短哨，截回巡兵。你和趕來的援手合力抬回傷員。',10,1],
   ['先背他回營，當面報信','軍醫接過傷員時，巡兵已走到斷橋前。眾人摸黑折返，好在沒有傷亡。',8,1]],{slot:3,tip:'救人並及時示警領全額，回營再報領八成。'});
wtCase(79,3,'north','talk','邊城夜市','夜市市正',
  '兩個攤販拿著同號木牌，一個賣熟食，一個補皮靴。牌背各刻半輪日頭，原來市正把同一個位置分作早晚兩場。新換的更夫卻沒敲交班鑼。',
  [['請更夫補敲鑼，留一刻鐘讓鞋匠收攤','鞋匠縫完最後一針，食攤也趕上散值的人潮。市正把交班時刻刻在牌背。',10,1],
   ['先挪空巡道，等市正分攤','你守住了通道。市正趕到才騰出位置，熟食早就涼了。',8]],{slot:3,fixed:228,tip:'調妥交班領全額，只疏通人潮領八成。'});
wtCase(80,3,'north','teach','荒村學堂','學堂掌事',
  '駐軍要把學堂的桌板拆去補營門，說軍籍上只剩兩個學童。掌事掀開課桌蓋，裡面放著十幾本夜課簿。白天放羊的孩子，只有晚上才來認字。',
  [['請守軍旁聽夜課，重登名冊','燈亮後坐滿了三排。守軍把夜學生也抄進名冊，轉去拆廢馬棚的木板。'],
   ['跟掌事清點閒桌，只交空置的板材','你把兩張小桌拼成一排，騰出三塊板。孩子們在新長桌底下刻下各自的位置。']],{slot:0,fixed:171,tip:'保住夜課座位即可，兩案同酬。'});
wtCase(81,3,'north','visit','老兵的酒','退伍老兵',
  '老兵買了兩壺酒，請你陪他上坡祭拜同袍。碑上只有七個名字，他卻擺了八個杯子。最後一杯，他端了好久也沒倒下去。',
  [['坐在碑旁，等他說出第八人的名字','「那是替我們趕車的阿福，沒入軍籍。」你替他扶住小木牌，看著他一筆一畫刻完。八杯酒終於都斟滿了。',10,0,1],
   ['幫忙擺好祭品，讓他獨坐','老兵向你抱拳。走到坡下時，你聽見他正招呼一位叫阿福的人喝酒。',8]],{slot:1,fixed:194,tip:'陪祭聽完領全額，送達祭品領八成。'});
wtCase(39,4,'beast','probe','查假妖丹','妖市管事',
  '妖市有幾家藥鋪買到染過色的石丸。三張收據出自不同攤位，封袋的火漆裡卻都壓著同一片斷鱗。明早藥鋪就要開爐。',
  [['先封存同印的袋子，再循火漆查貨棧','開爐前管事截下了最後兩袋。貨棧的印模果然缺了半片鱗，失主一一取回貨款。'],
   ['沿街示警，請各家自行清點','藥鋪把假丹揀了出來。消息傳到貨棧時，掌印人帶著銀錢溜走了。',8]],{slot:3,tip:'截貨追源領全額，示警止損領八成。'});
wtCase(41,4,'east','check','查船沉因','江上船家',
  '東灣沉了條新船，船主說是暗礁。潛下去看，船底沒有刮痕，排水塞卻從艙內拔走了。修船簿上「塞回木栓」一欄空著。',
  [['查修船交接，請船主和船匠對簿','學徒承認清艙後忘了裝栓。船行收回向引水人索賠的狀紙，船匠接下修船的費用。'],
   ['只交船底拓痕，排除觸礁','引水人洗清了嫌疑。至於誰該賠船，兩家還得另請人查驗。',8]],{slot:3,tip:'釐清責任領全額，只排除觸礁領八成。'});
wtCase(43,4,'beast','guard','守鑑寶師','妖市鑑寶師',
  '護場第十日，鑑寶師驗明一枚妖丹為真，卻發現兩家都把它抵了債。債主各帶人堵在門前，誰先聽見結果就要動手搶。',
  [['先合封丹匣，讓兩家同時聽鑑詞','兩家在封條上各按一印，聽完鑑詞便轉去追討重複抵押的商人。'],
   ['護送鑑寶師從後門去公堂宣讀','鑑寶師和丹匣都平安到了公堂。門外的人白等半日，會場另請人善後。',8],
   ['撤離會場','兩家撞開門，鑑寶師只得中止宣讀。',0]],{slot:4,guard:1,tip:'守十日並當面宣讀領全額，轉交公堂領八成，撤離失效。'});
wtCase(82,4,'beast','talk','妖市夜宴','狐族商人',
  '宴席剛開，人族鹽商就要撤走所有鹽罐。妖族廚子按「一尾一碟」報席數，把九尾狐一家算成了二十七席。鹽商卻是按客人的人頭付錢。',
  [['按實坐席數收錢，另秤已開封的鹽','廚子退回空席的錢，鹽商照秤補足用量。九尾狐笑著把尾巴都收到了凳子底下。',10,1],
   ['請兩家各自封存帳本，宴後再談','席面總算續上了。散席時，兩家還在爭那十八張空凳的錢。',8]],{slot:3,fixed:600,tip:'當席調停領全額，延後議帳領八成。'});
wtCase(83,4,'east','guide','江上聽潮','夜航舵手',
  '江心分成兩汊。舵手教你聽水，拍在石壁上有回聲的是深槽，連成一片碎響的是淺灘。今夜左邊碎響密，右邊每隔一息就有回聲。',
  [['循右汊的回聲進深槽','竹篙探不到底。船貼著石壁安然通過，舵手把這一晚的水位記在航簿上。'],
   ['先在左汊下篙試深','篙尖才沒入半尺就碰沙。你叫停船頭，改走右汊，把淺灘的位置圈在圖上。']],{slot:0,fixed:450,tip:'確認航道並走完夜航，兩案同酬。'});
wtCase(84,4,'east','rescue','江心救船','擱淺客船的船主',
  '清河退潮，客船斜擱在沙洲上。小艇一次只能接人或卸貨。岸上的纖夫等你打手勢，船一浮起來，他們就能把船拉正。',
  [['小艇先接乘客，岸上合力牽纜','最後一位老客踩上跳板，你才揮手。纖夫一齊用力，客船離開沙脊，無人落水。',10,1],
   ['先把沉重的貨箱運走','船身浮起時猛地一晃，客人跌坐在艙板上。你指揮纖夫拖船靠岸，再逐一扶人下船。',8],
   ['放下纜繩撤走','纖夫不敢擅自發力，船主要另尋幫手。',0]],{slot:4,fixed:900,tip:'先接乘客領全額，先卸貨領八成，撤走失效。'});

wtCase(51,5,'home','probe','查冒名收禮','青石村村長',
  '有人冒用村長的名帖收賀禮。村長怕張榜追查，送禮的孤老會被笑話。你發現收條上都畫著同一個米行的押記，米行已將賀禮逐件入帳。',
  [['公布假帖印記，讓失主憑收條私下認領','米行依帳退了禮，村口只掛假帖的樣子，沒有一個送禮人的名字。',10,1],
   ['先追回禮物，挨家送還','村長親自登門道謝。有幾戶已經搬走，剩下的禮物暫存祠堂。',8,1]],{slot:4,tip:'澄清並退清領全額，先追回領八成。'});
wtCase(54,5,'home','talk','談山林界','採藥人與獵戶',
  '獵戶沿著山脊下套，採藥人得穿過套索才能到背陰坡。獵戶不能把獸徑全讓出來，藥農也不能等到冬天再採。兩家都願出人巡界。',
  [['沿舊炭道留一條無套通路，兩家輪巡','第一日巡界，獵戶親自拔了路旁的套樁。藥農也繞過新標出的獸徑。',10,1],
   ['清晨採藥，午后設套，每日收樁','兩家各派一人交接。雖得天天拆裝，藥農能趕上晨露，獵戶也守住了夜路。',10,1],
   ['把整片背陰坡封到入冬','採藥人拿出枯萎的藥葉，拒絕在界約上按印。',0]],{slot:4,tip:'兩家簽約即領全額，談崩失效。'});
wtCase(85,5,'home','visit','村史編修','修志的村長',
  '祖母說洪水那年是她家開倉，兒子記得米從祠堂搬出，孫女卻在舊帳上找到全村的捐米指印。村長只給你留了一頁寫救荒的事。',
  [['按日期排出借倉、集米和發放三件事','祖母認出祠堂借倉的手印。原來米是眾人湊的，倉是她家借的，分米時才搬到祠堂。'],
   ['並列三代口述，附上捐米簿拓印','孫女把各家模糊的指印描在頁邊。日後翻志的人，能自己對照三段記憶。']],{slot:0,fixed:1080,tip:'留存三代證詞，兩種編法同酬。'});
wtCase(86,5,'beast','plant','樹精的種子','老樹精',
  '山火燒過萬妖嶺北坡。老樹精把最後一顆種子放進你掌心，說它一碰濕土就會裂殼，第一夜最怕山鼠。採集隊天亮也要翻過山脊。',
  [['親手種在濕土裡，搭石圈守一夜','夜半石圈外響起細碎的抓撓聲。你守到第一片嫩葉舒開，才把石圈留給小樹。',10,0,1],
   ['用乾苔裹好，交採集隊帶過山','領隊把種子收進貼身口袋，答應抵達後再拆苔下種。你把他的口信帶回給老樹精。',8]],{slot:3,fixed:1440,tip:'親種守夜領全額，轉交領八成。'});
wtCase(62,6,'north','guard','護難民隊','逃難的鐵匠',
  '關門前只夠過最後一隊車。帶路的腳夫索要雙倍腳錢，不肯再推載著病人的板車。鐵匠看著自己的兩車鍛具，說扔了就沒了全家的生計。',
  [['拆開鍛具分擔，用空車輪替推病人','大錘換了好幾雙肩膀，最後一車終於進關。鐵匠支起爐子，頭一件事便是替眾人修車。',10,1],
   ['把重車寄在驛棚，先送人過關','人都過了關。鐵匠拿著寄存的木牌，還得湊錢僱下一趟車。',8]],{slot:4,tip:'人與鍛具同過關領全額，寄車先送人領八成。'});
wtCase(63,6,'north','probe','查偷換藥材','邊城藥鋪掌櫃',
  '難民營的藥袋裡混進了乾草。袋口的雙結只有轉運站才用。掌櫃有一箱封存的備藥，得有兩人簽名才能動用，送貨的騾隊正要出城。',
  [['請營醫與掌櫃簽字發備藥，持樣追車','藥鍋沒斷火。你在第一輛車的夾層找到原藥，雙結上的印泥和轉運站管事的印章相合。'],
   ['先留在營裡逐袋揀藥，抄下結法報官','營醫湊齊了今日的藥。官差依結法查到管事，騾隊裡的原藥卻已散賣。',8]],{slot:3,tip:'保住供藥並追回原貨領全額，只查明領八成。'});
wtCase(64,6,'north','fix','修淨水器','營地鐵匠',
  '井口取出的水是清的，過了淨水器反倒浮著黑渣。濾砂槽裂了，出水管裡也積了炭粉。營醫急著煮水，洗衣棚還開著大閘。',
  [['先關洗衣閘，換槽後放掉頭一桶水','第一桶沖出滿管炭粉，第二桶才澄清。醫棚先取水開鍋，鐵匠復開洗衣閘。'],
   ['只換裂槽，請鐵匠接手清管','濾槽不漏了。鐵匠把第一批水引去洗衣棚，清完管才敢供給醫棚。',8]],{slot:3,tip:'鐵匠備料。恢復醫棚用水領全額，只修槽領八成。'});
wtCase(88,6,'north','visit','老卒家書','守路老卒',
  '送信的船就要離岸。老卒讓你寫「一路平安」，又問女兒若照常從北道來探親，會不會碰上落石。他不想讓家裡擔驚受怕。',
  [['寫明北道落石，畫出安全的南道','老卒在南道旁添上一家可借宿的茶棚。他把信折好，說女兒這回可以放心來了。',10,0,1],
   ['照口述報平安，另囑她等開春再來','老卒按了手印，把信交給船家。「等到開春，路總該修好了。」']],{slot:0,fixed:2250,tip:'報信同酬。是否寫明路況由你決定。'});
wtCase(89,6,'north','build','難民新村','營地木匠',
  '地契已定，木匠要在第一場雪前搭好屋架。河灘近水，樹腰上卻有去年的洪痕。坡後避風，離井遠。靠村界的空地正是牛車的轉彎處。',
  [['選背風坡，和木匠搭棚鋪挑水階','雪落下時，棚頂紋絲未動。孩子們踩著新石階上坡，一桶水也沒有灑。',10,1],
   ['在村界退讓車道，幫忙架起兩排窄屋','牛車轉得過彎，新屋也封好了頂。木匠把朝風的一面加釘了兩層板。',10,1],
   ['標出洪痕以上的地界，讓木匠自行搭建','你圈出安全線。木匠少了一雙扶樑的手，先搭好一間大通鋪讓人避雪。',8]],{slot:3,fixed:3000,tip:'參與建屋領全額，只定址領八成。'});

// 跨境界只用一個 ID。第四格衝突時可占更高空格，仍按原格計價。
wtCase(93,0,'north','invite','朝廷招賢','持節使者',
  '邊城公署裡，使者將空白的客卿名帖推到你面前。客卿不領俸祿，能帶巡關文書過哨卡。來日邊軍若有疑案，盼你肯走一趟。',
  [['署名受聘，領巡關文書','使者蓋下官印，把文書交給你。日後聲望足夠時，邊軍便可託你巡關。',10,2],
   ['退回名帖，只收面談禮金','使者收起文書，仍以賓禮送你離開。你保住了自由身，也辭去了這趟巡關的資格。',8]],{slot:2,tip:'受聘領全額並可受邀巡關，無月俸。婉拒領八成，放棄客卿後續。'});
wtCase(92,0,'north','guard','邊境巡查','邊城守將',
  '巡到第十天，你看見一排倒穿的軍靴印。腳尖朝外，泥土卻向城裡翻起，印子盡頭有輛空糧車。身後的哨兵等你下令。',
  [['封住城內車道，沿輪印追查','你在車底找出一捆軍哨。守將連夜換了哨音，潛入的人在下一道關卡露了餡。',10,1],
   ['把足印方位交給守將，依令收隊','守將加派了人手。等第二隊抵達，糧車已經不見。',8],
   ['放棄巡查','你交還令旗，副將接手了最後一段巡路。',0]],{slot:3,guard:1,tip:'巡關十日。處理異常領全額，只回報領八成，撤離失效。'});
wtCase(94,0,'north','talk','兩村稅糧','縣衙主簿',
  '南村有田百畝，洪水沖走一半收成。北村只有五十畝，收成卻足。縣衙只收固定的三十袋糧，兩村都怕今年讓步成了年年的定例。',
  [['今年各出十五袋，附註災年特約','村正都在「僅此一季」旁按下手印。主簿把田冊原數封存，免得來年照抄。'],
   ['照田畝分，准南村分期補交','北村先交十袋，南村勉強認下二十袋的欠條，要求來年重新核田。',8],
   ['要北村獨繳三十袋','北村代表帶著糧車離開，調停破裂。',0]],{slot:2,tip:'兩村認可領全額，分期裁定領八成，談崩失效。'});
wtCase(96,0,'east','probe','查失蹤稅銀','清河縣丞',
  '運銀船封條完好，過秤卻輕了三斤。你查到船身吃水在渡口突然變淺，搬箱的跳板底下還勾著一縷銀袋用的藍麻。',
  [['趁潮未漲掀開跳板，請船伕在旁作證','一袋銀子正吊在木樁下。兩名船伕當場驗秤，缺的三斤分毫不差。',10,1],
   ['先封存秤單，等縣丞來勘驗','你證明了短少發生在卸船時，可漲潮已沖走板下的銀袋。',8],
   ['只查沿途船艙','船艙裡一無所獲。縣丞另派人查案。',0]],{slot:2,tip:'追回稅銀領全額，查明去向領八成，查無結果失效。'});
wtCase(97,0,'east','guard','黑市護貨','黑市貨主',
  '貨主買通了引船人，要你把一船沒有官印的鹽運過清河。棧橋上幾名持刀私販攔路收過橋錢。貨主指向蘆葦灣，那裡能繞行，但要誤了夜市。',
  [['繞蘆葦灣，避開私販','天亮前你送到了鹽。船上的黑旗被人認了出來，碼頭都知道你替誰跑船。',8,-1],
   ['迎戰攔路私販','你打退攔路人，夜市開張前交了貨。巡丁在黑市的貨簿上看到了你的名字。',10,-1],
   ['卸貨退出','貨主自己找船去了，你沒有接手私鹽。',0]],{slot:3,foe:'攔路私販',fight:1,tip:'迎戰勝出領全額，繞路領八成。送達名聲減一，戰敗或退出失效。'});
wtCase(98,0,'north','carry','魔道傳訊','戴斗笠的信使',
  '信使把暗語織進一條腰帶，囑你交給城外補靴人。守軍正在盤查往來的信件，告示上寫著布匹須攤開丈量。暗語只有繫緊腰帶時才看得清。',
  [['攤開讓守軍丈量，出城再繫好','守軍只見一排散線。補靴人拉緊腰帶讀出暗語，同行卻認出了你。',10,-1],
   ['登記為代送的私物，留名通行','腰帶送到了，守軍也留下了你的姓名和去向。',8,-1]],{slot:2,tip:'避開耳目領全額，登記送達領八成。送達名聲減一。'});
wtCase(99,0,'north','share','劫富濟貧','山寨義士',
  '貪官把賑糧藏進自家車隊。你和義士攔下掛私印的那輛車，車底還壓著孤戶的領糧簿。城門已經貼出了捉拿攔車人的告示。',
  [['照冊全數分給災戶','最後一戶也領到了米。義士把你的那份也分出去，官府記下攔車的罪名。',8,-1,1],
   ['留下半車充作酬金','半車米換成了你的酬金。排在最後的災戶空手而回，連義士都不願替你遮掩。',10,-2,-1],
   ['聽見追兵，棄車而走','車隊重新上路，糧食沒有送到災戶手上。',0]],{slot:3,tip:'全分領八成，留半領全額。兩者都損名聲，因果相反。棄車失效。'});
wtCase(100,0,'east','invite','招安使者','招安使者',
  '渡口茶棚裡，使者說你可以修城抵罪。桌上的空白供詞卻留了三格，要填同夥姓名。他說這張紙可以不簽，你要先弄清他肯不肯立下字據。',
  [['要求劃掉空格，只認自己的工約','使者當面塗去三格，寫明只需修牆。交回工約後，你就能接下修城的差事。',8],
   ['請茶棚主人作證，聽完條件','主人聽得清楚，修牆抵的是你自己的過錯。使者留下有兩人手印的工約。',8],
   ['這次不談，退回請帖','使者收起文書，答應改日再約。這次不收錢，也不記過。',0]],{slot:2,tip:'議定工約領八成。暫拒無罰，下月仍可再遇。'});
wtCase(101,0,'north','build','將功贖罪','守城工頭',
  '工期限十日。舊城牆的外磚整齊，裡面的夯土卻一碰就碎。工頭能借到一隊石匠，但要你今天就排好兩班的工序。',
  [['分段拆牆，兩班交錯夯土砌磚','第一段夯實後，石匠接手砌磚，土工轉去下一段。城牆提前修好，第十日驗收通過。',10,5],
   ['親自逐段督工，做滿十日','你用鐵釺逐段驗過牆心，第十日才收工。工頭在抵罪文書上蓋了印。',8,5],
   ['只補外磚，趕交工期','驗收時鐵釺一刺到底。工頭退回文書，這一次抵不了罪。',0]],{slot:3,guard:1,tip:'十日驗收。提前修好領全額，按期領八成，皆加五名聲。偷工失效。'});
wtCase(102,0,'east','judge','洗心革面','招安使者',
  '使者把黑市查扣的一只銀鐲交給你。鐲內刻著失主女兒的乳名，渡口已有人拿著另一只等候認領。這是工約上最後一件差事。',
  [['當眾核對刻字，把銀鐲交還失主','兩只鐲子拼成一對。使者在眾人面前勾銷舊案。往後能否受聘，還得看你的名聲。',8,3],
   ['瞞下銀鐲，拿去典當','你把當銀算進酬金。失主遞了狀紙，使者封存你的招安卷宗，不再受理。',10,-2]],{slot:2,tip:'歸還領八成、名聲加三。私吞領全額、名聲減二，招安結束。'});
function wtInvites(w){
  const f=S.fame||0,done=w.done;
  if(done.j101&&!done.j102)return ['j102'];
  if(done.j100&&!done.j101)return ['j101'];
  const dark=['j97','j98','j99'];
  if(!done.j100&&(w.amnesty||f<=-5&&dark.some(k=>done[k])))return ['j100'];
  if(f<=-5)return dark;
  if(f<8)return ['j94','j96'];
  return done.j93?(w.guest?['j92']:[]):['j93'];
}

function wtCaseEvent(a,d){
  const menu=a.path!=null?d.choices[a.path]:null;
  const choices=menu?menu[2]:d.choices;
  return {id:'wt_'+a.k,foe:d.foe,fixedReward:true,t:menu?menu[1]:d.o,ch:choices.map(([t,result,rate=10,f=0,y=0],i)=>{
    const active=()=>wtAccOf(a.k)===a&&!a.st&&S.m<a.m0+2;
    if(Array.isArray(rate))return {t,c:active,wtNext:()=>{if(!active())return;a.path=i;curEv=wtCaseEvent(a,d);save();renderEvent()}};
    const amount=Math.round(a.amt*rate/10)-(a.med?188:a.deduct||0);
    return {t:d.fight===i?()=>t+'（勝算'+odds(lvl())+'%）':t+(rate===0?'（委託失效）':rate===8?'（八成）':''),r:()=>{
      if(!active())return '';
      if(d.fight===i&&!fight(lvl())){wtFail(a.k);return '私販奪走了貨。你敗退回岸，委託失效，沒有報酬。'}
      if(!rate){wtFail(a.k);return result+'\n委託失效，沒有報酬。'}
      wtDone(a.k,amount);
      a.answer=i;a.answered=svClock();
      // 一併交付，避免放棄後重刷。過去已結算的單沒有這兩欄。
      a.rep=f;a.cause=y;
      return result+'\n回委託板交付可領'+wtPrize(a)+'。';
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
  /* 逾期：接單當月與下一個月都可交，之後失效 */
  const before=w.acc.length;w.acc=w.acc.filter(a=>S.m<a.m0+2);if(w.acc.length<before)log('有江湖委託逾期未交，已經失效。','dim');
  if(w.m!==S.m)wtRoll();else wtTeach();
  return w}
function wtDef(k){if(WT_CASES[k])return {...WT_CASES[k],t:WT_CASES[k].t||wtTier(),k};if(WT_HW[k])return {hw:1,...WT_HW[k],k};const [t,i]=k.split('-').map(Number);const sk=WT_SK[i],R=WT_ROUTE[t],r=WT_RT[t][i],rt=R[r];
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
    const cap=WT_SLOTS[d.t||c.t||wtTier()][d.slot],fm=wtFameOk();
    const base=Math.round(cap*2/3);return {...c,fm:+fm,amt:fm?Math.min(cap,Math.round(base*1.5)):base};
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
function wtDelta(a){
  const fmt=(name,n)=>n?'、'+name+(n>0?'+':'')+n:'';
  return fmt('名聲',a.rep)+fmt('因果',a.cause);
}
function wtPrize(a){
  if(WT_CASES[a.k]&&a.st===2)return '靈石 '+a.amt+(a.med?'＋回春丹 ×2':a.mat?'＋'+ITEMS[a.mat].n:'')+wtDelta(a);
  if(a.deduct)return "靈石 "+(a.amt-a.deduct)+"＋"+ITEMS[a.mat].n;
  if(a.med)return '靈石 '+(a.amt-188)+'＋回春丹 ×2';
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
  // 按曆月隔月輪值，招安或原池已盡可連月。每月最多一張邀請。原格已用時可用較高空格，價碼不變。
  const invites=wtInvites(w).filter(free);
  const urgent=invites.some(k=>['j100','j101','j102'].includes(k));
  if(invites.length&&(urgent||S.m%2===0||WT_SK.every((_,i)=>!free(t+'-'+i)))){
    const k=invites[Math.floor(S.m/2)%invites.length];
    const d=WT_CASES[k],slot=caps.findIndex((_,i)=>i>=d.slot&&!used.has(i));
    if(slot>=0){
      cards.push(wtQuote({k,t,slot}));used.add(slot);
    }
  }
  // 指定格只在空出時輪替。保留一次舊池抽選，避免新案長期佔滿月板。
  const local=Object.keys(WT_CASES).filter(k=>WT_CASES[k].t===t&&!['j50','j66','j76','j87'].includes(k)&&free(k));
  const turns=w.localTurns??={};
  for(let slot=0;slot<5;slot++){
    if(used.has(slot))continue;
    const list=local.filter(k=>WT_CASES[k].slot===slot);
    if(!list.length)continue;
    const key=t+'-'+slot,previous=turns[key];
    const start=(list.indexOf(previous)+1);
    if(start===list.length&&WT_SK.some((_,i)=>free(t+'-'+i))){turns[key]='';continue}
    const k=list[start%list.length];
    if(cards.filter(c=>wtPlay(c.k)===wtPlay(k)).length>=2)continue;
    wtCaseSlot(k,cards,used,free,caps);turns[key]=k;
  }
  const pool=WT_SK.map((_,i)=>`${t}-${i}`).filter(free);
  /* 自己的亂數（以月份與境界為種子），不動遊戲本身的亂數 */
  let sd=(S.m*2654435761+t*97+[...String(S.name||S.n||'')].reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0)|0,7))>>>0;const rr=()=>((sd=Math.imul(1664525,sd)+1013904223>>>0)/4294967296);
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(rr()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  const fm=wtFameOk();
  for(let si=0;si<5&&pool.length;si++){if(used.has(si))continue;const base=Math.round(caps[si]*2/3);cards.push({k:wtDraw(pool,cards),slot:si,amt:fm?Math.min(caps[si],Math.round(base*1.5)):base,fm:fm?1:0})}
  w.cards=cards.sort((a,b)=>a.slot-b.slot)}
const wtHigh=c=>c.slot===4&&(!WT_CASES[c.k]||WT_CASES[c.k].slot===4);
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
  const step3=li(done?'now':'','○'.replace('○',done?'▶':'○'),'回委託板交付',WT_PACKS[a.k]||WT_CASES[a.k]?wtPrize(a)+'・'+wtDueTxt(a):`可領 ${a.amt} 靈石${a.mat&&!a.deduct?`＋${ITEMS[a.mat].n}`:''}・${wtDueTxt(a)}`);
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
    return `<li><div><b>${esc(wtTitle(d,a))}</b><span class="sub">${esc(d.c)}・${wtPrize(a)}${a.mat&&!a.deduct?`（含${ITEMS[a.mat].n}）`:''}</span><small>${st}・${left<=1?'<span class="warn">本月底前要交</span>':'下個月底前要交'}<br>${esc(wtHow(d,a))}</small></div><div class="wt-act">${btn}<button data-m="wtdrop" data-id="${a.k}">放棄</button></div></li>`}).join('');
  const locked=w.acc.length>0;
  const acceptAttrs='data-m="wtacc"'+(locked?' disabled':'');
  const cardHtml=w.cards.map(raw=>{const c=wtQuote(raw),d=wtDef(c.k),op=wtOpenCard===c.k;
    const mat=(d.kind==='fix'||!d.hw&&d.sk.k==='fix')?WT_MAT[d.t]:null;
    const eligible=WT_CASES[c.k]?.t!==0||wtInvites(w).includes(c.k);
    const acc=!eligible?'<small>名聲已變，目前無法接取</small>':c.k==='j50'?`<button class="go" ${acceptAttrs} data-id="j50">全領靈石</button><button ${acceptAttrs} data-id="j50:m">換兩顆回春丹</button>`:mat?`<button class="go" ${acceptAttrs} data-id="${c.k}">全領靈石 ${c.amt}</button><button ${acceptAttrs} data-id="${c.k}:m">靈石 ${c.amt-mat[1]}＋${ITEMS[mat[0]].n}</button>`:`<button class="go" ${acceptAttrs} data-id="${c.k}">接單</button>`;
    return `<li><div><b>${esc(wtTitle(d,c))}</b><span class="sub">${esc(d.c)}・${d.loc?WT_LOC[d.loc]:'委託板'}・${wtPrize(c)}${c.fm?'<span class="gold">（名聲 ×1.5）</span>':''}${wtHigh(c)?'<span class="gold">（本月高價）</span>':''}</span>
      <small>${op?`${wtOpen(d,c)?esc(wtOpen(d,c))+'<br>':''}${esc(wtHow(d,c))}${d.k==='h6'?'<br><span class="warn">選退出就沒有酬勞。</span>':''}`:esc(wtHow(d,c))}</small></div><div class="wt-act">${acc}<button data-m="wtdet" data-id="${c.k}">${op?'收起':'詳情'}</button></div></li>`}).join('');
  const ym=`九霄曆${Math.floor(S.m/12)+1}年${S.m%12+1}月`;
  modal(`<h3>江湖委託板</h3><p class="small">${ym}・每月初最多刷新 5 張，五張全做最多 ${cap} 靈石。接單時就鎖定報酬；接單當月與下個月都可以交，逾期失效。做完的委託不會再出現，湊不滿五張就少一張。</p>
  ${w.acc.length?`<h4 class="wt-active">已接的委託</h4><ul class="items wt-list">${accHtml}</ul>`:''}
  <h4>本月可接</h4>${locked?'<p class="small">一次只能接一件，交付、放棄或失敗後可接下一件</p>':''}${wtTeachPending().length?`<p class="small">新手教學依序解鎖：${wtTeachPending().map(k=>`「${WT_HW[k].n}」`).join('→')}，交付上一件後就會出現（這些格子先留著）。</p>`:''}${w.cards.length?`<ul class="items wt-list${locked?' wt-locked':''}">${cardHtml}</ul>`:wtRealmDone()?'<p class="small">這個境界的江湖委託你都做完了。可以看看「仙途指引」，或繼續外出歷練、下山遊歷；突破到下一個境界會有新的委託。</p>':'<p class="small">本月已無可接的委託。下個月初會再刷新。</p>'}
  <h4>懸賞榜</h4>${gdBtyList()}
  <div class="row"><button class="go" data-m="close">關閉</button></div>`)}
function wtRealmDone(){const t=wtTier(),w=S.wt;return wtInvites(w).every(k=>w.done[k])&&Object.keys(WT_CASES).filter(k=>WT_CASES[k].t===t).every(k=>w.done[k])&&WT_SK.every((_,i)=>w.done[`${t}-${i}`])&&WT_HW_ORDER[t].every(k=>w.done[k])&&(!WT_EXTRA[t]||w.done[WT_EXTRA[t]])}
function wtDone(k,amt){const a=wtAccOf(k);if(!a||a.st===2)return;a.st=2;if(amt!=null)a.amt=amt}
function wtFail(k){S.wt.acc=S.wt.acc.filter(a=>a.k!==k)}
Object.assign(OH,{
  wtdet:k=>{wtOpenCard=wtOpenCard===k?null:k;wtModal()},
  wtacc:(id,click)=>{const w=wtS();if(w.acc.length)return;
    const [k,m]=id.split(':'),i=w.cards.findIndex(c=>c.k===k);if(i<0||w.done[k])return;const c=wtQuote(w.cards[i]),d=wtDef(k);
    const a={k,amt:c.amt,m0:S.m,st:0,v:c.v};
    if(WT_CASES[k]?.t===0&&!wtInvites(w).includes(k))return wtModal();
    if(k==='j100')w.amnesty=true;
    if(k==='h14'||WT_CASES[k])a.fm=c.fm;
    if(k==='j50'&&m==='m')a.med=1;
    if(m==='m'&&d.kind==='fix')[a.mat,a.deduct]=WT_MAT[d.t];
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
    // 只在交付後入簿。未交、撤銷或舊檔未記選項的單不推測經過。
    if(d.choices&&a.answer!=null&&a.answered!=null){
      const path=a.path==null?null:d.choices[a.path];
      const end=(path?path[2]:d.choices)?.[a.answer];
      if(end)(w.receipts??={})[k]??={
        day:a.answered,where:WT_LOC[d.loc],intro:bookText(d.o),
        choice:path?path[0]+'，'+end[0]:end[0],out:bookText(end[1]),end:svClock()
      };
    }
    if(a.rep)S.fame=(S.fame||0)+a.rep;
    if(a.cause)S.karma=(S.karma||0)+a.cause;
    if(k==='j93')w.guest=a.answer===0;
    if(k==='j102')w.amnestyResult=a.answer===0?'returned':'kept';
    const extra={h7:'兩宗聯名的感謝回信也送到了。',h10:'過了幾日，老婦人托人捎來一封回信，字歪歪扭扭，只有一句：「了了，謝謝。」'}[k]||'';
    log(`交付江湖委託「${wtTitle(d,a)}」：靈石 +${a.amt}${a.mat?`、${ITEMS[a.mat].n} ×1`:''}${a.med?"、回春丹×2":""}${wtDelta(a)}。`,'gold');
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
