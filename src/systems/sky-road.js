// Original episode identity and selected flags survive the geographical adaptation.
const skySeries={1:[["jx_s011","jx_v09","jx_v10","jx_v11","jx_vp402","jx_vp403","jx_vp405","jx_vp407","jx_vp408","jx_vp410","jx_vp411","jx_vp412","jx_vp414","jx_vp416","jx_s014","jx_v12","jx_v13","jx_vp508","jx_vp509","jx_vp510","jx_vp511","jx_vp512","jx_vp513","jx_vp514","jx_vp515","jx_vp516","jx_vp5B04_1","jx_vp5B04_4","jx_s015","jx_s016","jx_v14","jx_v15","jx_v16","jx_vp602","jx_vp603","jx_vp605","jx_vp607","jx_vp610","jx_vp613","jx_vp616"],["nt_ruin_g045","nt_ruin_c09","nt_ruin_c10","nt_ruin_401","nt_ruin_403","nt_ruin_404","nt_ruin_405","nt_ruin_407","nt_ruin_408","nt_ruin_409","nt_ruin_411","nt_ruin_415","nt_ruin_416","nt_ruin_g049","nt_ruin_c11","nt_ruin_c12","nt_ruin_c13","nt_ruin_508","nt_ruin_509","nt_ruin_510","nt_ruin_511","nt_ruin_512","nt_ruin_513","nt_ruin_514","nt_ruin_516","nt_ruin_mB16_2","nt_ruin_g051","nt_ruin_g052","nt_ruin_c14","nt_ruin_c15","nt_ruin_c16","nt_ruin_602","nt_ruin_604","nt_ruin_606"],["nt_north_s51","nt_north_s53","nt_north_s55","nt_north_s57","nt_north_s58","nt_north_s60","nt_north_s61","nt_north_s63","nt_north_g165","nt_north_b02","nt_north_s68","nt_north_s72","nt_north_s73","nt_north_s76","nt_north_s78","nt_north_s79","nt_north_g172","nt_north_g173","nt_north_g174","nt_north_g175","nt_north_b03","nt_north_s65","nt_north_s77","nt_north_m911","nt_north_s83","nt_north_s84","nt_north_s88","nt_north_s90","nt_north_s92","nt_north_s96","nt_north_g176"],["nt_beast_g062","nt_beast_d01","nt_beast_d02","nt_beast_d03","nt_beast_404","nt_beast_405","nt_beast_406","nt_beast_408","nt_beast_409","nt_beast_411","nt_beast_412","nt_beast_414","nt_beast_416","nt_beast_m741","nt_beast_g066","nt_beast_g067","nt_beast_d04","nt_beast_508","nt_beast_509","nt_beast_510","nt_beast_511","nt_beast_512","nt_beast_513","nt_beast_514","nt_beast_515","nt_beast_516","nt_beast_m761","nt_beast_g069","nt_beast_g070","nt_beast_g071","nt_beast_d05","nt_beast_d06","nt_beast_602","nt_beast_603","nt_beast_604"],["nt_mist_g028","nt_mist_b07","nt_mist_b08","nt_mist_b09","nt_mist_402","nt_mist_403","nt_mist_404","nt_mist_405","nt_mist_408","nt_mist_409","nt_mist_411","nt_mist_415","nt_mist_mB09_3","nt_mist_g031","nt_mist_g032","nt_mist_b10","nt_mist_b11","nt_mist_b12","nt_mist_508","nt_mist_509","nt_mist_510","nt_mist_511","nt_mist_512","nt_mist_513","nt_mist_514","nt_mist_516","nt_mist_mB10_1","nt_mist_mB10_2","nt_mist_g033","nt_mist_g034","nt_mist_b13","nt_mist_b14","nt_mist_b15","nt_mist_601","nt_mist_603","nt_mist_604","nt_mist_605","nt_mist_607","nt_mist_609","nt_mist_614","nt_mist_616"],["jx_s120","jx_e02","jx_ep402","jx_ep403","jx_ep404","jx_ep405","jx_ep407","jx_ep408","jx_ep409","jx_ep411","jx_ep413","jx_ep414","jx_s125","jx_s126","jx_s127","jx_s128","jx_s129","jx_e03","jx_ep501","jx_ep513","jx_ep515","jx_ep516","jx_ep5B31_1","jx_ep5B31_2","jx_ep5B31_3","jx_ep512","jx_s130","jx_s131","jx_s132","jx_s133","jx_s134","jx_s135","jx_ep602","jx_ep604","jx_ep605","jx_ep609","jx_ep610","jx_ep616"],["nt_ruin_616","nt_ruin_613","nt_ruin_611","nt_ruin_610","nt_ruin_609","nt_north_g181","nt_north_g180","nt_north_g179","nt_north_g178","nt_north_g177","nt_beast_616","nt_beast_615","nt_beast_614","nt_beast_609","nt_beast_606"]]};
const skyIncidents=[
 ['漏記的夜工','夜裡有人換了斷索，工榜上卻只登著白班的名。','核對燈油簿，補記夜工','你查出是兩個輪班的學徒。領工當眾補足了工錢。','親自再試一遍繩索','你找出另一股鬆線，替來往的人封住險處。'],
 ['藥箱','急救箱的封條完好，裡面卻只剩幾粒砂。','沿途詢問傷員','昨日救下的一行人帶著收條回來作證。','教人另備止血散','眾人照著藥方分工，入夜便補滿了一箱。'],
 ['逆風燈','兩盞引路燈迎風亮起，分別指向相反的路。','升上高處察看','你在背風處找到迷路的巡隊，把他們領回來。','按今夜風向調正燈罩','兩路的影子終於相合，挑擔的人順利通過。'],
 ['封井','一口新井剛封起，井壁裡便有敲門聲。','用繩索放下燈火','你看清了卡住的汲水輪，拆掉一根歪軸，井下安靜了。','沿著回聲找人','你在側洞救出了跟著水道誤入的匠人。'],
 ['借印','兩隊人都持有真令，領隊卻都說對方是冒名的。','請兩人拼起印角','原來同一趟差事分了兩路，你替他們對清了出發時辰。','暫緩放行，請來發令人','發令人帶來遲到的附頁，兩隊這才各走各的路。'],
 ['陌生口音','求援的話被誤聽成了叫陣，守衛已拔刀。','請來行商做譯人','你們救回一支迷途的商隊，守衛收刀賠禮。','先遞出水囊','對方接過水，伸指在沙上畫出被困同伴的位置。'],
 ['輕秤','收貨的秤每到正午便少半斤，送貨人不肯再來。','把秤移到陰涼處','你找出受熱彎曲的秤桿，雙方同意重新過秤。','另取石砝碼核重','你讓買賣雙方各留一份尺碼，免得再起爭執。'],
 ['禁鼓','一名小徒拍響了多年無人敢敲的警鼓。','循他的手勢找去','你攔住一輛失控的車，師父再沒罰他。','按令疏散眾人','斷樑砸在空地，沒有人受傷。'],
 ['無字信','信封遇水褪色，送信人記得收件人姓氏，卻忘了門牌。','請鄰人認紙','紙上有特製的細紋，裁紙匠親自領路。','用斜光察看筆痕','你辨出地址，讓送信人自己去敲門。'],
 ['霜鎖','滿載的庫房結了厚霜，等糧的人擠滿階下。','烘暖鎖芯','鎖開了，你們趁再度結冰前把糧食運了出去。','從天窗傳出糧袋','你讓人排成長列，第一鍋粥趕在天黑前煮好了。'],
 ['讓渡','僅剩一個空位，醫者與帶藥人誰也不肯先走。','把藥交醫者隨身攜帶','藥與醫者同時抵達，帶藥人安心等下一班。','留下照看病人','兩人另尋小路搬藥，你守到了他們趕回。'],
 ['落款','功德碑上刻著出錢人的名字，救人的繩工只剩一個姓。','找來當日記錄','你們對過值守簿，補刻了整隊人的姓名。','讓繩工自己落款','他只刻了繩結的打法，說過路人學會就值了。']
];
function skyAdapt(text,id,place){
  const local=[
    [/百草谷|藥谷/g,'藥洲谷'],[/古修遺跡|遺跡/g,'遺府'],[/邊城荒村|邊城/g,'舊戍城'],
    [/萬妖嶺/g,'裂谷獸嶺'],[/黑霧山脈|黑霧山/g,'浮雲西山'],[/清河渡口|清河/g,'雲河'],
    [/古修遺跡|遺跡|萬妖嶺|邊城/g,'寒川北嶺']
  ][place];
  const t=TNB(text,id).replace(...local).replace(/。{2,}/g,'。');
  if(place===0)return t.replace('你才搭上他的腕','藥洲谷的醫師能替病人分擔痛楚。今日輪到他求診。你才搭上他的腕').replace('三個徒弟各自捧來','老丹師病逝，醫館為了傳承起了爭執。三個徒弟各自捧來').replace('竹尖戳破墳牆','藥洲人正為祖墳旁的一席空地爭執。竹尖戳破墳牆');
  if(id==='nt_ruin_404')return t.replace('讓元嬰進陣','將自己的元嬰送入陣中');
  if(place===4)return t.replace('浮雲西山渡口','浮雲仙城西麓的渡口').replace('浮雲西山礦','浮雲城西的靈礦');
  if(id==='jx_s120')return t.replace('老縴夫張嘴','渡界天舟停在雲河急彎，船幫正合力拉纜。老縴夫張嘴').replace('她走以後','領唱的阿棠離開船幫以後').replace('舊錄裡還留著她的聲音，請你替她改一句。','你循舊錄找到當年領唱的阿棠。她如今在渡口的繩坊教徒弟打結。聽完那段錄音，她放下麻繩，想請你替她改一句。');
  if(place===5)return t.replace('雲河的橋','天舟停泊處的浮橋').replace('雲河船廠','天舟外港的船廠').replace('雲河漲水','天舟經過雲河汛區');
  return t
}
function skySource(id,p,n){
  const data=skySources[id];
  if(!data)return skyNineStory(id,p,n);
  const block=data[n],st=S.tn?.[id],choices=[];
  for(const line of block.lines){
    const [,req,rest]=line.match(/^C(?:\[([^\]]+)\])? (.*)/)||[];
    if(!rest)continue;
    const f=st?.f||'';
    if(req&&req.split(',').some(q=>q.startsWith('!')?f.includes(q.slice(1)):!f.includes(q)))continue;
    const [label,out,fx='']=tnSplit(rest);
    choices.push([skyAdapt(label,id,p),skyAdapt(out,id,p),fx])
  }
  return {title:skyAdapt(TNP[id]?.n||block.title,id,p),text:skyAdapt(block.desc,id,p),choices,last:n===data.length-1}
}
// One owner per migrated story. Keep the original clock, flags and history.
// This also upgrades saves that had already crossed before routing was introduced.
function skyInherit(active,g){
  if(!g?.top)return;
  const home=g.at===0?active:g.hold[0],upper=g.at===1?active:g.hold[1];
  if(!upper?.journey||!home)return;
  if(!g.sealed){
    earthSeal(home);g.sealed=1;
    g.abyss=home.flags?.jyEnd||active.world?.jy?.ending||'watch';
    home.flags??={};home.flags.jyNoTide=1;
    if(home.mo)home.mo.on=0
  }
  if(!g.lawMoved){
    const states=[active,...Object.values(g.hold)];
    const law={};
    for(const d of states)for(const key of LAWK){
      const lv=d.law?.[key];
      if(lv>0)law[key]=Math.max(law[key]||0,lv)
    }
    g.law=law;g.lawMoved=1
  }
  if(g.at&&active.law)for(const k of LAWK){
    if(active.law[k])g.law[k]=Math.max(g.law[k]||0,active.law[k])
  }
  if(g.at)active.law=g.law;
  if(g.transferred)return;
  const j=upper.journey;
  g.routed??={};upper.tn??={};
  for(const [p,list] of skySeries[1].entries())for(const id of list){
    const old=home.tn?.[id],now=upper.tn[id];
    if(!old?.s&&!now?.s&&!old?.x)continue;
    g.routed[id]=1;
    if(old?.x||home.storyCompleted?.[id]!=null||now?.x||j.seen[id]){j.seen[id]=1;continue}
    if(old?.s){
      if(!now||old.s>now.s)upper.tn[id]=old;
      delete home.tn[id];
      for(const t of Object.values(home.evT||{}))if(t.thread===id)delete t.thread;
      if(home.stLast?.[0]===id)delete home.stLast
    }
    const st=upper.tn[id];
    if(!st?.s||st.s>=skySources[id].length)continue;
    const tr=j.tracks[p]??={turn:0};
    if(tr.open!==id&&!(tr.later??=[]).includes(id))tr.later.push(id);
    if(old?.s)st.detached=1
  }
  g.transferred=1
}
// Old draws already advanced the counter. The third pending single wrapped to 0.
function skyTrack(p){
  const j=skyJ(),t=j.tracks[p]??={turn:0};
  t.later??=[];
  if(t.byEnd)return t;
  const card=j.card?.p===p?j.card:null,phase=t.turn||0;
  if(card?.slot!=null)t.turn=phase===0?5:Math.max(3,phase-1);
  else if(phase===4||phase===5)t.turn=phase;
  else{
    // Test.123 inserted tn records on first answer. Only look at this round's
    // openings, excluding an unanswered first card. Never count an older win.
    const list=new Set(skySeries[S.sky.at][p]),pending=card&&!card.n?1:0;
    const opened=Object.entries(S.tn||{}).filter(([id,s])=>list.has(id)&&s?.s&&Number.isFinite(s.began)&&!s.detached)
      .sort((a,b)=>a[1].began-b[1].began);
    t.turn=0;
    for(const [id,s] of opened.slice(Math.max(0,opened.length-phase+pending))){
      const src=skySources[id],size=src?.length||3;
      if(t.later.includes(id)||src?.some(x=>x.r>src[0].r)){
        if(!s.x)s.detached=1;
        continue
      }
      if(!s.x){
        if(t.open===id)s.openRank??=skyRank();
        continue
      }
      if(j.seen[id]&&s.s===size&&s.h?.length===size&&s.h.at(-1)&&
        s.h.at(-1)!=='你說明去意，與眾人告別。'&&s.m>=s.began){
        s.counted=1;t.turn++
      }
    }
  }
  for(const id of t.later)if(S.tn?.[id])S.tn[id].detached=1;
  t.byEnd=1;
  return t
}
function skyStart(p){
  const j=skyJ(),track=skyTrack(p),step=skyPace(),list=skySeries[S.sky.at][p];
  if(j.card)return;
  const pos=(step-skyOpenAt[p])*3;
  const used=id=>j.seen[id]||S.tn?.[id]?.x||S.sky.hold[0]?.tn?.[id]?.x||S.sky.hold[0]?.storyCompleted?.[id]!=null;
  const next=id=>skySources[id]?.[S.tn?.[id]?.s||0];
  const later=track.later;
  const ready=id=>!used(id)&&(next(id)?.r||0)<=skyRank()&&S.m>=(S.tn?.[id]?.m??-999)+(next(id)?.gap||0);
  if(track.open&&used(track.open))delete track.open;
  if(track.open&&next(track.open)?.r>skyRank()){
    if(!later.includes(track.open))later.push(track.open);
    S.tn[track.open].detached=1;delete track.open
  }
  if(track.open&&S.tn?.[track.open]?.openRank<skyRank())S.tn[track.open].detached=1;
  const due=later.findIndex(ready);
  if(due!==-1&&(!track.open||!ready(track.open))){
    const id=later.splice(due,1)[0];
    if(track.open)later.push(track.open);
    track.open=id
  }
  let id=track.open;
  if(!id&&track.turn<3){
    const pool=[...list.slice(pos,pos+3),...list.slice((12-skyOpenAt[p])*3)];
    id=pool.find(x=>!used(x)&&!S.tn?.[x]?.s&&!later.includes(x)&&(next(x)?.r||0)<=skyRank());
    if(id)track.open=id
  }
  if(id){
    const n=S.tn?.[id]?.s||0,b=next(id);
    if(n&&!ready(id)){
      const wait=Math.max(0,S.tn[id].m+(b?.gap||0)-S.m);
      return skyDone('尚未到約定之日。還需 '+wait+' 個月。沿途採得'+skyGive(p%2),skyBook().lands[p])
    }
    j.card={id,p,n}
  }else{
    const card=track.turn>=3&&skyOne(p,step);
    if(!card)return skyDone('附近暫時沒有新的委託。沿途採得'+skyGive(p%2,2)+'。',skyBook().lands[p]);
    j.card=card
  }
  skyCommit();skyHome()
}

