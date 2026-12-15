for(const [sid,o] of Object.entries(SNPC)){
  const [id,nm,role]=o.m,ev=SECTS[sid].evil;
  EVENTS.push({a:ev?'evil':'sect',w:0,pri:1,c:()=>inS(sid)&&!S.org.guest&&S.org.r>=1&&mentorReady()&&S.flags['m_'+sid]===undefined&&aliveNpc(id),t:ev?`${role}${nm}把你叫進一間點滿血燭的石室：「我缺一個徒弟。入我門下，教中沒人敢動你；不入，你自己掂量。」`:`${role}${nm}看過你這些年的任務紀錄，把你叫到跟前：「你可願入我門下？」`,ch:[
    {t:'拜師',r:()=>{S.flags['m_'+sid]=1;favAdd(id,20);if(ev)S.karma--;return `你行了拜師禮。${nm}點點頭：「往後有不懂的，來問我。」（宗門頁可以請師父指點）`}},
    {t:'婉拒',r:()=>{S.flags['m_'+sid]=0;if(ev){favAdd(id,-20);wound(3);return `${nm}冷笑一聲，一掌把你拍出了石室。`}return `${nm}也不勉強。`}}]});
  NPC[id]={n:nm,met:()=>S.flags['m_'+sid]===1,romance:()=>false,role:()=>`${role}・你的師父`,dead:()=>false,where:SECTS[sid].n,base:()=>20,log:()=>['收你為徒'],tip:''};
  GIFT[id]={like:['calm','nyd'],love:['star']};
}
