const TOURN={east:'清河渡口',north:'邊城荒村',home:'回鄉・青石村'};
const TNAREA={...TOURN,valley:'百草谷',mist:'黑霧山脈',ruin:'古修遺跡',beast:'萬妖嶺',lake:'墜星湖秘境'};
{const rm=relModal;relModal=function(){rm();const met=Object.keys(TNP).filter(k=>!TNP[k].main&&S.tn?.[k]?.s>0).length;const row=$('card').querySelector('.row');row&&row.insertAdjacentHTML('beforebegin',`<h4>人間故人</h4><p class="small">下山遊歷時一再相逢的人，每人都有自己的一段人生。已結識 ${met} 位。</p><div class="row inline"><button data-m="tnlist">查看人間故人</button></div>`)}}
function tnList(){
  const g=Object.keys(TOURN).map(a=>{const L=Object.entries(TNP).filter(([k,p])=>p.a===a&&!p.main&&S.tn?.[k]?.s>0);return L.length?`<h4>${TOURN[a]}（${L.length}）</h4><div class="pick">${L.map(([k,p])=>{const s=S.tn[k];return `<button data-m="tnd" data-id="${k}"><b>${esc(p.n)}</b><small>${esc(p.role)}・${s.x?'故事已了':`第 ${s.s}/${p.segs} 段`}</small></button>`}).join('')}</div>`:''}).join('');
  const mlist=(t,f)=>{const M=Object.entries(TNP).filter(([k,p])=>p.main&&f(p.a)&&S.tn?.[k]?.s>0);return M.length?`<h4>${t}（${M.length}）</h4><div class="pick">${M.map(([k,p])=>{const s=S.tn[k];return `<button data-m="tnd" data-id="${k}"><b>${esc(p.n)}</b><small>${TNAREA[p.a]}・${s.x?'已完結':`第 ${s.s}/${p.segs} 段`}</small></button>`}).join('')}</div>`:''};
  const mh=mlist('歷練主線',a=>!TOURN[a])+mlist('遊歷主線',a=>!!TOURN[a]);
  const E=Object.entries(TNP).filter(([k,p])=>!p.main&&!TOURN[p.a]&&S.tn?.[k]?.s>0);const ex=E.length?`<h4>歷練故事（${E.length}）</h4><div class="pick">${E.map(([k,p])=>{const s=S.tn[k];return `<button data-m="tnd" data-id="${k}"><b>${esc(p.n)}</b><small>${TNAREA[p.a]}・${s.x?'故事已了':`第 ${s.s}/${p.segs} 段`}</small></button>`}).join('')}</div>`:'';
  modal(`<h3>人間故人</h3>${mh}${ex}${g||(mh||ex?'':'<p class="empty">還沒有故人。下山遊歷時，會遇到一些一再重逢的人。</p>')}<div class="row"><button data-m="rlist">返回人際</button><button class="go" data-m="close">關閉</button></div>`);
}
function tnDetail(k){const p=TNP[k],s=S.tn?.[k];if(!p||!s)return tnList();
  modal(`<h3>${esc(p.n)}</h3><p class="small">${esc(p.role)}・${TNAREA[p.a]}・${s.x?'故事已了':`第 ${s.s}/${p.segs} 段，過些時日再去${TNAREA[p.a]}或許會再遇到`}</p><h4>往事</h4><ul class="items">${s.h.map(x=>`<li>${esc(tierRecord(x))}</li>`).join('')}</ul>${S.echoBook?.[k]?`<button data-m="echo" data-id="${k}">相關往事</button>`:''}<div class="row"><button data-m="tnlist">返回</button><button class="go" data-m="close">關閉</button></div>`)}
Object.assign(OH,{tnlist:()=>tnList(),tnd:id=>tnDetail(id)});

