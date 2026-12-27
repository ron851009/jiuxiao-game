from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM_PATH'))
page=browser.new_page(viewport={'width':390,'height':844})
errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
html=(Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html').read_text().replace("var COVER_ON=true","var COVER_ON=false").replace("function startBattle(j,fe){","window.__ev=s=>eval(s);function startBattle(j,fe){")
page.route("**/*",lambda r:r.fulfill(body=html,content_type="text/html") if r.request.resource_type=="document" else r.abort())
page.set_default_timeout(10000);page.goto("http://localhost:3441/")
def ev(code,*args):return page.evaluate("s=>window.__ev(s)","("+code+")("+",".join(map(json.dumps,args))+")" if "=>" in code else code)
ev("""()=>{S=Object.assign(newChar('甲'),{sex:'m',race:'ren',realm:1,stage:0});S.fate={id:'free'};creating=false;delete S.needMode;curEv=null;h2Hide();fadeInit();evInit()}""")
import csv,re
import tempfile
output=tempfile.TemporaryDirectory()
root=Path(output.name)
for a in ['north','home']:
 data=ev("""a=>{
 const E=EVENTS.filter(e=>e.a===a),rows=[],seen=new Set(),detail=[],table=[];
 const old=e=>!e.id.includes('nt_'+a+'_');
 const clean=()=>{S.tn={};S.evDone={};S.flags={};S.stNo={};S.evK={};S.rc=0;S.m=0;S.age=192};
 const key=e=>e.tnId||e.id;
 const sorted=L=>L.sort((x,y)=>+(y.rk===S.realm)-+(x.rk===S.realm)||+(y._fd==='out')-+(x._fd==='out')||+(!!x.hs)-+(!!y.hs));
 const fresh=e=>e.w>0&&!e.pri&&!e.tnId&&!e.fu&&evCls(e)==='o'&&!evDone(e)&&!e.mat&&!e.beast&&okEv(e)&&!evPlain(e)&&e.ch.some(c=>!c.c||c.c());
 const ready=e=>{if(e.tnSeg!==1||S.tn?.[e.tnId]?.x)return false;
 if(e.sv2){const d=SV2[e.tnId];return S.realm>d.r||S.realm===d.r&&S.stage>=d.st}return stCan(e)};
 for(const e of E){if(seen.has(e.id))throw Error(e.id);seen.add(e.id)}
 const removed=new Set();
 for(let i=0;i<24;i++){
   clean();S.realm=1+(i>>2);S.stage=i%4;S.m=i*60;S.age=192+S.m;
   const before=E.filter(ready),one=E.filter(fresh);
   const freshIds=new Set([...before,...one].map(e=>e.id));
   const dedup=L=>{const done=new Set();return L.filter(e=>{if(done.has(e.id))return false;for(const k of EV_TWIN[e.id]||[])done.add(k);return true})};
   detail.push({i,open:before.map(key),single:dedup(one).map(key),blocked:E.filter(e=>(e.tnSeg===1||evCls(e)==='o')&&!freshIds.has(e.id)).map(key)});
   for(const id of removed){const e=E.find(e=>e.id===id);if(e.tnId)S.tn[e.tnId]={s:1,x:1,f:'',h:[],m:0};else S.evDone[e.id]=1}
   const available=sorted(E.filter(ready));
   const take=available.slice(0,3);
   for(const e of take){removed.add(e.id);S.tn[e.tnId]={s:1,x:1,f:'',h:[],m:0}}
   const pool=dedup(sorted(E.filter(fresh).filter(e=>!e.hs)));
   const chosen=pool.slice(0,3);
   for(const e of chosen)removed.add(e.id);
   detail.at(-1).openSpare=available.slice(3).map(key);detail.at(-1).onceSpare=pool.slice(3).map(key);
   rows.push([S.realm,S.stage,S.age/12,before.filter(old).length,before.length,dedup(one).length,available.length,pool.length,take.map(key).join(' / '),chosen.map(key).join(' / '),available.length-3,pool.length-3])
 }
 clean();S.realm=1;S.stage=0;
 for(const e of E)table.push([e.id,e.tnId||'',e.tnSeg||'',e.retired?'retired':e.tnId?(e.tnSeg===1?'open':'next'):e.fu?'follow':e.pri?'priority':evCls(e)||'other',e.op||'',e._fd||'',EV_TWIN[e.id]||[],evTx(e).slice(0,48)]);
 return {rows,detail,table}
}""",a)
 with (root/(a+'.csv')).open('w',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow('境,階,角色歲,原線現可開,全可開,未見單次去互斥,扣前階後開篇,扣前階後單次保守,本階開篇,本階單次,餘開篇,餘單次'.split(','));w.writerows(data['rows'])
 (root/(a+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=1))
 print(a,'min spare',min(r[-2] for r in data['rows']),min(r[-1] for r in data['rows']))
 if not any('nt_'+a+'_' in x[0] for x in data['table']):continue
 src=Path('src/events/night-'+a+'.js').read_text()
 for l in src.splitlines():
  if l.startswith('C '):assert re.fullmatch(r'C [^|]+\|[^|]+\|(?:set:[a-h]|pct1(?: xj\+2)?|xj\+[23])',l),l
 print(ev("""a=>{
 const E=EVENTS.filter(e=>e.a===a&&e.id.includes('nt_'+a+'_'));
 const check=(x,msg)=>{if(!x)throw Error(msg)};
 let routes=0,opened=0,once=0;
 for(const e of E.filter(e=>!e.tnId||e.tnSeg===1)){
  const [r,s]=e.op;S.tn={};S.evDone={};S.flags={};S.m=0;
  for(let i=0;i<24;i++){S.realm=(i>>2)+1;S.stage=i%4;check(okEv(e)===(i>=4*(r-1)+s),e.id+' @'+i)}
  if(!e.tnId){
    once++;check(evCls(e)==='o',e.id);
    for(const c of e.ch){S.evDone={};S.xj=50;S.xw=0;check(c.r()&&(S.xj>50||S.xw>0),e.id+' reward');evSettle(e,c.t,true);check(evDone(e),e.id+' repeat')}
    continue
  }
  opened++;
  const L=E.filter(x=>x.tnId===e.tnId);check(L.length>=3&&L.length<=6,e.id);
  for(let path=0;path<(1<<L.length);path++){
   S.tn={};S.m=0;S.realm=r;S.stage=s;S.xj=50;S.xw=0;
   for(const [idx,y] of L.entries()){
    if(y.tnR>S.realm)check(!okEv(y),y.id+' realm');
    S.realm=Math.max(y.tnR,S.realm);S.m+=12;
    check(y.tnSeg===idx+1&&stCan(y)&&y.ch.length===2&&!/[⟦⟧]/.test(y.t),y.id);
    const res=y.ch[(path>>idx)&1].r();check(res&&!okEv(y)&&S.tn[e.tnId].s===idx+1,y.id+' progress')
   }
   check(S.tn[e.tnId].x&&!okEv(e)&&(S.xj>50||S.xw>0),e.id+' end');routes++;
  }
 }
 return {routes,opened,once}
 }""",a))
 assert all(r[-1]>=0 and r[-2]>=0 for r in data['rows'])
 print(ev("""a=>{
 const check=(x,msg)=>{if(!x)throw Error(msg)},ar={id:a};
 const first=EVENTS.filter(e=>e.a===a&&e.source&&e.tnId?.startsWith('nt_'));
 check(first.length===(a==='north'?5:2),'mapping');
 let migrated=0;
 for(const e of first){
  const id=e.tnId,src=e.source,next=stIx()[a][id][2];
  for(const kind of ['seen','done','flag','pending','fresh']){
   S=Object.assign(newChar('夏'),{realm:e.rk,stage:3,sex:'m',race:'ren',m:600,tn:{},flags:{},evDone:{},xw:0,xj:50});
   S.fate={id:'free'};curEv=null;
   if(kind==='seen'||kind==='pending'){delete S.evDone;S.evSeen={[src]:1}}
   if(kind==='pending')S.pendingTour={event:src};
   if(kind==='done')S.evDone[src]=1;
   if(kind==='flag')S.flags['h1_'+src]=1;
   evInit();tripMigrate(ar);
   if(kind==='pending'){check(!S.tn[id]&&!S.evDone[src],id+' pending');continue}
   if(kind==='fresh'){
    check(stCan(e),id+' open');e.ch[0].r();evSettle(e,'接下',true);
    check(S.evDone[src]&&S.tn[id].s===1&&!S.tn[id].old,id+' settle');continue
   }
   check(S.tn[id]?.s===1&&S.tn[id].f==='z'&&!stCan(e)&&S.xw===0&&S.xj===50,id+' '+kind);
   S.realm=Math.max(next.tnR,S.realm);S.m+=12;
   check(stReady(ar).some(x=>x.e===next)&&!/[⟦⟧]/.test(next.t),id+' next');
   const oldText=next.t;
   for(const f of ['a','b']){
    S.tn[id].f=f;
    check(oldText!==next.t,id+' old text assumes '+f);
   }
   S.tn[id].f='z';
   next.ch[0].r();tripMigrate(ar);check(S.tn[id].s===2,id+' retained');migrated++
  }
 }
 return {migrated}
 }""",a))
if ev("()=>!!TNP.nt_home_g191"):
 print(ev("""()=>{
 const get=id=>EVENTS.find(e=>e.id===id),check=(v,m)=>{if(!v)throw Error(m)};
 const start=(y,r,stage,race='ren')=>{S=Object.assign(newChar('夜'),{sex:'m',race,realm:r,stage,age:(16+y)*12,m:12000+y*12});S.fate={id:'free'};evInit()};
 const mom=get('jx_j00px2'),funeral=get('jx_pi4na1'),letter=get('tv_home_101'),iron=get('tn_hn_tiedan_1'),apricot=get('tn_hn_xinger_1');
 for(let i=0;i<24;i++){start(0,1+(i>>2),i%4);check(okEv(mom)&&mom.t.includes('菜籃')===(i<2)&&okEv(iron)===(i<2)&&okEv(apricot)===(i<2),'early '+i)}
 start(0,1,1);mom.ch[2].r();check(S.flags.rKin===-1&&S.rc===1&&!okEv(mom)&&!okEv(funeral),'kin');
 S.m+=120;S.age+=120;S.realm=2;check(okEv(funeral),'gap');funeral.ch[1].r();check(S.rc===2&&S.demon>0&&!okEv(mom),'old choice');
 start(120,6,0);check(!okEv(iron)&&!okEv(apricot)&&okEv(mom)&&mom.t.includes('笸籮'),'late');mom.ch[0].r();check(okEv(funeral)&&funeral.t.includes('舊簿'),'miss');funeral.ch[1].r();check(S.rc===2&&!okEv(mom)&&!okEv(funeral),'late end');
 start(0,2,0);check(mom.t.includes('家書')&&!okEv(get('tv_home_106')),'fast');mom.ch[1].r();check(!okEv(funeral),'instant death');
 start(0,1,0,'yao');const yao=get('hv母親還住在村尾那');check(yao.t.includes('摸著')&&okEv(yao),'yao');S.age+=700;check(!yao.t.includes('摸著')&&!okEv(get('hv族裡重修祠堂，同')),'ghost');
 for(const turn of [0,2,3,5]){
  start(0,1,0,'yao');const h=TOURS.find(a=>a.id==='home');
  S.evT={home:{turn,step:tripStep(),n:0,byEnd:1}};curArea=h;curEv=pickEvent(h);
  check(curEv===yao&&!tripKind(curEv)&&!tripKind(mom)&&!tripOnce(h,[yao]).flat().length,'親情獨立');
  evTripMark(h,curEv);evMark(curEv);curEv.ch[0].r();evSettle(curEv,'說外頭一切都好',true);curEv=null;
  check(S.evT.home.turn===turn&&evDone(yao)&&pickEvent(h)!==yao,'母親不佔輪次或重播 '+turn);
 }
 start(0,1,0,'mo');check(!okEv(mom)&&!okEv(yao),'mo');
 start(90,5,0);check(okEv(letter),'great');letter.ch[1].r();check(okEv(get('tn_zuihou_1'))&&!okEv(letter),'saved');
 for(const [id,f,word] of [['hn_tiedan','abdg','散盟'],['hn_tiedan','acehi','入門帖'],['hn_xinger','ad','豆腐坊']]){
  start(120,6,2);S.tn={[id]:{f,s:3,m:100,x:0,h:['舊記憶']}};const e=get('tn_'+id+'_4');check(stCan(e)&&e.t.includes(word),word);e.ch[0].r();check(S.tn[id].x&&S.tn[id].h[0]==='舊記憶'&&!okEv(e),word+' done')
 }
 start(0,1,0);S.evDone.tv_home_2=1;check(evDone(get('nt_home_o13')),'twin');
 S.evDone.tv_home_102=1;S.realm=5;check(!okEv(get('tn_nt_home_s68_1')),'overlap');
 S.stage=R().st.length-1;S.xw=need();S.ins=0;pctGain(1);check(S.ins===1,'neck');
 return 'kin, rebirth, early/late, overlap, pct OK'
 }"""))
for a in ['north','home']:
 if not ev("a=>Object.keys(TNP).some(k=>k.startsWith('nt_'+a+'_'))",a):continue
 ev("""a=>{S=Object.assign(newChar('夜'),{realm:1,stage:0,sex:'m',race:'ren',rc:2});S.fate={id:'free'};delete S.needMode;creating=false;curEv=null;closeModal();h2Hide();log('入山修行');render();tourModal();window.oldPick=pickEvent;pickEvent=()=>svSeg(a==='north'?'nt_north_g144':'nt_home_g191',1);qyPick=()=>null}""",a)
 page.locator(f'[data-m="place"][data-id="{a}"]:visible').last.click()
 page.locator('[data-m="tourgo"]:visible').last.click()
 print('四處走走',a,ev('curEv?.id'))
 assert ev('curEv?.id')==('tn_nt_north_g144_1' if a=='north' else 'tn_nt_home_g191_1')
 page.locator('[data-m="ch"]:visible').first.click()
 assert ev("a=>S.tn[a==='north'?'nt_north_g144':'nt_home_g191'].s===1",a)
 ev("()=>{pickEvent=window.oldPick}")
 assert not errors,errors
browser.close();pw.stop()