function skyOne(p,step){
  const j=skyJ(),rows=skyScenes[S.sky.at][p],n=step-skyOpenAt[p],offset=n*3;
  const seen=S.sky.scenes??={};
  // test.119/120 used twelve shared plots. Archive all old keys and retain in-flight cards.
  if(!S.sky.mapped){
    for(const d of [S,...Object.values(S.sky.hold)]){
      for(const key of Object.keys(d.journey?.seen||{})){
        const m=key.match(/^one-(\d+)-(\d+)-(\d+)$/);
        if(m)seen['old-'+((+m[2]*3+ +m[1]+ +m[3])%12)]=1
      }
    }
    S.sky.mapped=1
  }
  const slot=[0,1,2,3,4,5].find(x=>!j.seen['one-'+p+'-'+step+'-'+x]);
  if(slot==null)return null;
  const row=[...(slot<3?rows.slice(offset,offset+3):[]),...rows.slice(-3)].find(([id])=>!seen[id]&&!j.seen[id]);
  if(!row)return null;
  const id=row[0];
  return {id,p,n:0,slot,step}
}
function skyEntry(c){
  if(c.slot==null)return skySource(c.id,c.p,c.n);
  const b=skyBook(),site=b.sites[c.p].split(' ')[Math.floor(c.step/4)*2+(c.slot===2?1:0)];
  const old=c.id.startsWith('one-');
  const row=old?skyIncidents[(c.step*3+c.p+c.slot)%skyIncidents.length]:
    skyScenes[S.sky.at][c.p].find(x=>x[0]===c.id).slice(1);
  return {title:old?site+' · '+row[0]:row[0],text:old?b.folk[c.p]+'帶你到'+site+'。'+row[1]:row[1],choices:[[row[2],row[3],'fame+1'],[row[4],row[5],'xj+3']],last:true}
}
function skyEncounter(){
  const c=skyJ().card,e=skyEntry(c),s=S.tn?.[c.id];
  const prior=s?.h?.length?skyAdapt(s.h.at(-1),c.id,c.p):'';
  return hallScene(c)+`<h2>${skyBook().lands[c.p]} · ${esc(e.title)}</h2>${prior&&!e.text.includes(prior)?'<p>上回　'+esc(prior)+'</p>':''}<p>${esc(e.text)}</p>${e.choices.map(([name],i)=>skyBtn('answer:'+i,name)).join('')}${skyBtn('answer:-1','婉辭離開 · 結束本事')}`
}
function skyAnswer(i){
  const j=skyJ(),c=j.card;if(!c||j.seen[c.id])return;
  const e=skyEntry(c),row=e.choices[i],track=skyTrack(c.p);
  if(i!==-1&&!row)return;
  const [label,out,fx]=row||['婉辭','你說明去意，與眾人告別。','stop'];
  const end=e.last||/\bstop\b/.test(fx);
  if(c.slot==null){
    const st=tns(c.id);st.h??=[];st.f??='';
    if(!c.n){st.began=S.m;st.openRank=skyRank()}
    if(end&&e.last&&!/\bstop\b/.test(fx)&&i!==-1&&!st.detached&&st.openRank===skyRank()&&track.turn<3){
      track.turn++;st.counted=1
    }
    for(const m of fx.matchAll(/set:(\w+)/g))st.f+=m[1];
    st.action=label;st.h.push(out);st.m=S.m;st.s=c.n+1;if(end){st.x=1;delete track.open}
  }
  let reward='';
  if(end)j.seen[c.id]=1;
  if(c.slot!=null){
    if(track.turn>=3&&i!==-1)track.turn=(track.turn+1)%6;
    j.seen['one-'+c.p+'-'+c.step+'-'+c.slot]=1;
    (S.sky.scenes??={})[c.id.startsWith('one-')?'old-'+((c.step*3+c.p+c.slot)%12):c.id]=1
  }
  if(i!==-1){
    if(!/\bstop\b/.test(fx))hallCheck(c.p,'visit');
    for(const [,type,v] of fx.matchAll(/\b(pct|xj|fame|karma)([+-]?\d+)/g)){
      if(type==='pct')skyXP(+v);
      else if(type==='xj')S.xj=clamp(S.xj+(+v),0,100);
      else S[type]=(S[type]||0)+(+v)
    }
    const herbs=fx.match(/\bi:(?:sd_herb|sd_lotus|lotus)(?:\*(\d+))?\b/);
    if(herbs)reward='　收入當地藥材：'+skyGive(0,Number(herbs[1]||1))+'。';
    if(!herbs&&end&&!/^(?:離開|婉拒|拒絕|繞開|不理|轉身離|不插手|不去管|不管)/.test(label)&&!/\bstop\b/.test(fx)){
      j.trust[c.p]=(j.trust[c.p]||0)+1;
      reward='　'+skyBook().folk[c.p]+'送來'+skyGive(c.p%2)+'。';
      if(j.trust[c.p]===3)reward+='熟識後又得'+skyGive(2)+'。'
    }
  }
  hallFile(c,i,label,end);
  delete j.card;
  skyDone(e.title+' · '+label+'　'+out+reward,skyBook().lands[c.p])
}

