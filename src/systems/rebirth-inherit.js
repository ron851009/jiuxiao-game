function applyMark(c){
  if(!inherit)return c;
  if(MARKS.some(([k])=>k===inherit.k))c[inherit.k]=inherit.k==='root'?{...inherit.val}:inherit.val;
  if(inherit.extra&&MARKS.some(([k])=>k===inherit.extra.k))c[inherit.extra.k]=inherit.extra.k==='root'?{...inherit.extra.val}:inherit.extra.val;
  if(inherit.extra2&&MARKS.some(([k])=>k===inherit.extra2.k))c[inherit.extra2.k]=inherit.extra2.k==='root'?{...inherit.extra2.val}:inherit.extra2.val;
  c.gen=inherit.gen+1;
  return c;
}
