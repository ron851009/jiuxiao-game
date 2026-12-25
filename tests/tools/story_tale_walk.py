import json,sys
from playwright.sync_api import sync_playwright
src=sys.argv[1];only=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
html=open(src,encoding='utf-8').read().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.__ev=s=>eval(s);function startBattle(j,fe){',1)
URL='https://ron851009.github.io/jiuxiao-game/'
JS=r"""(ONLY)=>{closeModal();const out={};const R=rate;const BAD=/undefined|NaN|⟦|⟧|\bnull\b/;
for(const id of Object.keys(SV2)){if(ONLY&&!ONLY.includes(id))continue;const res={runs:0,maxM:0,maxItems:0,bad:[],ends:{},pauses:0,pauseGain:0,stuck:0,realms:{}};
  for(const realm of [SV2[id].r,Math.min(SV2[id].r+1,7),Math.max(SV2[id].r,2)])for(let k=0;k<600;k++){delete S.tn?.[id];S.realm=realm;S.stage=3;S.stones=9999;S.bag={heal:k%2};S.xw=0;S.inj=0;S.dead=false;S.karma=0;S.xj=50;
    let months=0,items=0,stoneGain=false,steps=0,path=[];
    while(steps++<20){const st=svSt(id);if(st.x)break;const ev=svSeg(id,st.s+1);if(!ev||!ev.c()){res.stuck++;break}
      curEv=ev;curArea={id:SV2[id].a};const t=typeof ev.t==='function'?ev.t():ev.t;if(BAD.test(t))res.bad.push(ev.id+':t');
      const C=ev.ch.filter(c=>!c.c||c.c());if(!C.length){res.bad.push(ev.id+':無選項:'+st.f);break}
      const pick=C[Math.floor(Math.random()*C.length)];const lb=typeof pick.t==='function'?pick.t():pick.t;if(BAD.test(lb))res.bad.push(ev.id+':lb:'+lb);
      forcedFight=Math.random()<.5;const x0=S.xw,s0=S.stones,b0=Object.entries(S.bag).filter(([k])=>k!=='heal').reduce((s,[,x])=>s+x,0),ss=st.s,k0=S.karma;
      let r='';try{r=pick.r()}catch(e){res.bad.push(ev.id+':例外:'+e)}forcedFight=null;if(BAD.test(r))res.bad.push(ev.id+':r:'+r.slice(0,40));
      const dm=(S.xw-x0)/R(),b1=Object.entries(S.bag).filter(([k])=>k!=='heal').reduce((s,[,x])=>s+x,0);
      if(svSt(id).s===ss&&!svSt(id).x){res.pauses++;if(dm>0||b1>b0||S.stones>s0||S.karma!==k0)res.pauseGain++;break}
      months+=dm;if(b1>b0)items+=1;if(S.stones>s0){items+=1}path.push(svSt(id).s+':'+lb.slice(0,8))}
    res.runs++;if(svSt(id).x){const e=svSt(id).f.split('').sort().join('')+'|'+(path[path.length-1]||'');res.ends[e]=(res.ends[e]||0)+1}res.maxM=Math.max(res.maxM,Math.round(months*10)/10);res.maxItems=Math.max(res.maxItems,items)}
  res.bad=[...new Set(res.bad)].slice(0,6);out[id]=res}
return JSON.stringify(out)}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(service_workers='block');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn','測')
    pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click()
    pg.wait_for_timeout(500)
    pg.evaluate("s=>window.__ev('window.__walk='+s)",JS)
    r=json.loads(pg.evaluate("o=>window.__walk(o)",only))
    for k,v in r.items():
        ends=len(v['ends']);print(k,sorted(v['ends'].keys())) if k=='v2_feast' else None;print(k,'最高修為',v['maxM'],'實物',v['maxItems'],'結局數',ends,'暫停',v['pauses'],'暫停有獎',v['pauseGain'],'卡住',v['stuck'],'問題',v['bad'])
    print('errs',errs[:3]);b.close()
