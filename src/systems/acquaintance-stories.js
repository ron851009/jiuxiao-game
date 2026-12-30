const skySources={};
const TNP={};
const tns=id=>(S.tn??={})[id]??={s:0,m:-999,f:'',x:0,h:[]};
const TNB=(s,id)=>TVB(jxText(s,id).replace(/⟦([^⟦⟧]*)⟧/g,(_,x)=>{const f=S?.tn?.[id]?.f||'';let def='';for(const part of x.split('¦')){const i=part.indexOf(':');const k=part.slice(0,i),v=part.slice(i+1);if(k==='*'){def=v;continue}if(k[0]==='!'?![...k.slice(1)].some(c=>f.includes(c)):k.split('').every(c=>f.includes(c)))return v}return def}));
const tnSplit=x=>{const o=[];let d=0,cur='';for(const ch of x){if(ch==='«'||ch==='⟦')d++;else if(ch==='»'||ch==='⟧')d--;if(ch==='|'&&d===0){o.push(cur);cur=''}else cur+=ch}o.push(cur);return o};
function tnChoice(line,id,n,last){
  const m=line.match(/^([CSF])(\[([^\]]*)\])? (.*)$/);if(!m)return null;
  const k=m[1],req=m[3]||'',p=tnSplit(m[4]);
  const okF=(k==='C'?p[2]:p[3])||'',failF=(k==='C'?'':p[5])||'';
  const okSets=[...okF.matchAll(/set:(\w+)/g)].flatMap(x=>[...x[1]]),failSets=[...failF.matchAll(/set:(\w+)/g)].flatMap(x=>[...x[1]]);
  const okStop=/\bstop\b/.test(okF),failStop=/\bstop\b/.test(failF),okPause=/\bpause\b/.test(okF);
  const clean=s=>s==null?s:s.replace(/\s*(set:\w+|stop|pause)\b/g,'').trim();
  const P=p.map(clean);const base=tvChoice(k+' '+P.join('|'));if(!base)return null;
  const T=base.t,R=base.r,C=base.c;if(okPause)base.pause=1;
  base.t=()=>TNB(typeof T==='function'?T():T,id);
  base.r=()=>{const st=tns(id);tvLastOk=true;let out=R();out=TNB(out,id);if(!S.dead){if(n===1)st.began=S.m;const useSets=tvLastOk?okSets:failSets,useStop=tvLastOk?okStop:failStop;for(const c of useSets)if(!st.f.includes(c))st.f+=c;if(tvLastOk&&okPause)return out;if(useStop||last)st.x=1;st.s=n;st.m=S.m;if(TNP[id].v2){st.d=S.m*30+(S.day||0);st.v=0}st.h.push(out.split('\n')[0].slice(0,60))}return out};
  base.c=()=>{const f=S?.tn?.[id]?.f||'';if(req){for(const q of req.split(',')){if(q[0]==='!'?f.includes(q[1]):!f.includes(q))return false}}return C?C():true};
  return base;
}
function TN(a,id,name,role,src,o={}){
  TNP[id]={a,n:name,role,main:!!o.main,segs:0};
  const segs=src.trim().split(/^#\s*/m).filter(x=>x.trim());
  if(/^(nt_|jx_)/.test(id))skySources[id]=segs.map(blk=>{
    const [head,...body]=blk.trim().split('\n').map(l=>l.trim()).filter(Boolean);
    return {r:+(head.match(/\br=(\d+)/)?.[1]||0),gap:+(head.match(/gap=(\d+)/)?.[1]||0),
      desc:body.filter(l=>!/^C[ \[]/.test(l)).join('\n'),lines:body.filter(l=>/^C[ \[]/.test(l))}
  });
  segs.forEach((blk,idx)=>{
    const L=blk.trim().split('\n').map(x=>x.trim()).filter(Boolean);const head=L.shift();const meta={};
    for(const kv of head.split(/\s+/).slice(1)){const [x,y]=kv.split('=');meta[x]=y??1}
    const n=idx+1,last=idx===segs.length-1;const txt=[],ch=[];
    for(const l of L){if(/^[CSF](\[[^\]]*\])? /.test(l))ch.push(tnChoice(l,id,n,last));else txt.push(l)}
    const raw=txt.join('\n'),gap0=+(meta.gap??(o.main?12:8)),gap=a==='lake'||a==='jiuyou'||gap0>=24?gap0:Math.min(gap0,6),rmin=a==='home'||idx>0&&+(segs[0].trim().split('\n')[0].match(/\br=(\d+)/)?.[1]||0)<=3?Math.min(3,+(meta.r||0)):+(meta.r||0),race=meta.race||o.race;
    const ev={a,w:+(meta.w||(o.main?3:n>1?4:2.5)),ch:ch.filter(Boolean),tv:1,tnId:id,tnSeg:n,tnGap:gap,tnR:rmin,tnRace:race,pri:o.main?1:0,
      c:()=>{const st=S?.tn?.[id]||{s:0,m:-999};return !S?.sky?.routed?.[id]&&!st.x&&st.s===n-1&&(S.storyFollow?.id===id||(S.m-st.m)>=gap)&&S.realm>=rmin&&(!race||S.race===race)}};
    Object.defineProperty(ev,'t',{get:()=>TNB(raw,id),enumerable:true});
    if(o.reserve){
      ev.fixedReward=true;
      if(n===1){
        const [r,stage]=o.reserve;
        ev.lastReserve=true;ev.pool=[r,-1];ev.rk=r;rtGate(ev,r,stage)
      }
    }
    ev.id='tn_'+id+'_'+n;EVENTS.push(ev);TNP[id].segs=n;
  });
}
