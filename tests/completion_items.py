"""python tests/completion_items.py [上一版 index.html]。真實任務堂、選擇按鈕與讀檔。"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def bundle(f):
    return Path(f).read_text().replace('var COVER_ON=true','var COVER_ON=false').replace(
        'function startBattle(j,fe){','window.access=x=>eval(x);function startBattle(j,fe){',1)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    latest=bundle(root/'index.html')
    html=bundle(sys.argv[1]) if len(sys.argv)>1 else latest
    p=b.new_page(service_workers='block',viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    errors=[]
    p.on('pageerror',lambda err:errors.append(err.stack))
    p.set_default_timeout(30000)
    p.add_init_script("localStorage.setItem('jx_home','old')")
    p.route('**/*',lambda q:q.fulfill(body=html,content_type='text/html; charset=utf-8') if q.request.resource_type=='document' else q.abort())
    def js(s):return p.evaluate("s=>access('(()=>{'+s+'})()')",s)
    def tap(s):p.locator(s).first.tap()
    def pick(i):tap('[data-m=ch][data-i="%d"]'%i)
    def card():return p.locator('#card').inner_text()
    p.goto('https://jiuxiao-test.pages.dev/')
    tap('[data-m=introok]')
    p.fill('#nmIn','行舟')
    tap('[data-m=begin]')
    p.wait_for_timeout(550)
    for d,kind in [(1,'fail'),(2,'fail'),(2,'win'),(3,'safe')]:
        idx=js("""closeModal();Object.assign(S,{realm:2,stage:1,m:241,day:0,age:240,race:'ren',flags:{explored:1},fate:{id:'free'},bag:{},stones:3000,org:{t:'sect',sid:'qingyun',r:1,c:0,earned:0,paid:0,guest:0,m0:240,joined:240,strike:0,best:0,completed:0}});
          const d=%d,good=c=>%s,e=boardPool().find(e=>e.sk==='qingyun'&&(e.d||1)===d&&e.ch.some(good)&&okEv(e));
          if(!e)throw Error('缺任務'+d);
          S.org.board={y:year(),L:[{e:e.id,d,st:0,team:false,rew:[{t:'i',id:'iron',n:2}],v:1}]};
          boardModal();return e.ch.findIndex(good)"""%(d,'c.pay&&!c.pay.win&&c.pay.g>0' if kind=='safe' else 'c.raw&&c.pay.g>0'))
        tap('[data-m=otk]');tap('[data-m=ogo]')
        js('save()')
        html=latest
        p.reload()
        assert not errors,errors
        assert js('return !!curTask&&curTask.entry.st===0&&S.m===242'),card()
        js("Math.random=()=>%s;window.before=structuredClone(S.bag)"%('.9999' if kind=='fail' else '.001'))
        pick(idx)
        text=card()
        snapshot='return [S.bag,S.org.completed,S.org.board.L[0].st,S.org.c,S.stones,S.m]'
        state=js(snapshot)
        inc=js('return Object.keys(S.bag).filter(k=>S.bag[k]>(before[k]||0)).map(k=>[k,S.bag[k]-(before[k]||0),ITEMS[k].n,itGr(k)])')
        if kind=='fail':
            assert state[1:3]==[0,-1] and len(inc)==1 and inc[0][1]==1 and inc[0][3]==0,(text,state,inc)
            assert inc[0][2] in text and '出勤耗材' in text and ('苦勞補償' in text)==(d==2),text
        else:
            assert state[1:3]==[1,1] and '出勤耗材' not in text and (state[0].get('iron',0)==2)==(kind=='win'),(state,text)
        js('choose(0);const t=S.org.board.L[0];curTask={i:0,entry:t,out:"fail"};if(taskEnd(0))throw Error("二次結算");save()')
        p.reload()
        assert js(snapshot)==state and js('return !curTask'),state
        print('PASS 任務堂',d,kind,inc,state[1:3])
    print(js("""for(const t of ['sect','acad'])for(const out of ['safe',undefined,'fail']){
        S.bag={};const e=EVENTS.find(e=>e.sk==='qingyun'),a={d:1,e:e.id,st:0};S.org.t=t;S.org.board={L:[a]};
        curTask={entry:a,i:0,out};taskEnd(0);
        if(Object.keys(S.bag).length!==+(t==='sect'&&out==='fail'))throw Error(t+out);
        curEv=null;restoreTour({kind:'org',event:e.id,task:{i:0}});if(curEv||curTask)throw Error('失效任務');
    } S.org=null;return 'PASS 放棄、取消、書院、不再還原已結算任務'"""))
    for seq in ([0,0,1,0],[1,0,3,0],[0,0,1,1]):
        js("""closeModal();Object.assign(S,{realm:2,stage:0,xw:0,xj:30,evDone:{},evT:{},tn:{},storyCompleted:{},bag:{},stones:800});""")
        for n,i in enumerate(seq,1):
            js("closeModal();S.m+=12;showEvent(AREAS[0],svSeg('rt_honey',%d));save()"%n)
            if n==4:p.reload()
            pick(i)
            if n<4:
                assert '背陰處' not in card()
                if seq[0]==1 and n==1:js('if(S.bag.honey!==2)throw Error("蜂蜜");delete S.bag.honey;save()')
        want={'ginseng':1} if seq==[0,0,1,0] else {} if seq[0]==1 else {'jcd':1}
        assert js('return S.bag')==want and ('背陰處' in card())==('ginseng' in want),(seq,card(),js('return S.bag'))
        js("curArea=AREAS[0];curEv=svSeg('rt_honey',4);choose(0);save()")
        p.reload()
        assert js('return S.bag')==want
        print('PASS 實話蜜',seq,want)
    for i in (2,1,0):
        js("""closeModal();Object.assign(S,{realm:2,stage:0,bag:{},evDone:{},evT:{},xw:0,stones:200});
          const e=EVENTS.find(e=>e.a==='valley'&&evTx(e).startsWith('草叢裡插著三塊木牌'));
          showEvent(AREAS[0],e);window.once=e;Math.random=()=>.99999""")
        pick(i)
        snap=js("return [S.bag,S.stones,S.evDone[once.id]]")
        assert snap[0]==[{},dict(heal=1),dict(ginseng=1)][i] and snap[2],(i,snap,card())
        js("curArea=AREAS[0];curEv=once;choose(2);save()")
        assert js("return [S.bag,S.stones,S.evDone[once.id]]")==snap
        p.reload()
        assert js("return S.bag")==snap[0]
        print('PASS 單次選項',i,snap)
    print(js("""closeModal();S.bag={};S.tn={};S.storyCompleted={};S.realm=2;curArea=AREAS[0];
      curEv=svSeg('v2_seed',1);choose(2);if(Object.keys(S.bag).length||S.tn.v2_seed.s)throw Error('婉拒');
      for(const e of EVENTS.filter(e=>e.family||e.cross||e.fu||e.mat||e.pri||tripKeepsakeOnly.has(e.tnId||e.id))){
        const ar=AREAS.concat(TOURS).find(a=>a.id===e.a);
        if(tripInventory(ar,e))throw Error(e.id)
      }
      return 'PASS 婉拒、親情、後續與特殊敘事不另發物品'"""))
    print(js("""let n=0;for(const [a,rows] of Object.entries(tripSupply)){
      for(let r=1;r<=6;r++)for(const id of rows[r].split(' ')){
        if(!ITEMS[id]||itGr(id)==null||itGr(id)>Math.min(4,r))throw Error(a+id);n++
      }
    }return ['七地六境用料品階',n]"""))
    assert not errors,errors
    b.close()
