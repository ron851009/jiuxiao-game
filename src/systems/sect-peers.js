const PEER={
  guyan:{n:'顧言',sex:'m',sid:'xuanfu',role:'玄符閣弟子',style:'焦慮',tip:'心思細、怕被討厭的符修，總覺得自己畫得不夠好。持續的肯定與陪伴最能讓他安心；忽冷忽熱會讓他退縮。喜歡硃砂墨、獸皮符紙，最愛玉符胚。',like:['ink','fz2'],love:['fz3']},
  helian:{n:'赫連驕',sex:'f',sid:'jinwu',role:'金烏殿弟子',style:'迴避',tip:'驕傲火爆、從不示弱的火修。尊重她的空間、在她撐不住時默默在旁，比甜言蜜語有用；逼她示弱只會被推開。喜歡赤銅、火靈芝，最愛三階妖丹。',like:['copper','lingzhi'],love:['core3']},
  yuejian:{n:'月見清',sex:'m',sid:'hanyue',role:'寒月宮弟子',style:'迴避',tip:'清冷寡言的冰修，習慣一個人扛。不追問、不催促，等他自己開口；他願意說的時候，認真聽。喜歡清心丹、千年雪蓮，最愛星辰砂。',like:['calm','lotus'],love:['star']},
  aman:{n:'阿蠻',sex:'f',sid:'yushou',role:'御獸宗弟子',style:'安定',tip:'直率熱情、跟靈獸比跟人熟的姑娘。真誠對待她和她的靈獸就好，她不玩心機。喜歡一階妖丹、靈蜂蜜，最愛二階妖丹。',like:['core1','honey'],love:['core2']},
  fangcun:{n:'方寸',sex:'m',sid:'qianji',role:'千機樓弟子',style:'矛盾',tip:'寡言的機關師，想靠近又怕受傷，常把心事做成機關。耐心、說話算話，讓他相信你不會走。喜歡寒鐵、赤銅，最愛星隕鐵。',like:['iron','copper'],love:['meteor']},
  xieqx:{n:'謝清虛',sex:'m',sid:'zhengyi',role:'正一道宮弟子',style:'安定',tip:'溫和堅定的道士，相信善有善報。與他同行善事、坦誠相待，他會給你同樣的坦誠。喜歡清心丹、雷擊木，最愛星辰砂。',like:['calm','leimu'],love:['star']},
  hongxiao:{n:'紅綃',sex:'f',sid:'xuesha',role:'血煞宗弟子',style:'矛盾',tip:'被擄進血煞宗長大的姑娘，嘴上狠，心裡一直想逃。不要騙她；她開口求你的時候，是她最勇敢的時候。喜歡回春丹、靈蜂蜜，最愛延壽果。',like:['heal','honey'],love:['fruit']},
  wuming:{n:'無名',sex:'m',sid:'shihun',role:'噬魂教弟子',style:'迴避',tip:'名字和記憶都被教中奪走的青年。陪他找回過去，不要替他決定他是誰。喜歡清心丹、星辰砂，最愛定魂丹。',like:['calm','star'],love:['dhd']}
};
for(const [id,p] of Object.entries(PEER)){
  NPC[id]={n:p.n,met:()=>!!S.flags[id],romance:()=>true,role:()=>p.role,dead:()=>false,where:SECTS[p.sid].n,base:()=>0,log:()=>(S.flags[id+'L']||[]),tip:p.tip,sex:p.sex};
  GIFT[id]={like:p.like,love:p.love};
}
const pl=(id,t)=>{(S.flags[id+'L']??=[]).push(t)};
const SE=(sid,o)=>EVENTS.push({a:SECTS[sid].evil?'evil':'sect',...o});
const st=(id,n)=>(S.flags[id]||0)===n;
