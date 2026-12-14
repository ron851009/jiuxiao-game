const TKN={};
function TK(sk,a,src){
  for(const blk of src.trim().split(/\n\s*\n/)){
    const L=blk.trim().split('\n').map(x=>x.trim()).filter(Boolean);let meta={},txt=[],ch=[];
    for(const l of L){
      if(l[0]==='@'){for(const kv of l.slice(1).trim().split(/\s+/)){const [x,y]=kv.split('=');meta[x]=y}}
      else if(/^[FSC] /.test(l))ch.push(tkChoice(l));
      else txt.push(l);
    }
    const raw=txt.join('\n'),ev={a,sk,w:.3,gen:1,ch:ch.filter(Boolean),c:()=>(inAcad()?'acad':sid0())===sk&&S.realm>=(+meta.r||0)&&(meta.mo==null||(meta.mo==='1')===moOn()),d:+meta.d||1};
    if(meta.foe)ev.foe=meta.foe;
    Object.defineProperty(ev,'t',{get:()=>TKB(raw),enumerable:true});
    ev.id='tk_'+sk+'_'+(TKN[sk]=(TKN[sk]||0)+1);
    EVENTS.push(ev);
  }
}
const tkOwn=()=>{const me=inAcad()?'acad':sid0();return EVENTS.filter(e=>e.sk===me)};
boardPool=function(){const own=tkOwn().filter(e=>S.realm>=0&&okEv(e));if(own.length>=8)return own;const a=orgA();return EVENTS.filter(e=>e.a===a&&e.w>0&&!e.pri&&(e.gen||!e.c)&&!e.sk&&okEv(e))};
{const op=orgPick;orgPick=function(a){const own=tkOwn().filter(okEv);if(own.length>=8&&Math.random()<.85){const pri=EVENTS.filter(e=>e.a===a&&e.pri&&okEv(e));if(pri.length&&Math.random()<.5)return pri[rnd(0,pri.length-1)];const rc=S.recent||[],ws=own,wt=e=>rc.includes(e.id)?.1:1;let t=Math.random()*ws.reduce((s,e)=>s+wt(e),0);return ws.find(e=>(t-=wt(e))<0)||ws[0]}return op(a)}}
genBoard=function(){
  const P=boardPool(),used=new Set(),L=[],seen=S.org.tseen||[];
  for(let i=0;i<8&&P.length;i++){
    const team=i>=6&&S.realm>=1,FP=P.filter(hasFightEv),F3=FP.filter(x=>(x.d||1)>=3),Q=team?(F3.length>=2?F3:(FP.length?FP:P)):P;let e,n=0;do{e=Q[rnd(0,Q.length-1)];n++}while((used.has(e.id)||(seen.includes(e.id)&&n<12))&&n<30);used.add(e.id);
    const d=e.sk?(e.d||1):(team?Math.max(4,Math.min(5,dMax()+1)):Math.max(Math.min(e.d||1,dMax()),rnd(1,dMax())));
    L.push({e:e.id,d,team,rew:rollRew(d,team),st:0});
  }
  S.org.tseen=[...L.map(x=>x.e),...seen].slice(0,Math.max(8,Math.min(22,P.length-8)));
  S.org.board={y:year(),L};
};
GTOK.push(['〔師兄〕','師兄','師姐'],['〔師姐〕','師姐','師姐']);
