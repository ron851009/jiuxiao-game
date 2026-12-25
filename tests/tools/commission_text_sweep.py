import json,sys
from playwright.sync_api import sync_playwright
src=sys.argv[1]
html=open(src,encoding='utf-8').read().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.__ev=s=>eval(s);function startBattle(j,fe){',1)
URL='https://ron851009.github.io/jiuxiao-game/'
JS=r"""(()=>{closeModal();const BAD=/undefined|NaN|\bnull\b|\[object/;const bad=[];const seen=new Set();let screens=0;
const chk=(k,where,txt)=>{screens++;if(BAD.test(txt)){const m=txt.match(new RegExp('.{0,40}('+BAD.source+').{0,20}'));const key=k+'|'+where;if(!seen.has(key)){seen.add(key);bad.push([k,where,m?m[0]:txt.slice(0,60)])}}};
const keys=[...Object.keys(WT_HW)];for(let t=1;t<=6;t++)for(let i=0;i<12;i++)keys.push(t+'-'+i);
const R0=Math.random;
for(const k of keys){const d=wtDef(k);const vs=d.k==='h12'?['a','b']:[undefined];
 for(const v of vs)for(const fm of [0,1])for(const mat of [0,1]){
  if(mat&&!( !d.hw&&d.sk&&d.sk.k==='fix'))continue;
  const base=()=>{S.realm=d.t;S.stage=0;S.m=12*210;S.day=3;S.dead=false;S.inj=0;S.stones=9999;S.fame=fm?10:0;S.wt={m:S.m,cards:[{k,slot:2,amt:200,fm,v}],acc:[],done:{}}};
  base();wtOpenCard=null;wtModal();chk(k,'板・收起',$('card').innerText);wtOpenCard=k;wtModal();chk(k,'板・詳情',$('card').innerText);closeModal();wtOpenCard=null;
  OH.wtacc(mat?k+':m':k);closeModal();const a=wtAccOf(k);if(!a){bad.push([k,'接不了','']);continue}if(v)a.v=v;
  for(const st of ['go','p1','ready','late']){
    a.st=st==='ready'?2:0;a.p=st==='p1'?1:0;if(st==='late'){S.m=a.m0+1;S.day=29}else{S.m=a.m0;S.day=3}
    wtModal();chk(k,'板・已接・'+st,$('card').innerText);closeModal();
    try{wtNextModal();chk(k,'下一步・'+st,$('card').innerText)}catch(x){bad.push([k,'下一步例外',String(x)])}closeModal();
    try{render();chk(k,'主畫面按鈕・'+st,($('bNext')?.innerText||'')+' '+($('nextSub')?.innerText||''))}catch(x){bad.push([k,'render例外',String(x)])}
    if(st==='late'&&d.loc){try{OH.wtgo(k);chk(k,'來不及視窗',$('card').innerText)}catch(x){bad.push([k,'wtgo例外',String(x)])}closeModal()}
  }
  // 地點入口按鈕
  if(d.loc){S.m=a.m0;S.day=3;a.st=0;for(let i=0;i<AREAS.length;i++){try{areaModal(i);if($('card').innerText.includes(wtTitle(d,a).slice(0,4)))chk(k,'歷練入口',$('card').innerText)}catch(x){}closeModal()}
    for(let i=0;i<TOURS.length;i++){try{tourModal(i);if($('card').innerText.includes(wtTitle(d,a).slice(0,4)))chk(k,'遊歷入口',$('card').innerText)}catch(x){}closeModal()}}
  // 舊存檔：卡片與已接缺 fm／amt／v／mat
  {const sv=JSON.stringify(S.wt);S.wt={m:S.m,cards:[{k,slot:2,amt:180}],acc:[{k,m0:S.m,st:0,amt:180}],done:{}};try{wtOpenCard=k;wtModal();chk(k,'舊檔缺欄位',$('card').innerText);wtNextModal();chk(k,'舊檔下一步',$('card').innerText)}catch(x){bad.push([k,'舊檔例外',String(x)])}closeModal();wtOpenCard=null;S.wt=JSON.parse(sv)}
  // 事件：每個選項、勝敗各一次
  if(d.loc||d.k==='h12'){for(let j=0;j<8;j++)for(const win of [true,false]){
    S.m=a.m0;S.day=3;a.st=0;a.p=0;S.inj=0;S.dead=false;
    let ev;try{ev=wtEvent(a,d)}catch(x){bad.push([k,'wtEvent例外',String(x)]);break}
    if(!ev)break;if(j===0&&win)chk(k,'事件正文',typeof ev.t==='function'?ev.t():ev.t);
    const C=(ev.ch||[]);if(j>=C.length)break;const c=C[j];
    const lb=typeof c.t==='function'?c.t():c.t;chk(k,'事件選項'+j,lb||'');
    curEv=ev;curArea=AREAS[0];forcedFight=win;Math.random=()=>win?0:.999;let r='';try{r=c.r()}catch(x){bad.push([k,'選項例外'+j,String(x)])}Math.random=R0;forcedFight=null;
    chk(k,'事件結果'+j+(win?'勝':'敗'),String(r));
    if(a.st===2){const L0=S.log.length;try{OH.wtpay(k);chk(k,'交付結果',$('card').innerText+' '+(S.log[0]?.s||''))}catch(x){bad.push([k,'交付例外',String(x)])}closeModal();
      if(!wtAccOf(k)){S.wt.acc=[];base();OH.wtacc(mat?k+':m':k);closeModal();}}
  }}
  closeModal();
 }}
return JSON.stringify({n:keys.length,screens,bad:bad.slice(0,60),nb:bad.length})})()"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844},service_workers='block');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn','掃描')
    pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click()
    pg.wait_for_timeout(800)
    r=json.loads(pg.evaluate("s=>window.__ev(s)",JS))
    print('委託',r['n'],'畫面',r['screens'],'問題',r['nb'])
    for x in r['bad']:print(x)
    print('errs',errs[:5]);b.close()
