const GEN=[];
const gE=(a,t,ch,o={})=>GEN.push({a,w:.3,gen:1,t,ch,...o});
const fC=(k,wt,wg,lt='你負傷而回。',lw=4)=>({t:()=>win(lvl()+k),r:()=>{if(fight(lvl()+k))return wt+gain(wg);wound(lw);return lt+gain(Math.round(wg/4))}});
const sC=(stat,b,ok,okG,fail='你沒能處理妥當，最後只能草草收場。',extra)=>({t:()=>`親自處理（把握${Math.round(clamp(b+S[stat]*5,5,95))}%）`,r:()=>{if(chk(b+S[stat]*5)){if(extra)extra();return ok+gain(okG)}return fail+gain(Math.round(okG/3))}});
