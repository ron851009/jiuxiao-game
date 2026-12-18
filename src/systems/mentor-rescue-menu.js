function openMasterCrisis(){
  const mc=masterCrisis();if(!mc)return orgModal();
  const id=masterId(),nm=NPC[id]?.n||'師尊',cfg=MASTER_CRISIS[mc.sid]||MASTER_CRISIS.qingyun;
  const leftM=Math.max(1,mc.dl-S.m),itemN=ITEMS[cfg.item]?.n||cfg.item;
  const moRate=Math.round(clamp(35+alchLv()*10+(S.wx||5)*3+(S.stones>=500?15:0)-(cfg.evil?15:0),25,92));
  const itemRate=Math.round(clamp((cfg.evil?70:90)+alchLv()*3,50,98));
  const ch=[];
  if(cfg.evil){
    ch.push({t:()=>`獨自殺入重圍（邪宗死戰・勝算${odds(lvl()+2,cfg.el)}%）`,r:()=>{
      if(!passMonth())return '';
      if(fight(lvl()+2,cfg.el))return masterCrisisWin(id,`你硬生生從絕境中殺出一條血路，將${cfg.foe}斬於當場！`);
      wound(10);if(mc.sid==='shihun'){S.demon=(S.demon||0)+1;S.xj=Math.max(0,S.xj-10)}
      return `你力戰不敵，重傷退走。${mc.sid==='shihun'?'魂海怨氣侵入道心（心魔+1、心境−10）。':''}\n`+masterCrisisFail(id,'救援戰敗');
    }});
    if(S.stones>=800){
      ch.push({t:()=>`砸800靈石收買教眾開路（勝算${odds(lvl()+1,cfg.el)}%）`,r:()=>{
        if(!passMonth())return '';S.stones-=800;
        if(fight(lvl()+1,cfg.el))return masterCrisisWin(id,`重賞之下必有勇夫，教眾替你擋住外圍殺招，你趁勢擊潰${cfg.foe}！`);
        wound(8);return `收買來的教眾見勢不妙一哄而散，你孤掌難鳴。\n`+masterCrisisFail(id,'救援戰敗');
      }});
    }
  }else{
    ch.push({t:()=>`與${cfg.ally}聯手破局（勝算${odds(lvl()+1,cfg.el)}%）`,ally:{n:cfg.ally,v:'出手相助，一掌拍向'},r:()=>{
      if(!passMonth())return '';
      if(fight(lvl()+1,cfg.el))return masterCrisisWin(id,allyHit?`你與${cfg.ally}前後夾擊，順利擊潰${cfg.foe}，保住了師尊性命！`:`你搶在${cfg.ally}之前擊潰${cfg.foe}，${cfg.ally}護住師尊心脈，保住了師尊性命！`);
      wound(8);return `你與${cfg.ally}終究不敵${cfg.foe}，被迫重傷退回。\n`+masterCrisisFail(id,'救援戰敗');
    }});
  }
  if(has(cfg.item)){
    ch.push({t:`獻上${itemN}急救（把握${itemRate}%）`,r:()=>{
      if(!passMonth())return '';take(cfg.item);
      if(chk(itemRate))return masterCrisisWin(id,`${itemN}的靈力及時穩住了師尊氣機，硬生生將他從鬼門關拉了回來！`);
      return `${itemN}藥力雖猛，卻仍慢了一步，沒能壓住反噬。\n`+masterCrisisFail(id,'靈藥難救');
    }});
  }
  ch.push({t:`耗時一月求見怪丹師「莫三爐」（把握${moRate}%${S.stones>=500?'・花500靈石':''}）`,r:()=>{
    if(!passMonth())return '';const paid=S.stones>=500;if(paid)S.stones-=500;
    if(chk(moRate))return masterCrisisWin(id,`脾氣古怪的散修丹師莫三爐見你${paid?'出手闊綽又':''}誠意十足，破例開爐煉出一枚續命奇丹，總算穩住了師尊生機！`);
    return `莫三爐冷哼一聲閉門不見，等你空手趕回時已錯過最佳時機。\n`+masterCrisisFail(id,'求醫未果');
  }});
  ch.push({t:'燃燒三成修為、負重傷強行渡氣續命（必定保住師尊・重傷12月・心境−10）',r:()=>{
    if(!passMonth())return '';
    S.xw=Math.floor((S.xw||0)*.7);S.inj=(S.inj||0)+12;S.xj=Math.max(0,S.xj-10);
    return masterCrisisWin(id,`你明知代價慘重，仍毫不猶豫燃燒三成本源修為強行渡氣，硬生生替師尊續住了最後一口生機！你經脈受創（傷勢+12個月、修為散失三成、心境−10）。`);
  }});
  ch.push({t:'暫且退回籌備物資（限期內可再來）',r:()=>`你決定先去籌備${itemN}或提升實力再來救援（尚餘 ${leftM} 個月）。`});
  ch.push({t:'依師尊臨危之意，棄師保宗（放棄救援）',r:()=>masterCrisisFail(id,'遵師遺願')});
  showEvent({id:'org',n:`【緊急】師尊死劫・${nm}`,org:1},{noDun:1,foe:cfg.foe,el:cfg.el,t:`${cfg.desc}\n（限期尚餘 ${leftM} 個月・本宗對應靈藥：${itemN}）`,ch});
}
