function relModal(){
  const L=Object.entries(NPC).filter(([id,p])=>p.met());
  modal(`<h3>人際</h3>${visitInbox()}<p class="small">點人物查看詳情、喜好與攻略。好感範圍 −100 到 100：進度條以中線為 0，往右為好感（異性粉色、同性藍色），往左紅色是惡感。</p>${L.length?`<div class="pick">${L.map(([id,p])=>{const v=favGet(id);return `<button data-m="rd" data-id="${id}"><b>${p.n}${S.dao?.id===id||(p.romance()&&!p.dead()&&npcSex(id)&&!isSameSex(id))?' <span class="heart">♡</span>':''}${p.dead()?' <span class="small">（已故）</span>':''}</b><small>${p.role()}・好感 ${v}・${favTier(v)}</small>${favBar(v,0,id)}</button>`}).join('')}</div>`:'<p class="empty">還沒有結識任何人。歷練和遊歷中，會遇到許多人。</p>'}<div class="row"><button class="go" data-m="close">關閉</button></div>`);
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

// 依首次符合的順序排隊。同一次來訪的兩種來意只在送達時定案。
const VISIT_DAYS=30;
function visitReason(){
  const id='huamian',r=S.rom?.[id];
  if(!(r?.stg>=2)||!romOk(id)||isSameSex(id)||(S.dao&&S.dao.id!==id))return '';
  return r.f?.plantedSeeds?'sprout':r.f?.moonWatch?'moon':'';
}
function visitSync(){
  const list=S.visits||[];
  for(const v of list)if(v.state==='waiting'&&svClock()-v.sent>=VISIT_DAYS)v.state='letter';
  if(visitReason()&&!list.some(v=>v.id==='huamian'&&v.event==='spring')){
    (S.visits??=[]).push({id:'huamian',event:'spring',state:'queued',queued:svClock()});
  }
}
function visitDeliver(){
  visitSync();
  const list=S.visits||[];
  if(list.some(v=>v.state==='waiting'))return '';
  const v=list.find(v=>v.state==='queued'&&v.id==='huamian'&&v.event==='spring'&&visitReason());
  if(!v)return '';
  Object.assign(v,{state:'waiting',sent:svClock(),reason:visitReason()});
  return '<p class="gold">洞府外有人留了口信</p>';
}
function visitPending(){
  visitSync();
  return S.visits?.find(v=>v.id==='huamian'&&v.event==='spring'&&['waiting','letter'].includes(v.state));
}
function visitInbox(){
  const v=visitPending();
  return v?`<button data-m="visitRead"${v.state==='letter'?' class="huamian-letter"':''}>花眠・${v.state==='letter'?'讀口信':'洞府外的來訪'}</button>`:'';
}
function visitRead(home=false){
  const v=visitPending();if(!v||home&&v.state!=='waiting')return false;
  const letter=v.state==='letter';
  const lead=letter?'花眠留下了一張折好的花箋。':'花眠坐在洞府外的石階上，見你回來，笑著站起身。';
  const text=v.reason==='sprout'?(letter?'「咱們種下的朝暮蘭冒了第一點嫩芽。我在旁邊插了根小竹籤，等你回來也找得到。」':'「快來看。」她牽你蹲下，撥開一片落葉。你們種下的朝暮蘭，剛冒出第一點嫩芽。'):'「這回月圓，我好好睡了一覺。醒來時靈草正開花，我忽然想起那晚，你替我披上外袍。」';
  v.state='read';save();render();
  modal(`<h3>花眠・${letter?'口信':'來訪'}</h3><p>${lead}</p><p>${text}</p><div class="row"><button data-m="${home?'close':'rlist'}">${home?'回洞府':'返回人際'}</button></div>`);
  return true;
}
