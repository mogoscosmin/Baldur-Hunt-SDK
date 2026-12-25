// Quests (GDD v2.0 §8): daily and weekly quests, story chains and the first seven days of a new hunter.
// One file for the game and the game server: catalog.mjs copies it to server/quest.mjs, and the server runs it after every action it
// has checked, so progress comes only from what the server saw happen. The page shows what the server sends; it never counts by itself.
// Rewards are Energy, XP, excavation kits, restoration tools, scrap and cosmetics. Never Gems.
//
// A quest names an event and a count: { id, ev: 'find', n: 2, r: { xp: 40, en: 5 } }. Events (sent by the server):
//   find, find@<map>, find@<map>.<zone>   a relic dug up (anywhere / on a map / in one zone)
//   careful   a relic lifted at 90% or better        newRelic  a relic not yet in the Museum     scrap    scrap dug up
//   restore   a restoration                           whole     a relic restored to 100%           dig      an excavation finished
//   scan, deep    a scan / a deep scan                 zoneD, zoneW  a zone not yet searched today / this week (from enter@<map>.<zone>)
//   enter     a zone entered                          frag, frag@<map>   an inscription fragment set into its stone
//   solve@<map>   an inscription completed            secret@<map>  the hidden site entered   original@<map>  its relic recovered
//   set       a set completed                         forge     a relic forged                  salvage  a relic salvaged    talisman  a talisman set
// A story step may also be met by the state itself ({ st: 'solved@0' }), so a hunter who did it before quests existed is not stuck.
const QUESTS = {
  perDay: 3,
  caps: { dayEnergy: 15, weekEnergy: 30 },   // GDD v2.0 §4.3: daily quests give at most 15 Energy a day, weekly ones at most 30 a week
  daily: [
    { id: 'd.find2', ev: 'find', n: 2, r: { xp: 40, en: 5 } },
    { id: 'd.careful', ev: 'careful', n: 1, r: { xp: 45, en: 5, restore: 1 } },
    { id: 'd.restore', ev: 'restore', n: 1, r: { xp: 40, en: 5 } },
    { id: 'd.new', ev: 'newRelic', n: 1, r: { xp: 50, en: 5 } },
    { id: 'd.zones', ev: 'zoneD', n: 2, r: { xp: 30, en: 5 } },
    { id: 'd.scan6', ev: 'scan', n: 6, r: { xp: 30, en: 5 } },
    { id: 'd.deep', ev: 'deep', n: 1, r: { xp: 40, en: 5 } },
    { id: 'd.dig3', ev: 'dig', n: 3, r: { xp: 40, en: 5, junk: 2 } }
  ],
  weekly: [
    { id: 'w.find25', ev: 'find', n: 25, r: { xp: 300, en: 10, kits: 1 } },
    { id: 'w.whole5', ev: 'whole', n: 5, r: { xp: 250, en: 5, restore: 2 } },
    { id: 'w.new10', ev: 'newRelic', n: 10, r: { xp: 300, en: 5 } },
    { id: 'w.zones8', ev: 'zoneW', n: 8, r: { xp: 200, en: 5, restore: 1 } },
    { id: 'w.careful5', ev: 'careful', n: 5, r: { xp: 200, en: 5, kits: 1 } },
    { id: 'w.frag2', ev: 'frag', n: 2, r: { xp: 200, kits: 1 } },
    { id: 'w.set1', ev: 'set', n: 1, r: { xp: 300, junk: 5 } }
  ],
  // The first seven days: one day opens each calendar day after the first game; days left unplayed wait, nothing is lost.
  journey: [
    { d: 1, tasks: [{ ev: 'enter', n: 1 }, { ev: 'scan', n: 1 }, { ev: 'find', n: 1 }], r: { xp: 60, en: 10, kits: 1 } },
    { d: 2, tasks: [{ ev: 'careful', n: 1 }, { ev: 'zoneW', n: 2 }], r: { xp: 80, en: 5, restore: 2 } },
    { d: 3, tasks: [{ ev: 'restore', n: 1 }, { ev: 'deep', n: 1 }], r: { xp: 90, en: 5, kits: 1 } },
    { d: 4, tasks: [{ ev: 'newRelic', n: 3 }], r: { xp: 100, en: 5, restore: 1 } },
    { d: 5, tasks: [{ ev: 'frag', n: 1 }], r: { xp: 110, en: 5, kits: 1 } },
    { d: 6, tasks: [{ ev: 'whole', n: 1 }, { ev: 'dig', n: 5 }], r: { xp: 120, en: 5, restore: 2 } },
    { d: 7, tasks: [{ ev: 'find', n: 10 }], r: { xp: 200, en: 10, kits: 2, cos: 'glowP' } }
  ],
  // Story chains (GDD §8.2): each step is claimed before the next one counts. No step needs a payment or wins a race against others.
  story: [
    { id: 's.mirror', map: 0, steps: [
      { ev: 'find@0.8', n: 3, r: { xp: 120, restore: 1 } },
      { ev: 'frag@0', n: 2, st: 'solved@0', r: { xp: 150, kits: 1 } },
      { ev: 'whole', n: 1, r: { xp: 150, restore: 2 } },
      { ev: 'solve@0', n: 1, st: 'solved@0', r: { xp: 250, kits: 2 } },
      { ev: 'secret@0', n: 1, st: 'ended@0', r: { xp: 200 } },
      { ev: 'original@0', n: 1, st: 'ended@0', r: { xp: 400, kits: 3, cos: 'glowM' } }] },
    { id: 's.sun', map: 1, req: 'open@1', steps: [
      { ev: 'find@1.8', n: 3, r: { xp: 150, restore: 1 } },
      { ev: 'frag@1', n: 2, st: 'solved@1', r: { xp: 180, kits: 1 } },
      { ev: 'careful', n: 2, r: { xp: 180, restore: 2 } },
      { ev: 'solve@1', n: 1, st: 'solved@1', r: { xp: 300, kits: 2 } },
      { ev: 'secret@1', n: 1, st: 'ended@1', r: { xp: 250 } },
      { ev: 'original@1', n: 1, st: 'ended@1', r: { xp: 500, kits: 3, cos: 'glowS' } }] },
    { id: 's.lake', map: 2, req: 'open@2', steps: [
      { ev: 'find@2.8', n: 3, r: { xp: 180, restore: 1 } },
      { ev: 'frag@2', n: 2, st: 'solved@2', r: { xp: 200, kits: 1 } },
      { ev: 'whole', n: 2, r: { xp: 200, restore: 2 } },
      { ev: 'solve@2', n: 1, st: 'solved@2', r: { xp: 350, kits: 2 } },
      { ev: 'secret@2', n: 1, st: 'ended@2', r: { xp: 300 } },
      { ev: 'original@2', n: 1, st: 'ended@2', r: { xp: 600, kits: 3, cos: 'glowL' } }] }
  ]
};

