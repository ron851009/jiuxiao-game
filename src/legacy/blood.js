EVENTS.push(
  {a:'lake',w:.5,c:()=>!S.blood,t:'湖底沉著一具巨大的龍骨，骨縫裡還滲著一絲金色的血。',ch:[{t:'以指尖沾血，引入經脈',r:()=>{if(chk(35+S.gg*3))return awakenBlood('long');wound(8);return '龍血太烈，在你經脈裡燒了三天三夜，最後散了。'}},{t:'不碰',r:()=>'你朝龍骨行了一禮。'}]},
  {a:'beast',w:.5,c:()=>!S.blood,t:'火山口飛出一根燃燒的羽毛，落在你掌心，燙得刺骨，卻不燒傷你。',ch:[{t:'握緊它',r:()=>{if(chk(35+S.wx*3))return awakenBlood('feng');wound(6);return '羽毛化成灰，從你指縫裡流走了。'}}]},
  {a:'north',w:.5,c:()=>!S.blood,t:'古戰場上空雷雲翻滾，一道雷直直劈向你。',ch:[{t:'不躲',r:()=>{if(chk(30+S.gg*4))return awakenBlood('lei');wound(10);return '你被劈得昏死過去。醒來時，渾身焦黑。'}},{t:'躲開',r:()=>'雷落在你身後三步。'}]},
  {a:'ruin',w:.5,c:()=>!S.blood,t:'遺跡深處一隻千年玄龜的殼裡，還存著一汪碧綠的血。',ch:[{t:'飲下',r:()=>{if(chk(40+S.gg*3))return awakenBlood('gui');wound(5);return '血太重，你吐了一地。'}}]}
);
