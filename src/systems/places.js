/* ===== V17.6.65 地點頁：八地共用一套版型。上方場景圖、一行氛圍、兩顆大按鈕，返回固定在底部 =====
   九幽界域另有自己的入口頁，不走這裡 */
const PLACE={
  valley:{n:'百草谷',r:1,rec:'煉氣',say:['晨霧裡有藥香，溪水聲很近。','你認得每一條藥徑，霧裡的白鹿也認得你。','草木朝你微微低頭，谷底的靈泉像在等人。']},
  mist:{n:'黑霧山脈',r:1,rec:'煉氣',say:['霧壓得很低，鐵索橋那頭有一點燈火。','霧裡的腳步聲，聽見你來就遠了。','黑霧在你身前自己讓出一條路。']},
  ruin:{n:'古修遺跡',r:1,rec:'煉氣後期',say:['石獅缺了半張臉，門縫裡透著光。','殘陣還在轉，你已經看得懂大半。','石殿認出了故人的氣息，藤蔓一寸寸鬆開。']},
  beast:{n:'萬妖嶺',r:3,rec:'金丹',say:['妖市的燈火從雪線一路排到火口。','火口的妖市亮著燈，有人在暗處打量你。','群妖避開你的影子，嶺上只剩風聲。']},
  lake:{n:'墜星湖',r:2,rec:'築基',say:['湖面映著整條星河，隕鐵還帶著餘溫。','星砂順著水紋聚到你腳邊。','湖底的星光一明一暗，像在數你的歲數。']},
  east:{n:'清河渡口',r:0,rec:'不限',tour:1,say:['渡船靠了岸，貨棧的夥計正在點燈。','船家遠遠朝你拱手，河燈剛放了一半。','換過幾代船家，渡口的燈火還是老樣子。']},
  north:{n:'邊城荒村',r:0,rec:'不限',tour:1,say:['風沙打著土牆，烽火台上沒有人。','商隊的駝鈴很遠，村裡有人在補牆。','城牆塌了又修，你還記得它原來的樣子。']},
  home:{n:'青石村',r:0,rec:'不限',tour:1,say:['老樹還在，井沿被繩子磨出了新的溝。','炊煙升起來了，有孩子在喊仙人。','村裡已沒有人叫得出你的小名，老樹還認得。']}
};
const placeDays=t=>S.tpNext||tpOwn()?1:Math.max(1,Math.round((t?10:30)*(1-(mRed()||0))));
const placeSpan=t=>{const d=placeDays(t);return d>=30?'約一個月':d===10?'十日起':d===1?'一日來回':`約 ${d} 日`};
// 守關者的按鈕；還沒有守關者的地點顯示未現身
function placeBoss(){return '<button disabled><b>挑戰守關者</b><small>尚未現身</small></button>'}
function placeModal(id){
  const P=PLACE[id],L=P?.tour?TOURS:AREAS,i=L.findIndex(a=>a.id===id);if(!P||!L[i]?.ok())return P?.tour?tourModal():areaModal();
  modal(`<h3>${P.n}</h3><div class="pl-art" style="--pl:url(./img/place/${id}.webp)"><span class="${S.realm<P.r?'warn':''}">建議境界<b>${rx(P.rec)}</b></span><h2>${P.n}</h2></div>
    <p class="pl-say">${P.say[S.realm<3?0:S.realm<5?1:2]}</p>${hurt()?`<p class="warn pl-hurt">傷勢未癒，還要 ${S.inj} 個月</p>`:''}
    <div class="pick pl-pick"><button class="go" data-m="${P.tour?'tourgo':'area'}" data-i="${i}"><b>${P.tour?'四處走走':'深入歷練'}</b><small>${placeSpan(P.tour)}・${P.tour?'人情故事與請託':'隨機遇事，有機緣也有凶險'}</small></button>${placeBoss(id)}</div>
    <div class="row"><button data-m="close">返回</button></div>`);
  $('modal').classList.add('pg');$('card').classList.add('pg','pg-place');$('card').querySelector('h3').classList.add('pg-old');
}
placeModal=navPage('place',placeModal,{id:1});
// 從結算、直接開啟等沒有上一頁的地方進來：返回一律先回遊歷或歷練的清單
{const p0=placeModal;placeModal=function(id){const r=p0(id),t=!!PLACE[id]?.tour;
  if(navStack.length===1&&navStack[0].k==='place:'+id)navStack.unshift({k:t?'tourModal':'areaModal',go:()=>t?tourModal():areaModal()});return r}}
OH.place=id=>placeModal(id);
{const m0=modal;modal=function(...A){$('card').classList.remove('pg-place');return m0.apply(this,A)}}
