/* ===== V1.0.2：靈寵放生 ===== */
let pFreeAsk=null;
function petFree(u){
  const p=(S.pets||[]).find(x=>x.u===u);if(!p)return;
  const n=petN(p),loss=p.loy>=80?8:p.loy>=50?4:1,yrs=Math.floor(p.age/12);
  petRemember(p.sp);S.pets=S.pets.filter(x=>x!==p);S.xj=Math.max(0,S.xj-loss);S.karma=(S.karma||0)+1;
  (S.freed??=[]).push({sp:p.sp,st:p.st,fm:p.fm||0,n,m:S.m,loy:p.loy});
  const t=p.loy>=80?`你帶${n}走到後山最深處，解開了契約。牠不肯走，一直蹭你的手。你轉過身，等了很久，再回頭時，牠已經不見了。`:p.loy>=50?`你帶${n}到山林邊，解開了契約。牠回頭看了你幾眼，才慢慢走進林子裡。`:`你解開了契約。${n}嗅了嗅風，頭也不回地鑽進了山林。`;
  log(`放生了${n}（相伴${yrs}年）。`,'dim');
  dfMsg=`${t}\n（心境−${loss}、因果+1。洞府空出了一個位置。）`;
}
