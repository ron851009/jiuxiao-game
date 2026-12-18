  if(m==='canwu'){canwu();if(!S.dead){save();render();gfModal()}}
  if(m==='evo'){evolve(i);save();render();gfModal()}
  if(m==='gfdet'){gfOpen=gfOpen===id?'':id;gfModal();return}
  if(m==='gfsw'){if(S.gfs.includes(id)){S.gf=id;log(`改修《${GF[id].n}》。`,'dim')}save();render();gfModal()}
