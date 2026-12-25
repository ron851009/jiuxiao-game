# 三條流程：黑霧山脈每 100 趟二階妖丹淨增（96 角色 × 12 趟，同種子）
import json,sys
from playwright.sync_api import sync_playwright
src=sys.argv[1];NC=int(sys.argv[2]) if len(sys.argv)>2 else 96
html=open(src,encoding='utf-8').read().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.__ev=s=>eval(s);function startBattle(j,fe){',1)
URL='https://ron851009.github.io/jiuxiao-game/'
INIT="""(()=>{let a=1;window.__seed=s=>{a=s>>>0||1};Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()"""
SIM=r"""(()=>{closeModal();const S0=JSON.parse(JSON.stringify(S));const mi=AREAS.findIndex(a=>a.id==='mist');
const snake=EVENTS.find(e=>typeof e.t==='string'&&e.t.startsWith('黑風蟒盤踞'));
const flows=[['煉氣無裝備',1,1,0],['築基未見',2,0,0],['築基・黑風蟒已見5次',2,0,5]],out=[];
for(const [nm,realm,stage,seen] of flows){let trips=0,gain=0,meet=0,won=0,empty=0;
  for(let c=1;c<=NC;c++){for(const k of Object.keys(S))delete S[k];Object.assign(S,JSON.parse(JSON.stringify(S0)));S.realm=realm;S.stage=stage;S.age=20*12;S.bag={};S.stones=200;S.eq={};
    if(seen){S.evSeen={[snake.id]:seen}}
    __seed(c*2654435761);const g0=pqCount('core2');
    for(let t=0;t<12;t++){S.inj=0;S.hurt=0;S.dead=false;curEv=null;closeModal();try{explore(mi)}catch(x){}
      trips++;const ev=curEv;if(ev){if(ev===snake)meet++;let j=ev.ch.findIndex(ch=>(!ch.c||ch.c())&&/勝算|力戰/.test(typeof ch.t==='function'?ch.t():ch.t));if(j<0)j=ev.ch.findIndex(ch=>!ch.c||ch.c());const b0=pqCount('core2');try{choose(Math.max(0,j),true)}catch(x){}if(ev===snake&&pqCount('core2')>b0)won++}closeModal()}
    const g=pqCount('core2')-g0;gain+=g;if(g<=0)empty++}
  out.push({nm,per100:gain/trips*100,meet,won,empty,NC})}
return JSON.stringify(out)})()"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(service_workers='block');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(INIT)
    pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn','模擬')
    pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click()
    print(pg.evaluate("s=>window.__ev(s)",SIM.replace("(()=>{closeModal();","(()=>{const NC="+str(NC)+";closeModal();",1)));print('errs',errs[:3]);b.close()
