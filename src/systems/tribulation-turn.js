function tribAct(a){
  const t=TB;if(!t)return;const s=tribL()[t.n];let d=(1-(S.tribPx||0)/100)*s.d*(hasT('lei')?.7:1)*Math.max(.3,1-(lwB('trib')+bloodB('trib'))/100)*(inS('zhengyi')?.85:1)*(S.race==='mo'?1.1:1)*(.9+Math.random()*.2),x='';
  if(a==='sky'&&S.sky?.at&&skyTake(3)){d*=.3;x='符光擋下七成雷火。'}
  else if(a==='guard'){if(t.mp<40)return;t.mp-=40;d*=.55;x='你運轉功法，靈光護住全身。'}
  else if(a==='art'){const w=['wpn','arm'].map(eqA).find(q=>q&&q.dur>0&&!(q.natal&&t.natalUsed));if(!w)return;d*=.4;if(w.natal)t.natalUsed=1;else w.dur=Math.max(0,w.dur-(inS('qianji')?20:40));x=`${w.n}迎上雷光，嗡嗡作響。`+(w.natal?'（本命法寶本場已抵擋一次）':'')}
  else if(a==='hus'){const g=fuUse('hus');if(g===1&&Math.random()<.3){x='下品護身符剛亮起就碎了，雷光照樣劈了下來。'}else{const mul=g===3?.1:g===2?.3:.5;d*=mul;x=`護身符化作金光，替你卸去了${g===3?'九成':g===2?'七成':'五成'}雷力。`+(g===3?'心境+5。':'');if(g===3)S.xj=clamp(S.xj+5,0,100)}}
  else if(a.startsWith('t:')){take(a.slice(2));d*=.6;x=`你祭出${ITEMS[a.slice(2)].n}，與雷光撞在一起。`}
  else if(a==='pill'){if(!has('heal'))return;const qk=pqBestKey('heal'),hv=Math.round(35*PQM[pqGrade(qk)]);S.bag[qk]--;if(S.bag[qk]<=0)delete S.bag[qk];t.hp=Math.min(tribMaxHp(),t.hp+hv);x=`你服下${ITEMS[qk].n}（回復${hv}），咬牙迎雷。`}
  else x='你挺直腰桿，以肉身硬接天雷。';
  t.hp-=d;t.mp=Math.min(100,t.mp+10);
  t.log.push(`${s.n}落下。${x}受到${Math.round(d)}點雷傷。`);
  if(t.hp<=0){TB=null;notes=[];
    const ys0=S.ysUsed,fg0=S.fengUsed,xwB=S.xw;
    if(mortal(.2,'天劫之下')){return}
    const savedByLife=(S.ysUsed&&!ys0)||(S.fengUsed&&!fg0);
    if(!savedByLife){S.xw=Math.floor(S.xw*.5);S.inj=(S.inj||0)+36;}
    S.xj=Math.max(0,S.xj-15);S.fails++;S.rf=(S.rf||0)+1;
    const gh=gdHalve(xwB),extra=notes.join('')+(gh?gh.slice(1)+'。':'');notes=[];
    const msg=savedByLife?`渡劫失敗，天雷劈碎護體靈光！${extra}`:`渡劫失敗，被天雷劈得肉身殘破。修為散去一半，重傷三年。${extra}`;
    log(msg,'red');
    big('fail','渡劫失敗',savedByLife?`天雷劈碎了你的護體靈光，生死一線間保住了性命，但心境大損。${extra}`:`天雷劈碎了你的護體靈光。你撿回一條命，但修為散去一半，重傷三年，心境大損。${extra}`);save();render();return;
  }
  t.n++;
  if(t.n>=tribL().length){TB=null;S._trib=1;const aw=awaken('lei',.5,true);log(`${tribL().length===5?'五':'三'}道天雷盡數扛下，雷光洗過的經脈晶瑩剔透（渡劫加成+10%）。`,'gold');if(aw&&!S.dead)log(aw,'gold');breakThrough();save();render();return}
  renderTrib();save();
}
