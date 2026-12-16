EVENTS.push({a:'beast',w:1.4,id:'mtame1',c:()=>!hasMount('chizong'),t:'溪邊，一匹赤鬃靈駒正在飲水，鬃毛紅得像燃著的火。牠抬頭看你，打了個響鼻，前蹄刨著地。',ch:[
  {t:()=>`試著馴服牠（把握${tameP()}%）`,r:()=>{if(chk(tameP())){const x=addMount('chizong',{tamed:1});return `你翻身上馬，被牠甩了七次，第八次，牠終於安靜了下來。\n${x}${'\n'+awaken('zongheng',.6,true)}`}wound(4);return '牠一個甩頭把你掀翻在地，還補了一蹄，揚長而去。'}},
  {t:()=>`先餵牠一顆妖丹再試（把握${Math.min(95,tameP()+20)}%）`,c:()=>has('core1'),r:()=>{take('core1');if(chk(Math.min(95,tameP()+20))){const x=addMount('chizong',{tamed:1,loy:85});return `牠嗅了嗅妖丹，一口吞下，然後低下頭，讓你摸了摸鬃毛。\n${x}${'\n'+awaken('zongheng',.6,true)}`}return '牠吞了妖丹，翻臉不認人，一溜煙跑了。'}},
  {t:'遠遠看著就好',r:()=>'牠喝完水，回頭看了你一眼，消失在林子裡。'}]});
EVENTS.push({a:'beast',w:.6,id:'mtame2',c:()=>S.race==='yao'&&S.hx==='yao'&&(!hasMount('chizong')||!hasMount('xuanhe')),t:'你額間的青羽紋在林間發著微光。一頭靈獸從樹後走出來，在你面前低下了頭——牠聞得到你身上的妖血。',ch:[
  {t:'讓牠跟著你',r:()=>{const k=!hasMount('chizong')?'chizong':'xuanhe';return addMount(k,{tamed:1,loy:90})}}]});
/* 取得：遊歷奇遇 */
EVENTS.push({a:'north',w:.9,id:'mxuanhe',c:()=>!hasMount('xuanhe')&&(S.karma||0)>=8,t:'邊城外的荒灘上，一隻墨羽玄鶴被獵網纏住了翅膀。牠沒有掙扎，只是看著你，好像早就知道你會來。',ch:[
  {t:'解開獵網',r:()=>{S.karma=(S.karma||0)+1;return '你解開網子，牠振翅飛起，在你頭頂盤旋了三圈，又落回你身邊，不肯走了。\n'+addMount('xuanhe',{loy:90})}},
  {t:'解開獵網，讓牠回天上去',r:()=>{S.karma=(S.karma||0)+2;S.flags.craneFreed=1;return '牠飛走了。很久以後，你偶爾還會在雲裡看見一個黑點。因果+2、'+XJ(6)}}]});
