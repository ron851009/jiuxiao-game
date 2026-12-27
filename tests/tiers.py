"""V17.6.59 物品階級、卡片名稱與舊存檔。從儲存庫根目錄執行 python tests/tiers.py"""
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


    G7 = '凡黃玄地天仙道'
    base = "S.realm=4;S.stage=1;S.stones=99999;S.org={id:'yunyou',t:'sect',r:3,c:9999,m0:S.m,joined:S.m,strike:0,best:0,earned:99};"
    card = lambda sel='#card': p.locator(sel).inner_text()

    # 清冊 254 件逐件核對（tests/tiers.json 由 v2 清冊匯出）
    char(base)
    rows = json.loads((ROOT / 'tests/tiers.json').read_text(encoding='utf8'))
    items = ev("Object.entries(ITEMS).map(([k,x])=>[k,x.n,itGr(k)??null,x.gr??null])")
    check(all(t is not None for _, _, t, _ in items), f'{len(items)} 個背包代號都有階級')
    check(not [x for x in items if x[3] is not None and x[3] != x[2]], '沒有第二份互相矛盾的階級')
    byname = {n: t for k, n, t, _ in items if '~' not in k}
    byid = {k: t for k, _, t, _ in items}
    other = {
        'GF': dict(ev("Object.values(GF).map(x=>[x.n,x.gr])")), 'LW': dict(ev("LW.map(e=>[e.n,lwGr(e.r)])")),
        'LC': dict(ev("Object.entries(PETS).map(([k,x])=>[x.n,PGR[k]])")), 'ZQ': dict(ev("Object.entries(MOUNT).map(([k,x])=>[x.n,MGR[k]])")),
        'ZF': dict(ev("[...Object.entries(ZF).map(([k,x])=>[x.n,ZGR[k]]),...Object.values(SZ).map(x=>[x[0],3])]")),
        'FB': dict(ev("[...ANC,...JYANC].map(x=>[x.n,x.gr]).concat(Object.values(XS).map(x=>[x.n,5]),Object.values(DRG).map(x=>[x.n,6]),[['鎮幽古劍',5]])"))}
    core = {'CL-05': 'core1', 'CL-06': 'core2', 'CL-07': 'core3'}
    jue = ev('QJN')
    bad = []
    for code, name, gr in rows:
        if gr == '依實例' or name in jue:
            continue
        got = byid[core[code]] if code in core else other.get(code[:2], {}).get(name, byname.get(name.split('（')[0]))
        if got != G7.index(gr):
            bad.append((code, name, gr, got))
    check(len(rows) == 254 and not bad, f'清冊 254 件階級相符 {bad}')

    for g, label in enumerate('一一二三四五六'):
        check(ev(f"tg({g})") == f'<i class="tg g{g}">{label}階</i>', f'原色 g{g} 顯示{label}階')
    check(ev("TAL.filter(t=>t.id==='fy').map(t=>[t.g,GPAPER[t.g],itGr(t.id),[1,2,3].map(q=>ITEMS[q===2?t.id:t.id+'~'+q].d.slice(0,2))])") ==
          [[3, 'fz3', 4, ['四階'] * 3]], '封妖符各品質為四階物品，仍用原三階符方與玉符胚')

    # 舊存檔：代號不變，直接顯示新名稱；強化、本命照舊
    ev("S.bag={core1:1,core2:2,core3:3,core4:4,core5:5,herb:1,ginseng:1,qi:1,'qi~1':1,'qi~3':1,'qi~4':2,huo:1,fy:1,zp1:1,jh:3};S.arts=[mkArt('jian',1,0),mkArt('jian',4,2,'',['攻'],{lv:3}),mkArt('jia',3,1,'',[],{lv:7}),mkArt('jie',5,2,'',[],{lv:10}),mkArt('jian',3,2,'',[],{n:'紫電古劍',anc:1,lv:15,natal:1})];S.arts.forEach((a,i)=>a.u='u'+i);S.eq={wpn:'u4',arm:'u2',acc:'u3'};log('登天階，得黃階功法《青元功》、仙階上品「青冥劍」。');save();0")
    before = ev('JSON.stringify([S.bag,S.arts,S.eq,S.log[0].s])')
    p.reload()
    p.wait_for_timeout(300)
    check(ev('JSON.stringify([S.bag,S.arts,S.eq,S.log[0].s])') == before, '重新載入後行囊與法寶完全不變')
    check(p.locator('#log li span').first.text_content() == '登天階，得一階功法《青元功》、五階上品「青冥劍」。', '舊紀事只轉換物品階級，不改原文或一般敘事')
    go("pgBagTab='mat';h2Go('bag')")
    t = card()
    col = lambda q: ev(f"getComputedStyle($('card').querySelector('{q}')).color")
    check(all(x in t for x in ('一階妖丹', '二階妖丹', '三階妖丹', '四階妖丹', '五階妖丹')) and p.locator('#card li[data-id^=core] .tg').count() == 0, '妖丹以一至五階區分，不放階級標籤')
    check([col(f'li[data-id=core{i}] .tn') for i in range(1, 6)] == [
        'rgb(196, 138, 92)', 'rgb(127, 178, 238)', 'rgb(185, 152, 238)', 'rgb(244, 191, 166)', 'rgb(255, 217, 94)'], '五種妖丹保留原色')
    check([p.locator(f'#card li[data-id={k}] .tg').text_content() for k in ('herb', 'ginseng')] == ['一階', '一階']
          and col('li[data-id=herb] .tn') == 'rgb(169, 170, 164)' and col('li[data-id=ginseng] .tn') == 'rgb(196, 138, 92)', '一階凝露草保留灰色，百年紫參保留赭色')
    check('妖獸精華' in t and not re.search('[黃地天]階妖', t), '妖丹說明與名字用同一套說法')
    go("pgBagTab='pills';h2Go('bag')")
    t = card()
    check(all(x in t for x in ('下品', '中品', '上品', '極品')) and '九轉' not in t and '（' not in p.locator('#card .items b').first.inner_text(), '品質是名字後的小字，九轉改稱極品')
    check(p.locator('#card .dkpill,#card .fuic').count() == 0 and p.locator('#card .tn.q4').count() == 1, '行囊沒有圖示，只有極品發微光')
    go("pgBagTab='tal';h2Go('bag')")
    check(p.locator('#card li[data-id=fy] .tg').inner_text() == '四階' and p.locator('#card li[data-id=zp1] .tg').inner_text() == '一階', '封妖符四階、困敵陣盤一階')
    check('對手兩回合動彈不得' in p.locator('#card li[data-id=zp1]').inner_text() and p.locator('#card li[data-id=jh]').count() == 0, '困敵陣盤只剩一份說明，無定義的代號不顯示')
    go("h2Go('art')")
    check([p.locator('#card .pg-big .plus.' + c).inner_text() for c in ('p2',)] == ['+7'] and p.locator('#card .pg-big .plus.p3').count() == 2, '強化數字分段位')
    same = "(()=>{const b=[...$('card').querySelectorAll('.pg-big')].find(b=>b.textContent.includes('+7'));return getComputedStyle(b.querySelector('.tn')).getPropertyValue('--g')===getComputedStyle(b.querySelector('.plus')).getPropertyValue('--g')})()"
    check(ev(same), '強化數字跟名字同一個色系')
    check(ev("new Set([0,1,2,3,4,5,6].map(g=>{const d=document.createElement('i');d.className='tn g'+g;document.body.append(d);const c=getComputedStyle(d).getPropertyValue('--g');d.remove();return c})).size") == 7, '七個原階級仍對應七種顏色')
    check(p.locator('#card .nt').count() == 1 and '本命法寶〕' not in card(), '本命只有一個小標記')
    check(ev("[...$('card').querySelectorAll('.pg-card .pg-big')].every(b=>b.querySelector('.tg')||!b.closest('.gold-b'))"), '裝備中的法寶都有階級標籤')

    # 各頁都用同一種寫法，而且不超寬
    pages = {'煉丹': "alSel=0;h2Go('alch')", '制符': "S.tal.known=TAL.map(t=>t.id);FUS.sel='fy';h2Go('tal')", '煉器': "pgQi='fix';h2Go('qi')", '坊市': "h2Go('shop')", '貢獻堂丹藥': "exTab='pill';exAff=false;shopModal2()", '貢獻堂法寶': "exTab='art';shopModal2()", '功法': "h2Go('gf')", '陣法': "h2Go('zhen')", '上繳': 'turnModal()'}
    for name, js in pages.items():
        go("closeModal();" + js)
        check(p.locator('#card .tn').count() > 0 and (name == '上繳' or p.locator('#card .tg').count() > 0), name + '名字依階級上色')
        check(ev("(()=>{const c=$('card');return c.scrollWidth<=c.clientWidth+1})()"), name + '不超寬')
        check(not re.search(r'[凡黃玄地天仙道]階|<i class', card()), name + '沒有舊寫法')
        check(p.locator('#card .dkpill,#card .fuic,#card .fupaper').count() == 0, name + '沒有物品圖示')
        check(ev("[...$('card').querySelectorAll('b .plus')].every(e=>Math.abs(e.getBoundingClientRect().top-e.previousElementSibling.getBoundingClientRect().top)<12)"), name + '強化數字接在名字後面')
    check(ev("[...$('card').querySelectorAll('.items b')].every(b=>b.textContent.length<20)"), '名字不超過一行')

    # 彈窗與得失小格
    go("closeModal();alchModal();showCraftPop('開爐煉丹','開爐成丹，得聚氣丹（極品）一枚。')")
    check(p.locator('#buyPopMsg .tg').inner_text() == '一階' and p.locator('#buyPopMsg .tq').inner_text() == '極品' and '（' not in p.locator('#buyPopMsg').inner_text(), '煉丹彈窗用階級標籤')
    go("showCraftPop('強化法寶','強化成功，玄鐵甲+7。')")
    check(p.locator('#buyPopMsg .plus.p2').inner_text() == '+7', '強化彈窗的數字有段位')
    for raw, g in [('凡階下品「鐵劍」', 0), ('黃階下品「青鋒劍」', 1), ('一階下品「鐵劍」', 0),
                   ('一階下品「青鋒劍」', 1), ('一階《基礎吐納術》', 0), ('一階功法《青元功》', 1),
                   ('三階上品「赤炎劍」', 3), ('六階功法《大道歸一》', 6)]:
        go(f"showCraftPop('品階','{raw}')")
        check(p.locator(f'#buyPopMsg .tg.g{g}').text_content() == '一一二三四五六'[g]+'階' and
              p.locator(f'#buyPopMsg .tn.g{g}').count() == 1, f'新舊彈窗保留原色 {raw}')
    go("showCraftPop('開爐煉器','器成！得地階上品「赤炎劍」，篆刻攻紋。')")
    check(p.locator('#buyPopMsg').inner_text().replace(' ', '') == '器成！得三階赤炎劍上品，篆刻攻紋。', '煉器彈窗用階級標籤')
    go("$('buyPopOv').hidden=true;curArea=AREAS.find(a=>a.id==='beast');curEv=EVENTS.find(e=>typeof e.t==='string'&&e.t.startsWith('一群赤目'));showResult('一場死戰，雕王墜落。得三階妖丹×2、千年雪蓮×1。心境+3。')")
    check(p.locator('#card .pg-gain .tg').inner_text() == '三階' and '三階妖丹' in card(), '結果小格用階級標籤，妖丹只寫名字')

    # 手動描符的操作畫面保留符紙
    char(base + "S.tal.known=TAL.map(t=>t.id);S.bag={fz1:2,ink:2}")
    go("FUS.sel='huo';fuOpen('huo')")
    check('下品' in card() and p.locator('#card').is_visible(), '描符準備頁正常')
    # 坊市賣物、黑市、拍賣、坐騎法寶也用同一種寫法
    char(base + "S.stones=999999;S.bag={core1:1,'qi~4':1,zjd:1,star:2};S.xsBk={y:year(),L:[{k:'dr_jia',p:90000},{k:'qm_jian',p:60000}]};S.auc={y:year(),xsy:year(),L:[{k:'xs',id:'dr_zhu',n:1,base:75000,hid:99999,st:0}]}")
    li = lambda t: ev(f"(()=>{{const l=[...$('card').querySelectorAll('li')].find(l=>l.textContent.includes('{t}'));return [l.querySelector('.tg')?.textContent||'',l.querySelector('.tn')?.className||'',l.querySelector('.tq')?.textContent||'',l.textContent]}})()")
    go("shopTab='sell';sellKeep=null;shopModal();take('zjd');shopModal()")
    check(ev("[...$('card').querySelectorAll('.items>li')].every(l=>l.querySelector('.tn'))"), '賣物每一列都上色')
    check(li('聚氣丹')[:3] == ['一階', 'tn g1 q4', '極品'] and li('一階妖丹')[0] == '', '賣物有階級標籤與品質，妖丹不放標籤')
    check(li('築基丹')[0] == '二階' and '已賣完' in li('築基丹')[3], '賣完的列也有標籤')
    go("shopTab='black';shopModal()")
    check(li('龍鱗寶甲')[:3] == ['六階', 'tn g6', '下品'] and '六階下品' not in li('龍鱗寶甲')[3], '黑市龍鱗寶甲是六階金字')
    check(li('青冥劍')[:3] == ['五階', 'tn g5', '上品'], '黑市青冥劍是五階')
    check(ev("$('card').querySelector('[data-fold=bk-buy] small').textContent==='9 件'"), '黑市件數算進寶物')
    go("shopTab='auc';shopModal()")
    check(li('龍珠')[:3] == ['六階', 'tn g6', '下品'], '拍賣龍珠是六階金字')
    check(ev("(()=>{const c=$('card');return c.scrollWidth<=c.clientWidth+1})()"), '拍賣不超寬')
    go("pgQi='mount';h2Go('qi')")
    check(li('流雲梭')[0] == '三階', '坐騎法寶有階級標籤')

    check(not errors, f'沒有錯誤 {errors[:2]}')
    ctx.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w, h in ((390, 844), (360, 740), (320, 568)):
        run(b, w, h)
    b.close()
