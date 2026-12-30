orgModal=function(){
  if(!S.org){
    const tried=S.flags.acadTry===year(),fee=acadFee();
    modal(`<h3>宗門・書院</h3><p>你現在是<b class="gold">散修</b>${S.flags.traitor===1?`，也是<span class="warn">${trN()}的叛徒</span>`:''}${S.flags.evil?'，身染邪氣':''}${S.flags.alumni?'，天衍書院結業':''}。</p>
    <p class="small">一次只能加入一個宗門或書院。每個宗門擅長的不同，年貢也不同；邪教修煉快，但傷天害理，正道從此不收。</p>
    <h4>天衍書院・書院</h4><ul class="items"><li><div><b>天衍書院</b><small>${ACADINFO.intro}<br>擅長：${ACADINFO.good}<br>優勢：${ACADINFO.pros}<br>劣勢：${ACADINFO.cons}<br>學費：${S.realm<1?`需${rn(1)}期・`+ACAD_FEE[1]:fmtStones(fee)}靈石，或考入學院試（把握${acadExamP()}%・每年一次）</small></div></li></ul>
    <div class="seg"><button data-m="ojoin" data-id="acad" ${S.realm>=1&&S.stones>=fee?'':'disabled'}>繳學費入學</button><button data-m="oexam" ${S.realm>=1&&!tried?'':'disabled'}>${tried?'今年已考過':'參加院試'}</button></div>
    ${S.flags.sectInvite&&!S.flags.traitor&&!S.flags.evil?'<div class="pick"><button data-m="ojoin" data-id="guest"><b>以客卿長老身分入青雲宗</b><small>不必繳貢獻，洞府修煉+30%；不能晉升</small></button></div>':''}
    <h4>正道宗門</h4><ul class="items">${Object.keys(SECTS).filter(k=>!skyUpperSect(k)).filter(k=>!SECTS[k].evil).map(k=>sectCard(k,1)).join('')}</ul>
    <h4>邪教</h4><ul class="items">${Object.keys(SECTS).filter(k=>!skyUpperSect(k)).filter(k=>SECTS[k].evil).map(k=>sectCard(k,1)).join('')}</ul>
    <div class="row"><button class="go" data-m="close">關閉</button></div>`);
    return;
  }
  const cur=orgCur(),c=S.org.c,yr=year();
  const nx=year()%10<=5&&S.org.dbY!==year()?year()-year()%10+5:year()-year()%10+15;
  const db=dabiCan()?`<button data-m="odabi"><b>${inSect()?'宗門大比':'書院大賽'}</b><small>今年舉行・一個月・三輪比試</small></button>`:`<button disabled><b>${inSect()?'宗門大比':'書院大賽'}</b><small>每十年一次，下次在九霄曆${nx}年</small></button>`;
  const cave=`<h4>洞府修煉</h4><p class="small">你在${caveName()}閉關，修煉+${caveB()}%${caveCalm()<1?'，心境下降減半':''}。主畫面的閉關也在這裡。</p><div class="seg"><button data-m="ocave" data-id="1">閉關一月</button><button data-m="ocave" data-id="12">閉關一年</button><button data-m="ocave" data-id="120">閉關十年</button></div>`;
  if(inAcad()){
    const y=Math.floor((S.m-S.org.m0)/12)+1;
    modal(`<h3>天衍書院</h3>
    <p>第 ${y} 年・院值 <b class="gold">${c}</b>・累計獲得 ${S.org.earned||0}</p>
    <div class="pick"><button data-m="ointro"><b>書院介紹</b><small>擅長、優劣、學制</small></button><button data-m="ocavem"><b>洞府閉關</b><small>${caveName()}・修煉+${caveB()}%・閉關、加成與閉關時會發生的事</small></button></div>
    <h4>講堂聽講（一個月）</h4><div class="seg"><button data-m="olec" data-id="alch">丹道</button><button data-m="olec" data-id="tal">符道</button><button data-m="olec" data-id="qi">器道</button><button data-m="olec" data-id="zhen">陣道</button></div>
    <div class="pick"><button data-m="otask"><b>委託清單</b><small>列出難度與獎勵，點進去看詳情</small></button>
    <button data-m="oexam" ${S.org.exY===yr?'disabled':''}><b>院試</b><small>${S.org.exY===yr?'今年已考過':`一個月・每年一次・把握${examP()}%`}</small></button>
    <button data-m="oturn"><b>上繳所得</b><small>材料換院值・不耗時間</small></button><button data-m="oshop"><b>院值殿</b><small>功法、丹藥、符紙、礦材</small></button>${db}
    <button data-m="oleave"><b>退學</b><small>院值清零，不受追究</small></button></div><div class="row"><button class="go" data-m="close">關閉</button></div>`);
    return;
  }
  const s=SECTS[sid0()],r=S.org.r,q=quota(),left=12-S.m%12;
  let pr='';
  if(!S.org.guest&&r+1<SRANK.length){const n=r+1,need=[];if(!rankOk(n))need.push(rankReq(n));if(c<promoCost(n))need.push(`${promoCost(n)}貢獻（帳上${c}）`);if(n===3&&(S.org.best||0)<2)need.push('大比前三');pr=`<button data-m="opromo" ${need.length?'disabled':''}><b>晉為${SRANK[n]}</b><small>${need.length?`還需：${need.join('、')}`:`花費${promoCost(n)}貢獻・洞府修煉+${SCAVE[n]+(s.cave||0)}%`}</small></button>`}
  const mc=masterCrisis(),mcBtn=mc?`<button data-m="omcrisis" style="border-color:var(--red,#e06c75)"><b style="color:var(--red,#e06c75)">【緊急】師尊遇劫・速往救援（剩 ${Math.max(1,mc.dl-S.m)} 個月）</b><small>${MASTER_CRISIS[mc.sid]?.title||'師尊危殆'}・逾期未救恐將隕落</small></button>`:'';
  const ms=mc?`<button disabled><b>上峰請師父指點</b><small>師尊遇劫中，請先前往救援</small></button>`:masterDead()?`<button disabled><b>師尊已仙逝</b><small>無法再請教</small></button>`:hasMaster()?`<button data-m="omaster" ${S.org.mY===yr?'disabled':''}><b>上峰請師父指點</b><small>${S.org.mY===yr?'今年已請教過':'一個月・每年一次'}</small></button>`:'';
  modal(`<h3>${s.n}</h3>
  <h4>你的狀況</h4><p class="small">${rankName()}・貢獻帳上 <b class="gold">${c}</b>・累計獲得 ${S.org.earned||0}${!q&&inSect()&&S.org.r>=2?'<br>年貢：<span class="gold">核心弟子以上免繳</span>。':''}${q?`<br>年貢：今年應繳 ${q}${duesNote()?`（${duesNote()}）`:''}，已繳 <b class="gold">${S.org.paid||0}</b>，年底自動從帳上扣繳（還有 ${left} 個月）。帳上不夠時，執事堂會提前三個月提醒，閉關中也會把你叫醒。<br>累計已繳年貢 ${S.org.paidAll||0}`:''}${S.org.strike?'<br><span class="warn">已被記過一次，今年再繳不足就會被降級。</span>':''}</p>
  <div class="pick">
    ${mcBtn}<button data-m="ointro"><b>宗門介紹</b><small>擅長、優劣、${S.org.guest?'客卿待遇':'職位與晉升表'}</small></button>
    <button data-m="ocavem"><b>洞府閉關</b><small>${caveName()}・修煉+${caveB()}%${sectRootB()?`・靈脈+${sectRootB()}%`:''}・閉關、加成、閉關報備</small></button>
    <button data-m="otask"><b>任務清單</b><small>列出難度、貢獻與獎勵，點進去看詳情・可組隊</small></button>
    <button data-m="oturn"><b>上繳所得</b><small>材料換貢獻・不耗時間</small></button>
    ${q?`<button data-m="opay" ${duesLeft()&&c?'':'disabled'}><b>提前繳納年貢</b><small>${duesLeft()?`今年${duesTxt()}（${duesWhy()}）`:'今年的年貢已經繳清'}</small></button>`:''}
    <button data-m="oshop"><b>貢獻堂</b><small>丹藥、功法、法寶、材料</small></button>
    ${ms}${pr}${db}
    <button data-m="oleave"><b>離開${s.n}</b><small>${S.org.guest?'客卿可以自由離去':r<=1?'可以退宗，也可以叛逃':'核心以上不准退宗，只能叛逃'}</small></button>
  </div><div class="row"><button class="go" data-m="close">關閉</button></div>`);
};
