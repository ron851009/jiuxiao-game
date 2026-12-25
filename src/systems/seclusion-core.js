function secludeCore(n){
  if(atNeck()){
    if((S.base||0)>=10){
      log(atRealmCap()?'已達目前版本的境界上限，根基也已滿。這次閉關不會推進時間。':(S.realm===5&&typeof lawAny==='function'&&!lawAny())?'根基已穩固至極，再閉關也無益。'+rn()+'突破需先參悟一道法則（小成）：先到各地收服天地靈物，再回洞府參悟。這次閉關不會推進時間。':'根基已穩固至極，再閉關也無益。當設法突破。','dim');
      return;
    }
    const sp=hasT('dao')?2:1,m=Math.min(n,Math.ceil((10-(S.base||0))*12/sp));
    let actual=0;
    for(let i=0;i<m;i++){if(S.xj>20)S.xj=Math.max(20,S.xj-(hasT('calm')?1/48:1/24)*caveCalm());if(!passMonth())return;actual++;secPrac();if(i%12===11)dunwu();if(S.wake)break}
    S.base=Math.min(10,(S.base||0)+actual*sp/12);
    const hint=atRealmCap()?'已達目前版本的境界上限。':`根基越穩，衝關越有把握${S.realm===2?rx('，金丹品質也越好'):''}。`;
    log(`閉關打磨根基${actual>=12?Math.floor(actual/12)+'年':''}${actual%12?(actual%12)+'個月':''}，根基${S.base.toFixed(1)}/10。${hint}`);
    return;
  }
  let done=0,got=0,neck=false;
  for(let i=0;i<n;i++){
    const g=rate(),st0=S.stage,xw0=S.xw;
    neck=addXw(g);done++;const gain=S.stage===st0?S.xw-xw0:R().need.slice(st0,S.stage).reduce((a,b)=>a+b,0)-xw0+S.xw;got+=Math.max(0,gain);
    if(S.useStone&&gain>0){if(S.stones>=stoneCost()){S.stones-=stoneCost();S.flags.usedStone=1}else{S.useStone=false;log('靈石耗盡，停止輔修。','dim')}}
    if(S.xj>20)S.xj=Math.max(20,S.xj-(hasT('calm')?1/48:1/24)*caveCalm());
    if(!passMonth())return;
    secPrac();
    if(done%12===0)dunwu();
    if(S.wake)break;
    if(done%12===0&&Math.random()<.22)log(SEASON[rnd(0,SEASON.length-1)],'dim');
    if(neck)break;
  }
  const dur=done>=12?`${Math.floor(done/12)}年${done%12?(done%12)+'個月':''}`:`${done}個月`;
  log(`閉關${dur}，修為增長${Math.round(got)}。${typeof fateBlocked==='function'&&fateBlocked()&&S.xw>=Math.floor(need()*.9)?'心結未解，修為停在九成；停滯的月份沒有扣輔修靈石。':''}`);
  if(neck)log(`修為已至${rn()}${R().st[S.stage]}瓶頸，提前出關。`,'gold');
}
