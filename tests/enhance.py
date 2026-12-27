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
    html = (ROOT / 'index.html').read_text(encoding='utf8').replace('var COVER_ON=true', 'var COVER_ON=false')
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
    st = "JSON.stringify([S.bag,S.arts])"
    b0 = ev(st)
    ask = lambda: p.locator('#enhAskOv').inner_text()
    for close in ('#enhAskNo', 'blank'):
        # 在瀏覽器內連點，避免跨程序讀取彈窗的耗時超出 350 ms 防連點時限。
        elapsed = p.evaluate('''() => {
            document.querySelector('#card [data-m=enh][data-id=u1]').click();
            const gap = window.__ev('Date.now()-enhAskAt');
            document.querySelector('#enhAskOk').click();
            return gap;
        }''')
        check(0 <= elapsed < 350, '第二次點擊落在防連點時限內')
        check(p.locator('#enhAskOv').is_visible() and not p.locator('#buyPopOv').is_visible() and ev(st) == b0, '點強化先出確認，還沒扣東西')
        check(all(x in ask() for x in ('玄鐵甲', '等級', '成功率', '消耗', '持有', '天工玉', '可強化次數')) and '剩 7 次' in ask() and '之後剩 6 次' in ask(), f'確認內容齊全 {ask()[:80]!r}')
        p.wait_for_timeout(380)
        if close == 'blank':
            p.mouse.click(6, 6)
            p.wait_for_timeout(50)
        else:
            tap(close)
        check(ev(st) == b0 and not p.locator('#enhAskOv').is_visible() and ev("$('modal').open"), f'取消（{close}）後材料與次數不變，留在法寶頁')
    tap('#card [data-m=enh][data-id=u1]')
    p.wait_for_timeout(380)
    tap('#enhAskOk')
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
    # V17.6.71 煉器每階專屬主材、熔煉說明、來源、收購目錄、標籤
    char(base + "S.arts=[];S.eq={};S.bag={core4:1,dscale:1,star:1}")
    check(ev("[1,2,3].map(g=>Object.keys(QMATS[g]))") == [['iron', 'core1'], ['copper', 'core2'], ['meteor', 'core3']], '一到三階煉器只用該階礦石與妖丹')
    go('artModal()')
    check(all(x in card() for x in ('有名法寶・熔煉', '必定成功', '不扣強化次數', '+10', '材料包', '共 16 件', '強化材料哪裡來')), '沒有任何法寶也看得到熔煉規則與材料來源')
    go('matSrc()')
    check(all(x in card() for x in ('守關者', '委託', '黑市', '貢獻堂')), '材料來源寫明守關者、委託、黑市')
    char(base + "S.arts=[mkArt('jian',4,1)]")
    check(all(x in ev('xtMat()') for x in ('守關者', '委託', '黑市')) and ev("(S.arts=[mkArt('jian',3,1)],xtMat())") == '', '第一次拿到四階以上法寶才出指引，寫明三個來源')
    check(ev("['core1','core2','core3'].map(k=>itCard(k).replace(/<[^>]*>/g,'').slice(0,2))") == ['一階', '二階', '三階'] and ev("['core4','core5','dscale'].map(k=>itCard(k).replace(/<[^>]*>/g,'').slice(0,2))") == ['四階', '五階', '六階'], '四、五階妖丹只顯示原名，龍鱗碎片標六階')
    char(base + "S.org={t:'sect',sid:'qingyun',r:2,guest:0,c:900,m0:0,joined:0,strike:0,best:0,earned:500,paid:20};S.bag={herb:2,dscale:1}")
    go('turnModal()')
    t = card()
    check('也收這些' in t and '四階妖丹' in t and '450' in t and '龍鱗碎片' in t and '750' in t and p.locator('#card [data-m=pgturn]').count() == 2, '上繳頁列出全部收購項目，沒有的不能按')
    check(ev("$('card').scrollWidth<=$('card').clientWidth+1"), '收購目錄不超寬')
    go("S.bag={};turnModal()")
    check('身上沒有可以上繳的材料' in card() and '也收這些' in card(), '兩手空空也看得到收購目錄')
    go("closeModal();exTab='mat';exAff=false;shopModal2()")
    check('不限量' in card(), '貢獻堂星辰砂標明不限量')
    go("closeModal();S.bag={core4:1,core5:1,dscale:1,star:1};bagModal()")
    check(card().count('只能出售') == 0, '強化材料不再標成只能出售')
    # V17.6.64 每階專屬材料與用量
    char(base + "S.arts=[]")
    M = lambda gr, lv: ev(f"enhMats({{b:'jia',gr:{gr},lv:{lv}}})")
    check([M(g, 9) for g in range(7)] == [{'iron': 5}, {'iron': 5}, {'copper': 5}, {'meteor': 10}, {'meteor': 15, 'core3': 2}, {'star': 15, 'core4': 2}, {'star': 20, 'core5': 2, 'dscale': 2}], '七階 +9 材料符合規格')
    check([M(6, l) for l in (0, 6, 7)] == [{'star': 4, 'core5': 1, 'dscale': 1}, {'star': 16, 'core5': 1, 'dscale': 1}, {'star': 16, 'core5': 2, 'dscale': 2}], '六階輔材 +7 起加倍')
    char(base + "S.arts=[mkArt('jian',4,1)];S.arts[0].u='a';S.bag={meteor:9}")
    check(ev("(()=>{enhArt('a');return [enhOk(S.arts[0]),S.arts[0].lv,S.bag.meteor]})()") == [False, 0, 9], '缺妖丹不能強化，也不扣礦石')
    check(ev("(()=>{S.bag.core3=1;enhArt('a');return [S.arts[0].lv,S.bag.meteor,S.bag.core3||0]})()") == [1, 6, 0], '四階同時扣星隕鐵與三階妖丹')
    check(ev("(()=>{const a={b:'jia',gr:3,lv:0},r=[];S.bag={mojing:9};r.push(Object.keys(enhMats(a))[0]);S.race='mo';r.push(Object.keys(enhMats(a))[0]);S.bag.meteor=2;r.push(Object.keys(enhMats(a))[0]);S.race='ren';return r})()") == ['meteor', 'mojing', 'meteor'], '三階只有魔道能用魔晶，且先用星隕鐵')
    char(base + "S.arts=[mkArt('jian',6,0),mkArt('jia',4,1)];S.arts.forEach((a,i)=>a.u='u'+i);S.eq={wpn:'u0',arm:'u1',acc:null};S.bag={star:3}")
    go('artModal()')
    check(all(x in card() for x in ('星辰砂3/4', '五階妖丹0/1', '龍鱗碎片0/1', '三階妖丹0/1')) and p.locator('#card .need-miss').count() >= 4, '法寶頁列出每樣材料，缺的用紅字')
    check(ev("$('card').scrollWidth<=$('card').clientWidth+1"), '多種材料不超寬')

    # 熔煉
    char(base + "S.arts=[];S.bag={};notes=[]")
    r = ev("(()=>{const out=[];const all=[...Object.keys(XS),'dr_jian','dr_jia','dr_zhu'];for(const k of all){xsGive(k);const a=S.arts.at(-1);a.et=6;a.lv=4;const n=S.arts.length,t=xsGive(k);out.push([S.arts.length===n,a.lv,a.et,/相融，強化 \\+1，現為 \\+5/.test(t)])}giveZhenyou();const z=S.arts.at(-1),t=giveZhenyou();out.push([S.arts.filter(a=>a.zy).length===1,z.lv+4,(z.et||0)+6,/相融/.test(t)]);return out})()")
    check(len(r) == 12 and all(x == [True, 5, 6, True] for x in r), '套裝、龍族秘寶、鎮幽古劍重複取得都熔煉 +1，不佔強化次數')
    r = ev("(()=>{S.arts=[];const R=Math.random;const out=[];for(let i=0;i<4;i++){Math.random=()=>(i+.5)/4;giveAnc();giveAnc()}Math.random=R;return [S.arts.length,S.arts.map(a=>a.lv),S.arts.map(a=>enhLeft(a)),S.log.filter(x=>x.s.includes('熔煉')).length]})()")
    check(r[0] == 4 and r[1] == [1] * 4 and r[2] == [10] * 4 and r[3] >= 4, f'古寶四件重複取得熔煉 +1，仍有 10 次強化機會，並寫進紀事 {r}')
    r = ev("(()=>{S.bag={};S.arts=[mkArt('jia',6,0,'',[],{n:'龍鱗寶甲',dragon:'jia',lv:10})];const t=xsGive('dr_jia');return [S.arts.length,S.arts[0].lv,S.bag,t]})()")
    check(r[0] == 1 and r[1] == 10 and r[2] == {'star': 6, 'dscale': 1} and '化為' in r[3], '已 +10 改換材料包')
    check(ev("(()=>{const a={...mkArt('jia',3,1),n:'玄龜古甲',anc:1,lv:9,et:9};S.arts=[a];meltArt({...a,lv:0});return [a.lv,enhLeft(a),enhOk(a)]})()") == [10, 0, False], '熔煉到 +10 後不能再強化')
    check(ev("(()=>{const a={...mkArt('jia',3,1),n:'玄龜古甲',anc:1,lv:3},b={...mkArt('jia',3,1),n:'玄龜古甲',anc:1,lv:5};S.arts=[a,b];closeModal();render();const n=S.arts.length;meltArt({...a,lv:0});return [n,a.lv,b.lv,b.et]})()") == [2, 3, 6, 5], '舊存檔已重複的不動；熔進等級最高的那件')
    check(ev("(()=>{S.arts=[mkArt('jian',3,1)];return meltArt(mkArt('jian',3,1))})()") is None, '一般法寶不熔煉')
    r = ev("(()=>{S.arts=[];giveJyAnc();giveJyAnc();giveJyAnc();giveJyAnc();return [S.arts.length,S.bag.mojing]})()")
    check(r == [3, 10], '九幽古寶照舊規則')
    # 事件裡重複取得古寶：結果頁說明熔煉
    char(base + "S.arts=[];Math.random=()=>.1;giveAnc();curArea=AREAS.find(a=>a.id==='lake');showEvent(curArea,{id:'x',a:'lake',t:'測試',ch:[{t:'取寶',r:()=>{const a=giveAnc();return `得古寶「${a.n}」。`}}]});choose(0)")
    check('相融，強化 +1' in card() and ev('S.arts.length') == 1, '事件結果頁寫明熔煉')
    ev("(()=>{let s=5;Math.random=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)})();0")

    # 黑市、拍賣、貢獻堂
    char(base + "S.stones=999999;S.arts=[mkArt('jia',6,0,'',[],{n:'龍鱗寶甲',dragon:'jia'})];S.bk4={y:year(),n:2};S.xsBk={y:year(),L:[{k:'dr_jia',p:90000}]};S.auc={y:year(),xsy:year(),L:[{k:'anc',n:1,base:8000,hid:1,st:0},{k:'xs',id:'dr_jia',n:1,base:75000,hid:99999,st:0}]}")
    go("shopTab='black';shopModal()")
    check('四階妖丹' in card() and '今年只剩 2 顆' in card() and '已有，買下直接熔煉 +1' in card(), '黑市有四階妖丹；已有的秘寶標明熔煉')
    ev("blackRisk=()=>{};OH.bkb(0,BLK.length);0")
    check(ev("[S.bag.core4,S.bk4.n]") == [1, 1], '黑市四階妖丹買一顆少一顆')
    ev("$('buyPopOv').hidden=true;blackBuy(BLK.length);blackBuy(BLK.length);0")
    check(ev("[S.bag.core4,S.bk4.n]") == [2, 0], '賣完就不能再買')
    ev("OH.xsbk('dr_jia');0")
    check(ev("[S.arts.length,S.arts[0].lv]") == [1, 1], '黑市買到重複秘寶直接熔煉')
    go("shopTab='auc';shopModal()")
    check(ev("$('card').scrollWidth<=$('card').clientWidth+1"), '拍賣不超寬')
    r = ev("(()=>{let n=0;for(let i=0;i<4000;i++){S.m+=12;if(black4())n++}return n/4000})()")
    check(.26 < r < .34, f'四階妖丹每年約三成上架（{r:.2f}）')
    r = ev("(()=>{S.arts=[];for(const k of Object.keys(XS))xsGive(k);S.arts.forEach(a=>a.lv=10);return [xsPool(0).length,(S.arts[0].lv=3,xsPool(0).length)]})()")
    check(r == [0, 1], '滿 +10 的不再上架')
    for sid in ('qingyun', 'hanyue', 'xuesha'):
        char(base + f"S.org={{sid:'{sid}',t:'sect',r:3,c:9999,m0:S.m,joined:S.m,strike:0,best:0,earned:99}};exTab='mat';exAff=false")
        go('shopModal2()')
        check('四階妖丹' in card() and '星辰砂' in card() and '本月還可換 2 顆' in card(), f'{sid} 貢獻堂有四階妖丹與星辰砂')
        i = ev("shopList().findIndex(x=>x.k==='core4')")
        ev(f"obuy({i});obuy({i});obuy({i});0")
        check(ev("[S.bag.core4,S.org.c]") == [2, 9999 - 1800], '每月只能換 2 顆')
        go('shopModal2()')
        check('本月已換完' in card(), '換完寫明下個月補')
        ev(f"S.m++;obuy({i});0")
        check(ev("S.bag.core4") == 3, '隔月補貨')
    check(ev("(()=>{S.org.r=1;S.m++;const n=S.bag.core4;obuy(shopList().findIndex(x=>x.k==='core4'));return S.bag.core4===n})()"), '職位不到不能換')

    # 高境界地點的新材料與妖獸階級
    r = ev("""(()=>{const run=(realm,id,ev0={})=>{S.realm=realm;S.inj=0;curArea=AREAS.find(a=>a.id===id)||{id};const c={};for(let i=0;i<6000;i++){S.bag={core3:1};fieldLift(0,0,'得手。','出手',ev0);for(const k of ['core4','core5','dscale','star'])if(S.bag[k])c[k]=(c[k]||0)+1}curArea=null;return c};
      return [run(3,'beast'),run(4,'beast'),run(5,'beast'),run(5,'valley'),run(5,'lake'),run(5,'beast',{sv32:1})]})()""")
    pc = lambda x, k: x.get(k, 0) / 60
    check(r[0] == {} and r[3] == {} and r[5] == {}, '金丹以下、低階地點與四段故事沒有新材料')
    check(17 < pc(r[1], 'core4') < 23 and 0 < pc(r[1], 'dscale') < 2 and 0 < pc(r[1], 'core5') < 2, f'元嬰萬妖嶺掉落率 {r[1]}')
    check(2 < pc(r[2], 'dscale') < 4 and 1 < pc(r[2], 'core5') < 3 and pc(r[4], 'star') > 25, f'化神掉落率 {r[2]} {r[4]}')
    check(ev("[2,5,6,9,10,13,14,21,22,30].map(beastRk)") == [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], '妖獸一到五階')
    char("S.realm=6;S.stage=1;curArea=AREAS.find(a=>a.id==='beast');curEv={t:'',a:'beast',beast:{lv:9,n:'銀背猿'},ch:[{t:'打',r:()=>''}]}")
    go("startBattle(0,{e:9})")
    check('五階妖獸' in card(), '戰鬥畫面標出五階妖獸')
    ev("BT=null;curEv=null;closeModal();0")
    # V17.6.68 任務獎勵串接
    char(base + "S.org={sid:'qingyun',t:'sect',r:3,c:0,m0:S.m,joined:S.m,strike:0,best:0,earned:99}")
    r = ev("[3,4,5].map(d=>{const c={},n={};for(let i=0;i<24000;i++){const x=rtPick(d,1,2);c[x.id]=(c[x.id]||0)+1;n[x.id]=Math.max(n[x.id]||0,x.n)}return [c,n]})")
    f = lambda i, k: r[i][0].get(k, 0) / 24000
    check(not any(f(i, k) for i in (0, 1, 2) for k in ('core4', 'core5', 'dscale')), '一般材料池不混高階材料（V17.6.75 起獨立一格，見 tests/tasks.py）')
    check(ev("[upVal('core3'),upVal('core4'),upVal('dscale'),UPJ.includes('core5'),shopList().some(x=>x.k==='dscale'||x.k==='core5')]") == [150, 450, 750, False, False], '宗門收四階妖丹與碎片，碎片與五階不進貢獻堂')
    char(base + "S.realm=5;S.wt={m:S.m,cards:[],acc:[{k:'h14',m0:S.m,st:2,amt:768}],done:{}};S.bag={}")
    go("OH.wtpay('h14')")
    check('另附四階妖丹×1' in card(), '交付前寫明另附材料')
    ev("OH.wtpick('h14:1');OH.wtpick('h14:1');0")
    check(ev("[S.bag.core4,S.wt.done.h14]") == [1, 1] and '四階妖丹×1' in card(), '化神委託必給四階妖丹，只給一次')
    r = ev("(()=>{const c={};for(let i=0;i<400;i++){S.wt={m:S.m,cards:[],acc:[{k:'h15',m0:S.m,st:2,amt:2700}],done:{}};S.bag={};OH.wtpick('h15:0');for(const k of ['core5','dscale'])if(S.bag[k])c[k]=(c[k]||0)+1}closeModal();return c})()")
    check(r['core5'] + r['dscale'] == 400 and 150 < r['core5'] < 250, f'煉虛委託五階妖丹或碎片二選一 {r}')
    r = ev("""(()=>{curArea=AREAS.find(a=>a.id==='beast');const go=(realm,ev0,fx)=>{S.realm=realm;S.bag={};S.arts=[];curEv=ev0;const t=tvFx(fx);curEv=null;return [S.bag,t]};
      return [go(4,{sv32:1},'i:core3 xj+2'),go(5,{sv32:1},'i:core3 xj+2'),go(5,{},'i:core3 xj+2'),go(5,{},'dragon:zhu i:core3*5')]})()""")
    check(r[0][0] == {'core3': 1} and r[1][0] == {'core4': 1} and '四階妖丹' in r[1][1] and r[2][0] == {'core3': 1}, '三段嶺上謝禮化神以上改給四階妖丹')
    check(r[3][0] == {'core3': 5, 'dscale': 2}, '老妖皇主戰線另附龍鱗碎片×2')
    n = ev("(()=>{let n=0;S.realm=5;for(let i=0;i<2000;i++){S.m+=12;delete S.auc;if(aucLots().some(l=>l.id==='dscale'))n++}S.realm=3;S.m+=12;delete S.auc;return [n/2000,aucLots().some(l=>l.id==='dscale')]})()")
    check(.16 < n[0] < .24 and not n[1], f'拍賣偶爾有龍鱗碎片 {n[0]:.2f}')
    # 指引卡
    char("S.realm=4;S.stage=1;S.flags.xt={};for(const x of XIANTU_STEPS)S.flags.xt[x.id]=1;S.arts=[mkArt('jia',3,1)]")
    check('強化材料' not in ev("$('h2').textContent"), '沒有四階法寶不提示')
    go("S.arts.push(mkArt('jian',4,0));render()")
    check('四階法寶強化材料' in ev("$('h2').querySelector('.h2-line').textContent"), '得到四階法寶時首頁提示')
    tap('#h2 [data-h=line]')
    tap('#h2Sheet [data-xtgo=matsrc]')
    check('強化材料哪裡來' in card() and all(x in card() for x in ('四階', '五階', '六階')), '說明三階材料來源')
    tap('#card [data-m=close]')
    check(ev("!$('modal').open&&!h2Open") and '四階法寶強化材料' not in ev("$('h2').textContent"), '看過就不再提示，返回直接回首頁')
    go('artModal()')
    tap('#card [data-m=matsrc]')
    check('強化材料哪裡來' in card(), '法寶頁也能查')
    tap('#card [data-m=close]')
    check(p.locator('#card h2').inner_text() == '法寶', '返回回到法寶頁')
    go('closeModal()')
    check(not errors, f'沒有錯誤 {errors}')
    ctx.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w, h in ((390, 844), (360, 740), (320, 568)):
        run(b, w, h)
    b.close()
