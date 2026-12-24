"""測試站離線合成存檔，透過人際選單驗證每位角色的第一則與第二則。"""
import re

from playwright.sync_api import expect

import build


# 56575d1 每人第一則選第一項後的信任、好感、劇情旗標。
FIRST = {
    'han': (57, 26, 'lentSword'),
    'su': (58, 27, 'splitEven'),
    'lin': (58, 27, 'tendedLamp'),
    'lu': (58, 27, 'roofDrink'),
    'qin': (54, 23, 'teasedTea'),
    'lian': (59, 28, 'drankNightTea'),
    'xu': (59, 28, 'windowSeat'),
    'ying': (59, 28, 'stayedForTea'),
    'huamian': (59, 28, 'helpedFindFlower'),
    'mowen': (54, 24, 'drankStall'),
    'guyan': (54, 24, 'praisedDraft'),
    'helian': (59, 29, 'matchedFire'),
    'yuejian': (59, 28, 'quietLake'),
    'aman': (59, 29, 'pettedWolf'),
    'fangcun': (59, 29, 'praisedLotus'),
    'xieqx': (59, 28, 'sharedRaincoat'),
    'hongxiao': (59, 28, 'honeySecret'),
    'wuming': (60, 29, 'blankPlaque'),
}


def verify_stories(page, seed, key):
    assert list(FIRST) == build.HEROES
    flags = dict.fromkeys(build.HEROES, 1)
    flags.update(lin={'s': 'saved'}, oldman={'q': 2}, lian2=1)
    current = dict(seed, realm=1, flags={**seed['flags'], **flags},
                   fav=dict.fromkeys(build.HEROES, 20), rom={}, stones=500)
    page.evaluate("""([key, data]) => {
        for (const k of [key, key + '_slot_1']) localStorage.setItem(k, JSON.stringify(data));
        localStorage.setItem(key + '_slot_cur','1');
        localStorage.removeItem(key + '_slot_meta_1');
    }""", [key, current])
    page.reload()

    def slot():
        return page.evaluate('k => JSON.parse(localStorage.getItem(k))', key + '_slot_1')

    def meet(hero, number):
        page.locator('[data-a=rel]').tap()
        page.locator(f'[data-m=rd][data-id={hero}]').tap()
        page.locator(f'[data-m=romm][data-id={hero}]').tap()
        source = (build.ROOT / 'src' / 'stories' / f'{hero}.js').read_text(encoding='utf-8')
        titles = re.findall(r"^    t: '([^'\n]+)',", source, re.M)
        expect(page.locator('#modal')).to_contain_text(
            f'第 {number} / {len(titles)} 則・{titles[number - 1]}')
        expect(page.locator('#modal [data-m=romc]')).to_have_count(3)

    def check_result(save, hero):
        trust, fav, flag = FIRST[hero]
        r = save['rom'][hero]
        assert (r['arc'], r['tr'], save['fav'][hero], r['f']) == (1, trust, fav, {flag: 1}), hero

    for hero in build.HEROES:
        meet(hero, 1)
        page.locator('[data-m=romc][data-i="0"]').tap()
        check_result(slot(), hero)
        while page.locator('#modal').is_visible():  # 結果 → 人物 → 人際 → 主畫面
            page.locator('#modal [data-m=close]').tap()
    assert slot()['stones'] == 620
    print('PASS 18 位角色首則第一選項的進度、信任、好感、旗標及靈石結算', flush=True)

    for hero in build.HEROES:
        page.reload()
        saved = slot()
        check_result(saved, hero)
        assert saved['stones'] == 620
        meet(hero, 2)
    print('PASS 18 位角色離線重開後各自銜接第二則，未重複領取首則靈石', flush=True)
