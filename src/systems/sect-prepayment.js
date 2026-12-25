/* V17.6.22：預繳逐年記金額（前三年半價、之後原價），年底結算照逐年金額抵扣；核心以上免繳的年底不會用掉預繳 */
const preList=()=>{duesLedger();return S.org?.preL||[]};
const preTotal=()=>preList().reduce((a,b)=>a+b,0);
const baoAmts=y=>duesAmts(y);
const baoCan=y=>{const A=baoAmts(y);if(A.length<y)return false;const need=A.reduce((a,b)=>a+b,0),c=S.org.c||0;return c+Math.floor((S.stones||0)/DUES_ST)>=need};
const baoSplit=y=>{const need=baoAmts(y).reduce((a,b)=>a+b,0),c=S.org.c||0,uc=Math.min(c,need);return {uc,us:(need-uc)*DUES_ST,sc:need-uc,need}};
/* 只用貢獻（不動靈石）最多能預繳幾年 */
const baoMaxC=cap=>{let y=0,sum=0;const A=baoAmts(cap);for(const a of A){if(sum+a>(S.org.c||0))break;sum+=a;y++}return y};
const baoMaxCS=cap=>{let y=0,sum=0;const A=baoAmts(cap),b=(S.org.c||0)+Math.floor((S.stones||0)/DUES_ST);for(const a of A){if(sum+a>b)break;sum+=a;y++}return y};
function baoBuy(y,stones){const Z=duesSlots(y);if(Z.length<y)return false;const sp=baoSplit(y);if(!stones&&sp.us>0)return false;if((S.org.c||0)<sp.uc||(S.stones||0)<sp.us)return false;
  /* 先用貢獻、不夠才用靈石；每一筆各自記住用靈石補了幾點 */
  let rc=sp.uc;const N=Z.map(z=>{const c=Math.min(z.a,rc);rc-=c;return {e:z.e,a:z.a,s:z.a-c}});
  const L=S.org.preE.map((e,i)=>({e,a:S.org.preL[i],s:S.org.preS[i]||0})).concat(N).sort((a,b)=>a.e-b.e);
  S.org.preE=L.map(x=>x.e);S.org.preL=L.map(x=>x.a);S.org.preS=L.map(x=>x.s);S.org.preSt=S.org.preS.reduce((x,y)=>x+y,0);
  S.org.c-=sp.uc;S.stones-=sp.us;S.org.pre=L.length;S.org.preQ=Z[Z.length-1].a;return sp}
function baoRefund(){if(!S.org?.pre)return '';duesLedger();const r=preTotal(),sc=(S.org.preS||[]).reduce((x,y)=>x+y,0),cc=r-sc;S.org.c+=cc;S.stones=(S.stones||0)+sc*DUES_ST;S.org.pre=0;S.org.preSt=0;S.org.preL=[];S.org.preE=[];S.org.preS=[];return `退回${cc?cc+'貢獻':''}${cc&&sc?'、':''}${sc?sc*DUES_ST+'靈石':''}`}
/* 逐年金額寫成「50×2＋100×8＝500」 */
function amtTxt(A){const g=[];for(const a of A){const l=g[g.length-1];if(l&&l[0]===a)l[1]++;else g.push([a,1])}const sum=A.reduce((x,y)=>x+y,0);return g.length===1?`每年 ${g[0][0]}，共 ${sum}`:`${g.map(([a,n])=>n>1?`${a}×${n}`:a).join('＋')}＝${sum}`}
function baoModal(){
  if(!inSect()||S.org.guest)return;const q=quota(),c=S.org.c,free=S.org.r>=2;
  const preTxt=S.org.pre?`<br>目前已預繳 ${S.org.pre} 年（${amtTxt(preList())}）${duesCovered()?'，<b>今年已由預繳涵蓋</b>':''}。`:'';
  const noteTxt=free?'<br><span class="gold">核心弟子以上免繳年貢</span>：免繳的年底不會用掉預繳，想拿回來就按「取消報備」。'
    :`<br>${duesHalf(duesNextE())||duesHalf(duesNextE()+24)?'新弟子前三個要繳的年底半價，預繳時逐年照實際金額算。':''}${S.org.r===1?'<span class="warn">注意：今年已繳的年貢，年底前升為核心弟子也不退；預繳的未來年份則可以取消退回。</span>':''}`;
  modal(`<h3>執事堂・閉關報備</h3><p>${rn(2)}以上的修士，一閉關往往就是幾十上百年。到執事堂報備，一次預繳多年的年貢，期間年底結算自動抵扣，執事堂也不會傳訊叫醒你。</p><p class="small">今年應繳 ${q}・貢獻帳上 <b class="gold">${c}</b>${preTxt}${noteTxt}<br>貢獻不夠的部分可以用靈石補（每 1 點貢獻 = ${DUES_ST} 靈石），目前靈石 ${S.stones||0}。<br>預繳期間就算晉升、年貢變多，也照原本的數字抵扣。九幽魔潮這類大事，仍然會把你驚醒。</p>
  <div class="pick">${free?'':[10,30,50,100].map(y=>{const A=baoAmts(y),sp=baoSplit(y);return `<button data-m="obaoy" data-id="${y}" ${baoCan(y)?'':'disabled'}><b>報備 ${y} 年</b><small>預繳 ${amtTxt(A)} 貢獻${sp.us?`（貢獻 ${sp.uc}＋靈石 ${sp.us}）`:''}</small></button>`}).join('')}${S.org.pre?`<button data-m="obaox"><b>取消報備</b><small>退回剩下 ${S.org.pre} 年的年貢共 ${preTotal()}（用靈石補的部分退回靈石）</small></button>`:''}</div>
  <div class="row"><button class="go" data-m="obaob">返回</button></div>`);
}
Object.assign(OH,{
  obao:()=>baoModal(),
  obaoy:y=>{y=+y;if(!inSect()||S.realm<2||S.org.r>=2)return;if(!baoCan(y))return;const A=baoAmts(y),sp=baoBuy(y,true);if(!sp)return;log(`到執事堂報備閉關，預繳${y}年年貢（${amtTxt(A)}）${sp.us?`（貢獻${sp.uc}、靈石${sp.us}）`:''}。`,'dim');save();render();orgModal()},
  obaox:()=>{if(!S.org?.pre)return;const t=baoRefund();log(`取消閉關報備，${t}。`,'dim');save();render();orgModal()},
  obaob:()=>orgModal()
});
