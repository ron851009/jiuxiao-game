"""只使用 test 的檔案。在臨時本機網站測試打包、更新、斷網與雙槽讀檔。"""
from collections import defaultdict
from contextlib import contextmanager
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import sys
from shutil import copytree
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build
from stories import verify_stories

KEY = 'jiuxiao_map_rebased_v1'


def verify_source():
    source = build.ROOT / 'src'
    rows = (source / 'npcs.txt').read_text(encoding='utf-8').splitlines()
    original = build.npc_calls('\n'.join(rows))
    assert build.npc_calls('\n'.join(reversed(rows))) == original
    changed = rows.copy()
    fields = rows[0].split('|')
    fields[1] += '改名'
    changed[0] = '|'.join(fields)
    for bad in (rows[:-1], rows + rows[:1], changed, [rows[0] + '|多餘欄位', *rows[1:]]):
        try:
            build.npc_calls('\n'.join(bad))
        except ValueError:
            continue
        raise AssertionError('應阻擋名單缺漏、重複、身分錯置或欄位錯誤')
    print('PASS 名單倒序不改編號，拒絕缺漏、重複、改名與欄位錯誤', flush=True)

    with TemporaryDirectory() as tmp:
        isolated = Path(tmp)
        template = isolated / 'game.html.in'
        fields = rows[0].split('|')
        fields[7] = '打包測試用台詞'
        (isolated / 'npcs.txt').write_text('\n'.join(['|'.join(fields), *rows[1:]]), encoding='utf-8')
        stories = copytree(source / 'stories', isolated / 'stories')
        legacy = copytree(source / 'legacy', isolated / 'legacy')
        tasks = copytree(source / 'tasks', isolated / 'tasks')
        systems = copytree(source / 'systems', isolated / 'systems')
        sys_markers = b''.join(build.SYSTEM_MARKERS)
        legacy_markers = b''.join(build.LEGACY_MARKERS)
        markers = b''.join(build.EVENT_MARKERS)
        template.write_bytes(sys_markers + build.MARKER + build.STORY_MARKER + markers + legacy_markers)
        events = copytree(source / 'events', isolated / 'events')
        assert fields[7].encode() in build.pack(isolated)

        def reject():
            try:
                build.pack(isolated)
            except ValueError:
                return
            raise AssertionError('未攔下錯誤的模板或劇情來源')

        for marker, other, leftover in [(build.MARKER, build.STORY_MARKER, b'wnLoad();\n'),
                                        (build.STORY_MARKER, build.MARKER, b'CHAR_ARCS.han = [];\n')]:
            for bad in (b'', marker * 2, marker + leftover):
                template.write_bytes(sys_markers + other + bad + markers + legacy_markers)
                reject()
        base = build.MARKER + build.STORY_MARKER + legacy_markers
        for bad in (markers + build.EVENT_MARKERS[0], markers.replace(build.EVENT_MARKERS[0], b''),
                    b''.join(reversed(build.EVENT_MARKERS)), markers + b"TV('east',`x`);\n"):
            template.write_bytes(sys_markers + base + bad)
            reject()
        template.write_bytes(sys_markers + base + markers)
        tour = events / 'tour-east.js'
        content = tour.read_bytes()
        tour.unlink()
        reject()
        for bad in (content + content, (events / 'tour-north.js').read_bytes(),
                    content.replace(b"TV('east'", b"TV('north'", 1), content + b'</script>'):
            tour.write_bytes(bad)
            reject()
        tour.write_bytes(content)
        extra = events / 'unknown.js'
        extra.write_bytes(content)
        reject()
        extra.unlink()
        print('PASS 攔下事件檔缺漏、重複、錯區、額外檔案及標記錯序', flush=True)
        header = build.MARKER + build.STORY_MARKER + markers
        first = build.LEGACY_MARKERS[0]
        for bad in (legacy_markers + first, legacy_markers.replace(first, b''),
                    legacy_markers.replace(build.TASK_MARKER, b''), legacy_markers + b'TK();\n',
                    b''.join(reversed(build.LEGACY_MARKERS))):
            template.write_bytes(sys_markers + header + bad)
            reject()
        template.write_bytes(sys_markers + header + legacy_markers)
        for path in (legacy / 'quests.js', tasks / 'xuanfu.txt'):
            raw = path.read_bytes()
            path.unlink()
            reject()
            for bad in (raw + raw, raw + b'</script>\n'):
                path.write_bytes(bad)
                reject()
            path.write_bytes(raw)
            extra = path.with_name('extra' + path.suffix)
            extra.write_bytes(raw)
            reject()
            extra.unlink()
        path = tasks / 'xuanfu.txt'
        raw = path.read_bytes()
        rows = raw.rstrip(b'\n').split(b'\n\n')
        # 玄符閣第 27、28 則分屬前後兩批，跨批移動也必須攔截。
        for changed in (rows[:-1], rows[:26] + [rows[27], rows[26]] + rows[28:]):
            path.write_bytes(b'\n\n'.join(changed) + b'\n')
            reject()
        path.write_bytes(raw.replace(b'@d=', b'@d=${x}', 1))
        reject()
        path.write_bytes(raw)
        assert build.pack(isolated)
        print('PASS 攔下舊式事件與專屬任務缺漏、重複、跨批改序與模板字元錯誤', flush=True)
        rest = header + legacy_markers
        for bad in (sys_markers.replace(build.SYSTEM_MARKERS[0], b''), sys_markers * 2,
                    b''.join(reversed(build.SYSTEM_MARKERS)), sys_markers + b'const DKS={};\n'):
            template.write_bytes(bad + rest)
            reject()
        template.write_bytes(sys_markers + rest)
        spring = systems / 'spring.js'
        raw = spring.read_bytes()
        spring.unlink()
        reject()
        for bad in (raw + raw, (systems / 'alchemy.js').read_bytes(), raw + b'</script>\n',
                    raw + build.TASK_MARKER):
            spring.write_bytes(bad)
            reject()
        spring.write_bytes(raw)
        extra = systems / 'unexpected.js'
        extra.write_bytes(raw)
        reject()
        extra.unlink()
        assert build.pack(isolated)
        print('PASS 攔下系統缺漏、重複、錯序、誤放、額外檔案及非法標記', flush=True)
        hero = stories / 'han.js'
        original = hero.read_bytes()
        hero.unlink()
        reject()
        hero.write_bytes((stories / 'su.js').read_bytes())
        reject()
        hero.write_bytes(original + original)
        reject()
        hero.write_bytes(original.replace('演武場的借劍'.encode(), b'changed', 1))
        reject()
        hero.write_bytes(original)
        (stories / 'unknown.js').write_bytes(original)
        reject()
    print('PASS 獨立修改台詞可打包，拒絕標記異常及殘留註冊', flush=True)
    print('PASS 攔下缺檔、錯人、重複註冊、標題變動及未登記劇情檔', flush=True)


