  race:id=>{
    if(!creating||id!=='ren')return;
    pickRace=id;draft.race=id;
    for(const button of $('raceSeg').querySelectorAll('button')){
      const selected=button.dataset.id===id;
      button.classList.toggle('on',selected);
      button.setAttribute('aria-pressed',String(selected));
      setRaceInfo(button,selected&&button.getAttribute('aria-expanded')==='false');
    }
    persistDraft();
  },
