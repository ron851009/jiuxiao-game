/* ===== V17.6.66 守關者：八地各一位，定點可直達。強度跟著玩家境界走，三檔難度由玩家選 =====
   GUARD：n 名字、k 對手種類（見 FK）、el 屬性、say 登場、pre 開打前的抉擇、act 戰鬥中一次的專屬招、win/lose 結果
   S.gd＝{b:{地點:{w 勝場,cd 可再戰的月份}},cur:{id,t,m 抉擇效果,pre,won}} */
/* 境界守關：築基到煉虛的巔峰期各一位，跟八地守關者是兩條線。r＝境界 */
const PEAK={zhuji:{n:'築基巔峰',r:2},jindan:{n:'金丹巔峰',r:3},yuanying:{n:'元嬰巔峰',r:4},huashen:{n:'化神巔峰',r:5},lianxu:{n:'煉虛巔峰',r:6}};
const gdP=id=>PLACE[id]||PEAK[id],gdImg=id=>PEAK[id]?'peak-'+id:id,gdTag=id=>PEAK[id]?'境界守關':'守關者';
const GUARD={
  valley:{n:'守泉熊妖',k:'b',cap:4,line:'藥王舊僕，守著谷底的靈泉，只認規矩不認人。',
    say:'谷底的靈泉邊，一頭披著青苔的巨熊慢慢站了起來，胸前掛著一塊舊銅牌。牠沒有撲過來，只是擋在泉眼前，朝你低吼：要取泉水，先過牠這一關。',
    pre:{t:'獻上靈蜂蜜×3，先安牠的性子',c:()=>has('honey',3),r:()=>{take('honey',3);return [{w:10},'巨熊舔完了蜂蜜，眼神軟了幾分。規矩還是規矩，但牠下手輕了。（勝算 +10%）']}},
    act:{t:'按住銅牌',s:'對方蓄力時最準',k:'break',ok:'你一掌按在牠胸前的銅牌上，牠猛地一頓，蓄起的力道散了',no:'你伸手去按銅牌，被牠側身避開'},
    win:'巨熊退到泉邊，低頭朝你拱了拱手，像當年對藥王那樣。牠讓開了路。',lose:'巨熊一掌把你推下山坡，沒有追來。泉眼邊，牠又坐了回去。'},
  mist:{n:'霧影豹王',k:'b',cap:4,line:'黑霧就是牠的皮毛，等你看見牠，牠已經到了。',
    say:'霧忽然不動了。鐵索橋下傳來極輕的一聲落地，兩點青光在霧裡亮起來，繞著你轉了半圈。黑霧山脈的豹群，都聽這一頭的。',
    pre:{t:()=>`點燈入霧，逼牠現形（把握${gdChk(30)}%）`,r:()=>chk(gdChk(30))?[{w:10},'燈火一照，霧裡的影子無處可藏，牠被逼得先露了身形。（勝算 +10%）']:[{w:-8},'燈火暴露了你的位置，牠從背後撲來，你險險避開。（勝算 −8%）']},
    act:{t:'閉眼聽風',s:'兩回合內對方易撲空',k:'yin',ok:'你閉上眼，只聽風裡的落足聲，牠的每一步都清清楚楚'},
    win:'豹王伏在橋頭，青光黯了下去。牠看了你一眼，轉身沒入霧裡，留下了一地的戰利品。',lose:'你連牠的影子都沒看清，肩上已多了三道血痕。霧裡傳來一聲低低的呼嚕，像是在笑。'},
  ruin:{n:'守殿傀儡',k:'c',cap:0,line:'跪守千年的甲士，殿門不開，它就不倒。',
    say:'石殿前跪著一具銅甲傀儡，雙手拄劍，塵土積了千年。你踏上最後一級石階時，它的眼窩裡亮起了光，一寸一寸站了起來。',
    pre:{t:()=>`先拆殿前的陣眼（把握${gdChk(20+zhenLv()*10)}%）`,r:()=>chk(gdChk(20+zhenLv()*10))?[{w:10},'陣眼一熄，傀儡身上的靈紋暗了一半。（勝算 +10%）']:[{w:-8},'陣眼反震，傀儡身上的靈紋全亮了。（勝算 −8%）']},
    act:{t:'刺它胸口的核心',s:'對方蓄力時最準',k:'break',ok:'劍尖刺進胸甲的縫隙，核心的光猛地一暗',no:'劍尖劃過胸甲，只留下一道白痕'},
    win:'傀儡重新跪了下去，雙手拄劍，眼裡的光慢慢熄了。殿門在它身後開了一道縫。',lose:'銅甲巨劍橫掃，你飛出十幾級石階。傀儡走回殿前，又跪了下去。'},
  beast:{n:'巡山大妖',k:'b',cap:5,line:'嶺主麾下的牛妖，腰間掛著妖市的令牌。',
    say:'山道上站著一頭披甲的牛妖，斧柄往地上一頓，整條山道都在抖。「嶺主有令，過路的先跟我比劃比劃。贏了，妖市的門給你開。」',
    pre:{t:'先講好規矩：點到為止',c:()=>S.xj>=50,r:()=>[{mild:1},'牛妖咧嘴一笑：「行，不傷筋骨，彩頭也少一份。」（敗了傷勢減半，勝了材料少一份）']},
    act:{t:'斬他斧柄',s:'對方蓄力時最準',k:'break',ok:'你一劍斬在斧柄上，他虎口一麻，蓄好的力道洩了',no:'斧柄是玄鐵打的，你的劍被彈開'},
    win:'牛妖把斧頭往肩上一扛，哈哈大笑：「痛快！嶺上的東西，拿去。」',lose:'牛妖收了斧頭，把你拎到路邊放下：「養好了再來。」'},
  lake:{n:'守星湖獸',k:'b',el:'寒',cap:0,line:'星落之夜才浮出水面，鱗上映著整條星河。',
    say:'湖心的隕鐵忽然沉了下去，水面隆起，一頭渾身星鱗的巨獸浮了上來。牠低頭看你，角上掛著的不是水，是星光。',
    pre:{t:'把一份星辰砂撒進湖心',c:()=>has('star'),r:()=>{take('star');return [{w:10},'星砂入水，湖獸角上的光柔和下來，露出了幾分破綻。（勝算 +10%）']}},
    act:{t:'潛入水下',s:'兩回合內對方易撲空',k:'yin',ok:'你一頭扎進湖裡，星光在水面碎開，牠一時找不到你'},
    win:'湖獸長吟一聲，沉回湖底。牠沉下去的地方，星砂一層一層浮了上來。',lose:'湖水倒捲，把你送回了岸邊。湖獸在星光裡轉了一圈，慢慢沉下去。'},
  east:{n:'江匪頭目',k:'p',line:'官府懸榜通緝的水匪，船快，刀更快。',
    say:'黃昏的江面上，一條黑篷船橫在水道中間。船頭那人戴著斗笠，手按在刀上：「懸賞榜上的字，我自己都看過了。想拿賞錢，先上船。」',
    pre:{t:()=>`潛到水下鑿船（把握${gdChk(30)}%）`,r:()=>chk(gdChk(30))?[{w:10},'船底進了水，匪眾亂成一團，頭目腳下也站不穩了。（勝算 +10%）']:[{w:-8},'水下有人守著，你挨了一篙才翻上船。（勝算 −8%）']},
    act:{t:'喊話離間',s:'名聲越高越有用',k:'talk',ok:'你朝四周喊：「官府只要他一個！」幾個手下互看一眼，把刀放下了，頭目陣腳大亂',no:'你喊了一聲，匪眾哄笑起來，沒有人動'},
    lose:'你被一腳踹下江，嗆了好幾口水。黑篷船收了篙，往下游去了。',
    after:{say:'斗笠落在江裡。頭目跪在船板上，把刀推到你腳邊：「要殺要剮，隨你。船上的人，都是跟著我討飯吃的。」',
      ch:[['押送官府',1,(t)=>gdGain(0,0,gdFm(t)),'你把人押到官府，衙役當場撕了榜文，把賞錢數給你。'],['放他改過，遣散手下',.3,()=>gdGain(3,6,1),'你收了刀：「再讓我在江上看見你，就沒有下次了。」他磕了三個頭，把船上的錢分了一部分給你，剩下的散給了手下。']]}},
  north:{n:'馬賊首領',k:'p',line:'來去如風，邊城的人聽見馬蹄就關門。',
    say:'沙丘上一排黑馬，領頭的人把刀橫在馬鞍上，看著村口的土牆。村裡的鐘敲了起來。他朝你揚了揚下巴：「讓開，我只要糧。」',
    pre:{t:()=>`先射他的坐騎（把握${gdChk(30)}%）`,r:()=>chk(gdChk(30))?[{w:10},'黑馬人立而起，把他摔在沙地上。沒了馬，他先輸了一半。（勝算 +10%）']:[{w:-8},'箭被他一刀劈開，馬蹄已經到了你面前。（勝算 −8%）']},
    act:{t:'拖刀回身',s:'隨時可用，傷害高',k:'burst',ok:'你佯作敗退，等馬蹄追到背後，猛地回身一擊',no:'他勒住馬，沒有上當'},
    lose:'馬蹄從你身邊踏過去，揚起一片沙。村民把你拖進了土牆裡。',
    after:{say:'首領從馬背上滾下來，餘下的馬賊四散而逃。沙地上留著十幾匹馬、幾車搶來的貨。村長帶著人，遠遠地看著你。',
      ch:[['押給邊城守軍',1,(t)=>gdGain(0,0,gdFm(t)),'守軍把首領關進了囚車，照榜文把賞錢給了你。'],['馬匹和貨都留給村裡',.4,(t)=>gdGain(2,4,gdFm(t)),'你只拿了一小袋靈石，其餘的都留給了村裡。村長握著你的手，半天沒說出話。']]}},
  home:{n:'山賊頭目',k:'p',line:'專挑年節下山，圍著村子要錢要糧。',
    say:()=>gdHomeSay(),
    act:{t:'繞著老井走',s:'兩回合內對方易撲空',k:'yin',ok:'你從小在這口井邊長大，閉著眼都知道哪塊石頭是鬆的'},
    lose:'你撐到了天黑，山賊搶了兩車糧就走了。村裡沒有人受傷，大家忙著替你包紮。',
    after:{say:()=>'頭目的刀斷成兩截，山賊丟下糧車跑了個乾淨。村長捧著一個布包走過來，說是每戶湊的一點心意。\n'+gdAhe(1),
      ch:[['收下大家的心意',.6,(t)=>gdGain(1,4,gdFm(t)),'你收下了布包。沉甸甸的，有靈石，還有幾個熱饅頭。'],['留著給村裡修牆',0,(t)=>gdGain(3,8,gdFm(t)+1),'你把布包推了回去：「把牆修高一點。」那天晚上，全村的燈都亮到了很晚。'],
        [()=>gdAheUp()?'跟阿禾守一夜村門':'跟村長守一夜村門',0,(t)=>gdGain(4,10,gdFm(t)),()=>gdAheUp()?'你搬了兩張板凳到村口。阿禾抱著那根木棍，說要守到天亮，沒過多久就靠著你睡著了。你把外衣搭了過去，聽了一夜的蟲聲。':'你搬了兩張板凳到村口。村長說起你小時候偷摘梨子的事，說著說著，自己先笑了。天亮時，露水打濕了你們的衣襬。']]}},
  zhuji:{n:'心魔雛形',k:'s',el:'邪',line:'還沒長成的心魔，記得你怕過的每一件事。',
    say:'打坐到半夜，洞府裡的燭火一盞一盞滅了。你睜開眼，對面坐著另一個你，身上纏著鎖鏈，眼睛泛著紫光：「你怕的事，我都替你記著。」',
    pre:{t:()=>`靜心凝神，不去看它（把握${gdChk(S.xj/3)}%）`,r:()=>chk(gdChk(S.xj/3))?[{w:10},'你數著自己的呼吸，它的輪廓淡了幾分。（勝算 +10%）']:[{w:-8},'你越不去看，它的聲音越近。（勝算 −8%）']},
    act:{t:'叫出自己的名字',s:'對方蓄力時最準',k:'break',ok:'你一字一字念出自己的名字，它身上的鎖鏈猛地收緊',no:'它笑著學你念了一遍'},
    win:'鎖鏈斷了一地。它在燭光重新亮起時散去，留下了一縷凝而不散的精魄。你的心，從沒這麼靜過。',lose:'天亮時你從蒲團上驚醒，衣衫全濕。它說：「不急，我就在這裡。」'},
  jindan:{n:'丹劫守衛',k:'c',line:'碎丹之前的一關，盾上走的是真正的雷。',
    say:'丹田裡的金丹忽然一燙，雷雲在洞府頂上聚成一道人影。金甲、大盾，雷光在甲縫裡流轉。它把盾往地上一立，擋在你與元嬰之間。',
    pre:{t:'先避其鋒，磨它的雷光',r:()=>[{w:8,less:1},'你繞著它遊走，雷光漸漸暗了，甲縫裡的金屑也散了不少。（勝算 +8%，勝了材料少一份）']},
    act:{t:'繞到盾後',s:'兩回合內對方易撲空',k:'yin',ok:'你貼著盾緣一轉，已到了它身後'},
    win:'盾上的雷光一道一道熄了。金甲散成漫天金屑，落進你的丹田，金丹又沉了幾分。',lose:'一記盾擊把你撞回蒲團上，雷光散去，洞府裡只剩焦味。'},
  yuanying:{n:'元嬰劫影',k:'s',line:'你的元嬰在星空裡照見的影子，不說話，只看著你。',
    say:'元神出竅的那一刻，你看見星空裡坐著另一個元嬰。它閉著眼，周身的光帶緩緩飄動。你往前一步，它也睜開了眼。',
    pre:{t:()=>`以神識相探（把握${gdChk(30)}%）`,r:()=>chk(gdChk(30))?[{w:10},'兩道神識一觸，你先看清了它的來路。（勝算 +10%）']:[{w:-8},'它的神識比你更早一步，刺得你識海生疼。（勝算 −8%）']},
    act:{t:'元神合擊',s:'隨時可用，傷害高',k:'burst',ok:'肉身與元嬰同時出手，光影交疊成一擊',no:'元嬰慢了半拍，這一擊落了空'},
    win:'劫影朝你點了點頭，化作一捧星光落在你掌心。你的元嬰睜開眼，比從前更亮。',lose:'星空一暗，元神被推回了肉身。你扶著牆站了很久，才分清哪邊是夢。'},
  huashen:{n:'法則守門人',k:'p',line:'沒有臉的守門人，掌中各托著一道法則。',
    say:'虛空裂開一線，一扇石門立在裂縫後面。門前的人沒有臉，衣袍上全是星圖，兩掌各托著一輪旋轉的法則。他開口，聲音像從你自己心裡傳來：「過此門者，先問己道。」',
    pre:{t:'以所悟的法則相證',c:()=>!!lawAny(),r:()=>[{w:10},'你把悟得的法則托在掌心。守門人沉默了片刻，讓開了半步。（勝算 +10%）']},
    act:{t:'打斷他掌中的法則',s:'對方蓄力時最準',k:'break',ok:'你一擊打散了其中一輪法則，他的身形晃了晃',no:'法則一轉，把你的力道原封不動地送了回來'},
    win:'守門人把兩輪法則合在一起，收進袖裡，側身讓開：「你的道，自己走得通。」',lose:'石門合上了。你從虛空跌回洞府，耳邊還留著他那句話。'},
  lianxu:{n:'飛升接引使',k:'p',line:'白衣持玉，立在天門之前，等一個走得上來的人。',
    say:'雲海裂開一條路，石階一級一級鋪到天門前。白衣人站在階上，手裡握著一塊玉，低頭看你：「這條路很久沒有人走了。讓我看看，你走到哪一級。」',
    pre:{t:'先行一禮，只論道、不論生死',r:()=>[{mild:1},'白衣人還了一禮，眼裡有了笑意。（敗了傷勢減半，勝了材料少一份）']},
    act:{t:'踏階而上',s:'兩回合內對方易撲空',k:'yin',ok:'你踩著他的劍光往上走，一步比一步穩'},
    win:'白衣人收了劍，把手裡的玉放在你掌心：「天門還沒開，可你已經站在門前了。」雲海合攏，石階一級一級隱去。',lose:'你在第七級停了下來，再也邁不動。白衣人輕輕一拂袖，把你送回了洞府。'}
};
/* 遊歷三地給靈石、名聲、因果，不給新材料 */
function gdGain(k,xj,fm){S.karma=(S.karma||0)+k;S.fame=(S.fame||0)+fm;const x0=S.xj;S.xj=clamp(S.xj+xj,0,100);const L=[];if(fm)L.push(`名聲+${fm}`);if(k)L.push(`因果+${k}`);if(Math.round(S.xj-x0)>0)L.push(`心境+${Math.round(S.xj-x0)}`);return L.join('、')}
// 懸賞：約抵三件同境界的江湖委託，難度越高越多
const gdPay=t=>Math.round([30,80,240,700,1800,4200,9000][S.realm]*[1,1.8,3.5][t]),gdFm=t=>[2,3,5][t];
// 阿禾只在「奇藥救親」有；沉睡、醒來、已逝各有說法，其他出身由村長出面
function gdAhe(won){const f=S.fate;
  if(f?.id!=='cure')return won?'「小時候你在樹下摔過一跤，是我背你回家的。」村長說著，眼睛紅了。':'村長拄著拐杖擋在最前面，看見你，愣了一下，喊出了你的小名。';
  if(f.aheDead)return won?'你走到阿禾的墳前，把沾在碑上的泥擦乾淨。這裡，以後不會再有人來吵了。':'你往後山看了一眼，阿禾就葬在那裡。';
  if(f.done)return won?'阿禾從學堂裡跑出來，手裡還攥著一根木棍：「我也守住門了。」':'學堂的窗子推開一條縫，阿禾朝你用力揮了揮手。';
  if(f.sleep)return won?'你去看了玉棺。阿禾睡得很安穩，什麼都沒聽見。你把棺邊的燈又添了一回油。':'阿禾的玉棺還停在老屋裡，山賊離那扇門只有幾十步。';
  return won?'阿禾披著被子靠在門邊，臉色還是白的，卻笑了：「我就說，你會回來的。」':'老屋的窗紙上映著阿禾咳嗽的影子。山賊的火把，離那扇窗很近。'}
