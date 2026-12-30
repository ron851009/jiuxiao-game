/* V17.6.18：賣物清單固定排序，賣完的列留著顯示「已賣完」，離開賣物頁才消失 */
var sellKeep=null,bkKeep=null;
function keepSellList(keep){const now=Object.keys(S.bag).filter(id=>ITEMS[id]&&ITEMS[id].sell&&(S.bag[id]||0)>0);const ci=id=>BAG_CATS.findIndex(c=>c[0]===bagCat(id));
  if(!keep)keep=now.slice().sort((a,b)=>ci(a)-ci(b));else for(const id of now)if(!keep.includes(id))keep.push(id);return keep}
function shopModal(){
  const sells=Object.keys(S.bag).filter(id=>ITEMS[id]&&ITEMS[id].sell);
  const tabs=`<div class="tabs">${[['buy','買物'],['sell','賣物'],['dai','代煉'],['auc','拍賣'],['black','黑市']].map(([k,n])=>`<button data-m="stab" data-id="${k}" class="${shopTab===k?'on':''}">${n}</button>`).join('')}</div>`;
  if(shopTab==='sell'){
    const arts=S.arts.filter(a=>!a.natal&&!a.dragon&&!a.xs&&!Object.values(S.eq).includes(a.u));
    modal(`<h3>清河坊市</h3>${tabs}<p>身上靈石 <b class="gold">${fmtStones(S.stones)}</b>。賣東西不耗時間。</p>
    <h4>收購物品</h4>${(sellKeep=keepSellList(sellKeep)).length?`<ul class="items">${sellKeep.map(id=>{const n=S.bag[id]||0;return n>0?`<li><div><b>${itCard(id)}</b><span class="sub">持有 ×${n}・每個 ${sellP(id)} 靈石</span></div><button data-m="sell" data-id="${id}">賣一個</button></li>`:`<li class="sold"><div><b>${itCard(id)}</b><span class="sub">已賣完</span></div><button disabled>已賣完</button></li>`}).join('')}</ul>`:'<p class="empty">沒有可出售的物品。</p>'}
    <h4>收購法寶</h4><p class="small">價格看品階、品質、強化、耐久與靈紋；古寶三倍價。裝備中與本命法寶不能賣。</p>${arts.length?`<ul class="items">${arts.map(a=>`<li><div><b>${artCard(a)}</b><span class="sub">賣價 ${artPrice(a)} 靈石</span><small>${artSub(a)}${effText(a)}・${enhTxt(a)}</small></div><button data-m="sellart" data-id="${a.u}">賣出</button></li>`).join('')}</ul>`:'<p class="empty">沒有可出售的法寶。</p>'}
    <div class="row"><button class="go" data-m="close">離開坊市</button></div>`);
    return;
  }
  const openShops=$('modal').open?new Set([...$('card').querySelectorAll('.shop-buy details[open]')].map(d=>d.dataset.shop)):new Set();
  const shopSection=(id,title,items)=>`<details data-shop="${id}" ${openShops.has(id)?'open':''}><summary>${title}<small>${(items.match(/<li>/g)||[]).length} 種・點開購買</small></summary><ul class="items">${items}</ul></details>`;
  modal(`<h3>清河坊市</h3>${tabs}<p>身上靈石 <b class="gold">${fmtStones(S.stones)}</b>。逛坊市不耗時間。</p>
  <div class="shop-buy">
    ${(()=>{
      const buyRow=(id,up,limLeft,isM,descHtml,singleOnly=false)=>{
        const it=ITEMS[id],capLim=limLeft===Infinity?99:Math.max(0,limLeft),maxQ=singleOnly?1:Math.min(capLim,Math.max(1,Math.floor(S.stones/Math.max(1,up))));
        const can=S.stones>=up&&limLeft>0;
        const q=singleOnly||!can?1:clamp(shopQty[id]||1,1,maxQ);
        shopQty[id]=q;
        const pTxt=q>1?`${up*q}靈石（${q}${itemUnit(id)}）`:`${up}靈石`;
        const act=singleOnly?`<button data-m="${isM?'mbuy':'buy'}" data-id="${id}" data-i="1" ${can?'':'disabled'}>購買</button>`:`<span class="qty-act"><span class="qty-box"><button data-m="sqty" data-id="${id}" data-i="-1" ${q<=1?'disabled':''}>−</button><span class="qty-n">${q}</span><button data-m="sqty" data-id="${id}" data-i="1" ${!can||q>=maxQ||S.stones<up*(q+1)?'disabled':''}>＋</button></span><button data-m="${isM?'mbuy':'buy'}" data-id="${id}" data-i="${q}" ${can?'':'disabled'}>購買</button></span>`;
        return `<li><div><b>${itCard(id)}</b><span class="sub">${pTxt}</span><small>${descHtml}</small></div>${act}</li>`;
      };
      return shopSection('pills','丹鋪',SHOP.filter(id=>!onEarth()||!(earthRank(id)>3)).map(id=>buyRow(id,price(id),Infinity,false,ITEMS[id].d)).join(''))
        +shopSection('herbs','藥材行',MSHOP.filter(x=>!FSHOP.includes(x)&&!QSHOP.includes(x)).map(x=>{const l=mleft(x);return buyRow(x.id,mprice(x),l,true,x.lim?(l>0?`稀缺，今年還剩${l}份`:'今年已售罄，明年補貨'):`身上有${S.bag[x.id]||0}`)}).join(''))
        +shopSection('talismans','符鋪',FSHOP.filter(x=>!(x.id==='fbook'&&S.tal.book)).map(x=>{const l=mleft(x);return buyRow(x.id,mprice(x),l,true,`${x.lim?(l>0?`今年還剩${l}份・`:'今年已售罄・'):''}${ITEMS[x.id].d}`,x.id==='fbook')}).join(''))
        +shopSection('gear','器鋪・書肆',QSHOP.map(x=>{const l=mleft(x);return buyRow(x.id,mprice(x),l,true,`${x.lim?(l>0?`今年還剩${l}份・`:'今年已售罄・'):''}${ITEMS[x.id].d}`,x.id==='gfqy'||x.lim===1)}).join(''));
    })()}
  </div>
  <div class="row"><button class="go" data-m="close">離開坊市</button></div>`);
}
