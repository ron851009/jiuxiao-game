{const d0=dragonB;dragonB=function(k){let v=d0(k);if(!S||!S.eq)return v;
  if(k==='fight'&&xsN('qm')>=2)v+=5;
  if(k==='trib'&&xsN('qm')>=3)v+=10;
  if(k==='rate'&&xsN('xh')>=2)v+=5;
  if(k==='craft'&&xsN('xh')>=3)v+=8;
  return v}}
{const e0=effText;effText=function(a){let t=e0(a);if(a&&a.xs){t=t.replace(/・耐久\d+\/100/,'');t+='・不會損壞'}return t}}
{const w0=wear;wear=function(slot,amt){const a=eqA(slot);if(a&&a.xs)return;return w0(slot,amt)}}
{const s0=sellArt;sellArt=function(u){const a=(S.arts||[]).find(x=>x.u===u);if(a&&a.xs)return;return s0(u)}}
{const am=artModal;artModal=function(){am();if(!S)return;
  let html='';
  for(const set of ['qm','xh']){
    const own=(S.arts||[]).filter(a=>a.xs&&XS[a.xs]?.set===set);if(!own.length)continue;
    const n=xsN(set),on=x=>x?'class="gold"':'style="opacity:.5"';
    const miss=Object.keys(XS).filter(k=>XS[k].set===set&&!xsHas(k)).map(k=>XS[k].n);
    html+=`<h4>${XSN[set]}套裝 ${n}/3</h4><p class="small"><span ${on(n>=2)}>${XSFX[set][0]}</span><br><span ${on(n>=3)}>${XSFX[set][1]}</span><br>戒指與${set==='qm'?'丹爐':'丹鼎'}共用飾品格，擇一即可。${miss.length?`<br><span style="opacity:.5">尚未取得：${miss.join('、')}</span>`:''}<br>仙寶不會損壞、不能賣；可以祭煉為本命法寶。</p>`;
  }
  if(!html)return;
  const h4=[...$('card').querySelectorAll('h4')].find(x=>/^龍族秘寶|本命法寶|儲物/.test(x.textContent));if(h4)h4.insertAdjacentHTML('beforebegin',html)}}
