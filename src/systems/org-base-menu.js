function orgModal(){
  if(!S.org){
    const rk=S.realm>=3?2:S.realm>=2?1:0,fee=acadFee(),tried=S.flags.acadTry===year();
    const guestOk=S.flags.sectInvite&&!S.flags.traitor;
    modal(`<h3>宗門・書院</h3><p>你現在是<b class="gold">散修</b>${S.flags.traitor===1?'，也是<span class="warn">青雲宗的叛徒</span>':''}${S.flags.alumni?'，天衍書院結業':''}。</p>
    <p class="small">青雲宗資源最多，但每年要繳貢獻，叛宗會被追捕；天衍書院結業後來去自由；散修無拘無束，也沒人照應。</p>
    <div class="pick">
      <button data-m="ojoin" data-id="sect" ${sectOk()?'':'disabled'}><b>拜入青雲宗</b><small>${sectOk()?`入門考核一個月・入門即為${SRANK[rk]}・每年須繳貢獻${SQUOTA[rk]}`:sectWhy()}</small></button>
      ${guestOk?`<button data-m="ojoin" data-id="guest"><b>以客卿長老身分入青雲宗</b><small>不必繳貢獻，洞府修煉+30%；不能晉升，也不必應召</small></button>`:''}
      <button data-m="ojoin" data-id="acad" ${S.realm>=1&&S.stones>=fee?'':'disabled'}><b>繳學費入天衍書院</b><small>${S.realm<1?`需${rn(1)}期`:`學費${fmtStones(fee)}靈石・學制三十年`}</small></button>
      <button data-m="oexam" ${S.realm>=1&&!tried?'':'disabled'}><b>參加天衍書院入學院試</b><small>${S.realm<1?`需${rn(1)}期`:tried?'今年已考過，明年再來':`一個月・把握${acadExamP()}%・每年一次`}</small></button>
    </div><div class="row"><button class="go" data-m="close">關閉</button></div>`);
    return;
  }
  const cur=orgCur(),c=S.org.c;
  const db=dabiCan()?`<button data-m="odabi"><b>${inSect()?'宗門大比':'書院大賽'}</b><small>今年舉行・一個月・三輪比試</small></button>`:`<button disabled><b>${inSect()?'宗門大比':'書院大賽'}</b><small>每十年一次，下次在九霄曆${year()%10<=5&&S.org.dbY!==year()?year()-year()%10+5:year()-year()%10+15}年</small></button>`;
  if(inSect()){
    const r=S.org.r,q=quota(),nx=r+1,left=12-S.m%12;
    let pr='';
    if(!S.org.guest&&nx<SRANK.length){const need=[];if(!rankOk(nx))need.push(rankReq(nx));if(c<promoCost(nx))need.push(`${promoCost(nx)}貢獻`);if(nx===3&&(S.org.best||0)<2)need.push('大比前三');pr=`<button data-m="opromo" ${need.length?'disabled':''}><b>晉為${SRANK[nx]}</b><small>${need.length?`需${need.join('、')}`:`花費${promoCost(nx)}貢獻・洞府修煉+${SCAVE[nx]}%`}</small></button>`}
    const mc0=masterCrisis(),ms=mc0?`<button data-m="omcrisis" style="border-color:var(--red,#e06c75)"><b style="color:var(--red,#e06c75)">【緊急】師尊遇劫・速往救援（剩 ${Math.max(1,mc0.dl-S.m)} 個月）</b><small>${MASTER_CRISIS[mc0.sid]?.title||'師尊危殆'}・逾期未救恐將隕落</small></button>`:masterDead()?`<button disabled><b>師尊已仙逝</b><small>無法再請教</small></button>`:hasMaster()?`<button data-m="omaster" ${S.org.mY===year()?'disabled':''}><b>上峰請師父指點</b><small>${S.org.mY===year()?'今年已請教過':'一個月・每年一次・衝關與參悟把握提高'}</small></button>`:'';
    modal(`<h3>青雲宗</h3><p>${rankName()}・貢獻 <b class="gold">${c}</b></p>
    <p class="small">貢獻帳上 ${c}・洞府：${caveName()}，閉關修煉+${caveB()}%${caveCalm()<1?'，心境下降減半':''}。${q?`<br>年貢：今年應繳 ${q}${duesNote()?`（${duesNote()}）`:''}，已繳 <b class="gold">${S.org.paid||0}</b>${duesCovered()?'（今年已由預繳涵蓋）':''}，年底結算（還有 ${left} 個月）。`:S.org.r>=2?'<br>年貢：<span class="gold">核心弟子以上免繳</span>。':''}<br>累計已繳年貢 ${S.org.paidAll||0}・累計獲得貢獻 ${S.org.earned||0}<br>任務堂與上繳所得的貢獻先記在帳上（年底帳上不夠時，會以靈石補繳，每點 3 靈石），可以到執事堂繳納年貢，或在貢獻堂兌換、晉升。年底沒繳清，執事堂會從帳上代扣；帳上也不夠，就會記過。${S.org.strike?'<br><span class="warn">已被記過一次，今年再繳不足就會被降級。</span>':''}</p>
    <h4>洞府修煉</h4><p class="small">你在${caveName()}閉關，修煉+${caveB()}%${caveCalm()<1?'，心境下降減半':''}。主畫面的閉關按鈕也一樣是在這裡閉關。</p>
    <div class="seg"><button data-m="ocave" data-id="1">閉關一月</button><button data-m="ocave" data-id="12">閉關一年</button><button data-m="ocave" data-id="120">閉關十年</button></div>
    <div class="pick">
      <button data-m="otask"><b>任務堂</b><small>一個月・巡山、護送、緝捕……</small></button>
      <button data-m="oturn"><b>上繳所得</b><small>材料換貢獻・不耗時間</small></button>
      ${q?`<button data-m="opay" ${duesLeft()&&c?'':'disabled'}><b>執事堂・繳納年貢</b><small>${duesLeft()?`今年${duesTxt()}（${duesWhy()}）${S.org.r===1?'（年底前升核心也不退）':''}`:duesCovered()?'今年已由預繳涵蓋，不用再繳':'今年的年貢已經繳清'}</small></button>`:''}${(q||S.org.pre)&&S.realm>=2?`<button data-m="obao"><b>執事堂・閉關報備</b><small>${S.org.pre?`已預繳 ${S.org.pre} 年年貢，閉關不會被年貢叫醒`:rn(3)+'以上・一次預繳多年年貢，安心長閉'}</small></button>`:''}
      <button data-m="oshop"><b>貢獻堂</b><small>丹藥、功法、法寶</small></button>
      ${ms}${pr}${db}
      <button data-m="oleave"><b>離開青雲宗</b><small>${S.org.guest?'客卿可以自由離去':r<=1?'可以退宗，也可以叛逃':'核心以上不准退宗，只能叛逃'}</small></button>
    </div><div class="row"><button class="go" data-m="close">關閉</button></div>`);
  }else{
    const yr=Math.floor((S.m-S.org.m0)/12)+1;
    modal(`<h3>天衍書院</h3><p>第 ${yr} 年（學制三十年）・院值 <b class="gold">${c}</b></p><p class="small">學舍：閉關修煉+10%。結業之後來去自由。</p>
    <h4>學舍修煉</h4><div class="seg"><button data-m="ocave" data-id="1">閉關一月</button><button data-m="ocave" data-id="12">閉關一年</button><button data-m="ocave" data-id="120">閉關十年</button></div>
    <h4>講堂聽講（一個月）</h4><div class="seg"><button data-m="olec" data-id="alch">丹道</button><button data-m="olec" data-id="tal">符道</button><button data-m="olec" data-id="qi">器道</button><button data-m="olec" data-id="zhen">陣道</button></div>
    <div class="pick">
      <button data-m="otask"><b>書院委託</b><small>一個月・整理典籍、帶學弟妹歷練……</small></button>
      <button data-m="oexam" ${S.org.exY===year()?'disabled':''}><b>院試</b><small>${S.org.exY===year()?'今年已考過':`一個月・每年一次・把握${examP()}%`}</small></button>
      <button data-m="oturn"><b>上繳所得</b><small>材料換院值・不耗時間</small></button>
      <button data-m="oshop"><b>院值殿</b><small>功法、丹藥、符紙、礦材</small></button>
      ${db}
      <button data-m="oleave"><b>退學</b><small>院值清零，不受追究</small></button>
    </div><div class="row"><button class="go" data-m="close">關閉</button></div>`);
  }
}
function leaveModal(){
  if(inAcad()){modal(`<h3>退學</h3><p>退學之後，院值清零，學舍收回。書院不會追究，你隨時可以重新報考。</p><div class="row"><button data-m="org">再想想</button><button class="go" data-m="oquit">確定退學</button></div>`);return}
  if(S.org.guest){modal(`<h3>辭去客卿</h3><p>客卿長老來去自由。辭去之後，貢獻清零。</p><div class="row"><button data-m="org">再想想</button><button class="go" data-m="oquit">辭去客卿</button></div>`);return}
  const can=S.org.r<=1,stole=S.gfs.includes('qingyun');
  modal(`<h3>離開青雲宗</h3>
  <div class="pick">
    <button data-m="oquit" ${can?'':'disabled'}><b>正式退宗</b><small>${can?`交出全部貢獻${stole?'與《青雲劍典》':''}，名聲−1。從此青雲宗不再收你`:'核心弟子以上知道宗門太多事，不准退宗'}</small></button>
    <button data-m="otraitor"><b>叛逃</b><small>名聲−3。執法堂會派人追捕：被抓到，重則斃命，輕則廢去修為${stole?'。帶著《青雲劍典》叛逃，罪加一等':''}</small></button>
  </div><div class="row"><button class="go" data-m="org">再想想</button></div>`);
}
function quitOrg(){
  if(inAcad()){S.org=null;log('你辦了退學，離開天衍書院。','dim');closeModal();return}
  if(S.org.guest){S.org=null;log('你辭去青雲宗客卿長老之位。','dim');closeModal();return}
  if(S.org.r>1)return;
  S.org=null;S.flags.leftSect=1;S.fame=(S.fame||0)-1;
  if(S.gfs.includes('qingyun')){S.gfs=S.gfs.filter(x=>x!=='qingyun');if(S.gf==='qingyun')S.gf=S.gfs.includes('guiyuan')?'guiyuan':'tuna'}
  log('你交出貢獻與宗門所學，正式退出青雲宗。名聲−1。','dim');closeModal();
}
