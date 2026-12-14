EVENTS.push({a:'any',w:4,c:()=>S.flags.traitor===1&&S.m<(S.flags.huntEnd||0)&&kCD('lastHunt2',18),foe:'執法堂追兵',t:'一道劍光落在你面前。來人亮出執法堂的令牌：「叛徒，跟我們回去。」',ch:[
  {t:()=>win(fleeLv()),r:()=>{S.flags.lastHunt2=S.m;if(fight(fleeLv())){S.flags.trKills=(S.flags.trKills||0)+1;S.karma--;return '追兵倒下了。下一批，只會更強。'}wound(6);S.pendJ={sur:0};return '你重傷被擒。'}},
  {t:()=>`遁走（把握${Math.round(clamp(25+S.gg*4+modN('遁')*15,5,90))}%）`,r:()=>{S.flags.lastHunt2=S.m;if(chk(clamp(25+S.gg*4+modN('遁')*15,5,90)))return '你化作遁光遠去。';S.pendJ={sur:0};return '你沒能逃掉。'}},
  {t:'束手就擒',r:()=>{S.flags.lastHunt2=S.m;S.pendJ={sur:1};return '你沒有反抗。'}}]});
