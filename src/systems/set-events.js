{const f0=tvFx;tvFx=function(fx){if(!fx)return '';let o='';const rest=[];
  for(const t of fx.trim().split(/\s+/)){let m;
    if((m=t.match(/^xs:(\w+)$/)))o+=xsGive(m[1]);
    else if((m=t.match(/^xsgive:(\w+)$/))){const k=m[1],a=(S.arts||[]).find(x=>x.xs===k);if(a){for(const s of ['wpn','arm','acc'])if(S.eq?.[s]===a.u)S.eq[s]=null;S.arts=S.arts.filter(x=>x!==a);(S.flags??={})['xsgone_'+k]=1;o+=`${a.n}交了出去。`}}
    else if((m=t.match(/^xsret:(\w+)$/))){const k=m[1];if(S.flags?.['xsgone_'+k]){delete S.flags['xsgone_'+k];o+=xsGive(k)}}
    else if(t==='xhjia'){(S.flags??={}).xhJiaAt=S.m+36}
    else rest.push(t)}
  return f0(rest.join(' '))+o}}