// Local reserve lines, eligible only after the area's on-stage stories.
function skyReserve(p,r,id,title,...chapters){
 skySeries[1][p].push(id);
 skySources[id]=chapters.map((row,n)=>{
  const [desc,a,ao,b,bo]=row.split('|');
  return {title,r,gap:n?1:0,desc,lines:['C '+a+'|'+ao+'|'+(n===2?'xj+3':'set:'+('ac'[n])),'C '+b+'|'+bo+'|'+(n===2?'fame+2':'set:'+('bd'[n]))]}
 })
}
skyReserve(0,4,'tide_mend','撈月網',
 '沉星靈海退潮時，海女阿綺拿銀網撈起一片破月影。她弟弟昨晚下海，至今只傳回三聲敲擊。|試敲網墜|第三下剛落，礁底便回了一聲。|順著網上的磷光找|一道發光的腳印通往礁底。',
 '礁底的洞口長滿吸光蚌。⟦a:你敲出進洞的暗號，裡面有人答應。¦b:你在腳印盡頭拾到少年的蚌刀。⟧洞裡的空氣只夠再撐一刻。|借月光引蚌張殼|阿綺舉網，你趁機背出少年。|封住潮眼排水|你用石塞堵眼，扶著少年涉水出洞。',
 '少年說蚌群原本不在這裡。⟦c:銀網剛放低，蚌群便追著月影挪動。¦d:石塞旁的幼蚌一直往亮處爬。⟧漁戶近來都在洞口點長明燈。|勸人撤去長明燈|蚌群循月光回了外海，夜潛改由兩人結伴。|把燈移到廢鹽田|蚌在鹽田繁殖，阿綺教弟弟在岸上養珠。')
