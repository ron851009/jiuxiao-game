function questList(){
  const L=(S.quests||[]).map(q=>({id:q.id,n:QDEF[q.id].n,left:q.due?Math.max(0,q.due-S.m):null,...QGUIDE[q.id]}));
  const om=S.flags.oldman;
  if(om?.q===1)L.push({id:'lingzhi',n:'小蓮的火靈芝',left:Math.max(0,om.qm+24-S.m),giver:'採藥老人的孫女小蓮',why:'爺爺病重，大夫說只有黑霧山脈的火靈芝能救。',where:'黑霧山脈 → 百草谷',how:['火靈芝長在黑霧山脈，需煉氣期才能前往。','按「外出歷練」，選「黑霧山脈」，遇到「火鱗蜥守著火靈芝」時取得；斷橋對岸的崖壁也可能有。','取得後，到「百草谷」歷練，會遇到小蓮，選「將火靈芝交給小蓮」。'],prog:()=>has('lingzhi')?'已取得火靈芝，前往百草谷':'尚未取得火靈芝',reward:'老人康復，傳你祖傳藥圃（之後百草谷可反覆採收）；小蓮日後會教你丹道',fail:'老人病逝，小蓮送來一本手抄藥經'});
  if(S.flags.mo?.s===2)L.push({id:'leimu',n:'墨老的雷擊木',left:null,giver:'渡口的符師墨老',why:'他要一截雷擊木磨墨，才肯傳你真東西。',where:'下山遊歷・往北 → 往東',how:['按「下山遊歷」，選「往北・邊城荒村」，在古戰場邊遇到「被天雷劈焦的老槐」時截取雷擊木。','再按「下山遊歷」，選「往東・清河渡口」，遇到墨老時交給他。'],prog:()=>has('leimu')?'已取得雷擊木，前往渡口':'尚未取得雷擊木',reward:'雷、破兩道靈紋，掌心雷符與護身符符方',fail:'無期限'});
  return L;
}
let qView=null;
function questDetail(id){
  const q=questList().find(x=>x.id===id);if(!q){questModal();return}
  modal(`<h3>${q.n}</h3>
  <p class="small">委託人：${q.giver}</p><p>${q.why}</p>
  <h4>前往</h4><p><b class="gold">${q.where}</b></p>
  <h4>怎麼完成</h4><ol class="steps">${q.how.map(s=>`<li>${s}</li>`).join('')}</ol>
  <h4>目前進度</h4><p>${q.prog()}</p>
  <h4>獎勵</h4><p>${q.reward}</p>
  <h4>失敗後果</h4><p>${q.fail}</p>
  <div class="row"><button data-m="qlist">返回任務清單</button><button class="go" data-m="close">關閉</button></div>`);
}
