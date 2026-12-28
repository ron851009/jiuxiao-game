import json
"""Touch the packaged preview in isolated origins, without injecting game code."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
html=Path('index.html').read_text().replace('var COVER_ON=true', 'var COVER_ON=false')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    errors=[]
    def page(url,body=html,legacy=True):
        p=b.new_page(viewport=dict(width=360,height=740),is_mobile=True,has_touch=True,service_workers='block')
        p.on('pageerror',lambda err:errors.append(str(err)) or print(err))
        p.set_default_timeout(4500)
        p.route('**/*',lambda r:r.fulfill(body=body,content_type='text/html;charset=utf-8') if r.request.url==url.split('#')[0] else r.abort())
        if legacy:p.add_init_script("try{localStorage.setItem('jx_home','old')}catch{}")
        p.goto(url)
        return p
    for host in ('ron851009.github.io/jiuxiao-game','localhost'):
        p=page('https://'+host+'/?preview=visit#visit')
        p.evaluate("sessionStorage.setItem('jx-first-round-preview','visit')")
        p.reload()
        assert p.locator('[data-m=introok]').is_visible() and not p.locator('[data-preview],[data-scene]').count()
        p.close()
        p=page('https://'+host+'/?preview=migration#apprentice')
        p.evaluate("sessionStorage.setItem('jx-first-round-preview','apprentice')")
        p.reload()
        assert p.locator('[data-m=introok]').is_visible() and not p.locator('[data-preview],[data-scene],[data-m=wtacc]').count()
        p.close()
    print('PASS production guards')
    # 新首頁有選單這一層，關閉試玩後要回這一層。下方舊首頁的案例獨立執行。
    p=page('https://jiuxiao-test.pages.dev/',legacy=False)
    p.locator('[data-m=introok]').tap()
    p.fill('#nmIn','試舟')
    p.locator('[data-m=begin]').tap()
    p.locator('#h2 [data-h=menu]').tap()
    p.locator('#h2Sheet [data-h=pv-0]').tap()
    p.locator('[data-group=recent]').tap()
    assert p.locator('#previewChoices button:visible').count()==7
    p.locator('[data-dismiss]').tap()
    assert p.locator('[data-group=recent]').is_visible()
    p.locator('[data-dismiss]').tap()
    assert p.locator('#h2Sheet [data-h=pv-0]').is_visible()
    p.close()
    print('PASS 近期功能 → 試玩分類 → 選單')

    p=page('https://jiuxiao-test.pages.dev/')
    def tap(q):p.locator(q).first.tap()
    def rotate():
        for w,h in [(320,640),(640,320),(390,844),(844,390),(430,932),(932,430),(360,740)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(170)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            assert p.evaluate("!document.querySelector('#modal[open]')||document.querySelector('#card').scrollWidth<=document.querySelector('#card').clientWidth+1")
    def snapshot():return p.evaluate('JSON.stringify(Object.entries(window.localStorage).sort())')
    tap('[data-m=introok]')
    p.fill('#nmIn','原進度')
    for k in ['begin']:tap('[data-m='+k+']')
    p.wait_for_timeout(1500)
    p.evaluate("localStorage.setItem('setting','unchanged');localStorage.setItem('jiuxiao_map_rebased_v1_slot_4',localStorage.getItem('jiuxiao_map_rebased_v1_slot_1'))")
    before=snapshot()
    assert '原進度' in before
    guides={'natal':('equip','無法更改'),'spirit':('field','百草谷'),'arrays':('arrays','養靈陣')}
    tales={'v2_turtle':('回岸上叫船戶','紅布'),'v2_salt':('試曬一小盤','陶罐'),'v2_coffin':('停下來對棺木','整理白布')}
    visits={'freeDay':('陪我坐一會兒','睡得很好'),'firstHill':('最近的那座山','走上半日'),
            'swordRack':('有人偶爾會來','劍架修好了'),'tassel':('拆了二十多回','穿回來')}
    phase3d=[(scene,'a',v[0]) for scene,v in guides.items()]+[(scene,'b','') for scene in tales]
    phase3d+=[(scene,'c',mode) for scene in visits for mode in ('now','later')]
    newGuides={'mind':('yingTour','心境偏低','下山遊歷'),'demons':('yingTour','化解心魔','下山遊歷'),
               'soulPill':('yingPill','試煉定魂丹','定魂丹'),'infant':('break','再判定成嬰','心魔關'),
               'failedYing':('heal','衝關失利','療傷'),'soul':('soul','保命一次','元神可出竅一次')}
    newTales={'v2_flood':('護送老弱','矮凳'),'v2_relief':('留在交接點','提燈的青年'),'v2_annals':('兩種說法都記下','族譜')}
    newVisits={'quietDay':('再坐一會兒','兩處松濤'),'safeReturn':('回去睡個好覺','就寫個'),
               'myTurn':('這次換我來。','絕不偷看'),'whiteWolf':('我也想你了！','沾墨的爪印')}
    phase3e=[(scene,'a',v[0]) for scene,v in newGuides.items()]+[(scene,'b','') for scene in newTales]
    phase3e+=[(scene,'c',mode) for scene in newVisits for mode in ('now','later')]
    tribGuides={'thunder':('break','三道天雷','三道天雷'),'wardCraft':('ward','試畫護身符','護身符'),
                'wardBuy':('wardShop','清河坊市','護身符'),'wardArt':('break','不耗耐久','三道天雷'),
                'tribInjury':('heal','宜先療傷','療傷'),'lawSeek':('field','收服','外出歷練'),
                'lawStudy':('laws','魂之法則','參悟法則')}
    moreTales={'v2_sib':('跟大夫學辨草','小藥童'),'v2_salvage':('請貨主當面同意','下一潮'),'v2_escort':('不迎戰','白布')}
    moreVisits={'fiveSteps':('坐近些','旁邊的位置'),'ownTrail':('小狼呢','只有我一個人的名字'),
                'lastStroke':('這一筆留下來','故意讓它彎'),'warmTea':('茶涼得慢一些','愛喝熱的')}
    phase3f=[(scene,'a',v[0]) for scene,v in tribGuides.items()]+[(scene,'b','') for scene in moreTales]
    phase3f+=[(scene,'c',mode) for scene in moreVisits for mode in ('now','later')]
    voidGuides={'voidGate':('break','五道天雷','五道天雷'),'voidPill':('voidPill','破虛渡厄丹','破虛渡厄丹'),
                'voidInjury':('heal','先養好傷','療傷'),'fusionLearn':('laws','已有一道大成','參悟法則'),
                'fusionShort':('fusion','尚不足','法則融合'),'fusionReady':('fusion','冰火同源','法則融合'),
                'fusionResume':('fusion','228','繼續融合')}
    fieldTales={'v2_chain':('用側索慢慢修','小徒弟'),'v2_scroll':('把殘卷放回','不同的筆跡'),'v2_chart':('交給漁會','小姑娘')}
    nextVisits={'signature':('借我一刻鐘','不許先翻'),'stoneSeat':('今日我試過了','最暖的那一刻'),
                'honeyShare':('這不，來問你了','七圈繩'),'slowPetal':('試了三晚','兩張並排的小凳')}
    phase3g=[(scene,'a',v[0]) for scene,v in voidGuides.items()]+[(scene,'b','') for scene in fieldTales]
    phase3g+=[(scene,'c',mode) for scene in nextVisits for mode in ('now','later')]
    summitGuides={'peak':('rest','先將巔峰修為修滿','自訂閉關'),'polish':('rest','6 個月','打磨根基'),
                  'swiftBase':('rest','3 個月','打磨根基'),'shortLife':('bag','不宜整年閉關','延壽果')}
    summitVisits={'myShare':('芝麻最多','蜜少'),'twoStools':('差了兩寸','改了又改'),
                  'restDay':('那位老丈','向陽的草坡'),'twoKnocks':('門漆','回兩聲')}
    phase3h=[(scene,'a',v[0]) for scene,v in summitGuides.items()]+[('summitReward','a','claim')]
    phase3h+=[(scene,'c',mode) for scene in summitVisits for mode in ('now','later')]
    newGuides.update(summitGuides)
    newVisits.update(summitVisits)
    finalVisits={'freeMorning':('你贏面大些','正經答覆'),'openDoor':('連等人敲完','門外得是你')}
    phase3i=[(scene,'c',mode) for scene in finalVisits for mode in ('now','later')]
    newVisits.update(finalVisits)
    newGuides.update(voidGuides)
    newTales.update(fieldTales)
    newVisits.update(nextVisits)
    newGuides.update(tribGuides)
    newTales.update(moreTales)
    newVisits.update(moreVisits)
    guides.update(newGuides)
    tales.update(newTales)
    visits.update(newVisits)
    fresh=[('lake','a','field'),('ruin','a','field'),('dan','a','bag')]
    fresh+=[(name,'b','') for name in ('v2_lamp','v2_locust','v2_watch')]
    fresh+=[(name,'c',mode) for name in ('solo','fear','cloudSea','river') for mode in ('now','later')]
    batch=[('manual','a','field'),('equip','a','equip'),('study','a','manuals'),('lantern','b','')]
    batch+=[(name,'c',mode) for name in ('kite','mapHome','porridge','spar') for mode in ('now','later')]
    phase3=[('foundation','a','foundationPill'),('recover','a','heal'),('well','b','')]
    phase3+=[(name,'c',mode) for name in ('journey','tea','lamp') for mode in ('now','later')]
    for scene,group,action in phase3i+phase3h+phase3g+phase3f+phase3e+phase3d+fresh+batch+phase3+[('migration','d','h14'),('migrationHigh','d','h14'),('apprentice','d','h15'),('herbs','a','pill'),('empty','a','rest'),('injury','a','bag'),('school','b',''),('ferry','b',''),('path','a','sect'),('path','a','tour'),('mason','b',''),('visit','c','now'),('visit','c','later'),('season','c','now'),('season','c','later'),('rain','c','now'),('rain','c','later')]:
        tap('.acts [data-preview] button')
        if group:
            tap('[data-group='+group+']')
            # 選了分類就換頁：清單在最上面，不必往下捲才看得到
            box=p.locator('#previewChoices button').first.bounding_box()
            assert box and box['y']<p.viewport_size['height']-60 and not p.locator('[data-group=a]').is_visible()
        with p.expect_navigation():tap('[data-scene='+scene+']')
        rotate()
        if scene in guides or scene in tales or scene in visits:
            p.set_viewport_size(dict(width=640,height=320) if action=='later' or scene=='spirit' else dict(width=320,height=640))
            p.wait_for_timeout(300)
        if group=='d':
            accept=f'[data-m=wtacc][data-id={action}]'
            assert p.locator(accept).is_visible()
            with p.expect_navigation():tap('#card [data-preview] button:nth-child(2)')
            assert before==snapshot()
            # 歸頂後第二下可能落在「放棄」，用相同螢幕座標連點。
            w,h={'migration':(320,640),'migrationHigh':(640,320),'apprentice':(390,844)}[scene]
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(500)
            el=p.locator(accept)
            el.evaluate("e=>e.scrollIntoView({block:'center'})")
            p.wait_for_timeout(200)
            rect=el.bounding_box()
            assert p.locator('#card').evaluate('c=>c.scrollTop')>0
            for _ in range(2):
                p.touchscreen.tap(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
            p.wait_for_timeout(250)
            assert p.locator('#card').evaluate('c=>!c.scrollTop&&!c.parentElement.scrollTop')
            assert p.locator('[data-m=wtdrop]').count()==1 and p.locator('.wt-locked li').count()==4
            assert not p.locator('[data-m=wtacc]:enabled').count()
            for m in ['wtnav','wtgo']:tap(f'[data-m={m}][data-id={action}]')
            assert p.locator('[data-m=ch]').count()==3
            tap('[data-m=ch][data-i="0"]')
            tap('[data-m=wtback]')
            tap(f'[data-m=wtpay][data-id={action}]')
            assert p.locator('[data-m=wtpick]').count()==dict(migration=3,migrationHigh=4,apprentice=2)[scene]
            tap(f'[data-m=wtpick][data-id="{action}:0"]')
            assert not p.locator(accept).count() and not p.locator('[data-m=wtpay]').count()
        elif scene=='summitReward':
            assert '九霄圓滿' in p.inner_text('#mqBar') and not p.locator('#xtAdvice button').count()
            tap('#mqBar')
            tap('[data-m=xtclaim][data-id=xt8]')
            assert not p.locator('[data-m=xtclaim][data-id=xt8]').count()
        elif group=='a':
            if scene in guides:
                assert guides[scene][1] in p.inner_text('#xtAdvice')
                assert p.evaluate('''[...document.querySelectorAll("#xtAdvice button")].every(x=>x.offsetWidth>=44&&x.offsetHeight>=44)&&["small",".xt-line span"].every(x=>getComputedStyle(document.querySelector("#xtAdvice "+x)).fontSize==="14px")''')
            if scene in ('lake','ruin','dan'):
                assert dict(lake='今年墜星湖開啟',ruin='今年未開',dan='降塵丹')[scene] in p.inner_text('#xtAdvice')
            tap('#xtAdvice [data-xtgo='+action+']')
            if scene=='path':assert ('宗門・書院' if action=='sect' else '下山遊歷') in p.inner_text('#card')
            if scene=='foundation':
                assert '築基丹' in p.inner_text('#card .items') and p.locator('[data-m=brew]').first.is_enabled()
            if scene=='recover':assert '療傷' in p.inner_text('#card')
            if scene in newGuides:assert newGuides[scene][2] in p.inner_text('#card')
            if scene=='voidPill':assert p.locator('[data-bag][open] [data-m=use][data-id=poxu]').is_visible()
            if scene in ('fusionShort','fusionReady','fusionResume'):
                assert p.locator('[data-fold=law][open] [data-m=fusego]:enabled').count()==int(scene!='fusionShort')
            if scene=='wardCraft':assert p.locator('[data-m=draw][data-id=hus]').is_enabled()
            if scene=='lawStudy':assert p.locator('[data-fold=law][open]').count()
            if scene=='soul':tap('#card [data-m=close]')
            if scene=='soulPill':assert p.locator('[data-m=brew]').first.is_enabled()
            if scene=='natal':assert p.locator('[data-m=natal]').is_enabled()
            if scene=='spirit':assert '百草谷' in p.inner_text('#card')
            if scene=='arrays':assert p.locator('[data-zhen=arr][open] [data-m=zbuild][data-id=yangling]').is_enabled()
            if scene=='manual':assert '外出歷練' in p.inner_text('#card')
            if scene=='equip':assert p.locator('[data-m=eq]').first.is_enabled()
            if scene=='study':assert p.locator('[data-m=canwu]').first.is_enabled()
            if scene in ('lake','ruin'):assert '古修遺跡' in p.inner_text('#card')
            if scene=='dan':assert '降塵丹' in p.inner_text('#card')
        elif scene.startswith('v2_'):
            if scene in tales:
                choice,word=tales[scene]
                p.locator('[data-m=ch]').filter(has_text=choice).tap()
                rotate()
            else:
                word=dict(v2_lamp='晚歸',v2_locust='地圖',v2_watch='嗓門')[scene]
                tap('[data-m=ch]:visible')
            assert '已記入因果簿' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert word not in p.inner_text('#card')
            tap('[data-m=echoBack]')
            tap('[data-m=previewTale]')
            if scene=='v2_lamp' or (scene in tales and scene not in ('v2_escort','v2_chart','v2_scroll')):
                tap('[data-m=ch]:visible')
                tap('[data-m=previewTale]')
            assert '已補記回音' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert word in p.inner_text('#card')
        elif scene=='lantern':
            tap('[data-m=romc][data-i="2"]')
            assert '在燈座嵌入聚靈陣石' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert '未了' in p.inner_text('#card') and '月牙' not in p.inner_text('#card')
            tap('[data-m=echoBack]')
            tap('[data-m=previewLantern]')
            assert '已補記回音' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert '月牙' in p.inner_text('#card')
        elif scene=='well':
            tap('[data-m=ch][data-i="3"]')
            assert '已記入因果簿' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert '竹棚' not in p.inner_text('#card')
            tap('[data-m=echoBack]')
            tap('[data-m=previewWell]')
            tap('[data-m=ch]:visible')
            tap('[data-m=previewWell]')
            assert '已補記回音' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert '竹棚' in p.inner_text('#card')
        elif scene=='mason':
            tap('[data-m=ch][data-i="2"]')
            assert '看著那尊半身像' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert '石紋' not in p.inner_text('#card')
            tap('[data-m=echoBack]')
            tap('#card [data-preview] button')
            assert p.locator('[data-group=a]').is_visible()
            tap('[data-dismiss]')
            tap('[data-m=previewMason]')
            assert '已補記回音' in p.inner_text('#card')
            tap('[data-m=echo]')
            assert '石紋' in p.inner_text('#card')
        elif group=='b':
            if scene=='school':tap('[data-m=ch][data-i="1"]')
            else:
                tap('[data-m=echo]')
                assert '可回訪' in p.inner_text('#card')
                tap('[data-m=echoBack]')
                tap('[data-m=previewEcho]')
            tap('[data-m=echo]')
            assert ('已親眼看到回音' if scene=='ferry' else '把字帖掛回教室') in p.inner_text('#card')
        else:
            assert '洞府外有人留了口信' in p.inner_text('#card')
            if action=='now':tap('[data-m=close]')
            else:
                tap('[data-m=previewLater]')
                tap('[data-m=visitRead]')
            if scene in visits:
                assert visits[scene][action=='later'] in p.inner_text('#card')
                if scene in finalVisits:
                    name,title,who={'freeMorning':('謝清虛','圈起來的清早','xieqx'),
                                    'openDoor':('無名','換我來開門','wuming')}[scene]
                    assert name in p.inner_text('#card h3') and p.inner_text('#card h4')==title
                    if action=='later':
                        tap('#card [data-m=rlist]')
                        assert not p.locator(f'[data-m=visitRead][data-id="{who}:{scene}"]').count()
            else:assert {'visit':'嫩芽','season':'藥廬','rain':'下次下雨，換我撐傘','journey':'遠門','tea':'驅寒','lamp':'燈','kite':'紙鳶','mapHome':'門','porridge':'粥','spar':'半息','solo':'獨自','fear':'半步','cloudSea':'雲海','river':'一起'}[scene] in p.inner_text('#card')
        rotate()
        if before!=snapshot():
            old,new=dict(json.loads(before)),dict(json.loads(snapshot()))
            print([(k,len(old.get(k,"")),len(new.get(k,"")),new.get(k,"")[:100]) for k in old.keys()|new.keys() if old.get(k)!=new.get(k)])
        assert before==snapshot()
        if scene=='herbs':
            with p.expect_navigation():p.locator('#card [data-preview] button').nth(1).tap()
            assert p.locator('[data-xtgo=pill]').is_visible()
        if scene in ('school','apprentice'):p.reload()
        else:
            with p.expect_navigation():p.locator('[data-preview] button:visible').filter(has_text='退出試玩').last.tap()
            # 試玩返回同分類，關閉後才回到先前的原進度。
            if group:
                p.locator('[data-scene='+scene+']').first.wait_for(state='visible')
                tap('[data-dismiss]')
            p.locator('[data-group=recent]').wait_for(state='visible')
            tap('[data-dismiss]')
        assert before==snapshot() and '原進度' in p.inner_text('body')
        print('PASS',scene,action)
    assert not errors,errors
