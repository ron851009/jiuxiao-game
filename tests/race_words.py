"""V17.6.77 半妖、古魔的境界用詞、存檔頁、重新開始與匯入說明、九幽對手名稱。從儲存庫根目錄執行 python tests/race_words.py"""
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
    p.wait_for_timeout(400)
    ev = lambda js: p.evaluate('js=>window.__ev(js)', js)

    WORD = re.compile('煉氣|築基(?!丹)|結丹|金丹|元嬰|結嬰|成嬰|化神|煉虛|凡人')
    NAMES = {'ren': ['凡人', '煉氣', '築基', '金丹', '元嬰', '化神', '煉虛'], 'yao': ['凡胎', '開靈', '鍛骨', '凝珠', '蛻凡', '妖神', '妖聖'], 'mo': ['凡軀', '引魔', '鑄骨', '凝煞', '鍛魂', '魔尊', '魔聖']}

    def char(race, realm, extra=''):
        ev("mileQ=[];mileBack=null;BT=TB=curEv=null;creating=false;closeModal();S=newChar('測');Object.assign(S,{sex:'m',race:'" + race + "',realm:" + str(realm) + ",gg:9,xj:95,stones:99999,m:600,age:400,base:3,unl:null});S.stage=R().st.length-1;S.xw=need();"
           "S.fate={id:'free',done:true,mail:null,hist:[],nextDailyM:9999999};S.flags.explored=true;for(const i in ITEMS)S.bag[i]=2;" + extra + ';render();0')

    def left(txt):
        return [txt[max(0, m.start() - 12):m.end() + 12].replace('\n', '|') for m in WORD.finditer(txt) if '相當於人族' not in txt[max(0, m.start() - 8):m.start()]]

    seen = "($('modal').open?$('card').innerText:'')+'\\n'+(document.querySelector('#h2')?.innerText||'')"
    pages = {'首頁': 'closeModal()', '歷練': 'areaModal()', '遊歷': 'tourModal()', '宗門': 'orgModal()', '坊市': 'shopModal()', '行囊': 'bagModal()', '法寶': 'artModal()', '功法': 'gfModal()', '丹房': 'alchModal()', '符房': 'talModal()',
             '器房': 'qiModal()', '指引': "questModal('guide');for(const k of ['later','early','gd'])OH.xtfold(k)", '九幽之謎': "questModal('jiuyou')", '境界表': 'realmTableModal()', '閉關': 'secxModal()', '存檔': 'saveModal()', '衝關': 'preBreak()',
             '靈物錄': "dfTab='lw';dfModal()", '坐騎': "dfTab='mount';dfModal()", '靈寵': "dfTab='pet';dfModal()", '總覽': "h2Show('all')", '角色': "h2Show('me')", '指引彈層': "h2Show('guide')", '初入煉氣': "h2Show('newqi')", '宗門介紹': "sectIntro('qingyun')"}
    pages.update({'地點' + k: f"placeModal('{k}')" for k in ('valley', 'ruin', 'beast', 'lake')})
    pages.update({'守關' + k: f"guardModal('{k}')" for k in ('zhuji', 'jindan', 'yuanying', 'huashen', 'lianxu')})
    for race in ('yao', 'mo'):
        for realm in range(7):
            bad = {}
            for name, js in pages.items():
                char(race, realm)
                ev(js + ';0')
                p.wait_for_timeout(4)
                b = left(ev(seen))
                if b:
                    bad[name] = b[:3]
            check(not bad, f'{NAMES[race][realm]}：{len(pages)} 個畫面沒有人族境界詞 {bad}')
        for realm in range(1, 7):
            char(race, realm)
            b = left(ev("Object.values(ITEMS).map(i=>[i.d,i.no,i.ok&&i.ok()&&i.use?i.use():''].join('|')).join('\\n')"))
            check(not b, f'{NAMES[race][realm]}：物品說明與服用結果 {b[:3]}')
        for realm in range(6):
            for q in ('.001', '.999'):
                char(race, realm, f'S.law={{fire:1}};S.log=[];S._trib={int(realm >= 4 and q == ".001")}')
                ev(f"(()=>{{const R0=Math.random;Math.random=()=>{q};try{{breakThrough()}}finally{{Math.random=R0}}}})();0")
                t = ev("$('card').innerText+'\\n'+S.log.map(x=>x.s).join('\\n')")
                check(not left(t), f'衝{NAMES[race][realm + 1]}{"成功" if q == ".001" else "失敗或渡劫"} {left(t)[:3]}')
                if q == '.001' and realm in (2, 3):
                    check({'yao': ['妖珠', '蛻凡初成'], 'mo': ['煞核', '魔魂初成']}[race][realm - 2] in t, '結成的東西用自己的叫法')
        char(race, 4)
        ev("notes=[];S.bag={};S.blood=null;S.ysUsed=0;mortal(1);0")
        check('肉身被毀！元神出竅遁走' in ev("notes.join('')"), '元神出竅的說明不提元嬰')
        check(ev("GUARD.yuanying.n") == NAMES[race][4] + '劫影' and '元嬰' not in ev("GUARD.yuanying.line+GUARD.yuanying.say"), '境界守關的名字與台詞')
        ev("S.fate={id:'revenge',phase:31,hist:[],nextDailyM:9999999,rival:'x'};0")
        check(not left(ev("fateBlockMsg()")), '主線瓶頸提示')
    # 即時計算的說明不能被定死
    for realm, n, want in ((4, 0, '需化神期方能承受藥力'), (5, 3, '這一世已服滿三枚，再服無效')):
        char('ren', realm, f'S.wsN={n}')
        check(ev('ITEMS.wanshou.no') == want, f'萬壽玄元丹：{want}')
    char('yao', 4)
    check(ev('ITEMS.wanshou.no') == '需妖神期方能承受藥力', '半妖看到自己的境界名')
    # 人族照舊；化形為人之後改用人族叫法
    char('ren', 3)
    check('金丹品質' in ev('ITEMS.jcd.d') and ev('GUARD.yuanying.n') == '元嬰劫影' and '元嬰' in ev('GUARD.yuanying.line'), '人族的說明沒有變')
    char('yao', 3, "S.hx='ren'")
    check(ev('rn()') == '金丹' and '金丹品質' in ev('ITEMS.jcd.d'), '化形為人後用人族叫法')
    # 存檔頁、匯入確認、重新開始
    for race in ('ren', 'yao', 'mo'):
        for realm in (0, 3, 6):
            char(race, realm, 'save()')
            ev('saveModal();0')
            check(NAMES[race][realm] in ev("$('card').innerText"), f'存檔頁寫 {NAMES[race][realm]}')
            check(NAMES[race][realm] in ev('svDesc(S)'), f'匯入確認寫 {NAMES[race][realm]}')
    ev("const mk=slotMetaKey(curSlot),mo=JSON.parse(localStorage.getItem(mk));delete mo.race;delete mo.hx;localStorage.setItem(mk,JSON.stringify(mo));0")
    check(ev("readSlotMeta(curSlot).race") == 'mo', '舊的存檔摘要沒有種族，會從存檔補上')
    check(ev("rnOf({realm:3,race:'yao',hx:'ren'})") == '金丹' and ev("rnOf({realm:3})") == '金丹', '看別的存檔時照那個角色的種族')
    ev("window.__code=enc(JSON.stringify(gameSnapshot()));confirmReset();0")
    check('舊角色會留到新角色建立為止' in ev("$('card').innerText"), '重新開始說明舊角色何時才會消失')
    ev("$('card').querySelector('[data-m=new]').click();0")
    p.wait_for_timeout(100)
    ev("saveModal();$('imTx').value=window.__code;OH.imgo();0")
    check('還留著舊角色' in ev("$('card').innerText") and '魔聖' in ev("$('card').innerText"), '匯入前說明會蓋掉留著的舊角色')
    # 九幽對手名稱
    char('ren', 6)
    for e, n in (('tn_jy_boss_2', '九幽之主'), ('tn_jy_youming_2', '魔帥血屠'), ('tn_jy_jiexin_2', '九幽之主的分身'), ('tn_jy_lord_1', '三名魔帥')):
        got = ev(f"(()=>{{const e=EVENTS.find(x=>x.id==='{e}');curEv=e;curArea=AREAS.find(a=>a.id==='jiuyou');const c=e.ch[0];return foeInfo(e,{{t:typeof c.t==='function'?c.t():c.t}}).n}})()")
        check(got == n, f'對手名稱 {got}')
    left_foe = ev('''(()=>{const o=[];for(const e of EVENTS){if(!e.ch||e.gd)continue;for(const c of e.ch){let t='';try{t=typeof c.t==='function'?c.t():c.t}catch(x){}if(!/勝算/.test(t||''))continue;try{curEv=e;curArea=AREAS.find(a=>a.id===e.a)||AREAS[0];if(foeInfo(e,{t}).n==='對手')o.push(e.id)}catch(x){}}}curEv=null;return o})()''')
    check(not left_foe, f'沒有戰鬥只寫「對手」 {left_foe[:5]}')
    ev("curArea=AREAS.find(a=>a.id==='jiuyou');(S.tn??={}).jy_boss={s:1,x:0,f:'',h:[],m:S.m,d:0,v:0};S.flags.jyHeartGone=1;showEvent(curArea,EVENTS.find(e=>e.id==='tn_jy_boss_2'));choose(0);0")
    p.wait_for_timeout(50)
    check(ev("BT.name") == '九幽之主' and ev("$('card').querySelector('.pg-hd h2').textContent") == '九幽之主', '決戰頁標題是九幽之主')
    check('散失兩成當前修為' in ev("document.documentElement.innerHTML") and '魔潮期間才有機會' in ev("document.documentElement.innerHTML"), '玩法說明寫明打輸的代價與時機')
    check(not errors, f'沒有錯誤 {errors[:3]}')
    ctx.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    run(b, 390, 844)
    b.close()
