for(const [a,o] of Object.entries(AP)){
  o.pl.forEach((p,pi)=>{
    const base=1+(pi>=7?1:0);
    const E=(tp,d,t,ch,x={})=>EVENTS.push({a,w:1.2,mat:1,tp,d:Math.min(4,d),t,ch,...x});
    {const d=base;E('mat_gather',d,`${p}，靈氣比別處濃。仔細一看，${'藏著不少好東西'}。`,[{t:'仔細搜集',r:()=>{const id=pickT(o.pool,d);return `你收穫了${gv(id,d<=2?2:1,d<=2?3:2)}。`}},{t:'多找一會兒（可能驚動什麼）',r:()=>{if(chk(lk(55))){const id=pickT(o.pool,d+1);return `你翻遍了每個角落，得${gv(id,2,3)}。`}wound(2*d);return `你驚動了附近的東西，帶傷撤走，只抓到${gv(pickT(o.pool,d),1)}。`}}])}
    {const d=base+1,b=o.bs[pi%5];E('mat_guard',d,`${p}，${b}守著一處靈物，見你靠近，低吼了一聲。`,[{t:()=>win(lvl()+d-2),r:()=>{if(fight(lvl()+d-2)){const id=pickT(o.pool,d+1);return `${b.replace(/^一(頭|群|條|隻|具|個)/,'')}倒下了。你取得${gv(id,1,2)}${chk(40)?'，還有'+gv(['core1','core1','core2','core2','core3','core3','core3'][S.realm],1):''}。`}wound(3*d+2);return '你沒能得手，負傷退走。'}},{t:'繞開',r:()=>'你沒有冒險。'}],{foe:b.replace(/^一(頭|群|條|隻|具|個)/,'')})}
    {const d=base;E('mat_corpse',d,`${p}，你發現一具前人的遺骸，身旁的布包裡露出一角靈材。`,[{t:'取走布包',r:()=>`布包裡有${gv(pickT(o.pool,d+1),1,2)}。`},{t:'先替他安葬，再取',r:()=>{S.karma++;return `你替他立了個小墳。布包裡有${gv(pickT(o.pool,d+1),1,2)}。`}},{t:'不動',r:()=>'你朝遺骸行了一禮，離開了。'}])}
    {const d=base,n=o.np[pi%5],id0=pickT(o.pool,d+1),pr=Math.max(10,Math.round(ITEMS[id0].sell*1.3));E('mat_sell',d,`${p}，${n}攔住你，說手上有${ITEMS[id0].n}，便宜賣。`,[{t:`花 ${pr} 靈石買下 1 份`,c:()=>S.stones>=pr,r:()=>{S.stones-=pr;give(id0);return `你付了錢，把東西收進行囊。得${ITEMS[id0].n}×1，靈石−${pr}。`}},{t:()=>`討價還價（把握${Math.round(clamp(30+S.wx*5,5,95))}%）`,c:()=>S.stones>=Math.round(pr*.6),r:()=>{if(chk(30+S.wx*5)){S.stones-=Math.round(pr*.6);give(id0);return `對方拗不過你，便宜賣了。得${ITEMS[id0].n}×1，靈石−${Math.round(pr*.6)}。`}return '對方臉一沉，收攤走了。'}},{t:'不買',r:()=>'你搖搖頭。'}])}
    {const d=base+1,hz=HZ[pi%5];E('mat_hazard',d,`${p}，${hz}。一份${'難得的靈材'}就在對面。`,[{t:()=>`冒險去取（把握${Math.round(clamp(lk(40+S.gg*5-d*5),5,95))}%）`,r:()=>{if(chk(lk(40+S.gg*5-d*5)))return `你取到了${gv(pickT(o.pool,d+2),1,2)}。`;wound(3*d);return '你差一點就摔下去，負傷而回。'}},{t:'放棄',r:()=>'命比靈材重要。'}])}
  });
}