skyReserve(0,4,'tide_salt','鹽封的藥船',
 '藥船靠岸，艙門結了尺厚的鹽。押船人崔榕抱著空匣求你先救冷藏的續脈草。|烘化門縫|熱氣穿過鹽層，透出一股酒味。|從艙底潛入|你摸到一排漏酒的木桶。',
 '⟦a:崔榕聞見酒味就變了臉。¦b:崔榕認出那些桶是他的私貨。⟧酒液沖散冷陣，藥草已經萎蔫。|以元嬰分兩路補陣|兩端陣眼同時亮起，葉片重新展開。|就地切根製漿|你趕在草根變黑前榨出藥汁。',
 '⟦c:冷艙只撐得到明早。¦d:草漿離艙就會失效。⟧岸上診所和礁村都在等藥。|分裝冰囊送兩處|崔榕變賣酒桶買冰，兩邊的傷者都接上了斷脈。|請兩地醫師帶人登船|船艙臨時改成醫室，醫師教船工辨認失溫的草根。')
skyReserve(0,5,'tide_orca','幼鯨的回聲',
 '沉星靈海一頭幼鯨繞塔尖鳴，震裂了守塔人阿韶的耳骨。她在紙上寫，牠只在鐘響後哭。|讓鐘停一天|鯨伏在塔基，一直等到天亮。|用神識聽鐘底的餘音|你聽見一道低沉的應答，方向在海底。',
 '⟦a:沒有鐘聲遮掩，塔底傳出母鯨的喘息。¦b:你循著應答潛到塔下。⟧母鯨被定塔鏈勒住了左鰭。|暫時托起石塔|阿韶鬆鏈，母鯨掙出左鰭。|拆開一截鏈環|你以神識定住鯨身，從傷口抽出斷鏈。',
 '母子漸漸游遠。⟦c:懸塔還在你掌中發顫。¦d:短了一截的鐵鏈繃得筆直。⟧阿韶請你幫忙重設錨點。|打入三根淺樁|塔下空出一條鯨道，你聽清牠們道別的長鳴。|請船隊拖塔上礁|船隊合力移塔，阿韶將避鯨航道畫進新海圖。')
