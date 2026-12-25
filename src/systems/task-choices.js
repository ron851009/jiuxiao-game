const TKB=s=>s.replace(/\{([^{}]*)\}/g,(_,x)=>{const a=x.split('/');return a[Math.min(a.length-1,S.realm<=1?0:S.realm<=3?1:2)]});
function tkFx(fx){
  if(!fx)return '';let o='';
  for(const t of fx.trim().split(/\s+/)){
    let m;
    if((m=t.match(/^karma([+-]\d+)$/))){S.karma=(S.karma||0)+ +m[1];o+=`因果${+m[1]>0?'+':''}${+m[1]}。`}
    else if((m=t.match(/^fame([+-]\d+)$/))){S.fame=(S.fame||0)+ +m[1];o+=`名聲${+m[1]>0?'+':''}${+m[1]}。`}
    else if((m=t.match(/^xj([+-]\d+)$/))){S.xj=clamp(S.xj+ +m[1],0,100);o+=`心境${+m[1]>0?'+':''}${+m[1]}。`}
    else if((m=t.match(/^st\+(\d+)$/))){const v=Math.round(+m[1]*tier());S.stones+=v;o+=`靈石+${v}。`}
    else if((m=t.match(/^i:(\w+)\*?(\d*)$/))&&ITEMS[m[1]]){const n=+(m[2]||1);give(m[1],n);o+=`得到${ITEMS[m[1]].n}${n>1?'×'+n:''}。`}
    else if((m=t.match(/^hurt(\d+)$/))){wound(+m[1])}
    else if((m=t.match(/^demon\+(\d+)$/))){S.demon=(S.demon||0)+ +m[1];o+='心魔滋長。'}
    else if(t==='xw'){o+=qy(.04)}
    else if(/^(gf:|gfp$|aw:)/.test(t)){o+=fxGf(t)||''}
  }
  return o;
}
const TKST={gg:['根骨',()=>S.gg*5],wx:['悟性',()=>S.wx*5],xj:['心境',()=>(S.xj-50)/2],alch:['丹道',()=>alchLv()*15],fu:['符道',()=>talLv()*15],qi:['器道',()=>qiLv()*15],zhen:['陣道',()=>zhenLv()*15],realm:['修為',()=>S.realm*8]};
const tkN=g=>g==null||g===''?10:+g||0;
// out：這次任務辦成（win）、辦砸（fail）或走穩妥的路（safe）
const tkOut=o=>{if(curTask)curTask.out=o};
function tkG(g){const n=tkN(g);tkOut('win');return n?gain(n,(curTask?.cm||1)*(curTask?TKWIN[curTask.d]||1:1)):''}
const tkTag=(c,hd)=>{const p=curTask?.d&&curEv?.sk?tkOptPay(c):null,L=[hd,p&&`${orgCur()} ${p.c}`,p&&`靈石 ${p.s}`,p&&!c.pay.win&&curTask.d>=3&&'無完成獎勵',!p&&curTask?.d&&curEv?.sk&&'不計貢獻'].filter(Boolean);return L.length?`（${L.join('・')}）`:''};
const isFx=x=>x!=null&&/^\s*((karma|fame|xj)[+-]\d+|st\+\d+|i:\w+(\*\d+)?|hurt\d+|demon\+\d+|xw|gf:[\w?]+|gfp|aw:\w+:\d+)(\s|$)/.test(x);
const isN=x=>x!=null&&/^\s*-?\d+\s*$/.test(x);
function tkChoice(line){
  const k=line[0];let p=line.slice(2).split('|');
  if(k==='F'){
    let kk=p.shift(),lb='';if(!isN(p[1]))lb=p.shift();
    let [wt,g,lt,wm,fx]=p;if(isFx(lt)){fx=lt;lt='';wm=''}else if(isFx(wm)){fx=wm;wm=''}
    const e=()=>lvl()+ +kk;
    const o={kk:+kk,pay:{g:tkN(g),fx,win:1},t:()=>(lb?TKB(lb):'力戰')+tkTag(o,`勝算${odds(e())}%`),r:()=>{if(fight(e()))return TKB(wt)+tkFx(fx)+tkG(g);tkOut('fail');wound(+(wm||4));return TKB(lt||'你負傷而回。')}};
    return o;
  }
  if(k==='S'){
    let [hd,lb,ok,g,fail,fx]=p;if(isFx(fail)){fx=fail;fail=''}
    const [st,b]=hd.split(' '),D=TKST[st];
    const raw=()=>+b+D[1](),pc=()=>curTask?.d&&curEv?.sk?tkPct(o):Math.round(clamp(raw(),5,95));
    const o={raw,pay:{g:tkN(g),fx,win:1},t:()=>TKB(lb)+tkTag(o,`把握${pc()}%・${D[0]}`),r:()=>{const ck=CRAFT_ST[st],cx0=ck?craftXpGet(ck):0;if(chk(pc())){const out=TKB(ok)+tkFx(fx)+tkG(g);return out+craftAfterPass(st,ok,cx0)}tkOut('fail');return TKB(fail||'你盡力了，事情卻沒能辦成，只記了一點苦勞。')+gain(Math.max(1,Math.round((+g||10)/4)))}};
    return o;
  }
  if(k==='C'){
    let [lb,res,g,fx]=p;if(isFx(g)){fx=g;g='0'}
    const o={pay:{g:+g||0,fx},t:()=>TKB(lb)+tkTag(o),r:()=>{tkOut('safe');return TKB(res)+tkFx(fx)+(+g?gain(+g,(curTask?.cm||1)*(curTask?TKSAFE[curTask.d]||1:1)):'')}};
    return o;
  }
  return null;
}