// 阿禾醒著、能一起出力
const gdAheUp=()=>S.fate?.id==='cure'&&!S.fate.aheDead&&!!S.fate.done;
/* 回鄉救援：先看村裡的情形，再跟頭目對上，最後才選怎麼打。cur.st＝0 村口、1 對峙、2 選難度、3 開打 */
const GD_HM=['上回湊給你的那份心意，村裡人至今還念著。','村口的牆已經高了一截，是你上回留下的錢修的。',()=>gdAheUp()?'阿禾還記得那一夜，早早就把木棍找了出來。':'村長還記得那一夜，門邊的兩張板凳一直沒收。','上回他們拿了靈石就走，這回果然又來了。'];
function gdHomeSay(){const c=S.gd.cur||{},h=S.gd.hm,tx=x=>typeof x==='function'?x():x;
  if(!c.st)return '年節的紅紙還沒貼完，村裡卻沒有鞭炮聲。你站在坡上往下看，火把把青石村圍了一圈，老樹下插著一把大刀。'+(h!=null?'\n'+tx(GD_HM[h]):'')+'\n'+gdAhe(0);
  if(c.st===1)return (c.pre||'')+'\n山賊頭目靠著老樹，拿刀尖點了點地：「過節嘛，每戶一石糧、三塊靈石，咱們大家都好過。你是哪家的？要替他們出頭？」';
  return (c.pre||'')+'\n頭目把刀從土裡拔了出來，身後的人往兩邊散開。這一架，要打到什麼地步？'}
