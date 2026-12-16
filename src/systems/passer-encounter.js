function wnEvent(area,fixedId){
  const p=fixedId?(WN[area.id]||[]).find(x=>x.id===fixedId):wnChoose(area);if(!p)return null;const s=wnS(p.id),P=WP[p.k];
  const meet=()=>{s.k++;s.m=S.m;S.wnr=[p.id,...(S.wnr||[]).filter(x=>x!==p.id)].slice(0,10)};
  const like=ITEMS[p.like];
  const giftC={t:`送${p.he}${like?.n||'禮物'}`,c:()=>like&&has(p.like),r:()=>{meet();take(p.like);s.f+=12;return `${p.n}${p.k==='ao'?'嘴上說「勉強收下」，嘴角卻翹了起來':p.k==='gu'?'接過去，什麼也沒說，卻把它小心收進了懷裡':'眼睛一亮：「你怎麼知道我喜歡這個！」'}（好感+12）`}};
  const goods=wnGoods(p),price=wnPrice(p);
  const tradeC={t:`向${p.he}買${ITEMS[goods].n}（${price}靈石）`,c:()=>S.stones>=price,r:()=>{meet();S.stones-=price;if(Math.random()<P.cheat){s.f-=5;return `回去一看，${p.n}給的是個空殼子。你被騙了。（好感−5）`}give(goods);s.f+=2;return `${p.n}把${ITEMS[goods].n}交給你。${p.k==='qian'?'收錢時，數了三遍。':p.k==='hao'?'還多送了你一把零碎靈草。':''}`}};
  const chatC={t:'上前攀談',r:()=>{meet();if(P.fame&&(S.fame||0)<P.fame&&s.k<=1){return `${p.n}上下打量你一眼：「無名小輩，也配跟本${p.self}說話？」轉身就走了。（名聲到 ${P.fame} 以上，${p.he}才肯理你）`}s.f+=5;S.xj=clamp(S.xj+2,0,100);return P.chat(p)+'（好感+5、心境+2）'}};
  const ev={id:'wn:'+p.id,a:area.id,w:0,wn:p.id,ch:[]};
  if(!s.k){
    ev.t=`${p.look}。\n這人是${p.n}，${p.role}。${p.desc}\n「${p.say}」`;
    ev.ch=[chatC,tradeC,{t:'點頭而過',r:()=>{meet();return `你朝${p.he}點了點頭，各走各的路。`}}];
  }else if(s.q===1.5){
    ev.t=`${p.n}（${p.role}）${P.again(p)}`;
    ev.ch=[{t:`問起那筆靈石`,r:()=>{meet();const v=s.loan||0;s.loan=0;if(p.k==='jiao'&&Math.random()<.5){s.q=2;s.f-=15;return `${p.n}一聽，臉色一變，說還有急事，一溜煙跑了。那筆靈石，大概是要不回來了。`}const back=Math.round(v*1.5);S.stones+=back;return `${p.n}把靈石還給你，還多了一些：共 ${back} 塊。\n`+wnDone(p,s)}}];
  }else if(s.q===2){
    ev.t=`${p.n}（${p.role}）${P.again(p)}\n你們已經算是老相識了。`;
    ev.ch=[{t:'敘敘舊',r:()=>{meet();s.f+=3;S.xj=clamp(S.xj+4,0,100);const g=chk(25)?'\n臨別時，'+p.he+'又送了你一點東西：'+gv(goods,1):'';return P.chat(p)+'（心境+4）'+g}},giftC,{t:'打個招呼就走',r:()=>{meet();return `${p.n}朝你揮了揮手。`}}];
  }else{
    ev.t=`${p.n}（${p.role}）${P.again(p)}`;
    const canAsk=s.k>=(P.rv||1)&&(!P.fame||(S.fame||0)>=P.fame||s.f>=15);
    if(s.q===0&&canAsk){ev.t+=`\n${p.he}看起來有心事。`;ev.ch.push({t:'問問怎麼了',r:()=>{meet();s.q=1;return `${p.n}嘆了口氣：「${p.qd}」\n（下次遇到${p.he}，可以幫這個忙）`}})}
    if(s.q===1){ev.t+=`\n${p.he}還在為那件事發愁：${p.qd}`;const h=wnHelp(p,s);ev.ch.push({...h,r:()=>{meet();return h.r()}})}
    ev.ch.push(chatC,giftC,tradeC);
  }
  return ev;
}
