function propose(id){
  const r=romOf(id),n=NPC[id].n,p=prn(id),sty=STY[id]||'安定';
  if(!romOk(id)||S.dao||r.stg<3||favGet(id)<85||r.tr<70)return;
  if(r.wait&&S.m<r.wait){modal(`<h3>${n}</h3><p>${p}說過需要時間。你答應過不催。</p><p class="small">還要等 ${r.wait-S.m} 個月。</p><div class="row"><button class="go" data-m="rd" data-id="${id}">返回</button></div>`);return}
  if(!passDays(10))return;
  let t,ok=false;
  if(sty==='迴避'&&!r.waited){r.waited=1;r.wait=S.m+12;t=`你說出口的那一刻，${p}退了一步。「我……需要想一想。」\n你沒有逼問。${p}看著你，像是鬆了一口氣。（一年後再問${p}吧）`}
  else if(sty==='矛盾'&&!r.waited){r.waited=1;r.wait=S.m+6;romAdj(id,-5);t=`${p}先是笑了，然後忽然說：「不行。我會害了你。」轉身就走。\n半夜，${p}又回來了，站在門口什麼也沒說。（給${p}一點時間，半年後再問）`}
  else{ok=true;t={安定:`${p}笑了，好像早就在等這句話：「好。」`,焦慮:`${p}的眼淚一下就掉了下來：「你是認真的？……你不會後悔？」你點頭。${p}抱住你，抱得很緊。`,迴避:`這一次，${p}沒有退。${p}伸出手，握住了你的手：「好。」`,矛盾:`${p}沉默了很久，終於說：「這次，我不跑了。」`}[sty]}
  if(ok){S.dao={id,m:S.m};r.stg=4;romAdj(id,10);favAdd(id,10);const aw=awaken('qingshen',.5,true);log(`與${n}結為道侶。`,'gold');t+=`\n\n你們在山巔立下誓約，結為道侶。從此一同閉關可以雙修，戰鬥時${p}會並肩作戰。${aw}`}
  modal(`<h3>${ok?'結為道侶':n}</h3><p>${esc(gx(t)).replace(/\n/g,'<br>')}</p><div class="row"><button class="go" data-m="${ok?'close':'rd'}" data-id="${id}">${ok?'繼續':'返回'}</button></div>`,ok?'big win':'');
}
function daoLoss(id,why){
  if(S.dao?.id!==id)return '';const n=NPC[id].n,g=hasT('qingshen')?2:1;
  S.dao=null;if(why!=='death'){const r=romOf(id);r.stg=1;r.tr=20;favAdd(id,-30)}S.demon=(S.demon||0)+(why==='death'?2:1);S.xj=Math.max(0,S.xj-15*g);S.qingjie={id,n,why};
  const t=why==='death'?`${n}走了。你抱著${prn(id)}，直到身體變冷。這是你的情劫。（心魔+2，心境−${15*g}）`:`${n}留下一封信走了：「我們都累了。」你們和離了。這也是一場情劫。（心魔+1，心境−${15*g}）`;
  log(t,'red');return '\n'+t;
}
/* 雙修、並肩作戰、冷落 */
const dualB=()=>daoOk()&&romOf(S.dao.id).tr>=40?8+(npcSt(S.dao.id)?.rl||1)*3+Math.floor(romOf(S.dao.id).tr/10):0;
function daoYear(){if(!S.dao)return;const r=romOf(S.dao.id);if(secluding&&dualB()>0)r.last=S.m;/* V1.0.28：雙修閉關算相處 */if(S.m-(r.last||S.dao.m)>36){romAdj(S.dao.id,-5);if(r.tr<=0){daoLoss(S.dao.id,'leave');return}else if(r.tr<30)news(`${NPC[S.dao.id].n}最近很少笑了。你們已經很久沒好好相處了。`,S.dao.id)}const n=npcSt(S.dao.id);if(n&&n.alive&&n.age>NLIFE[n.rl]-20)news(`${NPC[S.dao.id].n}的壽元不多了。如果${prn(S.dao.id)}的境界跟不上你，你們終究會在壽元上分開。`,S.dao.id)}
