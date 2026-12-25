let btMsg='';
function btPrepItems(){
  const list=[];
  const addRow=(id,title,desc,btnTxt,canUseNow,tag='')=>list.push({id,title,desc,btnTxt,canUseNow,tag});
  // 1. 清心丹（全境界通用）
  if(S.qx||has('calm')){
    const qk=pqBestKey('calm'),m=PQM[pqGrade(qk)],cnt=pqCount('calm');
    if(S.qx)addRow('calm','清心丹',`已服用（突破 +${Math.round(8*S.qx)}%${S.realm===3?`、心魔關 +${Math.round(10*S.qx)}%`:''}、心魔影響減半、反噬大降）`,'已服用',false);
    else addRow('calm',`${ITEMS[qk].n} ×${cnt}`,`突破成功率 +${Math.round(8*m)}%${S.realm===3?`、心魔關 +${Math.round(10*m)}%`:''}、心魔影響減半、反噬大降`,'服用',true);
  }
  // 2. 築基丹（煉氣衝築基）
  if(S.realm===1&&has('zjd')){
    const qk=pqBestKey('zjd'),m=PQM[pqGrade(qk)],cnt=pqCount('zjd'),n=S.zjdN||0;
    const rawV=[20,10,5].map(v=>Math.round(v*m))[n]||0,rem=Math.max(0,40-(S.ins||0));
    if(rawV<=0)addRow('zjd',`${ITEMS[qk].n} ×${cnt}`,'本次衝關已服滿 3 顆，藥力飽和（再服無效）','已飽和',false);
    else if(rem<=0)addRow('zjd',`${ITEMS[qk].n} ×${cnt}`,'心有所悟已達上限 40%，無需再服','已達上限',false);
    else addRow('zjd',`${ITEMS[qk].n} ×${cnt}`,`本次服用突破 +${Math.min(rawV,rem)}%${n?`（第 ${n+1} 顆，藥力遞減）`:''}${rawV>rem?'（受 40% 上限限制）':''}`,'服用',true);
  }
  // 3. 降塵丹（築基衝金丹）
  if(S.realm===2&&has('jcd')){
    const qk=pqBestKey('jcd'),m=PQM[pqGrade(qk)],cnt=pqCount('jcd'),v=Math.round(15*m),rem=Math.max(0,40-(S.ins||0));
    if(rem<=0&&S.jcd)addRow('jcd',`${ITEMS[qk].n} ×${cnt}`,rx('心有所悟已達上限 40% 且金丹品質加成已生效'),'已達上限',false);
    else addRow('jcd',`${ITEMS[qk].n} ×${cnt}`,`${rx('結丹')}成功率 +${Math.min(v,rem)}%${!S.jcd?rx('、金丹品質提升'):'（品質加成已生效）'}`,'服用',true);
  }
  // 4. 定魂丹 & 定魂符（金丹衝元嬰・心魔關）
  if(S.realm===3&&has('dhd')){
    const qk=pqBestKey('dhd'),m=PQM[pqGrade(qk)],cnt=pqCount('dhd'),v=Math.round(15*m),dc=demonChance();
    if(dc>=95)addRow('dhd',`${ITEMS[qk].n} ×${cnt}`,'心魔關成功率已達上限 95%，無需再服','已達上限',false);
    else addRow('dhd',`${ITEMS[qk].n} ×${cnt}`,`衝擊${rn(4)}心魔關成功率 +${v}%`,'服用',true);
  }
  if(S.realm===3&&has('dhf')){
    const qk=pqBestKey('dhf'),g=pqGrade(qk),cnt=pqCount('dhf'),v=[10,15,20][g-1]||15,dc=demonChance();
    if(dc>=95)addRow('dhf',`${ITEMS[qk].n} ×${cnt}`,'心魔關成功率已達上限 95%，無需再祭','已達上限',false);
    else addRow('dhf',`${ITEMS[qk].n} ×${cnt}`,`衝擊${rn(4)}心魔關成功率 +${v}%`,'祭用',true);
  }
  // 5. 帶傷時提示回春丹（傷勢會扣突破率 -10%）
  if(hurt()&&has('heal')){
    const qk=pqBestKey('heal'),mo={1:4,2:6,3:8,4:12}[pqGrade(qk)]||6,cnt=pqCount('heal');
    addRow('heal',`${ITEMS[qk].n} ×${cnt}`,`傷勢減少 ${mo} 個月（尚需 ${S.inj} 個月；傷癒可免突破 −10%）`,'服用',true);
  }
  // 6. 心境未滿 100 時提示心境補給（每 +2 心境 → 突破率 +1%）
  const xjR=Math.round(S.xj);
  if(xjR<100){
    if(has('qx')){
      const qk=pqBestKey('qx'),v=[8,12,16][pqGrade(qk)-1]||12,cnt=pqCount('qx');
      addRow('qx',`${ITEMS[qk].n} ×${cnt}`,`心境 +${Math.min(v,100-xjR)}（目前 ${xjR}/100，提升突破成功率）`,'使用',true);
    }
    if(has('honey')){
      const cnt=S.bag.honey||0;
      addRow('honey',`靈蜂蜜 ×${cnt}`,`心境 +${Math.min(8,100-xjR)}（目前 ${xjR}/100，提升突破成功率）`,'服用',true);
    }
  }
  return list;
}