function gdHomeEv(ev0){
  const c=S.gd.cur,to=(st,m,x)=>()=>{Object.assign(c.m,m);if(m.w)c.m.w=(c.w0||0)+m.w,c.w0=c.m.w;c.pre=x;c.st=st},pay=Math.round(gdPay(0)*.5);
  if(!c.st)return {...ev0,t:gdHomeSay(),ch:[
    {t:'繞到後山，先看清有多少人',pre:to(1,{w:6},'你從後山的羊腸小道繞了一圈，數清了火把，也看見了他們拴馬的地方。（勝算 +6%）')},
    {t:'先帶老人孩子躲進學堂',pre:to(1,{mild:1},'你從後門把老人孩子一個個送進學堂，門閂落下，心裡也跟著定了。（敗了傷勢減半）')},
    {t:'大步走進村口，擋在村長前面',pre:to(1,{fm:2},'你從正路走進去，火把一支支轉過來照你。身後有人認出了你的背影，低低地哭了一聲。（勝了名聲多 2）')},
    {t:'抱拳退走',r:()=>{S.gd.cur=null;return '你在坡上站了一會兒，轉身下了山。風把村裡的哭聲送出很遠。'}}]};
  if(c.st===1)return {...ev0,t:gdHomeSay(),ch:[
    {t:'「一粒糧也別想帶走。」',pre:to(2,{},'你說完這句話，村裡有人推開了窗。')},
    {t:gdAheUp()?'朝學堂喊：「阿禾，敲鐘！」':'請村長敲響老鐘，叫全村一起上',pre:to(2,{w:4,bell:1},gdAheUp()?'阿禾從窗裡翻出來，跑得比誰都快。老鐘響了，一扇扇門打開，鋤頭、扁擔、擀麵杖，全都出來了。（勝算 +4%）':'村長拖著腿跑到鐘下，用力一撞。一扇扇門打開，鋤頭、扁擔、擀麵杖，全都出來了。（勝算 +4%）')},
    {t:`拿 ${pay} 靈石打發他們走`,c:()=>S.stones>=pay,r:()=>{S.stones-=pay;S.gd.cur=null;S.gd.hm=3;S.gd.b.home={...gdS('home'),cd:S.m+3};return `頭目掂了掂袋子，咧嘴一笑：「痛快，明年見。」火把往山裡去了。村長看著空了的路，嘆了口氣。${gdGain(1,-3,0)}。靈石−${pay}。`}}]};
  return {...ev0,t:gdHomeSay(),ch:GD_T.map(([n],t)=>({t:()=>`${n}・${['打退頭目就好','把這夥人全趕下山','連山寨一起端了'][t]}（預估 ${gdOdds('home',t,c.m).win}%・${gdPrizeTxt('home',t)}）`,pre:()=>{c.t=t;c.st=3;c.auto=1}}))};
}
// 圍村只在年節：十二月、一月、五月、八月
const GD_FEAST=[11,0,4,7],gdFeast=()=>GD_FEAST.includes(S.m%12);
const gdFeastNext=()=>{for(let i=1;i<12;i++)if(GD_FEAST.includes((S.m+i)%12))return cnNum((S.m+i)%12+1);return ''};
const GD_T=[['勢均力敵','與你同境'],['險勝','高你一小階'],['九死一生','高你一大境界']],GD_K=[0,1,4];
/* 勝算：先定這一檔該有的勝率，再回推對手的強度，所以選單的數字就是照規矩打的勝率。
   中心 55／40／20，戰力每多 1 點只加 0.3（對手吸收七成），最低 50／35／15，最高 75／60／40；帶傷再扣 8 */