// 同世因果簿只認實際作答。回音由遊歷結算直接呈現，不走 choose 的通用補益。
const ECHO_DAYS=7;
const ECHOES={
  v2_chain:{segment:3,field:true,choice:'用側索慢慢修，等野獸走遠',text:'黑霧裡傳來兩聲脆響。斷崖那頭，採藥人正拿石子輕敲側索。\n這頭的小徒弟也敲了兩下，才把背簍掛上去。藥簍貼著崖壁，穩穩滑過了深澗。\n「你教我的慢法子，」他隔著霧笑喊，「現在天天都用得上！」'},
  v2_scroll:{segment:4,field:true,choice:'把殘卷放回原處，留給有緣人',altChoice:'把抄本放回原處，留給有緣人',text:'古修遺跡裡，那只石匣仍在。你刻下的「留給後來的人」旁邊，多了一行端端正正的小字。\n「試了七回，有一句勉強說得通，寫在背面了。」\n你把紙翻過來。那一句旁邊，又有三個人用不同的筆跡，各添了一個解法。'},
  v2_chart:{segment:4,field:true,choice:'把標好的航道圖交給漁會',text:'墜星湖邊，幾個年輕船工正蹲在沙地上，用碎石擺出湖心的暗礁。\n一個小姑娘拿草葉當船，繞過最後一塊石頭，得意地伸出手。老船主當真把舵交給了她。\n你認出船頭那張圖。沿著你畫的航道，密密記滿了不同水位的走法。'},
  v2_sib:{segment:3,field:true,choice:'跟大夫學辨草，慢慢採',text:'走到百草谷口，你看見兄妹倆蹲在一個小藥童身旁。面前兩株草，葉子幾乎長得一模一樣。\n小藥童正要伸手，妹妹輕輕按住他的手背。「慢一點。先看葉子背面，再說給我聽。」\n哥哥認出你，往旁邊讓了個位置。「上回你跟大夫學的時候，她也趴在窗邊看呢。」\n這一回，誰也沒有催誰。'},
  v2_salvage:{segment:3,choice:'請貨主當面同意，或等官差到場，再開箱驗看',text:'渡口的貨主正把單子攤在船板上，逐件念給船工聽。念到底艙那一欄，他停下來，把筆遞給一個年輕人。\n「這只箱子，你接的。誰託的，交給誰，當面問明白再落筆。」\n年輕人小聲問，船要是趕不上潮水怎麼辦。\n貨主抬頭望了一眼河面。「下一潮還會來。」'},
  v2_escort:{segment:4,choice:'不迎戰，掩護村民撤走',text:'青石村後山的小徑旁，隔幾十步就繫著一截白布。你循著白布走到山坳，看見幾名村民正往石棚裡搬水缸。\n「那天夜裡，全靠你領著走。要是再有事，總不能回回盼你剛好路過。」\n說話的婦人把最矮的那截白布又往下挪了一點。\n「這樣，就連孩子也認得路了。」'},
  v2_flood:{segment:3,choice:'護送老弱遷移到高處',text:'渡口後頭多了一道石階，曲曲折折，一直通到高處。你走上幾步，認出這正是洪水那夜，你背著老人走過的小路。\n一位老婦人拄著杖，走到半途，坐在石階旁的矮凳上歇腳。\n「石頭是各家湊的。起先他們砌得高，我試走一回，又叫他們拆了重砌。」\n她用杖尖點了點腳下。「這回水再來，我自個兒就走得上去啦。」'},
  v2_relief:{segment:3,choice:'留在交接點等接應，替撤離的人爭取時間',text:'荒村外，幾個鄰村人正趕著牛車往回走。岔路口還留著一盞燈。\n提燈的青年認出了你。「那晚我坐在糧車上，回頭看了好幾趟。每回看，你都還站在這兒。」\n遠處傳來車輪輾過碎石的聲響。他把燈舉高了些。\n「還有一車，載著幾位走不快的老人家。這回換我等他們。」'},
  v2_annals:{segment:3,choice:'兩種說法都記下，註明異說，不刪',text:'青石村口，兩個孩子攤開鎮志，正拿紙拓碑上的字。建村那一頁，兩種說法旁邊都畫了小圈。\n「碑上只刻了三戶人家，怎麼老人家說的還多一戶？」\n「去問問那一家的後人呀。祠堂裡說不定還留著族譜。」\n兩人把紙捲好，抱著書跑遠了。那一欄「異說」底下，多了一行歪歪斜斜的小字。\n「等查到了，再回來寫。」'},
  v2_turtle:{segment:3,choice:'回岸上叫船戶一起來幫忙',text:'再到渡口時，你發現河面多了幾根繫著紅布的木樁。\n一艘漁船正要出航，掌舵的少年嫌繞路麻煩，想從深水處穿過。老船夫敲了敲他的腦袋。\n「那是人家的地方，咱們說好了的。」\n遠處的水面忽然泛起一圈漣漪。一顆碩大的龜首探出水面，朝漁船的方向望了一眼，又慢慢沉了下去。'},
  v2_salt:{segment:3,choice:'試曬一小盤，把鹹水槽搬到舊鹽棚',text:'舊鹽棚換了新瓦，棚前整整齊齊地排著幾只淺盤。一名婦人正把曬好的鹽仔細收進陶罐裡。見你走近，她笑著揭開罐蓋。\n「還記得當初那一小盤嗎？我們照著試了好多回，總算摸清了些門道。」\n她往村裡指了指。「如今各家灶頭上的鹽，已經不用全往鎮上買了。」\n不遠處，孩子們正提著水桶，從清澈的飲水溝旁嬉笑著跑過。'},
  v2_coffin:{segment:3,choice:'停下來對棺木說話，安撫亡者',text:'義莊門前，守莊老人正在替一具無人認領的棺木整理白布。他俯下身子，輕輕拍了拍棺蓋。\n「別急，天亮了，老頭子送你走一程。」\n見你站在門口，他有些不好意思地笑了。\n「上回看你那樣做，便也學著說上幾句。」\n他低頭把白布最後一角掖好。「活著的時候沒人惦記，走的時候，總該有人跟他說說話。」\n屋外的風漸漸停了。'},
  v2_lamp:{segment:3,choice:'用河燈標出回航的水線',text:'渡口起了薄霧。女孩蹲在岸邊，一盞一盞地分河燈。船家問她許什麼願，她指了指河心：「這幾盞不許願，給晚歸的船認路。」'},
  v2_locust:{segment:4,choice:'聽孩子們說話',text:'老槐樹下，孩子們拿樹枝在泥地上畫了一幅地圖。村口那條小路一直畫到你腳下。「再往前呢？」一雙雙眼睛都望著你，樹枝也遞到了你手裡。'},
  v2_watch:{segment:4,choice:'聽他說話',text:'梆聲到了村尾，停了一停。更夫往長凳那頭挪了挪。「上回忘了說，她年輕時也打過更。論起嗓門，我可遠不及她。」說到這裡，他自己先笑了。'},
  v2_well:{segment:3,choice:'不動裂縫，只把井繩修好',text:'再到荒村時，老井旁已架起遮陽的竹棚。你當年修好的井繩還在，上頭又多了幾個結。一個孩子正費力地拉著水桶，老人笑著提醒他：「慢些，水雖不多，總是有的。」井水依舊滲得慢，村裡人卻早已摸清了它的脾氣。'},
  v2_mason:{segment:4,choice:'看著那尊半身像',text:'再到青石村，半身像底座多了一圈細刻的石紋。她把鑿子往掌心一轉，說：「這回，我敢接別人託我刻的像了。」'},
  v2_school:{segment:4,choice:'把字帖掛回教室',text:'你推開學堂的門。窗紙換過了，那張舊字帖還掛在牆上，紙角被小手仔細地抹平了。'},
  v2_ferry:{segment:2,choice:'陪他等一個傍晚',text:'兩位老人並肩坐在船尾。老伯挪了挪，給你讓出一個位置：「上回你陪我等，這回坐一會吧。」'}
};
// 林口的燈只認本世相處當下的選擇，獨立於遊歷的四段故事。
const LAMP_ECHO={n:'林口的長明燈',text:'黑霧裡，一點燈火穩穩地亮著。一名年輕散修循光走出山林，回身朝老槐樹行了一禮。「也不知是哪位前輩留下的燈。若非這點光，今夜怕是走不出來了。」他從你身旁走過。燈座下那枚聚靈陣石，正映著一彎月牙。'};
function lampReady(area){
  return area.id==='mist'&&!area.tour&&!S.storyFollow&&!S.pendJ&&!svDue(area)&&echoReady('linLamp');
}
function echoReady(id){
  const rec=S.echoBook?.[id],st=svSt(id);
  if(id==='linLamp')return !!rec&&rec.seen==null&&svClock()-rec.day>=ECHO_DAYS;
  return !!rec&&rec.seen==null&&st.x&&svClock()-st.d>=ECHO_DAYS;
}
function echoFor(area,event){
  if(event?.pri||event===CHILDEV||event?.tnSeg>1||S.storyFollow||S.pendJ||svDue(area))return;
  return Object.keys(ECHOES).find(id=>SV2[id].a===area.id&&!!ECHOES[id].field!==!!area.tour&&echoReady(id));
}
function echoLink(id){
  const rec=S.echoBook[id];
  const label=rec.seen==null?'已記入因果簿：':'已補記回音・';
  const tail=rec.seen==null?rec.choice:id==='linLamp'?LAMP_ECHO.n:TNP[id].n;
  // 長選項可在逗號後換行，末句和「查看」仍共用基線。
  const split=tail.length>11?tail.lastIndexOf('，')+1:0;
  const row=$('card').querySelector('.row');
  if(row)row.insertAdjacentHTML('beforebegin',`<p class="echo-note">${label}<wbr>${esc(tail.slice(0,split))}<span class="echo-tail">${esc(tail.slice(split))}<button class="echo-view" data-m="echo" data-id="${id}">查看</button></span></p>`);
}
function echoRecord(ev,label){
  const id=ev.tnId,d=ECHOES[id];
  if(!d||S.echoBook?.[id]||ev.tnSeg!==d.segment||!(label===d.choice||d.altChoice&&label===d.altChoice)||svSt(id).s!==d.segment)return;
  (S.echoBook??={})[id]={choice:label,day:svClock()};
  echoLink(id);
}
function echoShow(area,id){
  curArea=area;curEv=null;notes=[];
  showResult((id==='linLamp'?LAMP_ECHO:ECHOES[id]).text);
  S.echoBook[id].seen=svClock();
  echoLink(id);
}
let echoBack='';
OH.echo=id=>{
  const rec=S.echoBook?.[id];if(!rec)return;
  echoBack=$('card').innerHTML;
  const lamp=id==='linLamp';
  const state=rec.seen!=null?'已親眼看到回音':echoReady(id)?'可回訪':lamp||svSt(id).x?'未了・過些時日再去看看':'未了・故事尚未完結';
  modal(`<h3>因果簿・${lamp?LAMP_ECHO.n:TNP[id].n}</h3><p>${esc(rec.choice)}</p><p class="gold">${lamp?'黑霧山脈・外出歷練':TNAREA[SV2[id].a]+(ECHOES[id]?.field?'・外出歷練':'')}・${state}</p>${rec.seen!=null?`<p style="white-space:pre-line">${esc(lamp?LAMP_ECHO.text:ECHOES[id].text)}</p>`:''}<div class="row"><button data-m="echoBack">返回</button></div>`);
};
OH.echoBack=()=>{modal(echoBack);echoBack=''};


