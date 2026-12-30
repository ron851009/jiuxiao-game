const LAWK=['fire','thunder','ice','soul','star'];
const LAWN={fire:'火之法則',thunder:'雷之法則',ice:'冰之法則',soul:'魂之法則',star:'星之法則'};
const LAWLV=['未悟','小成','大成','圓滿'];
const LAWCOST=[3000,8000,20000];
const LAWD={
  fire:l=>`煉丹、煉器（含畫符、佈陣）成功率 +${[0,5,10,15][l]}%`,
  thunder:l=>`戰鬥勝算 +${[0,3,6,10][l]}%、天劫雷傷 −${[0,10,20,30][l]}%`,
  ice:l=>`心境下降減半、衝擊${rn(6)}的心魔關 +${[0,5,10,15][l]}%`,
  soul:l=>`神識 +${[0,20,40,80][l]}%、靈寵忠誠下降減半`,
  star:l=>`佈陣成功率 +${[0,5,10,15][l]}%、墜星湖奇遇機率 +${[0,25,50,100][l]}%`
};
const LAW_GF=['fentian','taixiao','taiyin','youming','zhoutian'];
const LAW_GF_K={fentian:'fire',taixiao:'thunder',taiyin:'ice',youming:'soul',zhoutian:'star'};
function lawLv(k){if(S?.realm<5)return 0;return (S&&S.law&&S.law[k])||0}
function lawAny(){return !!S&&LAWK.some(k=>lawLv(k)>=1)}
function lawB(k){if(!S)return 0;let v=fuseB(k)+dragonB(k);
  if(k==='craft')v+=[0,5,10,15][lawLv('fire')]*(S.gf==='fentian'?1.5:1);
  if(k==='fight')v+=[0,3,6,10][lawLv('thunder')];
  if(k==='trib')v+=[0,10,20,30][lawLv('thunder')]+(S.gf==='taixiao'?10:0);
  return v}
