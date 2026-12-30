// The active world occupies the original slot. Parked records never contain the ledger.
function threeGate(){
  const g=S.sky, at=g?.at||0, max=g?.top||0, next=max+1;
  const ready=at===max&&next<=2&&S.realm>=1+3*next;
  const routes=skyNames.map((name,i)=>{
    const ok=i<=max||ready&&i===next;
    return `<button data-sky="visit:${i}" ${!ok||i===at?'disabled':''}>${name} · ${i===at?'所在':ok?i>max?'飛升安頓':'穿過界門':['','金丹巔峰突破元嬰','煉虛巔峰突破合體'][i]}</button>`
  }).join('');
  skyPage('gate',`<h2>三界行旅</h2><p>${skyNames[at]}　${esc(S.name)} · ${rn()}${R().st[S.stage]}</p>
    ${at<max?`<p>真身 ${rn(g.hold[max].realm)}。此行壓境，舊界所得留在當地，不增真身修為。</p>`:''}
    <p>同一人，一副壽元。各地靈石、宗門、因果與行裝分開保存。安頓後隨時可返。</p>${routes}${!at?skyMortal():''}`)
}
const skyNames=['凡塵界','玄靈界','九霄界'];
const skyKeys='v name sex race hx gg wx root blood gen talent m day age mode world lifeB dead sky'.split(' ');
const skySkills=['qi','tal','alch','zhen'];
function skyBtn(key,title,on=true){
  return `<button type="button" data-sky="${esc(key)}" ${on?'':'disabled'}>${esc(String(title))}</button>`
}
function skyPage(page,body){
  let el=$('jxSky');
  if(!el){el=document.createElement('section');el.id='jxSky';document.body.append(el)}
  const at=S.sky?.at||0;
  el.className='sky'+at;el.dataset.page=page;el.hidden=false;
  el.innerHTML=`<div class="skyFrame"><header>${skyBtn(page==='home'?'gate':'home',page==='home'?'界門':'‹ 返回')}<b>${skyNames[at]}</b><span>${date(S.m)}</span></header>
  <main>${body}</main></div>`;
  el.scrollTop=0;
}
function skyBlocked(){
  return !S||S.dead||creating||!!(BT||TB||curEv||curTask||S.brewing||S.drawing||S.storyFollow||S.pendingTour||S.pendingTrib||S.jyTrip||S.jyPend||S.journey?.card||S.journey?.exploring||$('modal').open)
}
function skyVisit(i){
  const g=S.sky, at=g?.at||0, top=g?.top||0, first=i>top;
  if(!Number.isInteger(i)||i<0||i>2||i===at||first&&(at!==top||i!==top+1||S.realm<1+3*i)||!first&&!g.hold[i])return;
  if(skyBlocked())return skyPage('wait','<p>請先結束當前戰鬥、領獎或行程，再啟界門。</p>');
  const pets=(S.pets||[]).map((p,k)=>`<label><input type="checkbox" name="pet" value="${k}">帶${esc(petN(p))}同行</label>`).join('');
  skyPage('visit',`<h2>${first?'飛升':'回訪'} · ${skyNames[i]}</h2>
    <p>${first?'安頓時領取一次當地入門功法、法寶與盤纏。':'恢復此界原有行裝與未完故事，不再領安頓禮。'}</p>
    ${first&&S.dao?`<label><input type="checkbox" name="dao">邀${esc(NPC[S.dao.id]?.n||'道侶')}同行</label>`:''}${first?pets+skyLordChoice(i):''}
    <p>同行者在新界安家。未同行者留在原界，歲月照常流逝。${first&&S.arts.some(x=>x.natal)?'本命法寶留在原界，新界可取其銘文重鑄。':''}</p>
    ${skyBtn('cross:'+i,'確認前往')}${skyBtn('gate','暫不動身')}`)
}
function skyCross(i){
  const g=S.sky||{at:0,top:0,hold:{}},at=g.at,first=i>g.top;
  if(skyBlocked()||$('jxSky')?.dataset.page!=='visit'||!document.querySelector('#jxSky [data-sky="cross:'+i+'"]')||i===at||i<0||i>2||!Number.isInteger(i))return;
  if(first&&(at!==g.top||i!==at+1||S.realm<1+3*i)||!first&&!g.hold[i])return;
  const prev={...S};for(const k of skyKeys)delete prev[k];
  prev.parked=S.m;
  let dest;
  if(first){
    dest=newChar(S.name);
    for(const k of skyKeys)delete dest[k];
    Object.assign(dest,{realm:S.realm,stage:S.stage,xw:S.xw,xj:S.xj,stones:300*i,journey:{settled:S.m,notes:['在'+skyNames[i]+'落腳，領過安頓禮。'],seen:{},gear:1,manual:1},pets:[]});
    const natal=S.arts.find(x=>x.natal);
    if(S.journey?.natal)dest.journey.seal={...S.journey.natal};
    if(natal)dest.journey.seal={n:natal.n,u:natal.u,from:at};
    if(S.dao&&document.querySelector('#jxSky [name=dao]:checked')){
      dest.dao=S.dao;prev.dao=null;prev.awayDao=S.dao.id;
      const id=S.dao.id;
      for(const key of ['rom','fav','npc','giftCD'])if(S[key]?.[id]!=null){
        dest[key]={[id]:S[key][id]};prev[key]={...S[key]};delete prev[key][id]
      }
    }
    const pick=[...document.querySelectorAll('#jxSky [name=pet]:checked')].map(x=>+x.value);
    dest.pets=(S.pets||[]).filter((p,k)=>pick.includes(k));
    prev.pets=(S.pets||[]).filter((p,k)=>!pick.includes(k));
    if(pick.length){prev.pet=null;prev.ride=null}
    skySettle(dest,i);
    if(skyCanLead(i)&&document.querySelector('#jxSky [name=lord]:checked'))g.crown={step:0};
    g.top=i;
  }else{
    dest=g.hold[i];delete g.hold[i];
    const gap=Math.max(0,S.m-dest.parked);
    delete dest.parked;
    dest.pets=(dest.pets||[]).filter(p=>{p.age+=gap;p.fed+=gap;return p.age<PLIFE[p.st]*12});
    skyPartner(dest,gap);
  }
  if(at===g.top||first){g.life=life();g.lifeAt=S.lifeB||0}
  if(first){prev.realm=at?6:3;prev.stage=3;prev.xw=REALMS[prev.realm].need[3]}
  g.hold[at]=prev;g.at=i;
  for(const k of skyKeys)if(k in S)dest[k]=S[k];
  for(const k of skySkills)if(S[k]){
    dest[k]??=k==='zhen'?{arr:{}}:{};dest[k].xp=S[k].xp||0
  }
  dest.sky=g;S=dest;
  if(!i&&S.wt?.acc?.length)wtS();
  log('穿過界門，抵達'+skyNames[i]+'。','gold');
  skyCommit();render()
}
function skyPartner(d,months){
  const years=Math.floor((months+(d.partnerMonths||0))/12);
  d.partnerMonths=(months+(d.partnerMonths||0))%12;
  for(const [id,p] of Object.entries(d.npc||{})){
    if(!p?.alive||!Number.isFinite(p.age))continue;
    p.age+=years;
    if(p.age>NLIFE[p.rl]){p.alive=0;if(id===d.dao?.id)d.dao=null}
  }

}
function skyCommit(){
  if(save()===false){start();throw Error('無法寫入界門紀錄')}
}
function skyHome(){
  if(!S?.sky?.at||S.dead){if($('jxSky'))$('jxSky').hidden=true;return}
  skySetup(S,S.sky.at);
  skyPage('home',`<div class="skyHero"><h2>${esc(S.name)} · ${rn()}${R().st[S.stage]}</h2>
  <p>年歲 ${Math.floor(S.age/12)} / ${life()}　靈石 ${S.stones}</p><progress max="${need()}" value="${S.xw}"></progress><p>修為 ${S.xw} / ${need()}　心境 ${S.xj}</p>
  <p>${esc(S.journey.notes[0])}</p></div>
  ${skyActions()}<div class="skyGrid">${skyBtn('people','同行與故人')}${skyBtn('save','存檔管理')}</div>`)
}
function skyPeople(){
  skyPage('people',`<h2>同行與故人</h2>${skyNames.map((n,i)=>{
    const o=i===S.sky.at?S:S.sky.hold[i];
    if(!o)return '';
    return `<p>${n} · ${o.dao?esc(NPC[o.dao.id]?.n||o.dao.id):'無道侶'}　${(o.pets||[]).map(p=>esc(petN(p))).join('、')||'無靈寵'}</p>`
  }).join('')}`)
}
function skyActions(){return skyMenu()}
function skyMortal(){
  const count=getJy().clues.length;
  return '<h2>北境裂口</h2><p>九幽線索 '+count+' / 3 · 金丹可入裂口，金丹巔峰可破局。</p>'+
    skyBtn('clues','九幽之謎')+skyBtn('abyss',jyOpen()?'進入九幽界域':'需金丹與入界線索',jyOpen())+
    (S.flags.jyLord?skyBtn('abdicate','交還王座，封門退位'):'')
}
function skySettle(d,i){skySetup(d,i)}
function skyCanLead(i){return false}
function skyLordChoice(i){return ''}
function skyPlay(k,a){
  if(S.sky?.at)return skyRoute(k,a);
  if(!S.sky?.at){
    if(k==='abdicate'&&S.flags.jyLord)return skyPage('retire','<h2>退位</h2><p>交位封門後，本世不能再以九幽之主出征。</p>'+skyBtn('retire','確認退位')+skyBtn('gate','取消'));
    if(k==='retire'&&S.flags.jyLord){tvFx('jyunlord');skyCommit();return threeGate()}
    skyHome();
    if(k==='clues')return questModal('jiuyou');
    if(k==='abyss'&&jyOpen())return jyEntryModal(AREAS.findIndex(x=>x.id==='jiuyou'))
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-sky]');
  if(!b||!b.isConnected||b.disabled||!S||S.dead||creating)return;
  e.preventDefault();e.stopImmediatePropagation();
  slotRun(()=>{
    if(!b.isConnected||!slotFresh(curSlot))return;
    const [k,a]=b.dataset.sky.split(':');
    if(k==='home'){skyHome();return}
    if(k==='gate')return threeGate();
    if(k==='visit')return skyVisit(+a);
    if(k==='cross')return skyCross(+a);
    if(k==='people')return skyPeople();
    if(k==='save')return saveModal();
    skyPlay(k,a)
  })
},true);
for(const [id,npc] of Object.entries(NPC)){
  const can=npc.met;
  if(can)npc.met=function(){return S?.awayDao!==id&&can.apply(this,arguments)}
}
{const base=render;
 render=function(){
   if(S?.sky?.at&&!S.dead)return skyHome();
   if($('jxSky'))$('jxSky').hidden=true;
   return base.apply(this,arguments)
 }}
if(S?.sky?.at&&!S.dead)queueMicrotask(skyHome);
