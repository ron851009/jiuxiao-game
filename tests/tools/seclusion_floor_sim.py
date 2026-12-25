# 用法: python3 seclu_sim.py <index.html> <變體> <局數> <輸出.json>
import json,sys,time
from playwright.sync_api import sync_playwright
src,var,N,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]
html=open(src,encoding='utf-8').read()
def patch(h,a,b,n=None):
    c=h.count(a);assert c>0 and (n is None or c==n),(a,c);return h.replace(a,b)
if var in('f30','f50','f50gf'):
    f={'f30':'30','f50':'50','f50gf':'50'}[var]
    html=patch(html,"if(S.xj>20)S.xj=Math.max(20,",f"if(S.xj>{f})S.xj=Math.max({f},")
if var in('gf','f50gf'):
    html=patch(html,"const gfTierMod=()=>{","const gfTierMod=()=>1;const _gfTM0=()=>{",1)
html=html.replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){','window.__ev=s=>eval(s);function startBattle(j,fe){',1)
URL='https://ron851009.github.io/jiuxiao-game/'
INIT="""(()=>{let a=1;window.__seed=s=>{a=s>>>0||1};Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()"""
RUN=r"""(race,sd)=>{__seed(sd);closeModal();creating=false;S=newChar('模擬');S.sex='m';S.race=race;if(race==='yao'){S.gg=Math.min(12,S.gg+2);S.wx=Math.max(1,S.wx-1);S.fame=-1}S.needMode=0;S.mode='free';
  const save0=window.save;window.save=()=>{};let maxR=S.realm,steps=0,xjLow=100,tribF=0,brk=0;const age0=S.age;
  while(!S.dead&&steps++<4000){
    if(TB){tribAct(TB.mp>=40?'guard':'raw');if(!TB&&S.realm<5)tribF++;closeModal();continue}
    if(S.realm>=5)break;
    if(atNeck()&&(S.base||0)>=10){if(!canBreak())break;brk++;breakThrough();closeModal();curEv=null;continue}
    seclude(12);if(curEv){try{choose(0,true)}catch(x){}curEv=null}closeModal();
    if(S.realm>maxR)maxR=S.realm;xjLow=Math.min(xjLow,S.xj)}
  window.save=save0;return {race,maxR:Math.max(maxR,S.realm),dead:!!S.dead,yrs:Math.round((S.age-age0)/12),xj:Math.round(S.xj),xjLow:Math.round(xjLow),brk,steps}}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(service_workers='block');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(INIT)
    pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
    pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn','模擬')
    pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click()
    pg.evaluate("s=>window.__ev('window.__run='+s)",RUN)
    res=[];t0=time.time()
    for race in ['ren','yao','mo']:
        for i in range(N):
            r=pg.evaluate("([r,s])=>window.__run(r,s)",[race,1000+i*7919])
            res.append(r)
    json.dump({'var':var,'res':res,'errs':errs[:5],'sec':time.time()-t0},open(out,'w'),ensure_ascii=False)
    print(var,'done',round(time.time()-t0),'s errs',errs[:2]);b.close()
