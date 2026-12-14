const SEEDS={sd_herb:{m:3,o:'herb',n:4},sd_gin:{m:12,o:'ginseng',n:2},sd_lz:{m:24,o:'lingzhi',n:2},sd_lotus:{m:36,o:'lotus',n:2}};
const MUT={herb:'ginseng',ginseng:'lingzhi',lingzhi:'lotus',lotus:'star'};
MSHOP.push({id:'sd_herb',p:15},{id:'sd_gin',p:90},{id:'sd_lz',p:180,lim:3},{id:'sd_lotus',p:480,lim:2},{id:'petegg',p:3000,lim:1});
const PLOTC=[0,0,500,1500,4000,10000];
const growMul=()=>1+(hasT('chunfeng')?.3:0)+(inS('baihua')?.3:0)+zhenB('yangling')/100;
const plotLeft=pl=>Math.max(0,Math.ceil(SEEDS[pl.s].m/growMul()-(S.m-pl.t)));
function plant(i,s){S.field??={n:2,p:[]};if(i>=S.field.n||S.field.p[i]||!has(s))return;take(s);S.field.p[i]={s,t:S.m};dfMsg=`種下了${ITEMS[s].n}。`}
function harvest(i){const pl=S.field?.p[i];if(!pl||plotLeft(pl)>0)return;const o=SEEDS[pl.s];let id=o.o,n=o.n,x='';if(chk(10+(hasT('chunfeng')?10:0)+(inS('baihua')?5:0))){if(chk(50)){n*=2;x='變異了！收成翻倍。'}else{id=MUT[id];n=1;x=`變異了！長成了${ITEMS[id].n}。`}}give(id,n);if(chk(40))give(pl.s);S.field.p[i]=null;dfMsg=`收成：${ITEMS[id].n}×${n}。${x}`;awaken('chunfeng',.04,true)}
