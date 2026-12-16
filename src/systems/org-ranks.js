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
const quota=()=>inSect()&&!S.org.guest?Math.round(SQUOTA[S.org.r]*(SECTS[sid0()].q||1)*(S.race==='mo'&&SECTS[sid0()].evil?.8:1)):0;
function payDues(){if(!inSect()||S.org.guest)return;const d=Math.min(quota()-(S.org.paid||0),S.org.c);if(d<=0)return;S.org.c-=d;S.org.paid=(S.org.paid||0)+d;log(`到執事堂繳納年貢${d}。今年已繳${S.org.paid}／${quota()}。`,'dim')}
const duesLeft=()=>Math.max(0,quota()-(S.org?.paid||0));
const promoCost=r=>Math.round(SCOST[r]*(hasT('lead')?.8:1)*racePromo());
function gain(n){if(!S.org)return '';const v=Math.max(1,Math.round(n*tier()*(curTask?.cm||1)*(isEvil()?1.3:1)*(inS('qingyun')?1.1:1)*(hasT('lead')&&inSect()?1.2:1)*(S.race==='ren'&&inSect()?1.15:1)*((S.fame||0)>=15?1.1:1)));S.org.c+=v;S.org.earned=(S.org.earned||0)+v;return `${orgCur()}+${v}。`}
function lose(n){if(!S.org)return '';const v=Math.min(S.org.c,Math.round(n*tier()));S.org.c-=v;return `${orgCur()}−${v}。`}
