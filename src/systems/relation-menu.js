function relModal(){
  const L=Object.entries(NPC).filter(([id,p])=>p.met());
  modal(`<h3>人際</h3><p class="small">點人物查看詳情、喜好與攻略。好感範圍 −100 到 100：進度條以中線為 0，往右為好感（異性粉色、同性藍色），往左紅色是惡感。</p>${L.length?`<div class="pick">${L.map(([id,p])=>{const v=favGet(id);return `<button data-m="rd" data-id="${id}"><b>${p.n}${S.dao?.id===id||(p.romance()&&!p.dead()&&npcSex(id)&&!isSameSex(id))?' <span class="heart">♡</span>':''}${p.dead()?' <span class="small">（已故）</span>':''}</b><small>${p.role()}・好感 ${v}・${favTier(v)}</small>${favBar(v,0,id)}</button>`}).join('')}</div>`:'<p class="empty">還沒有結識任何人。歷練和遊歷中，會遇到許多人。</p>'}<div class="row"><button class="go" data-m="close">關閉</button></div>`);
}
function relDetail(id){
  const p=NPC[id];if(!p)return relModal();
  const v=favGet(id),g=GIFT[id],cd=(S.giftCD?.[id]??-99)+6-S.m;
  const owned=[...g.love,...g.like].filter(k=>has(k));
  modal(`<h3>${p.n}</h3><p class="small">${p.role()}・常見於：${p.where}</p>
  <h4>好感</h4><p><b class="gold">${v}・${favTier(v)}</b></p>${favBar(v,1,id)}
  <h4>喜好</h4><p>喜歡：${g.like.map(k=>ITEMS[k].n).join('、')}<br>最愛：${g.love.map(k=>ITEMS[k].n).join('、')}</p>
  ${p.dead()?'':`<h4>贈禮</h4>${cd>0?`<p class="small">剛送過禮，${cd}個月後才能再送。</p>`:owned.length?`<ul class="items">${owned.map(k=>`<li><div><b>${ITEMS[k].n}</b><span class="sub">持有 ×${pqCount(k)}</span><small>${g.love.includes(k)?'最愛・好感+15':'喜歡・好感+8'}</small></div><button data-m="gift" data-id="${id}:${k}">贈送</button></li>`).join('')}</ul>`:'<p class="small">身上沒有對方喜歡的東西。</p>'}`}
  <h4>往事</h4>${p.log().length?`<ol class="steps">${p.log().map(x=>`<li>${x}</li>`).join('')}</ol>`:'<p class="small">—</p>'}
  ${p.romance()?`<h4>情緣攻略${S.dao?.id===id?' <span class="heart">♡</span>':''}</h4><p>目前：${p.dead()?'斯人已逝。':loveStage(v)}</p><p class="small">${p.tip}</p>`:''}
  <div class="row"><button data-m="rlist">返回人際</button><button class="go" data-m="close">關閉</button></div>`);
}
function giveGift(arg){
  const [id,k]=arg.split(':');const g=GIFT[id];if(!g||!has(k)||NPC[id].dead()||(S.giftCD?.[id]??-99)+6>S.m)return;
  take(k);const n=g.love.includes(k)?15:8;favAdd(id,n);S.giftCD??={};S.giftCD[id]=S.m;
  log(`托人將${ITEMS[k].n}送給${NPC[id].n}。好感+${n}。`,'dim');
}
