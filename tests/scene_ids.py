"""改動單次事件的第一句仍可啟動，且保留全部事件的 ID、選項數和開放條件。可帶入上一版 index.html。"""
from pathlib import Path
import re
import sys
from playwright.sync_api import sync_playwright

source = (Path(__file__).resolve().parents[1] / 'index.html').read_text()
changed, count = re.subn(r'(@r=\d uid=nt_(?:home|north)_o\d+\n)[^\n]+', r'\1校稿後的開場。', source)
assert count == 50

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    def registry(html):
        errors = []
        page = browser.new_page(service_workers='block')
        page.on('pageerror', lambda err: errors.append(str(err)))
        html = html.replace('function startBattle(j,fe){',
            'window.readEvents=()=>EVENTS.map(e=>[e.id,e.a,e.tnId,e.tnSeg,e.ch?.length,e.rk,e.op,e.w,!!e.retired]);function startBattle(j,fe){', 1)
        page.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8')
                   if r.request.resource_type == 'document' else r.abort())
        page.goto('https://jiuxiao-test.pages.dev/')
        result = page.evaluate('readEvents()')
        assert not errors, errors
        page.close()
        return result

    current = registry(source)
    assert current == registry(changed)
    assert len({x[0] for x in current if re.fullmatch(r'nt_(?:home|north)_o\d+', x[0] or '')}) == 50
    if len(sys.argv)>1:
        assert current == registry(Path(sys.argv[1]).read_text())
    print('PASS', len(current), '個事件，保留順序與門檻。50 則使用同一句測試文字仍可登記。')
    browser.close()
