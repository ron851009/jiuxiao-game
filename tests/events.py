"""只在攔截的本機副本固定抽選，沿用遊戲的選項、結算與存讀檔。"""
import argparse
import hashlib
import json
import os
from collections import Counter
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
URL = 'https://jiuxiao-test.pages.dev/'
HOOK = """
window.inventory = () => {
    const row = e => [e.id,e.a,e.ch.length,e.sk,e.tnId,e.tnSeg,e.tnGap,
        !!e.pri,!!e.qo,!!e.tv,!!e.c,Object.getOwnPropertyDescriptor(e,'t')?.value];
    return {events: EVENTS.map(row), trials: TRIAL.map(row),
        stories: TNP, guests: Object.fromEntries(Object.entries(WN).map(
            ([a,list])=>[a,list.map(p=>p.id)])),
        quests: Object.fromEntries(Object.entries(QDEF).map(([k,v])=>[k,[v.n,v.dur]]))};
};
const questEvent = finish => EVENTS.find(e=>e.a==='east' &&
    Object.getOwnPropertyDescriptor(e,'t')?.value?.startsWith(finish?'書生還在渡口':'渡口邊，一個窮書生'));
window.offer = () => [!!questEvent(false).c(),!!questEvent(true).c()];
window.draw = finish => {
    if(finish) give('ginseng',1);
    const ev=questEvent(finish);
    if(!ev.c()) throw Error('書生任務條件不符');
    pickEvent = area => {
        if(area.id!=='east') throw Error(area.id);
        return ev;
    };
    return ev.id;
};
window.purse = () => {
    S.realm=5;
    pickEvent=()=>EVENTS.find(e=>e.a==='east' &&
        Object.getOwnPropertyDescriptor(e,'t')?.value?.startsWith('渡口人多。你看見') && e.c());
};
window.deadlines = () => {
    for(const id in QDEF) addQuest(id);
    const month=S.m, x=S.xj, f=S.fame, k=S.karma;
    return [3,4,12,13,14].map(n=>{
        S.m=month+n;
        checkQuests();
        return [S.quests.map(q=>q.id),{...S.qdone},S.xj-x,S.fame-f,S.karma-k];
    });
};
"""


def check(ok, label):
    if not ok:
        raise AssertionError(label)
    print('PASS', label, flush=True)


def summary(data):
    rows = data['events']
    ids = Counter(r[0] for r in rows)
    return dict(areas=dict(Counter(r[1] for r in rows)), events=len(rows),
                choices=sum(r[2] for r in rows), duplicates={k:v for k,v in ids.items() if v>1 and k},
                missing=ids[None], stories=len(data['stories']), segments=sum(bool(r[4]) for r in rows),
                tasks=sum(str(r[0]).startswith('tk_') for r in rows),
                guests=sum(map(len,data['guests'].values())), trials=len(data['trials']),
                digest=hashlib.sha256(json.dumps(data, separators=(',', ':')).encode()).hexdigest())


