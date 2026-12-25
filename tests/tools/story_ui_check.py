"""故事畫面在手機直式與橫式：不橫向溢出、每個選項都能捲到並點下、結果畫面有按鈕可離開。
用法：python3 tests/tools/story_ui_check.py <index.html> [截圖資料夾]"""
import sys, json
from playwright.sync_api import sync_playwright
src = sys.argv[1]; shots = sys.argv[2] if len(sys.argv) > 2 else None
html = open(src, encoding='utf-8').read().replace('var COVER_ON=true', 'var COVER_ON=false').replace('function startBattle(j,fe){', 'window.__ev=s=>eval(s);function startBattle(j,fe){', 1)
URL = 'https://ron851009.github.io/jiuxiao-game/'
CASES = [('v2_feast', 4, 'gh', 3), ('v2_feast', 3, 'g', 3), ('v2_relief', 3, 'zm', 4), ('v2_truce', 3, 'cp', 5), ('v2_lamp', 4, 'k', 1), ('v2_flood', 3, 'd', 4), ('v2_escort', 4, 'x', 3)]
fails = 0
with sync_playwright() as p:
    for name, vp in [('直式 390×844', {'width': 390, 'height': 844}), ('直式 360×740', {'width': 360, 'height': 740}), ('橫式 844×390', {'width': 844, 'height': 390}), ('橫式 740×360', {'width': 740, 'height': 360})]:
        b = p.chromium.launch(); pg = b.new_page(viewport=vp, service_workers='block', has_touch=True, is_mobile=True); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == URL else r.abort())
        pg.goto(URL); pg.locator('[data-m=introok]').click(); pg.fill('#nmIn', '測')
        pg.locator('[data-m=begin]').click(); pg.locator('[data-m=mode_select][data-id=free]').click(); pg.locator('[data-m=mode_confirm]').click(); pg.wait_for_timeout(400)
        for sid, seg, f, realm in CASES:
            pg.evaluate("""a=>window.__ev(`closeModal();S.realm=${a[3]};S.stage=3;S.bag.heal=1;S.tn={${a[0]}:{s:${a[1]-1},x:0,f:'${a[2]}',h:[],m:0,d:0,v:0}};curArea=AREAS.find(x=>x.id===SV2['${a[0]}'].a)||TOURS.find(x=>x.id===SV2['${a[0]}'].a);curEv=svSeg('${a[0]}',${a[1]});renderEvent()`)""", [sid, seg, f, realm])
            pg.wait_for_timeout(250)
            n = pg.locator('#modal[open] [data-m=ch]').count()
            ow = pg.evaluate("()=>document.documentElement.scrollWidth-innerWidth")
            reach = []
            for i in range(n):
                btn = pg.locator('#modal[open] [data-m=ch]').nth(i); btn.scroll_into_view_if_needed()
                bb = btn.bounding_box(); reach.append(bool(bb) and bb['y'] >= 0 and bb['y'] + min(bb['height'], 20) <= vp['height'] and bb['x'] >= 0 and bb['x'] + bb['width'] <= vp['width'] + 1)
            if shots: pg.screenshot(path=f"{shots}/{sid}_{seg}_{vp['width']}x{vp['height']}.png")
            last = pg.locator('#modal[open] [data-m=ch]').nth(n - 1); last.scroll_into_view_if_needed(); last.tap(); pg.wait_for_timeout(350)
            if pg.locator('#modal[open] [data-m=ch]').count():  # 打鬥選項會進戰鬥畫面
                pass
            res_btn = pg.locator('#modal[open] button').count()
            ow2 = pg.evaluate("()=>document.documentElement.scrollWidth-innerWidth")
            ok = n > 0 and ow <= 0 and ow2 <= 0 and all(reach) and res_btn > 0
            fails += not ok
            print('PASS' if ok else 'FAIL', name, sid, seg, f, '選項', n, '可點', reach, '橫向溢出', ow, ow2, '結果按鈕', res_btn)
            pg.evaluate("()=>window.__ev('closeModal();BT=null')")
        print(name, 'errs', errs[:3]); fails += bool(errs); b.close()
print('全部', 'PASS' if not fails else 'FAIL')
