Object.assign(NPC,{
  ying:{n:'應無塵',met:()=>!!S.flags.ying,romance:()=>true,role:()=>'天劍門劍修',dead:()=>false,where:'黑霧山脈、古修遺跡',base:()=>0,log:()=>[S.flags.ying>=1&&'在黑霧中替你斬下妖狼',S.flags.ying>=2&&'在劍塚前說起師父',S.flags.ying>=3&&'你救了重傷的他'].filter(Boolean),tip:'寡言冷淡的劍修，嘴上趕人，心裡記恩。陪他、救他最能打動他。喜歡寒鐵、回春丹，最愛星隕鐵。'},
  huamian:{n:'花眠',met:()=>!!S.flags.huamian,romance:()=>true,role:()=>'百花谷丹修',dead:()=>false,where:'百草谷',base:()=>0,log:()=>[S.flags.huamian>=1&&'在花海裡替你看傷',S.flags.huamian>=2&&'月圓夜一起等靈草開花',S.flags.huamian>=3&&'她炸了替你煉的丹爐'].filter(Boolean),tip:'溫柔又有點迷糊的丹修，喜歡陪伴勝過禮物。陪她採藥、煉丹最能拉近距離。喜歡凝露草、靈蜂蜜，最愛千年雪蓮。'},
  mowen:{n:'莫問',met:()=>!!S.flags.mowen,romance:()=>true,role:()=>'雲遊浪子',dead:()=>false,where:'下山遊歷（任何方向）',base:()=>0,log:()=>[S.flags.mowen>=1&&'在路邊酒攤一起喝酒',S.flags.mowen>=2&&'他被人追著跑，撞進你懷裡',S.flags.mowen>=3&&'他帶你去看自己的墳'].filter(Boolean),tip:'玩世不恭的浪子，藏著很重的過去。講義氣、懂分寸的人才能走近他。喜歡靈蜂蜜、清心丹，最愛延壽果。'}
});
Object.assign(GIFT,{ying:{like:['iron','heal'],love:['meteor']},huamian:{like:['herb','honey'],love:['lotus']},mowen:{like:['honey','calm'],love:['fruit']}});
