const qOn=id=>(S.quests||[]).find(q=>q.id===id);
const qFree=id=>!qOn(id)&&!S.qdone[id];
function addQuest(id){const d=QDEF[id];S.quests.push({id,step:0,due:d.dur?S.m+d.dur:0});log(`接下支線「${d.n}」。`,'gold')}
function endQuest(id,ok){S.quests=S.quests.filter(q=>q.id!==id);S.qdone[id]=ok?1:-1}
function checkQuests(){
  for(const q of [...(S.quests||[])])if(q.due&&S.m>q.due){endQuest(q.id,false);log(`支線「${QDEF[q.id].n}」失敗：${QDEF[q.id].fail()}`,'red')}
}