const GD_W=[55,40,20],GD_LO=[50,35,15],GD_CAP=[75,60,40],GD_X0=[0,8,38,58,86,104,132];
const gdChk=n=>Math.round(clamp(n+S.wx*4,20,90));
function gdS(id){S.gd??={};S.gd.b??={};return S.gd.b[id]||{w:0,cd:0}}
const gdArea=id=>[...AREAS,...TOURS].find(a=>a.id===id);
const gdFoe=t=>{const L=lvl0=>{const r=S.realm,s=S.stage;return t===0?[r,s]:t===1?(s+1<REALMS[r].st.length?[r,s+1]:[r+1,0]):[r+1,Math.min(s,3)]},[r,s]=L();return REALMS[r]?REALMS[r].n+(REALMS[r].st[s]||''):'煉虛之上'};
/* 沒有上下限的勝算加成：借 odds() 算出來再還原 */
function gdBonus(id){
  const G=GUARD[id],sv=[curEv,curArea,lastOdds,lastScaled,curEl];let B=0;
  curArea=null;curEl='';curEv={dabiBoss:1,foe:G.n,...(G.k==='b'?{beast:{n:G.n}}:{})};
  for(let k=-10;k<=12;k++){const v=odds(lvl()+k,G.el||'');if(v>5&&v<95){B=v-50+k*15;break}}
  [curEv,curArea,lastOdds,lastScaled,curEl]=sv;
  return B+(id==='beast'&&S.race==='yao'?5:0);
}
const gdMul=()=>skill()[1]*(hasT('fight')?1.3:1)*(xsN('qm')>=3?1.15:1);
// 戰力：法寶、靈寵、天賦等勝算加成，加上護甲與功法招式
const gdPower=id=>gdBonus(id)+(hurt()?10:0)+armorRed()/2+(gdMul()-1.6)*25;
const gdTalk=()=>clamp(40+(S.fame||0)*2,40,85);
/* 推演：跟戰鬥同一套回合公式。打法是重擊時防禦、有靈力就放招、專屬招挑最好的時機用一次；不服丹、不用符、不算靈寵 */
function gdSim(id,atk,hk,N,seed){
  const mul=gdMul(),arm=armorRed(),mmp=100+Math.round((S.base||0)*5)+(dragonEq('zhu')?30:0),heal=S.gf==='qingmu'||S.gf==='xuesha'?10:0,weak=S.gf==='xuanming'?.7:1,A=GUARD[id].act.k,tk=gdTalk()/100,ed=40*(1-arm/200)*atk;
  let s=seed,w=0;const R=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const bv=()=>{const r=R();return r<.12?0:r<.24?1.8:.5+R()},nx=c=>{if(c)return 'smash';const t=R()*100;return t<50?'atk':t<70?'charge':t<85?'guard':'rage'};
  for(let i=0;i<N;i++){let h=100,m=mmp,e=110*hk,c=0,used=0,yin=0,it=nx(0);
    for(let n=0;n<90;n++){let d=0,df=1,wk=1,stun=0;const hot=it==='charge'||it==='smash';
      if(!used&&(A==='break'||A==='yin'?hot:m<30&&it!=='guard')){used=1;
        if(A==='yin')yin=2;
        else if(A==='break'){if(R()<.9){d=17*2.2*hk;c=0;stun=1}}
        else if(A==='talk'){if(R()<tk)d=17*1.9*hk}
        else if(R()<.75)d=17*2*hk}
      else if(it==='smash'){df=.4;m=Math.min(mmp,m+20)}
      else if(m>=30&&it!=='guard'){m-=30;d=17*bv()*mul;h=Math.min(100,h+heal);wk=weak}else d=17*bv();
      if(it==='guard'&&d)d*=.5;e-=d;if(e<=0){w++;break}
      if(!stun){let x=it==='atk'?ed*bv():it==='rage'?ed*bv()*1.5:it==='smash'?ed*bv()*2.3:0;if(yin>0&&R()<.5)x=0;c=it==='charge'?1:it==='smash'?0:c;h-=x*df*wk;if(h<=0)break}
      if(yin>0)yin--;m=Math.min(mmp,m+8);it=nx(c)}}
  return w/N*100;
}
const gdMemo={};
function gdOdds(id,t,m={}){
  const W=Math.max(5,Math.round(Math.min(GD_CAP[t],clamp(GD_W[t]+.3*(gdPower(id)-GD_X0[S.realm]),GD_LO[t],GD_CAP[t])-(hurt()?8:0)+(m.w||0)))),hk=gdMul()/1.6;
  const key=[W,GUARD[id].act.k,gdMul(),armorRed(),S.base||0,dragonEq('zhu')?1:0,S.gf,gdTalk()].join();
  if(gdMemo[key]==null){let a=Math.log(.05),b=Math.log(12);for(let i=0;i<11;i++){const c=(a+b)/2;gdSim(id,Math.exp(c),hk,2500,20261225)>W?a=c:b=c}gdMemo[key]=Math.exp((a+b)/2)}
  return {p:.5,hp:Math.round(110*hk),atk:gdMemo[key],k:hk,win:W};
}
/* 掉落跟著對方的境界走，最高到該地上限；次數 n 依難度 */
function gdLoot(id,t,m={}){
  const R=Math.min(6,S.realm+(t===2?1:0)),L={},n=i=>Math.max(1,i-(m.mild||m.less?1:0)),core=['core1','core1','core2','core3','core4','core4','core5'][R];
  if(id==='ruin'){const [k,c]=R<=1?['iron',[3,5,8]]:R===2?['copper',[2,3,5]]:R<=4?['meteor',[2,3,5]]:['star',[2,3,5]];L[k]=n(c[t])}
  else if(gdP(id).tour)return L;
  else if(PEAK[id]){const X={zhuji:{core3:[1,2,3]},jindan:{meteor:[3,5,8],core3:[1,1,2]},yuanying:{star:[3,5,8]},huashen:{core4:[1,2,3]},lianxu:{core5:[1,1,2],dscale:[0,1,2]}}[id];for(const k in X){const c=X[k][t];if(c)L[k]=n(c)}return L}
  else if(id==='lake')L.star=n((S.realm>=4?[3,5,8]:[1,2,4])[t]);
  else{const g=Math.min(+core.slice(4),GUARD[id].cap);L['core'+g]=n(g>=4?[1,2,3][t]:[1,2,4][t])}
  if(id==='valley')L.herb=[3,5,8][t];
  if(id==='mist')L.fz2=[1,2,3][t];
  return L;
}
const gdScale=t=>S.realm<4&&t<2?0:[6,12,20][t];// 萬妖嶺：龍鱗碎片機率
const gdLootTxt=L=>Object.entries(L).map(([k,n])=>`${ITEMS[k].n}×${n}`).join('、');
/* 首勝專屬：每世一次 */
const GD_FIRST={
  valley:['靈泉之氣一份，自選用處',()=>{S.gd.yl=1;return '熊妖用爪子捧了一捧泉水給你。這份靈泉之氣不佔每年的引靈次數，回百草谷可以選用在哪裡。'}],
  mist:['隱匿陣盤×2',()=>{give('zp4',2);return '豹王巢裡，壓著前人留下的陣盤。得隱匿陣盤×2。'}],
  ruin:['開偏殿：古寶一件、陣譜一卷',()=>{give('zpu');const a=giveAnc();return `偏殿的石匣裡放著一件古寶「${a.n}」，旁邊還有一卷陣譜。`}],
  beast:['妖市信用：黑市寶物九折、巡查減半',()=>{S.flags.yaoCr=1;return '牛妖扔給你一塊令牌：「往後妖市的人見了這個，會替你把風。」黑市的寶物從此九折，撞上巡查的機會減半。'}],
  lake:['星辰砂×6、延壽果×2',()=>{give('star',6);give('fruit',2);return '湖獸沉下去之前，用角把一塊隕鐵推到你腳邊，裡頭全是星砂。得星辰砂×6、延壽果×2。'}],
  east:['官府薦書：名聲+5、神行符×2',()=>{S.fame=(S.fame||0)+5;give('shx',2);return '縣令親自寫了一封薦書，又讓人取來兩張神行符。得神行符×2、名聲+5。'}],
  north:['商隊謝禮：延壽果×1，懸賞加倍',t=>{give('fruit');S.stones+=gdPay(t);return `被搶過的商隊湊了一份謝禮。得延壽果×1、靈石+${gdPay(t)}。`}],
  home:['全村謝禮：百年紫參×2、名聲+5、因果+3',()=>{give('ginseng',2);S.fame=(S.fame||0)+5;S.karma=(S.karma||0)+3;return '村裡最老的藥農，從箱底翻出兩株捨不得賣的紫參。得百年紫參×2、名聲+5、因果+3。'}]
};
const gdPayN=(id,t)=>id==='home'?`謝禮 ${Math.round(gdPay(t)*.6)} 靈石`:`懸賞 ${gdPay(t)} 靈石`;
const gdPrizeTxt=(id,t)=>gdP(id).tour?`${gdPayN(id,t)}・名聲+${gdFm(t)}`:gdLootTxt(gdLoot(id,t))+(id==='beast'&&gdScale(t)?`・龍鱗碎片 ${gdScale(t)}%`:'');

