const baoCan=y=>{const q=quota(),c=S.org.c||0;return c+Math.floor((S.stones||0)/DUES_ST)>=q*y};
const baoSplit=y=>{const q=quota(),c=S.org.c||0,need=q*y,uc=Math.min(c,need);return {uc,us:(need-uc)*DUES_ST,sc:need-uc}};
function baoRefund(){if(!S.org?.pre)return '';const r=S.org.pre*S.org.preQ,sc=Math.min(S.org.preSt||0,r),cc=r-sc;S.org.c+=cc;S.stones=(S.stones||0)+sc*DUES_ST;S.org.pre=0;S.org.preSt=0;return `退回${cc?cc+'貢獻':''}${cc&&sc?'、':''}${sc?sc*DUES_ST+'靈石':''}`}
function baoModal(){
  if(!inSect()||S.org.guest)return;const q=quota(),c=S.org.c;
  modal(`<h3>執事堂・閉關報備</h3><p>築基以上的修士，一閉關往往就是幾十上百年。到執事堂報備，一次預繳多年的年貢，期間年底結算自動抵扣，執事堂也不會傳訊叫醒你。</p><p class="small">今年應繳 ${q}・貢獻帳上 <b class="gold">${c}</b>${S.org.pre?`<br>目前已預繳 ${S.org.pre} 年（每年 ${S.org.preQ}）。`:''}<br>貢獻不夠的部分可以用靈石補（每 1 點貢獻 = ${DUES_ST} 靈石），目前靈石 ${S.stones||0}。<br>預繳期間就算晉升、年貢變多，也照原本的數字抵扣。九幽魔潮這類大事，仍然會把你驚醒。</p>
  <div class="pick">${[10,30,50,100].map(y=>{const sp=baoSplit(y);return `<button data-m="obaoy" data-id="${y}" ${baoCan(y)?'':'disabled'}><b>報備 ${y} 年</b><small>預繳 ${q*y} 貢獻${sp.us?`（貢獻 ${sp.uc}＋靈石 ${sp.us}）`:''}</small></button>`}).join('')}${S.org.pre?`<button data-m="obaox"><b>取消報備</b><small>退回剩下 ${S.org.pre} 年的年貢（用靈石補的部分退回靈石）</small></button>`:''}</div>
  <div class="row"><button class="go" data-m="obaob">返回</button></div>`);
}
Object.assign(OH,{
  obao:()=>baoModal(),
  obaoy:y=>{y=+y;const q=quota();if(!inSect()||S.realm<2)return;if(S.org.pre&&S.org.preQ!==q)baoRefund();if(!baoCan(y))return;const sp=baoSplit(y);S.org.c-=sp.uc;S.stones-=sp.us;S.org.pre=(S.org.pre||0)+y;S.org.preQ=q;S.org.preSt=(S.org.preSt||0)+sp.sc;log(`到執事堂報備閉關，預繳${y}年年貢共${q*y}${sp.us?`（貢獻${sp.uc}、靈石${sp.us}）`:''}。`,'dim');save();render();orgModal()},
  obaox:()=>{if(!S.org?.pre)return;const t=baoRefund();log(`取消閉關報備，${t}。`,'dim');save();render();orgModal()},
  obaob:()=>orgModal()
});
