"""V17.6.80 轉場不透字、人物圖 35 格、仙階標籤、巔峰守關入口、天工玉實際套用。從儲存庫根目錄執行 python tests/verify.py（需要 Pillow）"""
import io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://jiuxiao-test.pages.dev/'
ANCHOR = 'function startBattle(j,fe){'
errors = []


def check(ok, label):
    if not ok:
        raise AssertionError(label)
    print('PASS', label, flush=True)


def opened(b, w, h):
    html = (ROOT / 'index.html').read_text(encoding='utf8').replace('var COVER_ON=true', 'var COVER_ON=false').replace(ANCHOR, 'window.__ev=s=>eval(s);' + ANCHOR)
    ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, service_workers='block')

    def serve(route):
        u = route.request.url.split('?')[0]
        f = ROOT / u.replace(URL, '')
        if u == URL:
            route.fulfill(body=html, content_type='text/html; charset=utf-8')
        elif u.startswith(URL) and f.is_file():
            route.fulfill(path=str(f))
        else:
            route.abort()
    ctx.route('**/*', serve)
    p = ctx.new_page()
    p.set_default_timeout(8000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)
    p.wait_for_timeout(300)
    return p, lambda s: p.evaluate('s=>window.__ev(s)', s)


def scene(p, group, k):
    """照驗收的走法：本版功能試玩 → 分類 → 情境"""
    p.evaluate('document.querySelector(".acts [data-preview] button").click()')
    p.locator(f'[data-group={group}]').click()
    with p.expect_navigation():
        p.locator(f'[data-scene={k}]').click()
    p.wait_for_timeout(500)


