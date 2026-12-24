const JYANC=[{b:'jia',gr:5,sub:1,el:'寒',mods:['守','土'],n:'幽冥骨甲'},{b:'jie',gr:5,sub:1,el:'',mods:['聚','心'],n:'黑月古戒'},{b:'ding',gr:5,sub:1,el:'火',mods:['聚','土'],n:'魔火丹鼎'}];
function giveJyAnc(){const L=JYANC.filter(t=>!(S.arts||[]).some(a=>a.jyA===t.n));if(!L.length){give('mojing',10);return '你又找到一件九幽古寶的殘骸，只剩下碎片可用：得到魔晶×10。'}const t=L[rnd(0,L.length-1)];const a=mkArt(t.b,t.gr,t.sub,t.el,t.mods,{n:t.n,anc:1,jyA:t.n});S.arts.push(a);log(`得到九幽古寶「${t.n}」。`,'gold');return `得到九幽古寶「${t.n}」（${artTag(a)}・${effText(a)}）。`}
function giveZhenyou(){const a=mkArt('jian',5,0,'雷',['攻','遁','土'],{n:'鎮幽古劍',anc:1,zy:1}),m=meltArt(a);if(m)return `得到「鎮幽古劍」。${m.t}`;S.arts.push(a);log('得到鎮幽古劍。','gold');return '得到「鎮幽古劍」（仙階下品・雷・攻遁土三紋・不會損壞，可祭煉為本命法寶）。'}
{const e0=effText;effText=function(a){let t=e0(a);if(a&&a.zy){t=t.replace(/・耐久\d+\/100/,'');t+='・封過九幽之門的劍・不會損壞'}return t}}
{const w0=wear;wear=function(slot,amt){const a=eqA(slot);if(a&&a.zy)return;return w0(slot,amt)}}
{const s0=sellArt;sellArt=function(u){const a=(S.arts||[]).find(x=>x.u===u);if(a&&a.zy)return;return s0(u)}}
