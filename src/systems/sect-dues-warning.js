function secludeWithDuesCheck(n,fromCave,opt){
  if(lifeGate('sec',n,fromCave))return true;
  if(n>=12&&!opt?.noDues&&typeof inSect==='function'&&inSect()&&!S.org.guest){
    // 實際會閉多久：參悟照滿，一般閉關到瓶頸或根基圓滿就出關
    const law=S._lawk&&S.lawStudy,E=law?{mo:n}:secxEst(n),mo=E.mo||0;
    const F=mo>0?duesForecast(mo,S.useStone&&!law&&!E.base&&!E.stall):null;
    if(F&&F.short.length){
      const q=F.q,uncovered=F.rows.filter(r=>!r.covered).length;
      const canPreY=Math.min(uncovered,Math.floor((S.org.c||0)/q));
      const canStY=Math.min(uncovered,Math.floor(((S.org.c||0)+Math.floor((S.stones||0)/DUES_ST))/q));
      const stSp=canStY>canPreY?baoSplit(canStY):null;
      modal(`<h3>年貢提醒</h3>
        <p>你即將閉關<b>${secDurTxt(n)}</b>${!law&&(E.neck||E.base)&&mo<n?`（照目前速度約 ${secMoFmt(mo)}後出關）`:''}。</p>
        ${duesFcHtml(F,!E.neck&&!E.base)}
        <p class="small">連續兩年不足會被降級，外門弟子連續三年不足會被逐出宗門。</p>
        <div class="pick">
          ${canPreY>0?`<button class="go" data-m="ocavepay" data-id="${n}:${fromCave?1:0}:${canPreY}"><b>先以現有貢獻預繳 ${canPreY} 年並閉關</b><small>花費 ${canPreY*q} 貢獻${canPreY<uncovered?`；還有 ${uncovered-canPreY} 年沒預繳，年底照順序自動扣`:''}</small></button>`:''}
          ${stSp?`<button class="${canPreY>0?'':'go'}" data-m="ocavepst" data-id="${n}:${fromCave?1:0}:${canStY}"><b>以貢獻＋靈石預繳 ${canStY} 年並閉關</b><small>花費${stSp.uc?` ${stSp.uc} 貢獻＋`:' '}${stSp.us} 靈石（每點貢獻 ${DUES_ST} 靈石）${canStY<uncovered?`；還有 ${uncovered-canStY} 年繳不起，那一年年底前會叫醒你一次`:''}</small></button>`:''}
          <button data-m="ocavego" data-id="${n}:${fromCave?1:0}"><b>直接閉關</b><small>年底照預繳、貢獻、靈石的順序自動扣；繳不齊的那一年，年底前叫醒你一次</small></button>
        </div>
        <div class="row"><button data-m="close">取消，先去處理年貢</button></div>`);
      return true;
    }
  }
  return careGate(n,fromCave);
}