// 因果簿只存結算當刻的可見文字。舊檔沿用 tn.h、echoBook，不重跑選項，也不推斷沒記下的分支。
const bookKin={jx_j00px2:'母親',jx_pi4na1:'祭母',hv母親還住在村尾那:'母親',tv_home_yao10:'母親的往事',tv_east_yao3:'渡口的畫像'};
const bookText=(s,n=175)=>{
  const line=String(s||'').trim().replace(/\s+/g,' ');
  return line.length>n?line.slice(0,n)+'…':line;
};
function bookStart(e){
  if(!e.tnId&&!bookKin[e.id])return;
  return {day:svClock(),where:TNAREA[curArea?.id]||(curArea?.id==='jiuyou'?'九幽界域':curArea?.n||'往事'),intro:bookText(gx(e.t))};
}
function bookSettle(ev,before,label,result){
  if(!before||!label||S.dead)return;
  const st=S.tn?.[ev.tnId],n=ev.tnSeg;
  const row={...before,choice:bookText(label,110),out:bookText(gx(result)),end:svClock()};
  if(ev.tnId){
    if(!st||st.s!==n)return;
    (st.mem??={})[n]??=row;
  }else{
    (S.kinBook??={})[ev.id]??=row;
  }
}
function bookDay(d){
  return Number.isFinite(d)&&d>=0?date(Math.floor(d/30))+(d%30+1)+'日':'舊記・日期未載';
}
function bookEntries(){
  const entries=[];
  for(const [id,s] of Object.entries(S.tn||{})){
    const p=TNP[id];
    if(!p||!s?.s||s.old&&s.s===1)continue;
    const rows=[];
    for(let i=s.old?2:1;i<=Math.min(s.s,p.segs);i++){
      const r=s.mem?.[i],out=s.h?.[i-1];
      if(r)rows.push(r);
      else if(out)rows.push({out,day:i===s.s&&Number.isFinite(s.d)?s.d:null,month:i===s.s?s.m:i===1?s.began:null});
    }
    if(rows.length)entries.push({id,title:p.n,where:TNAREA[p.a]||(p.a==='jiuyou'?'九幽界域':'往事'),rows,open:!s.x,person:!!p.role&&!p.main});
  }
  for(const [id,r] of Object.entries(S.wt?.receipts||{})){
    if(S.wt.done?.[id]&&WT_CASES[id]&&r?.choice)
      entries.push({id:'paid_'+id,title:WT_CASES[id].n,where:r.where,rows:[r],paid:true});
  }
  for(const [id,r] of Object.entries(S.kinBook||{})){
    if(bookKin[id]&&r?.choice)entries.push({id:'kin_'+id,title:bookKin[id],where:r.where,rows:[r],person:true});
  }
  for(const [id,story] of Object.entries(S.bondsBook||{})){
    const rows=Object.values(story||{}).filter(r=>r?.choice);
    if(NPC[id]&&rows.length)entries.push({id:'npc_'+id,title:NPC[id].n,where:'相處',rows,person:true});
  }
  for(const [id,rec] of Object.entries(S.echoBook||{})){
    const lamp=id==='linLamp';
    if(!rec?.choice||(!lamp&&(!ECHOES[id]||!SV2[id])))continue;
    let e=entries.find(x=>x.id===id);
    if(!e){
      e={id,title:lamp?LAMP_ECHO.n:TNP[id].n,where:lamp?'黑霧山脈':TNAREA[SV2[id].a],rows:[],person:lamp};
      entries.push(e);
    }
    e.echo=rec;
    e.status=rec.seen!=null?'已見回音':echoReady(id)?'可回訪':e.open?'故事未完':'靜候回音';
  }
  for(const e of entries){
    const r=e.rows.at(-1);
    e.time=Math.max(e.echo?.seen??-1,e.echo?.day??-1,r?.end??r?.day??(r?.month??-1)*30);
    e.when=r&&r.day==null&&Number.isFinite(r.month)&&e.time===r.month*30&&r.month>=0?date(r.month):bookDay(e.time);
  }
  return entries.sort((a,b)=>b.time-a.time);
}
let bookTab='all',bookPage=0;
function openBook(){bookTab='all';bookPage=0;bookList()}
function bookList(){
  $('card').scrollTop=$('modal').scrollTop=0;
  const tabs={all:'全部',open:'未完',person:'人物',paid:'委託',echo:'回音'};
  const all=bookEntries(),list=all.filter(e=>bookTab==='all'||e[bookTab]);
  const pages=Math.max(1,Math.ceil(list.length/8));
  bookPage=clamp(bookPage,0,pages-1);
  const rows=list.slice(bookPage*8,bookPage*8+8).map(e=>{
    const tail=e.rows.at(-1),desc=e.echo?.seen!=null?(e.id==='linLamp'?LAMP_ECHO:ECHOES[e.id]).text:tail?.out||e.echo?.choice;
    return `<button class="bk-entry" data-m="bkRead" data-id="${esc(e.id)}"><small>${esc(e.when)} · ${esc(e.where)}</small><b>${esc(e.title)} <em>${e.status||(e.open?'未完':e.paid?'已交付':'已記')} ›</em></b><span>${esc(bookText(tierRecord(desc||''),40))}</span></button>`;
  }).join('');
  const nav=pages>1?`<div class="bk-pages"><button data-m="bkPage" data-i="-1" ${!bookPage?'disabled':''}>上一頁</button>${bookPage+1} / ${pages}<button data-m="bkPage" data-i="1" ${bookPage+1===pages?'disabled':''}>下一頁</button></div>`:'';
  modal(`<section class="book"><div class="bk-head"><h3>因果簿</h3><button data-m="bkClose">關閉</button></div>
    <p class="small">本世往事 · ${list.length} 則　依最近經歷排列</p>
    <div class="bk-tabs">${Object.entries(tabs).map(([id,t])=>`<button data-m="bkFilter" data-id="${id}" aria-pressed="${id===bookTab}">${t}</button>`).join('')}</div>
    ${rows||'<p class="bk-empty">'+(all.length?'這一頁還沒有記載。':'此世尚未落筆。走過一段故事，便能回來翻閱當時的選擇。')+'</p>'}${nav}</section>`);
}
function bookRead(id){
  const e=bookEntries().find(x=>x.id===id);if(!e)return bookList();
  const echo=e.echo;
  const body=e.rows.map(r=>{
    const when=r.day==null&&Number.isFinite(r.month)&&r.month>=0?date(r.month):bookDay(r.day);
    return `<article><small>${esc(when)} · ${esc(r.where||e.where)}</small>
      ${r.intro?'<p>'+esc(tierRecord(r.intro))+'</p>':''}
      ${r.choice?'<p class="bk-choice">你選了「'+esc(tierRecord(r.choice))+'」</p>':''}
      ${r.end>r.day?'<small>'+esc(bookDay(r.end))+'</small>':''}
      <p>${esc(tierRecord(r.out||''))}</p></article>`;
  }).join('');
  const tail=echo?`<article><small>${bookDay(echo.day)} · 回音緣起</small><p>${esc(echo.choice)}</p>
    <button class="go" data-m="echo" data-id="${esc(id)}">${echo.seen!=null?bookDay(echo.seen)+' · ':''}${e.status} ›</button></article>`:'';
  modal(`<section class="book"><div class="bk-head"><h3>${esc(e.title)}</h3><button data-m="bkReturn">返回因果簿</button></div>${body}${tail}
    <div class="row"><button data-m="bkReturn">返回因果簿</button></div></section>`);
}
Object.assign(OH,{bkClose:()=>navBack(),bkRead:bookRead,bkReturn:bookList,bkFilter:id=>{bookTab=id;bookPage=0;bookList()},bkPage:(_,i)=>{bookPage+=i;bookList()}});
