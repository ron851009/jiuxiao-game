{const qm=questModal;questModal=function(tab){jyEndAdd();qm(tab);if(tab!=='jiuyou'||!S||S.realm<6)return;
  const hs=[...$('card').querySelectorAll('h4')].find(x=>x.textContent.includes('第五幕'));if(!hs)return;const p=hs.nextElementSibling;if(!p)return;
  const st=id=>S.tn?.[id]?.x?'已了':S.tn?.[id]?.s>0?`第 ${S.tn[id].s} 段`:'未遇';
  const L=['外圍'];if(jyL2())L.push('中層');if(jyL3())L.push('深處');if(jyL4())L.push('九幽魔殿');
  const e=jyEnd();
  if(e)p.innerHTML=`九幽之主已經被你斬殺。你選擇了「${JYZ[e]?.[0]||''}」。${e==='break'?'九幽之門已毀，再也進不去了。':e==='seal'?'九幽之門已封，只剩裂口能走。':'你是新的九幽之主。'}${S.flags?.jyLord?`<br>成為九幽之主：${st('jy_lord')}`:''}`;
  else if(jyOpen())p.innerHTML=`已找到進入九幽的路（${jyOpenWhy()}）。九幽之門：${jyGateOk()?'知道怎麼開':'還不知道怎麼開'}。<br>已開放：${L.join('、')}${!jyL3()&&jyL2()?'（深處：要摸過骨海盡頭的石門，並走完一條中層主線）':''}${jyL3()&&!jyL4()?'（九幽魔殿：走完「幽冥城」）':''}<br>外圍主線：回不去的村子 ${st('jy_cunzi')}・殘碑的另一半 ${st('jy_canbei')}<br>中層主線：陰兵歸營 ${st('jy_yinbing')}・魔將的家 ${st('jy_mojiang')}・上古守門人 ${st('jy_shoumen')}<br>深處主線：幽冥城 ${st('jy_youming')}・界心 ${st('jy_jiexin')}${S.flags?.jyHeart2?`（${S.flags.jyHeart2==='d'?'已毀':S.flags.jyHeart2==='t'?'在你手上':'沒有碰'}）`:''}<br>九幽之主：${st('jy_boss')}${S.flags?.jyRepel?'（打退過一次，界心還在就殺不死牠）':''}`}}