def main(b):
    names = {'ren_f': ('human-female', ['凡人', '煉氣', '築基', '金丹', '元嬰', '化神', '煉虛']), 'yao_m': ('half-fox-male', ['凡胎', '開靈', '鍛骨', '凝珠', '蛻凡', '妖神', '妖聖']), 'yao_f': ('half-cat-female', ['凡胎', '開靈', '鍛骨', '凝珠', '蛻凡', '妖神', '妖聖']),
             'mo_m': ('ancient-male', ['凡軀', '引魔', '鑄骨', '凝煞', '鍛魂', '魔尊', '魔聖']), 'mo_f': ('ancient-female', ['凡軀', '引魔', '鑄骨', '凝煞', '鍛魂', '魔尊', '魔聖'])}
    art = ['mortal', 'lianqi', 'zhuji', 'jindan', 'yuanying', 'huashen', 'lianxu']
    for w, h in ((390, 844), (375, 667), (430, 932)):
        p, ev = opened(b, w, h)
        for n, (k, (pre, realm)) in enumerate(names.items()):
            if n == 0 or w == 390:
                scene(p, 'g', 'face_' + k)
            for i, r in enumerate(realm):
                p.wait_for_function("t=>document.querySelector('.face-bar').innerText.includes(t)&&!document.querySelector('.face-bar').innerText.includes('載入中')", arg=f'{n * 7 + i + 1}／35')
                t = p.locator('.face-bar').inner_text()
                q = ev("(im=>[im.getAttribute('src'),im.naturalWidth,im.naturalHeight,getComputedStyle(im).objectFit,document.documentElement.scrollHeight-innerHeight])($('h2Art'))")
                check(q[0] == f'./img/art/{pre}-{art[i]}.jpg' and q[1:3] == [720, 1280] and q[3] == 'cover' and q[4] <= 1 and r in t and t.count('✓') == 3 and '✗' not in t, f'{w}×{h} {pre} {r} 圖正確、不變形、不捲動')
                p.locator('.face-bar button').last.click()
        p.context.close()

    # 仙階粉金、巔峰守關
    p, ev = opened(b, 390, 844)
    scene(p, 'h', 'goldTag')
    gold = {}
    for k, want in (('mat', '四階妖丹'), ('ore', '天工玉'), ('pills', '')):
        if k != 'mat':
            p.locator(f'#card [data-m=pgbag][data-id={k}]').click()
            p.wait_for_timeout(200)
        gold[k] = ev("[...$('card').querySelectorAll('.tn.g5')].map(e=>[e.textContent,getComputedStyle(e).color])")
        check(any(want in x[0] for x in gold[k]) and all(x[1] == 'rgb(244, 191, 166)' for x in gold[k]), f'行囊看得到仙階粉金 {[x[0] for x in gold[k]]}')
    scene(p, 'h', 'peakGate')
    b1 = p.locator('.pg-dock .gdpk button').first
    check('挑戰境界守關' in b1.inner_text() and b1.is_enabled() and b1.is_visible(), '衝關面板有挑戰境界守關')
    b1.click()
    p.wait_for_timeout(500)
    check('築基' in p.locator('#card').inner_text() and p.locator('[data-m=gdgo]').count() == 3, '進得去守關頁，三檔難度')
    p.locator('[data-m=gdgo]').first.click()
    p.wait_for_timeout(600)
    check(ev("!!S.gd.cur&&curArea.gd==='zhuji'"), '可以開打')

    # 天工玉：開關、+15%、扣一顆、取消不扣
    st = "[S.bag.tgy||0,S.bag.meteor,S.arts[0].lv,S.arts[0].et??S.arts[0].lv]"

    def ask():
        p.locator('#card [data-m=enh]:not([disabled])').first.click()
        p.wait_for_timeout(420)
    scene(p, 'h', 'jadeHave')
    s0 = ev(st)
    check(s0[0] == 2, '開始持有兩顆')
    ask()
    a = p.locator('#enhAskOv')
    check('55%' in a.inner_text() and '原本' not in a.inner_text(), '開關沒開：成功率 55%')
    p.locator('#enhAskJade').click()
    check('70%' in a.inner_text() and '原本 55%＋天工玉 15%' in a.inner_text() and ev('enhRate(S.arts[0])') == 70, '打開後 55% → 70%')
    p.locator('#enhAskNo').click()
    check(ev(st) == s0 and a.is_hidden(), f'取消：天工玉、材料、次數都不變 {s0}')
    for roll, ok in ((.69, 1), (.71, 0)):
        scene(p, 'h', 'jadeHave')
        ask()
        p.locator('#enhAskJade').click()
        ev(f'Math.random=()=>{roll};0')
        p.locator('#enhAskOk').click()
        s = ev(st)
        check(s == [1, s0[1] - 8, s0[2] + ok, s0[3] + 1], f'擲出 {roll:.0%}：{"成功" if ok else "失敗"}，天工玉扣 1 顆 {s}')
    scene(p, 'h', 'jadeHave')
    r = ev("(()=>{const out=[];for(const on of [false,true]){enhJade=on;let w=0,j=0;for(let i=0;i<20000;i++){S.arts[0].lv=6;S.arts[0].et=6;S.bag={meteor:99,tgy:2};enhArt(S.arts[0].u);w+=S.arts[0].lv===7;j+=2-S.bag.tgy}out.push(w/200,j)}qMsg='';return out})()")
    check(abs(r[0] - 55) < 1.5 and abs(r[2] - 70) < 1.5 and r[1] == 0 and r[3] == 20000, f'實際強化兩萬次：沒放 {r[0]:.1f}%、放了 {r[2]:.1f}%，放了每次扣 1 顆')
    p.context.close()

    # 轉場：把動畫放慢，拍內容淡入的第一刻，畫面上不能有任何比底色亮的東西
    p, ev = opened(b, 390, 844)
    scene(p, 'g', 'face_ren_f')
    ev("document.querySelector('.face-bar').remove();S.realm=6;S.stage=2;render();document.head.insertAdjacentHTML('beforeend','<style>*,*::before,*::after{animation-duration:8s!important;transition-duration:8s!important}</style>');0")
    p.wait_for_timeout(400)
    bright = lambda: sum(Image.open(io.BytesIO(p.screenshot())).convert('L').histogram()[80:])
    check(bright() > 20000, '對照：首頁本來有很多亮的文字')
    story = lambda t, n: f"(S.tn??={{}}).{t}={{s:{n - 1},x:0,f:'',h:[],m:S.m,d:0,v:0}};showEvent(AREAS.find(a=>a.id==='jiuyou'),EVENTS.find(e=>e.id==='tn_{t}_{n}'))"
    for n, js in (('九幽選路', "jyEntryModal(AREAS.findIndex(a=>a.id==='jiuyou'))"), ('九幽事件', story('jy_youming', 1)), ('法則大成', "S.law={ice:1};S.lawStudy={k:'ice',p:119};S._lawk=1;seclude(1)"), ('遇到靈物', "S.lw=[];showEvent(AREAS.find(a=>a.id==='lake'),EVENTS.find(e=>e.id==='lw_taichu'))"),
                  ('一般事件', "showEvent(AREAS.find(a=>a.id==='valley'),EVENTS.find(e=>e.a==='valley'&&!e.tnId&&!e.gd&&!e.beast&&!e.lw))"), ('地點頁', "placeModal('valley')")):
        ev('mileQ=[];curEv=null;closeModal();h2Hide();0')
        p.wait_for_timeout(100)
        ev(js + ';0')
        x = bright()
        check(x == 0 and ev("getComputedStyle($('modal')).opacity") == '1', f'{n}：從首頁進場，第一刻全黑（亮點 {x}）')
    # 已經開著別的頁面，換到場景圖
    ev("curEv=null;closeModal();placeModal('valley');0")
    p.wait_for_timeout(100)
    ev("$('modal').classList.remove('pg-in');0")
    check(bright() > 5000, '對照：地點頁有文字')
    ev(story('jy_boss', 1) + ';0')
    check(bright() == 0, '從別的頁面換到場景圖，也是全黑再淡入')
    ev("$('modal').classList.remove('pg-in');renderEvent();0")
    p.wait_for_timeout(100)
    check(not ev("$('modal').classList.contains('pg-in')"), '同一頁更新不重播淡入，不閃')
    p.context.close()
    check(not errors, f'沒有錯誤 {errors[:3]}')


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        main(b)
        b.close()
