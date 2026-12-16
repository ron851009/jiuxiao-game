const SSHOP=[{k:'pei',c:110,r:0},{k:'zjd',c:150,r:0},{k:'heal',c:35,r:0},{k:'jcd',c:500,r:1},{k:'meteor',c:120,r:1},{gf:'qingyun',c:600,r:1},{art:['jian',2,1,'',['攻']],c:400,r:1},{k:'nyd',c:400,r:2},{k:'dhd',c:1350,r:2},{k:'star',c:250,r:2},{art:['jia',3,1,'',['守','土']],c:1200,r:2},{k:'yyd',c:1500,r:3},{k:'fruit',c:2000,r:3}];
const ASHOP=[{k:'qi',c:25},{k:'pei',c:120},{k:'calm',c:60},{k:'fz2',c:30},{k:'ink',c:5},{k:'fz3',c:200},{k:'copper',c:50},{k:'meteor',c:150},{gf:'tianyan',c:500},{k:'jcd',c:550},{k:'dhd',c:1450}];
const UPJ=['herb','honey','ginseng','lingzhi','lotus','star','core1','core2','core3','iron','copper','meteor','leimu'];
const upVal=id=>Math.max(1,Math.round(ITEMS[id].sell*.5));
const shopList=()=>inAcad()?ASHOP:(sid0()!=='qingyun'?sectShop(sid0()):SSHOP);
const shopRank=x=>inSect()&&!S.org.guest&&(x.r||0)>S.org.r;
function shopName(x){if(x.k)return `${gtag(x.k)}${ITEMS[x.k].n}`;if(x.gf)return `${GRADE[GF[x.gf].gr]}階《${GF[x.gf].n}》`;const a=mkArt(...x.art);return `${artTag(a)}「${a.n}」`}
function shopDesc(x){if(x.k)return ITEMS[x.k].d;if(x.gf)return gfInfo(x.gf);return effText(mkArt(...x.art))}
function obuy(i){
  const x=shopList()[i];if(!x||!S.org||S.org.c<x.c||shopRank(x))return;
  if(x.gf&&S.gfs.includes(x.gf))return;
  S.org.c-=x.c;
  if(x.k)give(x.k);else if(x.gf)learnGf(x.gf);else S.arts.push(mkArt(...x.art));
  log(`以${x.c}${orgCur()}換得${shopName(x)}。`,'dim');
}
function shopModal2(){
  const L=shopList(),cur=orgCur();
  modal(`<h3>${inAcad()?'院值殿':'貢獻堂'}</h3><p>${cur} <b class="gold">${S.org.c}</b>${quota()?`　<span class="small">（今年年貢還差 ${duesLeft()}）</span>`:''}</p>
  <ul class="items">${L.map((x,i)=>{const lock=shopRank(x),own=x.gf&&S.gfs.includes(x.gf);return `<li><div><b>${shopName(x)}</b><span class="sub">${x.c} ${cur}</span><small>${lock?`需${SRANK[x.r]}以上・`:''}${shopDesc(x)}</small></div>${own?'<em>已學會</em>':`<button data-m="obuy" data-i="${i}" ${!lock&&S.org.c>=x.c?'':'disabled'}>兌換</button>`}</li>`}).join('')}</ul>
  <div class="row"><button data-m="org">返回</button><button class="go" data-m="close">關閉</button></div>`);
}
function turnModal(){
  const ids=UPJ.filter(id=>has(id));
  modal(`<h3>上繳所得</h3><p class="small">把歷練得來的材料上繳${inAcad()?'書院':'宗門'}，換取${orgCur()}。不耗時間。</p><p>${orgCur()} <b class="gold">${S.org.c}</b></p>
  ${ids.length?`<ul class="items">${ids.map(id=>`<li><div><b>${ITEMS[id].n}</b><span class="sub">持有 ×${S.bag[id]}・每個換 ${upVal(id)} ${orgCur()}</span></div><button data-m="oti" data-id="${id}">上繳一個</button></li>`).join('')}</ul>`:'<p class="empty">身上沒有可以上繳的材料。</p>'}
  <div class="row"><button data-m="org">返回</button><button class="go" data-m="close">關閉</button></div>`);
}
