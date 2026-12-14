const TEV2=[
  {a:'east',w:2,c:()=>!S.flags.mo,t:'渡口邊，一個邋遢老頭蹲在地上畫符，畫一張撕一張，嘴裡念念有詞。',ch:[
    {t:'蹲下來看',r:()=>{S.flags.mo={s:1,m:S.m};['火','土','風','守','攻','遁','心','聚'].forEach(learnRune);learnTal('huo');learnTal('dun');return '老頭斜眼看你：「看得懂？」他隨手教了你八道靈紋，又把火球符、遁地符的畫法寫給你。「老夫姓墨。符這東西，三分靠學，七分靠悟。」'}},
    {t:'走開',r:()=>{S.flags.mo={s:-1};return '老頭頭也不抬。'}}]},
  {a:'east',w:0,pri:1,c:()=>S.flags.mo?.s===1&&S.m-S.flags.mo.m>=24,t:'墨老又蹲在渡口：「想學真東西？去北邊古戰場，給老夫帶一截雷擊木回來。」',ch:[
    {t:'答應',r:()=>{S.flags.mo.s=2;return '「快去快回，老夫等得，雷意可等不得。」'}}]},
  {a:'north',w:0,pri:1,c:()=>S.flags.mo?.s===2&&!has('leimu'),t:'古戰場邊，一棵被天雷劈焦的老槐，焦痕間還有電光跳動。',ch:[
    {t:'截下一段雷擊木',r:()=>{give('leimu');if(Math.random()<.4){wound(3);return '殘雷竄上手臂，你咬牙截下了一段雷擊木。'}return '你截下了一段雷擊木，雷意在掌心微微發麻。'}}]},
  {a:'east',w:0,pri:1,c:()=>S.flags.mo?.s===2&&has('leimu'),t:'墨老接過雷擊木，眯著眼端詳了半天。',ch:[
    {t:'請墨老指點',r:()=>{take('leimu');S.flags.mo={s:3,m:S.m};learnRune('雷');learnRune('破');learnTal('lei');learnTal('hus');S.tal.xp+=5;return '墨老用雷擊木磨了一池墨，教你雷、破兩道靈紋，又傳了掌心雷符與護身符的符方。「剩下的，自己悟。」'}}]},
  {a:'*',w:0,pri:1,c:()=>S.flags.mo?.s===3&&S.realm>=3&&S.m-S.flags.mo.m>=120,t:'一隻紙鶴落在你掌心，是墨老的傳訊符：「老夫要走了。來渡口一趟。」',ch:[
    {t:'趕往渡口',r:()=>{S.flags.mo.s=4;learnRune('封');learnTal('tl');learnTal('fy');learnTal('dhf');give('fz3',2);S.xj=clamp(S.xj-5,0,100);return '墨老把一本翻爛的手札塞給你，裡面是他畢生的符方：天雷符、封妖符、定魂符。「畫了一輩子符，最後一張，畫給自己。」他笑著燒掉了一張符，再也沒有醒來。心境−5。'}}]},
  {a:'ruin',w:2,t:'石壁上嵌著幾張殘符，符紋還沒完全散去。',ch:[
    {t:'臨摹符紋',r:()=>{const left=['破','封','聚','雷'].filter(r=>!S.tal.runes.includes(r));if(left.length&&Math.random()<.35+S.wx*.05){const r=left[rnd(0,left.length-1)];learnRune(r);return `你對著殘符臨摹了三天，學會了「${r}」字靈紋。`}return '符紋太殘缺，你看不出門道。'}},
    {t:'小心揭下殘符',r:()=>{const pool=['huo','huo','dun','lei','hus','pj','tl'];const id=pool[rnd(0,pool.length-1)];give(id);return `大多數殘符一碰就碎，只有一張完好：${ITEMS[id].n}。`}}]}
];
