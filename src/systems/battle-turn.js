// 戰報與血條的取整方式一致，實際扣血仍使用原本的浮點值。
const enemyGuards=b=>b.intent.k==='guard'&&!(b.stun>0);
const hpDrop=(hp,d)=>Math.round(hp)-Math.round(Math.max(0,hp-d));
const hitShown=(b,d)=>hpDrop(b.ehp,enemyGuards(b)?d*.5:d);
function battleAct(a){
  const b=BT;if(!b)return;
  const [sn,sm,sel]=b.sky?[skyStuff(skyJ().manual)[6],1.55+skyJ().manual*.07,null]:skill();let dmg=0;b.def=false;b.weak=1;
  if(a==='quick'){if(b.turn>0)return;const won=Math.random()<Math.min(.95,(b.sp??b.p)+.05);if(!won&&S.flags?.craneFreed&&!S.flags.craneSaved&&['beast','lake'].includes(curArea?.id)&&!curEv?.noDun){S.flags.craneSaved=1;endBattle('fled','生死一線之際，雲端忽然傳來一聲清越鶴鳴——當年你在邊城荒灘放生的墨羽玄鶴俯衝而下，振翅捲起罡風替你逼退強敵，載著你無傷脫離險境！');return}quickF=1;endBattle(won);return}
  if(a==='yield'){if(!curEv?.dabi)return;endBattle('fled','你拱手認輸，退下擂台。');return}
  if(a==='dun'){if(curEv?.noDun)return;const g=fuUse('dun');if(g===1&&Math.random()<.3){b.turn=(b.turn||0)+1;b.log.push('下品遁地符靈力不足，你沒能遁走。');renderBattle();save();return}if(g===3)S.xj=clamp(S.xj+3,0,100);endBattle('fled','你捏碎遁地符，身形沒入地下。');return}
  if(a==='flee'){if(curEv?.noDun)return;const f=fleeRate(b);if(b.yin>0||Math.random()*100<f){endBattle('fled',`你抓住空隙抽身而退，${fk().flee(b.name)}。`);return}b.log.push('你想逃，卻被攔了下來！')}
  else if(b.sky&&a==='bind'){b.stun=2;b.log.push('符光定身兩回合。')}
  else if(b.sky&&a==='heal'){const hp=b.hp;b.hp=Math.min(100,hp+35);b.log.push('服丹療傷，生命 +'+(Math.round(b.hp)-Math.round(hp)))}
  else if(a==='atk'){dmg=pdmg();b.log.push(dmg?`你出手攻擊，${dmg>30?'正中要害，':''}造成${hitShown(b,dmg)}點傷害。`:`你出手攻擊，${fk().dodge(b.name)}。`)}
  else if(a==='skill'){if(b.mp<30)return;b.mp-=30;b.used=true;dmg=pdmg()*sm*(sel&&KE[sel]===b.el?1.3:1)*(hasT('fight')?1.3:1)*(xsN('qm')>=3?1.15:1);
    let x='';if(S.gf==='qingmu'||S.gf==='xuesha'){const old=Math.round(b.hp);b.hp=Math.min(100,b.hp+10);x='，回復'+(Math.round(b.hp)-old)+'點生命'}if(S.gf==='xuanming'){b.weak=.7;x=`，寒氣侵入${b.name}${['o','c','e','t','d'].includes(b.kind)?'':(b.kind==='s'?'的魂體':'經脈')}`}
    b.log.push(dmg?`你施展「${sn}」，造成${hitShown(b,dmg)}點傷害${x}。`:`你施展「${sn}」，卻${fk().dodge(b.name)}${x}。`)}
  else if(a==='gx'){if(!b.gd||b.gd.used)return;dmg=gdAct(b)}
  else if(a==='pet'){const p=actPet();if(!p||b.petUsed)return;b.petUsed=1;dmg=pdmg()*(1+p.st*.5+(p.lv||1)*.05)*(hasT('yuling')?1.3:1);b.log.push(dmg?`${petN(p)}撲了上去，造成${hitShown(b,dmg)}點傷害。`:`${petN(p)}撲了上去，卻撲了個空。`)}
  else if(a==='def'){b.def=true;b.mp=Math.min(b.mmp||100,b.mp+20);b.log.push('你運功護體，嚴陣以待。')}
  else if(a==='pill'){if(!has('heal'))return;const qk=pqBestKey('heal'),hv=Math.round(35*PQM[pqGrade(qk)]);S.bag[qk]--;if(S.bag[qk]<=0)delete S.bag[qk];const old=Math.round(b.hp);b.hp=Math.min(100,b.hp+hv);b.log.push(`你服下${ITEMS[qk].n}，回復${Math.round(b.hp)-old}點生命。`);}
  else if(a.startsWith('z:')){const id=a.slice(2);if(!has(id))return;take(id);
    if(id==='zp1'){b.stun=2;b.log.push(`你擲出困敵陣盤，陣光一閃，${b.name}被鎮在原地。`)}
    else if(id==='zp2'){b.sha=4;b.log.push('殺陣展開，陣中劍氣縱橫。')}
    else if(id==='zp3'){b.shou=3;b.log.push('守陣升起，一層光幕擋在你身前。')}
    else if(id==='zp4'){b.yin=3;b.log.push('隱匿陣展開，你的身形在陣中忽明忽暗。')}
    else if(id==='zp5'){b.ehp=0;b.log.push('破禁陣盤落地，禁制的陣紋一圈圈熄滅。')}}
  else if(a.startsWith('t:')){const id=a.slice(2);if(!(S.bag[id]>0))return;S.bag[id]--;if(S.bag[id]<=0)delete S.bag[id];if(pqBase(id)==='fy'){const old=Math.round(b.ehp),g=pqGrade(id);if(b.boss){b.ehp=Math.max(1,b.ehp-[0,25,50,60][g]);b.log.push(`你祭出${ITEMS[id].n}，金光鎖住了${b.name}——${fk().pn}太強了，封不住，卻也元氣大傷。`)}else if(g>=2){b.ehp=0;b.log.push(`你祭出${ITEMS[id].n}，金光封住了${b.name}！`)}else{b.ehp=Math.max(1,b.ehp-60);b.log.push(`你祭出${ITEMS[id].n}，金光只鎖住了${b.name}半身，${fk().pn}掙扎著還沒倒下。`)}b.log[b.log.length-1]+=`造成${old-Math.round(b.ehp)}點傷害。`}else{dmg=pdmg()*(1+ITEMS[id].atk/25);b.log.push(`你祭出${ITEMS[id].n}，造成${hitShown(b,dmg)}點傷害。`)}}
  if(dmg&&enemyGuards(b)){dmg*=.5;b.log[b.log.length-1]+=`（${b.name}${fk().ints[2].split('，')[0]}，傷害減半）`}
  b.ehp-=dmg;
  if(b.sha>0&&b.ehp>0){b.sha--;const sd=pdmg()*.5,shown=hpDrop(b.ehp,sd);b.ehp-=sd;b.log.push(`殺陣運轉，劍氣絞向${b.name}，造成${shown}點傷害。`)}
  if(b.ally&&b.ehp>0&&Math.random()<ALLY_RATE){let ad=pdmg()*.5;if(enemyGuards(b))ad*=.5;if(ad>0){const shown=hpDrop(b.ehp,ad);b.ehp-=ad;b.ally.hits++;b.log.push(`${b.ally.n}${b.ally.v}${b.name}，造成${shown}點傷害。`)}else b.log.push(`${b.ally.n}出手，被${b.name}避開了。`)}
  if(b.ehp<=0){if(b.sky){b.out=true;return}if(b.used&&Math.random()<.1)awaken('fight',1,true);endBattle(true);return}
  let ed=0;const k=b.stun>0?'stun':b.intent.k;if(k==='stun'){b.stun--;b.log.push(`${b.name}被陣光鎮住，動彈不得。`)}
  if(k==='atk')ed=edmg();else if(k==='rage')ed=edmg()*1.5;else if(k==='smash')ed=edmg()*2.3;
  if(k==='charge')b.charge=1;if(k==='smash')b.charge=0;
  ed*=(b.def?.4:1)*b.weak*(b.shou>0?.4:1);if(ed&&b.yin>0&&chk(50)){ed=0;b.log.push(`${b.name}${fk().miss}——隱匿陣扭曲了你的身形。`)}
  if(ed){const shown=hpDrop(b.hp,ed);b.hp-=ed;const K=fk();b.log.push(`${b.name}${k==='smash'?K.big:k==='rage'?K.rage:K.hit}，你受到${shown}點傷害。`)}
  else if(k==='charge')b.log.push(`${b.name}${fk().ints[1].split('——')[0]}。`);
  else if((k==='atk'||k==='rage'||k==='smash')&&!(b.yin>0))b.log.push(`${b.name}${fk().miss}。`);
  if(b.hp<=0&&S.flags?.craneFreed&&!S.flags.craneSaved&&['beast','lake'].includes(curArea?.id)&&!curEv?.noDun){S.flags.craneSaved=1;endBattle('fled','生死一線之際，雲端忽然傳來一聲清越鶴鳴——當年你在邊城荒灘放生的墨羽玄鶴俯衝而下，振翅捲起罡風替你逼退強敵，載著你無傷脫離險境！');return}
  if(b.hp<=0){if(b.sky){b.out=false;return}endBattle(false);return}
  if(b.shou>0)b.shou--;if(b.yin>0)b.yin--;
  b.turn=(b.turn||0)+1;b.mp=Math.min(b.mmp||100,b.mp+8);nextIntent();if(b.sky)return;renderBattle();syncJudBT();save();
}
