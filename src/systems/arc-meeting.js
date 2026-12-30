function arcMeet(id) {
  const arc = CHAR_ARCS[id];
  if (!arc || !arc.length) return false;
  if ((!romOk(id) && S.dao?.id !== id) || NPC[id]?.dead?.()) return false;
  const r = romOf(id);
  const idx = r.arc || 0;
  if (idx >= arc.length) return false;
  if (arcGate(id)) return false;
  if (!passDays(10) || NPC[id].dead()) return true;
  r.last = S.m;
  r.f ??= {};
  const ep = arc[idx];
  const ctx = {
    isDao: S.dao?.id === id,
    f: r.f,
    fav: favGet(id),
    stg: r.stg,
    inQy: typeof inQy === 'function' ? inQy() : false
  };
  const sceneText = typeof ep.s === 'function' ? ep.s(r, ctx) : ep.s;
  const header = `【第 ${idx + 1} / ${arc.length} 則・${ep.t}】`;
  const sty = STY[id] || '安定', scs = ep.ch.map(c => arcScore(sty, c.l)), scMax = Math.max(...scs), scMin = Math.min(...scs);
  const meeting = romEv = {
    id,
    t: `${header}\n\n${sceneText}`,
    ch: ep.ch.map((c, k) => { const req = arcReq(c.l), tier = scs[k] === scMax ? 'full' : (scs[k] === scMin && scMin < scMax && arcNeg(sty, c.l)) ? 'bad' : 'mid'; return [
      c.l + arcReqTag(req),
      () => {
        if (req && req.it) take(req.it); else if (req && req.st) S.stones = Math.max(0, (S.stones || 0) - req.st);
        const res = { ...(c.r(r, ctx) || {}) };
        if (tier === 'mid') { if (res.tr > 0) res.tr = clamp(Math.round(res.tr * .45), 3, 5); if (res.fv > 0) res.fv = clamp(Math.round(res.fv * .45), 3, 5); }
        else if (tier === 'bad') { res.tr = -3; res.fv = 0; }
        r.arc = idx + 1;
        r.personalDone = 1;
        if (res.set && typeof res.set === 'object') Object.assign(r.f, res.set);
        if(id==='lin'&&idx===0&&res.set?.enchantedLamp)meeting.lampChoice=true;
        const notes = [];
        if (res.tr) {
          const d = romAdj(id, res.tr);
          notes.push(`信任${d >= 0 ? '+' : ''}${d}`);
        }
        if (res.fv) {
          favAdd(id, res.fv);
          notes.push(`好感${res.fv >= 0 ? '+' : ''}${res.fv}`);
        }
        if (res.xj) {
          S.xj = clamp((S.xj ?? 50) + res.xj, 0, 100);
          notes.push(`心境${res.xj >= 0 ? '+' : ''}${res.xj}`);
        }
        if (res.xw) {
          if (res.xw > 0 && !atNeck()) {
            addXw(res.xw);
            notes.push(`修為+${res.xw}`);
          } else if (res.xw < 0) {
            S.xw = Math.max(0, (S.xw || 0) + res.xw);
            notes.push(`修為${res.xw}`);
          }
        }
        if (res.st) {
          S.stones = Math.max(0, (S.stones || 0) + res.st);
          notes.push(`靈石${res.st >= 0 ? '+' : ''}${res.st}`);
        }
        if (res.km) {
          S.karma = (S.karma || 0) + res.km;
          notes.push(`因果${res.km >= 0 ? '+' : ''}${res.km}`);
        }
        if (res.it && ITEMS[res.it[0]]) {
          const cnt = res.it[1] || 1;
          give(res.it[0], cnt);
          notes.push(`獲得${ITEMS[res.it[0]].n}×${cnt}`);
        }
        const suffix = notes.length ? `\n（${notes.join('、')}）` : '';
        // 長明燈已有獨立的回音紀錄。
        if(!meeting.lampChoice)((S.bondsBook??={})[id]??={})[idx]??={
          day:svClock(),where:ep.t,intro:bookText(gx(sceneText)),choice:bookText(gx(c.l)),out:bookText(gx(res.t))
        };
        return gx(res.t || '') + suffix;
      },
      req
    ]; })
  };
  romModal();
  return true;
}