skyReserve(0,5,'tide_ink','墨潮裡的名字',
 '墨潮染黑了海市水井，唯獨刻有真名的木牌浮得雪白。井主秦叟認得牌上都是失蹤的採墨人。|護住木牌上的神識|微弱的神識仍在求水。|看井壁刮痕|刮痕新鮮，井下不久前有人爬過。',
 '⟦a:你循神識探到暗渠。¦b:你沿刮痕摸到暗渠。⟧三名採墨人在氣泡裡熬了半月，墨妖守在出口舔食牌上的字。|拿自己的化名引開牠|墨妖追著假字游走，秦叟拉出三人。|把名字改刻在石上|字沉入井底，墨妖追去，三人得以脫險。',
 '⟦c:墨妖發現上當，沿水脈追進海市。¦d:石上真名只剩最後一筆，失主開始忘事。⟧秦叟找來一本廢字帖。|以神識演化萬字|墨妖吃飽後吐還舊字，井水重新清澈。|教全市孩童臨帖餵墨妖|墨妖改在學堂收殘紙，採墨人也找回了名字。')
skyReserve(1,4,'ruin_pulley','吊在雲下的廚房',
 '懸空遺府的廚房卡在升降索中段。掌勺的石偶托著滾湯，身後擠著三個來送菜的孩子。|拉住主索|主索在掌中飛快褪成細絲。|搭飛劍接人|孩子先上了劍，石偶卻與地板焊死。',
 '⟦a:你以靈力續上斷絲，孩子們趁機爬上平台。¦b:孩子們落地後喊你救回教他們做飯的師父。⟧石偶說，湯鍋一涼，整間屋子就會掉下去。|接管灶火|你以丹火托住灶底，屋子慢慢升起。|把湯倒入機房的汽輪|蒸汽推動絞盤，廚房回到了原層。',
 '⟦c:灶下原來刻著一座浮空陣。¦d:汽輪轉起後露出壓在下面的陣圖。⟧石偶生怕再失手，想拆掉灶。|替灶另加懸浮陣眼|兩陣輪值，石偶終於能放心熄火。|把廚房落在實岩上|孩子們鋪好石階，以後送菜再也不用攀索。')
