// 第一次可選分支，第二次只沿用已選的形態。介面與扣料使用同一份清單。
function petEvolutionOptions(p){
  const recipes=PETS[p.sp].ev[p.st];
  if(!recipes)return [];
  return p.st===0?recipes:[recipes[p.fm]||recipes[0]];
}
function evolve2(u,fi){const p=S.pets?.find(x=>x.u===u);if(!p||p.st>=2)return;const options=petEvolutionOptions(p),need=options[fi]||options[0];if(p.lv<10*(p.st+1)||S.realm<PREALM[p.st+1]||!Object.entries(need).every(([k,n])=>has(k,n)))return;for(const [k,n] of Object.entries(need))take(k,n);if(p.st===0)p.fm=fi;p.st++;p.loy=Math.min(100,p.loy+10);dfMsg=`光芒散去，牠化為了${petN(p)}！壽元大增。`;log(`靈寵進化為${petN(p)}。`,'gold');dfMsg+=awaken('yuling',.3,true)}
function petTick(){for(const p of S.pets||[]){p.age++;if(careOn(p))p.fed=S.m;if(S.m-p.fed>12&&!inS('yushou'))p.loy=Math.max(0,p.loy-petLoyD());if(p.age>=PLIFE[p.st]*12){petRemember(p.sp);S.pets=S.pets.filter(x=>x!==p);S.xj=Math.max(0,S.xj-8);log(`${petN(p)}壽元已盡，在你懷裡睡去了。心境−8。`,'red')}else if(p.loy<=5){petRemember(p.sp);S.pets=S.pets.filter(x=>x!==p);log(`${petN(p)}被你冷落太久，離開了洞府。`,'red')}}}
