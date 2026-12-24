const bv=()=>{const r=Math.random();return r<.12?0:r<.24?1.8:.5+Math.random()},bpr=()=>{const p=Math.min(.97,Math.max(.03,BT.p));return p/(1-p)};
const pdmg=()=>17*Math.pow(bpr(),.2)*bv();
const edmg=()=>40*Math.pow(bpr(),-.2)*bv()*(1-armorRed()/200)*(BT.atk||1);
function bar(v,c){return `<div class="tr bt"><i style="width:${Math.max(0,Math.min(100,v))}%" class="${c}"></i></div>`}
