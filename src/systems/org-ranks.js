const SRANK=['外門弟子','內門弟子','核心弟子','真傳弟子','長老'],SPRE=[1,2,3,3,4],SCOST=[0,200,800,2000,5000],SQUOTA=[15,35,90,150,200];
const rankOk=r=>r===3?(S.realm>3||(S.realm===3&&S.stage>=2)):S.realm>=SPRE[r],rankReq=r=>r===3?'金丹後期':`${REALMS[SPRE[r]].n}期`;
const SCAVE=[10,20,30,40,45],SCAVEN=['外門石室','內門洞府','核心洞府','真傳靈脈洞府','長老峰'];
const ACAD_YEARS=30,ACAD_FEE=[0,200,800,3000,10000,30000,60000];
Object.assign(TALENTS,{
  zun:{n:'尊師',d:'師父指點的效果提高：衝關把握與參悟加成都更多。'},
  lead:{n:'領袖',d:'宗門晉升所需貢獻減少兩成，宗門任務獎勵提高兩成。'},
  bo:{n:'博學',d:'書院講堂與院試的收穫加倍。'}
});
GF.qingyun={n:'青雲劍典',gr:2,abs:20,qual:12,run:3,cap:0,req:1};
GF.tianyan={n:'天衍經',gr:2,abs:20,qual:3,run:6,cap:10,req:1};
SKILL.qingyun=['青雲劍河',2.0,''];SKILL.tianyan=['天衍算勢',1.8,''];
SKD.qingyun='青雲宗鎮派劍訣，攻勢綿長';SKD.tianyan='推演對手破綻，偏重百藝';
const inSect=()=>S.org?.t==='sect',inAcad=()=>S.org?.t==='acad';
const orgCur=()=>inAcad()?'院值':'貢獻';
const tier=()=>[1,1,2,4,8,16,32][S.realm]||1;
const rankName=()=>!S.org?'散修':inAcad()?'天衍書院學子':S.org.guest?'客卿長老':SRANK[S.org.r];
const caveB=()=>!S.org?0:inAcad()?10:S.org.guest?30:SCAVE[S.org.r]+(SECTS[sid0()].cave||0);
const caveName=()=>inAcad()?'書院學舍':S.org.guest?'客卿洞府':SCAVEN[S.org.r];
const caveCalm=()=>(inSect()&&(S.org.guest||S.org.r>=2)?.5:1)*(inS('hanyue')?.5:1)*xjLossMul()*(fuseB('cave0')?0:1);
/* V17.6.22 新版年貢（2026-12-18 Ronald 定稿）：
   1. 新弟子前三個「原本會結算」的年底半價（半點向上取整），從本世第一次入宗算起，一生一次；離宗、換宗不重開。
   2. 核心弟子以上免繳年貢（不扣、不叫醒、不記過；已預繳的年份不會被用掉）。
   3. 預繳逐年記金額；內門當年已繳、年底前升核心，已繳的不退。 */
const quotaBase=r=>Math.round(SQUOTA[r]*(SECTS[sid0()].q||1)*(S.race==='mo'&&SECTS[sid0()].evil?.8:1));
/* 本世第一次入宗的時間；舊存檔若看得出是第一個宗門（沒有離宗紀錄）就用現在的入宗時間，否則不給半價 */
function duesFirst(){const f=S.flags??={};if(f.dues1!==undefined)return f.dues1;
  if(!inSect()||S.org.guest)return null;
  f.dues1=Object.keys(f.ban||{}).length||f.traitor||S.org.m0==null?null:S.org.m0;return f.dues1}
/* 第一個原本會結算的年底（入宗滿 12 個月後的第一個年底） */
const duesE1=()=>{const f=duesFirst();return f==null?null:Math.ceil((f+12)/12)*12};
const duesHalf=e=>{const e1=duesE1();return e1!=null&&e>=e1&&e<e1+36};
let duesE=null;
const duesNextE=()=>S.m-S.m%12+12;
function quotaAt(e,r=S.org.r){if(!inSect()||S.org.guest||r>=2)return 0;const b=quotaBase(r);return duesHalf(e)?Math.ceil(b/2):b}
const quota=()=>inSect()&&!S.org.guest?quotaAt(duesE??duesNextE()):0;
/* 從下一個要結算的年底起，接下來 y 個會收費的年底各要繳多少（跳過入宗未滿 12 個月、已預繳的年份） */
function duesAmts(y,skip=S.org?.pre||0){const out=[];let e=duesNextE(),guard=0;while(out.length<y&&guard++<1000){if(e-(S.org.m0??-1e9)>=12){const q=quotaAt(e);if(q>0){if(skip>0)skip--;else out.push(q)}else if(S.org.r>=2)break}e+=12}return out}
const duesNote=()=>!inSect()||S.org.guest?'':S.org.r>=2?'核心弟子以上免繳年貢':duesHalf(duesE??duesNextE())?'新弟子前三年半價':'';
function payDues(){if(!inSect()||S.org.guest)return;const d=Math.min(quota()-(S.org.paid||0),S.org.c);if(d<=0)return;S.org.c-=d;S.org.paid=(S.org.paid||0)+d;log(`到執事堂繳納年貢${d}。今年已繳${S.org.paid}／${quota()}。${S.org.r===1?'（年底前升為核心弟子也不退）':''}`,'dim')}
const duesLeft=()=>Math.max(0,quota()-(S.org?.paid||0));
const promoCost=r=>Math.round(SCOST[r]*(hasT('lead')?.8:1)*racePromo());
function gain(n){if(!S.org)return '';const v=Math.max(1,Math.round(n*tier()*(curTask?.cm||1)*(isEvil()?1.3:1)*(inS('qingyun')?1.1:1)*(hasT('lead')&&inSect()?1.2:1)*(S.race==='ren'&&inSect()?1.15:1)*((S.fame||0)>=15?1.1:1)));S.org.c+=v;S.org.earned=(S.org.earned||0)+v;return `${orgCur()}+${v}。`}
function lose(n){if(!S.org)return '';const v=Math.min(S.org.c,Math.round(n*tier()));S.org.c-=v;return `${orgCur()}−${v}。`}
