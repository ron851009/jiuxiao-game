const prevRomMeetForArcs = romMeet;
romMeet = function(id) {
  if (!romOk(id) && S.dao?.id !== id) return;
  if (arcMeet(id)) return;
  prevRomMeetForArcs(id);
};

const prevRelDetailForArcs = relDetail;
relDetail = function(id) {
  prevRelDetailForArcs(id);
  const arc = CHAR_ARCS[id];
  if (!arc || !NPC[id]?.met?.()) return;
  const r = romOf(id);
  const done = Math.min(r.arc || 0, arc.length);
  const row = $('card')?.querySelector('.row');
  if (!row) return;
  row.insertAdjacentHTML(
    'beforebegin',
    `<p class="small">專屬劇情：已歷 <b class="gold">${done} / ${arc.length}</b> 則${done >= arc.length ? '（全篇圓滿）' : arcGate(id) ? `（關係到「${arcGate(id)}」後才會有下一則，先好好相處）` : '（點「相處」推進下一則）'}</p>`
  );
};
