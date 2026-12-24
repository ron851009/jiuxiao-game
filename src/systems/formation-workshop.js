let zMsg='';
const matTxt=c=>matHtml(c);
const matOk=c=>Object.entries(c).every(([a,n])=>has(a,n));
const ZWORK_MAX=4;
const zWorkLeft=()=>{const z=zInit(),y=Math.floor((S.m||0)/12);return Math.max(0,ZWORK_MAX-(z.wy===y?(z.wc||0):0))};
const zhenOpenCats=new Set();
function zhenModal(){
  if($('modal').open&&$('card').querySelector('h3')?.textContent==='洞府陣房'){
    zhenOpenCats.clear();
    $('card').querySelectorAll('.zhen-cats details[open]').forEach(d=>zhenOpenCats.add(d.dataset.zhen));
  }
  const z=zInit(),l=zhenLv(),nx=ZLV[l+1],sid=inSect()?sid0():null,sz=sid&&SZ[sid];
  const arr=Object.entries(ZF).map(([k,f])=>{const cl=z.arr[k]||0,mx=cl>=f.max,kn=knowZ(k),lvOk=l>=f.need+cl,c=f.cost[cl],s=f.st[cl];
    return `<li><div><b>${tg(ZGR[k])}${f.n}</b>${(cl||!kn)?`<span class="sub">${[cl?`第${cl}層`:'',kn?'':'未學陣圖'].filter(Boolean).join('・')}</span>`:''}<small>${cl?`現在：${f.d(cl)}<br>`:''}${mx?'已到頂':`${cl?'下一層':'佈成後'}：${f.d(cl+1)}<br>需${ZT[f.need+cl]||'四品陣師'}${kn?`・成功率${zRate(cl)}%<br>材料：${matTxt(c)}・${stNeedHtml(s)}・耗時一個月`:''}`}</small></div>${mx||!kn?'':`<button data-m="zbuild" data-id="${k}" class="${lvOk&&S.stones>=s&&matOk(c)?'craft-ready':''}" ${lvOk&&S.stones>=s&&matOk(c)?'':'disabled'}>${cl?'升層':'佈陣'}</button>`}</li>`}).join('');
  const pans=PANS.map(k=>{const p=PAN[k],kn=knowZ(k),ok=l>=p.lv;return `<li><div><b>${itCard(k)}</b>${(has(k)||!kn)?`<span class="sub">${[has(k)?`持有 ×${S.bag[k]}`:'',kn?'':'未學陣圖'].filter(Boolean).join('・')}</span>`:''}<small>${ITEMS[k].d}${kn?`<br>需${ZT[p.lv]}・成功率${zRate(p.lv)}%・材料：${matTxt(p.mat)}・耗時十日`:''}</small></div>${kn?`<button data-m="zcraft" data-id="${k}" class="${ok&&matOk(p.mat)?'craft-ready':''}" ${ok&&matOk(p.mat)?'':'disabled'}>煉製</button>`:''}</li>`}).join('');
  const fix=has('canpan')?`<li><div><b>${tg(itGr('canpan'))}修復殘缺的陣盤</b><span class="sub">持有 ×${S.bag.canpan}</span><small>成功率${zRate(1)}%・材料：${matTxt({copper:1,ink:1})}・耗時十日。修好是一面隨機陣盤，三成機會順便看懂它的陣圖。${(S.tal?.ash||0)>0?`<br>亦可用「廢符灰燼×1 + 赤銅×1」代墨修復（成功率 ${Math.min(95,zRate(1)+5)}%，餘灰燼 ${S.tal.ash} 份）。`:''}</small></div><span class="btns"><button data-m="zfix" class="${matOk({copper:1,ink:1})?'craft-ready':''}" ${matOk({copper:1,ink:1})?'':'disabled'}>修復</button>${(S.tal?.ash||0)>0?`<button data-m="zfixash" class="${has('copper')?'craft-ready':''}" ${has('copper')?'':'disabled'}>灰燼代墨</button>`:''}</span></li>`:'';
  let sect='<p class="small">加入宗門後，可以承接陣務賺貢獻，也能學到各宗門的鎮宗陣法。</p>';
  if(S.org){
    const own=S.zhen.sz?`<p class="small">你的洞府佈著<b class="gold">${SZ[S.zhen.sz][0]}</b>：${SZ[S.zhen.sz][1]}。</p>`:'';
    let sc='';
    if(sz){const learned=(z.szl||[]).includes(sid),cost=600,okR=S.org.guest||S.org.r>=1;
      sc=`<li><div><b>${tg(3)}${sz[0]}</b><span class="sub">${SECTS[sid].n}鎮宗陣法</span><small>${sz[1]}（佈在你的洞府；洞府只能有一座宗門陣法，換佈會取代舊的）<br>${learned?`佈陣：需一品陣師・材料：${matTxt({meteor:2})}・${stNeedHtml(3000)}・耗時一個月・成功率${zRate(2)}%`:`學陣圖：需內門弟子以上、一品陣師・${cost} ${orgCur()}（帳上 ${S.org.c}）`}</small></div>${learned?(S.zhen.sz===sid?'<em>已佈下</em>':`<button data-m="szbuild" class="${l>=1&&S.stones>=3000&&has('meteor',2)?'craft-ready':''}" ${l>=1&&S.stones>=3000&&has('meteor',2)?'':'disabled'}>佈陣</button>`):`<button data-m="szlearn" class="${okR&&l>=1&&S.org.c>=cost?'craft-ready':''}" ${okR&&l>=1&&S.org.c>=cost?'':'disabled'}>學陣圖</button>`}</li>`}
    const zwL=zWorkLeft();
    sect=`${own}<ul class="items">${sc}<li><div><b>承接${inAcad()?'書院':'宗門'}陣務</b><small>修補大陣、值守傳送陣、替長老佈陣。耗時一個月，成功率${Math.min(95,zRate(0)+10)}%。可賺${orgCur()}和陣道經驗。<br>今年剩餘：<span class="${zwL?'':'need-miss'}">${zwL} / ${ZWORK_MAX} 次</span>（每年重置）</small></div><button data-m="zwork" class="${zwL?'craft-ready':''}" ${zwL?'':'disabled'}>${zwL?'承接':'今年已滿'}</button></li></ul>`;
  }
  const zSec=(k,title,inner)=>`<details data-zhen="${k}" ${zhenOpenCats.has(k)?'open':''}><summary>${title}</summary><div class="zhen-in">${inner}</div></details>`;
  modal(`<h3>洞府陣房</h3>${craftTabs('z')}<p>${ZT[l]}・陣道經驗 ${z.xp}${nx?` / ${nx}`:'（已至頂點）'}。陣道越高，能佈的陣越多、越穩。</p>${bar(nx?z.xp/nx*100:100,'xpb')}<p class="small">累積：陣圖 ${(z.tu||[]).length} / ${Object.keys(ZTU).length}${(z.szl||[]).length?`・鎮宗陣圖 ${z.szl.length} 張`:''}${hasT('zhenxin')?'・陣心天賦 +15%':''}</p>
  <div class="zhen-cats">
    ${zSec('arr','一、洞府大陣',`<p class="small">佈在洞府，長期生效；也會顯示在洞府經營。</p><ul class="items">${arr}</ul>`)}
    ${zSec('pan','二、戰鬥陣盤',`<p class="small">隨身攜帶，戰鬥中佈下，效果持續好幾回合；用一次就沒了。</p><ul class="items">${pans}${fix}</ul>`)}
    ${zSec('sect','三、宗門陣法',sect)}
    ${zSec('tu',`四、已學陣圖（${(z.tu||[]).length}/${Object.keys(ZTU).length}）`,`<p class="small">${z.tu.map(k=>ZTU[k]).join('、')}${(z.szl||[]).map(s=>'、'+SZ[s][0]).join('')}<br>其他陣圖可從陣譜（任務、機緣、坊市書肆、貢獻堂）、修復殘缺的陣盤、研讀陣道典籍取得。遺跡禁制也能用陣道破解。</p>`)}
  </div>
  <div class="row"><button class="go" data-m="close">出陣房</button></div>`);
}
buildZ=function(k){const z=zInit(),f=ZF[k],l=z.arr[k]||0;if(!knowZ(k)||l>=f.max||zhenLv()<f.need+l)return;const c=f.cost[l],s=f.st[l];if(S.stones<s||!matOk(c))return;S.stones-=s;for(const [a,n] of Object.entries(c))take(a,n);if(!passMonth())return;z.xp+=2;if(chk(zRate(l))){z.arr[k]=l+1;z.xp+=1;zMsg=`${f.n}${l?'升到第'+(l+1)+'層':'佈成'}！${f.d(l+1)}。`;const aw=awaken('zhenxin',.05,true);if(aw)zMsg+='\n'+aw}else zMsg='陣紋在最後一刻崩散了，材料盡毀。陣道經驗+2。'};
function craftPan(k){const p=PAN[k],z=zInit();if(!knowZ(k)||zhenLv()<p.lv||!matOk(p.mat))return;for(const [a,n] of Object.entries(p.mat))take(a,n);if(!passDays(10))return;z.xp+=1;if(chk(zRate(p.lv))){give(k);z.xp+=1;zMsg=`${ITEMS[k].n}煉成了。陣道經驗+2。`;const aw=awaken('zhenxin',.03,true);if(aw)zMsg+='\n'+aw}else zMsg='陣紋沒能閉合，陣盤裂成兩半。陣道經驗+1。'}
function fixPan(){if(!has('canpan')||!matOk({copper:1,ink:1}))return;take('canpan');take('copper');take('ink');if(!passDays(10))return;const z=zInit();z.xp+=1;if(chk(zRate(1))){const k=['zp1','zp1','zp2','zp3','zp3','zp4','zp5'][rnd(0,6)];give(k);z.xp+=1;zMsg=`斷掉的陣紋接上了——是一面${ITEMS[k].n}。陣道經驗+2。`;if(!knowZ(k)&&chk(30)){learnZ(k);zMsg+=`\n修復時你看懂了它的陣圖，學會了「${ZTU[k]}」。`}}else zMsg='陣盤在你手裡碎成了粉。陣道經驗+1。'}
function fixPanAsh(){if(!has('canpan')||!has('copper')||(S.tal?.ash||0)<1)return;take('canpan');take('copper');S.tal.ash--;if(!passDays(10))return;const z=zInit();z.xp+=1;if(chk(Math.min(95,zRate(1)+5))){const k=['zp1','zp1','zp2','zp3','zp3','zp4','zp5'][rnd(0,6)];give(k);z.xp+=1;zMsg=`以廢符灰燼代墨接續陣紋——是一面${ITEMS[k].n}！陣道經驗+2。`;if(!knowZ(k)&&chk(30)){learnZ(k);zMsg+=`\n修復時你看懂了它的陣圖，學會了「${ZTU[k]}」。`}}else zMsg='灰燼未能穩住靈紋，陣盤在你手裡碎成了粉。陣道經驗+1。'}
function szLearn(){const sid=sid0(),z=zInit();if(!inSect()||!SZ[sid]||!(S.org.guest||S.org.r>=1)||zhenLv()<1||S.org.c<600)return;S.org.c-=600;(z.szl??=[]).push(sid);z.xp+=2;zMsg=`陣堂長老把${SZ[sid][0]}的陣圖交給了你。陣道經驗+2。`}
function szBuild(){const sid=sid0(),z=zInit();if(!(z.szl||[]).includes(sid)||zhenLv()<1||S.stones<3000||!has('meteor',2))return;S.stones-=3000;take('meteor',2);if(!passMonth())return;z.xp+=2;if(chk(zRate(2))){z.sz=sid;z.xp+=2;zMsg=`${SZ[sid][0]}佈成了：${SZ[sid][1]}。陣道經驗+4。`}else zMsg='陣基沒能穩住，靈石和材料都耗掉了。陣道經驗+2。'}
const ZWK=['修補護山大陣的一處陣眼','值守宗門的傳送大陣','替閉關的長老佈置護法陣','清理演武場上殘留的陣紋','校準藏經閣的禁制'];
function zWork(){if(!S.org)return;const z=zInit(),y=Math.floor((S.m||0)/12);if(z.wy===y&&(z.wc||0)>=ZWORK_MAX){zMsg=`今年${inAcad()?'書院':'宗門'}陣務名額已滿（每年限 ${ZWORK_MAX} 次），明年再來。`;return}if(!passMonth())return;if(z.wy!==y){z.wy=y;z.wc=0}z.wc=(z.wc||0)+1;z.xp+=2;const t=inAcad()?'協助講師檢修書院的陣法':ZWK[rnd(0,ZWK.length-1)];if(chk(Math.min(95,zRate(0)+10))){z.xp+=1;zMsg=`你${t}，一個月下來，陣法運轉如初。${gain(10+zhenLv()*8)}陣道經驗+3。`}else zMsg=`你${t}，卻沒能完全修好。${gain(3)}陣道經驗+2。`;log(zMsg.split('\n')[0],'dim')}
