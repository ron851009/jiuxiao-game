// The active world occupies the original slot. Parked records never contain the ledger.
function threeGate(){
  // The ending has already paid. A reload may lose its dialog, but not the choice.
  if(!S.sky?.at&&S.jyPend===1&&!S.jyTrip&&!curEv&&!BT&&!TB&&!$('modal').open){
    return endShow('<h3>九幽之後</h3><p>上次離開時，你已領過結局獎勵，還沒決定去留。留世後可以繼續修行、使用界門。選擇當場坐化，輪迴時可多帶一項印記。</p><div class="row"><button data-m="jystay">留在此世繼續遊歷</button><button data-m="yuanask">圓滿坐化・入輪迴</button></div>')
  }
  const g=S.sky, at=g?.at||0, max=g?.top||0, next=max+1;
  const ready=at===max&&next<=2&&S.realm>=1+3*next;
  const routes=skyNames.map((name,i)=>{
    const ok=i<=max||ready&&i===next;
    return realmCard(i,`data-sky="visit:${i}"`,i===at?'目前所在':ok?i>max?'飛升安頓':'已開啟 · 穿過界門':['','未解鎖 · 金丹巔峰突破元嬰','未解鎖 · 煉虛巔峰突破合體'][i],ok&&i!==at)
  }).join('');
  skyPage('gate',`<h2>三界行旅</h2><p>${skyNames[at]}　${esc(S.name)} · ${rn()}${R().st[S.stage]}</p>
    ${at<max?`<p>真身 ${rn(g.hold[max].realm)}。此行壓境，舊界所得留在當地，不增真身修為。</p>`:''}
    <p>本世壽元與百藝熟練度共用。延壽果每顆增加五年，無服用次數上限，使用即扣除。各地靈石、宗門、因果與行裝分開保存。安頓後隨時可返。</p>${routes}${skyArchive()}${!at?skyMortal():''}`)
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
  delete el.dataset.exam;
  el.className='sky'+at+(inHall()&&S.journey.registry?' disciple':'');el.dataset.page=page;el.hidden=false;
  el.innerHTML=`<div class="skyFrame"><header>${skyBtn(page==='home'?'gate':'home',page==='home'?'界門':page==='fight'?'交戰中':'‹ 返回',page!=='fight')}<b>${skyNames[at]}</b><span>${date(S.m)}</span></header>
  <main>${body}</main></div>`;
  if(at)skyTint(el,at);
  el.scrollTop=0;
}
function skyBlocked(){
  return !S||S.dead||creating||!!(BT||TB||curEv||curTask||S.brewing||S.drawing||S.storyFollow||S.pendingTour||S.pendingTrib||S.jyTrip||S.jyPend||S.journey?.duel||S.journey?.card||S.journey?.exploring||$('modal').open)
}
function skyVisit(i,school){
  const g=S.sky, at=g?.at||0, top=g?.top||0, first=i>top;
  if(!Number.isInteger(i)||i<0||i>2||i===at||first&&(at!==top||i!==top+1||S.realm<1+3*i)||!first&&!g.hold[i])return;
  if(skyBlocked())return skyPage('wait','<p>請先結束當前戰鬥、領獎或行程，再啟界門。</p>');
  const selecting=first&&i===1,lead=selecting&&school===-1&&skyCanLead(i);
  if(selecting&&!validSchool(school)&&!lead)return schoolIntro(false);
  const pets=(S.pets||[]).map((p,k)=>`<label><input type="checkbox" name="pet" value="${k}">帶${esc(petN(p))}同行</label>`).join('');
  skyPage('visit',`<h2>${first?'飛升':'回訪'} · ${skyNames[i]}</h2>
    <p>${first?'安頓時領取一次當地入門功法、法寶與盤纏。':'恢復此界原有行裝與未完故事，不再領安頓禮。'}</p>
    ${first&&i===1?'<p>九幽去留 · '+(jyEnd()||S.world?.jy?.ending?'已定的結局保留，返鄉不再重結。':'尚未定局。確認飛升即將裂口託付守門人封守，魔潮止息，本世不能再接位或領終局獎。若想親自破局，請先返回北境。')+'</p>':''}
    ${selecting?'<h3 data-school="'+school+'">'+(lead?'以九幽之主率軍出征':'拜入'+schoolName(school)+' · 外門弟子')+'</h3>'+skyBtn('visit:1','重選去向'):''}
    ${first&&S.dao?`<p>前路茫茫，是否攜帶道侶？</p><label><input type="checkbox" name="dao">邀${esc(NPC[S.dao.id]?.n||'道侶')}同行</label>`:''}${first?pets:''}
    <p>同行者在新界安家。未同行者留在原界，歲月照常流逝。${first&&S.arts.some(x=>x.natal)?'本命法寶留在原界，新界可取其銘文重鑄。':''}</p>
    ${skyBtn('cross:'+i,first&&i===1&&!jyEnd()&&!S.world?.jy?.ending?'交付封守，確認飛升':'確認前往')}${skyBtn('gate','暫不動身')}`)
}
function skyCross(i){
  const g=S.sky||{at:0,top:0,hold:{}},at=g.at,first=i>g.top;
  if(skyBlocked()||$('jxSky')?.dataset.page!=='visit'||!document.querySelector('#jxSky [data-sky="cross:'+i+'"]')||i===at||i<0||i>2||!Number.isInteger(i))return;
  if(first&&(at!==g.top||i!==at+1||S.realm<1+3*i)||!first&&!g.hold[i])return;
  const school=Number(document.querySelector('#jxSky [data-school]')?.dataset.school);
  const lead=first&&i===1&&skyCanLead(i)&&school===-1;
  if(first&&i===1&&!lead&&!validSchool(school))return;
  const before=JSON.stringify(S),trueLife=life();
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
      if(!S.npc?.[S.dao.id]&&NSIM[S.dao.id]){
        const [rl,age,tal]=NSIM[S.dao.id];dest.npc={[S.dao.id]:{rl,age,tal,alive:1,st:0,inj:0}}
      }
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
    if(lead)g.crown={step:0};
    else if(i===1){
      hallInit(dest.journey,school);
      dest.journey.notes.unshift('拜入'+schoolName(school)+'，領取外門弟子令、觀瀾訣、潮音鏡與三百靈石。');
    }
    g.top=i;
  }else{
    dest=g.hold[i];delete g.hold[i];
    const gap=Math.max(0,S.m-dest.parked);
    delete dest.parked;
    dest.pets=(dest.pets||[]).filter(p=>{p.age+=gap;p.fed+=gap;return p.age<PLIFE[p.st]*12});
    skyPartner(dest,gap);
  }
  if(at===g.top||first){g.life=trueLife;g.lifeAt=S.lifeB||0}
  if(first){prev.realm=at?6:3;prev.stage=3;prev.xw=REALMS[prev.realm].need[3]}
  g.hold[at]=prev;g.at=i;
  for(const k of skyKeys)if(k in S)dest[k]=S[k];
  for(const k of skySkills)if(S[k]){
    dest[k]??=k==='zhen'?{arr:{}}:{};dest[k].xp=S[k].xp||0
  }
  dest.sky=g;S=dest;skyInherit(dest,g);
  const expiry=!i&&S.wt?.acc?.some(a=>S.m>=a.m0+2);
  if(!i&&S.wt?.acc?.length)wtS();
  if(i&&S.journey.job&&S.m>S.journey.job.end){delete S.journey.job;skyNote('離界期間任務逾期，請到任務堂另接新單。','任務堂')}
  if(i&&S.journey.notice&&S.m>S.journey.notice.end){delete S.journey.notice;skyNote('離界期間江湖委託逾期，無報酬。','江湖委託')}
  if(expiry)S.sky.expiry=S.m;
  log('穿過界門，抵達'+skyNames[i]+'。','gold');
  if(save()===false){
    // The primary key is the transaction boundary, backup and metadata are secondary.
    const saved=readSlotData(curSlot);
    S=saved?.sky?.at===i?saved:JSON.parse(before);
    render();
    return modal('<h3>存檔寫入未完整</h3><p>目前仍在'+skyNames[S.sky?.at||0]+'。請確認儲存空間，重新進入後再行動。</p><button data-m="close">知道了</button>')
  }
  render();
  if(expiry)modal('<h3>委託已逾期</h3><p>離界期間已過交件日，未交的委託失效。可回江湖委託板另接新單。</p><button data-m="close">知道了</button>')
}
function skyPartner(d,months){
  const years=Math.floor(S.m/12)-Math.floor((S.m-months)/12);
  for(const [id,p] of Object.entries(d.npc||{})){
    if(!p?.alive||!Number.isFinite(p.age))continue;
    p.age+=years;
    if(p.age>NLIFE[p.rl]){
      p.age=NLIFE[p.rl]+1;p.alive=0;
      if(id===d.dao?.id){d.dao=null;d.lostPartner=id}
    }
  }

}
function skyCommit(){
  if(save()===false){
    S=readSlotData(curSlot)||S;render();
    modal('<h3>未能完整儲存</h3><p>已讀回最後存檔，請確認空間再繼續。</p><button data-m="close">返回</button>')
  }
}
function skyHome(){
  if(!S?.sky?.at||S.dead){if($('jxSky'))$('jxSky').hidden=true;return}
  $('h2').hidden=true;
  skySetup(S,S.sky.at);skyInherit(S,S.sky);
  for(const key of Object.keys(S.journey.tracks||{})){
    if(!S.journey.tracks[key].byEnd&&skySeries[S.sky.at][key])skyTrack(+key)
  }
  if(S.journey.duel)return skyPage('fight',skyArena(S.journey.duel));
  if(inHall()&&!S.journey.registry){
    if(validSchool(S.journey.school)){hallInit(S.journey,S.journey.school)}
    else if(!S.journey.card&&!S.journey.exploring)return schoolIntro(true)
  }
  skyPage('home',`<div class="skyHero">${inHall()&&S.journey.registry?'<div class="schoolTitle">'+schoolName()+'</div>':''}<h2>${esc(S.name)} · ${rn()}${R().st[S.stage]}</h2>
  <p>年歲 ${Math.floor(S.age/12)} / ${life()}　靈石 ${S.stones}</p><progress max="${need()}" value="${S.xw}"></progress><p>修為 ${S.xw} / ${need()}　心境 ${S.xj}</p>
  ${S.journey.card?'':'<p>'+esc(S.journey.notes[0])+'</p>'+hallReceipt()}</div>
  ${skyActions()}<div class="skyGrid">${skyBtn('people','同行與故人')}${skyBtn('save','存檔管理')}</div>`)
}
function skyPeople(){
  skyPage('people',`<h2>同行與故人</h2>${skyNames.map((n,i)=>{
    const o=i===S.sky.at?S:S.sky.hold[i];
    if(!o)return '';
    const copy=i===S.sky.at?o:structuredClone(o),gone=Math.max(0,S.m-(copy.parked??S.m));
    if(gone)skyPartner(copy,gone);
    const id=copy.dao?.id;
    const info=id?esc(NPC[id]?.n||id)+' · 信任 '+(copy.rom?.[id]?.tr??50)+' · 相知 '+(copy.rom?.[id]?.stg??0)+' · '+(copy.npc?.[id]?.age??'未知')+' 歲':copy.awayDao?'已隨行離界':copy.lostPartner?'道侶已逝':'無道侶';
    return `<p>${n} · ${info}　${(o.pets||[]).filter(p=>p.age+gone<PLIFE[p.st]*12).map(p=>esc(petN(p))+' '+Math.floor((p.age+gone)/12)+'歲').join('、')||'無靈寵'}</p>`
  }).join('')}`+skyCompany())
}
function skyActions(){return skyMenu()}
function skyMortal(){
  if(S.sky?.top)return '<h2>北境裂口</h2><p>'+(S.sky.abyss==='watch'?'飛升時將裂口交由守門人封守。':'九幽已定局。')+'此世不再起潮，亦不再結算。故鄉其餘行程照舊。</p>'+(S.flags.jyLord?skyBtn('abdicate','交還王座，封門退位'):'');
  const count=getJy().clues.length;
  return '<h2>北境裂口</h2><p>九幽線索 '+count+' / 3 · 金丹可入裂口，金丹巔峰可破局。</p>'+
    skyBtn('clues','九幽之謎')+skyBtn('abyss',jyOpen()?'進入九幽界域':'需金丹與入界線索',jyOpen())+
    (S.flags.jyLord?skyBtn('abdicate','交還王座，封門退位'):'')
}
function skySettle(d,i){skySetup(d,i)}
function skyCanLead(i){return i===1&&S.flags?.jyEnd==='lord'&&!!S.flags.jyLord}
function skyLordChoice(i){
  return skyCanLead(i)?'<label><input type="checkbox" name="lord">以九幽之主身分率軍出征，開啟上界進攻與吞噬支線。未勾選即獨自飛升，本世不再出征。</label>':''
}
function skyPlay(k,a){
  if(S.sky?.at)return skyRoute(k,a);
  if(!S.sky?.at){
    if(k==='abdicate'&&S.flags.jyLord)return skyPage('retire','<h2>退位</h2><p>交位封門後，本世不能再以九幽之主出征。</p>'+skyBtn('retire','確認退位')+skyBtn('gate','取消'));
    if(k==='retire'&&S.flags.jyLord){tvFx('jyunlord');if(S.sky?.crown)S.sky.crown.end='retired';skyCommit();return threeGate()}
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
    if(S.journey?.duel)return k==='strike'?skyStrike(a):skyHome();
    if(inHall()&&!S.journey?.registry&&!S.journey?.card&&!S.journey?.exploring&&k!=='register')return schoolIntro(true);
    if(k==='home'){skyHome();return}
    if(k==='gate')return threeGate();
    if(k==='enrol'&&$('jxSky')?.dataset.page==='enrol')return skyVisit(1,+a);
    if(k==='register')return hallRegister(+a);
    if(k==='visit')return skyVisit(+a);
    if(k==='cross')return skyCross(+a);
    if(k==='unseal')return skyUnseal(a);
    if(k==='people')return skyPeople();
    if(k==='save')return saveModal();
    if(inHall())return hallAction(b,k,a);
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
function skyArchiveItem(id){
  const r=oldRanks[pqBase(id)];
  if(!Object.hasOwn(ITEMS,id)||!ITEMS[id]?.n||!(r>=4&&r<=6))return null;
  const name=ITEMS[id].n;
  return {r,label:(name.startsWith(skyLabel(r))?'':skyLabel(r))+name}
}
function skyArchive(){
  const box=(S.sky?.at?S.sky.hold[0]:S).heirloom;
  if(!box)return '';
  const rows=Object.entries(box.stock).map(([id,n])=>{
    const item=skyArchiveItem(id);
    if(!item)return '<p>未辨識的舊物 · '+esc(id)+' ×'+esc(String(n))+'，原件保留，無法拆解。</p>';
    const {r}=item,rank=S.sky?.at===1&&r<=skyRank();
    const label=item.label+' ×'+n;
    return rank?skyBtn('unseal:'+id,label+' · 拆解為'+skyStuff(r)[1]+' ×'+n):'<p>'+esc(label)+'</p>'
  });
  for(const a of box.arts)rows.push('<p>'+esc(skyLabel(a.gr)+a.n+' +'+(a.lv||0))+'</p>');
  for(const b of box.books)rows.push('<p>'+esc(skyLabel(GF[b.id].gr)+GF[b.id].n+' 第'+b.ch+'篇')+'</p>');
  return rows.length?'<details><summary>封存的舊行裝</summary><p>原件不在凡塵流通。玄靈同階後可按品項整批拆解物資，每件一份礦材，不可還原。舊法寶與典籍留存紀念。</p>'+rows.join('')+'</details>':''
}
function skyUnseal(id){
  if(S.sky?.at!==1||skyBlocked()||$('jxSky')?.dataset.page!=='gate')return;
  const box=S.sky.hold[0].heirloom,r=skyArchiveItem(id)?.r,n=box?.stock?.[id];
  if(!Number.isSafeInteger(n)||n<=0||!(r>=4&&r<=skyRank()))return;
  delete box.stock[id];skyDone('拆解封存的'+ITEMS[id].n+' ×'+n+'，取得'+skyGive(1,n,r),'界門')
}
function skyTint(el,w){
  const ranks=new Map();
  for(let r=w*3+1;r<=w*3+3;r++)
    for(const name of [skyLabel(r),...skyStuff(r,w)])ranks.set(name,r);
  const re=new RegExp([...ranks.keys()].sort((a,b)=>b.length-a.length).join('|'),'g');
  const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];
  while(walk.nextNode())nodes.push(walk.currentNode);
  for(const node of nodes){
    let pos=0;const out=[];
    for(const m of node.data.matchAll(re)){
      const t=document.createElement('span');
      t.className='tn g'+ranks.get(m[0]);t.textContent=m[0];
      out.push(node.data.slice(pos,m.index),t);pos=m.index+m[0].length
    }
    if(out.length)node.replaceWith(...out,node.data.slice(pos))
  }
}