function makeQuests(H) {
  // H: { rng(seed) → () ⇒ [0,1), has(st, 'solved@0' | 'ended@0' | 'open@1') }
  const DAY = 864e5, dayOf = ms => Math.floor(ms / DAY), weekOf = ms => Math.floor((dayOf(ms) + 3) / 7);   // weeks start on Monday (UTC)
  const REW = ['xp', 'en', 'kits', 'restore', 'junk', 'cos'], int = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
  // An objective is one of the events the game really counts (core.mjs questEvents, plus zoneD and zoneW), with an optional map or map.zone;
  // anything else could never be completed, so it is dropped like a malformed quest.
  const KNOWN = new Set(['find', 'careful', 'newRelic', 'set', 'original', 'scrap', 'restore', 'whole', 'dig', 'scan', 'deep', 'zoneD', 'zoneW', 'enter', 'frag', 'solve', 'secret', 'forge', 'salvage', 'talisman']);
  const EV0 = /^([a-zA-Z]+)(@\d{1,2}(\.\d{1,2})?)?$/, EV = { test: e => { const m = EV0.exec(e || ''); return !!m && KNOWN.has(m[1]); } };
  // A reward keeps only what quests may give: no Gems, nothing unknown, no huge numbers.
  const COS = /^glow[PMSL]$/, rew = r => { const o = {}; for (const k of REW) if (r && r[k] != null && (k !== 'cos' || COS.test(String(r[k])))) o[k] = k === 'cos' ? String(r[k]) : int(r[k], 0, k === 'xp' ? 5000 : k === 'en' ? 60 : 20); return o; };
  const quest = q => q && typeof q.id === 'string' && EV.test(q.ev || '') ? { id: q.id.slice(0, 40), ev: q.ev, n: int(q.n, 1, 1000), r: rew(q.r) } : null;
  const task = q => q && EV.test(q.ev || '') ? { ev: q.ev, n: int(q.n, 1, 1000) } : null;
  // The definitions in force: the built-in ones, or those set in the Economy Control Center (econ.config.quests), checked the same way.
  function defs(over) {
    const o = over && typeof over === 'object' ? over : {}, pick = (k, f) => Array.isArray(o[k]) && o[k].length ? o[k].map(f).filter(Boolean) : QUESTS[k].map(f).filter(Boolean);
    return {
      perDay: int(o.perDay ?? QUESTS.perDay, 1, 5),
      caps: { dayEnergy: int((o.caps || {}).dayEnergy ?? QUESTS.caps.dayEnergy, 0, 15), weekEnergy: int((o.caps || {}).weekEnergy ?? QUESTS.caps.weekEnergy, 0, 30) },   // never above the GDD's limits
      daily: pick('daily', quest), weekly: pick('weekly', quest),
      journey: pick('journey', j => j && j.d >= 1 && j.d <= 14 && Array.isArray(j.tasks) ? { d: j.d | 0, tasks: j.tasks.map(task).filter(Boolean).slice(0, 4), r: rew(j.r) } : null),
      story: pick('story', s => s && typeof s.id === 'string' && Array.isArray(s.steps) ? { id: s.id.slice(0, 40), map: s.map | 0, req: s.req || '', steps: s.steps.map(x => x && EV.test(x.ev || '') ? { ev: x.ev, n: int(x.n, 1, 1000), st: x.st || '', r: rew(x.r) } : null).filter(Boolean) } : null)
    };
  }
  const shuffled = (L, seed) => { const a = L.slice(), R = H.rng(seed >>> 0); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const todays = (st, D, d) => shuffled(D.daily.map(q => q.id), (st.seed | 0) + d * 977 + 13).slice(0, D.perDay);
  // New day, new week: fresh quests; the story and the journey go on where they were.
  function tick(st, now, D) {
    const d = dayOf(now), w = weekOf(now);
    if (!st.q || st.q.v !== 1) st.q = { v: 1, born: d, d: -1, daily: [], roll: -1, w: -1, weekly: [], story: {}, jd: {}, zd: [], zw: [], ed: 0, ew: 0 };
    const q = st.q;
    if (q.d !== d) { q.d = d; q.daily = todays(st, D, d).map(id => ({ id, n: 0, c: 0 })); q.zd = []; q.ed = 0; }
    if (q.w !== w) { q.w = w; q.weekly = D.weekly.map(x => ({ id: x.id, n: 0, c: 0 })); q.zw = []; q.ew = 0; }
    for (const s of D.story) { const p = q.story[s.id] ||= { s: 0, n: 0 }; const step = s.steps[p.s]; if (step && step.st && H.has(st, step.st)) p.n = step.n; }
    return q;
  }
  const open = (st, now, j) => dayOf(now) - st.q.born + 1 >= j.d;
  const storyOn = (st, s) => !s.req || H.has(st, s.req);
  // Events from one checked action: every quest that counts them moves on.
  function ev(st, now, evs, D) {
    const q = tick(st, now, D), list = [];
    for (const e of evs) {
      if (e.startsWith('enter@')) { const z = e.slice(6); list.push('enter'); if (!q.zd.includes(z)) { q.zd.push(z); list.push('zoneD'); } if (!q.zw.includes(z)) { q.zw.push(z); list.push('zoneW'); } }
      else list.push(e);
    }
    const hits = ev => list.filter(x => x === ev).length;
    for (const x of q.daily) { const def = D.daily.find(y => y.id === x.id); if (def && !x.c) x.n = Math.min(def.n, x.n + hits(def.ev)); }
    for (const x of q.weekly) { const def = D.weekly.find(y => y.id === x.id); if (def && !x.c) x.n = Math.min(def.n, x.n + hits(def.ev)); }
    for (const j of D.journey) { if (!open(st, now, j)) continue; const p = q.jd[j.d] ||= { n: j.tasks.map(() => 0), c: 0 }; if (p.c) continue; j.tasks.forEach((t, i) => { p.n[i] = Math.min(t.n, (p.n[i] || 0) + hits(t.ev)); }); }
    for (const s of D.story) { if (!storyOn(st, s)) continue; const p = q.story[s.id], step = s.steps[p.s]; if (step) p.n = Math.min(step.n, p.n + hits(step.ev)); }
    tick(st, now, D);
  }
  // Claiming: once, only when done; Energy from daily and weekly quests stops at the caps.
  function claim(st, now, kind, id, D) {
    const q = tick(st, now, D); let r = null;
    if (kind === 'daily' || kind === 'weekly') {
      const x = q[kind].find(y => y.id === id), def = x && D[kind].find(y => y.id === id); if (!def) return { err: 'noQuest' }; if (x.c) return { err: 'claimed' }; if (x.n < def.n) return { err: 'notDone' };
      x.c = 1; r = { ...def.r }; const cap = kind === 'daily' ? D.caps.dayEnergy - q.ed : D.caps.weekEnergy - q.ew; r.en = Math.max(0, Math.min(r.en || 0, cap)); if (kind === 'daily') q.ed += r.en; else q.ew += r.en;
    } else if (kind === 'journey') {
      const j = D.journey.find(y => y.d === +id); if (!j) return { err: 'noQuest' }; if (!open(st, now, j)) return { err: 'notYet' }; const p = q.jd[j.d];
      if (p && p.c) return { err: 'claimed' }; if (!p || j.tasks.some((t, i) => (p.n[i] || 0) < t.n)) return { err: 'notDone' }; p.c = 1; r = { ...j.r };
    } else if (kind === 'story') {
      const s = D.story.find(y => y.id === id); if (!s) return { err: 'noQuest' }; if (!storyOn(st, s)) return { err: 'notYet' }; const p = q.story[s.id], step = s.steps[p.s];
      if (!step) return { err: 'claimed' }; if (p.n < step.n) return { err: 'notDone' }; r = { ...step.r }; p.s++; p.n = 0; tick(st, now, D);
    } else return { err: 'noQuest' };
    return { r };
  }
  // One free change of a daily quest a day: the next one of today's shuffled list that is not already shown.
  function reroll(st, now, id, D) {
    const q = tick(st, now, D), d = dayOf(now); if (q.roll === d) return { err: 'rolled' };
    const i = q.daily.findIndex(y => y.id === id); if (i < 0) return { err: 'noQuest' }; if (q.daily[i].c || q.daily[i].n) return { err: 'started' };
    const next = shuffled(D.daily.map(x => x.id), (st.seed | 0) + d * 977 + 13).find(x => !q.daily.some(y => y.id === x)); if (!next) return { err: 'noQuest' };
    q.daily[i] = { id: next, n: 0, c: 0 }; q.roll = d; return { id: next };
  }
  // What the page shows: every quest with its count, target, reward, and whether it can be claimed.
  function view(st, now, D) {
    const q = tick(st, now, D), d = dayOf(now); let ready = 0;
    const row = (x, def, cap) => { const done = x.n >= def.n, r = { ...def.r }; if (cap != null) r.en = Math.max(0, Math.min(r.en || 0, cap)); if (done && !x.c) ready++; return { id: x.id, ev: def.ev, n: x.n, need: def.n, c: x.c, r }; };
    const daily = q.daily.map(x => { const def = D.daily.find(y => y.id === x.id); return def && row(x, def, D.caps.dayEnergy - q.ed); }).filter(Boolean);
    const weekly = q.weekly.map(x => { const def = D.weekly.find(y => y.id === x.id); return def && row(x, def, D.caps.weekEnergy - q.ew); }).filter(Boolean);
    const journey = D.journey.map(j => { const p = q.jd[j.d] || { n: [], c: 0 }, on = open(st, now, j), done = on && j.tasks.every((t, i) => (p.n[i] || 0) >= t.n); if (done && !p.c) ready++;
      return { d: j.d, open: on, c: p.c, tasks: j.tasks.map((t, i) => ({ ev: t.ev, n: on ? p.n[i] || 0 : 0, need: t.n })), r: j.r }; });
    const story = D.story.map(s => { const p = q.story[s.id], step = s.steps[p.s], on = storyOn(st, s); if (on && step && p.n >= step.n) ready++;
      return { id: s.id, map: s.map, open: on, s: p.s, of: s.steps.length, step: step ? { ev: step.ev, n: p.n, need: step.n, r: step.r } : null, steps: s.steps.map(x => ({ ev: x.ev, need: x.n })) }; });
    return { day: d, next: (d + 1) * DAY, nextW: ((q.w + 1) * 7 - 3) * DAY, roll: q.roll !== d, ed: q.ed, ew: q.ew, caps: D.caps, born: q.born, daily, weekly, journey, story, ready };
  }
  return { defs, tick, ev, claim, reroll, view, dayOf, weekOf };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { QUESTS, makeQuests };
