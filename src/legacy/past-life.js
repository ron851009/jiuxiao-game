EVENTS.push(
  {a:'*',w:0,pri:1,c:()=>!!prevLife()&&!S.flags.prevCave&&S.m>=(S.world.t0||0),t:'山壁上有一道你從沒見過、卻再熟悉不過的劍痕。你伸手一摸，石壁無聲滑開——裡面是一座落滿灰塵的洞府。\n石桌上壓著一本手札，封面寫著一個名字。那是你前世的名字。',ch:[
    {t:'翻開手札',r:()=>{const L=prevLife();S.flags.prevCave=1;let x=`手札裡是${L.name}一生的修行心得。`;S.ins=(S.ins||0)+10;x+='下次衝關+10%。';if(L.gf&&L.gf!=='tuna'&&GF[L.gf]){learnGf(L.gf,Math.min(2,L.gfp||1));x+=`你還在裡面讀到了前世主修的《${GF[L.gf].n}》。`}const got=Object.entries(L.stash||{}).map(([k,n])=>{give(k,n);return `${ITEMS[k].n}×${n}`});if(got.length)x+=`石匣裡留著：${got.join('、')}。`;if(L.art){S.arts.push({...L.art,u:'pa'+Date.now().toString(36),natal:0});x+=`牆上掛著前世的${L.art.n}。`}return x}}]},
  {a:'*',w:0,pri:1,c:()=>!!prevLife()?.pet&&prevLife().pet.st>=1&&S.flags.prevCave&&!S.flags.prevPet&&(S.pets||[]).length<3,t:'天空忽然暗了下來。一道巨大的身影從雲中落下，停在你面前，低下頭，用額頭輕輕碰了碰你的手。\n牠認得你。哪怕你已經換了一副身體。',ch:[
    {t:'伸手抱住牠',r:()=>{const p=prevLife().pet;S.flags.prevPet=1;S.pets??=[];S.pets.push({...p,u:'pp'+Date.now().toString(36),st:Math.min(2,p.st+1),loy:100,age:0,fed:S.m,act:!S.pets.some(x=>x.act)});S.xj=clamp(S.xj+15,0,100);return `昔日的${PETS[p.sp].f[p.st][p.fm||0]}，已經化為${PETS[p.sp].f[Math.min(2,p.st+1)][p.fm||0]}。牠等了你一輩子。心境+15。`}}]},
  {a:'tour',w:0,pri:1,c:()=>{const L=prevLife();if(!L)return false;return Object.keys(L.fav||{}).some(id=>S.npc?.[id]?.alive&&!S.flags['re_'+id])},t:'路上有個人和你擦肩而過，又停下來回頭看你。那眼神，像是在看一個很久以前的故人。',ch:[
    {t:'回頭',r:()=>{const L=prevLife(),id=Object.keys(L.fav).find(i=>S.npc?.[i]?.alive&&!S.flags['re_'+i]);S.flags['re_'+id]=1;S.fav??={};S.fav[id]=Math.max(S.fav[id]||0,Math.round(L.fav[id]/2));NPC[id]&&(S.flags[id]||(S.flags[id]=1));return `是${NPC[id]?.n||'故人'}。${L.dao===id?'前世的道侶。':''}對方看著你，說：「你很像我認識的一個人。」好感 ${S.fav[id]}。`}},
    {t:'沒有回頭',r:()=>'那人站了很久，才轉身離開。'}]}
);
