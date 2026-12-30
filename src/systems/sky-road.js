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
  const map={'百草谷':'靈海藥洲','黑霧山脈':'雲城西山','萬妖嶺':'深淵獸嶺','古修遺跡':'遺府舊殿','清河渡口':'天舟渡口','邊城荒村':'戰場邊村','青石村':'寒川古鎮'};
  return TNB(text,id).replace(/百草谷|黑霧山脈|萬妖嶺|古修遺跡|清河渡口|邊城荒村|青石村/g,x=>place===6?'寒川舊道':map[x])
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
  return {title:TNP[id].n,text:skyAdapt(block.desc,id,p),choices,last:n===data.length-1}
}
function skyStart(p){
  const j=skyJ(),track=j.tracks[p],step=skyPace(),list=skySeries[S.sky.at][p];
  const pos=(step-skyOpenAt[p])*3;
  const used=id=>j.seen[id]||S.sky.hold[0]?.tn?.[id]?.s||S.sky.hold[0]?.tn?.[id]?.x;
  const next=id=>skySources[id]?.[S.tn?.[id]?.s||0];
  const later=track.later??=[];
  if(track.open&&next(track.open)?.r>skyRank()){
    later.push(track.open);delete track.open
  }
  if(!track.open){
    const due=later.findIndex(x=>!used(x)&&next(x)?.r<=skyRank()&&S.m>=S.tn[x].m+next(x).gap);
    if(due!==-1)track.open=later.splice(due,1)[0]
  }
  let id=track.open;
  if(!id&&track.turn<3){
    id=[...list.slice(pos,pos+3),...list.slice((12-skyOpenAt[p])*3).filter(x=>!skySources[x]||skySources[x][0].r<=skyRank())].find(x=>!used(x)&&!later.includes(x));
    if(id){track.open=id;track.turn++}
  }
  if(id){
    const n=S.tn?.[id]?.s||0,next=skySources[id]?.[n];
    if(next&&n&&(next.r>S.realm||S.m<S.tn[id].m+next.gap)){
      const wait=Math.max(0,S.tn[id].m+next.gap-S.m);
      return skyDone('約定在'+rn(next.r||S.realm)+'後再會。'+(wait?'還需 '+wait+' 個月。':'')+'沿途採得'+skyGive(p%2),skyBook().lands[p])
    }
    j.card={id,p,n}
  }else{
    const card=skyOne(p,step);
    if(!card)return skyDone('熟人都已散去，只採到'+skyGive(p%2,2)+'。',skyBook().lands[p]);
    j.card=card;track.turn=(Math.max(3,track.turn)+1)%6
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
  return `<h2>${skyBook().lands[c.p]} · ${esc(e.title)}</h2>${s?.h?.length?'<p>上回　'+esc(s.h.at(-1))+'</p>':''}<p>${esc(e.text)}</p>${e.choices.map(([name],i)=>skyBtn('answer:'+i,name)).join('')}${skyBtn('answer:-1','婉辭離開 · 結束本事')}`
}
function skyAnswer(i){
  const j=skyJ(),c=j.card;if(!c||j.seen[c.id])return;
  const e=skyEntry(c),row=e.choices[i],track=j.tracks[c.p];
  if(i!==-1&&!row)return;
  const [label,out,fx]=row||['婉辭','你說明去意，與眾人告別。','stop'];
  const end=e.last||/\bstop\b/.test(fx);
  if(c.slot==null){
    const st=tns(c.id);if(!c.n)st.began=S.m;
    for(const m of fx.matchAll(/set:(\w+)/g))st.f+=m[1];
    st.h.push(out);st.m=S.m;st.s=c.n+1;if(end){st.x=1;delete track.open}
  }
  let reward='';
  if(end)j.seen[c.id]=1;
  if(c.slot!=null){
    j.seen['one-'+c.p+'-'+c.step+'-'+c.slot]=1;
    (S.sky.scenes??={})[c.id.startsWith('one-')?'old-'+((c.step*3+c.p+c.slot)%12):c.id]=1
  }
  if(i!==-1){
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
  delete j.card;
  skyDone(e.title+' · '+label+'　'+out+reward,skyBook().lands[c.p])
}