def verify_events(browser, mode='test'):
    p = browser.new_page(viewport={'width':390,'height':812}, is_mobile=True,
                         has_touch=True, service_workers='block')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(6000)
    p.set_default_navigation_timeout(30000)
    html = (HERE.parent / 'index.html').read_text(encoding='utf8')
    anchor = 'function startBattle(j,fe){'
    if html.count(anchor) != 1:
        raise AssertionError('請更新測試注入位置')
    html = html.replace(anchor, HOOK + anchor)
    p.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8')
            if r.request.url == URL else r.abort())
    p.add_init_script("(()=>{let s=42;Math.random=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)})()")
    p.goto(URL)
    data = json.loads(p.evaluate('JSON.stringify(inventory())'))
    stats = summary(data)
    if mode in ('inventory','summary'):
        print(json.dumps(data if mode == 'inventory' else stats, ensure_ascii=False, indent=2))
        p.close()
        return

    baseline = json.loads((HERE / 'event-baseline.json').read_text(encoding='utf8'))
    check(stats == baseline, f"事件清冊與順序符合基準 {stats['events']} 件，{stats['choices']} 個選項"
          if stats == baseline else f'事件清冊變更，請逐項比對 {stats}')
    segments = Counter((r[4],r[5]) for r in data['events'] if r[4])
    check(segments == Counter((k,n) for k,v in data['stories'].items()
                              for n in range(1,v['segs']+1)), '連續劇情段號完整且不重複')
    check(not stats['duplicates'] and all(r[0] or (r[1]=='east' and r[-1].startswith('渡口人多。你看見'))
          for r in data['events']), '已登記事件編號唯一，未登記例外限渡口錢袋事件')
    def tap(selector):
        p.locator(selector).tap()

    def state():
        return p.evaluate("JSON.parse(localStorage.getItem('jiuxiao_map_rebased_v1_slot_1'))")

    tap('[data-m=introok]')
    p.fill('#nmIn', '支線甲')
    tap('[data-m=begin]')
    tap('[data-m=mode_select][data-id=free]')
    tap('[data-m=mode_confirm]')
    tap('[data-a=c1]')
    if mode == 'purse':
        p.evaluate('purse()')
        tap('[data-a=tour]')
        tap('[data-m=tourgo][data-i="0"]')
        pending = state()['pendingTour']
        print('渡口事件', pending['event'], p.locator('[data-m=ch]').all_text_contents())
        p.reload()
        check(not errors, f'重開無腳本例外 {errors}')
        check('追上去' in p.locator('[data-m=ch]').all_text_contents()
              and state().get('pendingTour') == pending, '偷錢袋事件中斷後應能恢復')
        p.close()
        return
    pending_ids = ['child','scholar','escort','demon','hermit']
    expired = {'child':-1,'scholar':-1,'demon':-1}
    last = [['escort','hermit'],expired,-10,-3,-1]
    middle = [pending_ids[1:],{'child':-1},-10,0,0]
    check(p.evaluate('deadlines()') == [[pending_ids,{},0,0,0],middle,middle,last,last],
          '五支線到期當月有效，逾期只罰一次，無期限任務保留')
    p.reload()
    check(p.evaluate('offer()') == [True,False], '新角色可接書生任務，不能直接交付')
    for finish, label in [(False,'答應幫他找紫參'),(True,'交出百年紫參')]:
        event = p.evaluate('v=>draw(v)', finish)
        tap('[data-a=tour]')
        tap('[data-m=tourgo][data-i="0"]')
        before = state()
        pending = before['pendingTour']
        check(pending['kind']=='tour' and pending['area']=='east' and pending['event']==event,
              label+'前已存入渡口事件')
        p.reload()
        button = '[data-m=ch][data-i="0"]'
        check(label in p.locator(button).text_content() and state()['pendingTour']==pending,
              label+'中斷重開恢復相同選項與行程')
        tap(button)
        after = state()
        if not finish:
            check(after['quests']==[dict(id='scholar',step=0,due=before['m']+12)]
                  and p.evaluate('offer()')==[False,False], '書生只接一次，缺紫參不能交付')
        else:
            check(after['quests']==[] and after['qdone']['scholar']==1 and
                  after['bag'].get('ginseng',0)==before['bag']['ginseng']-1 and
                  after['fame']==before['fame']+1 and after['karma']==before['karma']+2 and
                  p.evaluate('offer()')==[False,False], '扣一株紫參，名聲與因果各結算一次並關閉任務')
        p.reload()
        check(not state().get('pendingTour') and all(state().get(k)==after.get(k) for k in
              ('quests','qdone','flags','bag','fame','karma','fav','stones','m','age'))
              and not p.locator('[data-m=ch]').count(), label+'結算後重開沒有重複扣款或發獎')
    check(not errors, f'事件流程無腳本例外 {errors}')
    p.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--show', choices=['inventory','summary','purse'], default='test')
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        verify_events(b, parser.parse_args().show)
        b.close()
