"""python tests/pet_trails.py [前版 index.html]。真實舊版收養、離巢、存檔、歷練與跨頁重開。"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
url='https://jiuxiao-test.pages.dev/'
def bundle(p):
    return Path(p).read_text().replace('var COVER_ON=true','var COVER_ON=false').replace(
        'function startBattle(j,fe){','window.access=x=>eval(x);function startBattle(j,fe){',1)

def check(browser):
    latest=bundle(ROOT/'index.html')
    html=bundle(sys.argv[1]) if len(sys.argv)>1 else latest
    ctx=browser.new_context(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,service_workers='block')
    ctx.route('**/*',lambda q:q.fulfill(body=html,content_type='text/html; charset=utf-8') if q.request.url==url else q.abort())
    ctx.add_init_script("localStorage.setItem('jx_home','old')")
    p=ctx.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(20000)
    def js(s):return p.evaluate("s=>access('(()=>{'+s+'})()')",s)
    def tap(s):p.locator(s).first.tap()
    p.goto(url)
    tap('[data-m=introok]')
    p.fill('#nmIn','尋訪')
    tap('[data-m=begin]')
    p.wait_for_timeout(640)
    js("""closeModal();Object.assign(S,{m:240,day:0,race:'ren',realm:5,age:232,stage:0,xj:55,xw:1,tn:{},evDone:{},evT:{},flags:{explored:1},fate:{id:'free'},pets:[],bag:{}});
      showEvent(AREAS.find(a=>a.id==='beast'),EVENTS.find(e=>e.id==='tv_beast_2'))""")
    tap('[data-m=ch][data-i="0"]')
    assert js("return S.pets[0].sp==='molin'&&!!S.evDone.tv_beast_2")
    js("""closeModal();const a=S.pets[0];a.lv=31;a.st=2;a.loy=1;a.fed=0;petTick();
        if(S.pets.length)throw Error('未離巢');delete S.petKnown;
        S.evT.beast={turn:4,byEnd:1,n:1,i:{},c:{},w:1};S.m+=3;save()""")
    html=latest
    p.reload()
    assert js("return petDay()-S.petKnown?.molin>=90"),js("return [S.log.slice(0,4),S.petKnown]")
    # 僅固定亂數。真實進入萬妖嶺，經奇遇、過客與原可重複事件判定。
    js("Math.random=()=>.28")
    tap('[data-a=explore]')
    tap('[data-m=place][data-id=beast]')
    tap('[data-m=area]')
    key=js("return curEv?.id")
    assert key and key.startswith('trail:molin:'),(key,p.locator('#card').inner_text()[:160])
    p.reload()
    assert js("return curEv.id")==key
    before=js("return [S.evT.beast.turn,S.stones,S.karma,S.bag,S.xj,S.evDone]")
    other=ctx.new_page()
    other.goto(url)
    assert other.evaluate("access('curEv.id')")==key
    js("Math.random=()=>0")
    tap('[data-m=ch][data-i="0"]')
    other.evaluate("access('choose(1,true)')")
    other.close()
    p.reload()
    assert js("return [S.evT.beast.turn,S.stones,S.karma,S.bag,S.xj,S.evDone]")==before
    assert js("return [S.pets.map(x=>[x.sp,x.st,x.lv,x.age]),!!S.petTrail,!!curEv]")==[[['molin',0,1,0]],False,False]
    print('PASS 舊檔天麟離巢、萬妖嶺實際入口、待選重開、雙頁、再讀檔、1 級新幼獸、輪次及獎勵守恆')
    print('PASS',js("""const initial=structuredClone(S),R=Math.random,A=id=>AREAS.find(a=>a.id===id),a=A('beast');
      const assert=(b,msg)=>{if(!b)throw Error(msg)};
      function init(){S=structuredClone(initial);S.petKnown={};S.evT={};S.tn={};S.pets=[];S.bag={};S.day=0;S.m=300;S.realm=5;S.log=[];curEv=null;curArea=null;closeModal();Math.random=()=>0}
      init();delete S.petKnown;S.evSeen={tv_beast_2:1};S.flags.h1_tv_beast_2=1;
      assert(!Object.keys(petHistory()).length&&!petTrailDraw(a),'看過未辨識');
      S.freed=[{sp:'icejiao',m:298}];delete S.petKnown;assert(petHistory().icejiao===298*30,'放生紀錄');
      S.tn.xm_xuelian={s:4,x:1,f:'acf',m:299};delete S.petKnown;assert(petHistory().icejiao===299*30,'護蛋選擇');
      init();S.m=360;while(!lakeOpen())S.m+=12;
      for(const [sp,[area]] of Object.entries(PET_TRAIL)){
        S.petKnown={};petRemember(sp);S.m+=2;S.day=29;assert(!petTrailDraw(A(area)),sp+' 89');
        S.m++;S.day=0;if(sp==='turtle')while(!lakeOpen())S.m+=12;
        assert(petTrailDraw(A(area))?.petTrail===sp,sp+' 90');
        assert(!petTrailDraw(A(area==='beast'?'mist':'beast')),sp+' 異地');
        S.padPend={sp,ctx:'ev'};assert(!petTrailDraw(A(area)),sp+' 待收養');delete S.padPend;
        const egg=PETS[sp].rare?'iceegg':'petegg';S.bag[egg]=1;if(sp!=='molin')assert(!petTrailDraw(A(area)),sp+' 蛋');delete S.bag[egg];
        adopt(sp);S.m+=3;assert(!petTrailDraw(A(area)),sp+' 持有');petFree(S.pets[0].u);assert(!petTrailDraw(A(area)),sp+' 放生');
      }
      init();S.petKnown={molin:0};S.realm=4;assert(!petTrailDraw(a),'墨麟境界');S.realm=5;
      S.pets=[{sp:'wolf'},{sp:'fox'},{sp:'hawk'}];assert(!petTrailDraw(a),'滿額');S.pets=[];
      S.tn.xm_xuelian={s:1,x:0,f:'a',m:0,h:[]};assert(!petTrailDraw(a),'已到期的故事優先');S.tn={};
      S.petKnown.icejiao=0;let seed=203,found=0;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let k=0;k<3000;k++)found+=!!petTrailDraw(a);
      assert(found>=810&&found<=990,'機率 '+found);
      for(const mode of ['no','miss','full','yes']){
        init();S.petKnown.icejiao=0;const e=petTrailDraw(a);showEvent(a,e);
        if(mode==='full')for(const sp of ['snake','fox','hawk'])adopt(sp);
        Math.random=()=>mode==='miss'?.81:0;
        choose(mode==='no'?1:0,true);const after=JSON.stringify(S);e.ch[0].r();
        assert(JSON.stringify(S)===after&&!!S.pets.find(p=>p.sp==='icejiao')===(mode==='yes')&&!S.petTrail&&!petTrailDraw(a),mode);
        assert(!S.bag.iceegg&&!S.padPend&&S.evT.beast.turn===0,'不給蛋或佔輪');
        if(mode==='full'){assert(S.pets.length===3,'不替換');petFree(S.pets[0].u)}
        S.m+=3;Math.random=()=>0;assert(!!petTrailDraw(a)===(mode!=='yes'),'重試 '+mode);
      }
      init();adopt('molin');S.pets[0].age=PLIFE[0]*12;S.m+=7;petTick();assert(!S.pets.length&&!petTrailDraw(a),'壽終冷卻');
      S=newChar('轉世');assert(!Object.keys(petHistory()).length,'轉世');Math.random=R;
      return ['七物種、冷卻、原線、未辨識、蛋、放生、壽終、拒絕、失敗、滿額、成功、轉世',found,3000]"""))
    assert not errors,errors
    ctx.close()

with sync_playwright() as pw:
    b=pw.chromium.launch()
    check(b)
    b.close()
