{const rd=relDetail;relDetail=function(id){rd(id);if(!NPC[id]?.romance()||!NPC[id].met())return;const r=romOf(id),f=favGet(id),sty=STY[id]||'安定',dead=NPC[id].dead(),isDao=S.dao?.id===id;const row=$('card').querySelector('.row');if(!row)return;
  const can=!dead&&!S.dao&&r.stg>=3&&f>=85&&r.tr>=70;
  row.insertAdjacentHTML('beforebegin',`<h4>情緣${isDao?' <span class="heart">♡</span>':''}</h4><p>關係：<b class="gold">${STG[r.stg]}</b>・信任 ${r.tr}${isDao?'・<b class="gold">你的道侶</b>':''}</p>${favBar(r.tr*2-100,0,id)}${r.stg>=1?`<p class="small">${prn(id)}看起來是「${sty}」的人：${STYD[sty]}</p>`:'<p class="small">再相處一陣子，你會更懂'+prn(id)+'。</p>'}
  <p class="small">每次相處十日。${prn(id)}會向你發出情感邀請，你可以轉向、忽略或反駁；關係深了也會有爭執，怎麼開口比誰對誰錯重要。好感 85、信任 70、關係到「交心」，就能求結為道侶。${isDao?`<br>雙修：一同閉關修煉+${dualB()}%。戰鬥時${prn(id)}會並肩作戰。太久不相處，信任會慢慢流失。`:''}</p>
  ${dead?'':`<div class="row inline"><button data-m="romm" data-id="${id}">相處（十日）</button>${!isDao&&!S.dao?`<button data-m="romp" data-id="${id}" ${can?'':'disabled'}>求結為道侶</button>`:''}</div>`}`)}}
Object.assign(OH,{romm:id=>{romMeet(id);if(!S.dead){save();render()}},romc:(id,i)=>{romChoose(i);save();render()},romp:id=>{propose(id);if(!S.dead){save();render()}}});
TITLES.push(['道侶同心','結為道侶',()=>!!S.dao]);
OH.visitRead=key=>visitRead(false,key);
