function roster(){
  const R=[];
  if(inQy()){if(S.flags.qin)R.push(['qin','秦霜']);if(S.flags.han)R.push(['han','韓烈']);if(S.flags.lu)R.push(['lu','陸行舟'])}
  if(inAcad()&&S.flags.xu)R.push(['xu','許知意']);
  const G=inAcad()?['同窗沈硯','同窗白芷','同窗陶然']:isEvil()?['血衣使者','黑袍護法','鬼面執事']:['師兄趙衡','師姐溫素','師弟方明'];
  G.forEach((n,i)=>R.push(['g'+i,n]));
  return R.filter(([id])=>!NPC[id]?.dead());
}
const mateB=id=>NPC[id]?10+Math.round(Math.max(0,favGet(id))/10):8;
function taskDetail(i){
  const t=board()[i];if(!t||t.st)return boardModal();
  const event=EVENTS.find(e=>e.id===t.e);if(event?.sk)t.d=event.d||1;
  const ev=EVENTS.find(e=>e.id===t.e),L=lvl()+DLV[t.d]+(ev.d?0:0);
  teamSel=teamSel.filter(id=>roster().some(([available])=>available===id));
  const tb=teamSel.reduce((s,id)=>s+mateB(id),0),n=teamSel.length,sh=t.team?(1+.5*n)/(n+1):1;
  const pv=tkPreview(t,1);
  // 第一行是短標題時改當詳情標題，標題列不再只剩「易任務／中任務」
  const tx=gx(ev.t).split('\n'),tShort=tx.length>1&&tx[0].length<=30;
  modal(`<h3>${tShort?esc(tx[0].replace(/。$/,'')):`${DIFF[t.d]}${t.team?'・組隊':''}任務`}</h3>${tShort?`<p class="small">${DIFF[t.d]}${t.team?'・組隊':''}任務</p>`:''}<p>${esc((tShort?tx.slice(1):tx).join('\n')).replace(/\n/g,'<br>')}</p>
  <h4>任務資訊</h4><ul class="steps">
    <li>發布：${inAcad()?'天衍書院講師':isEvil()?`${sectN()}刑堂`:`${sectN()}任務堂執事`}</li>
    <li>耗時：一個月</li>
    <li>建議：${REALMS[Math.min(5,Math.max(0,S.realm+Math.floor(DLV[t.d]/2)))].n}期以上${t.d>=3?'・冒險辦成才有完成獎勵，穩妥的選項只給貢獻與津貼':''}</li>
    <li>${orgCur()}：${pv.c}${t.team?`（你分到的 ${Math.round(sh*100)}%）`:''}</li>
    <li>津貼：靈石 ${pv.s}</li>
    <li>把握：最高 ${pv.best}%（這個難度一般 ${TKLO[t.d]}～${TKC[t.d]+5}%，練得好最高 ${TKCAP[t.d]}%）</li>
    <li>完成獎勵：${t.rew.map(rewLb).join('、')}</li>
    <li>途中可能：額外的丹藥、功法、丹方、符譜、紋譜、器訣、陣譜、殘缺的陣盤、典籍或修為</li>
    <li>失敗：拿不到完成獎勵，動手輸了還會負傷；中級以上仍可得少量貢獻、靈石與歷練修為補償</li>
  </ul>
  ${t.team?`<h4>組隊（最多三人）</h4><p class="small">隊友會讓勝算提高；${orgCur()}依人數分成，但組隊任務的總獎勵比單人多。也可以不組隊，獨吞全部，但要自己扛。</p><div class="seg team-seg">${roster().map(([id,nm])=>`<button data-m="otm" data-id="${id}" class="${teamSel.includes(id)?'on':''}">${nm}</button>`).join('')}</div><p class="small">目前隊友 ${n} 人・勝算+${tkTeam(tb)}%・你分得 ${Math.round(sh*100)}%</p>`:''}
  <div class="row"><button data-m="otask">返回清單</button><button class="go" data-m="ogo" data-i="${i}">接下任務</button></div>`);
  S._ti=i;
}
