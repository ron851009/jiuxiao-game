const ALLY_RATE=.3;let allyHit=false;
let BT=null,TB=null,forcedFight=null,lastOdds=null,curFe={};
const SKILL={tuna:['靈氣彈',1.6,''],qingyuan:['青元劍氣',1.7,''],guiyuan:['歸元掌',1.8,''],chiyang:['赤陽焚天掌',2.1,'火'],qingmu:['青木纏絲',1.7,'木'],xuanming:['玄冥寒罡',1.8,'寒'],xingyan:['星落',2.0,''],wanxiang:['萬象歸一',2.4,''],xuesha:['血煞斬',2.2,'血']};
const SKD={qingmu:'命中後回復10點生命',xuanming:'寒氣使敵人本回合攻擊減弱三成',xuesha:'吸取敵人氣血，回復10點生命',chiyang:'火屬性，剋寒屬性敵人',wanxiang:'萬法歸一，威力最強'};
const skill=()=>SKILL[S.gf||'tuna']||SKILL.tuna;
