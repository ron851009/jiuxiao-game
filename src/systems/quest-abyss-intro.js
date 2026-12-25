{const qm=questModal;questModal=function(tab){qm(tab);if(tab!=='jiuyou'||!S||S.realm<5)return;
  const row=$('card').querySelector('.row');if(!row)return;
  const st=id=>S.tn?.[id]?.x?'已了':S.tn?.[id]?.s>0?`第 ${S.tn[id].s} 段`:'未遇';
  const open=jyOpen();
  row.insertAdjacentHTML('beforebegin',`<h4>第五幕【九幽界域】</h4><p class="small">${S.realm<6?rn(6)+'期以後，才能穿過界域進入九幽。':open?`已找到進入九幽的路（${jyOpenWhy()}）。九幽之門：${jyGateOk()?'知道怎麼開':'還不知道怎麼開'}。<br>已開放：外圍${jyL2()?'、中層':''}。<br>外圍主線：回不去的村子 ${st('jy_cunzi')}・殘碑的另一半 ${st('jy_canbei')}<br>中層主線：陰兵歸營 ${st('jy_yinbing')}・魔將的家 ${st('jy_mojiang')}・上古守門人 ${st('jy_shoumen')}`:'還不知道怎麼進入九幽。界心鑰、補過封印的殘碑、陰兵的終點、在魔潮中斬殺魔將，都可能是線索；古修遺跡裡，也許還留著前人的地圖。'}</p>`)}}