skyReserve(1,4,'ruin_skein','一匹有門的緞',
 '懸空遺府的織房裡，織工桑柏隔著緞面拍門。他的徒弟拔掉織梭後，師父便困進了織物。|檢查經線|每隔七根就有一根細線通向師父的袖口。|讓徒弟重穿織梭|梭尖穿過緞面，在師父袖口露出一角。',
 '⟦a:你輕拉那根細線，桑柏的手探出了緞面。¦b:桑柏一把握住梭尖。⟧要拉人出來，還得有人撐住門框。|用劍鞘撐門|師徒隔著劍鞘牽手，桑柏翻身落地。|用兩臂撐住經線|線勒入掌心時，徒弟終於背出師父。',
 '⟦c:劍鞘被留在了緞裡。¦d:你手上的勒痕與緞上門框一般大小。⟧桑柏發現這是遺府舊時運送傷員的通道。|拆線取回陣紋|你記下能讓傷員平躺穿行的織法。|留門加一條回程索|師徒輪流試過來回，才把門交到醫館。')
skyReserve(1,5,'ruin_spring','替人呼吸的風箱',
 '懸空遺府有座廢爐，每開一次風箱，附近修士就得屏息。修爐的青梧昏倒在拉桿旁。|神識探肺|她的呼吸被一道細風牽往爐底。|封住進氣口|風轉從爐底滲入，青梧短暫醒來。',
 '⟦a:你循著細風拆開爐磚。¦b:青梧指給你看爐磚的活扣。⟧一具沒有肺的木傀正在爐底換氣，胸口還裝著青梧幼時做的簧片。|把簧片改接風車|木傀借高空長風開口喊了聲姐姐。|用空氣囊代替簧片|氣囊一鼓一癟，木傀終於鬆開青梧的手。',
 '⟦c:風停時木傀仍會失聲。¦d:木傀每天都需有人替它充氣。⟧青梧想讓它離開廢爐。|教它以吐納蓄風|木傀學會自己吸進第一口風。|請機房替它裝肩輪|木傀一走路便能蓄風，開始替傷者送藥。')
