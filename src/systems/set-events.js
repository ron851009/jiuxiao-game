/* 萬妖嶺三段故事的謝禮，化神以上改給四階妖丹；老妖皇託付龍珠、主戰那條線另附龍鱗碎片 */
function fxLift(fx){
  if(S.realm>=5&&curEv?.sv32&&curArea?.id==='beast')fx=fx.replace(/(^|\s)i:core3(?=\s|$)/,'$1i:core4');
  if(/dragon:zhu/.test(fx)&&/i:core3\*5/.test(fx))fx+=' i:dscale*2';
  return fx}
{const f0=tvFx;tvFx=function(fx){if(!fx)return '';fx=fxLift(fx);let o='';const rest=[];
  for(const t of fx.trim().split(/\s+/)){let m;
    if((m=t.match(/^xs:(\w+)$/)))o+=xsGive(m[1]);
    else if((m=t.match(/^xsgive:(\w+)$/))){const k=m[1],a=(S.arts||[]).find(x=>x.xs===k);if(a){for(const s of ['wpn','arm','acc'])if(S.eq?.[s]===a.u)S.eq[s]=null;S.arts=S.arts.filter(x=>x!==a);(S.flags??={})['xsgone_'+k]=1;o+=`${a.n}交了出去。`}}
    else if((m=t.match(/^xsret:(\w+)$/))){const k=m[1];if(S.flags?.['xsgone_'+k]){delete S.flags['xsgone_'+k];o+=xsGive(k)}}
    else if(t==='xhjia'){(S.flags??={}).xhJiaAt=S.m+36}
    else rest.push(t)}
  return f0(rest.join(' '))+o}}
