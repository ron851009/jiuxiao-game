function useItem(id){
  const it=ITEMS[id];if(!(S.bag[id]>0)||canUse(id))return;
  S.bag[id]--;if(S.bag[id]<=0)delete S.bag[id];
  let r;
  if(it.xw){const v=Math.round(it.xw*pillRoot());addXw(v);r=`修為+${v}${v>it.xw?'（雜靈根藥性相容）':''}`}else r=it.use();
  const verb=(/^《/.test(it.n)||id==='fbook'||/^gf/.test(id))?'研讀':(['horse','boat','m_zhuifeng','m_muyuan','m_tuo'].includes(id))?'啟用':(/符$/.test(it.n)||['qx','dhf'].includes(id.split('~')[0]))?'使用':'服用';
  log(cleanPunct(`${verb}${it.n}，${r}。`));
}
