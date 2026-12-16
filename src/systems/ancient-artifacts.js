const ANC=[
  {b:'jian',gr:3,sub:2,el:'雷',mods:['攻','土'],n:'紫電古劍'},
  {b:'jia',gr:3,sub:2,el:'',mods:['守','土'],n:'玄龜古甲'},
  {b:'jie',gr:4,sub:2,el:'',mods:['聚','心'],n:'星紋古戒'},
  {b:'jian',gr:4,sub:2,el:'寒',mods:['攻','遁'],n:'霜河古劍'}
];
function giveAnc(){const t=ANC[rnd(0,ANC.length-1)];const a=mkArt(t.b,t.gr,t.sub,t.el,t.mods,{n:t.n,anc:1});S.arts.push(a);return a}
