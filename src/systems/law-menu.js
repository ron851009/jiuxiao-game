function lawSectionHtml(){
  if(!S)return '';const st=S.lawStudy,ok5=S.realm>=5;
  const rows=LAWK.map(k=>{const lv=lawLv(k),held=lawHeld(k),cur=st&&st.k===k,busy=st&&st.k!==k,mx=lv>=3,cost=LAWCOST[lv];
    const why=!ok5?`需${rn(5)}期`:mx?'已圓滿':busy?`正在${lawStudyName(st.k)}`:lawCapped(k)&&!cur?`已有兩道法則修到大成以上（${lawHi().join('、')}），其他法則只能停在小成`:!held&&!cur?`需持有一縷${LWC[k][0]}`:!cur&&(S.stones||0)<cost?`需靈石 ${cost}`:'';
    return `<li><div><b>${LAWN[k]}</b><span class="sub">${LAWLV[lv]}</span><small>${lv?`現在：${LAWD[k](lv)}<br>`:''}${mx?'':`${lv?'下一層':'小成'}：${LAWD[k](lv+1)}<br>`}${cur?`參悟中：${Math.floor((st.p||0)/12)} 年 ${(st.p||0)%12} 個月／十年（已繳靈石）`:mx?'':`需持有${LWC[k][0]}・閉關十年・靈石 ${cost}`}${why&&!cur?`<br><span class="warn">${why}</span>`:''}</small></div>${mx?'':`<button data-m="lawgo" data-id="${k}" ${!why||cur?'':'disabled'}>${cur?'繼續參悟':'閉關參悟'}</button>`}</li>`}).join('');
  return `<h4>參悟法則</h4><p class="small">${rn(5)}之後，可藉身上的天地靈物參悟法則：每層閉關十年（可分次，時間會累積），開始時一次繳清靈石。同一時間只能參悟一種。衝擊${rn(6)}前，至少要有一道法則「小成」。<br><b>大成以上每一世最多兩道</b>${lawHi().length?`（目前：${lawHi().join('、')}）`:''}。小成五道都能學。</p><ul class="items">${rows}</ul>${fuseSectionHtml()}`;
}
{const d0=dfModal;dfModal=function(){d0();if(dfTab!=='lw')return;const hh=[...$('card').querySelectorAll('h4')].find(x=>x.textContent==='九霄靈物榜');if(hh)hh.insertAdjacentHTML('beforebegin',(()=>{const h=lawSectionHtml(),m=h.match(/^<h4>(.*?)<\/h4>/);return m?`<details class="fold" data-fold="law" ${foldO('law',S.realm>=5)}><summary>${m[1]}${S.realm<5?`<small>${rn(5)}以後才能參悟・點開看五道法則</small>`:''}</summary>${h.slice(m[0].length)}</details>`:h})())}}
Object.assign(OH,{lawgo:k=>{
  if(!S||S.dead||S.realm<5||!LAWK.includes(k)||lawLv(k)>=3)return;
  const st=S.lawStudy;if(st&&st.k!==k)return;
  if(!st&&lawCapped(k))return;
  if(!st){if(!lawHeld(k))return;const c=LAWCOST[lawLv(k)];if((S.stones||0)<c)return;S.stones-=c;S.lawStudy={k,p:lawBankTake(k)};log(`開始參悟${LAWN[k]}（${LAWLV[lawLv(k)+1]}），繳靈石 ${c}。`,'dim')}
  S._lawk=1;closeModal();if(secludeWithDuesCheck(Math.max(1,120-(S.lawStudy?.p||0)),false))return;S._lawk=0;if(!S.dead){save();render()}
}});
