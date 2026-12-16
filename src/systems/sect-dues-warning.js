function secludeWithDuesCheck(n,fromCave){
  if(n>=12&&typeof inSect==='function'&&inSect()&&!S.org.guest){
    const q=quota(),decCount=Math.floor(((S.m%12)+n)/12),pre=S.org.pre||0;
    const paidCur=duesLeft()===0?1:0;
    const uncovered=Math.max(0,decCount-pre-paidCur);
    const needContrib=uncovered*q;
    if(uncovered>0&&(S.org.c||0)<needContrib){
      const canPreY=Math.min(uncovered,Math.floor((S.org.c||0)/q));
      const canStY=Math.min(uncovered,Math.floor(((S.org.c||0)+Math.floor((S.stones||0)/DUES_ST))/q));
      const stSp=canStY>canPreY?baoSplit(canStY):null;
      const autoOk=((S.org.c||0)+Math.floor((S.stones||0)/DUES_ST))>=needContrib;
      const stBurn=S.useStone?n*stoneCost():0;
      const autoSafe=autoOk&&((S.org.c||0)+Math.floor(Math.max(0,(S.stones||0)-stBurn)/DUES_ST))>=needContrib;
      const goTxt=autoSafe?'年底會自動用貢獻、靈石補繳':autoOk?`靈石輔修開著，閉關期間會耗掉約 ${stBurn} 靈石，年底可能不夠補繳而被驚醒或記過`:'年貢不足時將被驚醒或記過';
      const durTxt=n===12?'一年':n===120?'十年':n===600?'五十年':n===1200?'百年':(Math.round(n/12)+'年');
      modal(`<h3>年貢提醒</h3>
        <p>你即將閉關<b>${durTxt}</b>，期間將歷經 <b>${decCount}</b> 次宗門年底結算，尚有 <b class="warn">${uncovered} 年</b>未預繳（每年年貢 ${q}，帳上貢獻僅 ${S.org.c||0}）。</p>
        <p class="small">若未繳足年貢，執事堂會先從貢獻帳上代扣、不夠再以靈石補繳（每點貢獻 3 靈石），都不夠才會傳訊驚醒你；連續兩年不足會被降級，外門弟子連續三年不足就會被逐出宗門。</p>
        <div class="pick">
          ${canPreY>0?`<button class="go" data-m="ocavepay" data-id="${n}:${fromCave?1:0}:${canPreY}"><b>先以現有貢獻預繳 ${canPreY} 年並閉關</b><small>花費 ${canPreY*q} 貢獻，降低違約風險</small></button>`:''}
          ${stSp?`<button class="${canPreY>0?'':'go'}" data-m="ocavepst" data-id="${n}:${fromCave?1:0}:${canStY}"><b>以貢獻＋靈石預繳 ${canStY} 年並閉關</b><small>花費${stSp.uc?` ${stSp.uc} 貢獻＋`:' '}${stSp.us} 靈石（每點貢獻 ${DUES_ST} 靈石）${canStY<uncovered?`；還有 ${uncovered-canStY} 年繳不起，到時仍可能被驚醒`:'，這次閉關不會因年貢被驚醒'}</small></button>`:''}
          <button data-m="ocavego" data-id="${n}:${fromCave?1:0}"><b>直接閉關</b><small>${goTxt}</small></button>
        </div>
        <div class="row"><button data-m="close">取消，先去處理年貢</button></div>`);
      return true;
    }
  }
  return careGate(n,fromCave);
}
