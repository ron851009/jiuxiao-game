const ABASE={jian:{n:'劍',slot:'wpn'},jia:{n:'甲',slot:'arm'},jie:{n:'靈戒',slot:'acc'},ding:{n:'丹鼎',slot:'acc'}};
const SLOTN={wpn:'武器',arm:'防具',acc:'飾品'};
const AVAL={jian:[2,4,7,11,16,22,30],jia:[4,8,12,17,23,30,38],jie:[2,4,6,9,12,16,20],ding:[2,4,6,9,12,16,20]};
const ANAME={jian:{'':'青鋒劍','火':'赤炎劍','寒':'寒霜劍','雷':'驚雷劍'},jia:{'':'玄鐵甲','火':'赤炎甲','寒':'冰魄甲','雷':'雷紋甲'},jie:{'':'聚靈戒','火':'炎心戒','寒':'霜華戒','雷':'雷音戒'},ding:{'':'青銅丹鼎','火':'赤焰丹鼎','寒':'寒玉丹鼎','雷':'紫雷丹鼎'}};
const MODD={攻:'勝算+4',守:'減傷+6%',聚:'修煉+3%',心:'心魔關+5%',土:'耐久消耗減半',遁:'戰鬥中可遁走'};
const KE={火:'寒',寒:'火',雷:'邪'};
const REQR=[0,0,1,2,3,4,4];
const ORE=g=>g<=1?'iron':g===2?'copper':'meteor';
function mkArt(b,gr,sub,el='',mods=[],o={}){return {u:Date.now().toString(36)+rnd(1000,9999),b,gr,sub,el,mods,lv:0,dur:100,n:ANAME[b][el||''],...o}}
const artName=a=>`${a.n}${a.lv?`+${a.lv}`:''}${a.natal?'〔本命法寶〕':''}`;
const artTag=a=>`${GRADE[a.gr]}階${SUB[a.sub]}品${a.el?'・'+a.el:''}${a.anc?'・古寶':''}${a.dragon?'・龍族秘寶':''}${a.xs&&typeof XS!=='undefined'&&XS[a.xs]?'・'+XSN[XS[a.xs].set]+'套':''}${a.natal?'・本命':''}`;
