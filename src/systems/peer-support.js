{const w=(id,L)=>{const o=NPC[id].log;NPC[id].log=()=>[...o(),...L()]};w('ying',()=>[S.flags.yingS&&'天劍門裡，他教你劍法'].filter(Boolean));w('huamian',()=>[S.flags.huamianS&&'一起看百年一開的花樹'].filter(Boolean));w('mowen',()=>[S.flags.mowenS&&'酒會上，他告訴你真名'].filter(Boolean))}
/* 組隊名單與投奔 */
{const r0=roster;roster=function(){const R=r0(),p=SNPC[sid0()]?.p;if(inSect()&&p&&S.flags[p]&&!NPC[p].dead()&&!R.some(x=>x[0]===p))R.unshift([p,NPC[p].n]);return R}}
{const f0=friendHelp;friendHelp=function(){if(S.flags.hongxiao>=2&&favGet('hongxiao')>=40&&S.flags.trSect==='xuesha'&&aliveNpc('hongxiao'))return ['hongxiao','紅綃','紅綃早就等在山下的密林裡。她帶你走了一條只有她知道的血道，一路上一句話也沒說，只是緊緊抓著你的袖子。'];return f0()}}
EVENTS.forEach((e,i)=>{if(!e.id)e.id='y'+i});