def verify_ids(raw):
    areas = defaultdict(list)
    for area, data in re.findall(r"""^wnLoad\('(\w+)',(.*)\);""", raw.decode(), re.M):
        areas[area].extend(json.loads(data).strip().splitlines())
    people = [(area + str(i), row.split('|')[0].strip())
              for area, rows in areas.items() for i, row in enumerate(rows)]
    digest = sha256(json.dumps(people, ensure_ascii=False).encode()).hexdigest()
    if digest != build.NPC_DIGEST:
        raise ValueError('江湖過客編號與姓名有變動，請先驗證舊檔對應')
    print(f'PASS {len(people)} 位江湖過客編號與姓名符合拆分前基準', flush=True)
    return people


@contextmanager
def site(rebuilt):
    # 舊版只替換測試用快取名稱，切換後直接提供原版 sw.js。
    files = {'/' + name: (build.ROOT / name).read_bytes()
             for name in ('manifest.json', 'icon-192.png', 'icon-512.png', 'index.html', 'sw.js')}
    # 封面由 tests/tips.py 驗證，這裡直接進遊戲
    skip = lambda b: b.replace(b'var COVER_ON=true', b'var COVER_ON=false')
    files['/index.html'] = skip(files['/index.html'])
    worker = files['/sw.js']
    files['/sw.js'] = re.sub(rb"const CACHE_NAME = [^;]+;",
                             b"const CACHE_NAME = 'jiuxiao-pwa-v0-phase0-old';", worker, count=1)
    assert files['/sw.js'] != worker
    types = {'.html': 'text/html; charset=utf-8', '.js': 'application/javascript',
             '.png': 'image/png', '.json': 'application/manifest+json'}

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            path = urlsplit(self.path).path
            if path == '/':
                path = '/index.html'
            if path not in files:
                self.send_error(404)
                return
            data = files[path]
            self.send_response(200)
            self.send_header('Content-Type', types[Path(path).suffix])
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Cache-Control', 'no-store')
            # 本機測試不連外抓字型，仍等待頁面完整載入與實際的快取切換。
            if path == '/index.html':
                self.send_header('Content-Security-Policy', "style-src 'self' 'unsafe-inline'; font-src 'self'")
            self.end_headers()
            self.wfile.write(data)

    def update():
        files['/index.html'] = skip(rebuilt)
        files['/sw.js'] = worker

    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/index.html', update
        finally:
            server.shutdown()
            thread.join()


