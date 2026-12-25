"""V17.6.75 宗門任務：把握與勝算、貢獻與靈石、獎勵分級、天工玉。從儲存庫根目錄執行 python tests/tasks.py"""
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
        p.wait_for_timeout(470)
        p.locator(q).first.tap()
        p.wait_for_timeout(50)

    card = lambda: p.locator('#card').inner_text()
    ORG = "S.m=240;S.org={t:'sect',sid:'%s',r:3,guest:0,c:0,m0:0,joined:0,strike:0,best:0,earned:0,paid:0};"
    GEAR = "S.gf='qingyuan';S.arts=[mkArt('jian',%d,1,'',['攻'],{lv:%d,u:'w'}),mkArt('jia',%d,1,'',['守'],{lv:%d,u:'a'})];S.eq={wpn:'w',arm:'a',acc:null};"
    LO, HI, CAP = (0, 65, 50, 35, 20, 5), (0, 75, 60, 45, 30, 15), (0, 90, 75, 60, 40, 25)
    BEST = ("(()=>{const o={};for(const e of EVENTS.filter(e=>e.sk)){const d=e.d||1;curTask={d,lv:DLV[d],tb:%s,cm:DCM[d],team:0};curArea={id:'org',org:1};curEv=e;curEl='';let s=0,f=0;"
            "for(const c of e.ch){if(c.raw)s=Math.max(s,tkPct(c));else if(c.kk!=null)f=Math.max(f,tkFight({e:lvl()+c.kk+DLV[d],el:''},c.kk+DLV[d]>=3).win)}(o[d]??=[]).push([s,f])}curTask=curEv=curArea=null;return o})()")

    def BOX(r, nm, d, how):
        b = ev("[...$('card').querySelectorAll('.pg-gain>div')].map(e=>[e.querySelector('span').textContent,e.querySelector('b').textContent])")
        cur = ev('orgCur()')
        got = {k: v for k, v in b}
        m = re.match(r'\+(\d+)(?:（基礎(\d+)＋苦勞(\d+)）)?$', got.get(cur, '+0'))
        check(m and int(m[1]) == r[0], f'{nm}：方框{cur} {got.get(cur)} 等於實際增加 {r[0]}')
        if d >= 2:
            check(int(m[2]) + int(m[3]) == int(m[1]) and int(m[3]) > 0 and (int(m[2]) > 0) == (how == '判定失敗') and got.get('靈石') == f'+{r[1]}', f'{nm}：基礎＋苦勞＝總額，靈石 {got.get("靈石")}')
        t = ev("[...$('card').querySelectorAll('.pg-say>p')].map(e=>e.textContent).join('')")
        check('任務失敗' in t and sum(k == cur for k, _ in b) == (1 if r[0] else 0) and not re.search(cur + r'\s*[+＋]\s*\d', t), f'{nm}：{cur}只寫一次')
        check(ev("$('card').scrollWidth<=$('card').clientWidth+1"), f'{nm}：不超寬')

    # 一、每個難度的機會落在約定的區間；練得好最高到上限
    for nm, st, strong in (('煉氣新人', "S.realm=1;S.stage=1;S.wx=5;S.gg=5", 0), ('築基', "S.realm=2;S.stage=2;S.wx=6;S.gg=6;" + GEAR % (2, 2, 2, 2), 0),
                           ('金丹', "S.realm=3;S.stage=2;S.wx=6;S.gg=6;" + GEAR % (3, 4, 3, 4), 0),
                           ('煉虛高手', "S.realm=6;S.stage=3;S.wx=15;S.gg=15;S.xj=100;S.tal.xp=S.qi.xp=70;" + (GEAR % (6, 10, 6, 10)).replace('qingyuan', 'daoyi'), 1)):
        char(ORG % 'qingyun' + st)
        r = ev(BEST % '0')
        for d in range(1, 6):
            S1, F1 = [a for a, _ in r[str(d)] if a], [b for _, b in r[str(d)] if b]
            check(min(S1) >= LO[d] and max(S1) <= (CAP[d] if strong else HI[d] + 5), f'{nm} 難度 {d} 最拿手的判定 {min(S1)}～{max(S1)}%')
            check(min(F1) >= LO[d] and max(F1) <= (CAP[d] if strong else HI[d]), f'{nm} 難度 {d} 動手的勝算 {min(F1)}～{max(F1)}%')
            if strong:
                check(max(F1) > HI[d], f'{nm} 難度 {d} 裝備好可以超過一般區間 {max(F1)}%')
    char(ORG % 'qingyun' + "S.realm=3;S.stage=2;S.wx=6;S.gg=6;" + GEAR % (3, 4, 3, 4))
    a, b = ev(BEST % '0'), ev(BEST % '40')
    check(all(0 < y[1] - x[1] <= 10 for d in a for x, y in zip(a[d], b[d]) if x[1]), '隊友最多再加 10%')
    if width == 390:
        a = ev("(()=>{const out=[];for(const d of [1,2,3,4,5]){const e=EVENTS.find(e=>e.sk&&(e.d||1)===d&&e.ch.some(c=>c.kk!=null)),c=e.ch.find(c=>c.kk!=null);const rb=renderBattle,sv=save,eb=endBattle,sy=syncJudBT;let R=0;renderBattle=()=>{};save=()=>{};syncJudBT=()=>{};endBattle=o=>{BT=null;R=o===true?1:0};"
               "curTask={d,lv:DLV[d],tb:0,cm:1,team:0};curArea={id:'org',org:1};curEv=e;curEl='';let n=0,m=0,w;const go=pill=>{S.talent=[];S.bag=pill?{heal:2,lei:1}:{};S.armed=pill?'lei':null;R=0;startBattle(0,{e:lvl()+c.kk+DLV[d],el:''});if(!pill)w=Math.round(BT.sp*100);let k=0;"
               "while(BT&&k++<200){const b=BT;battleAct(b.hp<45&&has('heal')?'pill':b.intent.k==='smash'?'def':b.mp>=30&&b.intent.k!=='guard'?'skill':'atk')}S.armed=null;return R};for(let i=0;i<2000;i++){n+=go(0);m+=go(1)}renderBattle=rb;save=sv;endBattle=eb;syncJudBT=sy;out.push([w,Math.round(n/20),Math.round(m/20)])}curTask=curEv=curArea=null;return out})()")
        check(all(abs(x - y) <= 4 for x, y, _ in a), f'任務動手：顯示＝實際 {[x[:2] for x in a]}')
        check(all(z > y for _, y, z in a) and a[4][2] < 60, f'帶兩顆回春丹加天雷符更有機會，絕境仍不一定贏 {[x[2] for x in a]}')
        a = ev("(()=>{const e=EVENTS.find(e=>e.sk==='qingyun'&&(e.d||1)===4&&e.ch.some(c=>c.raw)),c=e.ch.find(c=>c.raw);curTask={d:4,lv:2,tb:0,cm:1,team:0};curArea={id:'org',org:1};curEv=e;const w=tkPct(c);let n=0;const z=JSON.stringify(S);for(let i=0;i<2000;i++){S=JSON.parse(z);curTask.out='';c.r();n+=curTask.out==='win'}curTask=curEv=curArea=null;S=JSON.parse(z);return [w,Math.round(n/20)]})()")
        check(abs(a[0] - a[1]) <= 4, f'技能判定：顯示＝實際 {a}')

    # 二、清單、詳情、選項、入帳同一個數字
    for sid in ('qingyun', 'xuesha', 'hanyue'):
        for d in range(1, 6):
            for kind in ('win', 'fail', 'safe'):
                char(ORG % sid + "S.realm=3;S.stage=2;S.gg=6;S.wx=6;S.stones=50000;" + GEAR % (3, 4, 3, 4))
                i = ev("(()=>{const e=EVENTS.find(e=>e.sk==='%s'&&(e.d||1)===%d&&okEv(e)&&e.ch.some(c=>%s));if(!e)return -1;S.org.board={y:year(),L:[{e:e.id,d:%d,team:false,rew:rollRew(%d,false),st:0,v:1}]};S.org.board.L[0].rew=S.org.board.L[0].rew.filter(x=>x.t==='i');return e.ch.findIndex(c=>%s)})()"
                       % ((sid, d) + (("c.pay?.g>0&&!c.pay.win&&!/hurt/.test(c.pay.fx||'')",) if kind == 'safe' else ('c.raw&&c.pay.g>0',)) + (d, d) + (("c.pay?.g>0&&!c.pay.win&&!/hurt/.test(c.pay.fx||'')",) if kind == 'safe' else ('c.raw&&c.pay.g>0',))))
                if i < 0:
                    continue
                go("pgTask='hall';boardModal()")
                pv = ev('tkPreview(board()[0],1)')
                check(pv['c'] in card() and f"靈石 {pv['s']}" in card() and ev("$('card').scrollWidth<=$('card').clientWidth+1"), f'{sid} 難度 {d} 清單寫明貢獻 {pv["c"]}、靈石 {pv["s"]}')
                go('taskDetail(0)')
                check(pv['c'] in card() and pv['s'] in card() and f"{pv['best']}%" in card() and ev("$('card').scrollWidth<=$('card').clientWidth+1"), f'{sid} 難度 {d} 詳情同樣的數字，最高把握 {pv["best"]}%')
                go('acceptTask(0)')
                if not ev('!!curTask&&!!curEv'):
                    continue
                pay = ev(f'tkOptPay(curEv.ch[{i}])')
                t = ev(f"(x=>typeof x==='function'?x():x)(curEv.ch[{i}].t)")
                check(f"貢獻 {pay['c']}" in t and f"靈石 {pay['s']}" in t and ('把握' in t) == (kind != 'safe') and ('無完成獎勵' in t) == (kind == 'safe' and d >= 3), f'{sid} 難度 {d} 選項寫明 {t[-40:]}')
                lo, hi = (int(pv['c'].split('～')[k]) for k in (0, -1))
                check(lo <= pay['c'] <= hi, '選項的貢獻在清單寫的範圍內')
                r = ev("(()=>{const R=Math.random,c0=S.org.c,s0=S.stones,b0={...S.bag},tt=board()[0],rw=tt.rew.map(x=>[x.id,x.n]),gq=qy,fr=fieldReward;qy=()=>'';fieldReward=()=>'';Math.random=()=>%s;choose(%d);Math.random=R;qy=gq;fieldReward=fr;const all=rw.every(([k,n])=>(S.bag[k]||0)-(b0[k]||0)>=n);return [S.org.c-c0,S.stones-s0,tt.st,all,$('card').innerText]})()" % ('.999' if kind == 'fail' else '.5' if kind == 'safe' else '.001', i))
                if kind == 'fail':
                    check(r[2] == -1 and not r[3] and '獎勵：' not in r[4] and r[0] < pay['c'], f'{sid} 難度 {d} 判定失敗：不算完成、沒有完成獎勵（{r[0]}）')
                else:
                    check(r[0] == pay['c'] and r[1] == pay['s'] and r[2] == 1, f'{sid} 難度 {d} {kind} 入帳等於顯示：貢獻 {r[0]}、靈石 {r[1]}' + ('' if r[0] == pay['c'] and r[1] == pay['s'] and r[2] == 1 else f' {pay} {r}'))
                    check(r[3] == (kind == 'win' or d < 3), f'{sid} 難度 {d} {"有" if r[3] else "沒有"}完成獎勵')
                    check('undefined' not in r[4] and 'NaN' not in r[4], '結果文字正常')
                ev('closeModal();0')
    # 失敗結算：方框的貢獻、靈石等於餘額實際增加；判定失敗、戰敗、逃跑都一樣
    for sid in ('qingyun', 'xuesha', 'acad'):
        for d in range(1, 6):
            for how in ('判定失敗', '戰敗', '逃跑'):
                char((ORG % sid).replace("t:'sect'", "t:'acad'" if sid == 'acad' else "t:'sect'") + "S.realm=3;S.stage=2;S.gg=6;S.wx=6;S.stones=50000;" + GEAR % (3, 4, 3, 4))
                i = ev("(()=>{const f=c=>%s,e=EVENTS.find(e=>e.sk==='%s'&&(e.d||1)===%d&&okEv(e)&&e.ch.some(f));if(!e)return -1;S.org.board={y:year(),L:[{e:e.id,d:%d,team:false,rew:[],st:0,v:1},{e:e.id,d:%d,team:false,rew:[],st:0,v:1}]};return e.ch.findIndex(f)})()" % ('c.raw&&c.pay.g>0' if how == '判定失敗' else 'c.kk!=null', sid, d, d, d))
                if i < 0:
                    continue
                go('acceptTask(0)')
                r = ev("(()=>{const R=Math.random,c0=S.org.c,s0=S.stones,gq=qy,fr=fieldReward;qy=()=>'';fieldReward=()=>'';Math.random=()=>.999;%s;Math.random=R;qy=gq;fieldReward=fr;return [S.org.c-c0,S.stones-s0]})()"
                       % (f'choose({i})' if how == '判定失敗' else f"choose({i});BT.hp=.01;BT.intent={{k:'smash',d:''}};Math.random=()=>.5;battleAct('atk')" if how == '戰敗' else f"choose({i});BT.yin=3;battleAct('flee')"))
                BOX(r, f'{sid} 難度 {d} {how}', d, how)
                ev('closeModal();S.inj=0;0')
    # 組隊：顯示的就是自己分到的
    char(ORG % 'qingyun' + "S.realm=3;S.stage=2;S.gg=6;S.wx=6;" + GEAR % (3, 4, 3, 4))
    r = ev("(()=>{const e=EVENTS.find(e=>e.sk==='qingyun'&&(e.d||1)>=4&&e.ch.some(c=>c.raw&&c.pay.g>0)),d=e.d;S.org.board={y:year(),L:[{e:e.id,d,team:true,rew:[],st:0,v:1}]};teamSel=[];const a=tkPreview(board()[0]).c;teamSel=['g0','g1'];const b=tkPreview(board()[0]).c;acceptTask(0);if(!curTask)return null;const i=curEv.ch.findIndex(c=>c.raw&&c.pay.g>0),p=tkOptPay(curEv.ch[i]),c0=S.org.c,R=Math.random;Math.random=()=>.001;choose(i);Math.random=R;closeModal();return [a,b,p.c,S.org.c-c0]})()")
    check(r is None or r[2] == r[3] and int(r[1].split('～')[-1]) < int(r[0].split('～')[-1]), f'組隊顯示分到的份，入帳相同 {r}')
    # 三、獎勵分級
    char(ORG % 'qingyun' + "S.realm=3")
    r = ev("[1,2,3,4,5].map(d=>{const n=12000,c={};for(let i=0;i<n;i++)for(const x of rollRew(d,false)){if(x.t==='i')c[x.id]=(c[x.id]||0)+1}if([4,5].includes(d)&&rollRew(d,true).filter(x=>x.t==='i').some((x,i,L)=>L.findIndex(y=>y.id===x.id)!==i))return null;return [(c.core4||0)/n,(c.core5||0)/n,(c.dscale||0)/n,(c.tgy||0)/n,tkOre(d).map(x=>x.id+x.n).join()]})")
    want = [(0, 0, 0, 0, ''), (0, 0, 0, 0, ''), (0, 0, 0, 0, 'meteor2'), (.3, 0, 0, .2, 'star2'), (.2, .25, .15, .5, 'star4')]
    check(all(abs(a - b) < .02 for x, y in zip(r, want) for a, b in zip(x[:4], y[:4])) and [x[4] for x in r] == [y[4] for y in want], f'高階材料、天工玉機率與礦石照約定 {r[3:]}')
    check(ev('TKWIN') == [1, 1, 1, 1, 1.4, 2.5], '極難 1.4 倍、絕境 2.5 倍')
    for realm in (2, 4, 6):
        r = ev("(()=>{S.realm=%d;const o=[];for(const d of [1,2,3,4,5]){curTask={d,lv:DLV[d],cm:DCM[d],tb:0,team:0};const w=[],s=[];for(const e of EVENTS.filter(e=>e.sk&&e.sk!=='xuesha'&&e.sk!=='shihun'&&(e.d||1)===d))for(const c of e.ch){if(!c.pay?.g)continue;const p=tkOptPay(c);(c.pay.win?w:s).push(p.c*3+p.s)}curTask=null;const a=L=>L.reduce((x,y)=>x+y,0)/L.length;o.push([a(w),a(s)])}return o})()" % realm)
        w, sf = [x[0] for x in r], [x[1] for x in r]
        check(all(a < b for a, b in zip(w, w[1:])) and w[4] > w[3] * 2 and sf[4] < w[3] * .8, f'境界 {realm} 越難辦成報酬越高 {[round(x) for x in w]}；穩妥不會比拚極難划算 {[round(x) for x in sf]}')
    r = ev("(()=>{S.org.board={y:year(),L:[{e:EVENTS.find(e=>e.sk==='qingyun'&&(e.d||1)===4).id,d:4,team:false,rew:[{t:'i',id:'lotus',n:1}],st:0}]};board();board();return board()[0].rew.map(x=>x.id)})()")
    check(r == ['star', 'lotus'], f'舊清單補上礦石，只補一次 {r}')
    # 四、天工玉
    char("S.realm=5;S.arts=[mkArt('jian',3,1,'',[],{lv:0,u:'w'}),mkArt('jia',3,1,'',[],{lv:9,u:'a'})];S.arts[1].et=9;S.eq={wpn:'w',arm:'a',acc:null};S.bag={meteor:99}")
    go('artModal()')
    check(p.locator('#card .jade').count() == 0, '沒有天工玉就不顯示開關')
    go('S.bag.tgy=2;artModal()')
    check('天工玉' in card() and '強化成功率 25%' in card(), '持有時顯示開關，預設不使用')
    tap('#card .jade')
    check('強化成功率 40%（含天工玉）' in card() and '強化成功率 100%・' in card(), '打開後 25% 變 40%，必成的不標')
    r = ev("(()=>{const R=Math.random,o=[];Math.random=()=>.39;enhArt('w');o.push(S.bag.tgy);enhArt('a');Math.random=R;o.push(S.bag.tgy,S.arts[1].lv,S.arts[1].et,jadeOn());return o})()")
    check(r == [2, 1, 10, 10, True], f'必成時不消耗；+9 用一顆，次數照扣 {r}')
    r = ev("(()=>{const R=Math.random;S.arts[1].lv=9;S.arts[1].et=9;Math.random=()=>.41;enhArt('a');Math.random=R;return [S.bag.tgy||0,S.arts[1].lv,S.arts[1].et,enhRate({b:'jia',gr:3,lv:9}),qMsg.includes('天工玉應聲而碎')]})()")
    check(r == [0, 9, 10, 25, True], f'失敗也會用掉，用完自動恢復原機率 {r}')
    ev("qMsg='';0")
    # 清單每件都寫天工玉持有數；彈窗裡有明顯的開關
    B = "S.realm=5;S.arts=[mkArt('jian',3,1,'',[],{lv:6,u:'w'}),mkArt('jia',4,1,'',[],{lv:3,u:'a'}),mkArt('jie',3,1,'',[],{lv:0,u:'c'}),mkArt('ding',3,1,'',[],{lv:5,u:'d'})];S.arts[3].et=10;S.eq={wpn:'w',arm:'a',acc:null};enhJade=false;pgQi='fix';"
    lines = "[...document.querySelectorAll('#card .jade-ln')].map(e=>e.innerText.replace(/\\s+/g,''))"
    for have in (2, 0):
        char(B + ("S.bag={meteor:99,tgy:2}" if have else "S.bag={meteor:99}"))
        go("pgQi='fix';qiModal()")
        t = ev(lines)
        want = '仙階天工玉：持有2顆・強化成功率+15%' if have else '仙階天工玉：持有0・宗門極難/絕境任務冒險選項辦成有機會取得'
        check(t == [want] * 3, f'可強化的每件都有天工玉那行，定型的沒有 {t}')
        check(ev("(e=>e.disabled&&e.closest('li,section').querySelector('.jade-ln')!==null)(document.querySelector('#card [data-m=enh][data-id=a]'))"), '材料不足時按鈕是灰的，天工玉那行照樣顯示')
        check(ev("getComputedStyle(document.querySelector('#card .jade-ln .tn')).color") == 'rgb(244, 191, 166)' and ev("$('card').scrollWidth<=$('card').clientWidth+1"), '仙階粉金色，不超出畫面')
        ev("document.querySelector('#card [data-m=enh][data-id=w]').click();0")
        sw = p.locator('#enhAskJade')
        box = sw.bounding_box()
        check(sw.is_visible() and box['height'] >= 44 and box['y'] + box['height'] < p.viewport_size['height'], '確認彈窗裡有天工玉開關')
        if not have:
            check(sw.is_disabled() and '沒有天工玉' in sw.inner_text(), '沒有時灰色，寫沒有天工玉')
            continue
        p.wait_for_timeout(400)
        tap('#enhAskJade')
        ask = p.locator('#enhAskOv').inner_text()
        check(ev('jadeOn()') and sw.get_attribute('aria-checked') == 'true' and '70%' in ask and '55% → 70%' in ask and '強化成功率 70%（含天工玉）' in card(), '打開後彈窗與清單的成功率一起變')
        check(ev('S.bag.tgy') == 2, '切換開關不會用掉天工玉')
        tap('#enhAskJade')
        check(not ev('jadeOn()') and '原本' not in p.locator('#enhAskOv').inner_text(), '可以再關掉')
        tap('#enhAskJade')
        ev("window.__r=Math.random;Math.random=()=>.6;0")
        tap('#enhAskOk')
        ev("Math.random=window.__r;0")
        check(ev("[S.bag.tgy,S.arts[0].lv]") == [1, 7], '確認後用掉一顆，照 70% 判定')
        ev("$('buyPopOv').hidden=true;0")
        ev("document.querySelector('#card [data-m=enh][data-id=c]').click();0")
        check(sw.is_disabled() and '必成' in sw.inner_text(), '本來就必成時不能放')
        ev("$('enhAskOv').hidden=true;enhJade=false;0")
    go("closeModal();S.bag.tgy=1;pgQi='fix';h2Go('qi')")
    check(p.locator('#card .jade').count() == 1 and ev("$('card').scrollWidth<=$('card').clientWidth+1"), '器房也有同一個開關')
    check(ev("!SHOP.includes('tgy')&&!BLK.some(x=>x.id==='tgy')&&TIER.tgy===5&&bagCat('tgy')==='ore'"), '坊市、黑市不賣，仙階，歸在煉器材料')
    go("closeModal();S.org={t:'sect',sid:'qingyun',r:3,guest:0,c:0,m0:0,joined:0,strike:0,best:0,earned:0,paid:0}")
    check(ev("!shopList().some(x=>x.k==='tgy')&&!UPJ.includes('tgy')"), '貢獻堂不賣')

    check(not errors, f'沒有錯誤 {errors}')
    ctx.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w, h in ((390, 844), (320, 568)):
        run(b, w, h)
    b.close()
