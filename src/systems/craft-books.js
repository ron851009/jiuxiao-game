const QJN=['《淬火三疊訣》','《九轉回爐訣》','《靈紋嵌金訣》','《百鍛歸一訣》','《斷水鑄鋒訣》'];
function qijue(){
  const n=S.qi.jue||0;if(n>=5){S.qi.xp+=3;return '機緣：你得到一卷器訣，裡面的手法你都練熟了。器道經驗+3。'}
  S.qi.jue=n+1;return `機緣：你得到一卷玄階器訣${QJN[n]}，記載前人鑄器的火候與手法。煉器成功率永久+3%（器訣 ${n+1}/5）。`;
}
const ARTN={dan:['丹道','丹心','alch'],fu:['符道','符骨','tal'],qi:['器道','匠心','craft'],zhen:['陣道','陣心','zhenxin']};
const LOST={dan:'丹方',fu:'符譜或紋譜',qi:'器訣',zhen:'陣譜'};
const BOOKS={dj1:['dan',1,'《百草丹經・殘卷》'],dj2:['dan',2,'《太素丹典》'],fj1:['fu',1,'《符籙真解・殘卷》'],fj2:['fu',2,'《玄樞符典》'],qj1:['qi',1,'《鑄器要略・殘卷》'],qj2:['qi',2,'《天工器典》'],zj1:['zhen',1,'《陣紋初探・殘卷》'],zj2:['zhen',2,'《萬陣歸宗》']};
for(const [id,[a,t,n]] of Object.entries(BOOKS))ITEMS[id]={n,d:`${t===2?'大典':'殘卷'}・研讀一個月。增長${ARTN[a][0]}心得（經驗+${t===2?10:4}）；有${t===2?'五成':'兩成'}機會覺醒天賦「${ARTN[a][1]}」，${t===2?'很可能':'也可能'}從前人的批註裡找到失傳的${LOST[a]}。`,sell:t===2?400:80,gr:t===2?3:1,book:[a,t],rd:1,use:()=>readBook(id)};
const INS={
  dan:['書頁邊角有前人的批註：「火候不在爐，在心。」你忽然明白自己過去為什麼總是炸爐。','前人記下了一百零八次失敗的丹方。讀到第七十三次，你笑了——你也錯在同一個地方。','書裡說，藥性相沖之處，往往就是丹成之機。你想起那幾爐差一點就成的丹。'],
  fu:['前人在空白處畫了一道歪歪扭扭的符，旁邊寫著：「此筆不必直。」你試了一下，靈紋果然更順了。','書中說，符是向天地借來的力，借得越少，還得越輕。','一頁頁讀下來，你發現這位前輩畫符時，總是先落最後一筆。'],
  qi:['書裡記著一位鑄器師的話：「器有魂，你急，它也急。」','前人用硃砂圈出了淬火的時機，比你一直以來的做法早了半息。','你讀到一段失敗的紀錄：那位前輩鑄壞了一百把劍，才鑄成一把。'],
  zhen:['書上說，陣法不是困住別人，而是讓天地替你出力。','前人畫了一張陣圖，旁邊只寫兩個字：「留門」。你想了很久，才明白每個陣都要留一道生門。','你讀到一段關於陣眼的論述，忽然看懂了遺跡裡那些禁制的紋路。']
};
function readBook(id){
  const [a,t]=ITEMS[id].book,[an,,tk]=ARTN[a];
  if(!passMonth())return '你沒能讀完。';
  const xp=t===2?10:4;if(a==='dan')S.alch.xp+=xp;else if(a==='fu')S.tal.xp+=xp;else if(a==='qi')S.qi.xp+=xp;else zInit().xp+=xp;
  let r=`你閉門研讀了一個月。${INS[a][rnd(0,INS[a].length-1)]}\n${an}經驗+${xp}。`;
  const aw=awaken(tk,t===2?.5:.2,true);if(aw)r+='\n'+aw;
  if(chk(t===2?85:40)){const k=a==='dan'?'fang':a==='fu'?(chk(50)?'fu':'wen'):a==='qi'?'qijue':'zhen';r+='\n'+fieldReward(k).replace('機緣：你得到','你在書頁的夾縫裡，找到')}
  return r;
}
function giveBook(p2){const a=['dan','fu','qi','zhen'][rnd(0,3)],t=chk(p2*100)?2:1,id=Object.keys(BOOKS).find(k=>BOOKS[k][0]===a&&BOOKS[k][1]===t);give(id);return `一部${t===2?'大典':'殘卷'}${ITEMS[id].n}`}
