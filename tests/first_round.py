"""Isolated touch tests on the test branch origin. No network or player saves."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
url='https://jiuxiao-test.pages.dev/'
html=Path('index.html').read_text().replace('function startBattle(j,fe){','window.inspectGame=s=>eval(s);function startBattle(j,fe){',1)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport=dict(width=375,height=812),is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(3500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)) or print(e))
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html;charset=utf-8') if r.request.url==url else r.abort())
    p.goto(url)
    def tap(q): p.locator(q).first.tap()
    def ev(s): return p.evaluate("s=>window.inspectGame(s)",s)
    tap('[data-m=introok]')
    p.fill('#nmIn','初行')
    for k in ['begin','mode_select][data-id=free','mode_confirm']: tap('[data-m='+k+']')
    p.wait_for_timeout(500)
    ev("closeModal();render()")
    def panel(k,t):
        snap="JSON.stringify([S.m,S.day,S.bag,S.stones,S.inj,S.xw])"
        before=ev(snap)
        tap('#xtAdvice [data-xtgo='+k+']')
        assert t in p.inner_text('#card'),p.inner_text('#card')[:120]
        assert ev(snap)==before
    panel('rest','閉關')
    ev('closeModal();seclude(120);render()')
    panel('break','衝關')
    ev('window.random0=Math.random;Math.random=()=>0.01')
    tap('[data-m=btgo]')
    ev('Math.random=random0;closeModal();render()')
    assert ev('S.realm')==1
    panel('field','外出歷練')
    ev("closeModal();Math.random=()=>0.9;explore(0);choose(0,true);Math.random=random0;save();render()")
    print(ev("[$('card').innerText.slice(-70),S.flags.xtPrep]"))
    tap('[data-m=close]')
    ev("S.inj=5;S.bag={heal:1};render()")
    panel('bag','丹藥・靈果')
    assert p.locator('[data-bag=pills][open]').count()
    ev('closeModal();S.bag={};render()')
    panel('heal','痊癒')
    ev('closeModal();S.inj=0;S.stones=0;render()')
    panel('rest','閉關')
    ev('closeModal();render()')
    tap('#xtAdvice [data-xtgo=skip]')
    ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
    assert not ev('xtAdvice()') and ev('!!xtAdvice(true)')
    for rng in [.99,.01]:
        ev("S.flags.xtPrep=true;S.bag={herb:2};S.stones=10;S.inj=0;render()")
        panel('pill','聚氣丹')
        ev(f"Math.random=()=>{rng};brew(alSel);Math.random=random0;save();closeModal();render()")
        assert ev('!xtAdvice()&&S.alch.xp>0&&(pqCount("qi")>0)')==(rng<.5)
        assert not ev('xtAdvice()')
    assert not errors,errors
    print('PASS A')
    for story in ['v2_school','v2_ferry']:
        for yes in [False,True]:
            ev(f"window.sid='{story}';S.tn={{}};S.echoBook={{}};S.stones=100;S.storyFollow=null;curArea=TOURS.find(a=>a.id===SV2[sid].a)")
            for n in range(1,5):
                ev(f'curEv=svSeg(sid,{n});renderEvent()')
                j=1 if yes and ev('ECHOES[sid].segment')==n else 0
                if story=='v2_ferry' and n==4: j=int(yes)
                tap(f'[data-m=ch][data-i="{j}"]')
                if yes and n==ev('ECHOES[sid].segment'):
                    result=p.inner_text('#card')
                    tap('[data-m=echo]')
                    assert '未了' in p.inner_text('#card') and not ev("$('card').innerText.includes(ECHOES[sid].text)")
                    tap('[data-m=echoBack]')
                    assert result==p.inner_text('#card')
            assert ev('!!S.echoBook[sid]')==yes
            if not yes: continue
            assert ev('S.day+=6;!echoReady(sid)')
            assert ev('S.day++;echoReady(sid)&&!echoFor(curArea,{pri:1})&&!echoFor(curArea,{tnSeg:2})')
            ev('Math.random=()=>.99;S.shxFree=1;tourGo(TOURS.indexOf(curArea));Math.random=random0;save()')
            assert ev('Object.keys(S.echoBook).length===1&&S.echoBook[sid].seen!=null')
            ev('loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));tnDetail(sid)')
            tap('[data-m=echo]')
            assert ev("!echoReady(sid)&&$('card').innerText.includes(ECHOES[sid].text)")
            ev('closeModal()')
    assert not errors,errors
    print('PASS B')
    ev("S.sex='m';S.flags.huamian=1;S.fav.huamian=90;curArea=AREAS[0];S.storyFollow=null;notes=[]")
    for sex,stage,flags,reason in [('f',2,3,''),('m',1,3,''),('m',2,0,''),('m',2,1,'sprout'),('m',3,2,'moon'),('m',3,3,'sprout')]:
        ev(f"curArea=AREAS[0];S.sex='{sex}';S.visits=[];S.rom??={{}};S.rom.huamian={{tr:80,stg:{stage},f:{{plantedSeeds:{flags&1},moonWatch:{flags&2}}}}};visitSync()")
        ev("showResult('主線',{main:true})")
        assert '口信' not in p.inner_text('#card')
        ev("showResult('歷練');save()")
        assert ev("S.visits[0]?.reason||''")==reason
        if not reason: continue
        assert '洞府外有人留了口信' in p.inner_text('#card')
        ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));curArea=AREAS[0];showResult('繼續')")
        assert '口信' not in p.inner_text('#card')
        snap="JSON.stringify([S.rom,S.fav,S.stones,S.xw,S.bag])"
        before=ev(snap)
        if flags==2:
            ev('S.m++;relModal()')
            tap('[data-m=visitRead]')
            assert '好好睡' in p.inner_text('#card')
        else:
            tap('[data-m=close]')
            assert '嫩芽' in p.inner_text('#card')
        assert before==ev(snap)
        ev('save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))))')
        assert ev("S.visits.length===1&&S.visits[0].state==='read'&&!visitDeliver()")
    assert ev("S.visits=[{id:'fixture',event:'prior',state:'waiting',sent:svClock()}];!visitDeliver()&&S.visits.length===2")
    assert ev("S.m++;!!visitDeliver()&&S.visits[0].state==='letter'")
    ev("propose('huamian')")
    assert ev("S.dao?.id==='huamian'")
    assert not errors,errors
    print('PASS C')
    # Reopen the guide after a skip, and verify existing claim records survive.
    ev("closeModal();S.org=null;S.flags.xt={};S.flags.explored=1;S.qdone={};S.inj=0;OH.xtclaim('xt1')")
    assert ev("!XIANTU_STEPS[1].ok()&&!!$('card').querySelector('[data-xtgo=field]')")
    assert ev("window.coins=S.stones;OH.xtclaim('xt1');S.stones===coins")
    ev("closeModal();S.qdone={a:1,b:1,c:1};S.flags.xt.xt2=1;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));render()")
    assert ev("!xtAdvice()&&!$('mqTxt').innerText.includes('宗門試煉')&&xtClaimed().xt1&&XIANTU_STEPS[1].ok()")
    ev("delete S.echoBook;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));tnDetail('v2_ferry')")
    assert ev("!S.echoBook&&!$('card').innerText.includes('相關往事')")
    ev("S.echoBook={v2_ferry:{choice:ECHOES.v2_ferry.choice,day:1}};S.flags.xtPrep=true;S.dead=true;deathModal()")
    tap('[data-m=reborn]')
    tap('[data-m=begin]')
    assert ev('!S.visits&&!S.echoBook&&!S.flags.xtPrep&&!S.flags.xt?.xt1')
    assert not errors,errors
    print('PASS legacy claims, no inferred choice, rebirth')
