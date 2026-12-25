$('card')?.addEventListener('click', e => {
  const b = e.target.closest('button[data-m]');
  if (!b) return;
  const m = b.dataset.m;
  if (m === 'mode_select') {
    e.stopImmediatePropagation();
    modeSel = b.dataset.id;
    document.querySelectorAll('#card .fate-mode-btn[data-m="mode_select"]').forEach(el => {
      const on = el.dataset.id === modeSel;
      el.classList.toggle('sel', on);
      el.setAttribute('aria-pressed', String(on));
    });
    const ok = $('modeConfirmBtn');
    if (ok) ok.disabled = !modeSel;
  } else if (m === 'mode_confirm') {
    e.stopImmediatePropagation();
    if (!modeSel) return;
    if (modeSel === 'fate') {
      if (!FATE_OPEN) return;
      fateSelId = '';
      openFatePick();
    } else {
      fadeCloseModal(() => {
        S.fate = { id: 'free', done: true, mail: null, hist: [], nextDailyM: 9999999 };
        save(); render();
      });
    }
  } else if (m === 'mode_back') {
    e.stopImmediatePropagation();
    openModePick();
  } else if (m === 'fate_select') {
    e.stopImmediatePropagation();
    if (b.disabled) return;
    fateSelId = b.dataset.id;
    document.querySelectorAll('#card .fate-opt[data-m="fate_select"]').forEach(el => {
      const on = el.dataset.id === fateSelId;
      el.classList.toggle('sel', on);
      el.setAttribute('aria-pressed', String(on));
    });
    const ok = $('fateConfirmBtn');
    if (ok) ok.disabled = !fateSelId;
  } else if (m === 'fate_confirm') {
    e.stopImmediatePropagation();
    if (!fateSelId || !FATE_OPEN) return;
    const chosen = fateSelId;
    fadeCloseModal(() => {
      initFate(chosen);
    });
  } else if (m === 'mail_select') {
    e.stopImmediatePropagation();
    if (b.disabled) return;
    mailSelFn = b.dataset.id;
    document.querySelectorAll('#card .fate-opt[data-m="mail_select"]').forEach(el => {
      const on = el.dataset.id === mailSelFn;
      el.classList.toggle('sel', on);
      el.setAttribute('aria-pressed', String(on));
    });
    const ok = $('mailConfirmBtn');
    if (ok) ok.disabled = !mailSelFn;
  } else if (m === 'mail_confirm') {
    e.stopImmediatePropagation();
    if (!mailSelFn) return;
    const fn = mailSelFn;
    mailSelFn = '';
    resolveFateMail(fn);
  } else if (m === 'fate_mail') {
    e.stopImmediatePropagation();
    openFateModal();
  }
}, true);
