{
  const pf=(start,idx,fn)=>{const ev=EVENTS.find(e=>e.t.startsWith(start));const c=ev&&ev.ch[idx];if(!c)return;const o=c.r;c.r=()=>{const r=o();if(!S.dead)fn(r);return r}};
  const byL=(start,lab,fn)=>{const ev=EVENTS.find(e=>e.t.startsWith(start));if(!ev)return;ev.ch.forEach((c,i)=>{if(typeof c.t==='string'&&c.t.includes(lab))pf(start,i,fn)})};
  byL('林間血跡未乾','以丹藥相救',()=>favAdd('lin',30));byL('林間血跡未乾','以自身靈力',()=>favAdd('lin',30));byL('林間血跡未乾','取其儲物袋',()=>favAdd('lin',-50));
  pf('「恩公留步！」',0,()=>favAdd('lin',20));pf('「當年那個儲物袋',0,()=>favAdd('lin',-10));pf('「當年那個儲物袋',1,()=>favAdd('lin',20));
  pf('林玄風也結了丹',0,()=>favAdd('lin',10));pf('一名年輕修士找到你：「家師林玄風',0,()=>favAdd('lin',40));
  pf('一名女散修叫住你',0,()=>favAdd('su',20));pf('一名女散修叫住你',1,()=>favAdd('su',5));
  pf('蘇晚晴的傳訊符',0,()=>favAdd('su',20));pf('蘇晚晴的傳訊符',1,()=>favAdd('su',-5));pf('蘇晚晴開了一座',0,()=>favAdd('su',15));
  pf('山徑上，一位採藥老人',0,()=>favAdd('oldman',20));pf('山徑上，一位採藥老人',1,()=>favAdd('oldman',-10));
  pf('一個小姑娘找到你：「我叫小蓮',0,()=>favAdd('lian',10));pf('一個小姑娘找到你：「我叫小蓮',1,()=>favAdd('lian',-20));
  pf('你帶著火靈芝回到村裡',0,()=>{favAdd('lian',40);favAdd('oldman',20)});pf('你帶著火靈芝回到村裡',1,()=>favAdd('lian',-60));
  pf('小蓮披著麻衣',0,()=>favAdd('lian',-10));pf('小蓮長大了',0,()=>favAdd('lian',15));pf('小蓮已嫁人生子',0,()=>favAdd('lian',15));
  pf('渡口邊，一個邋遢老頭蹲在地上畫符',0,()=>favAdd('mo',15));pf('墨老又蹲在渡口',0,()=>favAdd('mo',5));pf('墨老接過雷擊木',0,()=>favAdd('mo',25));pf('一隻紙鶴落在你掌心',0,()=>favAdd('mo',20));
  pf('村口大樹下，兒時玩伴王二狗',0,()=>favAdd('dog',10));pf('王二狗要成親了',0,()=>favAdd('dog',15));pf('王二狗要成親了',1,()=>favAdd('dog',5));
  pf('王二狗抱著孫子',0,()=>favAdd('dog',10));pf('阿秀託人捎信',0,()=>favAdd('dog',15));pf('阿秀託人捎信',1,()=>favAdd('dog',30));
  pf('渡口邊，一個窮書生',0,()=>favAdd('scholar',10));pf('渡口邊，一個窮書生',1,()=>favAdd('scholar',-10));pf('書生還在渡口等你',0,()=>favAdd('scholar',40));pf('渡口新來的縣令',0,()=>favAdd('scholar',10));
  pf('山道旁，一個邋遢老頭攔住你',0,()=>favAdd('hermit',5));
  {const ev=EVENTS.find(e=>e.t.startsWith('邋遢老頭又出現了'));if(ev){const o=ev.ch[0].r;ev.ch[0].r=()=>{const b=qOn('hermit')?.step??0;const r=o();if(qOn('hermit')&&(qOn('hermit').step>b))favAdd('hermit',10);else if(S.qdone?.hermit===1)favAdd('hermit',15);else if(S.qdone?.hermit===-1)favAdd('hermit',-10);return r}}}
}
