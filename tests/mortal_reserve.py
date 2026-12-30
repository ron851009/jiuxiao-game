"""Mortal reserves. Check all first/second/ending combinations using the original choice handlers."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(service_workers='block')
    url='https://jiuxiao-test.pages.dev/'
    html=(Path(__file__).resolve().parents[1]/'index.html').read_text().replace(
        'if(COVER_ON&&!previewScene)coverShow();','window.inspectReserve=js=>eval(js);')
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if r.request.url==url else r.abort())
    p.goto(url)
    res=p.evaluate("""()=>inspectReserve('('+function check(){
        const first=EVENTS.filter(e=>e.lastReserve),stats=[];
        if(first.length!==4)throw Error('後備數');
        creating=false;
        for(const e of first){
            const a=AREAS.concat(TOURS).find(q=>q.id===e.a),id=e.tnId,[r,s]=e.openAt;
            for(let path=0;path<8;path++){
                S=Object.assign(newChar('拾穗'),{realm:r,stage:s-1,m:200,age:200,tn:{},xj:50,stones:300,bag:{},flags:{explored:1},fate:{id:'free'}});
                fadeInit();evInit();
                if(stCan(e))throw Error(id+'早開');
                S.stage=s;tripMigrate(a);
                if(!tripOpen(a).start.flat().includes(e))throw Error(id+'未開');
                for(let n=1;n<=3;n++){
                    const ev=stIx()[a.id][id][n],choice=ev.ch[(path>>(n-1))&1];
                    S.m+=ev.tnGap;
                    if(!stCan(ev)||choice.c&&!choice.c()||/[⟦⟧]|undefined/.test(ev.t))throw Error(ev.id);
                    curArea=a;curEv=ev;evTripMark(a,ev);evMark(ev);choose((path>>(n-1))&1,true);closeModal();
                    if(S.tn[id].s!==n||stCan(ev))throw Error(ev.id+'進度或重播');
                    if(n<3&&stCan(stIx()[a.id][id][n+1]))throw Error(ev.id+'未等候');
                }
                if(!S.tn[id].x||tripTurn(S.evT[a.id])!==1||tripOpen(a).start.flat().includes(e))throw Error(id+'未完結');
                const item={mr_ladle:'copper',mr_lime:'honey',mr_tuning:'fz1',mr_saltleaf:'ginseng'}[id];
                if(S.bag[item]!== (item==='fz1'?2:1))throw Error(id+'掉落 '+JSON.stringify(S.bag));
                stats.push(id+'-'+path)
            }
        }
        return stats.length
    }.toString()+')()')""")
    assert res==32
    print('PASS',res,'後備分支，96 次選擇，門檻、到期、完結、入袋、已讀')
    b.close()
