const SSHOP=[{k:'pei',c:110,r:0},{k:'zjd',c:150,r:0},{k:'heal',c:35,r:0},{k:'jcd',c:500,r:1},{k:'meteor',c:120,r:1},{gf:'qingyun',c:600,r:1},{art:['jian',2,1,'',['攻']],c:400,r:1},{k:'nyd',c:400,r:2},{k:'dhd',c:1350,r:2},{k:'star',c:250,r:2},{art:['jia',3,1,'',['守','土']],c:1200,r:2},{k:'yyd',c:1500,r:3},{k:'fruit',c:2000,r:3}];
const ASHOP=[{k:'qi',c:25},{k:'pei',c:120},{k:'calm',c:60},{k:'fz2',c:30},{k:'ink',c:5},{k:'fz3',c:200},{k:'copper',c:50},{k:'meteor',c:150},{gf:'tianyan',c:500},{k:'jcd',c:550},{k:'dhd',c:1450}];
const UPJ=['herb','honey','ginseng','lingzhi','lotus','star','core1','core2','core3','core4','dscale','iron','copper','meteor','leimu'];
// 四階妖丹照三階的三倍、龍鱗碎片五倍收
const upVal=id=>({core4:3,dscale:5}[id]||0)*Math.round(ITEMS.core3.sell*.5)||Math.max(1,Math.round(ITEMS[id].sell*.5));
// 各宗門都能換星辰砂（不限量）；四階妖丹每月限 2 顆
const SEX4={k:'core4',c:900,r:2,lim:2};
const unfilteredExchange=()=>{if(inAcad())return ASHOP;const L=sid0()!=='qingyun'?sectShop(sid0()):SSHOP;return [...L,...(L.some(x=>x.k==='star')?[]:[{k:'star',c:250,r:2}]),SEX4]};
const shopList=()=>unfilteredExchange().flatMap(x=>{
  if(!onEarth())return [x];
  if(x.gf&&GF[x.gf].gr>3||x.art&&x.art[1]>3)return [];
  return [x.k&&earthRank(x.k)>3?{...x,k:earthKey(x.k),c:x.k==='core4'?300:x.c}:x]
});
const shopLeft=x=>x.lim?x.lim-(S.org.lm?.m===S.m?S.org.lm.n:0):1;
const shopRank=x=>inSect()&&!S.org.guest&&(x.r||0)>S.org.r;
// 文字用全名；卡片用階級標籤
function shopCard(x){return x.k?itCard(x.k):x.gf?gfCard(x.gf):artCard(mkArt(...x.art))}
function shopName(x){if(x.k)return ITEMS[x.k].n;if(x.gf)return `${GRADE[GF[x.gf].gr]}階《${GF[x.gf].n}》`;const a=mkArt(...x.art);return `${artTag(a)}「${a.n}」`}
function shopDesc(x){if(x.k)return ITEMS[x.k].d;if(x.gf)return gfInfo(x.gf);const a=mkArt(...x.art);return artSub(a)+effText(a)}
function obuy(i){
  const x=shopList()[i];if(!x||!S.org||S.org.c<x.c||shopRank(x)||shopLeft(x)<1)return;
  if(x.gf&&S.gfs.includes(x.gf))return;
  S.org.c-=x.c;if(x.lim)S.org.lm={m:S.m,n:x.lim-shopLeft(x)+1};
  if(x.k)give(x.k);else if(x.gf)learnGf(x.gf);else S.arts.push(mkArt(...x.art));
  log(`以${x.c}${orgCur()}換得${shopName(x)}。`,'dim');
}
/* V17.6.17：貢獻堂分頁＋只看換得起，功法一行、點詳情展開 */
let exTab='',exAff=true,exOpen=-1;
const EXCATS=[['pill','丹藥'],['mat','材料'],['gf','功法'],['art','法寶']];
const exCat=x=>x.gf?'gf':x.art?'art':bagCat(x.k)==='pills'?'pill':'mat';
const exOk=x=>!shopRank(x)&&shopLeft(x)>0&&S.org.c>=x.c&&!(x.gf&&S.gfs.includes(x.gf));
function exShort(x){const g=GF[x.gf];return `${GFK.map(([k,n])=>`${n}${g[k]>=0?'+':''}${g[k]}%`).join('・')}${g.el?`・${g.el}屬性`:''}`}
function shopModal2(){
  const L=shopList(),cur=orgCur(),cats=EXCATS.filter(([k])=>L.some(x=>exCat(x)===k));
  if(!cats.some(([k])=>k===exTab))exTab=(cats.find(([k])=>L.some(x=>exCat(x)===k&&exOk(x)))||cats[0]||['pill'])[0];
  const rows=L.map((x,i)=>({x,i})).filter(({x})=>exCat(x)===exTab&&(!exAff||exOk(x)));
  const hid=L.filter(x=>exCat(x)===exTab).length-rows.length;
  modal(`<h3>${inAcad()?'院值殿':'貢獻堂'}</h3><p>${cur} <b class="gold">${S.org.c}</b>${quota()?`　<span class="small">（今年年貢${duesLeft()?duesTxt():'已繳清'}）</span>`:''}</p>
  <div class="seg ex-tabs">${cats.map(([k,n])=>`<button data-m="extab" data-id="${k}" class="${k===exTab?'on':''}">${n}<small>${L.filter(x=>exCat(x)===k&&(!exAff||exOk(x))).length}</small></button>`).join('')}</div>
  <button type="button" class="ex-aff" data-m="exaff" aria-pressed="${exAff}"><i>${exAff?'✓':''}</i>只看換得起的</button>
  ${rows.length?`<ul class="items">${rows.map(({x,i})=>{const lock=shopRank(x),own=x.gf&&S.gfs.includes(x.gf),open=x.gf&&exOpen===i;return `<li><div><b>${shopCard(x)}</b><span class="sub">${x.c} ${cur}</span><small>${lock?`<span class="warn">需${SRANK[x.r]}以上</span>・`:''}${x.lim?`<span class="${shopLeft(x)?'':'warn'}">${shopLeft(x)?`本月還可換 ${shopLeft(x)} 顆`:'本月已換完，下個月補'}</span>・`:x.k==='star'?'<span class="gtxt">不限量</span>・':''}${x.gf?(open?shopDesc(x):exShort(x)):shopDesc(x)}${x.gf?`<br><button type="button" class="ex-det" data-m="exdet" data-id="${i}">${open?'收起 ▾':'詳情 ▸'}</button>`:''}</small></div>${own?'<em>已學會</em>':`<button data-m="obuy" data-i="${i}" ${!lock&&S.org.c>=x.c&&shopLeft(x)>0?'':'disabled'}>兌換</button>`}</li>`}).join('')}</ul>`:`<p class="empty">這一類目前沒有換得起的。</p>`}
  ${exAff&&hid>0?`<p class="small">還有 ${hid} 件${cur}不夠或職位未到，取消「只看換得起的」就看得到。</p>`:''}
  <div class="row"><button data-m="org">返回</button><button class="go" data-m="close">關閉</button></div>`);
}
function turnModal(){
  const ids=UPJ.filter(id=>has(id)),no=UPJ.filter(id=>!has(id));
  modal(`<h3>上繳所得</h3><p class="small">把歷練得來的材料上繳${inAcad()?'書院':'宗門'}，換取${orgCur()}。不耗時間。</p><p>${orgCur()} <b class="gold">${S.org.c}</b></p>
  ${ids.length?`<ul class="items">${ids.map(id=>`<li><div><b>${itCard(id)}</b><span class="sub">持有 ×${S.bag[id]}・每個換 ${upVal(id)} ${orgCur()}</span></div><button data-m="oti" data-id="${id}">上繳一個</button></li>`).join('')}</ul>`:'<p class="empty">身上沒有可以上繳的材料。</p>'}
  ${no.length?`<h4>也收這些</h4><ul class="items up-dir">${no.map(id=>`<li><div><b>${itCard(id)}</b><span class="sub">每個換 ${upVal(id)} ${orgCur()}</span></div><em>沒有</em></li>`).join('')}</ul>`:''}
  <div class="row"><button data-m="org">返回</button><button class="go" data-m="close">關閉</button></div>`);
}
