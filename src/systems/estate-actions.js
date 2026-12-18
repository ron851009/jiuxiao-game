Object.assign(OH,{
  dft:id=>{dfTab=id;fuseSel=[];dfModal()},
  padopt:id=>{if(id==='wolf'&&S.flags.petEgg){S.flags.petEgg--;dfMsg=adopt('wolf','阿蠻送的')}else if(id==='egg'&&has('petegg')){if((S.pets||[]).length>=3){dfMsg='你的洞府已經養了三隻靈寵，養不下了。'}else{take('petegg');const sp=['snake','fox','hawk','turtle','wolf'][rnd(0,4)];dfMsg='蛋殼裂開了……'+adopt(sp,'靈獸蛋')}}else if(id==='iceegg'&&has('iceegg')){if((S.pets||[]).length>=3){dfMsg='你的洞府已經養了三隻靈寵，養不下了。'}else{take('iceegg');dfMsg='寒霧四散，蛋殼裂開了……'+adopt('icejiao','萬妖嶺冰崖奇遇')}}save();render();dfModal()},
  pfeed:id=>{const [u,k]=id.split(':');feed(u,k);save();render();dfModal()},
  pdreg:id=>{feedDregs(id);save();render();dfModal()},
  pmore:id=>{const k=S.pets?.find(p=>String(p.u)===String(id))?.u;if(k===undefined)return;if(petOpen.has(k))petOpen.delete(k);else petOpen.add(k);dfModal()},
  pfeedall:()=>{feedAll();save();render();dfModal()},
  pact:id=>{const p=(S.pets||[]).find(x=>x.u===id);if(!p)return;if(p.act){p.act=false}else{const t=petType(p),o=(S.pets||[]).filter(x=>x.act&&x!==p&&petType(x)===t);for(const x of o)x.act=false;p.act=true;dfMsg=o.length?`同類型只能帶一隻：${o.map(petN).join('、')}改為休息，換${petN(p)}出戰。`:''}save();render();dfModal()},
  pevo:id=>{const [u,fi]=id.split(':');evolve2(u,+fi);save();render();dfModal()},
  fplant:id=>{const [i,s]=id.split(':');plant(+i,s);save();render();dfModal()},
  fdreg:(id,i)=>{dregField(i);save();render();dfModal()},
  fharv:(id,i)=>{harvest(i);save();render();dfModal()},
  fexp:()=>{S.field??={n:2,p:[]};if(S.field.n<6&&S.stones>=PLOTC[S.field.n]){S.stones-=PLOTC[S.field.n];S.field.n++}save();render();dfModal()},
  zbuild:id=>{buildZ(id);if(!S.dead){save();render();dfModal()}},
  zpan:()=>{craftZp();save();render();dfModal()},
  lwsel:(id,i)=>{fuseSel=fuseSel.includes(i)?fuseSel.filter(x=>x!==i):[...fuseSel,i].slice(-2);dfModal()},
  lwfuse:()=>{if(fuseSel.length===2)fuse(fuseSel[0],fuseSel[1]);fuseSel=[];save();render();dfModal()}
});
