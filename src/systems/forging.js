Object.assign(ITEMS,{
  iron:{n:'寒鐵',d:'一階煉器主材，黑霧山脈的礦脈出產。',sell:12,gr:1,how:'煉器材料'},
  copper:{n:'赤銅',d:'二階煉器主材，萬妖嶺火山口出產。',sell:60,gr:2,how:'煉器材料'},
  meteor:{n:'星隕鐵',d:'三階以上煉器主材，墜星湖底的天外之鐵。',sell:250,gr:3,how:'煉器材料'},
  gfqy:{n:'《青元功》',d:'一階功法。閱讀後學會，可在功法頁改修。',sell:100,gr:1,use:()=>{learnGf('qingyuan');return '學會一階功法《青元功》'}},
  a_jian:{n:'鐵劍',d:'一階下品的劍。勝算+2%。',gr:0},
  a_jia:{n:'皮甲',d:'一階下品的甲。減傷4%。',gr:0},
  a_jie:{n:'聚靈戒',d:'一階下品的靈戒。修煉+2%。',gr:0}
});
Object.entries({gfqy:'',a_jian:'',a_jia:'',a_jie:''}).forEach(([k])=>{delete ITEMS[k].how});
const QSHOP=[{id:'iron',p:30},{id:'copper',p:150},{id:'meteor',p:600,lim:2},{id:'a_jian',p:50,art:['jian',0,0]},{id:'a_jia',p:40,art:['jia',0,0]},{id:'a_jie',p:80,art:['jie',0,0]},{id:'gfqy',p:300}];
MSHOP.push(...QSHOP);
const QDESC={jian:'劍：武器。提高戰鬥勝算。',jia:'甲：防具。減少戰鬥與歷練中受到的傷害。',jie:'靈戒：飾品。提高閉關修煉速度。',ding:'丹鼎：飾品。提高煉丹、畫符、煉器的成功率。'};
const QLV=[0,5,15,35,70],QTITLE=['器道學徒','一品器師','二品器師','三品器師','四品器師'];
const qiLv=()=>{const x=S.qi?.xp||0;let l=0;QLV.forEach((v,i)=>{if(x>=v)l=i});return l};
const QMATS={1:{iron:3,core1:1},2:{copper:4,core2:1},3:{meteor:3,core3:1},4:{meteor:4,core3:2,star:1}};
const ELMAT={火:'lingzhi',寒:'lotus',雷:'leimu'};
const ENGR=['攻','守','聚','心','土','遁'];
const qiRate=gr=>Math.round(clamp(55+(qiLv()-(gr-1))*12+(S.wx-5)*2-(hurt()?10:0)+(hasT('craft')?15:0)+(inS('qianji')?12:0)+gfStat('cap')+dingB()+lwB('craft')+fuseB('qi')+(S.qi.jue||0)*3+(qSel?.ash&&(S.tal?.ash||0)>0?3:0),10,95));
let qSel={b:'jian',gr:1,el:'',runes:[],ash:false},qMsg='';
function forge(){
  const {b,gr,el}=qSel,mats=QMATS[gr];
  if(onEarth()&&gr>3||qiLv()<gr-1||S.realm<REQR[gr]||!Object.entries(mats).every(([k,n])=>has(k,n))||(el&&!has(ELMAT[el])))return;
  for(const [k,n] of Object.entries(mats))take(k,n);
  if(el)take(ELMAT[el]);
  const p=qiRate(gr),before=qiLv();
  if(qSel.ash&&(S.tal?.ash||0)>0){S.tal.ash--;qSel.ash=false}
  if(!passMonth())return;
  S.qi.xp+=1;let m,k='';
  if(Math.random()*100<p){
    const sc=rnd(0,100)+(qiLv()-(gr-1))*10+(hasT('craft')?10:0)+(inS('qianji')?12:0),sub=sc>=85?2:sc>=45?1:0;
    const mods=qSel.runes.slice(0,sub+1);
    const a=mkArt(b,gr,sub,el,mods);S.arts.push(a);S.qi.xp+=1;(S.cnt??={}).forge=(S.cnt.forge||0)+1;
    m=`器成！得${GRADE[gr]}階${SUB[sub]}品「${a.n}」${mods.length?`，篆刻${mods.join('、')}紋`:''}${qSel.runes.length>mods.length?`（品質所限，${qSel.runes.length-mods.length}道紋路未能刻上）`:''}。`;k='gold';
    m+=awaken('craft',.04,true);
  }else{
    const o=ORE(gr),back=Math.random()<.4?Math.floor(mats[o]/2):0;if(back)give(o,back);else S.qi.scrap=(S.qi.scrap||0)+1;
    m=`爐火失控，炸爐了。${back?`搶出了${back}塊${ITEMS[o].n}。`:'材料盡毀，收集到 1 份靈金碎屑。'}`;k='red';
  }
  if(qiLv()>before){m+=`器道精進，晉為${QTITLE[qiLv()]}！`;k='gold'}
  log(`煉器一月：${m}`,k);qMsg=m;qSel.runes=[];
}
