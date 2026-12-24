"""V17.6.61 法寶強化新制：10 次機會、成功率、材料、舊存檔換算與各頁顯示。從儲存庫根目錄執行 python tests/enhance.py"""
import json
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://ron851009.github.io/jiuxiao-game/'
ANCHOR = 'function startBattle(j,fe){'


def check(ok, label):
    if not ok:
        raise AssertionError(label)
    print('PASS', label, flush=True)


def run(browser, width, height):
    print(f'--- {width}x{height} ---', flush=True)
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    assert html.count(ANCHOR) == 1
    html = html.replace(ANCHOR, 'window.__ev=s=>eval(s);' + ANCHOR)
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, service_workers='block')

    def serve(route):
        u = route.request.url
        f = ROOT / u.replace(URL, '')
        if u == URL:
            route.fulfill(body=html, content_type='text/html; charset=utf-8')
        elif u.startswith(URL) and f.is_file():
            route.fulfill(path=str(f))
        else:
            route.abort()
    ctx.route('**/*', serve)
    ctx.add_init_script('let seed=11;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);')
    p = ctx.new_page()
    p.set_default_timeout(5000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(URL)

    def ev(s):
        return json.loads(p.evaluate('s=>{const r=window.__ev(s);return JSON.stringify(r===undefined?null:r)}', s))

    def char(x=''):
        ev("S=Object.assign(newChar('甲'),{sex:'m',race:'ren'});S.fate={id:'free'};creating=false;delete S.needMode;log('入山修行');curEv=null;pgInj=null;h2Hide();"
           "S.realm=2;S.stage=1;S.xw=2400;S.m=600;S.age=66*12;S.stones=860;S.flags.explored=1;S.flags.su=1;S.bag.huo=3;S.bag.herb=6;"
           + x + ";closeModal();render();0")

    def go(js):
        ev(js + ';0')
        p.wait_for_timeout(50)

    def tap(q):
        p.locator(q).first.tap()
        p.wait_for_timeout(50)


    base = "S.realm=4;S.stage=1;S.stones=99999;"
    card = lambda: p.locator('#card').inner_text()
    RATE = [100, 95, 90, 85, 75, 65, 55, 45, 35, 25]

    # 成功率與材料
    char(base + "S.arts=[mkArt('jia',2,1)];S.arts[0].u='a'")
    got = ev("[...Array(10)].map((_,l)=>[enhRate({b:'jia',lv:l}),enhNeed({lv:l})])")
    check([x[0] for x in got] == RATE, '成功率 100 到 25')
    check([x[1] for x in got] == [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], '礦石用量 1 到 5')
    char(base + "S.org={id:'qingyun',t:'sect',r:3,c:0,m0:S.m,joined:S.m,strike:0,best:0,earned:0}")
    check(ev("[enhRate({b:'jian',lv:0}),enhRate({b:'jian',lv:9}),enhRate({b:'jia',lv:9})]") == [100, 35, 25], '青雲宗劍器 +10%，最高 100%')
    check('不掉耐久' not in ev('JSON.stringify(SECTS.qianji)') if ev("typeof SECTS!=='undefined'") else True, '千機樓說明已刪')

    # 全成功、全失敗
    for r, lv in ((0, 10), (0.9999, 1)):
        char(base + "S.arts=[mkArt('jia',2,1)];S.arts[0].u='a';S.arts[0].dur=80;S.bag={copper:99};S.qi.scrap=0")
        x = ev(f"(()=>{{const R=Math.random;Math.random=()=>{r};for(let i=0;i<13;i++)enhArt('a');Math.random=R;const a=S.arts[0],m=qMsg;qMsg='';return [a.lv,a.et,a.dur,S.qi.scrap,S.bag.copper,enhLeft(a),m]}})()")
        used = 30 if r == 0 else 10
        check(x[:4] == [lv, 10, 80, 0] and x[5] == 0, f'只能 10 次，不掉耐久、不給碎屑（+{lv}）')
        check(x[4] == 99 - used, f'扣礦石 {used}，用完後不再扣')
        check('就此定型' in x[6], '最後一次提示定型')
    char(base + "S.arts=[mkArt('jia',2,1)];S.arts[0].u='a';S.bag={copper:0}")
    check(ev("(()=>{enhArt('a');return enhLeft(S.arts[0])})()") == 10, '沒礦石不扣次數')

    # 大量抽樣，平均與 +10 機率
    r = ev("(()=>{let s=77,R=Math.random;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};let n=20000,sum=0,top=0;const B=S.bag;for(let i=0;i<n;i++){S.arts=[{...mkArt('jia',2,1),u:'a'}];S.bag={copper:99};for(let k=0;k<10;k++)enhArt('a');sum+=S.arts[0].lv;top+=S.arts[0].lv===10}Math.random=R;qMsg='';return [sum/n,top/n]})()")
    check(abs(r[0] - 7.36) < .05 and .005 < r[1] < .011, f'兩萬件平均 +{r[0]:.2f}、+10 占 {r[1]*100:.2f}%')

    # 舊存檔換算
    L = ev("[0,3,7,10].map(l=>enhTxt({b:'jia',gr:2,lv:l})).concat([13,20].map(l=>enhTxt({b:'jia',gr:2,lv:l,natal:1})))")
    check(L == ['可強化 10/10', '可強化 7/10', '可強化 3/10', '已定型', '已定型', '已定型'], '舊存檔以等級當已用次數')
    char(base + "S.arts=[mkArt('jian',3,1),mkArt('jia',3,1),mkArt('jie',2,1)];S.arts.forEach((a,i)=>a.u='u'+i);S.arts[0].lv=15;S.arts[0].natal=1;S.arts[1].lv=3;S.eq={wpn:'u0',arm:'u1',acc:null};S.bag={meteor:20,copper:9,iron:9}")
    pw0 = ev("artPow(S.arts[0])")
    check(abs(pw0 - ev("AVAL.jian[3]*1.15*(1+.06*15)*1.3")) < 1e-6, '本命 +15 威力照舊')
    ev("enhArt('u0');0")
    check(ev("[S.arts[0].lv,S.bag.meteor]") == [15, 20], '本命 +15 不能再強化，也不扣礦石')

    # 法寶頁
    go("artModal()")
    t = card()
    check('已定型' in t and '可強化 7/10' in t and '可強化 10/10' in t, '法寶頁寫明剩餘次數')
    check('強化成功率 85%' in t and '+20' not in t, '法寶頁寫明成功率，沒有舊上限')
    check(p.locator('#card [data-m=enh][data-id=u0]').is_disabled(), '定型的按鈕不能按')
    N = '失敗不壞、不掉級，只耗一次機會與材料'
    sec = lambda n: p.locator('#card .pg-card').filter(has_text=n).first.inner_text()
    check(N in sec('玄鐵甲') and N not in sec('青鋒劍'), '可強化的卡片寫明失敗規則，定型的不寫')
    check(ev("$('card').textContent.split('失敗不壞').length") >= 3, '法寶頁說明也有失敗規則')
    check(ev("$('card').scrollWidth<=$('card').clientWidth+1"), '法寶頁不超寬')
    tap('#card [data-m=enh][data-id=u1]')
    msg = p.locator('#buyPopOv').inner_text()
    check('強化成功' in msg or '法寶無損' in msg, '強化後有結果')
    check('還能強化 6 次' in msg and ev("S.arts[1].et") == 4, '提示剩餘 6 次並記錄')
    tap('#buyPopOk')
    check('可強化 6/10' in card(), '強化後次數更新')
    before = ev("(()=>{save();return S.arts.map(a=>[a.u,a.lv,a.et??null,!!a.natal])})()")
    p.reload()
    p.wait_for_timeout(400)
    check(ev("S.arts.map(a=>[a.u,a.lv,a.et??null,!!a.natal])") == before and before[1][2] == 4, '重新載入後次數與等級不變')

    # 器房
    go("pgQi='fix';h2Go('qi')")
    t = card()
    check('可強化 6/10' in t and '已定型' in t and '強化成功率' in t, '器房寫明次數與成功率')
    check(ev("$('card').scrollWidth<=$('card').clientWidth+1"), '器房不超寬')
    go("closeModal();S.arts[0].natal=0;S.eq={wpn:'u0',arm:null,acc:null};artModal()")
    tap('#card [data-m=pgnatal]')
    check('+20' not in card() and '效果×1.3' in card(), '祭煉說明沒有舊上限')
    go("closeModal();pgQi='fix';h2Go('qi')")
    check(N in card(), '器房寫明失敗規則')
    check(f"修復強化 {ev('S.arts.length')}" in card(), '修復強化的件數正確')

    # 百藝開放前（第一世新角色）
    char("S.realm=1;S.stage=0;S.stones=99;S.flags.explored=0;S.unl={lq:1};S.arts=[mkArt('jian',1,1),mkArt('jie',1,0)];S.arts.forEach((a,i)=>a.u='u'+i);S.eq={wpn:'u0',arm:null,acc:null};S.bag={iron:9}")
    check(ev("!!h2Lock('qi')&&!h2Lock('art')"), '法寶已開放、百藝未開放')
    go('artModal()')
    check(card().count('百藝開放後可強化') == 2 and p.locator('#card [data-m=enh]').count() == 0, '裝備中與儲物都提示百藝開放後可強化')
    check(ev("$('card').scrollWidth<=$('card').clientWidth+1"), '未開放時不超寬')
    tap('#card [data-m=pgenh]')
    check('百藝開放後可強化。完成第一次外出歷練，百藝就會開放。' in p.locator('#buyPopOv').inner_text(), '點強化說明何時開放')
    tap('#buyPopOk')
    check(p.locator('#card h2').inner_text() == '法寶' and ev("S.arts[0].lv===0&&S.bag.iron===9"), '關閉後留在法寶頁，沒有扣東西')
    go("closeModal();S.flags.explored=1;S.unl.home=1;artModal()")
    check('百藝開放後' not in card() and p.locator('#card [data-m=enh]').is_enabled(), '百藝開放後可直接強化')
    # 坊市代煉：沒有市價的鎮心砂不能代煉，靈石不會變成壞數值
    char("S.realm=6;S.stones=5000;S.flags.zxsha=1;S.bag={mojing:9,herb:20};zxshaSync()")
    ev("daiLian(RECIPES.findIndex(r=>r.id==='zxsha'),2);0")
    check(ev("[S.stones,S.bag.mojing]") == [5000, 9], '鎮心砂不能代煉，沒扣靈石和材料')
    go("shopTab='dai';shopModal()")
    check('NaN' not in card() and '鎮心砂' not in card() and '聚氣丹' in card(), '代煉頁沒有鎮心砂，其他丹照常')
    ev("daiLian(RECIPES.findIndex(r=>r.id==='qi'),2);0")
    check(ev("Number.isFinite(S.stones)&&S.stones<5000"), '其他丹代煉照常扣靈石')
    check(not errors, f'沒有錯誤 {errors}')
    ctx.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w, h in ((390, 844), (360, 740), (320, 568)):
        run(b, w, h)
    b.close()