/* 地點頁的按鈕 */
const P0=id=>!!gdP(id).tour;
const peakNow=()=>Object.keys(PEAK).find(k=>PEAK[k].r===S.realm&&lastStage())||'';
const gdReady=id=>!!GUARD[id]&&(PEAK[id]?peakNow()===id:!!gdArea(id)?.ok())&&gdS(id).cd<=S.m&&(id!=='home'||gdFeast());
placeBoss=function(id){
  const G=GUARD[id];if(!G)return '<button disabled><b>挑戰守關者</b><small>尚未現身</small></button>';
  const b=gdS(id),cd=b.cd-S.m,off=id==='home'&&!gdFeast(),st=cd>0?`<span class="warn">${P0(id)?'還沒再露面':'還在休養'}，再等 ${cd} 個月</span>`:off?`<span class="warn">年節才下山，下次${gdFeastNext()}月</span>`:b.w?`已勝 ${b.w} 次・隨時可戰`:'<span class="gtxt">首勝獎勵未領</span>';
  return `<button class="pl-boss" data-m="gdopen" data-id="${id}" ${cd>0||off?'disabled':''} style="--bs:url(./img/boss/${id}.webp)"><b>${id==='home'?'回鄉救援':P0(id)?'追捕懸賞':'挑戰守關者'}</b><small>${id==='home'&&!off&&cd<=0?'山賊圍村，回去要十日':G.n}・${st}</small></button>${id==='valley'&&S.gd?.yl?'<button data-m="gdyl"><b>靈泉之氣待使用</b><small>選擇用在修煉、靈田或靈寵</small></button>':''}`;
};
// 離開：地點守關者回地點頁；境界守關回衝關面板或首頁
function gdOut(id){if(!PEAK[id])return placeModal(id);navReset();closeModal();if(canBreak())preBreak()}
// 臉在圖上的高度比例：螢幕矮的時候照這個位置裁，臉一定看得到
const GD_FACE={lake:.27,mist:.36,valley:.29,yuanying:.27,zhuji:.25,huashen:.22};
function gdFit(id){const e=$('card').querySelector('.pl-art.bs');if(!e)return;const h=e.clientHeight,ih=Math.max(h,e.clientWidth*4/3);
  e.style.backgroundPosition=`0 0,50% ${Math.round(clamp(h*.42-(GD_FACE[id]||.18)*ih,h-ih,0))}px`}
