function startJudge(){
  const sur=S.pendJ?.sur?1:0,r=S.flags.trRank||0;
  const sev=[15,25,45,60,70][r]+(S.flee?.kills||0)*10+(S.flags.trKills||0)*10+(S.flags.stole?15:0)+rnd(0,25)-(sur?20:0)-Math.max(0,S.karma||0)*2;
  S.jud={sev,plea:0,back:0};S.flee=null;S.pendJ=null;
  log(`你被押回${trN()}執法堂。`,'red');jdModal();
}
function judEvent(){
  const L=lvl()+3;
  return {n:'執法堂',jud:1,noDun:1,foe:'執法長老',t:'你掙斷縛靈索，執法長老緩緩站起身。',ch:[{t:()=>`殺出去（勝算${odds(L)}%）`,r:()=>{if(fight(L))return judEscape();S.jud=null;die('叛宗伏誅');return ''}}]};
}
function jdModal(msg){
  const J=S.jud;if(!J)return;
  if(J.bt&&Number.isFinite(J.bt.hp)&&Number.isFinite(J.bt.ehp)){curArea={n:'執法堂',jud:1};curEv=judEvent();BT=JSON.parse(JSON.stringify(J.bt));renderBattle();return}
  const tone=J.sev>=60?'執法長老面沉如水，殿上無人敢出聲。':J.sev>=40?'執法長老沉吟不語，似在權衡。':'執法長老看著你，眼中似有不忍。';
  const L=lvl()+3;
  modal(`<h3>執法堂</h3>${msg?`<p>${esc(msg)}</p>`:`<p>你被押上${trN()}執法堂。叛宗之罪，重則斃命，輕則廢去修為。</p>`}<p class="intent warn">${tone}</p>
  <div class="pick">
    <button data-m="jd" data-id="accept"><b>認罪伏法，聽候發落</b></button>
    ${S.flags.shen===1&&!J.plea?`<button data-m="jd" data-id="plea"><b>請師父沈清崖求情</b><small>師父好感 ${favGet('shen')}</small></button>`:''}
    ${S.flags.stole&&!J.back?`<button data-m="jd" data-id="back"><b>交還《${GF[S.flags.stoleGf||'qingyun'].n}》，自廢此功</b><small>或許能從輕發落</small></button>`:''}
    <button data-m="jd" data-id="fight"><b>拼死一搏，殺出執法堂</b><small>勝算${btReal({e:L,el:''}).win}%・敗則當場斃命</small></button>
  </div>`,'big fail');
}
function cripple(){
  S.realm=0;S.stage=0;S.xw=0;S.base=0;S.half=0;S.ins=0;S.zjdN=0;S.rf=0;S.dan=1;
  for(const s of ['wpn','arm','acc']){const a=eqA(s);if(a&&REQR[a.gr]>0)S.eq[s]=null}
}
function judge(k){
  const J=S.jud;if(!J)return;
  if(k==='plea'){if(J.plea)return;J.plea=1;const f=favGet('shen');favAdd('shen',-10);if(f>=30){J.sev-=25;jdModal('師父沈清崖跪在執法堂前，為你求了三天三夜。')}else{J.sev-=5;jdModal('師父看了你一眼，只嘆了一口氣。')}return}
  if(k==='back'){if(J.back||!S.flags.stole)return;J.back=1;const sg=S.flags.stoleGf||'qingyun';J.sev-=15;S.flags.stole=0;S.gfs=S.gfs.filter(x=>x!==sg);if(S.gf===sg)S.gf=S.gfs.includes('guiyuan')?'guiyuan':'tuna';jdModal(`你當殿散去《${GF[sg].n}》的功力，把功法交了回去。`);return}
  if(k==='fight'){
    showEvent({n:'執法堂',jud:1},judEvent());return;
  }
  if(k==='accept'){
    S.jud=null;
    if(J.sev>=60){die('叛宗伏誅');return}
    cripple();S.flags.traitor=2;S.fame=(S.fame||0)-2;
    const dead=S.age>=life()*12;
    log(`執法堂判你廢去修為，逐出${trN()}。${dead?'你的壽元早已超過凡人之限。':''}`,'red');
    big('fail','廢去修為',`執法長老一掌按在你的丹田上。修為如潮水般散去，你重新成了一個凡人。名聲−2。${dead?'\n凡人的壽元撐不住你的年歲。你感覺得到，大限就在眼前。':`\n${trN()}與你的恩怨，到此為止。`}`);
  }
}
function judEscape(){
  S.jud=null;S.flags.traitor=1;S.flags.huntEnd=S.m+12*50;S.fame=(S.fame||0)-2;S.flags.trKills=(S.flags.trKills||0)+1;
  return `你殺出了執法堂。從此${trN()}對你下了格殺令，五十年內，追兵不會停。名聲−2。`;
}