skyReserve(4,4,'city_sift','漏光的秤盤',
 '浮雲仙城的礦販母女爭執不下。每當女兒阿容上秤，整筐精礦就輕三斤。|換你扶秤|重量分毫不差。|讓她脫去手套|摘掉手套後秤盤恢復正常。',
 '⟦a:你接過阿容的手套，秤立刻輕了三斤。¦b:手套縫裡透出礦光。⟧她曾戴它搬過一塊浮石，石粉已滲進牛皮。|用靜電引粉|石粉在指尖結成一顆小星。|以水淘洗|一層銀粉浮上水面。',
 '⟦c:小星托得起一把鐵鏟。¦d:銀粉讓洗衣盆浮上了屋頂。⟧母女想拿這些粉補償來討差價的礦工。|做成輕身護膝|礦工負重下井時膝蓋終於不痛了。|給公秤添塊驗粉石|大家照舊帳退還差價，再沒人疑心阿容。')
skyReserve(4,4,'city_well','飛井落戶',
 '浮雲仙城兩座浮島之間懸著一口井，兩邊都來打水，誰也不認井底喊救命的修井匠。|縋繩下去|匠人的腳卡在兩塊相錯的井磚間。|喚水托人|水漫至匠人腰間，他指著腳下的磚縫。','⟦a:你在井中看見磚上兩種印記。¦b:水泡開了磚上兩層封泥。⟧兩島各刻一半引水陣，正把井拉成兩截。|同時停陣|磚縫鬆開，你拉起了修井匠。|逆轉其中一陣|兩島靠攏，匠人趁隙拔腳脫身。',
 '⟦c:水井停了，兩島的蓄池只剩半缸水。¦d:島岸已經相撞，井架吱嘎作響。⟧匠人掏出第三枚陣印。|由井本身主持陣法|井隨水脈漂移，兩邊伸出長管汲水。|讓兩島輪流掌印|修井匠領到兩份工錢，也接下逐月巡查的差事。')
