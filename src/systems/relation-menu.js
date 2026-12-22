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

// 每個角色與事件各存一筆。已送達的信件不再重判關係，也不重選來意。
const VISIT_DAYS=30,HERB_VISIT_DAYS=90;
const visitKey=v=>v.id+':'+v.event;
const visitEvents=[
  {id:'huamian',event:'spring',reason:r=>r?.stg>=2?(r.f?.plantedSeeds?'sprout':r.f?.moonWatch?'moon':''):''},
  {id:'huamian',event:'herbs',reason:r=>{
    const first=S.visits?.find(v=>visitKey(v)==='huamian:spring'&&v.state==='read');
    if(!first||!(r?.stg>=3||S.dao?.id==='huamian'))return '';
    const known=visitReadKnown(first);
    const since=known?first.readDay:first.confirmedDay;
    if(!Number.isFinite(since)||svClock()-since<HERB_VISIT_DAYS)return '';
    return known&&first.readVia==='meet'&&first.reason==='sprout'?'bud':'season';
  }},
  {id:'mowen',event:'rain',reason:r=>r?.stg>=2&&r.f?.visitedGrave?'umbrella':''}
];
function visitReadKnown(v){
  return Number.isFinite(v.readDay)&&['meet','letter'].includes(v.readVia);
}
function visitReason(def){
  const id=def.id;
  if(!romOk(id)||isSameSex(id)||(S.dao&&S.dao.id!==id))return '';
  return def.reason(S.rom?.[id]);
}
function visitSync(){
  const list=S.visits||[],now=svClock();
  let changed=false;
  for(const v of list){
    if(v.state==='waiting'&&now-v.sent>=VISIT_DAYS){v.state='letter';changed=true}
    // 一期舊檔缺少實際讀取時間或方式，只另記首次確認日。
    if(visitKey(v)==='huamian:spring'&&v.state==='read'&&!visitReadKnown(v)&&!Number.isFinite(v.confirmedDay)){
      v.confirmedDay=now;changed=true;
    }
  }
  for(const def of visitEvents){
    if(list.some(v=>visitKey(v)===visitKey(def))||!visitReason(def))continue;
    list.push({id:def.id,event:def.event,state:'queued',queued:now});changed=true;
  }
  if(changed)S.visits=list;
  return changed;
}
function visitDeliver(){
  visitSync();
  const list=S.visits||[];
  if(list.some(v=>v.state==='waiting'))return '';
  for(const v of list){
    if(v.state!=='queued')continue;
    const def=visitEvents.find(d=>visitKey(d)===visitKey(v));
    const reason=def&&visitReason(def);
    if(!reason)continue;
    Object.assign(v,{state:'waiting',sent:svClock(),reason});
    return '<p class="gold">洞府外有人留了口信</p>';
  }
  return '';
}
function visitPending(){
  visitSync();
  return (S.visits||[]).filter(v=>['waiting','letter'].includes(v.state)&&visitEvents.some(d=>visitKey(d)===visitKey(v)));
}
function visitInbox(){
  const pending=visitPending();
  return pending.map(v=>{
    const letter=v.state==='letter';
    const which=pending.some(w=>w!==v&&w.id===v.id)?(v.event==='spring'?'初訪・':'藥廬・'):'';
    return `<button data-m="visitRead" data-id="${visitKey(v)}"${letter&&v.id==='huamian'?' class="huamian-letter"':''}>${NPC[v.id].n}・${which}${letter?'讀口信':'洞府外的來訪'}</button>`;
  }).join(' ');
}
function visitText(v,letter){
  if(v.event==='rain')return '「那天在荒坡上，你把傘往我這邊挪，自己倒淋濕了半邊肩膀。我一直記得。下次下雨，換我撐傘。」';
  if(v.event==='herbs'){
    const memory=v.reason==='bud'?'「還記得咱們蹲在石階旁看嫩芽的那天嗎？」':'';
    return memory+'「我想去照看一季藥廬，試試自己從育苗到收藥，能把一畦草藥照料成什麼樣。還沒動身，想先告訴你一聲。等我回來，再慢慢說給你聽。」';
  }
  return v.reason==='sprout'?(letter?'「咱們種下的朝暮蘭冒了第一點嫩芽。我在旁邊插了根小竹籤，等你回來也找得到。」':'「快來看。」她牽你蹲下，撥開一片落葉。你們種下的朝暮蘭，剛冒出第一點嫩芽。'):'「這回月圓，我好好睡了一覺。醒來時靈草正開花，我忽然想起那晚，你替我披上外袍。」';
}
function visitRead(home=false,key){
  const v=visitPending().find(v=>home?v.state==='waiting':visitKey(v)===key);
  if(!v)return false;
  const letter=v.state==='letter',name=NPC[v.id].n;
  const lead=v.id==='mowen'?(letter?'莫問留了一張折成三折的紙箋。':'莫問倚在洞府門邊，見你回來，直起身笑了笑。'):
    (letter?'花眠留下了一張折好的花箋。':'花眠坐在洞府外的石階上，見你回來，笑著站起身。');
  const text=visitText(v,letter);
  Object.assign(v,{state:'read',readDay:svClock(),readVia:letter?'letter':'meet'});
  save();render();
  modal(`<h3>${name}・${letter?'口信':'來訪'}</h3><p>${lead}</p><p>${text}</p><div class="row"><button data-m="${home?'close':'rlist'}">${home?'回洞府':'返回人際'}</button></div>`);
  return true;
}
