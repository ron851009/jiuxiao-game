// 只在 realm.html 的獨立試玩頁內執行。沿用遊戲的選單、消耗、結算與返回。
{
  const host=$('h2'), main=$('h2Main');
  const dual=ROOTS.find(r=>r.k===2);
  const hero=Object.assign(newChar('沈青禾'),{
    sex:'m',race:'ren',realm:3,stage:0,dan:1,xw:9630,m:312,age:504,day:0,
    root:{n:dual.n,c:dual.c,els:'金木'},gg:6,wx:8,stones:3680,xj:86,bag:{herb:5,ginseng:2,heal:2,calm:1},
    flags:{explored:1,xtMatSeen:1,xtPk:{zhuji:1,jindan:1}},
    fate:{id:'free',done:true,mail:null,hist:[],nextDailyM:9999999}
  });
  const tile=(key,label)=>`<button data-t="${key}" class="h2-tile">${h2Ic(key)}<b>${label}</b></button>`;
  H2_SHEET.menu=()=>['凡塵界','獨立試玩 P3',
    '<p class="small">青禾的試玩進度只留在本頁。重新整理或退出即重置，不占存檔槽。</p>'+
    '<div class="h2-grid">'+tile('world','江湖')+tile('cave','洞府')+tile('craft','百藝')+tile('bag','行囊與法寶')+'</div>'+
    h2Row('','all','近況','傷勢、增益與修行狀態')+h2Row('','log','修仙紀事','回顧此生經歷')+
    h2Row('','help','玩法說明','查閱規則')+h2Row('','leaveDemo','退出試玩','返回遊戲封面')];
  H2_GO.leaveDemo=()=>parent.postMessage('valley-exit','*');
  H2_FREE.push('leaveDemo');
  // 兩種行程仍由原遊戲決定何處可去、花多久。從分類進原地點頁，包含傳送與坐騎。
  H2_SHEET.paths=()=>['山河地圖','選擇行程',
    [['explore','歷練',AREAS],['tour','遊歷',TOURS]].map(([go,n,places])=>
      h2Row('',go,n,places.filter(a=>a.ok()).map(a=>esc(a.n.split('・').pop())).join('、'))).join('')];
  H2_SHEET.path=()=>['修行',rn()+R().st[S.stage],h2Strip(h2Alert(),h2Ahe())+h2Panel()+h2LineHtml(h2Line())+
    h2Row('','realm','境界一覽','境界與壽元')+h2Row('','log','修仙紀事','此生經歷')];
  const quick=[['bag','行囊','bag'],['gf','功法','gf'],['quest','任務','quest'],['paths','地圖','world']];
  const actions=[['sec','閉關'],['explore','歷練'],['tour','遊歷'],['sect','宗門']];
  const view=document.createElement('section');
  view.id='valley';
  view.innerHTML=`<img class="mountains" alt="" src="${previewArt.valley}" fetchpriority="high">
    <div class="figure"><img alt="" src="${previewArt.traveller}"></div>
    <header>
      <button data-h="me" class="portrait" aria-label="人物資料"></button>
      <button data-t="path" class="progress"><strong id="vTitle"></strong><span id="vValue"></span><i><b></b></i></button>
      <div class="values"><span id="vStone"></span><span id="vAge"></span></div>
      <button data-h="menu" aria-label="試玩選單" class="vMenu"><i></i>選單</button>
    </header>
    <div class="vName">凡塵界<small>試玩</small></div>
    <nav aria-label="隨身" class="side">${quick.map(([k,t,ic])=>
      `<button ${k==='paths'?'data-t':'data-h'}="${k}"><i><img src="${previewIcons[ic]}" alt=""></i><b>${t}</b></button>`).join('')}</nav>
    <button data-h="book" class="vBook">因果簿</button>
    <footer>
      <div class="vStrip"><button data-h="log" id="vDate"></button><button data-h="all" id="vMind"></button></div>
      <nav aria-label="修行行程">${actions.map(([k,t],i)=>
      `<button ${k==='sect'?'data-t':'data-h'}="${k}" style="--x:${i*100/3}%"><b>${t}</b></button>`).join('')}</nav>
    </footer>`;
  main.replaceWith(view);
  const picture=view.querySelector('.mountains');
  picture.onerror=()=>{
    picture.onerror=null;
    view.classList.add('plain');
    picture.src=realmArt().src;
  };
  view.querySelector('.figure img').onerror=()=>view.classList.add('plain');
  for(const img of view.querySelectorAll('.side img'))img.onerror=()=>img.hidden=true;
  // 圖檔讀取可能早於事件註冊完成。
  for(const img of view.querySelectorAll('img'))if(img.complete&&!img.naturalWidth)img.onerror?.();
  h2Render=function(){
    document.documentElement.classList.add('jx-h2');
    host.hidden=false;
    const limit=need();
    $('vTitle').textContent=rn()+(R().st[S.stage]||'');
    $('vValue').textContent='修為 '+Math.floor(S.xw)+' / '+limit;
    view.querySelector('.progress b').style.width=clamp(S.xw*100/limit,0,100)+'%';
    $('vStone').textContent='靈石 '+fmtStones(S.stones);
    $('vAge').textContent='壽元 '+$('age').textContent;
    $('vDate').textContent=$('date').textContent;
    $('vMind').textContent=hurt()?'負傷 '+S.inj+' 月':'心境 '+Math.round(S.xj);
    const ready=canBreak();
    view.classList.toggle('full',ready);
    if(ready)$('vTitle').textContent+='・突破';
    if(h2Open)h2Draw();
  };
  start({S:hero});
  parent.postMessage('valley-ready','*');
}
