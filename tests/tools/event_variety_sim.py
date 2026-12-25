# 用法: python3 rep_sim.py <index.html> <out.json>
import json,sys
from playwright.sync_api import sync_playwright
src=sys.argv[1];out=sys.argv[2]
html=open(src,encoding='utf-8').read().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.__ev=s=>eval(s);function startBattle(j,fe){',1)
URL='https://ron851009.github.io/jiuxiao-game/'
INIT="""(()=>{let a=1;window.__seed=s=>{a=s>>>0||1};Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()"""
SIM=r"""(()=>{closeModal();
const skel=e=>{if(e.mat){const t=typeof e.t==='string'?e.t:'';return /靈氣比別處濃/.test(t)?'M集':/守著一處靈物/.test(t)?'M守':/遺骸/.test(t)?'M骸':/便宜賣/.test(t)?'M賣':'M險'}if(/^lw_/.test(e.id||''))return 'LW';return e.id};
const mark=ev=>{if(typeof evMark==='function')return evMark(ev);if(!ev.id)ev.id=stableEventId(ev);S.recent=[ev.id,...(S.recent||[]).filter(x=>x!==ev.id)].slice(0,30);S.lastMat=!!ev.mat};
const qy=area=>{if(typeof qyPick==='function')return qyPick(area);const pool=EVENTS.filter(e=>area.id==='lake'?(e.a==='qiyu_lake'||(e.a==='qiyu'&&!/山腹|山澗|鹿精|溪底|落葉|古樹/.test(e.t))):e.a==='qiyu');let t=Math.random()*pool.reduce((s,e)=>s+e.w,0);return pool.find(e=>(t-=e.w)<0)||pool[0]};
const qmark=ev=>{if(typeof qyMark==='function')qyMark(ev);mark(ev)};
for(const e of EVENTS)if(e.pri||e.qo)e.lv=[99,99];
const S0=JSON.parse(JSON.stringify(S));
const reset=(realm,race)=>{for(const k of Object.keys(S))delete S[k];Object.assign(S,JSON.parse(JSON.stringify(S0)));S.realm=realm;S.stage=0;S.race=race;S.hx=race==='yao'?'yao':undefined;S.recent=[];S.lastMat=false;delete S.rtp;delete S.evSeen;delete S.qyLast};
const NS=SEEDS,res=[];
const areas=[...AREAS.filter(a=>a.id!=='jiuyou').map(a=>({...a,kind:'歷練'})),...TOURS.map(a=>({...a,kind:'遊歷'}))];
for(const race of RACES)for(const realm of REALMS_)for(const area of areas){
  const acc={20:[],50:[],100:[]};let rp=[0,0],pri=0,tot=0,matN=0,warn=0;
  for(let sd=1;sd<=NS;sd++){reset(realm,race);__seed(sd*7919+realm*31+area.id.length);const seq=[];
    for(let i=0;i<100;i++){let ev;try{ev=pickEvent(area)}catch(x){warn++;break}if(!ev)break;mark(ev);seq.push(ev);if(/^wn:/.test(ev.id||''))pri++;tot++;if(ev.mat)matN++;}
    for(const n of [20,50,100]){const s=seq.slice(0,n);const ids=new Set(s.map(e=>e.id)),sk=new Set(s.map(skel));let same=0;for(let i=1;i<s.length;i++)if(skel(s[i])===skel(s[i-1]))same++;let near=0;for(let i=1;i<s.length;i++){const k=skel(s[i]);if(s.slice(Math.max(0,i-5),i).some(e=>skel(e)===k))near++}
      const g=s.filter(e=>!/^wn:/.test(e.id||''));acc[n].push({matG:g.length?g.filter(e=>e.mat).length/g.length:0,id:ids.size,sk:sk.size,mat:s.filter(e=>e.mat).length/s.length,same:same/Math.max(1,s.length-1),near:near/Math.max(1,s.length-1)})}}
  const avg=(n,k)=>acc[n].reduce((s,x)=>s+x[k],0)/acc[n].length,min=(n,k)=>Math.min(...acc[n].map(x=>x[k]));
  const row={race,realm,area:area.n,kind:area.kind,pool:EVENTS.filter(e=>(inArea(e,area)||e.a==='any')&&e.w>0&&(()=>{reset(realm,race);return okEv(e)})()).length,other:pri/Math.max(1,tot),warn};
  for(const n of [20,50,100])row['n'+n]={matG:avg(n,'matG'),id:avg(n,'id'),idMin:min(n,'id'),sk:avg(n,'sk'),mat:avg(n,'mat'),same:avg(n,'same'),near:avg(n,'near')};
  res.push(row)}
/* 奇遇子池：同種子連抽 */
const qres=[];for(const aid of ['valley','lake']){const area=AREAS.find(a=>a.id===aid)||{id:aid};let adj=0,pairs=0,distinct20=0;for(let sd=1;sd<=NS;sd++){reset(4,'ren');__seed(sd*104729);let prev=null;const seen=new Set();for(let i=0;i<20;i++){const ev=qy(area);qmark(ev);seen.add(ev.id);if(prev){pairs++;if(prev===ev.id)adj++}prev=ev.id}distinct20+=seen.size}
  qres.push({area:aid,adjSame:adj/pairs,distinct20:distinct20/NS,pool:EVENTS.filter(e=>aid==='lake'?(e.a==='qiyu_lake'||(e.a==='qiyu'&&!/山腹|山澗|鹿精|溪底|落葉|古樹/.test(e.t))):e.a==='qiyu').length})}
/* 交替：湖外→湖內 */
{let adj=0,pairs=0;const A=AREAS.find(a=>a.id==='valley'),B=AREAS.find(a=>a.id==='lake')||{id:'lake'};for(let sd=1;sd<=NS;sd++){reset(4,'ren');__seed(sd*15485863);let prev=null;for(let i=0;i<20;i++){const ev=qy(i%2?B:A);qmark(ev);if(prev){pairs++;if(prev===ev.id)adj++}prev=ev.id}}qres.push({area:'交替',adjSame:adj/pairs})}
return JSON.stringify({res,qres})})()"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(service_workers='block');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(INIT)
    pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn','模擬')
    pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click()
    seeds=int(sys.argv[3]) if len(sys.argv)>3 else 40
    s=SIM.replace('SEEDS',str(seeds)).replace('RACES',"['ren','yao','mo']").replace('REALMS_','[1,4]')
    r=pg.evaluate("s=>window.__ev(s)",s)
    open(out,'w').write(r);print('errs',errs[:3]);b.close()
