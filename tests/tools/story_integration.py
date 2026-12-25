import json,sys
from playwright.sync_api import sync_playwright
src=sys.argv[1];only=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
html=open(src,encoding='utf-8').read().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.__ev=s=>eval(s);function startBattle(j,fe){',1)
URL='https://ron851009.github.io/jiuxiao-game/'
JS=r"""(_)=>{closeModal();const out={};let sd=4242;const R0=Math.random;Math.random=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};
for(const a of ['valley','mist','ruin','beast','lake','east','north','home']){const ids=Object.keys(SV2).filter(k=>SV2[k].a===a);const A=AREAS.find(x=>x.id===a)||{id:a};
  S.tn={};S.realm=5;S.stage=3;S.day=0;S.m=12*300;S.stones=9999;S.bag={heal:1};const r={ids:ids.length,trips:0,conc:0,dupEnd:0,order:[],refill:0,starts:{}};const done={};
  while(r.trips<20000&&ids.some(k=>!svSt(k).x)){r.trips++;S.day+=1;S.m+=1;const live=ids.filter(k=>{const t=S.tn[k];return t&&t.s>0&&!t.x});if(live.length>1)r.conc++;
    const ev=svPick(A);if(!ev)continue;const id=ids.find(k=>ev.id.startsWith('tn_'+k+'_'));if(!id)continue;curEv=ev;curArea=A;
    const C=ev.ch.filter(c=>!c.c||c.c());const nonP=C.filter(c=>!/pause|離開|退出|走開|不想|不管/.test(typeof c.t==='function'?c.t():c.t));
    const pick=(Math.random()<.15?C:nonP.length?nonP:C)[Math.floor(Math.random()*(Math.random()<.15?C:nonP.length?nonP:C).length)]||C[0];forcedFight=Math.random()<.5;
    const wasX=svSt(id).x;try{pick.r()}catch(e){r.err=String(e)}forcedFight=null;if(wasX)r.dupEnd++;if(svSt(id).x&&!done[id]){done[id]=1;r.order.push(id+'@'+r.trips)}}
  r.left=ids.filter(k=>!svSt(k).x);
  /* 完成後再跑 2000 趟，不得再出現已完成故事 */
  let again=0;for(let i=0;i<2000;i++){S.day+=1;S.m+=1;const ev=svPick(A);if(ev&&ids.some(k=>ev.id.startsWith('tn_'+k+'_')))again++}r.again=again;out[a]=r}
Math.random=R0;return JSON.stringify(out)}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(service_workers='block');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn','測')
    pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click()
    pg.wait_for_timeout(500)
    pg.evaluate("s=>window.__ev('window.__walk='+s)",JS)
    r=json.loads(pg.evaluate("o=>window.__walk(o)",only))
    for k,v in r.items(): print(k,v)
    print('errs',errs[:3]);b.close()
