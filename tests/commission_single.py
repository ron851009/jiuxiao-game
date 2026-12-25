"""Single-order board regression, isolated storage and synthetic characters."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url='https://jiuxiao-test.pages.dev/'
html=Path('index.html').read_text().replace('var COVER_ON=true', 'var COVER_ON=false')
slot='jiuxiao_map_rebased_v1_slot_1'
with sync_playwright() as pw:
    b=(pw.webkit.launch(executable_path=pw.webkit.executable_path) if os.getenv('WEBKIT')
       else pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH')))
    for width,height,mobile in [(320,640,True),(640,320,True),(1280,650,False)]:
        p=b.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,has_touch=mobile,service_workers='block')
        p.set_default_timeout(5000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html;charset=utf-8') if r.request.url==url else r.abort())
        p.add_init_script("try{localStorage.setItem('jx_home','old')}catch{}")
        p.goto(url)
        def press(selector):
            el=p.locator(selector).first
            if mobile:el.tap()
            else:el.click()
        def saved():return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',slot)
        def board():
            press('[data-a=wt]')
            p.wait_for_timeout(400)
        def locked(n):
            assert p.locator('[data-m=wtdrop]').count()==n
            assert p.locator('[data-m=wtacc]').count()
            assert not p.locator('[data-m=wtacc]'+(':enabled' if n else ':disabled')).count()
            assert ('一次只能接一件，交付、放棄或失敗後可接下一件' in p.inner_text('#card'))==bool(n)
        def restore(wt):
            p.evaluate('([k,o])=>localStorage.setItem(k,JSON.stringify(o))',[slot,dict(seed,realm=5,m=100,day=0,wt=wt)])
            p.reload()
            board()
        press('[data-m=introok]')
        p.fill('#nmIn','驗收')
        for k in ['begin','mode_select][data-id=free','mode_confirm']:press('[data-m='+k+']')
        p.wait_for_timeout(500)
        seed=saved()
        cards=[dict(k=k,slot=i,amt=amt) for i,(k,amt) in enumerate(zip(['5-0','5-1','5-3','h14','5-4'],[720,816,864,960,1440]))]
        restore(dict(m=100,cards=cards,acc=[],done={}))
        card=p.locator('#card')
        card.evaluate('el=>el.scrollTop=el.scrollHeight')
        before=card.evaluate('el=>el.scrollTop')
        bg=p.evaluate('window.scrollY')
        assert before>0
        press('[data-m=wtacc][data-id="5-4"]')
        p.wait_for_timeout(300)
        pos=card.evaluate("""c=>[c.scrollTop,c.parentElement.scrollTop,
          c.querySelector('.wt-list b').getBoundingClientRect().bottom-c.getBoundingClientRect().bottom]""")
        print(width,'scroll',before,pos)
        assert pos[:2]==[0,0] and pos[2]<=0 and p.evaluate('window.scrollY')==bg
        locked(1)
        assert saved()['wt']['cards']==cards[:-1]
        assert p.locator('.wt-locked li').count()==4
        assert p.locator('[data-m=wtacc]:disabled').count()==5
        card.evaluate('el=>el.scrollTop=el.scrollHeight')
        p.locator('[data-m=wtdet][data-id=h14]').scroll_into_view_if_needed()
        scroll=card.evaluate('el=>el.scrollTop')
        press('[data-m=wtdet][data-id=h14]')
        p.wait_for_timeout(200)
        assert abs(card.evaluate('el=>el.scrollTop')-scroll)<=1 and '獵場' in card.inner_text()
        p.reload()
        board()
        locked(1)
        press('[data-m=wtdrop]')
        locked(0)
        press('[data-m=wtacc][data-id="5-3:m"]')
        assert saved()['wt']['acc'][0]['amt']==724 and saved()['wt']['acc'][0]['mat']=='core2'
        locked(1)
        press('[data-m=wtdrop]')
        locked(0)
        legacy=[dict(k='5-1',m0=99,st=0,amt=816),dict(k='h14',m0=100,st=2,amt=960)]
        restore(dict(m=100,cards=[cards[2]],acc=legacy,done={}))
        locked(2)
        assert saved()['wt']['acc']==legacy
        press('[data-m=wtdrop][data-id="5-1"]')
        locked(1)
        press('[data-m=wtpay]')
        press('[data-m=wtback]')
        locked(1)
        press('[data-m=wtpay]')
        press('[data-m=wtpick][data-id="h14:2"]')
        locked(0)
        press('[data-m=wtacc][data-id="5-3"]')
        assert saved()['wt']['acc'][0]['amt']==864 and not saved()['wt']['acc'][0].get('mat')
        restore(dict(m=100,cards=[cards[2]],acc=[dict(legacy[0],m0=98)],done={}))
        locked(0)
        assert not errors,errors
        print('PASS',width,height,'details, reload, legacy, pending, cancel, payout, drop, both prices, expiry')
        p.close()
    b.close()
