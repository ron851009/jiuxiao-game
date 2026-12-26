{
const night_home_open = [
  ['tn_nt_home_m964_1',5,1],
  ['tn_nt_home_s17_1',2,0],
  ['tn_nt_home_s19_1',2,1],
  ['tn_nt_home_s20_1',2,2],
  ['tn_nt_home_s23_1',2,3],
  ['tn_nt_home_s24_1',2,0],
  ['tn_nt_home_s26_1',2,1],
  ['tn_nt_home_s27_1',2,2],
  ['tn_nt_home_s28_1',2,3],
  ['tn_nt_home_s29_1',2,0],
  ['tn_nt_home_s32_1',2,1],
  ['tn_nt_home_s34_1',3,0],
  ['tn_nt_home_s35_1',3,1],
  ['tn_nt_home_s38_1',3,2],
  ['tn_nt_home_s39_1',3,3],
  ['tn_nt_home_s41_1',3,0],
  ['tn_nt_home_s43_1',3,1],
  ['tn_nt_home_s44_1',3,2],
  ['tn_nt_home_s47_1',3,3],
  ['tn_nt_home_s49_1',4,0],
  ['tn_nt_home_s54_1',4,1],
  ['tn_nt_home_s55_1',4,2],
  ['tn_nt_home_s57_1',4,3],
  ['tn_nt_home_s59_1',4,0],
  ['tn_nt_home_s60_1',4,1],
  ['tn_nt_home_s62_1',4,2],
  ['tn_nt_home_s63_1',4,3],
  ['tn_nt_home_s65_1',5,0],
  ['tn_nt_home_s68_1',5,1],
  ['tn_nt_home_s74_1',5,2],
  ['tn_nt_home_s77_1',5,3],
  ['tn_nt_home_s78_1',5,0],
  ['tn_nt_home_s79_1',5,1],
  ['tn_nt_home_s81_1',6,0],
  ['tn_nt_home_s84_1',6,1],
  ['tn_nt_home_s88_1',6,2],
  ['tn_nt_home_s90_1',6,3],
  ['tn_nt_home_s93_1',6,0],
  ['tn_nt_home_s96_1',6,1],
  ['nt_home_o1',1,0,'旱井剩半桶濁水。'],
  ['nt_home_o3',1,1,'柿餅被雨打濕。'],
  ['nt_home_o4',1,2,'貨郎鼓聲蓋過呼救。'],
  ['nt_home_o5',1,3,'新匾掛歪將落。'],
  ['nt_home_o6',1,0,'雷劈槐樹冒火星。'],
  ['nt_home_o7',1,1,'孤母破屋又逢雨。'],
  ['nt_home_o8',1,2,'炊煙中有一縷黑煙。'],
  ['nt_home_o9',1,3,'習字帖裡夾著銅錢。'],
  ['nt_home_o10',1,0,'小童背錯被罰。'],
  ['nt_home_o11',1,1,'一隻母狐叼走了裝供果的布袋。'],
  ['nt_home_o12',1,2,'新郎鞋底破了。'],
  ['nt_home_o13',1,3,'木橋缺一板。'],
  ['nt_home_o14',1,0,'搶收只夠一車。'],
  ['nt_home_o15',1,1,'鐵匠要試新剪。'],
  ['nt_home_o16',1,2,'祖屋裡搬來了新客，祖傳的木箱還在內間。'],
  ['nt_home_o18',2,0,'佃戶被多收一成。'],
  ['nt_home_o22',2,1,'紅井只在清晨變色。'],
  ['nt_home_o25',2,2,'石磨發出異聲。'],
  ['nt_home_o30',2,3,'桑葉剛採便捲。'],
  ['nt_home_o31',2,0,'河埠石板常滑。'],
  ['nt_home_o36',3,0,'夜影專走空屋。'],
  ['nt_home_o37',3,1,'強盜拿到一張會指人的圖。'],
  ['nt_home_o40',3,2,'曬場稻穗彎成求救字。'],
  ['nt_home_o42',3,3,'井臺下傳來一戶人家的飯聲。'],
  ['nt_home_o46',3,0,'桃花開在村人掌心。'],
  ['nt_home_o48',3,1,'戲臺下的笑聲比臺詞早。'],
  ['tn_nt_home_g191_1',1,0],
  ['tn_nt_home_g199_1',2,2],
  ['tn_nt_home_g200_1',2,3],
  ['tn_nt_home_g206_1',3,0],
  ['tn_nt_home_g212_1',4,0],
  ['tn_nt_home_g218_1',5,2],
  ['tn_nt_home_g219_1',5,3],
  ['tn_nt_home_g220_1',5,0],
  ['tn_nt_home_g222_1',6,2],
  ['tn_nt_home_g223_1',6,3],
  ['tn_nt_home_g224_1',6,0],
  ['tn_nt_home_g225_1',6,1],
  ['tn_nt_home_x01_1',3,1],
  ['tn_nt_home_x02_1',4,1],
  ['tn_nt_home_x03_1',5,1],
  ['tn_nt_home_x04_1',6,2],
  ['tn_nt_home_s66_1',5,2],
  ['tn_nt_home_s80_1',5,3],
  ['tn_nt_home_m3091_1',5,2],
  ['tn_nt_home_s87_1',6,3],
];
for(const [id,r,st,scene] of night_home_open){
  const e=EVENTS.find(e=>scene?e.id?.startsWith('tv_home_')&&e.t===scene:e.id===id);
  if(!e)throw Error(id);
  e.id=id;e.op=[r,st];e.rk=r;e.fixedReward=true;rtGate(e,r,st);
  if(e.tnId){
    let rank=r;
    for(const part of EVENTS)if(part.tnId===e.tnId){
      if(part.tnR)rank=part.tnR;
      if(rank>r)e.cross=true;
      part.rk=rank;part.fixedReward=true;
    }
  }
}
// 返鄉以本世經過月份計時。跨境後只補書信或遺物，舊進度仍沿用 rc、rKin 和 tn。
const years=()=>Math.max(0,Math.floor((S?.age??192)/12)-16);
const early=()=>S?.realm===1&&(S.stage||0)<=1&&years()<15;
const past=()=>S?.flags?.h1_tv_home_106||S?.evDone?.tv_home_106||years()>=44||S?.flags?.nightMourning;
const lookup=id=>EVENTS.find(e=>e.id===id);
const limit=(e,p)=>{const c=e.c;e.c=()=>p()&&(!c||c())};
// TN、TV 的原文是不可重設的 getter，保留原物件作為未逾期的來源。
function alternate(e,when,text,ch){
  const copy=Object.create(Object.getPrototypeOf(e));
  const desc=Object.getOwnPropertyDescriptors(e);
  delete desc.t;delete desc.ch;
  Object.defineProperties(copy,desc);
  Object.defineProperties(copy,{
    t:{enumerable:true,get:()=>S&&when()?text():e.t},
    ch:{enumerable:true,get:()=>S&&when()?ch:e.ch}
  });
  EVENTS[EVENTS.indexOf(e)]=copy;
  return copy;
}
limit(lookup('tv_home_106'),()=>S.race==='ren'?(S.rc||0)>=2:S.race!=='yao'||years()>=44);
limit(lookup('tv_home_109'),()=>years()>=75);
const mother=lookup('jx_j00px2'),funeral=lookup('jx_pi4na1');
const message=(label,kin,reply,late)=>({t:label,r:()=>{
  const gone=past();rcNext();S.flags.rKin??=kin;S.flags.nightLetter=1;
  if(gone)S.flags.nightMourning=1;
  return (gone?late:reply)+XJ(3);
}});
alternate(mother,()=>!early()||past(),()=>past()?
  '老屋早已換了幾重瓦。針線笸籮下壓著母親託人寫的話：「山上冷嗎？你那雙鞋，我又放寬了一指。」落款那年，你沒能回來。':
  '灶旁壓著母親託人寫的家書：「你上山那天跑得快，我沒問完。修仙……是不是就不回來了？」信尾留了半頁空白。',[
  message('把這些年的事細細寫下來',0,'你寫滿了紙背。回信只有一行：「字太小，下次寫大些。」','你把紙疊進鞋底。沒能說出口的話，終於有個地方安放。'),
  message('把那半頁留白',-1,'送信人走了，你還在門邊攥著筆。','你把信放回原處，半頁空白一直留到了今天。')
]);
const burial=alternate(funeral,()=>!!S?.flags?.nightMourning||!!S?.flags?.nightLetter||years()>=64,()=>'守祠人從舊簿上尋出母親的葬處。你走到坡頂，碑上的字已經淺了。身後沒有送葬的隊伍，只有一路跟來的風。',[
 {t:'留在山坡上守孝三年',r:()=>{rcNext();if(!pm(36))return '';S.karma=(S.karma||0)+1;return '三回春草長過碑腳，你把鞋帶繫緊，沿舊路回山。'+XJ(15)}},
 {t:'把碑文補好',r:()=>{rcNext();return (S.flags.nightLetter?'你把信裡的話輕聲念了一遍。':S.flags.rKin===1?'你想起留下來陪她劈柴的那半年。':S.flags.rKin===-1?'你仍記得那個天不亮就離開的早晨。':'碑邊一抹紅，像她包起丹藥的布。')+XJ(5)}}
]);
const burialOK=burial.c;

burial.c=()=>burialOK()||S.race==='ren'&&S.rc===1&&S.realm>=2&&past();

const yao=lookup('hv母親還住在村尾那');
// 人族和半妖的初次返鄉沿用各自進度，均不消耗一般單次名額。
lookup(mother.id).family=yao.family=true;
alternate(yao,()=>!early()||past(),()=>past()?'村尾老屋只剩門檻，門檻底下還壓著一雙虎頭鞋。當年全村都說半妖養不大，娘偏把鞋縫大了兩寸。':'村尾老屋門上掛了個布包，紙條寫著：「怕人說閒話就走後門，娘給你留著燈。」',[
 {t:'把布上的針腳一個個數完',r:()=>'鞋尖左邊總比右邊密。你小時候踢石頭，總愛用左腳。'+XJ(5)},
 {t:'在門邊繫一根青羽',r:()=>'這次你進村，走的是正門。'+XJ(3)}
]);
for(const id of ['hv族裡重修祠堂，同','hv你額間的青羽紋太'])limit(lookup(id),()=>!past()&&!!S.evDone?.[yao.id]);
for(const id of ['村口大樹下，兒時玩伴','tv_home_3','tv_home_30','tv_home_mo3','tv_home_yao3'])limit(lookup(id),early);
const delivered=()=>S?.flags?.tnok_zuihou||S?.flags?.h1_tv_home_101||S?.evDone?.tv_home_101||S?.tn?.zuihou?.s;
// 只在來信或家譜已確立後才把舊人物視為離場。
const ironGone=()=>years()>=64||delivered();
// 童年同伴的普通場景沿用舊 ID。角色錯過少年期後，日常材料照常取得。
for(const id of ['y941','y966']){
 const e=lookup(id);
 alternate(e,()=>!early(),()=>e.t.replaceAll('小時候的玩伴','村裡的嚮導'),e.ch);
}
const letter=lookup('tv_home_101');
limit(letter,()=>years()>=80&&!S.tn?.zuihou?.s&&!S.flags?.tnok_zuihou);
const keep=letter.ch[1],read=keep.r;
keep.r=function(){const out=read.apply(this,arguments);S.flags.tnok_zuihou=1;return out};
for(const id of ['hn_tiedan','hn_xinger']){
 const iron=id==='hn_tiedan',gone=iron?ironGone:()=>years()>=64;
 const first=lookup('tn_'+id+'_1');
 limit(first,()=>early()&&!gone());
 first.rk=1;first.op=[1,0];first.family=true;
 for(const e of EVENTS.filter(e=>e.tnId===id&&e.tnSeg>1)){
  const n=e.tnSeg;
  if(iron&&n===5)limit(e,()=>years()>=48||ironGone());
  if(n===4)limit(e,()=>gone()||S.m-(S.tn?.[id]?.m??0)>=120);
  if(n===4||iron&&n===5)e.tnGap=24;
  const echo=()=>gone()||(n<=3&&S.m-(S.tn?.[id]?.m??S.m)>=240)||(iron&&n===5&&!S.tn?.[id]?.f?.includes('h'));
  const render=TNB;
  const txt=()=>iron?
   render('老槐樹的樹洞裡藏著一隻木匣。⟦g:匣蓋上刻著雲遊散盟的記號。¦f:一群武館的孩子在蓋上按了指印。¦i:裡面壓著他兒子的入門帖。¦h:匣底有兩個小腳印，一個比一個大。¦d:一張練吐納的紙，最末寫著「我試過了」。¦*:你認得他刻歪的那個「鐵」字。⟧一片發黃的鳥蛋殼，還留著你倆十歲那年的名字。',id):
   render('有人在村西的舊牆上畫了一片海。⟦d:牆腳還嵌著豆腐坊的磨盤。¦f:杏兒在畫邊給自己留了一條通到村外的小路。¦*:畫裡的孩子牽著杏兒，兩行腳印一直走到浪裡。⟧你終於記起，小時候答應過要帶她看海。',id);
  const lines=iron?['C 收起蛋殼|你在匣底刻下回來的日子，把蛋殼貼身收好。|xj+5 set:u','C 留給後來爬樹的孩子|你重新釘好木匣，留了一道小手能伸進去的縫。|xj+4 set:v']:
   ['C 添上一艘船|船頭朝外，這回由杏兒自己挑方向。|xj+5 set:u','C 去海邊拾一枚貝殼|你把貝殼嵌在畫裡。風一吹，牆裡就有潮聲。|xj+4 set:v'];
  alternate(e,echo,txt,lines.map(l=>tnChoice(l,id,n,true)));
 }
}


// 同題沿用原有經歷。已結算的舊單次只接續章，不再次領首獎。
for(const [old,key] of [[102, 68], [108, 74]]){
  const one=EVENTS.find(e=>e.id==='tv_home_'+old),id='nt_home_s'+key;
  const first=EVENTS.find(e=>e.tnId===id&&e.tnSeg===1),a0=one.c,b0=first.c;
  first.source=one.id;
  one.c=()=>!S.tn?.[id]?.s&&!S.tn?.[id]?.x&&(!a0||a0());
  first.c=()=>!evDone(one)&&!S.flags?.['h1_'+one.id]&&b0();
  one.retired=1;one.w=0;one._cl='o';
}
for(const [old,key] of [[2, 13], [5, 7], [19, 16], [85, 6], [97, 22]]){
  const a='tv_home_'+old,b='nt_home_o'+key;
  (EV_TWIN[a]??=[]).push(b);(EV_TWIN[b]??=[]).push(a);
}
}
