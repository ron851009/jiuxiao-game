const give=(id,n=1)=>{id=earthKey(id);if(localCraft.includes(pqBase(id)))S.localCraft=1;S.bag[id]=(S.bag[id]||0)+n};
/* V1.0.33：丹藥品級。中品沿用原本的物品代號（聚氣丹 = qi），下品 qi~1、上品 qi~3、極品 qi~4。
   一般需要「某種丹藥」的地方（任務、事件、贈禮條件）四種品級都算；扣的時候先扣中品，再由低到高。 */
const PQB=new Set(['qi','calm','heal','pei','zjd','jcd','nyd','dhd','yyd','huo','dun','shx','qx','lei','hus','pj','tl','fy','dhf']);
const pqKeys=id=>[id,id+'~1',id+'~3',id+'~4'];
const pqBase=k=>{const i=String(k).indexOf('~');return i<0?k:k.slice(0,i)};
const pqCount=id=>PQB.has(id)?pqKeys(id).reduce((a,k)=>a+(S.bag[k]||0),0):(S.bag[id]||0);
const take=(id,n=1)=>{if(!PQB.has(id)){S.bag[id]=(S.bag[id]||0)-n;if(S.bag[id]<=0)delete S.bag[id];return}
  for(const k of pqKeys(id)){while(n>0&&(S.bag[k]||0)>0){S.bag[k]--;n--;if(S.bag[k]<=0)delete S.bag[k]}}
  if(n>0){S.bag[id]=(S.bag[id]||0)-n;if(S.bag[id]<=0)delete S.bag[id]}};
const has=(id,n=1)=>pqCount(id)>=n;
