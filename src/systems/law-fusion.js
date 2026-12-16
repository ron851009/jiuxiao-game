const FUSE={
  'fire+thunder':{n:'天罰真火',d:'戰鬥勝算 +5%、煉器成功率 +5%',b:{fight:5,qi:5}},
  'fire+ice':{n:'冰火同源',d:'煉丹成功率 +5%、手動控火的穩定區加寬',b:{alch:5,dk:3}},
  'fire+soul':{n:'煉魂真火',d:'神識 +20%、丹符器成功率 +3%',b:{ss:.2,craft:3}},
  'fire+star':{n:'星火燎原',d:'佈陣、煉器成功率 +5%',b:{zhen:5,qi:5}},
  'thunder+ice':{n:'冰雷交徹',d:'戰鬥勝算 +5%、心境下降再減半',b:{fight:5,xj:.5}},
  'thunder+soul':{n:'雷魂',d:'戰鬥勝算 +8%',b:{fight:8}},
  'thunder+star':{n:'星落天雷',d:'天劫雷傷再 −15%、對九幽魔物勝算 +5%',b:{trib:15,xie:5}},
  'ice+soul':{n:'冰魄凝魂',d:'閉關時心境不再下降、心魔每百年自行消散一層',b:{cave0:1,demon:1}},
  'ice+star':{n:'寒星照影',d:'修煉速度 +5%',b:{rate:5}},
  'soul+star':{n:'星魂引路',d:'所有地區奇遇機率 +20%',b:{qy:.2}}
};
const FUSE_COST=30000;
function fuseB(k){return S&&S.lawFuse&&FUSE[S.lawFuse]?(FUSE[S.lawFuse].b[k]||0):0}
function fuseName(fk){return fk.split('+').map(k=>LAWN[k].replace('之法則','')).join('＋')+'之法則'}
function lawStudyName(k){return String(k).startsWith('fuse:')?`融合${fuseName(k.slice(5))}`:`參悟${LAWN[k]}`}
