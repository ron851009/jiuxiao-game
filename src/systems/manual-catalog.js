const GF={
  tuna:{n:'基礎吐納術',gr:0,abs:0,qual:0,run:0,cap:0,req:0},
  qingyuan:{n:'青元功',gr:1,abs:10,qual:2,run:2,cap:2,req:0},
  guiyuan:{n:'歸元吐納訣',gr:1,abs:15,qual:0,run:3,cap:3,req:0},
  chiyang:{n:'赤陽歸元訣',gr:2,abs:25,qual:10,run:3,cap:5,req:1,el:'火'},
  qingmu:{n:'青木歸元訣',gr:2,abs:30,qual:0,run:5,cap:5,req:1,el:'木',life:20},
  xuanming:{n:'玄冥歸元訣',gr:2,abs:25,qual:5,run:8,cap:2,req:1,el:'寒'},
  xingyan:{n:'星衍訣',gr:2,abs:30,qual:5,run:5,cap:5,req:2},
  wanxiang:{n:'萬象混元道經',gr:3,abs:45,qual:15,run:10,cap:10,req:3}
};
const GFK=[['abs','吸收','修煉速度'],['qual','質量','戰鬥勝算'],['run','運轉','突破成功率'],['cap','容量','丹符器成功率']];
const EVO=[
  {to:'chiyang',from:['guiyuan'],need:{lingzhi:1},realm:1,d:'以火靈芝的火性淬煉經脈，走烈陽一路'},
  {to:'qingmu',from:['guiyuan'],need:{ginseng:3},realm:1,d:'以百年紫參的生機溫養經脈，壽元+20年'},
  {to:'xuanming',from:['guiyuan'],need:{lotus:1},realm:1,d:'以千年雪蓮的寒氣洗練經脈，偏重運轉'},
  {to:'wanxiang',from:['chiyang','qingmu','xuanming','xingyan'],need:{star:2},realm:3,d:'融匯所學，萬法歸一'}
];
