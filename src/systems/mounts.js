const mInit=()=>{S.mounts??=[];if(S.ride&&!S.mounts.length){const r=S.ride;S.ride=0;addMount('horse',{},1);if(r===2){addMount('boat',{},1);S.mount=S.mounts[1].u}}return S.mounts};
function addMount(k,o={},quiet){S.mounts??=[];const m={u:'m'+Date.now().toString(36)+rnd(0,999),k,loy:70,fed:S.m,dur:100,...o};S.mounts.push(m);if(!S.mount)S.mount=m.u;if(!quiet)log(`得到坐騎：${MOUNT[k].n}。`,'gold');return `你得到了坐騎「${MOUNT[k].n}」（${MOUNT[k].fx}）。到洞府經營的「坐騎」頁可以切換、餵養${MOUNT[k].live?'':'與維修'}。`}
const hasMount=k=>(S.mounts||[]).some(m=>m.k===k);
function curMount(){mInit();if(String(S.mount||'').startsWith('pet:')){const p=(S.pets||[]).find(x=>x.u===S.mount.slice(4));if(p&&p.st>=2&&PRIDE[p.sp]&&p.loy>=70)return {pet:p,k:'pet',live:1,red:PRIDE[p.sp],n:petN(p)};S.mount=null;return null}
  const m=S.mounts.find(x=>x.u===S.mount);if(!m)return null;const d=MOUNT[m.k];return {...d,m,k:m.k}}
const mBroken=c=>c&&!c.live&&c.m.dur<50;
const mWeak=c=>c&&c.live&&!c.pet&&c.m.loy<40;
function mRed(){const c=curMount();if(!c||mBroken(c)||(c.k==='boat'&&S.realm<2))return 0;let r=c.red*(mWeak(c)?.5:1);if(hasT('zongheng'))r+=.1;return Math.min(.8,r)}
function mFight(){const c=curMount();if(!c||c.pet||!c.fight)return 0;return Math.round(c.fight*(mWeak(c)?.5:1)*(S.race==='mo'&&c.m.tamed?2:1))}
const mFlee=()=>{const c=curMount();return c&&!mBroken(c)&&c.flee?c.flee:0};
const mBuy=()=>{const c=curMount();return (c&&c.buy&&!mWeak(c)?c.buy:1)*(S.flags.northSafe>S.m?.95:1)};
function mWear(b){const c=curMount();if(!c||c.live||mBroken(c))return;const w=Math.max(1,Math.round(b/5*(S.race==='ren'||!S.race?.5:1)));c.m.dur=Math.max(0,c.m.dur-w);if(c.m.dur<50)log(`${c.n}耐久剩 ${c.m.dur}%，低於五成，必須維修才能再用。`,'red')}
function mountTick(){for(const m of (S.mounts||[])){const d=MOUNT[m.k];if(!d.live)continue;if(careOn(m))m.fed=S.m;if(S.m-m.fed>6){m.loy=Math.max(0,m.loy-(S.race==='yao'||hasT('tongling')?1:2))}}
  const gone=(S.mounts||[]).filter(m=>MOUNT[m.k].live&&m.loy<=0);for(const m of gone){log(`${MOUNT[m.k].n}太久沒人照顧，掙脫韁繩跑了。`,'red');if(S.mount===m.u)S.mount=null}S.mounts=(S.mounts||[]).filter(m=>!gone.includes(m))}
const tameP=()=>clamp(25+S.gg*3+S.realm*6+(hasT('zongheng')?15:0)+(hasT('yuling')?10:0)+(hasT('tongling')?10:0)+(S.race==='yao'?20:S.race==='mo'?-15:0),5,90);
