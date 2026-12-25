function sectIntro(){
  if(!S.org)return orgModal();
  if(inAcad()){modal(`<h3>天衍書院・介紹</h3><p class="small">${ACADINFO.intro}</p><ul class="steps"><li>擅長：${ACADINFO.good}</li><li>優勢：${ACADINFO.pros}</li><li>劣勢：${ACADINFO.cons}</li><li>沒有職位，也不用繳費；學制三十年，結業後自由。</li></ul><div class="row"><button data-m="org">返回</button><button class="go" data-m="close">關閉</button></div>`);return}
  const s=SECTS[sid0()];
  const srReq=SECT_ROOTS[sid0()]||'';const srInfo=sectRootInfo();modal(`<h3>${s.n}・介紹</h3><p class="small">${s.intro}</p><ul class="steps"><li>擅長：${s.good}</li><li>靈脈環境：${srReq?`偏重「${srReq}」靈氣（你的${S.root.n}：${srInfo.pct?`${srInfo.tag} +${srInfo.pct}%`:'無額外契合'}）`:(s.evil?'魔道一脈不重五行靈根契合（無靈脈修煉加成）':'散修一脈不重五行靈根契合（無靈脈修煉加成）')}</li><li>優勢：${s.pros}</li><li>劣勢：${s.cons}</li></ul>${S.org.guest?'<p class="small">你是客卿長老：不必繳年貢、不能晉升，洞府修煉 +30%。</p>':'<h4>職位與晉升</h4>'+promoTable()}<div class="row"><button data-m="org">返回</button><button class="go" data-m="close">關閉</button></div>`);
}
function caveModal(){
  const inOrg=!!S.org,stOn=!!S.useStone,sc=stoneCost();
  const plus=[];
  if(inOrg){plus.push(`洞府（${caveName()}）：修煉 +${caveB()}%${caveCalm()<1?'，閉關時心境下降減半':''}`);const sr=sectRootInfo();if(sr.pct>0)plus.push(`宗門靈脈${sr.tag}（${sr.els}屬性・${S.root.n}）：修煉 +${sr.pct}%`);else if(sr.req)plus.push(`宗門靈脈：偏重「${sr.req}」靈氣（與你的${S.root.n}無額外契合）`);else if(inSect())plus.push(`宗門靈脈：${SECTS[sid0()]?.evil?'魔道一脈':'散修一脈'}不重五行靈根契合（無額外加成）`);}
  else plus.push('散修沒有宗門洞府，只能在自己的住處閉關（沒有洞府加成）');
  const jl=zhenB('juling');if(jl>0)plus.push(`自家聚靈陣：修煉 +${Math.round(jl)}%`);
  const stPct=50+Math.round(jl*.5);plus.push(`靈石輔修：<b class="${stOn?'gold':''}">${stOn?'開':'關'}</b>，閉關時每月耗 ${sc} 靈石，修煉 +${stPct}%${jl>0?'（含聚靈陣協同）':''}`);
  const db=typeof dualB==='function'?dualB():0;if(S.dao)plus.push(db>0?`道侶雙修：閉關時修煉 +${db}%，一起閉關算相處`:'道侶雙修：信任不到 40，雙修停了（長期不相處會疏遠）');
  if(hasT('zuowang'))plus.push('天賦「坐忘」：閉關修煉 +10%、頓悟機率提高');
  const pb=practiceBonus();if(pb>=1)plus.push(`修行心得：修煉 +${Math.round(pb)}%`);
  if(S.race==='mo'&&S.realm>=2)plus.push('古魔血脈：修煉 +5%');
  if(S.race==='yao')plus.push(`<span class="warn">妖血與人族功法不合：修煉 −${S.hx==='ren'?5:10}%</span>`);
  if(S.yl&&S.yl.cult)plus.push('<span class="ylnote">✦ 靈泉引靈：下次閉關的第一年修為 +10%（打磨根基、閉關療傷不算）</span>');
  const ranks=inSect()&&!S.org.guest?`<h4>洞府等級</h4><table style="width:100%;font-size:13px;border-collapse:collapse;margin:6px 0"><tr><th align="left">職位</th><th align="left">洞府</th><th>修煉</th></tr>${SRANK.map((n,i)=>`<tr style="${S.org.r===i?'color:var(--gold)':''}"><td>${n}</td><td>${SCAVEN[i]}</td><td align="center">+${SCAVE[i]+(SECTS[sid0()].cave||0)}%</td></tr>`).join('')}</table><p class="small">晉升職位就能搬進更好的洞府；核心弟子以上，閉關時心境下降減半。</p>`:'';
  const q=inSect()?quota():0;
  const bao=inSect()&&(q||S.org.pre)?`<h4>長閉：執事堂・閉關報備</h4><div class="pick"><button data-m="obao" ${S.realm>=2?'':'disabled'}><b>閉關報備</b><small>${S.realm<2?rn(2)+'以上才能報備':S.org.pre?(q?`已預繳 ${S.org.pre} 年年貢，閉關不會被年貢叫醒`:`核心以上免繳；預繳的 ${S.org.pre} 年可取消退回`):'一次預繳多年年貢，年底自動抵扣，閉關不會被年貢叫醒'}</small></button></div>`:'';
  modal(`<h3>洞府閉關</h3><p class="small">每月修為約 <b class="gold">${Math.round(rate(true))}</b>（目前的設定下）。</p>
  <div class="seg"><button data-m="ocave" data-id="1">閉關一月</button><button data-m="ocave" data-id="12">閉關一年</button><button data-m="ocave" data-id="120">閉關十年</button></div>
  ${S.realm>=5&&!capDone()?'<div class="seg"><button data-m="ocave" data-id="600">閉關五十年</button><button data-m="ocave" data-id="1200">閉關百年</button></div>':''}
  <div class="seg"><button data-m="secx">自訂閉關年數</button></div>
  <div class="seg">${(()=>{const bb=inSect()&&!S.org.guest&&(quota()||S.org.pre);const st=bb?' style="flex:1 1 0;min-width:0"':'';return `<button data-m="ostone"${st}>${stOn?'關閉靈石輔修':'打開靈石輔修'}</button>${bb?`<button data-m="obao"${st} ${S.realm>=2?'':'disabled'}>${S.org.pre?`已報備 ${S.org.pre} 年`:'閉關報備'}</button>`:''}`})()}</div>
  <h4>目前的加成</h4><ul class="steps">${plus.map(x=>`<li>${x}</li>`).join('')}</ul>
  <details class="fold" data-fold="cave-help" ${foldO('cave-help',false)}><summary>說明<small>${ranks?'洞府等級、':''}閉關時會發生的事</small></summary>
  ${ranks}
  <h4>閉關時會發生的事</h4><ul class="steps">
  <li>只有選<b>十年以上</b>的閉關（含自訂），每滿一年才有機會<b>頓悟</b>：功法進篇、下次衝關加成、推演出丹方、符譜、陣譜。悟性、心境越高，連續閉關越久，機會越大。</li>
  <li>修為到了瓶頸會提前出關；在瓶頸時閉關，改為<b>打磨根基</b>（最高 10，根基越穩衝關越有把握）。</li>
  <li>閉關一年以上，出關前可能遇到<b>心境試煉</b>（心魔、走火入魔、前世殘夢、情劫等）。</li>
  <li>閉關時心境會慢慢下降，下山遊歷可以回復。</li>
  <li>會把你叫醒的有：<b>年貢不夠繳</b>（同一年最多叫醒一次，報備可免）、<b>九幽魔潮爆發</b>、師尊死劫。</li>
  <li>閉關不能超過剩餘壽元：會在閉關中壽盡時，先跳出壽元提醒。</li>
  <li>出關時會列出這段時間的見聞：錯過的墜星湖秘境、宗門大比，以及故人的近況。</li></ul></details>
  <div class="row">${inOrg?'<button data-m="org">返回</button>':''}<button class="go" data-m="close">關閉</button></div>`);
}
Object.assign(OH,{ointro:()=>sectIntro(),ocavem:()=>caveModal(),ostone:()=>{S.useStone=!S.useStone;save();render();caveModal()},obaob:()=>caveModal()});
