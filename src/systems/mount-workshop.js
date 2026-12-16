const MCRAFT={boat:{n:'流雲梭',gr:3,need:2,mat:{meteor:2,leimu:2,copper:3}},muyuan:{n:'機關木鳶',gr:2,need:1,mat:{iron:4,copper:2,leimu:1}}};
let mMsg='';
function mCraft(k){const r=MCRAFT[k];if(!r||S.realm<r.need||!Object.entries(r.mat).every(([a,n])=>has(a,n)))return;for(const [a,n] of Object.entries(r.mat))take(a,n);if(!passMonth())return;S.qi.xp=(S.qi.xp||0)+2;if(chk(qiRate(r.gr))){mMsg=`${r.n}煉成了。`+addMount(k);}else mMsg=`爐火一亂，${r.n}的骨架裂了，材料全廢。器道經驗+2。`}
function mRepair(u){const m=(S.mounts||[]).find(x=>x.u===u);if(!m||MOUNT[m.k].live||m.dur>=100)return;const c=mRepCost(m);if(S.stones<c.st||!has('iron',c.iron))return;S.stones-=c.st;take('iron',c.iron);if(!passDays(5))return;m.dur=100;mMsg=`${MOUNT[m.k].n}修好了，耐久回到 100%。`}
const mRepCost=m=>{const k=(100-m.dur);return {st:Math.round(k*8*(S.race==='ren'||!S.race?.7:1)),iron:Math.max(1,Math.ceil(k/25))}};
function mFeed(u,it){const m=(S.mounts||[]).find(x=>x.u===u);if(!m||!MOUNT[m.k].live||!has(it))return;take(it);m.loy=Math.min(100,m.loy+({core1:20,core2:30,honey:10,herb:8}[it]||5));m.fed=S.m;mMsg=`${MOUNT[m.k].n}吃得很開心。忠誠 ${m.loy}。`}
