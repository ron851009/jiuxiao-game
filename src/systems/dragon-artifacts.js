const DRG={jian:{b:'jian',n:'龍角戰戟',fx:'對妖獸勝算+5%'},jia:{b:'jia',n:'龍鱗寶甲',fx:'天劫雷傷−10%'},zhu:{b:'jie',n:'龍珠',fx:'戰鬥靈力上限+30、靈寵忠誠不降'}};
function giveDragon(k){const d=DRG[k];if(!d)return '';const a=mkArt(d.b,S.realm<=3?3:6,0,'',[],{n:d.n,dragon:k}),m=meltArt(a);if(m)return `得到龍族秘寶「${d.n}」。${m.t}`;S.arts.push(a);log(`得到龍族秘寶「${d.n}」。`,'gold');return `得到龍族秘寶「${d.n}」（${d.fx}）。到「法寶」頁可以裝備，也可以祭煉為本命法寶。`}
function dragonEq(k){return !!S?.eq&&['wpn','arm','acc'].some(s=>{const a=eqA(s);return a&&a.dragon===k})}
function dragonN(){return S?.eq?['wpn','arm','acc'].filter(s=>eqA(s)?.dragon).length:0}
function dragonMul(){return bk()==='long'?1.5:1}
function dragonB(k){if(!S||!S.eq)return 0;let v=0;const n=dragonN(),m=dragonMul();
  if(k==='fight'){if(n>=2)v+=5*m;if(dragonEq('jian')&&curEv&&(curEv.beast||/妖|獸|蛟|狼|熊|蟒|猿|鷹|雕|蛇|狐|豹|龜|鰻|蟹/.test((curEv.foe||'')+(lastFoeK==='b'?'獸':''))))v+=5}
  if(k==='trib'&&dragonEq('jia'))v+=10;return Math.round(v)}
{const e0=effText;effText=function(a){let t=e0(a);if(a&&a.dragon){t=t.replace(/・耐久\d+\/100/,'');t+=`・${DRG[a.dragon].fx}・不會損壞`}return t}}
{const w0=wear;wear=function(slot,amt){const a=eqA(slot);if(a&&a.dragon)return;return w0(slot,amt)}}
{const s0=sellArt;sellArt=function(u){const a=(S.arts||[]).find(x=>x.u===u);if(a&&a.dragon)return;return s0(u)}}
{const am=artModal;artModal=function(){am();const have=(S.arts||[]).filter(a=>a.dragon);if(!have.length)return;const n=dragonN(),m=dragonMul();
  const miss=Object.keys(DRG).filter(k=>!dragonEq(k)).map(k=>DRG[k].n),on=x=>x?'class="gold"':'style="opacity:.5"';
  const html=`<h4>龍族秘寶・套裝 ${n}/3</h4><p class="small"><span ${on(n>=2)}>兩件：戰鬥勝算 +${Math.round(5*m)}%</span><br><span ${on(n>=3)}>三件「龍威」：妖獸更常放你一馬（+${Math.round(15*m)}%）、心魔關 +${Math.round(5*m)}%</span>${n<3?`<br><span style="opacity:.5">尚缺：${miss.join('、')}</span>`:''}<br>覺醒龍血者套裝效果 ×1.5（目前${bk()==='long'?'已覺醒':'未覺醒'}）<br>龍族秘寶（六階下品）從奇遇取得，偶爾也會出現在黑市或拍賣；不會損壞、不能賣；可以祭煉為本命法寶。</p>`;
  const h4=[...$('card').querySelectorAll('h4')].find(x=>/本命法寶|儲物/.test(x.textContent));if(h4)h4.insertAdjacentHTML('beforebegin',html)}}
