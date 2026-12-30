"""九霄修仙錄手機回歸測試。從儲存庫根目錄執行
python -m pip install playwright
python -m playwright install chromium
python tests/mobile.py --baseline ../main
baseline 指向正式版檔案目錄。省略時以本版做存讀檔往返測試。
一般回歸攔截網頁請求，離線驗證僅以本機伺服器提供遊戲。兩者都使用隔離環境與合成角色。
"""
import argparse
import base64
import json
import re
import os
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SLOT = 'jiuxiao_map_rebased_v1_slot_1'
NAME = '回歸甲'



def home_close(html):
    """這套檢查寫在「關閉就回主畫面」的時期；逐層返回與點空白由 tests/nav.py 驗證。"""
    return (html.replace(b'function navBack(){', b"function navBack(){navStack=[];navRoot='';", 1)
            .replace(b'function navTidy(){', b'function navTidy(){return;', 1)
            .replace(b'var COVER_ON=true', b'var COVER_ON=false', 1))


def seclude_tap(p, a):
    """V17.6.22 起閉關快捷鍵收進「閉關」面板；舊版（基準）仍在主畫面。"""
    loc = p.locator(f'.acts [data-a={a}]')
    if loc.is_visible():
        loc.tap()
    else:
        p.locator('.acts [data-a=secx]').tap()
        p.locator(f'#modal [data-m=secq][data-id={a}]').tap()

def check(condition, label):
    if not condition:
        raise AssertionError(label)
    print('PASS', label, flush=True)


def state(page):
    return page.evaluate('k => JSON.parse(localStorage.getItem(k))', SLOT)


