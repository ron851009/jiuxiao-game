function breakThrough(){
  if(!canBreak())return;
  if(S.realm===4&&!S._trib){if(!passMonth())return;startTrib();return}
  if(S.realm===5&&!S._trib){
    if(!lawAny())return;
    if(!passMonth())return;
    const dc=demon5();S.dh=0;const pxd=S.pxd;S.pxd=null;
    if(Math.random()*100>=dc){
      const rf0=S.rf||0,lossR=Math.min(.3,.15+rf0*.05),addInj=12+Math.min(rf0,3)*4,ge=goodEcho(),xjLoss=Math.round((ge?8:20)*xjLossMul());
      S.xw=Math.floor(S.xw*(1-lossR));S.xj=Math.max(0,S.xj-xjLoss);S.fails++;S.rf=rf0+1;S.inj=(S.inj||0)+addInj;S.ins=0;S.qx=0;
      log(`衝擊${rn(6)}時心魔叢生，神魂震盪！修為散失${Math.round(lossR*100)}%，經脈重創（傷勢+${addInj}個月），心境−${xjLoss}。`,'red');
      modal(`<h3>心魔難破</h3><p>虛空之前，你一次次回到那些放不下的人與事。等你醒來，已經過去一個月，修為散失${Math.round(lossR*100)}%，傷勢加重（累積${S.inj}個月），心境−${xjLoss}。</p><p>心境越高、心魔越少，這一關越好過；冰之法則、《太陰玄冰錄》與破虛渡厄丹也能護住道心。</p><p>接下來，你打算——</p>
      <div class="pick"><button data-m="heal"><b>閉關療傷</b><small>專心療傷，傷好得比平常快；自己選閉關多久</small></button>
      <button data-m="wander"><b>失意下山</b><small>半年・或有所悟，或遇凶險</small></button></div>`,'big fail');
      return;
    }
    log(S.demon?`心魔關已過。斬去心魔${S.demon}顆，道心澄明。`:'心魔關已過，道心澄明。','gold');S.demon=0;
    S.tribPx=pxd?.t||0;
    startTrib();return;
  }
  const fromTrib=S._trib;
  if(!fromTrib&&!passMonth())return;
  if(S.realm===3){
    const dc=demonChance();S.dh=0;
    if(Math.random()*100>=dc){
      const rf0=S.rf||0,lossR=Math.min(.3,.15+rf0*.05),addInj=12+Math.min(rf0,3)*4,ge=goodEcho(),xjLoss=ge?8:20;
      S.xw=Math.floor(S.xw*(1-lossR));S.xj=Math.max(0,S.xj-xjLoss);S.fails++;S.rf=rf0+1;S.inj=(S.inj||0)+addInj;S.ins=0;S.zjdN=0;S.qx=0;
      log(`衝擊元嬰時心魔叢生，神魂震盪！修為散失${Math.round(lossR*100)}%，經脈重創（傷勢+${addInj}個月），${ge?'紅塵善念護心，心境僅−8':'心境−20'}。`,'red');
      modal(`<h3>心魔難破</h3><p>幻境中，你一次次回到那些做過的選擇。${ge?'危急之際，昔日人間的善緣化作一縷暖光穩住了你的道心，免去心境崩潰。':''}等你醒來，已經過去一個月，修為散失${Math.round(lossR*100)}%，傷勢加重（累積${S.inj}個月），心境−${xjLoss}。</p><p>行善積德、下山遊歷調養心境，心魔就弱；定魂丹亦能護住神魂，切莫帶傷強衝。</p><p>接下來，你打算——</p>
      <div class="pick"><button data-m="heal"><b>閉關療傷</b><small>專心療傷，傷好得比平常快；自己選閉關多久</small></button>
      <button data-m="wander"><b>失意下山</b><small>半年・或有所悟，或遇凶險</small></button></div>`,'big fail');
      return;
    }
    log((goodEcho()?'紅塵善念映照道心，':'')+(S.demon?`心魔關已過。斬去心魔${S.demon}顆，道心澄明。`:'心魔關已過。'),'gold');S.demon=0;
  }
  const ch=chance(),from=rn(),ok=Math.random()*100<ch;S._trib=0;S.tribPx=0;S.qx0=S.qx;S.qx=0;
  S.ins=0;S.zjdN=0;
  if(ok){
    const q=S.realm===2?danQuality():null;
    S.realm++;S.stage=0;S.xw=0;S.xj=Math.min(100,S.xj+5);S.rf=0;S.base=0;S.jcd=0;S.half=0;
    let extra='';
    if(q!==null){S.dan=q;extra=q===3?'丹成九轉，金光沖霄！':`結成${DAN[q]}金丹。`}
    if(S.realm===4)extra='元嬰初成，從此可元神出竅，肉身被毀也有一線生機。';
    if(S.realm===6)extra='神返虛空，法則加身。';
    log(`衝關成功，由${from}晉入${rn()}${R().st[0]}。${extra}壽元增至${life()}年。`,'gold');
    if(S.race==='mo'&&S.realm>=2)S.mw=Math.max(S.mw||0,Math.min(3,S.realm-1));
    if(S.race==='mo'&&S.realm===2&&!S.blood)awakenBlood('mo','古魔遺族的血脈在築基時甦醒。');else if(!S.blood&&S.realm>=3&&chk(5))awakenBlood(['long','feng','lei','gui'][rnd(0,3)],'衝關時，沉睡的血脈被喚醒了。');
    big('win',`晉入${rn()}`,`${from}之軀已成過往。${extra}壽元增至${life()}年。`);
  }else{
    const rf0=S.rf||0,xwBefore=S.xw;
    S.xw=Math.floor(need()*.7);S.xj=Math.max(0,S.xj-8);S.fails++;S.rf=rf0+1;S.inj=S.realm>=3?(S.inj||0)+12+Math.min(rf0,3)*3:Math.max(S.inj||0,12);
    let halfHit=false;
    if(!S.half&&S.realm>0&&Math.random()<.35){S.half=1;halfHit=true;S.xw=Math.floor(need()*.9);log(`雖未功成，卻已半步踏入${REALMS[S.realm+1].n}。下次衝關+15%。`,'gold')}
    if(S.demon>0){notes=[];const dx=S.qx0?5:10;S.xj=Math.max(0,S.xj-dx);if(S.realm>=3){S.xw=Math.floor(S.xw*.9);notes.push('心魔反噬，修為再損一成。')}if(Math.random()<(S.qx0?.05:.25))backlash();log(`心魔趁衝關時作祟，你在幻境裡看見那些袖手旁觀的時刻。心境再−${dx}。${notes.join('')}`,'red');notes=[]}
    const lostXw=Math.max(0,xwBefore-S.xw);
    const lossTxt=halfHit?(S.demon>0&&S.realm>=3?`雖半步踏入下境，仍遭心魔反噬，修為折損 ${lostXw}`:`因半步踏入下境，修為僅損一成（−${lostXw}）`):`修為折損 ${lostXw}`;
    log(`衝關失敗，經脈受創。${lossTxt}，心境受損。`,'red');
    modal(`<h3>衝關失敗</h3><p>靈氣逆衝，經脈受創，${lossTxt}。屢敗之中亦有所悟，下次衝關把握更大。</p>${S.demon?'<p class="warn">衝關時心魔作祟，心境再受重創。行善積德，或可化解心魔。</p>':''}<p>接下來，你打算——</p>
    <div class="pick"><button data-m="heal"><b>閉關療傷</b><small>專心療傷，傷好得比平常快；自己選閉關多久</small></button>
    <button data-m="wander"><b>失意下山</b><small>半年・或有所悟，或遇凶險</small></button></div>`,'big fail');
  }
}
