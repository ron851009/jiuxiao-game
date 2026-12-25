import json,sys
from playwright.sync_api import sync_playwright
html=open('/home/claude/jiuxiao-game/index.html',encoding='utf-8').read().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.__ev=s=>eval(s);function startBattle(j,fe){',1)
URL='https://ron851009.github.io/jiuxiao-game/'
JS=r"""(()=>{closeModal();const out={};const R=rate;
for(const id of Object.keys(SV2)){const res={runs:0,maxM:0,maxItems:0,bad:[],ends:{},paused:0,stuck:0};
  for(let k=0;k<400;k++){delete S.tn?.[id];S.realm=Math.max(SV2[id].r,2);S.stage=0;S.stones=999;S.bag={heal:0,copper:0};S.xw=0;S.inj=0;S.base=0;let months=0,items=0;let seg=1,steps=0;
    while(steps++<20){const st=svSt(id);if(st.x)break;const ev=svSeg(id,st.s+1);if(!ev||!ev.c()){res.stuck++;break}
      curEv=ev;curArea={id:SV2[id].a};const t=ev.t;if(/undefined|NaN|⟦|⟧|null/.test(t))res.bad.push(ev.id+':t');
      const C=ev.ch.filter(c=>!c.c||c.c());if(!C.length){res.bad.push(ev.id+':nochoice:'+st.f);break}
      const pick=C[Math.floor(Math.random()*C.length)];const lb=typeof pick.t==='function'?pick.t():pick.t;if(/undefined|NaN|⟦/.test(lb))res.bad.push(ev.id+':lb');
      forcedFight=Math.random()<.5;const x0=S.xw,b0=Object.values(S.bag).reduce((s,x)=>s+x,0),s0=st.s;
      const r=pick.r();forcedFight=null;if(/undefined|NaN|⟦/.test(r))res.bad.push(ev.id+':r');
      months+=(S.xw-x0)/R();const b1=Object.values(S.bag).reduce((s,x)=>s+x,0);if(b1>b0)items+=b1-b0;
      if(svSt(id).s===s0&&!svSt(id).x){res.paused++;break}}
    res.runs++;if(svSt(id).x)res.ends[svSt(id).f]=(res.ends[svSt(id).f]||0)+1;res.maxM=Math.max(res.maxM,Math.round(months*10)/10);res.maxItems=Math.max(res.maxItems,items)}
  res.bad=[...new Set(res.bad)].slice(0,6);out[id]=res}
return JSON.stringify(out)})()"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(service_workers='block');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn','測')
    pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click()
    r=json.loads(pg.evaluate("s=>window.__ev(s)",JS))
    for k,v in r.items():print(k,v)
    print('errs',errs[:3]);b.close()