function guardModal(id){
  const G=GUARD[id],P=gdP(id);if(!G||!gdReady(id)||id==='home')return gdOut(id);
  const first=!gdS(id).w&&GD_FIRST[id];
  modal(`<h3>${gdTag(id)}・${G.n}</h3><div class="pl-art bs" style="--pl:url(./img/boss/${gdImg(id)}.webp)"><span>${gdTag(id)}<b>${P.n}</b></span><h2>${G.n}</h2></div>
    <p class="pl-say">${G.line}</p>${hurt()?`<p class="warn pl-hurt">傷勢未癒，還要 ${S.inj} 個月，勝算已扣</p>`:''}${first?`<p class="gd-first"><b>首勝</b>${first[0]}</p>`:PEAK[id]&&id!=='lianxu'?'<p class="gd-first"><b>打贏</b>這次衝關 +5%，失敗修為少損一半</p>':''}
    <div class="pick pl-pick gd3">${GD_T.map(([n],t)=>{const o=gdOdds(id,t);return `<button data-m="gdgo" data-id="${id}:${t}"><b>${n}</b><small>對方 ${gdFoe(t)}</small><small>${gdPrizeTxt(id,t)}</small><em class="${o.win<40?'warn':''}"><i>勝算</i>${o.win}%</em></button>`}).join('')}</div>
    <p class="gd-note">敗了只受傷，不死不掉裝。${PEAK[id]?'入定十日':P.tour?'路程十日':'路程一個月'}，${P.tour?'贏了他半年不敢露面':'勝後半年可再戰'}。</p>
    <div class="row">${PEAK[id]?`<button data-m="gdout" data-id="${id}">返回</button>`:'<button data-m="close">返回</button>'}</div>`);
  $('modal').classList.add('pg');$('card').classList.add('pg','pg-place','pg-guard');$('card').querySelector('h3').classList.add('pg-old');gdFit(id);
}
guardModal=navPage('guard',guardModal,{id:1});
{const m0=modal;modal=function(...A){$('card').classList.remove('pg-guard');return m0.apply(this,A)}}

