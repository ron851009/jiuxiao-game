var XSN={qm:'青冥',xh:'玄黃'};
var XS={
  qm_jian:{set:'qm',b:'jian',el:'雷',mods:['攻','遁'],n:'青冥劍'},
  qm_jia:{set:'qm',b:'jia',el:'雷',mods:['守','土'],n:'青冥甲'},
  qm_jie:{set:'qm',b:'jie',el:'雷',mods:['攻','心'],n:'青冥戒'},
  qm_ding:{set:'qm',b:'ding',el:'雷',mods:['聚','土'],n:'青冥爐'},
  xh_jian:{set:'xh',b:'jian',el:'',mods:['攻','聚'],n:'玄黃劍'},
  xh_jia:{set:'xh',b:'jia',el:'',mods:['守','心'],n:'玄黃甲'},
  xh_jie:{set:'xh',b:'jie',el:'',mods:['聚','心'],n:'玄黃戒'},
  xh_ding:{set:'xh',b:'ding',el:'火',mods:['聚','土'],n:'玄黃鼎'}
};
var XSFX={qm:['兩件：戰鬥勝算 +5%','三件「劍仙」：天劫雷傷 −10%、鬥技威力 +15%'],xh:['兩件：修煉 +5%','三件「丹仙」：丹符器成功率 +8%、心魔關 +5%']};
function xsHas(k){if(!S)return false;if(k.startsWith('dr_'))return (S.arts||[]).some(a=>a.dragon===k.slice(3));return (S.arts||[]).some(a=>a.xs===k)}
function xsName(k){return k.startsWith('dr_')?DRG[k.slice(3)].n:XS[k].n}
function xsGive(k){
  if(!S||!(XS[k]||(k.startsWith('dr_')&&DRG[k.slice(3)])))return '';
  if(xsHas(k)){give('fruit',1);return `你已經有${xsName(k)}了，這一件留不住，只換得延壽果×1。`}
  if(k.startsWith('dr_'))return giveDragon(k.slice(3));
  const d=XS[k],a=mkArt(d.b,5,2,d.el,[...d.mods],{n:d.n,xs:k});S.arts.push(a);log(`得到仙寶「${d.n}」。`,'gold');
  return `得到「${d.n}」（${artTag(a)}・${effText(a)}）。到「法寶」頁可以裝備，也可以祭煉為本命法寶。`}
function xsN(set){if(!S||!S.eq)return 0;return ['wpn','arm','acc'].filter(s=>{const a=eqA(s);return a&&a.xs&&XS[a.xs]?.set===set}).length}
