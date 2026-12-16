EVENTS.push({a:'*',w:0,pri:1,c:()=>(S.freed||[]).some(f=>S.m-f.m>=24&&f.loy>=50)&&Math.random()<.25,t:'林子裡忽然安靜下來。一頭妖獸從樹後走出來，停在你面前，沒有敵意，只是看著你。',ch:[
  {t:'認出牠',r:()=>{const i=S.freed.findIndex(f=>S.m-f.m>=24&&f.loy>=50),f=S.freed.splice(i,1)[0];const id=['core1','core2','core3'][Math.min(2,f.st+1)];return `是${f.n}。牠長大了，身上多了幾道疤。牠把叼著的東西放在你腳邊，蹭了蹭你的手，轉身回到林子裡。\n這是牠的報恩。得${gv(id,1,2)}、${gv('honey',1,3)}。`}},
  {t:'不敢確定，慢慢退開',r:()=>{const i=S.freed.findIndex(f=>S.m-f.m>=24&&f.loy>=50);S.freed[i].m=S.m;return '你退開了。那頭妖獸在原地站了很久，才轉身離去。'}}
]});
