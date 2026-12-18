/* 墨麟 */
/* V17.6.22：墨麟（天麟）改為機緣型：奇遇照雪狐公式、稀有 1.5 倍；一般勝算變成非戰鬥型的三分之一；對魔物 +5% 不變、仍可騎 */
PETS.molin={n:'墨麟',t:'緣',rare:1,f:[['墨麟幼崽'],['玄雷麟'],['九霄天麟']],ev:[[{leimu:4,core2:2}],[{leimu:4,core3:2,star:1}]]};
PRIDE.molin=.67;
{const f0=fuseB;fuseB=function(k){return f0(k)+(k==='xie'&&S&&actPets().some(p=>p.sp==='molin')?5:0)}}
{const p0=petLoyD;petLoyD=function(){return dragonEq('zhu')?0:p0()}}
