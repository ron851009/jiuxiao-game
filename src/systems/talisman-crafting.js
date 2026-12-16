const TLV=[0,5,15,35,70],TTITLE=['符道學徒','一品符師','二品符師','三品符師','四品符師'];
const talLv=()=>{const x=S.tal?.xp||0;let l=0;TLV.forEach((v,i)=>{if(x>=v)l=i});return l};
const talRate=t=>Math.round(clamp(55+(talLv()-t.g)*12+(S.wx-5)*2-(hurt()?10:0)+(hasT('tal')?15:0)+(inS('xuanfu')?12:0)+(inS('shihun')?8:0)+ssCraftB()+gfStat('cap')+dingB()+lwB('craft'),10,95));
function learnRune(r){if(!S.tal.runes.includes(r)){S.tal.runes.push(r);return true}return false}
function learnTal(id){if(!S.tal.known.includes(id)){S.tal.known.push(id);return true}return false}
let pickR=[],talMsg='';
function drawTal(id){
  const t=TAL.find(x=>x.id===id);if(!t||!S.tal.known.includes(id)||S.realm<GREALM[t.g])return;
  const paper=GPAPER[t.g];if(!has(paper)||!has('ink'))return;
  notes=[];take(paper);take('ink');
  const p=talRate(t),before=talLv();
  if(!passMonth())return;
  S.tal.xp+=inS('xuanfu')?2:1;let m,k='';
  if(Math.random()*100<p){give(id,GYIELD[t.g]);S.tal.xp+=1;(S.cnt??={}).draw=(S.cnt.draw||0)+1;m=`符成，得${ITEMS[id].n}${GYIELD[t.g]}張。`;k='gold';m+=awaken('tal',.03,true)}
  else{S.tal.ash=(S.tal.ash||0)+1;m='最後一筆靈力不繼，符紙燃成灰燼。收集到 1 份廢符灰燼。';k='red'}
  if(talLv()>before){m+=`符道精進，晉為${TTITLE[talLv()]}！`;k='gold'}
  log(`畫符一月：${m}`,k);talMsg=m;
}
function tryRunes(){
  if(pickR.length!==3||!has('fz1')||!has('ink'))return;
  take('fz1');take('ink');
  const key=[...pickR].sort().join('');
  const t=TAL.find(x=>[...x.r].sort().join('')===key);
  let m;
  if(t&&!S.tal.known.includes(t.id)){
    learnTal(t.id);S.tal.xp+=3;const aw=awaken('tal',.2,true);
    m=`符紋相生，靈光一閃！你悟出了${GN[t.g]}「${ITEMS[t.id].n}」的符方。${S.realm<GREALM[t.g]?`只是以你現在的靈力，還畫不成${GN[t.g]}符。`:''}`;
    log(`符房：${m}`,'gold');m+=aw;
  }else if(t){m=`這是已經學會的${ITEMS[t.id].n}符方。符紙白白浪費了一張。`}
  else{
    const near=TAL.some(x=>!S.tal.known.includes(x.id)&&x.r.filter(r=>pickR.includes(r)).length===2);
    m=near?'廢符。不過其中兩道符紋隱隱呼應，似乎差了一點什麼。':'廢符。三道符紋互相衝突，符紙當場燒穿。';
  }
  pickR=[];talMsg=m;
}
