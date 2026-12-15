const practiceClock=()=>S.m*30+(S.day||0);
const secPrac=()=>{const p=S.practice??={};p.sec=Math.min(360,(p.sec||0)+1)};
function practiceGain(kind,start,factor){const days=Math.max(0,practiceClock()-start);if(S.dead||!days)return;const p=S.practice??={};p[kind]=Math.min({field:240,task:180,craft:180}[kind]||0,(p[kind]||0)+days/30);const n=Math.round(rate()*days/30*factor);if(n>0&&!atNeck()){addXw(n);log(`${{field:'行走悟道',task:'任務磨礪',craft:'百藝養道'}[kind]}，修為+${n}。`,'dim')}}
const gfTierMod=()=>{if(S.realm<2)return 1;const gap=(S.realm-1)-(GF[S.gf||'tuna']?.gr||0);return gap<=0?1:gap===1?.8:.65};