const gdArea2=id=>({id:'gd_'+id,n:gdTag(id)+'・'+gdP(id).n,gd:id});
function gdEvent(id,t){
  const G=GUARD[id],c=S.gd.cur,o=()=>gdOdds(id,t,c.m),e=lvl()+GD_K[t],tx=x=>typeof x==='function'?x():x;
  const ev0={id:`gd:${id}:${t}`,a:'gd',gd:{id,t},foe:G.n};
  if(id==='home'&&!c.won&&(c.st??3)<3)return gdHomeEv(ev0);
  if(c.won)return {...ev0,t:tx(G.after.say),ch:G.after.ch.map(([n,k],i)=>({t:tx(n)+(k?`（${Math.round(gdPay(t)*k)} 靈石）`:''),r:()=>gdEnd(id,t,true,i)}))};
  const ch=[{t:()=>{const x=o();lastOdds={e,el:G.el||''};return `迎戰（勝算${x.win}%）`},r:()=>gdEnd(id,t,fight(e,G.el||''))}];
  if(G.pre&&!c.pre)ch.push({t:G.pre.t,c:G.pre.c,pre:()=>{const [m,x]=G.pre.r();c.m=m;c.pre=x}});
  ch.push({t:'抱拳退走',r:()=>{S.gd.cur=null;return '你看了看地勢，改日再來。對方也沒有為難你。'}});
  return {...ev0,t:tx(G.say)+(c.pre?'\n'+c.pre:''),ch};
}
function gdGo(id,t){
  const a=gdArea(id),P=gdP(id);t=+t;S.gd??={};S.gd.b??={};if(!gdReady(id)||!(t>=0&&t<3))return gdOut(id);
  if(PEAK[id]){touring=false;if(!passDays(10))return;S.gd.cur={id,t,m:{}};notes=[];curEv=gdEvent(id,t);curArea=gdArea2(id);S.armed=null;curEl=GUARD[id].el||'';return renderEvent()}
  touring=false;useTp();const td=travelDays(P.tour?10:30);S.tpNext=0;
  const st=practiceClock();if(!passDays(td))return;practiceGain('field',st,P.tour?.3:.45);
  S.gd.cur={id,t,m:{},...(id==='home'?{st:0}:{})};
  // 跟平常出門一樣算一趟：主線的歷練／遊歷次數、曾到過的地方
  if(S.fate&&!S.fate.done)S.fate.advCnt=(S.fate.advCnt||0)+1;
  if(!P.tour){xtDeparture(!xtExplored());S.flags.explored=1;if(id==='lake')S.flags.lakeVisited=1;if(id==='ruin')S.flags.ruinVisited=1}
  if(!a.ok()){S.gd.cur=null;curArea=gdArea2(id);curEv=null;notes=[];return showResult(`你趕到${P.n}時，路已經封了，只好折返。`)}
  notes=[];curEv=gdEvent(id,t);curArea=gdArea2(id);S.armed=null;curEl=GUARD[id].el||'';renderEvent();
}
/* 讀檔回到開打前或戰鬥中 */
function gdRestore(pending){
  let [,id,t]=pending.event.split(':');if(!GUARD[id]||S.gd?.cur?.id!==id)return;
  curArea=gdArea2(id);t=S.gd.cur.t??t;curEv=gdEvent(id,+t);curEl=GUARD[id].el||'';touring=false;
  const b=pending.battle;if(b&&Number.isInteger(b.j)&&Array.isArray(b.log)&&b.intent){BT=b;renderBattle()}else renderEvent();
}
/* 打贏後還要做決定的：先記下勝負，再出現抉擇 */
function gdWon(id,t){S.gd.cur.won=1;forcedFight=true;notes=[];fight(lvl()+GD_K[t]);forcedFight=null;notes=[];S.armed=null;curEv=gdEvent(id,t);renderEvent();save()}
function gdEnd(id,t,ok,pick){
  const G=GUARD[id],c=S.gd.cur||{m:{}},b={...gdS(id)},m=c.m||{};S.gd.cur=null;S.gd.b[id]=b;
  if(!ok){b.cd=S.m+3;wound(Math.max(2,Math.round([5,8,11][t]*(m.mild?.5:1))));return `${G.lose}\n養好傷，三個月後可以再來。`}
  const L=gdLoot(id,t,m),first=!b.w;b.w++;b.cd=S.m+6;b.t=Math.max(b.t||0,t);
  let o;
  if(G.after){const [,k,fx,x]=G.after.ch[pick]||G.after.ch[0],p=Math.round(gdPay(t)*k),g=fx(t);S.stones+=p;if(m.fm)S.fame=(S.fame||0)+m.fm;if(id==='home')S.gd.hm=pick||0;o=`${typeof x==='function'?x():x}${m.bell?'\n老鐘的餘音還在山裡轉，全村的人都站在你身後。':''}\n${p?`得${p}塊靈石。`:''}${g}${g?'。':''}${m.fm?`你走進村口的那一步，被傳了好幾個村子，名聲+${m.fm}。`:''}`;
    if(id==='north'){S.flags.northSafe=S.m+12;o+='\n北邊的商路太平了，坊市一年內買價九五折。'}}
  else{o=`${G.win}\n你收下了戰利品。得${gdLootTxt(L)}。`;for(const [k,n] of Object.entries(L))give(k,n)}
  if(PEAK[id]&&id!=='lianxu'){S.gd.buf=S.realm;o+='\n心神經此一戰更穩了：下一次衝關成功率 +5%，萬一失敗，修為少損一半（只限一次）。'}
  if(id==='beast'&&chk(gdScale(t))){give('dscale');o+='\n斧刃的缺口裡，卡著一片泛金的碎鱗。得龍鱗碎片×1。'}
  if(first&&GD_FIRST[id])o+='\n'+GD_FIRST[id][1](t);
  log(first?`【${gdTag(id)}】${gdP(id).n}首勝${G.n}（${GD_T[t][0]}）。`:`${gdP(id).n}：再勝${G.n}（${GD_T[t][0]}）。`,first?'gold':'dim');
  return o;
}
/* 專屬招：每戰一次 */
function gdAct(b){
  const A=GUARD[b.gd.id].act;b.gd.used=1;const f=Math.pow(bpr(),.2)*(b.k||1);
  if(A.k==='yin'){b.yin=2;b.log.push(A.ok+'。');return 0}
  if(A.k==='talk'){if(Math.random()*100<gdTalk()){const d=17*f*1.9;b.log.push(`${A.ok}，戰意大減（${Math.round(d)}）。`);return d}b.log.push(A.no+'。');return 0}
  if(A.k==='burst'){if(Math.random()<.75){const d=17*f*2;b.log.push(`${A.ok}，造成${Math.round(d)}點傷害。`);return d}b.log.push(A.no+'。');return 0}
  const hot=b.intent.k==='charge'||b.intent.k==='smash';
  if(Math.random()<(hot?.9:.5)){const d=17*f*(hot?2.2:1.5);if(hot){b.charge=0;b.stun=Math.max(b.stun||0,1)}b.log.push(`${A.ok}，造成${Math.round(d)}點傷害。`);return d}
  b.log.push(A.no+'。');return 0;
}
/* 靈泉之氣：同一種已經有一份就不能再選 */
const GD_YL=[['cult','修煉室','下次閉關第一年修為 +10%'],['field','藥圃','下次收成多幾株'],['pet','靈獸區','下次餵養多加忠誠']];
function gdYlModal(){
  if(!S.gd?.yl)return navBack();
  modal(`<h3>靈泉之氣</h3><p>選一處用下去，不佔今年的引靈次數。</p><div class="pick">${GD_YL.map(([k,n,d])=>`<button data-m="gdylgo" data-id="${k}" ${S.yl?.[k]?'disabled':''}><b>${n}</b><small>${S.yl?.[k]?'已有一份，用掉後才能再選':d}</small></button>`).join('')}</div><div class="row"><button data-m="close">先留著</button></div>`);
}
gdYlModal=navPage('gdyl',gdYlModal);
Object.assign(OH,{
  gdopen:id=>{if(id!=='home')return guardModal(id);gdGo('home',0);if(!S.dead){save();render()}},
  gdgo:id=>{const [k,t]=id.split(':');gdGo(k,t);if(!S.dead){save();render()}},
  gdyl:()=>gdYlModal(),
  gdylgo:k=>{if(!S.gd?.yl||S.yl?.[k]||!GD_YL.some(x=>x[0]===k))return;delete S.gd.yl;(S.yl??={})[k]=1;log(`把守泉熊妖給的靈泉之氣用在${GD_YL.find(x=>x[0]===k)[1]}。`,'gold');save();render();navBack()}
});
function gdFled(id){S.gd.cur=null;S.gd.b[id]={...gdS(id),cd:S.m+1}}

