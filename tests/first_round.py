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
    ev('closeModal();window.tmpR=Math.random;Math.random=()=>.9;seclude(120);Math.random=tmpR;render()')
    panel('break','衝關')
    ev('window.random0=Math.random;Math.random=()=>0.01')
    tap('[data-m=btgo]')
    ev('Math.random=random0;closeModal();render()')
    assert ev('S.realm')==1
    # Keep the event draw repeatable, but tap actual travel, choice and return buttons.
    ev('Math.random=()=>.9')
    tap('[data-a=tour]')
    tap('[data-m=tourgo][data-i="0"]')
    tap('[data-m=ch]')
    tap('[data-m=close]')
    assert ev('S.practice.field>0&&!S.flags.explored&&!S.flags.xtPrep')
    ev('window.afterTour=JSON.stringify(S)')
    for claim in [None,'xtclaim','xtall']:
        if claim:
            ev('loadSave(JSON.parse(afterTour));closeModal();render()')
            assert ev('S.qdone={a:1,b:1,c:1};XIANTU_STEPS[1].ok()')
            tap('#mqBar')
            tap('[data-m=xtclaim][data-id=xt2]' if claim=='xtclaim' else '[data-m=xtall]')
            tap('#card [data-m=close]')
            ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
            assert ev('xtClaimed().xt2&&!S.flags.explored&&!!xtAdvice()')
        panel('field','外出歷練')
        tap('[data-m=close]')
        tap('[data-a=explore]')
        tap('[data-m=area][data-i="0"]')
        tap('[data-m=ch]')
        tap('[data-m=close]')
        assert ev("S.flags.explored&&S.flags.xtPrep&&!S.flags.xtTripPending&&!!$('xtAdvice').querySelector('[data-xtgo=skip]')")
    ev("Math.random=random0;S.qdone={}")
    ev("S.inj=5;S.bag={heal:1};render()")
    panel('bag','丹藥・靈果')
    assert p.locator('[data-bag=pills][open]').count()
    ev('closeModal();S.bag={};render()')
    panel('heal','痊癒')
    ev('S.stones=0;S.bag={herb:2}')
    tap('[data-m=healgo]')
    tap('[data-m=close]')
    assert ev('!hurt()&&S.flags.xtPrep')
    panel('pill','聚氣丹')
    assert p.locator('[data-m=brew]').first.is_enabled()
    ev('closeModal();S.bag={};render()')
    panel('rest','閉關')
    ev('closeModal();render()')
    tap('#xtAdvice [data-xtgo=skip]')
    ev("save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
    assert not ev('xtAdvice()') and ev('!!xtAdvice(true)')
    tap('#mqBar')
    tap('#card [data-xtgo=field]')
    assert '外出歷練' in p.inner_text('#card')
    ev('closeModal();render()')
    assert not ev('xtAdvice()')
    for rng in [.99,.01]:
        ev("S.flags.xtPrep=true;S.bag={herb:2};S.stones=0;S.inj=0;render()")
        panel('pill','聚氣丹')
        ev(f'Math.random=()=>{rng}')
        tap('[data-m=brew]')
        ev('Math.random=random0')
        msg=p.inner_text('#buyPopMsg')
        assert ('炸爐' if rng>.5 else '成丹') in msg and '準備好了' not in msg, msg
        assert ev('!S.stones&&!has("herb")&&S.alch.xp>0')
        tap('#buyPopOk')
        tap('#card [data-m=close]')
        assert ev('!xtAdvice()&&S.alch.xp>0&&(pqCount("qi")>0)')==(rng<.5)
        assert not ev('xtAdvice()')
    assert not errors,errors
    print('PASS A')
    ev("closeModal();S.flags.xt={};S.qdone={};S.org=null;delete S.flags.xtPathSeen;render()")
    assert ev("XIANTU_STEPS.length===14&&!!xtPath()&&!xtAdvice()")
    tap('#xtAdvice [data-xtgo=pathSkip]')
    assert ev('!xtPath()&&!!xtPath(true)')
    for k,t in [('sect','宗門・書院'),('tour','下山遊歷')]:
        tap('#mqBar')
        tap('#card .xt-path summary')
        before=ev('JSON.stringify([S.stones,S.m,S.day,S.bag,S.qdone])')
        tap('#card [data-xtgo='+k+']')
        assert t in p.inner_text('#card') and before==ev('JSON.stringify([S.stones,S.m,S.day,S.bag,S.qdone])')
        tap('[data-m=close]')
    ev('delete S.flags.xtPathSeen;render()')
    p.locator('#xtAdvice .xt-path').scroll_into_view_if_needed()
    p.wait_for_function("window.inspectGame('!!S.flags.xtPathSeen')")
    ev("loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
    assert ev('!xtPath()&&!!xtPath(true)')
    assert ev('S.qdone={a:1,b:1,c:1};!xtPath(true)')
    assert ev("S.qdone={};S.realm=2;!xtPath(true)")
    assert ev("S.realm=1;S.flags.xt.xt2=1;!xtPath(true)")
    assert ev("S.flags.xt={};S.flags.xtPrep=true;!xtPath(true)")
    ev('delete S.flags.xtPrep')
    print('PASS A2')
    for story in ['v2_school','v2_ferry']:
        for yes in [False,True]:
            ev(f"window.sid='{story}';S.tn={{}};S.echoBook={{}};S.stones=100;S.storyFollow=null;curArea=TOURS.find(a=>a.id===SV2[sid].a)")
            for n in range(1,5):
                ev(f'curEv=svSeg(sid,{n});renderEvent()')
                j=1 if yes and ev('ECHOES[sid].segment')==n else 0
                if story=='v2_ferry' and n==4: j=int(yes)
                tap(f'[data-m=ch][data-i="{j}"]')
                recorded=yes and n==ev('ECHOES[sid].segment')
                assert bool(p.locator('#card [data-m=echo]').count())==recorded
                if recorded:
                    result=p.inner_text('#card')
                    assert '已記入因果簿：'+ev('ECHOES[sid].choice') in result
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
            assert '已補記回音' in p.inner_text('#card') and '已記入因果簿' not in p.inner_text('#card')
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
    ev("delete S.flags.explored;delete S.flags.xtTripPending;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));closeModal();render()")
    assert ev("xtClaimed().xt2&&!xtAdvice()")
    ev("delete S.echoBook;save();loadSave(JSON.parse(localStorage.getItem(slotKey(curSlot))));tnDetail('v2_ferry')")
    assert ev("!S.echoBook&&!$('card').innerText.includes('相關往事')")
    ev("S.echoBook={v2_ferry:{choice:ECHOES.v2_ferry.choice,day:1}};S.flags.xtPrep=true;S.dead=true;deathModal()")
    tap('[data-m=reborn]')
    tap('[data-m=begin]')
    assert ev('!S.visits&&!S.echoBook&&!S.flags.xtPrep&&!S.flags.xt?.xt1')
    assert not errors,errors
    print('PASS legacy claims, no inferred choice, rebirth')
