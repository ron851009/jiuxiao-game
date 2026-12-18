EVENTS.push(
  {a:'mist',w:0,pri:1,c:()=>S.realm>=1&&!S.flags.ying,foe:'應無塵',t:'霧中一道劍光掠過，斬下了撲向你的妖狼。白衣劍修收劍入鞘，頭也不回：「天劍門應無塵。這裡不是你該來的地方。」',ch:[
    {t:'謝過他，再問他的名字怎麼寫',r:()=>{S.flags.ying=1;favAdd('ying',10);return '他停了一下，在地上寫了三個字，就走了。字寫得很好看。'}},
    {t:'不服氣，跟他過兩招',r:()=>{S.flags.ying=1;if(fight(lvl()+1)){favAdd('ying',15);return '他接了你十招，第一次正眼看你：「不錯。」'}favAdd('ying',5);wound(3);return '你三招就敗了。他伸手拉你起來：「劍太急。」'}}]},
  {a:'ruin',w:2,c:()=>S.flags.ying===1&&favGet('ying')>=10&&aliveNpc('ying'),t:'遺跡的劍塚前，應無塵一個人坐著，劍橫在膝上。他說，他的師父就埋在這裡。',ch:[
    {t:'陪他坐到天黑',r:()=>{S.flags.ying=2;favAdd('ying',15);return '他說了很多師父的事，話比你認識他以來加起來還多。'+XJ(3)}},
    {t:'不打擾他',r:()=>{favAdd('ying',2);return '你遠遠行了一禮。'}}]},
  {a:'mist',w:2,c:()=>S.flags.ying===2&&favGet('ying')>=35&&aliveNpc('ying'),t:'應無塵受了重傷倒在霧中。他說他去追殺一個屠村的妖王，沒想到中了埋伏。',ch:[
    {t:'背他出去，守著他療傷（多留一個月）',r:()=>{if(!passMonth())return '';S.flags.ying=3;favAdd('ying',20);return '他醒來時，第一句話是：「你不該來的。」第二句是：「……謝謝。」'}},
    {t:'把回春丹給他',c:()=>has('heal'),r:()=>{take('heal');S.flags.ying=3;favAdd('ying',12);return '他吞下丹藥，靠著樹看了你很久。'}}]},
  {a:'valley',w:0,pri:1,c:()=>!S.flags.huamian,t:'花海裡有個姑娘蹲著採藥，裙角沾滿了泥。她抬頭看見你，笑了：「你身上有傷的味道。我是百花谷的花眠，要不要替你看看？」',ch:[
    {t:'讓她看看',r:()=>{S.flags.huamian=1;favAdd('huamian',10);S.inj=Math.max(0,(S.inj||0)-3);return '她的手很輕，藥很苦。她說：「苦的才有用。」'}},
    {t:'不用了，謝謝',r:()=>{S.flags.huamian=1;return '她也不勉強，低頭繼續採藥，哼著一首你沒聽過的歌。'}}]},
  {a:'valley',w:2,c:()=>S.flags.huamian===1&&favGet('huamian')>=10&&aliveNpc('huamian'),t:'花眠又在花海裡。她說要找一株只在月圓夜開的靈草，問你能不能陪她等。',ch:[
    {t:'陪她等到月圓',r:()=>{S.flags.huamian=2;favAdd('huamian',15);return `月亮升起來的時候，那株草真的開了。她把一半分給你：${gv('ginseng',1)}。`}},
    {t:'沒空',r:()=>{favAdd('huamian',-2);return '她「喔」了一聲。'}}]},
  {a:'valley',w:2,c:()=>S.flags.huamian===2&&favGet('huamian')>=35&&aliveNpc('huamian'),t:'花眠煉丹時爐子炸了，臉上手上都是灰。她說這一爐是想替你煉的。',ch:[
    {t:'陪她重煉一爐',r:()=>{S.flags.huamian=3;favAdd('huamian',20);S.alch.xp+=3;give('pei');return '第二爐成了。她把丹遞給你，自己先笑出了聲。丹道經驗+3，得培元丹。'}},
    {t:'幫她擦臉',r:()=>{S.flags.huamian=3;favAdd('huamian',15);return '她愣住了，然後低下頭，耳朵紅了。'}}]},
  {a:'tour',w:0,pri:1,c:()=>!S.flags.mowen&&S.m>36,t:'路邊酒攤，一個邋遢的浪子拎著酒壺坐到你對面：「一個人喝多無趣。我叫莫問——別問我從哪來，也別問我去哪。」',ch:[
    {t:'跟他喝一壺',r:()=>{S.flags.mowen=1;favAdd('mowen',10);return '他講了一晚上天南地北的事，沒有一句是真的，又好像每一句都是真的。'}},
    {t:'起身離開',r:()=>{S.flags.mowen=1;return '他舉杯朝你的背影晃了晃。'}}]},
  {a:'tour',w:2,c:()=>S.flags.mowen===1&&favGet('mowen')>=10&&aliveNpc('mowen'),foe:'追兵',t:'莫問被一群人追著跑，一頭撞進你懷裡：「救命！我只是偷了他們一壺酒！」',ch:[
    {t:()=>`替他擋下（勝算${odds(lvl())}%）`,ally:{n:'莫問',v:'甩出一把飛刀，打向'},r:()=>{S.flags.mowen=2;if(fight(lvl())){favAdd('mowen',15);return '追兵退了。莫問拍拍你的肩：「夠義氣。」後來你才知道，他偷的是一份救人的解藥。'}favAdd('mowen',8);wound(4);return '你們一起挨了頓揍，躲在橋下笑了半天。'}},
    {t:'把他交出去',r:()=>{S.flags.mowen=2;favAdd('mowen',-15);return '莫問看了你一眼，沒說話。'}}]},
  {a:'tour',w:2,c:()=>S.flags.mowen===2&&favGet('mowen')>=35&&aliveNpc('mowen'),t:'莫問難得清醒，帶你上了一座沒有名字的山。山頂有一座孤墳，他說那是他的過去。',ch:[
    {t:'問他墳裡是誰',r:()=>{S.flags.mowen=3;favAdd('mowen',15);return '他沉默了很久：「是我自己。從前的那個我。」他把酒倒在墳前，第一次沒有喝。'}},
    {t:'什麼也不問，陪他站著',r:()=>{S.flags.mowen=3;favAdd('mowen',20);return '風很大。他忽然說：「謝謝你沒問。」'}}]}
);
