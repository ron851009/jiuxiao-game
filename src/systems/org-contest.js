const dabiYear=()=>year()%10===5;
const dabiCan=()=>S.org&&dabiYear()&&S.org.dbY!==year();
function dabiRound(){
  const r=S.org.db.r,sect=inSect();
  if(S.armed&&pqBase(S.armed)==='fy')S.armed=null;
  const grp=S.realm<=1?'外門組':S.realm===2?'內門組':'核心組';
  const names=sect?(S.realm<=1?['外門弟子','外門好手','外門魁首']:S.realm===2?['內門弟子',S.flags.han&&inQy()&&!NPC.han.dead()?'韓烈':'內門師兄','內門魁首']:['內門執事','核心弟子','核心弟子之首']):['同窗','書院高手','上屆魁首'];
  const hasIntel=r===0&&sect&&!!S.flags?.dbIntel;
  const L=Math.max(1,lvl()+[0,1,2][r]-(hasIntel?1:0));
  if(sect&&r>=1)S.flags.dbRival={n:names[r],sid:sid0(),y:year()};
  const ev={dabi:1,dabiBoss:r===2?1:0,noDun:1,foe:names[r],t:`${sect?`宗門大比・${grp}`:'書院大賽'}第${r+1}輪。對手是${names[r]}。${hasIntel?'（你已從本宗同門處得知其招式破綻，此戰佔得先機！）':''}${r===2?'台下黑壓壓的全是人，此人正是本組奪魁最大熱門。':r===1?'連戰之下氣血未復，對手實力更勝前輪。':'擂台規矩：禁攜封妖符，亦不得遁走。'}`,ch:[
    {t:()=>`出戰（勝算${odds(L)}%）`,r:()=>{if(hasIntel)S.flags.dbIntel=0;if(fight(L)){S.org.db.r++;if(S.org.db.r>=3)return `你力克${names[r]}，站到了最後！`+dabiEnd();return `你勝了${names[r]}，晉級下一輪（略作調息，回復半數折損氣血與靈力）。`}wound(3);return `你敗給了${names[r]}。`+dabiEnd()}},
    {t:'認輸',r:()=>'你拱手認輸。'+dabiEnd()}]};
  showEvent({id:'org',n:sect?`宗門大比（${grp}）`:'書院大賽',org:1,dabi:1},ev);
}
function dabiEnd(){
  const db=S.org?.db;if(!db||db.done)return '';
  db.done=1;const w=db.r;S.org.best=Math.max(S.org.best||0,w);
  let x=`${inSect()?'大比':'大賽'}結束：你${['首輪落敗','止步第二輪','進入前三','奪得魁首'][w]}。`+gain([10,40,100,250][w]);
  if(w>=3){S.flags.dbWin=1;S.fame=(S.fame||0)+1;x+='名聲+1。';const rw=S.realm<=1?['zjd',1]:S.realm===2?['jcd',1]:S.realm===3?['dhd',1]:['star',2];give(rw[0],rw[1]);x+=`奪魁重賞：獲得${ITEMS[rw[0]].n}×${rw[1]}！`;x+=awaken('lead',.3)}
  if(w>=2&&S.flags.qin>=2&&aliveNpc('qin'))favAdd('qin',5);
  if(w>=2&&S.flags.xu>=1&&aliveNpc('xu'))favAdd('xu',5);
  return x;
}
