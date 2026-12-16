const MARKS=[['root','靈根'],['gg','根骨'],['wx','悟性']];
function markText(k){return k==='root'?`${S.root.n}（${S.root.els}）`:String(S[k])}
function makeMark(){
  const meta={name:S.name,gen:S.gen||1};
  if(S.realm<3)return meta;
  const [k,n]=MARKS[rnd(0,2)];const m={...meta,k,n,val:k==='root'?{...S.root}:S[k]};const xn=(hasT('xinhuo')?1:0)+(S.yuanman?1:0);if(xn){const L=MARKS.filter(x=>x[0]!==k);for(let i=L.length-1;i>0;i--){const j=rnd(0,i);[L[i],L[j]]=[L[j],L[i]]}const mk=([k2,n2])=>({k:k2,n:n2,val:k2==='root'?{...S.root}:S[k2]});m.extra=mk(L[0]);if(xn>=2)m.extra2=mk(L[1])}return m;
}
function normalizeMark(){
  if(S.realm<3){S.mark={name:S.name,gen:S.gen||1};return}
  if(!MARKS.some(([k])=>k===S.mark?.k)||S.mark.val==null)S.mark=makeMark();
  else{const {k,n,val,extra,extra2}=S.mark;S.mark={k,n,val,name:S.name,gen:S.gen||1};if(extra&&MARKS.some(([x])=>x===extra.k)&&extra.val!=null)S.mark.extra=extra;if(extra2&&MARKS.some(([x])=>x===extra2.k)&&extra2.val!=null)S.mark.extra2=extra2}
}
