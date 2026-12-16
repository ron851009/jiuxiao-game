function wound(n){
  if(quickF&&n>1){n=Math.ceil(n/2);notes.push('你見勢不對，及早抽身，傷得不算重。')}
  if(n>=12&&has('hus')){const g=fuUse('hus');if(g===1&&Math.random()<.3)notes.push('下品護身符剛亮起就碎了，沒擋住。');else{notes.push('護身符碎裂，替你擋下了大半傷勢。'+(g===3?'心境+5。':''));n=Math.round(n/4);if(g===3)S.xj=clamp(S.xj+5,0,100)}}
  {const red=armorRed();if(red>0&&n>0){n=Math.max(1,Math.round(n*(1-red/100)));wear('arm',rnd(2,5))}}
  const was=hurt();S.inj=(S.inj||0)+n;if(n>=12)awaken('iron',.05);
  if((n>=12||S.inj>24)&&Math.random()<(was?.45:.3)){const l=Math.floor(S.xw*.2);S.xw-=l;if(l>0)notes.push(`重傷之下，修為散失${l}。`)}
}
