  if(m==='begin'){
    if(!creating)return;draft.name=$('nmIn').value.trim()||'無名';draft.sex=pickSex;S=draft;creating=false;
    if(inherit)log(`你常夢見一座洞府，夢裡的自己白髮蒼蒼，名叫${inherit.name||'某人'}。${inherit.k?`醒來時，${inherit.n}之中似有舊識。`:'醒來時，只留下些許模糊的記憶。'}`,'dim');
    S.race='ren';
    log(`${S.name}，${S.sex==='f'?'女':'男'}，${RACE[S.race][0]}，年方十六，身具${S.root.n}（${S.root.els}），自青石村入山修行。`,'gold');
    applyWorld();if(S.world)S.world.t0=S.m+24;
    if(!inherit&&(S.gen||1)<2)S.unl={};S.nq=1;S.needMode=1;(S.flags??={}).bakR=0;save();clearDraft();render();openModePick();
  }