/* 里程碑：每位守關者的首勝各一條，領一次材料包（每世） */
// 依地點給不同的東西，數量看該地境界與你現在的境界取高的
function gdPack(id){
  const r=Math.max(gdP(id).r||1,S.realm),core='core'+[1,1,2,3,4,4,5][r],pay={stones:gdPay(1)};
  return {valley:{[core]:2,...(r>=3?{ginseng:2}:{herb:6})},mist:{[core]:1,fz2:3,zp4:1},
    ruin:{[['iron','iron','copper','meteor','meteor','star','star'][r]]:[6,6,4,3,5,3,5][r],zp1:1},
    beast:{[core]:r>=4?2:3,...(r>=5?{dscale:1}:{meteor:2})},lake:{star:[2,2,2,3,4,6,8][r]},
    east:{...pay,heal:3},north:{...pay,fruit:1},home:{...pay,ginseng:2},
    zhuji:{core3:2},jindan:{meteor:4,core3:1},yuanying:{star:4},huashen:{core4:2},lianxu:{core5:1,dscale:1}}[id]}
const gdPackTxt=L=>Object.entries(L).map(([k,n])=>k==='stones'?`靈石×${n}`:`${ITEMS[k].n}×${n}`).join('、');
const gdStep=(id,name,ok,req,stage)=>({id:'gd_'+id,gd:1,req,stage,n:name,get d(){return this.d0},get rw(){return gdPackTxt(gdPack(id))},ok,claim:()=>{const L=gdPack(id);for(const [k,n] of Object.entries(L))k==='stones'?S.stones+=n:give(k,n);return gdPackTxt(L)}});
for(const id of ['valley','mist','ruin','beast','lake','east','north','home']){const s=gdStep(id,`首勝${GUARD[id].n}`,()=>gdS(id).w>0,gdP(id).r,gdP(id).n);s.d0=`在${gdP(id).n}打贏${GUARD[id].n}，難度不限。`;GD_STEPS.push(s)}
for(const id in PEAK){const s=gdStep(id,`首勝${GUARD[id].n}`,()=>gdS(id).w>0,PEAK[id].r,PEAK[id].n);s.d0=`修到${PEAK[id].n}，打贏${GUARD[id].n}，難度不限。`;GD_STEPS.push(s)}
/* 衝關面板的入口：跟「開始衝關」並列 */
function gdPeakBtn(){const id=peakNow();if(!id||id==='lianxu')return '';const cd=gdS(id).cd-S.m;
  return `<div class="row inline gdpk"><button data-m="gdopen" data-id="${id}" ${cd>0?'disabled':''}><b>挑戰境界守關</b><small>${cd>0?`<span class="warn">再等 ${cd} 個月</span>`:S.gd?.buf===S.realm?'加成已生效':`${GUARD[id].n}・贏了 +5%`}</small></button></div>`}
/* 打贏後的加成只用一次：成功就消掉，失敗時把散失的修為補回一半 */
function gdHalve(before){if(S.gd?.buf!==S.realm)return '';delete S.gd.buf;const n=Math.floor(Math.max(0,before-S.xw)/2);S.xw+=n;return n?`，境界守關的磨練護住一半（補回 ${n}）`:''}
/* 指引卡：到巔峰期提示一次，看過或略過就不再出現 */
// 開機時首頁會先畫一次，這個檔還沒載入完：gdOn 之前一律當作沒有
var gdOn;
function xtPeak(){if(!gdOn)return '';const id=peakNow();if(!id||S.dead||h2Fate()||!gdReady(id)||gdS(id).w||S.flags.xtPk?.[id])return '';
  return xtGateHint(false,'境界守關','pkSkip',id==='lianxu'?'煉虛巔峰有境界守關，可到天門前一試。':`${PEAK[id].n}有境界守關，打贏後這次衝關 +5%。`,'peak','看守關')}
Object.assign(OH,{gdareas:()=>areaModal(),gdtours:()=>tourModal(),gdout:id=>gdOut(id),gdgoto:id=>gdReady(id)&&id!=='home'?guardModal(id):placeModal(id)});

/* 懸賞榜：跟江湖委託並存，在委託板另開一頁 */
const GD_BTY=['east','north','home'];
const gdBtySt=id=>{const cd=gdS(id).cd-S.m;return cd>0?`<span class="warn">再等 ${cd} 個月才會露面</span>`:id==='home'&&!gdFeast()?`<span class="warn">年節才下山，下次${gdFeastNext()}月</span>`:gdS(id).w?`已捉拿 ${gdS(id).w} 次`:'<span class="gtxt">首勝獎勵未領</span>'};
function gdBtyList(){return `<ul class="items bty-list">${GD_BTY.map(id=>`<li><div><b>${GUARD[id].n}</b><span class="sub">${gdP(id).n}・懸賞 ${gdPayN(id,0).match(/\d+/)[0]}～${gdPayN(id,2).match(/\d+/)[0]} 靈石</span><small>${GUARD[id].line}<br>${gdBtySt(id)}</small></div><button data-m="gdgoto" data-id="${id}" ${gdReady(id)?'':'disabled'}>接榜</button></li>`).join('')}</ul>`}
gdOn=true;
if(S&&!creating){renderMqBar();h2Render()}
