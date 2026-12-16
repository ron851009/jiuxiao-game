const ZLV=[0,5,15,35,70],ZT=['陣道學徒','一品陣師','二品陣師','三品陣師','四品陣師'];
const zhenLv=()=>{const x=S.zhen?.xp||0;let l=0;ZLV.forEach((v,i)=>{if(x>=v)l=i});return l};
const ZF={
  juling:{n:'聚靈陣',r:['聚'],max:3,need:0,d:l=>`閉關修煉+${Math.round(12*l*zm())}%（靈石輔修亦受半數加成）`,cost:[{iron:3},{copper:2},{meteor:2}],st:[300,1500,6000]},
  yangling:{n:'養靈陣',r:['聚','土'],max:3,need:1,d:l=>`靈田生長+${Math.round(30*l*zm())}%`,cost:[{herb:5},{ginseng:2},{lotus:1}],st:[200,1000,4000]},
  hushan:{n:'護山陣',r:['守','土'],max:3,need:1,d:l=>`追兵、尋仇者找上門時，有 ${Math.round(25*l*zm())}% 機會被大陣擋在洞府外`,cost:[{iron:4},{copper:3},{meteor:3}],st:[400,2000,8000]},
  mizong:{n:'迷蹤陣',r:['遁','風'],max:3,need:2,d:l=>`逃亡時追兵緊迫度每程−${Math.round(8*l*zm())}，遁術把握+${Math.round(10*l*zm())}%`,cost:[{fz2:2},{fz2:3,copper:1},{fz3:2}],st:[600,2500,9000]},
  chuansong:{n:'傳送陣',r:['風','遁','聚'],max:1,need:3,d:()=>'出行一律走自家傳送陣：一日來回、免費',cost:[{meteor:3,star:1}],st:[15000]}
};
const zm=()=>hasT('zhenxin')?1.25:1;
const zhenB=k=>{const l=S.zhen?.arr?.[k]||0;return (k==='juling'?12*l*zm():k==='yangling'?30*l*zm():k==='hushan'?25*l*zm():k==='mizong'?10*l*zm():l)+szB(k)};
const zRate=l=>Math.round(clamp(60+(zhenLv()-l)*12+(S.wx-5)*2+(hasT('zhenxin')?15:0)+(inS('xuanfu')?8:0)+gfStat('cap')+lwB('craft')+starZB()+fuseB('zhen'),10,95));
function buildZ(k){S.zhen??={xp:0,arr:{}};const z=ZF[k],l=(S.zhen.arr[k]||0);if(l>=z.max||zhenLv()<z.need+l||!z.r.every(r=>S.tal.runes.includes(r)))return;const c=z.cost[l],s=z.st[l];if(S.stones<s||!Object.entries(c).every(([a,n])=>has(a,n)))return;S.stones-=s;for(const [a,n] of Object.entries(c))take(a,n);if(!passMonth())return;S.zhen.xp+=2;if(chk(zRate(l))){S.zhen.arr[k]=l+1;S.zhen.xp+=1;dfMsg=`${z.n}${l?'升到第'+(l+1)+'層':'佈成'}！${z.d(l+1)}。`;dfMsg+=awaken('zhenxin',.05,true)}else dfMsg='陣紋在最後一刻崩散了，材料盡毀。陣道經驗+2。'}
function craftZp(){if(!S.tal.runes.includes('封')||!S.tal.runes.includes('守')||!has('fz2')||!has('ink',2))return;take('fz2');take('ink',2);S.zhen??={xp:0,arr:{}};if(chk(zRate(0))){give('zp1');S.zhen.xp+=1;dfMsg='困敵陣盤煉成了。'}else dfMsg='陣盤裂了。'}
