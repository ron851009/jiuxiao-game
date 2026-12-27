/* 靈寵已滿：放生選單 */
const PADN=sp=>sp==='?'?'靈獸蛋':PETS[sp]?.f[0][0]||'';
function adoptOrAsk(sp,src,ctx){petRemember(sp);if((S.pets||[]).length<3)return adopt(sp,src);S.padPend={sp,src,ctx};return ''}
function padListHtml(){return `<ul class="items">${(S.pets||[]).map(p=>`<li><div><b>${petN(p)}</b><span class="sub">${p.lv}級</span><small>${PETS[p.sp].t==='戰'?'戰鬥型':PETS[p.sp].t==='守'?'守護型':'機緣型'}・忠誠 ${p.loy}・壽 ${Math.floor(p.age/12)}/${PLIFE[p.st]} 年</small></div><button data-m="padsel" data-id="${p.u}">放生</button></li>`).join('')}</ul>`}
function padTitle(P){return P.ctx==='ev'?`${PADN(P.sp)}想跟著你`:P.ctx==='wolf'?'收養阿蠻送的狼崽':P.sp==='icejiao'?'孵化寒淵冰蛟蛋':'孵化靈獸蛋'}
function padAsk(P){return P.ctx==='ev'?`你的洞府已經養了三隻靈寵。要放生其中一隻，讓${PADN(P.sp)}留下嗎？`:`${P.sp==='icejiao'?'蛋殼上的霜紋亮了起來，裡面的小傢伙等不及了。':P.ctx==='wolf'?'狼崽在洞府外嗚嗚地叫。':'蛋殼裂開了一條縫。'}你的洞府已經養了三隻靈寵，要放生其中一隻嗎？`}
function padNoLb(P){return P.ctx==='ev'?`讓${PADN(P.sp)}離開`:P.ctx==='wolf'?'先不收養':'先不孵'}
function padPromptModal(){const P=S.padPend;if(!P){closeModal();return}if((S.pets||[]).length<3){padFinish();return}modal(`<h3>${padTitle(P)}</h3><p class="small">${padAsk(P)}</p>${padListHtml()}<div class="row"><button class="go" data-m="padno">${padNoLb(P)}</button></div>`)}
function padFinish(){const P=S.padPend;if(!P)return;let t='';
  if(P.ctx==='ev')t=adopt(P.sp,P.src);
  else if(P.ctx==='wolf'&&S.flags.petEgg){S.flags.petEgg--;t=adopt('wolf','阿蠻送的')}
  else if(P.ctx==='iceegg'&&has('iceegg')){take('iceegg');t='寒霧四散，蛋殼裂開了……'+adopt('icejiao','萬妖嶺冰崖奇遇')}
  else if(P.ctx==='egg'&&has('petegg')){take('petegg');const sp=['snake','fox','hawk','turtle','wolf'][rnd(0,4)];t='蛋殼裂開了……'+adopt(sp,'靈獸蛋')}
  S.padPend=null;save();render();
  modal(`<h3>${padTitle(P)}</h3><p>${esc(t)}</p><div class="row"><button class="go" data-m="${P.ctx==='ev'?'close':'padpet'}">${P.ctx==='ev'?'關閉':'回到靈寵'}</button></div>`)}
{const sr=showResult;showResult=function(){const out=sr.apply(this,arguments);const P=S&&S.padPend;if(P&&P.ctx==='ev'&&!P.shown){P.shown=1;const card=$('card'),row=card.querySelector('.row');const h=`<h4>${padTitle(P)}</h4><p class="small">${padAsk(P)}</p>${padListHtml()}<div class="row"><button data-m="padno">${padNoLb(P)}</button></div>`;row?row.insertAdjacentHTML('beforebegin',h):card.insertAdjacentHTML('beforeend',h)}return out}}
{const po=OH.padopt;OH.padopt=id=>{if((S.pets||[]).length>=3&&((id==='wolf'&&S.flags.petEgg)||(id==='egg'&&has('petegg'))||(id==='iceegg'&&has('iceegg')))){S.padPend={sp:id==='iceegg'?'icejiao':id==='wolf'?'wolf':'?',src:'',ctx:id};padPromptModal();return}po(id)}}
Object.assign(OH,{
  padsel:u=>{const P=S.padPend,p=(S.pets||[]).find(x=>x.u===u);if(!P||!p)return;const loss=p.loy>=80?8:p.loy>=50?4:1;
    const keep=P.ctx==='ev'?`${PADN(P.sp)}會留下來，成為你的靈寵。`:P.ctx==='wolf'?'狼崽會住進洞府。':P.sp==='icejiao'?'冰蛟蛋會立刻孵化。':'靈獸蛋會立刻孵化。';
    modal(`<h3>放生${petN(p)}</h3><p>${petN(p)}已經陪了你 ${Math.floor(p.age/12)} 年，忠誠 ${p.loy}。放生後契約解除，牠會回到山林，不會再回來當你的靈寵。</p><p class="small">心境−${loss}、因果+1。忠誠 50 以上的靈寵，多年後可能在歷練中回來報恩。</p><p class="small"><span class="gold">放生後，${keep}</span></p><div class="row"><button data-m="padok" data-id="${u}">確定放生</button><button class="go" data-m="padback">再想想</button></div>`)},
  padok:u=>{if(!S.padPend)return;petFree(u);padFinish()},
  padback:()=>padPromptModal(),
  padno:()=>{const P=S.padPend;if(P?.ctx==='ev')petRemember(P.sp);S.padPend=null;save();if(P&&P.ctx==='ev'){modal(`<h3>${padTitle(P)}</h3><p>你朝牠揮了揮手。牠站了很久，最後轉身鑽進了林子。</p><div class="row"><button class="go" data-m="close">關閉</button></div>`)}else{dfTab='pet';dfModal()}},
  padpet:()=>{dfTab='pet';dfModal()}
});
{const d0=dfModal;dfModal=function(){d0();if(dfTab==='pet'&&S.padPend&&S.padPend.ctx==='ev'){const p=$('card').querySelector('p.small');p&&p.insertAdjacentHTML('afterend',`<div class="pick"><button data-m="padback"><b>${padTitle(S.padPend)}</b><small>洞府已滿，選擇要不要放生一隻</small></button></div>`)}}}
