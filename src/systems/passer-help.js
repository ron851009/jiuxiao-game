function wnChoose(area){
  const L=WN[area.id];if(!L)return null;const rec=(S.wnr??=[]);
  const pend=L.filter(p=>{const s=S.wn?.[p.id];return s&&s.k>0&&s.q<2&&S.m-s.m>=2&&!rec.includes(p.id)});
  const unmet=L.filter(p=>!S.wn?.[p.id]?.k&&!rec.includes(p.id));
  const old=L.filter(p=>S.wn?.[p.id]?.k&&!rec.includes(p.id)&&S.m-S.wn[p.id].m>=6);
  const r=Math.random();
  const pool=pend.length&&r<.45?pend:unmet.length&&r<.9?unmet:old.length?old:unmet.length?unmet:pend;
  return pool.length?pool[rnd(0,pool.length-1)]:null;
}
const wnPrice=p=>Math.round((15+S.realm*25)*WP[p.k].tr);
const wnGoods=p=>({valley:['herb','honey','ginseng','calm'],mist:['core1','iron','heal','dun'],ruin:['fz1','ink','pj','copper'],beast:['core1','core2','honey','hus'],lake:['star','meteor','herb','qi']}[p.area]||['herb'])[p.id.length%4];
function wnDone(p,s){
  s.q=2;s.f+=20;S.wnDone=(S.wnDone||0)+1;let x=WP[p.k].thank(p)+'\n'+fieldReward();
  if(p.k==='hao'){const st=60+S.realm*80;S.stones+=st;x+=`\n${p.he}還硬塞了 ${st} 塊靈石給你。`}
  if(WP[p.k].heal&&S.inj>0){S.inj=Math.max(0,S.inj-4);x+=`\n${p.he}替你上了藥，傷勢減輕了些。`}
  if(WP[p.k].calm){S.xj=clamp(S.xj+8,0,100);x+='\n心境+8。'}
  if(p.k==='re'&&chk(40))x+='\n'+awaken('war',.15,true);
  S.karma=(S.karma||0)+1;return x;
}
function wnHelp(p,s){
  const item=p.qt==='I'?p.a1:null,n=+(p.a2||1);
  if(p.qt==='I')return {t:`把${ITEMS[item].n}×${n}給${p.n}`,c:()=>has(item,n),r:()=>{take(item,n);return wnDone(p,s)}};
  if(p.qt==='F'){const e=()=>lvl()+(+p.a1)-1;return {t:()=>`替${p.he}對付${p.a2}（勝算${odds(e())}%）`,r:()=>{if(fight(e()))return `你打退了${p.a2}。\n`+wnDone(p,s);wound(5+3*(+p.a1));s.f+=3;return `${p.a2}太難纏，你負傷退了下來。${p.n}很過意不去。`}}}
  if(p.qt==='T')return {t:`留下來幫${p.he}（${p.a1}日）`,r:()=>{if(!passDays(+p.a1))return '';return wnDone(p,s)}};
  if(p.qt==='S')return {t:`借${p.he} ${+p.a1*(S.realm+1)} 靈石`,c:()=>S.stones>=+p.a1*(S.realm+1),r:()=>{const v=+p.a1*(S.realm+1);S.stones-=v;s.loan=v;s.q=1.5;s.f+=8;return `${p.n}接過靈石，${p.k==='jiao'?'笑得眼睛都瞇了起來':'千恩萬謝'}：「下回一定還你！」`}};
  return {t:`陪${p.he}說說話（看心境）`,r:()=>{if(chk(S.xj*.6+S.wx*4))return `你們聊到很晚。${p.he}終於把憋在心裡的話說了出來。\n`+wnDone(p,s);s.f+=3;return '你說了很多，卻好像沒說進心裡去。下回再試試吧。'}};
}
