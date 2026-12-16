Object.assign(GF,{
  fentian:{n:'焚天真解',gr:6,abs:85,qual:40,run:22,cap:40,req:3,el:'火',life:1200,max:6},
  taixiao:{n:'太霄雷典',gr:6,abs:85,qual:55,run:24,cap:15,req:3,el:'雷',life:1200,max:6},
  taiyin:{n:'太陰玄冰錄',gr:6,abs:88,qual:38,run:35,cap:20,req:3,el:'寒',life:1200,max:6},
  youming:{n:'幽冥鎮魂經',gr:6,abs:86,qual:42,run:28,cap:22,req:3,life:1200,max:6},
  zhoutian:{n:'周天星斗經',gr:6,abs:92,qual:38,run:26,cap:28,req:3,life:1200,max:6}
});
GF.daoyi.max=6;
Object.assign(SKILL,{fentian:['焚天',3.8,'火'],taixiao:['九霄雷獄',3.9,'雷'],taiyin:['玄冰封天',3.7,'寒'],youming:['鎮魂',3.7,''],zhoutian:['星斗大陣',3.7,'']});
Object.assign(GSP,{fentian:'火之法則效果×1.5',taixiao:'天劫雷傷再−10%',taiyin:'衝煉虛心魔關+5%、心境下降減半',youming:'神識+30%、靈寵忠誠不降',zhoutian:'佈陣成功率+10%、墜星湖奇遇+50%'});
{const SECT_HEAVEN=['qingyun_heaven','tianjian_heaven','baihua_heaven','xuanfu_heaven','jinwu_heaven','hanyue_heaven','yushou_heaven','qianji_heaven','yunyou_heaven','zhengyi_heaven','xuesha_heaven','shihun_heaven'].filter(id=>GF[id]);
 const SP={fire:{lingzhi:4},thunder:{leimu:6},ice:{lotus:4},soul:{core3:6},star:{meteor:6}};
 const DESC={fentian:'以火之法則重煉功基，萬火歸於一焚',taixiao:'雷之法則入經，九霄雷霆為我所御',taiyin:'冰之法則凝心，太陰照影，萬念不侵',youming:'魂之法則鎮神，幽冥之下自有秩序',zhoutian:'星之法則入脈，周天星斗運轉於身'};
 const mk=(to,from,base)=>{const k=LAW_GF_K[to],need={...base};for(const [a,n] of Object.entries(SP[k]))need[a]=(need[a]||0)+n;
   EVO.push({to,from,need,realm:5,d:DESC[to],ok:()=>lawLv(k)>=2&&!lawGfOwned(['daoyi',...LAW_GF]),why:()=>`${LAWN[k]}需大成（目前${LAWLV[lawLv(k)]}）${lawGfOwned(['daoyi',...LAW_GF])?'・已選定其他道階功法，不能再修':''}`})};
 for(const to of LAW_GF){mk(to,['xianlu'],{star:6,fruit:2});mk(to,SECT_HEAVEN,{star:10,fruit:2,lotus:2})}
 const dy=EVO.find(e=>e.to==='daoyi');if(dy){dy.ok=()=>!lawGfOwned();dy.why=()=>lawGfOwned()?'已選定法則真經，不能再修大道歸一':''}
}
