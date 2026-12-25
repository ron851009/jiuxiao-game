function jiuyouFinaleModal(){
  if(!jyFinaleReady()){questModal('jiuyou');return}
  modal(`<h3>九幽終局</h3>
    <p>北境天穹裂開萬丈黑淵，三道上古線索在你識海共鳴，【界心鑰】綻放出耀眼星輝。九幽之門就在眼前——你已修至${rn(6)}，這一念，將決定此界三千年的命運。</p>
    <div class="mq-list">${JIUYOU_ENDINGS.filter(e=>!e.z).map(e=>{
      const ok=e.ok();
      return `<div class="mq-item ${ok?'claim':'done'}">
        <div class="mq-hd"><b>${e.n}</b><span class="mq-st">${ok?'可選擇':'條件未滿'}</span></div>
        <div class="mq-d">${e.cond}</div>
        ${ok?`<button type="button" class="mq-btn" data-m="jyend" data-id="${e.id}">以此道破局</button>`:''}
      </div>`;
    }).join('')}</div>
    <div class="row"><button data-m="mqtab" data-id="jiuyou">稍後再決</button></div>`,'big gold');
}