skyReserve(4,5,'city_lens','給盲醫的一道光',
 '浮雲仙城的盲醫靠額間靈鏡辨毒，今早鏡上卻全是紅斑，連白水都被判為劇毒。|照看鏡中神識|紅斑排列成城河的走向。|換井水對照|城河附近的水色最深。',
 '⟦a:你沿著鏡中的河道查找。¦b:你追到上游最紅的一段。⟧河工剛種下大片朱砂蓮，花粉擾亂了鏡中的火紋。|把花粉隔在鏡外|盲醫認出水中另有微量寒毒。|以冰紋抵銷朱紅|城河深處露出一道結霜的排水口。',
 '⟦c:盲醫帶你找到寒毒的源頭。¦d:你劈開薄冰，找到了漏水的冰窖。⟧窖裡全是怕熱的救命藥。|以神識逐罈移藥|你們補好窖底，留下幾罈作解毒之用。|讓河工引支流洗毒|新渠隔開了藥窖和飲水，河工學會了用靈鏡驗水。')
skyReserve(4,5,'city_roof','屋脊上的渡劫人',
 '浮雲仙城的屋瓦接連飛上天。瓦匠陶喜蹲在屋脊發抖，他只想修屋，劫雲卻追著他跑。|觀他的氣海|他根本沒有靈根，雷引在衣領裡。|替他擋下一雷|電流沿著你的劍尖竄進他的衣領。',
 '⟦a:你挑出衣領裡的碎瓦。¦b:衣領燒穿，落下一角金瓦。⟧瓦上寫著一隻修了八百年的屋獸的名字。牠被雷嚇得鑽進了煙道。|將瓦送進煙道|屋獸叼著自己的名字爬了出來。|用神識喚牠應名|屋獸一應聲，劫雲便離開陶喜頭頂。',
 '⟦c:屋獸咬緊金瓦不敢放。¦d:屋獸伸出一隻爪試探電光。⟧牠怕整排民居陪牠遭雷。|借空中的避雷臺|你護住民宅，牠獨自接下最後一道雷。|請陶喜架設引雷脊|餘電被引到城外，屋獸化形後拜陶喜為師。')


skyReserve(0,4,'tide_breath','海底的風箱',
 '沉星靈海的珊瑚場靠岸上風箱送氣。看守阿紋攔住你，說工人都上岸了，水下卻有人按求救的節奏拉風繩。|以元嬰循風管下潛|管底有一扇緊閉的銅門，門後還有人喘氣。|按繩結傳信|繩上傳回三短一長，阿紋認出那是修管匠的回信。',
 '⟦a:阿紋聽你描述銅門，想起今天有人進去修管。¦b:阿紋帶你潛到修管匠所在的氣室。⟧海水壓死銅門，裡面的氣只夠一盞茶。|借潮力扳開門軸|你趁退潮推開銅門，把修管匠送上岸，門軸卻斷了。|讓阿紋壓風箱平衡水壓|氣室的門自行彈開，修管匠游了出來，風箱也撐裂了。',
 '⟦c:新門軸得從海市運來。¦d:風箱需要重新蒙皮。⟧修管匠攤開圖紙，指著唯一一條風管說，下次若斷在半途，連求救都來不及。|另闢直通海面的逃生井|工人輪班鑿穿礁層，井口常年繫著引路的紅繩。|教工人刻儲氣符|阿紋帶頭試過，每人腰間從此多了半個時辰的活路。')
