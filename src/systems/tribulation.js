/* ---- 天劫 ---- */
const TRIB=[{n:'第一道天雷',d:42},{n:'第二道天雷',d:62},{n:'第三道天雷・紫霄神雷',d:92}];
const TRIB5=[{n:'第一道天雷',d:40},{n:'第二道天雷',d:50},{n:'第三道天雷',d:62},{n:'第四道天雷・紫霄神雷',d:76},{n:'第五道天雷・虛空滅雷',d:92}];
function tribL(){return S&&S.realm>=5?TRIB5:TRIB}
const tribMaxHp=()=>100+(S.sky?.at?S.journey.gear*9:0)+(S.gg-5)*6+(inS('jinwu')?15:0)+(S.realm>=5?80:0);
function startTrib(){TB={n:0,hp:tribMaxHp(),mp:100,log:[rx(S.realm>=5?'虛空裂開一線，雷光自裂縫深處翻湧而出。煉虛天劫，來了。':'烏雲壓頂，雷光在雲層裡翻滾。化神天劫，來了。')]};renderTrib();save()}