def run(browser, baseline, width):
    errors = []
    print(f'--- {width}px ---', flush=True)

    def open_game(root, test, data=None, fixture=False, fate=False):
        page = browser.new_page(viewport={'width': width, 'height': 812},
                                has_touch=True, is_mobile=True, service_workers='block')
        page.set_default_timeout(5000)
        page.set_default_navigation_timeout(30000)
        page.on('pageerror', lambda error: errors.append(str(error)))
        url = ('https://jiuxiao-test.pages.dev/' if test else
               'https://ron851009.github.io/jiuxiao-game/')
        html = (root / 'index.html').read_bytes()
        html = home_close(html)
        if fate:  # 執念入道的入口目前關著，流程照樣要能走
            html = html.replace(b'var FATE_OPEN=false', b'var FATE_OPEN=true')
        if fixture:
            anchor = b'function startBattle(j,fe){'
            assert html.count(anchor) == 1
            html = html.replace(anchor, """
            // 只固定第一個任務及物品獎勵，接取和結算仍經過遊戲介面。
            window.prepareSpirit = () => {
                const ev = EVENTS.find(e => e.id === 'lw_yinghuo');
                if (!ev || !ev.c()) throw Error('螢火星砂無法出現');
                showEvent(AREAS.find(a => a.id === ev.a), ev);
            };
            window.prepareTask = title => {
                const ev = EVENTS.find(e => e.a === orgA() && String(e.t).includes(title));
                if (!ev || !okEv(ev)) throw Error('找不到任務：' + title);
                board()[0] = {e: ev.id, d: 1, team: false, st: 0,
                              rew: [{t: 'i', id: 'honey', n: 2}]};
            };
            window.prepareCase = mode => {
                if (mode === 'age') {
                    S.age = life()*12 - 1;
                    return S.age + 1;
                }
                curArea = AREAS.find(a => a.id === 'mist');
                curEv = EVENTS.find(e => e.a === 'mist' && String(e.t).includes('三頭妖狼'));
                if (!curEv || !curArea) throw Error('找不到妖狼事件');
                startBattle(0, {e:3});
                BT.intent.k = 'atk';
                if (mode === 'rounds') {
                    BT.hp = 40;
                    BT.mp = 30;
                    Math.random = () => 0.01;
                    renderBattle();
                    save();
                    return;
                }
                if (mode === 'win') BT.ehp = 1;
                if (mode === 'loss') BT.hp = 1;
                Math.random = () => mode === 'escape' ? 0.999 : 0.5;
            };
            """.encode() + anchor)
        page.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8')
                   if r.request.url == url else r.abort())
        page.add_init_script("""try{localStorage.setItem('jx_home','old')}catch{} let seed=42;
            Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);""")
        if data:
            page.route(url + 'seed', lambda r: r.fulfill(body='<html></html>', content_type='text/html'))
            page.goto(url + 'seed')
            page.evaluate('d => {for(const [k,v] of Object.entries(d)) localStorage.setItem(k,v)}', data)
        page.goto(url)
        expect(page.locator('.plq h1')).to_have_text('九霄修仙錄')
        badge = page.locator('.plq .rule').first.evaluate("e=>getComputedStyle(e,'::after').content")
        check(('測試版' in badge) == test, '測試站標示' if test else '正式站隱藏標示')
        return page

    def create(page):
        page.locator('[data-m=introok]').tap()
        page.fill('#nmIn', NAME)
        for _ in range(10):
            page.locator('#rerollBtn').tap()
        expect(page.locator('#rerollBtn')).to_be_enabled()
        page.locator('[data-m=begin]').tap()
        page.wait_for_timeout(100)
        if page.locator('#modeConfirmBtn').count():  # V17.6.80 以前創角後還要選入道方式
            page.locator('[data-m=mode_select][data-id=free]').tap()
            page.locator('[data-m=mode_confirm]').tap()
        expect(page.locator('#modal')).not_to_be_visible()
        s = state(page)
        check(s['name'] == NAME and s['m'] == 0 and s['age'] == 192 and s['stones'] == 20,
              '重擲十次後自由問道開局及初始值')

    old = open_game(baseline, False)
    create(old)
    seclude_tap(old, 'c1')
    before = state(old)
    check(before['m'] == 1 and before['xw'] > 0, '基準版閉關一月並寫入第一槽')
    data = old.evaluate('({...localStorage})')
    old.close()
    # 在隔離的正式版副本走完前兩段，再把合成存檔帶到測試版。
    for route, prefix in [('revenge', 'rev'), ('cure', 'cur')]:
        story = open_game(baseline, False, fate=True)
        story.locator('[data-m=introok]').tap()
        story.fill('#nmIn', NAME)
        story.locator('[data-m=begin]').tap()
        story.locator('[data-m=mode_select][data-id=fate]').tap()
        story.locator('[data-m=mode_confirm]').tap()
        story.locator(f'[data-m=fate_select][data-id={route}]').tap()
        story.locator('[data-m=fate_confirm]').tap()
        for step in range(1, 6):
            if step == 3:
                snapshot = story.evaluate('({...localStorage})')
                pending = state(story)['fate']
                story.close()
                story = open_game(ROOT, True, snapshot)
                check(state(story)['fate'] == pending and pending['mail']['key'] == f'{prefix}_s3', f'{route} 跨版保留序章選擇及未讀信')
                story.locator('#fateBar').tap()
            option = story.locator('[data-m=mail_select]').first
            expect(option).to_be_visible()
            f = state(story)['fate']
            check(f['id'] == route and f['mail']['key'] == f'{prefix}_s{step}',
                  f'{route} 序章第 {step} 段')
            option.tap()
            story.locator('[data-m=mail_confirm]').tap()
        story.reload()
        f = state(story)['fate']
        check(f['phase'] == 1 and not f.get('mail') and len(f['hist']) == 1,
              f'{route} 序章重開只結算一次')
        seclude_tap(story, 'c1')
        story.reload()
        after = state(story)
        check(after['m'] == 1 and after['fate']['id'] == route and
              (route != 'cure' or after['fate']['sick'] == 71), f'{route} 過月及病勢倒數')
        story.close()

    # 使用合成角色實際坐化，檢查印記生成與轉世草稿。
    for realm, count in [(2, 0), (3, 1), (6, 3)]:
        parent = {**before, 'realm': realm, 'gg': 8, 'wx': 7, 'gen': 2, 'talent': []}
        if realm == 6:
            parent.update(stage=3, xw=2800000, base=10, talent=['xinhuo'])
        p = open_game(ROOT, True, {**data, SLOT: json.dumps(parent)}, fixture=True)
        if realm == 6:
            seclude_tap(p, 'c120')
            p.locator('[data-m=yuanman]').tap()
        else:
            p.evaluate("prepareCase('age')")
            seclude_tap(p, 'c1')
            # V17.6.16 起閉關會壽盡時先跳壽元提醒，要再確認一次才閉關坐化
            p.locator('[data-m=lifego]').tap()
            p.locator('[data-m=lifego2]').tap()
        expect(p.locator('[data-m=reborn]')).to_be_visible()
        end = state(p)
        mark = end['mark']
        marks = [m for m in (mark, mark.get('extra'), mark.get('extra2')) if m and 'k' in m]
        check(end['dead'] and len(marks) == len({m['k'] for m in marks}) == count and
              all(m['val'] == parent[m['k']] for m in marks), f'境界 {realm} 坐化留下 {count} 項不同印記')
        p.reload()
        expect(p.locator('[data-m=reborn]')).to_be_visible()
        check(state(p)['mark'] == mark, '重開坐化畫面不重抽印記')
        if count == 3:
            p.locator('[data-m=reborn]').tap()
            p.locator('[data-m=sex][data-id=f]').tap()
            expect(p.locator('[data-m=race]')).to_have_count(1)
            p.fill('#nmIn', '續緣')
            p.locator('#rerollBtn').tap()
            p.reload()
            expect(p.locator('#nmIn')).to_have_value('續緣')
            expect(p.locator('[data-m=race][data-id=ren]')).to_have_attribute('aria-pressed', 'true')
            p.locator('[data-m=begin]').tap()
            p.reload()
            expect(p.locator('#modal')).not_to_be_visible()
            p.reload()
            child = state(p)
            check(child['gen'] == 3 and child['sex'] == 'f' and child['race'] == 'ren' and
                  all(child[k] == parent[k] for k in ('root', 'gg', 'wx')),
                  '轉世人族保留三印記，重擲與重開未重複調整根骨悟性')
            gap = child['m'] - end['m']
            check(child['world']['lives'][-1]['name'] == parent['name'] and
                  120 <= gap <= 480 and gap % 12 == 0 and child['fate']['id'] == 'free',
                  '前世紀錄延續，世界推進十至四十年，保留自由問道')
        p.close()

    fresh = open_game(ROOT, True)
    create(fresh)
    fresh.close()
    p = open_game(ROOT, True, data)
    modal = p.locator('#modal')
    expect(modal).not_to_be_visible()
    expect(p.get_by_text(NAME, exact=True).first).to_be_visible()
    check(p.evaluate('document.documentElement.scrollWidth <= innerWidth'), '手機首頁無水平溢出')
    for action, title, close in [('explore', '百草谷', '關閉'), ('tour', '邊城荒村', '關閉')]:
        p.locator(f'[data-a={action}]').tap()
        expect(modal).to_contain_text(title)
        modal.get_by_text(close, exact=True).tap()
        expect(modal).not_to_be_visible()
        check(state(p)['m'] == 1, title + '選單返回不耗月')
    p.locator('[data-a=alch]').tap()
    expect(modal.locator('[data-m=alsel]').first).to_be_visible()
    modal.locator('[data-m=tab-tal]').tap()
    expect(modal.locator('[data-m=fusel]').first).to_be_visible()
    modal.get_by_text('出符房', exact=True).tap()
    expect(modal).not_to_be_visible()
    check(True, '丹房選丹、符房選符介面可見且能離開')
    seclude_tap(p, 'c1')
    after = state(p)
    check(after['m'] == 2 and after['xw'] > before['xw'] and
          all(after[k] == before[k] for k in ('name','root','gg','wx','stones')),
          '載入基準角色並接續閉關，屬性及靈石保留')
    p.reload()
    expect(modal).not_to_be_visible()
    seclude_tap(p, 'c1')
    check(state(p)['m'] == 3 and state(p)['xw'] > after['xw'], '重開後接續第三個月')
    # 讓第二槽從不同月份開始，避免只驗證畫面上的名字。
    first = state(p)
    second_key = SLOT[:-1] + '2'
    def second():
        return p.evaluate('k => JSON.parse(localStorage.getItem(k))', second_key)

    def progress(s):
        return {k: s[k] for k in ('name', 'm', 'age', 'stones', 'xw', 'root', 'gg', 'wx')}

    p.locator('#bSave').tap()
    modal.locator('[data-m=slnew][data-i="2"]').tap()
    p.fill('#nmIn', '回歸乙')
    p.locator('[data-m=begin]').tap()
    expect(p.locator('#modal')).not_to_be_visible()
    seclude_tap(p, 'c1')
    other = second()
    check(other['name'] == '回歸乙' and other['m'] == 1 and
          progress(state(p)) == progress(first), '第二槽開局與閉關不覆蓋第一槽')
    p.reload()
    expect(p.locator('#nm')).to_have_text('回歸乙')
    p.locator('#bSave').tap()
    modal.locator('#imTx').fill('JXXL1:invalid')
    modal.locator('[data-m=imgo]').tap()
    expect(modal).to_contain_text('無法解析')
    check(progress(second()) == progress(other) and progress(state(p)) == progress(first),
          '拒絕無效存檔碼並保留兩槽進度')
    modal.locator('[data-m=slsw][data-i="1"]').tap()
    expect(p.locator('#nm')).to_have_text(NAME)
    seclude_tap(p, 'c1')
    check(state(p)['m'] == 4 and state(p)['xw'] > first['xw'] and
          progress(second()) == progress(other), '切回第一槽接續第四個月，第二槽不變')
    p.locator('#bSave').tap()
    modal.locator('[data-m=slsw][data-i="2"]').tap()
    p.reload()
    expect(p.locator('#nm')).to_have_text('回歸乙')
    check(progress(second()) == progress(other) and state(p)['m'] == 4,
          '切回第二槽重開仍保留各自進度')
    p.close()

    # 從只有舊版單槽鍵的環境啟動，經遊戲介面匯出、取消、拒絕及還原。
    legacy = SLOT.removesuffix('_slot_1')
    seed = {**before, 'stones': 0, 'xj': 0, 'dead': False, 'name': '舊檔甲'}
    p = open_game(ROOT, True, {legacy: json.dumps(seed), second_key: json.dumps(other)})
    modal = p.locator('#modal')
    expect(p.locator('#nm')).to_have_text('舊檔甲')
    check(state(p) == seed and second() == other, '舊單槽遷移到第一槽，不覆蓋第二槽')
    p.locator('#bSave').tap()
    code = modal.locator('#exTx').input_value()
    exported = json.loads(base64.b64decode(code.removeprefix('JXXL1:')))
    check(code.startswith('JXXL1:') and exported['stones'] == exported['xj'] == 0
          and exported['dead'] is False, '匯出保留零靈石、零心境與存活狀態')
    modal.locator('[data-m=svback]').tap()
    seclude_tap(p, 'c1')
    p.locator('#bSave').tap()
    backup = state(p)

    def submit_code(value):
        modal.locator('#imTx').fill(value)
        modal.locator('[data-m=imgo]').tap()

    submit_code(code)
    modal.locator('[data-m=svopen]').tap()
    check(state(p) == backup and second() == other, '取消匯入後兩槽完整保留')
    for patch, message in [({'stones': -1}, '靈石（不可為負）'), ({'recent': {}}, '匯入失敗')]:
        invalid = json.dumps({**exported, **patch}).encode()
        submit_code('JXXL1:' + base64.b64encode(invalid).decode())
        if 'recent' in patch:
            # 可解碼且通過數值檢查，但載入時 recent 並非陣列。
            modal.locator('[data-m=imok]').tap()
        expect(modal).to_contain_text(message)
        check(state(p) == backup and second() == other, message + '後兩槽完整保留')
    p.reload()
    check(state(p) == backup and second() == other, '匯入失敗重開後仍為原進度')
    p.locator('#bSave').tap()
    submit_code(code.replace('JXXL1:', 'JXXL1：\n'))
    modal.locator('[data-m=imok]').tap()
    expect(modal).not_to_be_visible()
    p.reload()
    check(progress(state(p)) == progress(seed) and state(p)['xj'] == 0 and
          second() == other and backup['m'] == seed['m'] + 1, '匯入手機換行與全形冒號存檔碼，只還原第一槽')
    p.close()

    # 只拒絕測試頁寫入第一槽，確認警示及恢復寫入後的重試。
    p = open_game(ROOT, True, data)
    p.evaluate('''key => {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function(k, v) {
            if (k === key) throw new DOMException('full', 'QuotaExceededError');
            return write.call(this, k, v);
        };
        window.resumeWrites = () => { Storage.prototype.setItem = write; };
    }''', SLOT)
    seclude_tap(p, 'c1')
    p.locator('#bSave').tap()
    expect(p.locator('#modal')).to_contain_text('尚未儲存')
    check(state(p) == before, '儲存空間不足時保留原存檔並顯示警示')
    p.evaluate('resumeWrites()')
    p.locator('[data-m=svback]').tap()
    p.locator('#bSave').tap()
    p.reload()
    check(state(p)['m'] == before['m'] + 1, '恢復寫入後重新存檔可接續進度')
    p.close()

    # 歸元吐納訣中篇需煉氣，下篇需築基後期。固定亂數分別走成功和失敗。
    for realm, stage, chapter, roll in [(0, 0, 1, None), (1, 0, 1, .99),
                                        (2, 1, 2, None), (2, 2, 2, .1)]:
        seed = dict(before, realm=realm, stage=stage, gf='guiyuan', gfs=['tuna', 'guiyuan'],
                    gfp={'guiyuan': chapter}, bag={'lingzhi': 1}, mtb=5, wx=6)
        p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        p.locator('[data-a=gf]').tap()
        study = p.locator('[data-m=canwu]')
        if roll is None:
            check(study.is_disabled(), f'功法第{chapter+1}篇未達門檻')
        else:
            p.evaluate('r => { Math.random = () => r }', roll)
            study.tap()
            result = state(p)
            check(result['m'] == seed['m'] + 6 and result['age'] == seed['age'] + 6
                  and result['mtb'] == 0 and result['gfp']['guiyuan'] == (3 if roll == .1 else 1),
                  f'參悟半年並清除加成，亂數 {roll}')
            if roll == .1:
                p.locator('[data-m=evo][data-i="0"]').tap()
                evolved = state(p)
                check(evolved['gf'] == 'chiyang' and evolved['gfp']['chiyang'] == 1
                      and not evolved['bag'].get('lingzhi'), '全篇進化赤陽歸元訣並扣一株火靈芝')
                p.locator('[data-m=gfsw][data-id=guiyuan]').tap()
                p.reload()
                restored = state(p)
                check(restored['gf'] == 'guiyuan' and restored['gfp']['guiyuan'] == 3
                      and 'chiyang' in restored['gfs'], '改修重開保留全篇與新功法')
        p.close()

    # 用基準存檔的副本操作實際坊市。無交易天賦時回春丹受轉售價下限影響，
    # 單價為 max(90, round(60 * 1.2 * 1.3) + 1) = 95。
    def market_page(stones):
        seed = {**before, 'stones': stones, 'inj': 6, 'bag': {'honey': 1}}
        page = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        page.locator('[data-a=shop]').tap()
        return page

    def inventory(page, stones, items, label, injury=6):
        s = state(page)
        actual = (s['stones'], s['bag'], s.get('inj', 0), s['m'], s['age'])
        expected = (stones, {'honey': 1, **items}, injury, before['m'], before['age'])
        if actual != expected:
            raise AssertionError(f'{label}，預期 {expected}，實際 {actual}')
        print('PASS', label, flush=True)

    p = market_page(190)
    modal = p.locator('#modal')
    modal.locator('[data-shop=pills] summary').tap()
    buy = modal.locator('[data-m=buy][data-id=heal]')
    plus = modal.locator('[data-m=sqty][data-id=heal][data-i="1"]')
    expect(buy.locator('xpath=ancestor::li').locator('.sub')).to_have_text('95靈石')
    plus.tap()
    expect(buy).to_have_attribute('data-i', '2')
    expect(plus).to_be_disabled()
    inventory(p, 190, {}, '選購上限為兩顆，調整數量不扣款')
    buy.tap()
    expect(p.locator('#buyPopMsg')).to_contain_text(re.compile(r'回春丹\s*中品\s*2'))
    p.locator('#buyPopOk').tap()
    expect(buy).to_be_disabled()
    inventory(p, 0, {'heal': 2}, '買兩顆回春丹剛好扣完靈石，餘額不足不能再買')
    p.reload()
    inventory(p, 0, {'heal': 2}, '重開保留零餘額及兩顆回春丹')
    p.locator('[data-a=shop]').tap()
    modal.locator('[data-m=stab][data-id=sell]').tap()
    sell = modal.locator('[data-m=sell][data-id=heal]')
    expect(sell.locator('xpath=ancestor::li')).to_contain_text('每個 60 靈石')
    sell.tap()
    inventory(p, 60, {'heal': 1}, '賣一顆只減一顆並收入 60 靈石')
    modal.locator('[data-m=close]').tap()
    p.reload()
    inventory(p, 60, {'heal': 1}, '賣出後重開保留一顆回春丹和 60 靈石')
    p.locator('[data-a=bag]').tap()
    modal.locator('[data-bag=pills] summary').tap()
    use = modal.locator('[data-m=use][data-id=heal]')
    expect(use.locator('xpath=ancestor::li')).to_contain_text('持有 ×1')
    use.tap()
    expect(use).to_have_count(0)
    inventory(p, 60, {}, '服用最後一顆消除六個月傷勢，其他物品與靈石不變', injury=0)
    p.reload()
    inventory(p, 60, {}, '重開保留交易和療傷結果，買賣與用藥不耗月', injury=0)
    p.locator('[data-a=shop]').tap()
    modal.locator('[data-m=stab][data-id=sell]').tap()
    expect(sell).to_have_count(0)
    check(True, '用完的回春丹不再列入收購清單')
    p.close()

    # 交易後仍買得起第二份，確保禁用原因為年度限購。
    p = market_page(1200)
    herbs = p.locator('[data-shop=herbs]')
    core = herbs.locator('[data-m=mbuy][data-id=core3]')
    herbs.locator('summary').tap()
    core.tap()
    p.locator('#buyPopOk').tap()
    expect(core).to_be_disabled()
    inventory(p, 600, {'core3': 1}, '三階妖丹購入一份後當年售罄')
    p.reload()
    p.locator('[data-a=shop]').tap()
    herbs.locator('summary').tap()
    expect(core).to_be_disabled()
    expect(core.locator('xpath=ancestor::li')).to_contain_text('今年已售罄')
    inventory(p, 600, {'core3': 1}, '重開後仍限購，靈石和三階妖丹數量正確')
    p.close()

    # 固定角色與拍品，仍由畫面操作交易、扣款和存檔。
    def service(tab, stones, bag, **extra):
        seed = {**before, 'stones': stones, 'bag': bag, 'talent': [], 'day': 0, **extra}
        page = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        page.locator('[data-a=shop]').tap()
        page.locator(f'[data-m=stab][data-id={tab}]').tap()
        return page

    for roll, result in [(0.5, {'qi': 2}), (0.99, {})]:
        p = service('dai', 36, {'herb': 4})
        plus = p.locator('[data-m=dqty][data-id="0"][data-i="1"]')
        plus.tap()
        expect(plus).to_be_disabled()
        action = p.locator('[data-m=dai][data-i="0"]')
        expect(action).to_have_attribute('data-id', '2')
        p.evaluate('r => { Math.random = () => r }', roll)
        action.tap()
        expect(action).to_be_disabled()
        p.reload()
        end = state(p)
        check(end['stones'] == 0 and end['bag'] == result and end['day'] == 20 and end['m'] == before['m'],
              '批量代煉兩爐' + ('成丹' if result else '失敗') + '重開核對酬勞、材料、成品及耗時')
        p.close()

    lot = dict(k='i', id='star', n=1, base=100, hid=120, st=0)
    p = service('auc', 130, {}, auc={'y': 1, 'xsy': 1, 'L': [lot, dict(lot, id='lotus')]})
    p.locator('[data-m=bid][data-i="1"][data-id="0"]').tap()
    check(state(p)['stones'] == 130 and not state(p)['bag'], '未得標不扣款、不發物品')
    p.locator('[data-m=bid][data-i="0"][data-id="1"]').tap()
    p.reload()
    p.locator('[data-a=shop]').tap()
    p.locator('[data-m=stab][data-id=auc]').tap()
    expect(p.locator('[data-m=bid]')).to_have_count(0)
    end = state(p)
    check([x['st'] for x in end['auc']['L']] == [1, -1] and end['bag'] == {'star': 1}
          and end['stones'] == 0, '得標只入帳一次，重開兩件都不能再次出價')
    p.close()

    p = service('black', 570, {}, fame=0)
    p.evaluate('Math.random = () => 0.1')
    p.locator('[data-m=bkb][data-i="0"]').tap()
    p.locator('#buyPopOk').tap()
    end = state(p)
    check(end['stones'] == 80 and end['bag'] == {'core3': 1} and end['fame'] == -1,
          '黑市買入三階妖丹後遇巡查，按餘額扣兩成並減一名聲')
    p.evaluate('Math.random = () => 0.8')
    p.locator('[data-fold=bk-sell] > summary').tap()  # V17.6.18：黑市收購預設收起
    p.locator('[data-m=bks][data-id=core3]').tap()
    p.reload()
    end = state(p)
    check(end['stones'] == 470 and not end['bag'] and end['fame'] == -1, '黑市賣出後重開只結算一次')
    p.close()

    seed = {**before, 'bag': {'dj1': 1, 'fj1': 1}, 'talent': []}
    p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
    p.locator('[data-a=bag]').tap()
    p.locator('[data-bag=book] summary').tap()
    p.evaluate('Math.random = () => 0.99')
    p.locator('[data-m=use][data-id=dj1]').tap()
    expect(p.locator('#card')).to_contain_text('丹道經驗+4')
    p.locator('[data-m=bagback]').tap()
    expect(p.locator('[data-m=use][data-id=fj1]')).to_be_visible()
    p.reload()
    end = state(p)
    check(end['m'] == before['m'] + 1 and end['alch']['xp'] == before['alch']['xp'] + 4
          and end['bag'] == {'fj1': 1}, '研讀後返回行囊保留分類，重開只耗一卷一月並保留經驗')
    p.close()

    # 兩套材料分別走成功與失敗。使用一般製作按鈕，未進入手動小遊戲。
    cases = [
        ('alch', '聚氣丹', '[data-m=brew][data-i="0"]', {'herb': 2},
         {'qi': 1}, '開爐成丹', '炸爐', 'dregs'),
        ('tal', '火球符', '[data-m=draw][data-id=huo]', {'fz1': 1, 'ink': 1},
         {'huo': 3}, '符成', '灰燼', 'ash'),
        ('qi', '青鋒劍', '[data-m=forge]', {'iron': 3, 'core1': 1},
         {}, '器成', '靈金碎屑', 'scrap'),
        ('zhen', '困敵陣盤', '[data-m=zcraft][data-id=zp1]', {'fz2': 1, 'ink': 2},
         {'zp1': 1}, '煉成了', '裂成兩半', None),
    ]
    bag = {'honey': 1}
    for _, _, _, materials, *_ in cases:
        for item, count in materials.items():
            bag[item] = bag.get(item, 0) + 2 * count
    seed = {**before, 'bag': bag, 'day': 0,
            'tal': {**before['tal'], 'known': ['huo'], 'runes': ['火', '攻', '風']}}
    p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
    modal = p.locator('#modal')
    p.locator('[data-a=alch]').tap()
    for room, name, selector, recipe, output, success, failure, residue in cases:
        if room != 'alch':
            modal.locator(f'[data-m=tab-{room}]').tap()
        if room == 'alch':
            modal.locator('[data-m=alsel][data-id="0"]').tap()
        elif room == 'tal':
            modal.locator('[data-m=fusel][data-id=huo]').tap()
        elif room == 'qi':
            modal.locator('[data-m=qb][data-id=jian]').tap()
            modal.locator('[data-m=qg][data-i="1"]').tap()
        else:
            modal.locator('[data-zhen=pan] summary').tap()

        action = modal.locator(selector)
        for won, roll, message in [(True, 0.2, success), (False, 0.99, failure)]:
            # 0.2 避免雙丹，0.99 使炸爐不返礦。保留遊戲原有的結算流程。
            start = state(p)
            p.evaluate('r => { Math.random = () => r }', roll)
            action.tap()
            expect(p.locator('#buyPopMsg')).to_contain_text(message)
            p.locator('#buyPopOk').tap()
            end = state(p)
            label = name + ('成功' if won else '失敗')
            for item, count in recipe.items():
                bag[item] -= count
                if not bag[item]:
                    del bag[item]
            if won:
                bag.update(output)
            check(end['bag'] == bag and end['stones'] == before['stones'],
                  label + '，材料、行囊成品及靈石正確')
            if won and room == 'qi':
                art = end['arts'][-1]
                check(end['arts'][:-1] == start['arts'] and art['n'] == name and
                      art['b'] == 'jian' and art['gr'] == 1 and art['dur'] == 100,
                      '器成只新增一件一階青鋒劍，耐久全滿')
            else:
                check(end['arts'] == start['arts'], label + '，法寶清單不變')
            months, days = (0, 10) if room == 'zhen' else (1, 0)
            check(end['m'] == start['m'] + months and end['age'] == start['age'] + months and
                  end.get('day', 0) == start.get('day', 0) + days and
                  end[room]['xp'] == start.get(room, {}).get('xp', 0) + (2 if won else 1),
                  label + '，耗時及百藝經驗正確')
            if residue:
                check(end[room].get(residue, 0) == start[room].get(residue, 0) + int(not won),
                      label + '，副產物數量正確')
        expect(action).to_be_disabled()
        check(any(end['bag'].get(k, 0) < n for k, n in recipe.items()),
              name + '主材料用完不能再製作')

    modal.get_by_text('出陣房', exact=True).tap()
    expect(modal).not_to_be_visible()
    p.reload()
    restored = state(p)
    check(all(restored[k] == end[k] for k in
              ('m', 'age', 'day', 'bag', 'stones', 'arts', 'alch', 'tal', 'qi', 'zhen')),
          '離開百藝重開後保留成品、材料、法寶、經驗及耗時')
    p.close()

    # 每項各做三次，只用合成存檔與頁面按鈕。測試時鐘只接管控火動畫，
    # 以固定 50ms 步長避免主機快慢左右火候，不寫入進度或結算結果。
    def manual_game(pill):
        room, pending, residue = (('alch', 'brewing', 'dregs') if pill else
                                  ('tal', 'drawing', 'ash'))
        label = '手動控火' if pill else '手動描符'
        materials = {'herb': 2} if pill else {'fz1': 1, 'ink': 1}
        bag = {'honey': 1, **{k: 3 * n for k, n in materials.items()}}
        seed = {**before, 'bag': bag, 'wx': 10,
                'tal': {**before['tal'], 'known': ['huo'], 'runes': ['火', '攻', '風']}}
        p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        modal = p.locator('#modal')
        for mode in ('放棄', '中斷重載', '完成'):
            title = f'{label}（{mode}）'
            start = state(p)
            p.locator('[data-a=alch]').tap()
            if pill:
                modal.locator('[data-m=alsel][data-id="0"]').tap()
                p.evaluate("""() => {
                    const raf = window.requestAnimationFrame.bind(window);
                    window.requestAnimationFrame = fn => {
                        if (fn.name !== 'dkFrame') return raf(fn);
                        window.tickFire = fn;
                        return 1;
                    };
                }""")
            else:
                modal.locator('[data-m=tab-tal]').tap()
                modal.locator('[data-m=fusel][data-id=huo]').tap()
            open_btn = modal.locator('[data-m=dkman][data-id="0"]' if pill else
                                     '[data-m=fum][data-id=huo]')
            open_btn.tap()
            if mode == '放棄':
                modal.get_by_text('取消', exact=True).tap()
                check(state(p) == start, label + '開始前取消不改存檔')
                open_btn.tap()
            modal.locator('[data-m=dkgo]' if pill else '[data-m=fugo]').tap()
            for item, cost in materials.items():
                bag[item] -= cost
                if not bag[item]:
                    del bag[item]
            active = state(p)
            check(active[pending]['id'] == ('qi' if pill else 'huo') and active['bag'] == bag
                  and active['m'] == start['m'] + 1 and active['age'] == start['age'] + 1
                  and active[room]['xp'] == start[room]['xp'] + 1, title + '開始時只扣一份材料及一個月')
            if pill:
                # 循著畫面的溫度指針按下與鬆開，讓遊戲自行累積穩定時間。
                p.locator('#dkfire').evaluate("""(fire, frames) => {
                    for (let i = 0; i <= frames && fire.isConnected; i++) {
                        const heat = parseFloat(document.querySelector('#dkneedle').style.left);
                        const down = heat < 55;
                        if (down !== fire.classList.contains('held')) {
                            fire.dispatchEvent(new PointerEvent(down ? 'pointerdown' : 'pointerup',
                                {pointerId: 7, pointerType: 'touch', button: 0, bubbles: true}));
                        }
                        window.tickFire(1000 + i * 50);
                    }
                }""", {'放棄': 6, '中斷重載': 36, '完成': 62}[mode])
                if mode == '中斷重載':
                    saved = state(p)['brewing']
                    check(0.40 <= saved['st'] / saved['dur'] < 0.63, '重整前已保存部分穩定秒數')
            else:
                # 逐筆沿畫面虛線移動至菱形終點，交給遊戲評分。
                strokes = {'放棄': 1, '中斷重載': 2, '完成': 3}[mode]
                for _ in range(strokes):
                    p.locator('#fuboard').evaluate("""board => {
                        const rect = board.getBoundingClientRect();
                        const path = [...board.querySelectorAll('.fuline.guide, .fupt.end')];
                        if (path.length < 2) throw Error('沒有描符路徑');
                        const send = (type, el) => board.dispatchEvent(new PointerEvent(type, {
                            pointerId: 8, pointerType: 'touch', button: 0, bubbles: true,
                            clientX: rect.left + rect.width * parseFloat(el.style.left) / 100,
                            clientY: rect.top + rect.height * parseFloat(el.style.top) / 100
                        }));
                        send('pointerdown', path[0]);
                        for (const el of path.slice(1)) send('pointermove', el);
                        send('pointerup', path.at(-1));
                    }""")
                if mode != '完成':
                    check(len(state(p)['drawing']['sc']) == strokes, title + '保留已完成筆數')

            if mode == '放棄':
                modal.locator('[data-m=dkquit]' if pill else '[data-m=fuquit]').tap()
                expect(modal).to_contain_text('中途撤了火' if pill else '放下了筆')
            elif mode == '中斷重載':
                p.reload()
                expect(modal).to_contain_text('中途中斷')
            won = mode != '放棄'
            if pill:
                expect(modal.locator('h3')).to_have_text('開爐成丹' if won else '炸爐')
                if won:
                    bag['qi~4' if mode == '完成' else 'qi~1'] = 1
            else:
                expect(modal.locator('h3')).to_have_text('成符' if won else '符紙燃成灰燼')
                if won:
                    bag['huo~3' if mode == '完成' else 'huo~1'] = 3
            end = state(p)
            check(pending not in end and end['bag'] == bag and end['stones'] == start['stones']
                  and end[room].get(residue, 0) == start[room].get(residue, 0) + int(not won)
                  and end[room]['xp'] == active[room]['xp'] + 1
                  and end['m'] == active['m'] and end['age'] == active['age'],
                  title + '成品、殘渣、經驗與耗時結算正確')
            if pill:
                check(len(end['dkLog']) == len(start.get('dkLog', [])) + 1 and
                      end['dkLog'][0]['why'] == {'放棄': 'quit', '中斷重載': 'reload', '完成': ''}[mode],
                      title + '只新增一次煉丹紀錄')
            p.reload()
            expect(modal).not_to_be_visible()
            restored = state(p)
            check(pending not in restored and all(restored.get(k) == end.get(k) for k in
                  ('bag', 'm', 'age', 'stones', room, 'cnt', 'dkLog', 'dkStat')),
                  title + '再重開不重複扣料、發獎或結算')
        p.close()

    manual_game(pill=True)
    manual_game(pill=False)

    # 只接管引靈的動畫時間。讀取設施名稱及陣眼方向，從按鈕送出每股靈氣。
    def spring_start(month, loyalty=60):
        pet = dict(u='pw', sp='wolf', st=0, fm=0, lv=1, exp=0, loy=loyalty, age=0, fed=month, act=True)
        seed = {**before, 'm': month, 'age': 192 + month, 'talent': [], 'pets': [pet],
                'bag': {'honey': 2}, 'alch': {**before['alch'], 'dregs': 1},
                'field': {'n': 2, 'p': [{'s': 'sd_herb', 't': month - 2} for _ in range(2)]}}
        p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        p.locator('[data-a=dongfu]').tap()
        p.locator('[data-m=ylopen]').tap()
        p.evaluate("""() => {
            const raf = window.requestAnimationFrame.bind(window);
            let next, now = 100;
            window.requestAnimationFrame = fn => {
                if (fn.name !== 'tick') return raf(fn);
                next = fn;
                return 1;
            };
            window.flow = count => {
                for(let i=0; i<count; i++){
                    const frame = next;
                    next = null;
                    frame(now);
                    now += 50;
                }
            };
            Math.random = () => 0.8;
        }""")
        p.locator('#ylstart').tap()
        check(state(p)['m'] == month + 1 and state(p)['age'] == 193 + month,
              '引靈開始只消耗一個月')
        return p

    def route_spring(p, miss=()):
        p.evaluate('flow(1)')
        rooms = ['修煉室', '藥圃', '靈獸區']
        for i in range(6):
            target = rooms.index(p.locator('#yltg').inner_text().split('→ ')[1])
            dest = (target + 1) % 3 if i in miss else target
            for gate, direction in [(0, '下陣眼' if dest == 2 else '上陣眼'),
                                    (2 if dest == 2 else 1, rooms[dest])]:
                switch = p.locator(f'#ylg{gate}')
                if direction not in switch.get_attribute('aria-label'):
                    switch.tap()
            p.evaluate('flow(80)')
        expect(p.locator('#yltg')).to_contain_text(f'{6-len(miss)}/6')

    p = spring_start(2)
    route_spring(p)
    won = state(p)
    check(won['yl'] == {'y': 1, 'cult': 1, 'field': 1, 'pet': 1}, '六股全中，三處各獲一次加成')
    p.reload()
    check(state(p)['yl'] == won['yl'] and sum('洞府引靈' in x['s'] for x in state(p)['log']) == 1,
          '引靈結束立即重開保留加成與一筆紀事')
    p.locator('[data-a=dongfu]').tap()
    expect(p.locator('[data-m=ylopen]')).to_be_disabled()
    p.locator('[data-m=dft][data-id=pet]').tap()
    p.locator('[data-m=pdreg]').tap()
    fed = state(p)
    check(fed['alch']['dregs'] == 0 and fed['pets'][0]['loy'] == 69 and not fed['yl'].get('pet'),
          '靈藥渣餵養忠誠 60 加 5 再加 4，消耗靈獸區加成')
    p.locator('[data-m=pfeed]').tap()
    check(state(p)['pets'][0]['loy'] == 74, '再次餵養只加 5')
    p.locator('[data-m=dft][data-id=field]').tap()
    p.evaluate('Math.random = () => 0.8')
    for i in range(2):
        p.locator(f'[data-m=fharv][data-i="{i}"]').tap()
        check(state(p)['bag']['herb'] == (6 if i == 0 else 10), f'靈田第 {i+1} 次收成累計數量正確')
    p.reload()
    check(state(p)['yl'] == {'y': 1, 'cult': 1}, '重開只剩修煉室加成')
    seclude_tap(p, 'c1')
    p.reload()
    check(state(p)['yl'] == {'y': 1} and state(p)['m'] == 4, '閉關一月後修煉室加成消耗一次')
    p.close()

    p = spring_start(2, loyalty=93)
    route_spring(p, miss=(0,))
    check(state(p)['yl'] == {'y': 1, 'field': 1, 'pet': 1}, '修煉室只送一股未獲加成，其餘兩處保留')
    p.locator('[data-m=ylback]').tap()
    p.locator('[data-m=dft][data-id=pet]').tap()
    p.locator('[data-m=pmore]').tap()  # V17.6.17：指定飼料收在「更多」裡
    p.locator('[data-m=pfeed]').tap()
    expect(p.locator('#modal')).to_contain_text('忠誠再+2')
    p.reload()
    check(state(p)['pets'][0]['loy'] == 100 and state(p)['yl'] == {'y': 1, 'field': 1},
          '正常餵養僅加到上限，提示符合實際加成，重開不重複')
    p.close()

    p = spring_start(2)
    p.reload()
    check(state(p)['yl'] == {'y': 1} and not any('洞府引靈' in x['s'] for x in state(p)['log']),
          '引靈中斷重開保留本年度次數紀錄，未完成不發獎')
    p.close()

    seed = {**before, 'pets': [dict(u='zero', sp='wolf', st=0, fm=0, lv=1, exp=0,
                                     loy=0, age=0, fed=1, act=True)],
            'alch': {**before['alch'], 'dregs': 1}}
    p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
    p.locator('[data-a=dongfu]').tap()
    p.locator('[data-m=dft][data-id=pet]').tap()
    p.locator('[data-m=pdreg]').tap()
    check(state(p)['pets'][0]['loy'] == 5, '舊檔忠誠零值餵藥渣只加 5')
    p.close()

    def estate(pets, bag, **overrides):
        # Use a local-recipe batch. Pre-world imported sand is exercised by sky_goods.py.
        seed = {**before, 'realm': 3, 'talent': [], 'pets': pets, 'bag': bag, 'localCraft':1, **overrides}
        p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        p.locator('[data-a=dongfu]').tap()
        return p

    snake = dict(u='s', sp='snake', st=0, fm=0, lv=20, exp=0, loy=60, age=0, fed=1, act=True)
    # 未滿欄走原領養流程，滿欄才進入後加的替換介面。
    p = estate([snake], {'iceegg': 1})
    p.locator('[data-m=padopt][data-id=iceegg]').tap()
    p.reload()
    adopted = state(p)
    check([pet['sp'] for pet in adopted['pets']] == ['snake', 'icejiao'] and
          not adopted['bag'].get('iceegg') and not adopted.get('padPend'),
          '未滿欄只孵化一次，保留原寵且無待替換狀態')
    p.close()

    wolf = dict(snake, u='a', sp='wolf', act=False)
    p = estate([snake, wolf], {}, stones=200)
    p.locator('[data-m=pcare]').tap()
    p.locator('[data-m=pcarey][data-id="1"]').tap()
    paid = state(p)
    check(paid['stones'] == 180 and all(o['careUntil'] == paid['m'] + 12 for o in paid['pets']),
          '兩隻幼寵託付一年各扣十靈石')
    p.locator('[data-m=pcarex]').tap()
    expect(p.locator('[data-m=pcarex]')).to_have_count(0)
    p.reload()
    refunded = state(p)
    check(refunded['stones'] == 200 and all(o['careUntil'] == refunded['m'] and
          o['careVal'] == 0 for o in refunded['pets']), '全部取消只退款一次，重開後無託付餘額')
    p.close()

    # 同時有一隻疏於餵養和一隻仍在託付期的靈寵。
    for heal in (False, True):
        pets = [dict(snake, fed=1, loy=30), dict(wolf, careUntil=84, careVal=50, careP0=24)]
        seed = {**before, 'pets': pets, 'm': 24, 'stones': 200, 'talent': [], 'inj': 36 if heal else 0}
        p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        if heal:
            p.locator('#status [data-heal]').tap()
            p.locator('[data-m=healgo][data-id="12"]').tap()
        else:
            seclude_tap(p, 'c12')
        action = 'hcare' if heal else 'ocare'
        p.locator(f'[data-m="{action}"]').tap()
        p.reload()
        saved = state(p)
        check(saved['m'] == 36 and saved['stones'] == 190 and
              [o['careUntil'] for o in saved['pets']] == [36, 84] and
              (not heal or saved['inj'] == 12), ('療傷' if heal else '閉關') + '只託付有風險的寵物，不重扣或續託其他寵物')
        p.close()

    # 透過三條青蛇分支檢查顯示與實際扣料，不指定內部進化結果。
    recipes = [('lingzhi', 2, 'lingzhi', 2, '焚天炎蛟'),
               ('lotus', 1, 'lotus', 2, '寒霜冰龍'),
               ('core2', 3, 'star', 1, '九幽冥龍')]
    names = ['火靈芝', '千年雪蓮', '星辰砂']
    for branch, (start_item, cost, end_item, count, form) in enumerate(recipes):
        bag = {start_item: cost, 'core3': 2}
        bag[end_item] = bag.get(end_item, 0) + count
        p = estate([snake], bag)
        p.evaluate('Math.random = () => 0.99')
        p.locator('[data-m=pmore]').tap()  # V17.6.17：進化收在「更多」裡
        expect(p.locator('[data-m=pevo]')).to_have_count(3)
        p.locator(f'[data-m=pevo][data-id="s:{branch}"]').tap()
        first = state(p)
        check(first['pets'][0]['fm'] == branch and first['pets'][0]['st'] == 1
              and first['bag'] == {end_item: count, 'core3': 2}, form + '路線首次進化扣料正確')
        p.reload()
        p.locator('[data-a=dongfu]').tap()
        detail = p.locator('#modal .items li small').first.inner_text()
        check([name for name in names if name in detail] == [names[branch]]
              and '三階妖丹2/2' in detail, form + '重開只顯示選定形態所需材料')
        p.evaluate('Math.random = () => 0.99')
        p.locator('[data-m=pmore]').tap()
        p.locator('[data-m=pevo]').tap()
        expect(p.locator('#modal .items li b').first).to_have_text(re.compile('^.階' + re.escape(form) + '$'))
        expect(p.locator('[data-m=pevo]')).to_have_count(0)
        p.reload()
        end = state(p)
        check(end['pets'][0] == dict(snake, st=2, fm=branch, loy=80)
              and not end['bag'], form + '第二次進化扣料與忠誠正確，重開保留結果')
        p.close()

    p = estate([dict(snake, st=1, fm=1)], {'lingzhi': 2, 'core3': 2})
    p.locator('[data-m=pmore]').tap()
    p.locator('[data-m=pevo]').tap()
    check(state(p)['pets'][0]['st'] == 1 and state(p)['bag'] == {'lingzhi': 2, 'core3': 2},
          '玄冰蛇不能使用其他路線的材料進化，也不扣料')
    p.close()

    pets = [snake, dict(snake, u='a', sp='wolf', act=False), dict(snake, u='b', sp='fox', act=False)]
    p = estate(pets, {'iceegg': 1}, karma=2, xj=70, freed=[])
    p.locator('[data-m=padopt][data-id=iceegg]').tap()
    p.locator('[data-m=padsel][data-id=a]').tap()
    p.locator('[data-m=padback]').tap()
    p.locator('[data-m=padno]').tap()
    unchanged = state(p)
    check(unchanged['pets'] == pets and unchanged['bag']['iceegg'] == 1 and not unchanged['freed']
          and unchanged['karma'] == 2 and unchanged['xj'] == 70, '滿欄取消孵化保留原寵、蛋與因果')
    p.locator('[data-m=padopt][data-id=iceegg]').tap()
    p.locator('[data-m=padsel][data-id=a]').tap()
    p.locator('[data-m=padok]').tap()
    p.locator('[data-m=padpet]').tap()
    uid = state(p)['pets'][-1]['u']
    p.locator(f'[data-m=pact][data-id="{uid}"]').tap()
    p.reload()
    replaced = state(p)
    check([x['sp'] for x in replaced['pets']] == ['snake', 'fox', 'icejiao']
          and [x['u'] for x in replaced['pets'] if x['act']] == [uid] and not replaced['bag']
          and [x['sp'] for x in replaced['freed']] == ['wolf'] and replaced['karma'] == 3
          and replaced['xj'] == 66 and not replaced.get('padPend'), '放生指定狼崽後孵化冰蛟，重開只扣一次；冰蛟與青蛇同為戰鬥型，冰蛟出戰、青蛇休息')
    p.close()

    p = estate([], {'sd_herb': 1}, realm=0, stones=500, field={'n': 2, 'p': []},
               alch={**before['alch'], 'dregs': 3})
    p.locator('[data-m=dft][data-id=field]').tap()
    p.locator('[data-m=fexp]').tap()
    expect(p.locator('[data-m=fexp]')).to_be_disabled()
    p.locator('[data-m=fplant][data-id="2:sd_herb"]').tap()
    check(state(p)['stones'] == 0 and not state(p)['bag'] and state(p)['field']['n'] == 3,
          '開墾第三塊靈田花 500 靈石，種植只消耗一顆種子')
    for left in (2, 1, 0):
        expect(p.locator('[data-m=fharv]')).to_be_disabled()
        p.locator('[data-m=fdreg]').tap()
        check(state(p)['alch']['dregs'] == left and state(p)['m'] == before['m'],
              f'催熟一次只扣一份藥渣，剩 {left} 份且不推進月份')
    p.reload()
    p.locator('[data-a=dongfu]').tap()
    p.locator('[data-m=dft][data-id=field]').tap()
    p.evaluate('Math.random = () => 0.99')
    p.locator('[data-m=fharv][data-i="2"]').tap()
    p.reload()
    picked = state(p)
    check(picked['bag'] == {'herb': 4} and not any(picked['field']['p'])
          and picked['stones'] == 0 and picked['alch']['dregs'] == 0, '重開可收成熟靈田，再重開不重複發獎')
    p.close()

    # 洞府陣法頁只是入口。用缺少 tu 的舊檔從陣房實際佈陣。
    for won, roll in [(True, 0.2), (False, 0.99)]:
        p = estate([], {'iron': 3}, realm=0, stones=300, zhen={'xp': 0, 'arr': {}})
        p.locator('[data-m=dft][data-id=zhen]').tap()
        p.locator('[data-m=tab-zhen]').tap()
        p.locator('[data-zhen=arr] summary').tap()
        p.evaluate('r => { Math.random = () => r }', roll)
        p.locator('[data-m=zbuild][data-id=juling]').tap()
        expect(p.locator('#buyPopMsg')).to_contain_text('聚靈陣佈成' if won else '崩散')
        p.locator('#buyPopOk').tap()
        p.reload()
        end = state(p)
        check(end['stones'] == 0 and not end['bag'] and end['m'] == before['m'] + 1
              and end['zhen']['xp'] == (3 if won else 2) and 'juling' in end['zhen']['tu']
              and end['zhen']['arr'] == ({'juling': 1} if won else {}),
              '聚靈陣' + ('成功' if won else '失敗') + '扣料、耗時、經驗及舊檔陣圖正確')
        p.locator('[data-a=dongfu]').tap()
        p.locator('[data-m=dft][data-id=zhen]').tap()
        expect(p.locator('#card li').filter(has_text='聚靈陣')).to_contain_text(
            '閉關修煉+12%' if won else '尚未佈下')
        p.close()

    # 固定相遇，實際操作收服與閉關。未煉化的靈物不得參與融合。
    seed = {**before, 'talent': [], 'lw': [], 'lwSeen': []}
    p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)}, fixture=True)
    p.evaluate('prepareSpirit()')
    p.evaluate('Math.random = () => 0.01')
    p.locator('[data-m=ch]').filter(has_text='強行收服').tap()
    p.reload()
    sand = dict(id='yinghuo', r=24, c='star', p=0, need=2)
    check(state(p)['lw'] == [sand] and 'yinghuo' in state(p)['lwSeen'], '收服螢火星砂並記入靈物榜')
    for month in (1, 2):
        p.evaluate('Math.random = () => 0.8')
        seclude_tap(p, 'c1')
        p.reload()
        check(state(p)['lw'] == [dict(sand, p=month)], f'閉關第 {month} 月重開後保留煉化進度')
        p.locator('[data-a=dongfu]').tap()
        p.locator('[data-m=dft][data-id=lw]').tap()
        expect(p.locator('[data-m=lwsel]')).to_have_count(int(month == 2))
        p.locator('#card [data-m=close]').tap()
    p.close()

    strong = dict(id='beidou', c='star', r=12, p=26, need=26)
    ice = dict(id='shuangling', c='ice', r=23, p=4, need=4)
    # 法則進度使用合成角色，重開再續修，確認只計入剩餘月數。
    for action, key, study_months, months, fee in [
        ('lawgo', 'ice', None, 120, 3000),
        ('lawgo', 'ice', 119, 1, 0),
        ('fusego', 'fire+ice', 239, 1, 0),
        ('fusego', 'fire+ice', None, 240, 30000),
    ]:
        fusion = action == 'fusego'
        study = None if study_months is None else dict(k=('fuse:' if fusion else '') + key, p=study_months)
        seed = dict(before, realm=6, stones=30000, talent=[], lawStudy=study,
                    law={'fire': 2, 'ice': 2} if fusion else {}, lw=[ice])
        p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        p.reload()
        p.evaluate('Math.random = () => 0.99')
        p.locator('[data-a=dongfu]').tap()
        p.locator('[data-m=dft][data-id=lw]').tap()
        p.locator(f'[data-m={action}][data-id="{key}"]').tap()
        p.reload()
        result = state(p)
        elapsed = result['m'] - seed['m']
        check(elapsed == months and result['age'] == seed['age'] + months,
              f'{key} 原進度 {study_months}，預期 {months} 月，實際 {elapsed} 月')
        check(result['stones'] == seed['stones'] - fee and not result.get('lawStudy')
              and (result.get('lawFuse') == key if fusion else result['law'].get(key) == 1),
              f'{key} 扣費 {fee}，重開後保留成果')
        p.close()

    for won, roll in [(True, 0.8), (False, 0.1)]:
        p = estate([], {}, lw=[strong, dict(sand, p=2), ice])
        p.locator('[data-m=dft][data-id=lw]').tap()
        for i in (0, 1):
            p.locator(f'[data-m=lwsel][data-i="{i}"]').tap()
        p.evaluate('r => { Math.random = () => r }', roll)
        p.locator('[data-m=lwfuse]').tap()
        p.reload()
        spirits = state(p)['lw']
        if won:
            check(len(spirits) == 2 and spirits[0] == ice and spirits[1]['id'].startswith('fx')
                  and spirits[1] == dict(id=spirits[1]['id'], n='北斗星砂', r=9, c='star', p=0, need=32),
                  '同類融合成功須重新煉化，其他靈物不變')
        else:
            check(spirits == [ice, strong], '融合失敗只損失較弱的一縷，重開保留其他靈物')
        p.close()

    # 聚靈戒和丹鼎共用飾品格。以不同識別碼核對換裝、售出和重開結果。
    def gear_page(realm, dur=5, eq=None):
        ring = dict(u='ring', b='jie', gr=1, sub=0, el='', mods=[], lv=8, dur=dur, n='聚靈戒')
        furnace = dict(ring, u='pot', b='ding', lv=0, dur=60, n='青銅丹鼎')
        armor = dict(ring, u='armor', b='jia', gr=2, lv=0, dur=100, n='玄鐵甲')
        seed = {**before, 'realm': realm, 'arts': [ring, furnace, armor], 'eq': eq or {},
                'bag': {'iron': 120}, 'qi': {'xp': 0, 'scrap': 2}}
        return open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})

    def gear(s, uid):
        item, = (a for a in s['arts'] if a['u'] == uid)
        return item

    def gear_button(action, uid):
        return p.locator(f'#modal [data-m="{action}"][data-id="{uid}"]')

    def gear_menu(action):
        p.locator('#modal [data-m=close]').tap()
        p.locator(f'[data-a={action}]').tap()
        if action == 'alch':
            p.locator('[data-m=tab-qi]').tap()
        elif action == 'shop':
            gear_button('stab', 'sell').tap()

    def improve(action, uid, message, roll=0.5):
        p.evaluate('r => { Math.random = () => r }', roll)
        gear_button(action, uid).tap()
        if action == 'enh':  # V17.6.76：強化先確認才執行
            p.wait_for_timeout(380)
            p.locator('#enhAskOk').tap()
        expect(p.locator('#buyPopMsg')).to_contain_text(message)
        p.locator('#buyPopOk').tap()
        return state(p)

    def reload_gear(label):
        settled = state(p)
        p.reload()
        expect(p.locator('#modal')).not_to_be_visible()
        restored = state(p)
        check(all(restored[k] == settled[k] for k in
                  ('arts', 'eq', 'qi', 'bag', 'stones', 'age', 'm')), label)

    p = gear_page(0)
    p.locator('[data-a=art]').tap()
    modal = p.locator('#modal')
    expect(modal).to_contain_text('需煉氣期')
    expect(gear_button('eq', 'armor')).to_have_count(0)
    gear_button('eq', 'ring').tap()
    expect(modal.locator('[data-m=natal]')).to_have_count(0)
    expect(modal).to_contain_text('修煉+6%・丹符器成功率+0%')
    check(state(p)['eq']['acc'] == 'ring', '凡人可戴靈戒，未達境界不能穿玄階甲或祭煉本命')
    gear_button('eq', 'pot').tap()
    expect(modal).to_contain_text('修煉+0%・丹符器成功率+4%')
    check(state(p)['eq']['acc'] == 'pot' and len(state(p)['arts']) == 3,
          '丹鼎替換靈戒，加成不疊加且法寶不遺失')
    gear_button('eq', 'ring').tap()
    gear_menu('alch')
    failed = improve('enh', 'ring', '強化失敗', 0.99)
    check(gear(failed, 'ring')['dur'] == 5 and gear(failed, 'ring')['lv'] == 8 and gear(failed, 'ring')['et'] == 9
          and failed['bag']['iron'] == 115 and failed['qi']['scrap'] == 2,
          '強化失敗只扣五塊寒鐵和一次機會，不掉級、不掉耐久、不給碎屑')
    fixed = improve('rep', 'ring', '修復如初')
    check(gear(fixed, 'ring')['dur'] == 100 and fixed['bag']['iron'] == 114
          and fixed['qi']['scrap'] == 2, '用一塊寒鐵修復至滿耐久')
    fixed = improve('repScrap', 'pot', '修復如初')
    check(gear(fixed, 'pot')['dur'] == 100 and fixed['bag']['iron'] == 114
          and fixed['qi']['scrap'] == 0, '碎屑修復只消耗兩份碎屑')
    capped = improve('enh', 'ring', '強化成功', 0.01)
    expect(gear_button('enh', 'ring')).to_be_disabled()
    check(gear(capped, 'ring')['lv'] == 9 and gear(capped, 'ring')['et'] == 10 and capped['bag']['iron'] == 109,
          '舊存檔 +8 只剩兩次機會，用完後即使材料充足也不能再強化')
    reload_gear('重開保留裝備、強化等級及修復結果')
    p.locator('[data-a=art]').tap()
    expect(modal).to_contain_text('修煉+6%・丹符器成功率+0%')
    gear_menu('shop')
    expect(gear_button('sellart', 'ring')).to_have_count(0)
    gear_button('sellart', 'pot').tap()
    expect(gear_button('sellart', 'pot')).to_have_count(0)
    sold = state(p)
    check(sold['arts'] == [a for a in capped['arts'] if a['u'] != 'pot'] and
          sold['stones'] == capped['stones'] + 80 and sold['eq'] == capped['eq'],
          '裝備中的靈戒不列入收購，只賣出丹鼎並入帳 80 靈石')
    gear_menu('art')
    gear_button('uneq', 'acc').tap()
    gear_menu('shop')
    expect(gear_button('sellart', 'ring')).to_be_enabled()
    check(not state(p)['eq'].get('acc'), '一般靈戒卸下後可出售')
    reload_gear('重開保留卸下、出售和靈石入帳結果')
    p.close()

    p = gear_page(0, 0, {'acc': 'ring'})
    modal = p.locator('#modal')
    p.locator('[data-a=art]').tap()
    expect(modal).to_contain_text('修煉+0%・丹符器成功率+0%')
    gear_menu('alch')
    improve('rep', 'ring', '修復如初')
    gear_menu('art')
    expect(modal).to_contain_text('修煉+6%・丹符器成功率+0%')
    check(gear(state(p), 'ring')['dur'] == 100, '損毀後加成消失，修復後恢復')
    p.close()

    p = gear_page(3)
    p.locator('[data-a=art]').tap()
    gear_button('eq', 'ring').tap()
    gear_button('eq', 'armor').tap()
    expect(gear_button('natal', 'armor')).to_be_enabled()
    armored = p.evaluate('({...localStorage})')
    gear_button('natal', 'ring').tap()
    expect(p.locator('#modal [data-m=natal]')).to_have_count(0)
    expect(p.locator('#modal')).to_contain_text('修煉+8%')
    bound = state(p)
    check(gear(bound, 'ring')['natal'] and gear(bound, 'ring')['dur'] == 100
          and sum(bool(a.get('natal')) for a in bound['arts']) == 1,
          '金丹祭煉恢復耐久並提高加成，不能再祭煉第二件')
    gear_menu('alch')
    failed = improve('enh', 'ring', '強化失敗', 0.99)
    check(gear(failed, 'ring') == {**gear(bound, 'ring'), 'et': 9} and failed['bag']['iron'] == 115
          and failed['qi']['scrap'] == 2, '本命法寶強化失敗只扣材料和一次機會')
    upgraded = improve('enh', 'ring', '強化成功', 0.01)
    expect(gear_button('enh', 'ring')).to_be_disabled()
    check(gear(upgraded, 'ring')['lv'] == 9 and gear(upgraded, 'ring')['dur'] == 100
          and upgraded['bag']['iron'] == 110, '本命法寶同樣十次機會，用完就定型')
    gear_menu('art')
    gear_button('uneq', 'acc').tap()
    expect(p.locator('#modal [data-m=natal]')).to_have_count(0)
    gear_menu('shop')
    expect(gear_button('sellart', 'ring')).to_have_count(0)
    expect(gear_button('sellart', 'armor')).to_have_count(0)
    expect(gear_button('sellart', 'pot')).to_be_enabled()
    check(not state(p)['eq'].get('acc') and gear(state(p), 'ring')['natal'],
          '卸下本命法寶仍不能賣，已穿戴的甲也不能賣')
    reload_gear('重開保留本命身分、強化次數和卸下狀態')
    p.close()

    # 同一金丹角色在同一事件受傷，只有第二份副本把甲祭煉為本命。
    for natal in (False, True):
        p = open_game(ROOT, True, armored, fixture=True)
        if natal:
            p.locator('[data-a=art]').tap()
            gear_button('natal', 'armor').tap()
            p.locator('#modal [data-m=close]').tap()
        p.evaluate("window.prepareCase('loss')")
        p.locator('[data-m=ba][data-id=atk]').tap()
        expect(p.locator('#modal')).to_contain_text('負傷突圍')
        result = state(p)
        armor = gear(result, 'armor')
        check(result['inj'] > 0 and result['eq']['arm'] == 'armor'
              and bool(armor.get('natal')) == natal and armor['dur'] == (100 if natal else 96),
              '本命甲受傷後耐久不減' if natal else '一般甲受傷後按固定亂數損耗四點耐久')
        p.reload()
        check(gear(state(p), 'armor') == armor, '重開保留本命甲狀態' if natal else '重開保留一般甲耐久')
        p.close()

    # 坐騎與套裝只使用合成角色。每次重開後再從介面觸發存檔，檢查舊欄位不重複轉換。
    def mount_menu():
        p.locator('[data-a=dongfu]').tap()
        p.locator('[data-m=dft][data-id=mount]').tap()

    seed = {**before, 'realm': 2, 'race': 'ren', 'day': 0, 'stones': 500,
            'bag': {'iron': 3, 'honey': 1}, 'mount': 'pony', 'talent': [],
            'mounts': [dict(u='pony', k='horse', loy=35, fed=0, dur=100),
                       dict(u='boat', k='boat', dur=49, loy=70, fed=0)]}
    p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
    mount_menu()
    expect(gear_button('mride', 'boat')).to_be_disabled()
    gear_button('mfeed', 'pony:honey').tap()
    fed = state(p)
    check(fed['bag'] == {'iron': 3} and fed['mounts'][0]['loy'] == 45
          and fed['mounts'][0]['fed'] == fed['m'], '踏雲駒餵蜜一次，忠誠由 35 回升到 45')
    gear_button('mrep', 'boat').tap()
    gear_button('mride', 'boat').tap()
    p.reload()
    fixed = state(p)
    check(fixed['mount'] == 'boat' and fixed['mounts'][1]['dur'] == 100 and
          fixed['stones'] == 214 and fixed['day'] == 5 and not fixed['bag']
          and fixed['mounts'][0] == fed['mounts'][0], '流雲梭維修扣三鐵、286 靈石與五日，重開保留騎乘及餵養')
    p.close()

    legacy = {**before, 'realm': 2, 'ride': 2, 'mounts': [], 'mount': None}
    p = open_game(ROOT, True, {**data, SLOT: json.dumps(legacy)})
    mount_menu()
    gear_button('mride', '').tap()
    migrated = state(p)
    check(migrated['ride'] == 0 and [m['k'] for m in migrated['mounts']] == ['horse', 'boat']
          and not migrated['mount'], '舊版 ride=2 保留踏雲駒與流雲梭，可下來步行')
    p.reload()
    mount_menu()
    boat = migrated['mounts'][1]['u']
    gear_button('mride', boat).tap()
    check(state(p)['mounts'] == migrated['mounts'] and state(p)['mount'] == boat,
          '重開再騎流雲梭，舊坐騎不重複發放')
    p.close()

    for roll, won in [(0.01, True), (0.999, False)]:
        seed = {**before, 'realm': 2, 'bag': {'iron': 4, 'copper': 2, 'leimu': 1},
                'mounts': [], 'mount': None, 'qi': {'xp': 0, 'scrap': 0}, 'talent': []}
        p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
        p.locator('[data-a=alch]').tap()
        p.locator('[data-m=tab-qi]').tap()
        improve('mcraft', 'muyuan', '煉成了' if won else '材料全廢', roll)
        expect(gear_button('mcraft', 'muyuan')).to_be_disabled()
        p.reload()
        made = state(p)
        check(not made['bag'] and made['qi']['xp'] == 2 and made['m'] == seed['m'] + 1
              and [m['k'] for m in made['mounts']] == (['muyuan'] if won else [])
              and made['mount'] == (made['mounts'][0]['u'] if won else None),
              '機關木鳶煉成後自動騎乘' if won else '機關木鳶失敗仍耗一份材料與一月，保留器道經驗')
        p.close()

    sword = dict(u='s', b='jian', gr=5, sub=2, el='雷', mods=['攻', '遁'], lv=0,
                 dur=100, n='青冥劍', xs='qm_jian')
    plate = dict(sword, u='a', b='jia', n='青冥甲', xs='qm_jia', mods=['守', '土'])
    pearl = dict(u='d', b='jie', gr=5, sub=2, el='', mods=[], lv=0, dur=100, n='龍珠', dragon='zhu')
    seed = {**before, 'realm': 4, 'arts': [sword, plate, pearl], 'eq': {'wpn': 's'}}
    p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
    p.locator('[data-a=art]').tap()
    expect(p.locator('#modal')).to_contain_text('青冥套裝 1/3')
    gear_button('eq', 'a').tap()
    expect(p.locator('#modal')).to_contain_text('青冥套裝 2/3')
    gear_button('eq', 'd').tap()
    p.reload()
    p.locator('[data-a=art]').tap()
    expect(p.locator('#modal')).to_contain_text('青冥套裝 2/3')
    gear_button('uneq', 'arm').tap()
    expect(p.locator('#modal')).to_contain_text('青冥套裝 1/3')
    loaded = state(p)
    check(loaded['eq']['acc'] == 'd' and not loaded['eq']['arm'] and
          loaded['arts'] == [sword, plate, dict(pearl, gr=6, sub=0)],
          '換裝重算青冥件數，舊龍珠升為道階下品且不重複')
    p.close()

    # 用同一份合成角色驗證送禮、關係門檻與救援，避免操作玩家的存檔。
    def contact_page(favor, items, injury=0, sex='m', **extra):
        lin = dict(rl=1, age=28, tal=0.6, alive=1, st=injury, inj=3 if injury else 0)
        seed = dict(before, sex=sex, race='ren', flags={**before['flags'], 'lin': {'s': 'saved'}},
                    npc={'lin': lin}, fav={'lin': favor}, bag=items, karma=0, **extra)
        return open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})

    def visit_lin():
        p.locator('[data-a=rel]').tap()
        gear_button('rd', 'lin').tap()
        expect(p.locator('#modal')).to_contain_text('林玄風')

    p = contact_page(30, {'fruit': 2})
    visit_lin()
    expect(gear_button('relkind', 'lin:知己')).to_be_disabled()
    gear_button('gift', 'lin:fruit').tap()
    sent = state(p)
    check(sent['bag'] == {'fruit': 1} and sent['fav']['lin'] == 45 and
          sent['giftCD']['lin'] == sent['m'], '贈送一顆延壽果，好感由 30 升至知己門檻 45')
    gear_button('relkind', 'lin:知己').tap()
    p.locator('#modal [data-m=rlist]').tap()
    gear_button('rd', 'lin').tap()
    expect(gear_button('relkind', 'lin:知己')).to_be_disabled()
    p.reload()
    visit_lin()
    expect(p.locator('#modal [data-m=gift]')).to_have_count(0)
    expect(gear_button('relkind', 'lin:兄弟')).to_be_disabled()
    saved = state(p)
    check(saved['relationships']['lin'] == {'kind': '知己', 'm': sent['m']} and
          saved['bag'] == sent['bag'] and saved['giftCD'] == sent['giftCD'],
          '返回人際並重開保留知己與送禮冷卻，未重扣物品')
    p.close()

    p = contact_page(95, {'fruit': 1}, sex='f', m=7, age=199, giftCD={'lin': 1})
    visit_lin()
    expect(gear_button('relkind', 'lin:兄弟')).to_have_count(0)
    expect(gear_button('relkind', 'lin:知己')).to_be_enabled()
    gear_button('gift', 'lin:fruit').tap()
    capped = state(p)
    check(capped['fav']['lin'] == 100 and capped['giftCD']['lin'] == 7 and not capped['bag'],
          '滿六個月可再次贈禮，好感最高 100')
    p.close()

    for injury, action, item, favor, karma in [(1, 'npcheal', 'heal', 18, 1),
                                               (2, 'npccure', 'fruit', 30, 2)]:
        p = contact_page(0, {item: 2}, injury)
        visit_lin()
        gear_button(action, 'lin:' + item).tap()
        p.reload()
        visit_lin()
        expect(p.locator('#modal [data-m=npcheal], #modal [data-m=npccure]')).to_have_count(0)
        healed = state(p)
        lin = healed['npc']['lin']
        check(lin['st'] == lin['inj'] == 0 and healed['fav']['lin'] == favor and
              healed['karma'] == karma and healed['bag'] == {item: 1}
              and not healed.get('giftCD', {}).get('lin'),
              ('療傷' if injury == 1 else '修復道基') + '重開後只耗一份藥物，保留好感及功德，不占贈禮次數')
        p.close()

    # 宗門與書院分別從相同的合成角色開始，固定人族、零名聲、無天賦。
    def org_page(seed, task=False):
        page = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)}, fixture=task)
        page.locator('[data-a=sect]').tap()
        return page

    def org_button(action, uid=None):
        attr = '' if uid is None else f'[data-id="{uid}"]'
        return p.locator(f'#modal [data-m="{action}"]{attr}')

    def reopen_org():
        org_button('close').tap()
        p.locator('[data-a=sect]').tap()

    # 青雲宗外門年貢 15，以 30 貢獻及 360 靈石預繳十年。
    member = {**before, 'realm': 2, 'stones': 400, 'race': 'ren',
              'org': {'t': 'sect', 'sid': 'qingyun', 'r': 0, 'c': 30, 'earned': 30}}
    p = org_page(member)
    org_button('ocavem').tap()
    org_button('obao').tap()
    org_button('obaob').tap()
    expect(p.locator('#card h3')).to_have_text('洞府閉關')
    check(state(p)['stones'] == 400 and state(p)['org']['c'] == 30, '報備返回洞府，不扣費')
    org_button('obao').tap()
    org_button('obaoy', '10').tap()
    paid = state(p)
    check(paid['org']['pre'] == 10 and paid['org']['preSt'] == 120 and
          paid['org']['c'] == 0 and paid['stones'] == 40, '十年預繳先扣貢獻，再以靈石補足')
    p.reload()
    p.locator('[data-a=sect]').tap()
    org_button('ocavem').tap()
    org_button('obao').tap()
    org_button('obaox').tap()
    p.reload()
    refund = state(p)
    check(refund['stones'] == 400 and refund['org']['c'] == refund['org']['earned'] == 30 and
          refund['org']['pre'] == refund['org']['preSt'] == 0, '取消預繳按原幣別退還，不增加累計貢獻')
    p.close()

    p = org_page(before)
    expect(org_button('ojoin', 'qingyun')).to_have_count(0)
    expect(org_button('ojoin', 'acad')).to_be_disabled()
    expect(org_button('oexam')).to_be_disabled()
    check(not state(p).get('org'), '凡人不能入宗、繳費入學或報考')
    p.close()

    student = {**before, 'realm': 1, 'race': 'ren', 'talent': [], 'fame': 0,
               'stones': 200, 'bag': {'core2': 1}}
    for acad in (False, True):
        label = '天衍書院' if acad else '青雲宗'
        currency = '院值' if acad else '貢獻'
        p = org_page(student, task=True)
        modal = p.locator('#modal')
        org_button('ojoin', 'acad' if acad else 'qingyun').tap()
        joined = state(p)
        if acad:
            check(joined['org']['t'] == 'acad' and joined['stones'] == 0 and
                  joined['m'] == before['m'], '繳交 200 靈石入學，不額外耗月')
        else:
            check(joined['org']['sid'] == 'qingyun' and joined['org']['r'] == 0 and
                  joined['stones'] == 200 and joined['m'] == before['m'] + 1,
                  '煉氣期入青雲宗外門，考核耗一月')
            disciple = joined
        reopen_org()
        expect(org_button('ojoin')).to_have_count(0)
        if not acad:
            expect(org_button('opromo')).to_be_disabled()
        title = '整理一批剛收來的殘卷' if acad else '看守藥園一個月'
        p.evaluate('title => window.prepareTask(title)', title)
        org_button('otask').tap()
        task = modal.locator('[data-m=otk][data-i="0"]')
        expect(task).to_contain_text(title)
        task.tap()
        org_button('ogo').tap()
        started = state(p)
        pending = started['pendingTour']
        check(pending['kind'] == 'org' and pending['task']['i'] == 0 and
              pending['event'] == started['org']['board']['L'][0]['e'], label + '接取後記住任務與榜位')
        p.reload()
        expect(modal).to_contain_text(title)
        check(state(p).get('pendingTour') == pending and state(p)['m'] == started['m'],
              label + '重開後保留同一任務，沒有再扣時間')
        p.evaluate('Math.random = () => 0.8')
        modal.locator('[data-m=ch]').filter(has_text='整理一個月' if acad else '老老實實照看').tap()
        expect(modal).to_contain_text('任務完成')
        done = state(p)
        org = done['org']
        # 人族在青雲宗的貢獻為 round(15 × 1.1 × 1.15)，書院不套用宗門加成。
        amount = 15 if acad else 19
        check(org['c'] == org['earned'] == amount and org['completed'] == 1 and
              org['board']['L'][0]['st'] == 1 and done['bag'] == {'core2': 1, 'honey': 2}
              and done['m'] == joined['m'] + 1 and done['age'] == joined['age'] + 1,
              label + '單人任務耗一月，物品、完成次數及' + currency + '正確')
        p.reload()
        restored = state(p)
        check(not restored.get('pendingTour') and all(restored[k] == done[k]
              for k in ('org', 'bag', 'm', 'age', 'stones')), label + '結算後重開不重複發獎')
        p.locator('[data-a=sect]').tap()
        org_button('otask').tap()
        expect(task).to_be_disabled()
        org_button('org').tap()
        org_button('oturn').tap()
        org_button('oti', 'core2').tap()
        expect(org_button('oti', 'core2')).to_have_count(0)
        paid = state(p)
        check(paid['bag'] == {'honey': 2} and paid['org']['c'] == amount + 45
              and paid['org']['earned'] == amount + 45, label + '上繳一枚二階妖丹換 45 ' + currency)
        org_button('org').tap()
        org_button('oshop').tap()
        item, name, price = ('qi', '聚氣丹', 25) if acad else ('heal', '回春丹', 35)
        exchange = modal.locator('li').filter(has_text=name).locator('[data-m=obuy]')
        exchange.tap()
        left = amount + 45 - price
        expect(p.locator('#buyPopMsg')).to_contain_text(f'{currency}剩餘 {left}')
        p.locator('#buyPopOk').tap()
        if not acad:
            # V17.6.17：貢獻堂預設只看換得起的，換完不夠錢的品項會收起來
            expect(exchange).to_have_count(0)
        exchanged = state(p)
        check(exchanged['org']['c'] == left and exchanged['org']['earned'] == amount + 45
              and exchanged['bag'] == {'honey': 2, item: 1} and exchanged['m'] == done['m']
              and exchanged['stones'] == done['stones'], label + '兌換只扣可用' + currency + '，保留累計值')
        p.reload()
        restored = state(p)
        check(restored['org'] == exchanged['org'] and restored['bag'] == exchanged['bag'],
              label + '重開保留身分、任務和兌換結果')
        p.locator('[data-a=sect]').tap()
        org_button('otask').tap()
        expect(task).to_be_disabled()
        org_button('org').tap()
        org_button('oleave').tap()
        org_button('org').tap()
        check(state(p)['org'] == restored['org'], label + '取消退出保留身分及餘額')
        org_button('oleave').tap()
        org_button('oquit').tap()
        p.reload()
        out = state(p)
        check(not out.get('org') and out['bag'] == restored['bag'] and out['stones'] == restored['stones']
              and out['fame'] == (0 if acad else -1), label + '退出後清空身分與點數，保留物品及靈石')
        p.locator('[data-a=sect]').tap()
        if acad:
            expect(org_button('ojoin', 'acad')).to_be_disabled()
            p.evaluate('Math.random = () => 0.1')
            org_button('oexam').tap()
            enrolled = state(p)
            check(enrolled['org']['t'] == 'acad' and enrolled['org']['c'] == 0 and
                  enrolled['m'] == out['m'] + 1 and enrolled['stones'] == out['stones'],
                  '退學後付不起學費仍可免費考入書院，舊院值不回復')
        else:
            expect(org_button('ojoin', 'qingyun')).to_have_count(0)
            expect(org_button('ojoin', 'tianjian')).to_be_enabled()
            check(out['flags']['ban']['qingyun'] == 1, '正式退宗後原宗不再收徒，其他宗門仍可加入')
        p.close()

    # 在基準版接下專屬委託，把尚未選擇的存檔交給新版。
    p = open_game(baseline, False, {**data, SLOT: json.dumps(student)}, fixture=True)
    p.locator('[data-a=sect]').tap()
    org_button('ojoin', 'acad').tap()
    reopen_org()
    p.evaluate("prepareTask('委託：批改功課。')")
    org_button('otask').tap()
    p.locator('[data-m=otk][data-i="0"]').tap()
    org_button('ogo').tap()
    started = state(p)
    choices = p.locator('[data-m=ch]').all_text_contents()
    transfer = p.evaluate('({...localStorage})')
    p.close()
    p = open_game(ROOT, True, transfer)
    check(started['pendingTour']['event'] == 'tk_acad_1' and len(choices) == 3
          and state(p)['pendingTour'] == started['pendingTour']
          # V17.6.75 起選項另外寫明貢獻與靈石，只比對選項名稱
          and [t.split('（')[0] for t in p.locator('[data-m=ch]').all_text_contents()] == [t.split('（')[0] for t in choices],
          '跨版讀回批改功課委託，保留三個選項和任務進度')
    p.evaluate('Math.random = () => 0.8')
    p.locator('[data-m=ch][data-i="1"]').tap()
    expect(p.locator('#modal')).to_contain_text('任務完成')
    done = state(p)
    p.reload()
    restored = state(p)
    check(done['org']['c'] == 8 and done['org']['completed'] == 1 and
          done['bag'] == {'core2': 1, 'honey': 2} and done['m'] == started['m']
          and not restored.get('pendingTour') and all(restored[k] == done[k]
          for k in ('org', 'bag', 'm', 'age', 'stones')), '跨版委託只發一次院值、物品，不再耗月')
    p.close()

    # 用已入門角色的副本分別驗證境界與貢獻門檻。
    def promotion_page(realm, credit, rank=0):
        org = {**disciple['org'], 'r': rank, 'c': credit, 'earned': credit}
        return org_page({**disciple, 'realm': realm, 'org': org, 'bag': {'core1': 1}})

    p = promotion_page(1, 200)
    expect(org_button('opromo')).to_be_disabled()
    expect(org_button('opromo')).to_contain_text('築基')
    p.close()
    p = promotion_page(2, 199)
    expect(org_button('opromo')).to_be_disabled()
    org_button('oturn').tap()
    org_button('oti', 'core1').tap()
    org_button('org').tap()
    org_button('opromo').tap()
    expect(p.locator('#modal')).to_contain_text('晉為內門弟子')
    p.reload()
    promoted = state(p)['org']
    check(promoted['r'] == 1 and promoted['c'] == 12 and promoted['earned'] == 212,
          '境界不足或差一點貢獻不能晉升，達標後扣 200 貢獻晉內門並保留累計值')
    p.close()
    p = promotion_page(3, 2000, rank=2)
    org_button('oleave').tap()
    expect(org_button('oquit')).to_be_disabled()
    check(state(p)['org']['r'] == 2, '核心弟子不能正式退宗')
    p.close()

    # 在校院試和入學考各有自己的年度限制。固定悟性與亂數，先聽講再考試。
    for subject, roll, reward, result in [('zhen', 0.3, 30, '榜上有名'), ('qi', 0.99, 3, '落榜')]:
        seed = dict(student, wx=6, zhen={'xp': 1, 'arr': {}}, qi={'xp': 1, 'scrap': 0},
                    org={'t': 'acad', 'm0': 0, 'c': 0, 'best': 0})
        p = org_page(seed)
        p.evaluate('Math.random = () => 0.8')
        org_button('olec', subject).tap()
        learned = state(p)
        check(learned[subject]['xp'] == 3 and learned['org']['c'] == 5
              and learned['m'] == seed['m'] + 1, ('陣道' if subject == 'zhen' else '器道') + '聽講一月，經驗加二、院值加五')
        reopen_org()
        p.evaluate('r => {Math.random = () => r}', roll)
        org_button('oexam').tap()
        expect(p.locator('#modal')).to_contain_text(result)
        p.reload()
        p.locator('[data-a=sect]').tap()
        expect(org_button('oexam')).to_be_disabled()
        exam = state(p)
        check(exam['org']['c'] == exam['org']['earned'] == 5 + reward and
              exam['m'] == learned['m'] + 1 and exam['org']['exY'] == 1
              and exam['stones'] == seed['stones'], f'院試{result}增加 {reward} 院值，重開當年不能重考')
        p.close()

    # 將即將到期的支線與不限期支線放在同一槽，檢查切換頁籤、領獎及期限邊界。
    due = before['m'] + 1
    escort = dict(id='escort', step=0, due=0)
    seed = dict(student, quests=[dict(id='scholar', step=0, due=due), escort], qdone={})
    p = open_game(ROOT, True, {**data, SLOT: json.dumps(seed)})
    p.locator('[data-a=quest]').tap()
    org_button('xtclaim', 'xt1').tap()
    check(state(p)['stones'] == seed['stones'] + 80 and state(p)['flags']['xt']['xt1'] == 1,
          '領取引氣入體獎勵，靈石增加 80')
    p.reload()
    p.locator('[data-a=quest]').tap()
    org_button('mqtab', 'guide').tap()
    expect(org_button('xtclaim', 'xt1')).to_have_count(0)
    org_button('mqtab', 'side').tap()
    org_button('qd', 'scholar').tap()
    expect(p.locator('#modal')).to_contain_text('書生求藥')
    org_button('qlist').tap()
    expect(org_button('qd', 'escort')).to_contain_text('無期限')
    org_button('close').tap()
    seclude_tap(p, 'c1')
    last = state(p)
    check(last['m'] == due and last['quests'] == seed['quests'] and last['fame'] == 0
          and last['stones'] == seed['stones'] + 80, '支線詳情可返回，期限當月仍有效，重開未重發仙途獎勵')
    seclude_tap(p, 'c1')
    p.reload()
    expired = state(p)
    check(expired['m'] == due + 1 and expired['quests'] == [escort] and
          expired['qdone']['scholar'] == -1 and expired['fame'] == -1,
          '書生求藥逾期扣一名聲，重開保留不限期護送任務')
    p.close()

    # 從正式版合成存檔建立兩份副本，分別重現衝關成功和失敗。
    near = dict(data)
    near[SLOT] = json.dumps({**before, 'xw': 99})
    for roll, success in [(0.04, True), (0.99, False)]:
        p = open_game(ROOT, True, near)
        button = p.locator('#bBreak')
        expect(button).to_be_disabled()
        check(state(p)['xw'] == 99 and state(p)['realm'] == 0, '差一點修為時不能突破')
        seclude_tap(p, 'c1')
        ready = state(p)
        expect(button).to_be_enabled()
        check(ready['xw'] == 100 and ready['m'] == before['m'] + 1 and
              ready['age'] == before['age'] + 1, '閉關一月到達凡人瓶頸')
        button.tap()
        p.locator('#modal [data-m=close]').tap()
        check(progress(state(p)) == progress(ready) and state(p)['realm'] == 0,
              '稍後再衝不消耗月份、修為或靈石')
        button.tap()
        p.evaluate('roll => {Math.random = () => roll}', roll)
        p.locator('[data-m=btgo]').tap()
        result = state(p)
        check(result['m'] == ready['m'] + 1 and result['age'] == ready['age'] + 1,
              '衝關只消耗一個月')
        if success:
            check(result['realm'] == 1 and result['stage'] == 0 and result['xw'] == 0
                  and result['rf'] == 0, '成功進入煉氣初期，修為與連敗歸零')
        else:
            expect(p.locator('#modal')).to_contain_text('衝關失敗')
            check(result['realm'] == 0 and result['xw'] == 70 and result['inj'] > 0
                  and result['fails'] == ready['fails'] + 1, '失敗保留七成修為並記錄受傷')
        p.reload()
        restored = state(p)
        check(progress(restored) == progress(result) and
              all(restored[k] == result[k] for k in ('realm', 'stage', 'fails')) and
              restored.get('inj', 0) == result.get('inj', 0),
              '重開保留衝關結果和角色進度')
        p.close()

    # 用合成存檔走正式按鈕，驗證渡劫門檻、成功及落雷失敗。
    for realm, threshold, strikes in [(4, 150000, 3), (5, 800000, 5)]:
        peak = {**before, 'realm': realm, 'stage': 3, 'xw': threshold, 'gg': 5,
                'talent': ['lei'], 'bag': {'hus': 2}, 'law': {}, 'xj': 90}
        if realm == 5:
            p = open_game(ROOT, True, {**data, SLOT: json.dumps(peak)})
            expect(p.locator('#bBreak')).to_be_disabled()
            check(state(p)['m'] == before['m'], '化神巔峰未悟法則不能衝關')
            p.close()
            peak['law'] = {'ice': 1}
        for win in (True, False):
            case = peak if win else {**peak, 'talent': []}
            p = open_game(ROOT, True, {**data, SLOT: json.dumps(case)})
            p.locator('#bBreak').tap()
            p.evaluate('Math.random = () => 0.04')
            p.locator('[data-m=btgo]').tap()
            modal = p.locator('#modal')
            expect(modal).to_contain_text('化神天劫' if realm == 4 else '煉虛天劫')
            if not win:
                p.evaluate('Math.random = () => 0.99')
            for i in range(strikes if win else (2 if realm == 4 else 4)):
                expect(modal.locator('.intent')).to_contain_text('第' + '一二三四五'[i] + '道天雷')
                if win and i == 1:
                    pending = state(p)['pendingTrib']
                    p.reload()
                    expect(modal.locator('.intent')).to_contain_text('第二道天雷')
                    check(pending['n'] == 1 and state(p)['pendingTrib'] == pending,
                          f'{strikes}雷重開保留第一道雷後的血量、靈力與回合')
                    p.evaluate('Math.random = () => 0.04')
                if win and i == 3:
                    expect(modal.locator('[data-id=guard]')).to_be_disabled()
                action = ('guard' if i < 3 else 'hus') if win else 'raw'
                modal.locator(f'[data-m=tb][data-id="{action}"]').tap()
            result = state(p)
            label = f'{strikes}雷' + ('成功' if win else '失敗')
            check(result['m'] == before['m'] + 1 and result['age'] == before['age'] + 1,
                  label + '只經過一個月')
            if win:
                check(result['realm'] == realm + 1 and result['stage'] == result['xw'] == 0
                      and result['bag'].get('hus', 0) == 5 - strikes, label + '晉階與護身符消耗正確')
            else:
                expect(modal).to_contain_text('渡劫失敗')
                check(result['realm'] == realm and result['xw'] == threshold // 2 and
                      result['inj'] == 36 and not result.get('dead'), label + '存活、修為減半、重傷三年')
            p.reload()
            restored = state(p)
            check(all(restored.get(k) == result.get(k) for k in
                      ('realm', 'stage', 'xw', 'inj', 'bag', 'm', 'age', 'rf', 'fails')),
                  label + '重開後保留結算')
            p.close()

    # 基準版戰中存檔轉入測試版，再從實際按鈕接續回合。
    def battle_button(action):
        # 正式版舊戰鬥為平鋪清單，新版須先選類別。
        btn = p.locator(f'#modal [data-m="ba"][data-id="{action}"]')
        category = {'pill': 'pill', 'z': 'pan'}.get(action.split(':')[0])
        if category and not btn.is_visible() and p.locator(f'#modal [data-du={category}]').is_visible():
            p.locator(f'#modal [data-du={category}]').tap()
        return btn

    supplies = {**before, 'bag': {'zp1': 1, 'heal': 2, 'zp4': 1}}
    p = open_game(baseline, False, {**data, SLOT: json.dumps(supplies)}, fixture=True)
    p.evaluate("prepareCase('rounds')")
    battle_button('skill').tap()
    check(state(p)['pendingTour']['battle']['mp'] == 8, '施展招式消耗靈力並回氣')
    expect(battle_button('skill')).to_be_disabled()
    battle_button('def').tap()
    check(state(p)['pendingTour']['battle']['mp'] == 36, '防禦回氣後可再施招')
    expect(battle_button('skill')).to_be_enabled()
    battle_button('z:zp1').tap()
    pending = state(p)['pendingTour']
    check(pending['battle']['turn'] == 3 and pending['battle']['stun'] == 1 and
          'zp1' not in state(p)['bag'], '困敵陣盤扣除一次，剩一回合')
    transfer = p.evaluate('({...localStorage})')
    p.close()
    p = open_game(ROOT, True, transfer)
    expect(battle_button('pill')).to_be_visible()
    check(state(p)['pendingTour'] == pending and battle_button('quick').count() == 0,
          '跨版接續原戰況，無法重新速戰')
    battle_button('pill').tap()
    result = state(p)
    battle = result['pendingTour']['battle']
    check(battle['hp'] == 75 and battle['stun'] == 0 and result['bag']['heal'] == 1,
          '服丹回血並結束困敵，未重複扣藥')
    battle_button('z:zp4').tap()
    p.reload()
    expect(battle_button('flee')).to_be_visible()
    check(state(p)['pendingTour']['battle']['yin'] == 2, '重開保留隱匿陣剩餘回合')
    p.evaluate('Math.random = () => 0.999')
    battle_button('flee').tap()
    expect(p.locator('#modal')).to_contain_text('抽身而退')
    p.reload()
    result = state(p)
    check(not result.get('pendingTour') and result['bag'] == {'heal': 1} and
          result['stones'] == before['stones'], '隱匿撤退後重開，戰鬥已清除且耗材不回補')
    p.close()

    # 僅在攔截的測試頁設定角色與戰況，實際按鈕、傷害和結算沿用遊戲邏輯。
    for mode, message in [('win', '斬殺妖狼'), ('loss', '負傷突圍'), ('escape', '抽身而退')]:
        p = open_game(ROOT, True, data, fixture=True)
        p.evaluate('mode => window.prepareCase(mode)', mode)
        flee = p.locator('[data-m=ba][data-id=flee]')
        if mode == 'escape':
            flee.tap()
            expect(p.locator('#modal')).to_contain_text('被攔了下來')
            expect(flee).to_be_enabled()
            check(p.locator('[data-m=ba][data-id=quick]').count() == 0, '逃跑失敗後進入下一回合')
            p.evaluate('Math.random = () => 0.01')
            flee.tap()
        else:
            p.locator('[data-m=ba][data-id=atk]').tap()
        expect(p.locator('#modal')).to_contain_text(message)
        expect(flee).not_to_be_visible()
        result = state(p)
        gains = result['stones'] - before['stones']
        cores = result['bag'].get('core1', 0) - before['bag'].get('core1', 0)
        injury = result.get('inj', 0)
        if mode == 'win':
            check(10 <= gains <= 30 and cores in (2, 3) and not injury, '妖狼戰勝取得靈石和妖丹')
        else:
            check(gains == cores == 0 and not result.get('dead') and
                  (injury > 0 if mode == 'loss' else injury == 0), message + '，無戰利品且傷勢正確')
        p.reload()
        restored = state(p)
        check(all(restored.get(k) == result.get(k) for k in ('stones', 'bag', 'inj', 'dead')),
              message + '，重開保留結算')
        p.close()

    p = open_game(ROOT, True, data, fixture=True)
    limit = p.evaluate("window.prepareCase('age')")
    seclude_tap(p, 'c1')
    # V17.6.16：先跳壽元提醒，確認兩次才閉關到坐化
    expect(p.locator('#modal')).to_contain_text('壽元提醒')
    check(not state(p).get('dead'), '最後一個月閉關先提醒、尚未坐化')
    p.locator('[data-m=lifego]').tap()
    p.locator('[data-m=lifego2]').tap()
    expect(p.locator('#modal')).to_contain_text('坐化')
    check(state(p)['dead'] and state(p)['age'] == limit, '壽元耗盡當月坐化')
    p.reload()
    check(state(p)['dead'] and state(p)['age'] == limit, '重開保留坐化狀態')
    p.close()
    check(not errors, f'無未捕捉腳本錯誤 {errors}')


if __name__ == '__main__':
    from phase0 import exercise
    from events import verify_events

    parser = argparse.ArgumentParser()
    parser.add_argument('--baseline', type=Path, default=ROOT)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        try:
            exercise(browser)
            verify_events(browser)
            for width in (360, 390, 430):
                run(browser, args.baseline, width)
        finally:
            browser.close()