def exercise(browser):
    rebuilt = build.check()
    verify_source()
    people = verify_ids(rebuilt)
    with site(rebuilt) as (url, update):
        ctx = browser.new_context(viewport={'width': 390, 'height': 812}, has_touch=True,
                                  is_mobile=True, service_workers='allow')
        try:
            play(ctx, url, update, people)
        finally:
            ctx.close()


def play(ctx, url, update, people):
    errors = []
    ctx.set_default_timeout(15000)
    ctx.on('weberror', lambda e: errors.append(str(e.error)))
    ctx.add_init_script("""try{localStorage.setItem('jx_home','old')}catch{} let seed=42;
        Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);""")

    def slot(n):
        return page.evaluate('key => JSON.parse(localStorage.getItem(key))', f'{KEY}_slot_{n}')

    def act(name):
        page.locator(f'#modal [data-m="{name}"]').tap()

    def start(name):
        page.fill('#nmIn', name)
        act('begin')
        page.locator('[data-m=mode_select][data-id=free]').tap()
        act('mode_confirm')
        expect(page.locator('#nm')).to_have_text(name)

    page = ctx.new_page()
    page.goto(url)
    page.wait_for_function('!!navigator.serviceWorker.controller')
    assert 'jiuxiao-pwa-v0-phase0-old' in page.evaluate('caches.keys()')
    act('introok')
    start('拆合甲')
    if page.locator('.acts [data-a=c1]').is_visible():
        page.locator('[data-a=c1]').tap()
    else:  # V17.6.22 起閉關快捷鍵收進「閉關」面板
        page.locator('.acts [data-a=secx]').tap()
        page.locator('#modal [data-m=secq][data-id=c1]').tap()
    seed = slot(1)
    guests = {key: dict(k=2, q=i % 3, f=i % 81, m=0)
              for i, (key, _) in enumerate(people)}
    guests['valley49'].update(q=2, f=17)
    story = dict(stg=0, tr=50, arc=1, f={'splitEven': 1})
    first = dict(seed, realm=1, stones=0, wn=guests, wnr=['valley49', 'mist0'], flags={**seed['flags'], 'su': 1},
                 fav={'su': 20}, rom={'su': story})
    mark = dict(k='gg', n='根骨', val=11, extra=dict(k='wx', n='悟性', val=9),
                name='拆合乙', gen=2)
    second = dict(seed, name='拆合乙', realm=3, gg=11, wx=9, gen=2, dead=True, mark=mark)
    page.evaluate("""([key,a,b])=>{
        localStorage.setItem(key,JSON.stringify(a));
        localStorage.setItem(key+'_slot_1', JSON.stringify(a));
        localStorage.setItem(key+'_slot_2', JSON.stringify(b));
        localStorage.setItem(key+'_slot_cur','1');
        localStorage.removeItem(key+'_slot_meta_1');
    }""", [KEY, first, second])
    page.evaluate("""async () => {
        const other = await caches.open('unrelated-sentinel');
        await other.put('./index.html', new Response('other'));
        window.oldWorker = navigator.serviceWorker.controller;
    }""")
    update()
    page.evaluate('''async () => {
        const reg = await navigator.serviceWorker.ready;
        await reg.update();
    }''')
    page.wait_for_function("""async () => {
        const keys = await caches.keys();
        const active = navigator.serviceWorker.controller;
        const name = keys.find(k=>k.startsWith('jiuxiao-pwa-v') && k !== 'jiuxiao-pwa-v0-phase0-old');
        return active && active !== window.oldWorker && active.state === 'activated'
            && name && !keys.includes('jiuxiao-pwa-v0-phase0-old')
            && !!(await caches.match('./index.html', {cacheName: name}));
    }""")
    assert 'unrelated-sentinel' in page.evaluate('caches.keys()')
    print('PASS 快取升級保留其他應用程式的快取', flush=True)
    page.close()
    ctx.set_offline(True)
    page = ctx.new_page()
    response = page.goto(url)
    assert response and response.ok and response.from_service_worker
    expect(page.locator('#nm')).to_have_text('拆合甲')
    assert slot(1)['stones'] == 0 and slot(2) == second
    print('PASS 快取切換後離線重開，保留舊檔零餘額及第二槽', flush=True)

    page.locator('[data-a=rel]').tap()
    act('wnlist')
    roster = page.locator('#modal [data-m=wnd]').evaluate_all(
        '''nodes => nodes.map(b => [b.dataset.id, b.querySelector('b').textContent,
                                    b.querySelector('small').textContent])''')
    assert [(key, name) for key, name, _ in roster] == people
    for key, _, detail in roster:
        person_state = guests[key]
        status = ('', '・有心事待幫', '・心事已了')[person_state['q']]
        assert detail.endswith(f"・好感 {person_state['f']}{status}"), key
    print('PASS 離線江湖過客名冊 250 位角色及各自的好感與心事正確', flush=True)
    person = page.locator('[data-m=wnd][data-id=valley49]')
    expect(person).to_contain_text('薄荷')
    person.tap()
    modal = page.locator('#modal')
    expect(modal).to_contain_text('好感 17')
    expect(modal).to_contain_text('（已了）')
    # 逐層返回：人物 → 江湖過客 → 人際 → 主畫面
    for back in ('江湖過客', '人際'):
        act('close')
        expect(modal.locator('h3')).to_have_text(back)
    act('close')
    expect(modal).not_to_be_visible()

    def meet():
        page.locator('[data-a=rel]').tap()
        page.locator('[data-m=rd][data-id=su]').tap()
        page.locator('[data-m=romm][data-id=su]').tap()

    meet()
    expect(modal).to_contain_text('鬼市裡的真假古玉')
    page.locator('[data-m=romc][data-i="0"]').tap()
    saved = slot(1)
    assert saved['rom']['su']['arc'] == 2 and saved['stones'] == 40
    assert saved['rom']['su']['f']['splitEven'] == saved['rom']['su']['f']['teamedMarket'] == 1
    assert saved['wn'] == guests and saved['wnr'] == first['wnr'] and slot(2) == second
    page.reload()
    meet()
    expect(modal).to_contain_text('雨夜破廟的兩把刀')
    assert slot(1)['stones'] == 40
    print('PASS 江湖過客身分、好感與心事，蘇晚晴第二則結算後重開銜接第三則', flush=True)
    page.reload()
    page.locator('#bSave').tap()
    backup = slot(1)
    page.locator('[data-m=slsw][data-i="2"]').tap()
    expect(modal).to_contain_text('坐化')
    assert slot(2)['mark'] == mark
    act('reborn')
    page.locator('#rerollBtn').tap()
    page.reload()
    expect(modal).to_contain_text('再入輪迴')
    start('拆合丙')
    child = slot(2)
    assert (child['gen'], child['gg'], child['wx']) == (3, 11, 9)
    page.reload()
    expect(page.locator('#nm')).to_have_text('拆合丙')
    assert slot(1) == backup and slot(2)['gen'] == 3
    print('PASS 第二槽輪迴、重擲、離線重開保留雙印記，第一槽未被覆寫', flush=True)
    verify_stories(page, seed, KEY)
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        try:
            exercise(browser)
        finally:
            browser.close()
