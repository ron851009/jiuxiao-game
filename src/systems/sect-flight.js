function defect(){
  if(!inSect()||S.org.guest)return;
  const r=S.org.r;
  S.flags.trRank=r;S.flags.stole=S.gfs.includes('qingyun')?1:0;
  S.org=null;S.fame=(S.fame||0)-3;
  S.flee={step:0,need:4+(r>=3?2:r>=2?1:0),heat:40+r*10,kills:0,friend:0};
  log(`你叛出青雲宗。名聲−3。${S.flags.stole?'你帶走了《青雲劍典》。':''}`,'red');
  fleeModal('你趁夜離開了青雲宗。走到山腰時，山門的警鐘響了。');
}
const fleeLv=()=>lvl()+[0,1,1,2,3][S.flags.trRank||0]+Math.min(2,Math.floor((S.flags.trKills||0)/2));
const caravanCost=()=>[50,50,150,500,1500,5000,10000][S.realm]??10000;
function friendHelp(){
  if(S.flags.su?.ok&&S.flags.su?.fate==='alive'&&favGet('su')>=30&&aliveNpc('su'))return ['su','蘇晚晴','她把你藏進晚晴閣的密室，又派人往反方向放了假消息。'];
  if(S.flags.lin?.s==='saved'&&favGet('lin')>=30&&aliveNpc('lin'))return ['lin','林玄風','林玄風連夜帶你從一條只有他知道的小路出了宗門的地界。「恩情，今天還了。」'];
  if(S.flags.lu>=3&&favGet('lu')>=50&&aliveNpc('lu'))return ['lu','陸行舟','陸行舟領著追兵往東邊兜了三天三夜。等執法堂發現追錯了人，你早已走遠。後來你聽說，他為此被罰面壁十年。'];
  if(S.flags.qin>=3&&favGet('qin')>=50&&aliveNpc('qin'))return ['qin','秦霜','秦霜奉命追捕你，卻在你面前收起了劍：「往西走，那邊今晚沒人。」她轉身時，你看見她在發抖。'];
  return null;
}
function fleeModal(msg){
  const F=S.flee;if(!F)return;
  if(F.step>=F.need){escaped();return}
  const fr=!F.friend&&friendHelp();
  modal(`<h3>逃亡</h3>${msg?`<p>${esc(msg).replace(/\n/g,'<br>')}</p>`:''}
  <div class="bstat"><div><span>已逃 ${F.step} / ${F.need} 程</span>${bar(F.step/F.need*100,'hp')}</div><div><span>追兵緊迫 ${Math.round(F.heat)}%</span>${bar(F.heat,'eh')}</div></div>
  <p class="small">每一程都要自己選。走得快，容易被追上；走得穩，耗時又耗命。逃滿 ${F.need} 程，才算逃出${trN()}的地界。</p>
  <div class="pick">
    <button data-m="fr" data-id="road"><b>走官道，日夜兼程</b><small>五日・追兵緊迫+15</small></button>
    <button data-m="fr" data-id="wild"><b>翻山越嶺，走無人小徑</b><small>十五日・追兵緊迫−10・可能遇上妖獸</small></button>
    <button data-m="fr" data-id="caravan" ${S.stones>=caravanCost()?'':'disabled'}><b>花錢混入商隊</b><small>十日・${fmtStones(caravanCost())}靈石・追兵緊迫−15・較難被認出</small></button>
    ${has('shx')?'<button data-m="fr" data-id="shx"><b>捏碎神行符</b><small>當日走完一程・極難被追上</small></button>':''}
    ${fr?`<button data-m="fr" data-id="friend"><b>投奔${fr[1]}</b><small>故人或許肯幫你，但只能求一次</small></button>`:''}
  </div>`,'big fail');
}
function fleeRoute(k){
  const F=S.flee;if(!F)return;
  F.heat=Math.max(0,F.heat-zhenB('mizong')*.8);
  let x='',enc=F.heat;
  if(k==='road'){if(!passDays(5))return;F.heat=Math.min(100,F.heat+15);enc=F.heat;x='你沿著官道狂奔了五天。'}
  else if(k==='wild'){if(!passDays(15))return;F.heat=Math.max(0,F.heat-10);enc=F.heat*.6;x='你在深山裡走了半個月，衣衫被荊棘撕成了布條。';if(chk(25)){wound(4);x+='途中撞上一頭妖獸，帶傷才脫身。'}}
  else if(k==='caravan'){if(S.stones<caravanCost())return;S.stones-=caravanCost();if(!passDays(10))return;F.heat=Math.max(0,F.heat-15);enc=F.heat*.5;x='你換了一身行頭，混在商隊的貨車之間。'}
  else if(k==='shx'){if(!has('shx'))return;const g=fuUse('shx');enc=F.heat*[0,.45,.2,.1][g];x=g===1?'下品神行符的風時有時無，你半走半飛地趕了一程。':'神行符化作一陣風，托著你一日千里。'}
  else if(k==='friend'){const fr=friendHelp();if(!fr||F.friend)return;if(!passDays(10))return;F.friend=1;F.step++;F.heat=Math.max(0,F.heat-25);favAdd(fr[0],-5);log(`逃亡途中投奔${fr[1]}。`,'dim');fleeModal(fr[2]);return}
  if(S.dead)return;
  if(Math.random()*100<enc){chase(x);return}
  F.step++;
  fleeModal(x+(F.step<F.need?'這一程沒有人追上來。':''));
}
function chase(pre){
  const L=fleeLv(),ep=Math.round(clamp(25+S.gg*4+modN('遁')*15+zhenB('mizong'),5,90)),hp=Math.round(clamp(20+S.wx*5,5,90));
  const ev={foe:'執法堂追兵',t:`${pre}\n身後傳來破空之聲。${trN()}執法堂的追兵，追上來了。`,ch:[
    {t:()=>`迎戰（勝算${odds(L)}%）`,r:()=>{if(fight(L)){S.flee.kills++;S.flee.step++;S.flee.heat=Math.min(100,S.flee.heat+10);S.karma--;return '追兵倒在你腳下。可你知道，執法堂只會派更多人來。'}wound(6);S.pendJ={sur:0};return '你重傷倒地，被縛靈索捆了個結實。'}},
    {t:`施展遁術（把握${ep}%）`,r:()=>{if(chk(ep)){S.flee.heat=Math.max(0,S.flee.heat-5);S.flee.step++;return '你化作一道遁光，把追兵甩在身後。'}wound(3);S.pendJ={sur:0};return '遁光被一道劍氣截斷，你摔落在地，被追兵擒住。'}},
    {t:`藏匿行跡（把握${hp}%）`,r:()=>{if(chk(hp)){S.flee.step++;return '你屏住氣息，伏在亂石之間。追兵從你頭頂掠過，沒有發現你。'}S.pendJ={sur:0};return '一隻尋蹤紙鶴落在你肩上。你被發現了。'}},
    {t:'束手就擒',r:()=>{S.pendJ={sur:1};return '你放下兵刃，伸出雙手。'}}]};
  showEvent({n:'逃亡',flee:1},ev);
}
function escaped(){
  S.flee=null;S.flags.traitor=1;S.flags.huntEnd=S.m+12*30;
  log('你逃出了青雲宗的地界。從此你是青雲宗的叛徒，三十年內，執法堂隨時可能找上門。','red');
  big('fail','逃出生天','你逃出了青雲宗的地界。從此你是青雲宗的叛徒。三十年內，執法堂的人隨時可能找上門。');
}
/* ---- 執法堂審判 ---- */
