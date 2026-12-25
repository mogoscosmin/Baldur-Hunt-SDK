// Game state, detector, excavation and finds. Views, the header and the map page are in views.js, the other pages in pages.js.
const $ = id => document.getElementById(id), KEY = 'baldur-hunt-v1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const PLAYABLE = WORLDS.filter(w => !w.soon).length;
// The game server (public website only, site/srv.js). While SV.on, every step that moves value is decided there and this file only shows it.
const SV = { on: false }, funds = () => SV.on ? (S.hp || 0) : S.bal, HPN = () => SV.on ? 'Gems' : 'Gems';   // on the website, guide values, fees and the market are in Gems
const newWorld = () => ({ own: {}, seen: {}, sites: Array.from({ length: 11 }, () => ({ t: null, holes: [], n: 0 })), slots: Array(10).fill(-1), solved: false, ended: false });
const fresh = () => ({ v: 1, gen: 4, seed: Math.random() * 1e9 | 0, lang: 'en', sound: true, started: false, nick: '', world: 0, open: [0], w: Array.from({ length: PLAYABLE }, newWorld), bal: ECON.start, en: ECON.energy.max, enAt: 0, scans: 0, free: { day: 0, n: 0 }, junk: 0, owned: ['path'], det: 'path', tier: {}, bids: {}, settled: {}, offers: { day: 0, got: [] }, stall: { win: 0, roll: 0, got: [] }, log: [['start', ECON.start, Date.now()]], kits: 0, restore: 0, keys: 0, boost: { battery: 0, fortune: 0, deep3: 0 }, use: {}, cos: [], wear: '', cart: {}, fav: [], news: [], read: 0, claimed: {}, tbids: {}, xp: 0, cape: '', skin: '', trail: '', banner: '', tal: [null, null, null], stat: { mends: 0, whole: 0, digs: 0, found: 0, clean: 0, blows: 0, early: 0, junk: 0, empty: 0, scans: 0, deep: 0, sold: 0, earned: 0, days: 0, day: 0 } });
// Saves from before the levels: experience and counts are worked out from what was found.
function seed(s) { let x = 0, f = 0; s.w.forEach((w, i) => { const R = WORLDS[i].relics, n = Object.values(w.own).reduce((a, q) => a + q.length, 0); for (const k in w.seen) x += XP[R[k].r] * XP.first; f += Math.max(n, Object.keys(w.seen).length); if (w.solved) x += XP.solve; }); s.xp = Math.round(x); s.stat = { ...fresh().stat, digs: f + (s.junk || 0), found: f, junk: s.junk || 0 }; if (s.wear === 'cloak') { s.wear = ''; s.cape = 'cloak'; } return s; }
// T2 and T3 used to be detectors of their own: whoever owned one gets that upgrade on the detector they used, and on the Pathfinder.
function tiers(s) { s.tier = s.tier || {}; const top = s.owned.includes('t3') ? 3 : s.owned.includes('t2') ? 2 : 0; if (top) { const to = ['t2', 't3'].includes(s.det) ? 'path' : s.det; for (const id of new Set([to, 'path'])) s.tier[id] = Math.max(s.tier[id] || 1, top); } s.owned = s.owned.filter(id => DETECTORS.some(d => d.id === id)); if (!s.owned.includes('path')) s.owned.unshift('path'); if (!s.owned.includes(s.det)) s.det = 'path'; }
// S is the whole save. W is the current map's part of it: own (copies and their condition), seen (ever found), sites, inscription.
let S = fresh(), W = S.w[0], WD = WORLDS[0], view = 'site', sel = -1, back = 'map', root = 'site', mtab = 'map';

function upgrade(d) {
  const s = fresh(); if (d.gen >= 3) {
    Object.assign(s, d, { gen: 4, lang: 'en' }); while (s.w.length < PLAYABLE) s.w.push(newWorld());
    if (d.gen === 3) { const w = s.w[0], L = origOf(0); for (const o of [w.own, w.seen]) if (o[30] != null) { o[L] = o[30]; delete o[30]; } for (const q of w.sites) q.t = null; }   // two relics were added before the last one
    if (d.xp == null) seed(s); s.stat = { ...fresh().stat, ...s.stat }; tiers(s); return s;
  }
  // Saves from the first two versions: one map, one copy of each relic, balance worked out from the finds.
  const was = { common: 40, rare: 90, epic: 200, legendary: 400, original: 1000 }, w = s.w[0]; for (const k of ['sound', 'started', 'seed', 'nick', 'owned', 'det', 'junk']) if (d[k] != null) s[k] = d[k];
  let got = (d.junk || 0) * 10; for (const [k0, c] of Object.entries(d.found || {})) { const k = k0 === '30' ? origOf(0) : k0, r = WORLDS[0].relics[k]; if (!r) continue; w.own[k] = [c]; w.seen[k] = 1; got += was[r.r] || 60; } if (d.slots) w.slots = d.slots; w.solved = !!d.solved; w.ended = !!d.ended; s.bal = Math.max(ECON.start, ECON.start + got - (d.spent || 0)); return seed(s);
}
const load = h => { try { const d = h?.save || JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) S = upgrade(d); } catch (e) { } enterWorld(S.world); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } window.Site?.dirty(); };   // Site: only on the public website, see account.js
try { window.claude?.hot?.snapshot(() => ({ save: S })); } catch (e) { }
function enterWorld(i) { S.world = i; W = S.w[i]; WD = WORLDS[i]; SITES = WD.sites; RELICS = WD.relics; PATHS = WD.paths; }

/* ---------- words and sums ---------- */
const t = (k, o) => { let s = TEXT[S.lang][k]; if (o) for (const q in o) s = s.replaceAll(`{${q}}`, o[q]); return s; };
const cap = s => s[0].toUpperCase() + s.slice(1), siteTx = i => SITES[i][S.lang], relTx = (k, w = S.world) => WORLDS[w].relics[k][S.lang];
const loc = () => 'en-GB', money = n => n ? n.toLocaleString(loc(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0';
const num = n => Math.round(n).toLocaleString('en-GB'), today = () => Math.floor(Date.now() / 864e5), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clock = () => new Date((today() + 1) * 864e5).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const count = (w = W) => Object.keys(w.seen).length, level = () => COIL_AT.filter(n => count() >= n).length, rank = () => RANK_LV.filter(n => lvOf(S.xp) >= n).length - 1, perk = () => PERKS[rank()];
const copies = (k, w = S.world) => S.w[w].own[k] || [], has = (k, w) => copies(k, w).length > 0;
const order = seed => { const a = [...Array(10).keys()], R = rng(seed); for (let i = 9; i > 0; i--) { const j = R() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const wordOf = site => order(S.seed + 7 + S.world * 101)[site], pieces = () => RELICS.map((r, i) => r.f && W.seen[i] ? wordOf(r.s) : -1).filter(w => w >= 0);
// A map's own relic of each zone (the collections' pieces are counted apart), and where the lost relic itself sits in the list.
const relicsAt = (i, w = S.world) => WORLDS[w].relics.map((r, k) => k).filter(k => WORLDS[w].relics[k].s === i && !WORLDS[w].relics[k].c), origOf = w => WORLDS[w].relics.findIndex(r => r.r === 'original'), hue = { common: '#bcc4c6', uncommon: '#74d38f', rare: '#69b1ff', epic: '#c39bff', legendary: '#f4bd52', original: '#ffc766', mythic: '#ff6a58' };
const keysOf = w => { const R = WORLDS[w].relics, a = R.map((r, k) => k), f = a.filter(k => R[k].key); return f.length ? f : a.filter(k => R[k].r === 'legendary' && !R[k].c && !R[k].made); }, keySet = w => [...keysOf(w), ...WORLDS[w].relics.map((r, k) => k).filter(k => WORLDS[w].relics[k].st)], keysHeld = () => keysOf(S.world).filter(k => has(k)).length;
const condName = c => t(c >= 95 ? 'c3' : c >= 75 ? 'c2' : c >= 50 ? 'c1' : 'c0');
// Guide price for one copy. It falls quickly with the damage, and only an untouched piece reaches the full price. Players set their own prices.
const condWorth = c => .25 + .6 * (c / 100) ** 1.5 + (c >= 100 ? .15 : 0);
const worth = (w, k, c) => { const r = WORLDS[w].relics[k]; return Math.max(1, Math.round((r.v || ECON.guide[r.r] || 0) * condWorth(c))); };
const setsOf = w => [...WORLDS[w].sites.map((s, i) => i).filter(i => !WORLDS[w].sites[i].secret).map(i => ({ id: 's' + i, items: relicsAt(i, w), name: t('setOf', { s: WORLDS[w].sites[i][S.lang][0] }), x: ECON.setBonus })), ...Object.entries(COLLS).filter(([, c]) => c.w === w).map(([id, c]) => ({ id: 'c.' + id, items: collKeys(w, id), name: c[S.lang][0], x: COLL_X, coll: 1, cls: c.r })), { id: 'keys', items: keySet(w), name: WORLDS[w].keys[S.lang], x: ECON.keyBonus }];
const setOfRelic = (w, k) => WORLDS[w].relics[k].made ? t('forge').set : WORLDS[w].relics[k].c ? COLLS[WORLDS[w].relics[k].c][S.lang][0] : WORLDS[w].relics[k].key || WORLDS[w].relics[k].st || WORLDS[w].id !== 'island' && WORLDS[w].relics[k].r === 'legendary' ? WORLDS[w].keys[S.lang] : WORLDS[w].relics[k].col ? WORLDS[w].relics[k].col[S.lang] : t('setOf', { s: WORLDS[w].sites[WORLDS[w].relics[k].s][S.lang][0] });
const setWorth = (w, set) => Math.round(set.items.reduce((a, k) => a + (has(k, w) ? worth(w, k, Math.max(...copies(k, w))) : 0), 0) * set.x);
function take(w, k, best) { const a = S.w[w].own[k]; a.sort((x, y) => x - y); const c = best ? a.pop() : a.shift(); if (!a.length) delete S.w[w].own[k]; return c; }
function give(w, k, c) { (S.w[w].own[k] ||= []).push(c); S.w[w].seen[k] = 1; }
const bag = w => Object.entries(S.w[w].own).filter(([k]) => WORLDS[w].relics[k].r !== 'original').reduce((a, [k, q]) => a + q.reduce((x, c) => x + worth(w, +k, c), 0), 0);
// GDD v2.0: no Scans. A normal scan is free; a deep scan and every excavation cost Energy. Scrap is a material only.
const scrapPer = () => Math.max(3, perk().scrap - fx('smelt')), freeLeft = () => 0, scansLeft = () => 0, digCost = () => EN().dig - (Math.random() < fx('thrift') ? 1 : 0);
// Adds experience, hands out what new levels and ranks bring, and returns the lines to show.
// Energy (GDD v2.0 §4.1): every excavation and deep scan costs some; it comes back 1 every 12 minutes up to 60, a new level adds 5 (sands.js, ECON.energy). The server keeps it the same way.
const EN = () => ECON.energy, enStep = () => EN().every * 6e4;
function energyNow() { const e = EN(), now = Date.now(); if (!Number.isFinite(S.en)) { S.en = e.max; S.enAt = now; } if (S.en >= e.max || !S.enAt) { if (S.en >= e.max || !S.enAt) S.enAt = now; return S.en; } const k = Math.floor((now - S.enAt) / enStep()); if (k > 0) { S.en = Math.min(e.max, S.en + k); S.enAt = S.en >= e.max ? now : S.enAt + k * enStep(); } return S.en; }
const enNext = () => { energyNow(); return S.en >= EN().max ? 0 : S.enAt + enStep() - Date.now(); }, enFull = () => { energyNow(); return S.en >= EN().max ? 0 : enNext() + (EN().max - S.en - 1) * enStep(); };
function useEnergy(n) { if (SV.on) return true; energyNow(); if (S.en < n) return false; if (S.en >= EN().max) S.enAt = Date.now(); S.en -= n; save(); return true; }
function addEnergy(n) { energyNow(); S.en = Math.min(EN().cap, S.en + n); save(); }
const enTxt = () => `${Math.floor(energyNow())} / ${EN().max}`, enTip = () => S.en >= EN().max ? t('enFull') : t('enNext', { t: hms(enNext()), f: hms(enFull()) });
function gain(n) {
  if (SV.on) return [];   // the server hands out experience and what levels bring
  const l0 = lvOf(S.xp), r0 = rank(); S.xp += Math.round(n); const l1 = lvOf(S.xp), r1 = rank(), out = []; if (l1 > l0) { const e0 = energyNow(); if (S.en < EN().max) { S.en = Math.min(EN().max, S.en + (l1 - l0) * EN().level); if (S.en >= EN().max) S.enAt = Date.now(); } S.kits += Math.floor(l1 / EN().kitEvery) - Math.floor(l0 / EN().kitEvery); out.push(t('lvUp', { n: l1, e: S.en - e0 })); }
  if (r1 > r0) { S.kits += r1 - r0; out.push(t('rankUp', { rank: t('ranks')[r1] })); } save(); return out;
}
// Every payment in Gems goes through here (the demo; on the website and in the apps the game server keeps them).
const book = (kind, sum) => { if (SV.on) return; S.bal += sum; if (kind === 'sale') { S.stat.sold++; S.stat.earned += sum; } S.log.unshift([kind, sum, Date.now()]); S.log.length = Math.min(S.log.length, 60); save(); };
// Says so and answers true when paying (or trading) is closed.
const shut = k => !ECON[k] && (toast(t(ECON.demo && k === 'trade' ? 'demoTrade' : 'payShut')), true);
const Wallet = { async pay(price, kind) { if (SV.on || S.bal < price) return false; book(kind, -price); return true; }, get(sum, kind) { book(kind, sum); } };
// The detector in use, with its upgrade worked in. detOf gives any detector at any tier, for the shop and the pages.
const tierOf = id => (S.tier && S.tier[id]) || 1, detMemo = {}, detOf = (id, n = tierOf(id)) => { const key = id + n; if (detMemo[key]) return detMemo[key]; const b = DETECTORS.find(d => d.id === id) || DETECTORS[0], T = TIERS[n - 1]; return detMemo[key] = { ...b, tier: n, range: b.range * T.k, reach: b.reach * T.k, light: b.light * (1 + (T.k - 1) / 2), odds: T.odds }; };
const det = () => detOf(S.det), myMyths = () => MYTHS.map((m, i) => i).filter(i => Shared.claims[MYTHS[i].id] && Shared.claims[MYTHS[i].id].uid === Shared.uid && Shared.uid);
// The same answer for every player: which relic surfaces today, at which site and spot. null when the season is over.
function rumour(day = today()) {
  const free = MYTHS.map((m, i) => i).filter(i => { const c = Shared.claims[MYTHS[i].id]; return !c || c.day >= day; }); if (!free.length) return null;
  const i = free[hash2(day, 77) * free.length | 0], R = rng(day * 7919 + 13); return { i, day, w: MYTHS[i].w || 0, site: hash2(day, 91) * 10 | 0, x: .08 + R() * .84, y: .09 + R() * .82, taken: Shared.claims[MYTHS[i].id] || null };
}
const who = c => c.name && c.name.trim() ? c.name.trim().slice(0, 24) : t('someone'), when = c => new Date(Number.isFinite(c.at) ? c.at : c.day * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
let toastT; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 4200); };

/* ---------- sound ---------- */
const A = { x: null };
function audio() {
  if (!S.sound) return; if (A.x) { if (A.x.state === 'suspended') A.x.resume().catch(() => { }); return; }
  try {
    const x = A.x = new (window.AudioContext || window.webkitAudioContext)(), m = A.m = x.createGain(); m.gain.value = .8; m.connect(x.destination);
    const n = A.n = x.createBuffer(1, x.sampleRate * 2, x.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    A.o = x.createOscillator(); A.f = x.createBiquadFilter(); A.f.type = 'lowpass'; A.f.frequency.value = 1600; A.g = x.createGain(); A.g.gain.value = 0; A.o.connect(A.f).connect(A.g).connect(m); A.o.start();
    const w = x.createBufferSource(), wf = x.createBiquadFilter(), wg = x.createGain(), lf = x.createOscillator(), lg = x.createGain(); w.buffer = n; w.loop = true; wf.type = 'bandpass'; wf.frequency.value = 320; wf.Q.value = .7; wg.gain.value = .035; lf.frequency.value = .09; lg.gain.value = .02; lf.connect(lg).connect(wg.gain); w.connect(wf).connect(wg).connect(m); w.start(); lf.start();
  } catch (e) { A.x = null; }
}
const live = () => A.x && S.sound;
function tone(f, s = 0, d = .5, v = .12, type = 'sine') { if (!live()) return; const x = A.x, o = x.createOscillator(), g = x.createGain(), T = x.currentTime + s; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .012); g.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(g).connect(A.m); o.start(T); o.stop(T + d + .05); }
function noise(f, d = .16, v = .25, q = .8) { if (!live()) return; const x = A.x, s = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(), T = x.currentTime; s.buffer = A.n; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0001, T + d); s.connect(b).connect(g).connect(A.m); s.start(T, Math.random()); s.stop(T + d); }
const hum = (v, vdi, f) => { if (!A.x) return; const T = A.x.currentTime; A.g.gain.setTargetAtTime(S.sound ? v : 0, T, .03); if (vdi != null) { A.o.type = vdi < 40 ? 'sawtooth' : 'triangle'; A.o.frequency.setTargetAtTime(f || (vdi < 40 ? 85 + vdi : 190 + vdi * 6.4), T, .02); } };
const chord = r => ({ common: [392, 523], uncommon: [392, 494, 587], rare: [392, 523, 659], epic: [392, 523, 659, 784], legendary: [294, 440, 587, 740, 880], mythic: [196, 233, 294, 392, 466, 587, 784], original: [220, 294, 440, 587, 740, 880, 1175] }[r]).forEach((f, i) => tone(f, i * .11, 1.7, .1, 'triangle'));
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };

/* ---------- detector ---------- */
// Chance of the shallow, middle and deep relic, with the detector in use and an open Fortune Charm.
// with a detector given: what it does on its own. Without: the player's own odds, with rank and charm.
const oddsNow = (d, charm = using('fortune'), lk = d ? 0 : perk().luck + fx('luck')) => { const [, b, c] = (d || det()).odds || ECON.odds, l = Math.min((charm ? 1.5 : 1) * (1 + lk), .95 / (b + c)); return [1 - (b + c) * l, b * l, c * l]; };
const layer = charm => { const q = Math.random(), o = oddsNow(undefined, charm); return q < o[0] ? 1 : q < o[0] + o[1] ? 2 : 3; }, oneAt = (i, d) => { const [a, b] = pool(i, d), L = b.length && (!a.length || Math.random() < COLL_SHARE) ? b : a; return L[Math.random() * L.length | 0]; };
// What can come up in zone i at depth d: the zone's own relics, and the collection pieces that lie in this player's ground (they come up COLL_SHARE of the time).
const COLL_SHARE = .4, pool = (i, d, w = S.world) => { const R = WORLDS[w].relics, ks = R.map((r, k) => k).filter(k => R[k].s === i && R[k].d === d); return [ks.filter(k => !R[k].c), ks.filter(k => R[k].c && inGround(w, k))]; };
const findShare = (w, k) => { const r = WORLDS[w].relics[k]; if (r.c && !inGround(w, k)) return 0; const [a, b] = pool(r.s, r.d, w), part = !b.length ? 1 : !a.length ? 1 : r.c ? COLL_SHARE : 1 - COLL_SHARE; return part / (r.c ? b : a).length; };
// charge: seconds of power left. deep: seconds of deep scan left. heard: the last target that rang clearly.
const F = { i: -1, list: [], x: 0, y: 0, vx: 0, vy: 0, left: 0, top: 0, tx: 0, ty: 0, sig: 0, vdi: 0, t: 0, keys: {}, spark: [], trail: [], ground: null, myth: null, charge: 0, full: 1, deep: 0, heard: null }, VDI = { iron: [22, 36], clay: [41, 46], glass: [41, 46], ivory: [41, 46], bronze: [49, 62], silver: [68, 80], gold: [86, 97] };
const eff = () => level() + (F.deep > 0 ? 1 : 0), site = () => W.sites[F.i];
function place(list) { let gap = .26, p; do { p = [.06 + Math.random() * .88, .07 + Math.random() * .86]; gap -= .004; } while (list.some(q => Math.hypot((q.x - p[0]) * 1.15, (q.y - p[1]) * .9) < gap)); return { x: p[0], y: p[1] }; }
// Buries new things at a site: a few relics by the odds in ECON, plus scrap. Relics too deep for the coil stay where they are.
function bury(i) {
  if (SV.on) return SV.bury(i);
  const st = W.sites[i], ks = relicsAt(i), rnd = (a, b) => a + Math.random() * (b - a); if (SITES[i].secret) { if (!st.t) st.t = [{ k: ks[0], ...place([]), v: 92 }]; return; }
  const keep = (st.t || []).filter(p => p.k != null && RELICS[p.k].d > level()).slice(0, 2), t2 = [...keep]; 
  for (let n = 0; n < ECON.perGround || !t2.some(p => p.k != null && RELICS[p.k].d <= level()); n++) { const d = !st.n && !n ? 1 : layer(); if (n < ECON.perGround || d === 1) { const k = oneAt(i, d); t2.push({ k, ...place(t2), v: rnd(...(VDI[RELICS[k].m] || [70, 96])) }); } }
  F.charm = using('fortune'); F.fresh = true;
  for (let n = 0; n < ECON.scrapGround * (i === 3 ? 1.5 : 1) * (1 - Math.min(.8, fx('scrapWard'))); n++) t2.push({ j: pickJunk(i), ...place(t2), v: rnd(6, 24) }); st.t = t2; st.holes = []; st.n++; save();
}
const alive = i => (W.sites[i].t || []).some(p => p.k != null && RELICS[p.k].d <= level());
const depthOf = p => p.myth != null ? MYTH_DEPTH : p.d != null ? p.d : p.k != null ? RELICS[p.k].d : 1;   // d: the depth the game server tells, which is all it tells before the dig
// The part of the screen left free by the header, the bar of rewards and the panel. The ground itself is larger: F.r is the searchable part of it, F.cam the corner now on screen.
function rect() { const w = F.w, h = F.h, wide = innerWidth > 860, b = $('dash').offsetHeight + 34 + (wide || $('boosts').hidden ? 0 : $('boosts').offsetHeight + 10), m = Math.max(26, w * .05), top = wide ? Math.min(150, h * .18) : $('loot').offsetTop + $('loot').offsetHeight + 14; return { x: m, y: top, w: w - m * 2, h: Math.max(140, h - top - b) }; }
const at = p => ({ x: F.r.x + p.x * F.r.w, y: F.r.y + p.y * F.r.h });
// Every visit finds fresh ground: no old holes, new places and a new draw of what lies there.
function enter(i) { if (SV.on && !SV.quiet) return SV.enter(i); audio(); F.i = i; if (!SITES[i].secret || !W.ended) { site().t = null; site().holes = []; bury(i); } F.best = F.p = null; F.myth = null; F.trail = []; F.charge = F.deep = 0; F.heard = null; mythHere(); back = 'field'; show('field'); detPaint(); dashPaint(); F.r = null; sizeField(); F.x = F.tx = F.r.x + F.r.w * .5; F.y = F.ty = F.r.y + F.r.h * .5; camera(0); F.sig = F.vx = F.vy = 0; F.spark = []; const sec = SITES[i].secret; $('fName').textContent = siteTx(i)[0]; $('fLine').textContent = SITES[i].line ? SITES[i].line[S.lang] : siteTx(i)[2]; $('fTip').textContent = t(sec ? 'listen' : 'sweep') + (matchMedia('(hover:hover)').matches ? ' ' + t('byClick') : ''); $('ground').setAttribute('aria-label', t('sweepKeys')); $('dash').classList.toggle('mute', !!sec); $('fFree').innerHTML = freeStrip(); noise(500, .5, .12); dayTick(); boostSpot(); askScan(true); }
// Which scan? Shown on arrival, so nothing starts by itself. The panel below keeps both buttons as well.
function askScan(on) {
  const el = $('which'); if (el.hidden = !on) return; const m = t('wh'), sec = SITES[F.i].secret, n = Math.floor(energyNow()), secs = v => v.toLocaleString(loc(), { maximumFractionDigits: 1 }), time = ECON.scanSecs * (using('battery') ? 1.5 : 1) * (1 + fx('secs')), card = (deep, i, h, cost, L) => `<button class="wh ${deep ? 'dp' : ''}" data-deep="${deep ? 1 : ''}" ${n < cost ? 'data-poor="1"' : ''}>${ic(i)}<b>${h}</b><em>${cost ? m.costE.replace('{n}', cost) : m.free}</em><span>${L.map(q => `<i>${q}</i>`).join('')}</span></button>`;
  el.innerHTML = `<div class="whh"><h3>${m.h}</h3><p>${m.have.replace('{a}', scanPrice(false)).replace('{d}', scanPrice(true)).replace('{n}', num(n))}</p><button class="xb" id="wX" aria-label="${t('close')}">${ic('x')}</button></div><div class="whs">${card(false, 'sonar', m.a, scanPrice(false), [m.secs.replace('{n}', secs(time)), m.lv.replace('{l}', m.lay[Math.min(2, level() - 1)]), m.near])}${sec ? '' : card(true, 'layers', m.b, scanPrice(true), [m.secs.replace('{n}', secs(time)), m.lv.replace('{l}', m.lay[Math.min(2, level())]), m.far.replace('{n}', Math.round((ECON.deepRange - 1) * 100))])}</div>${sec || !haveBoosts().length ? '' : `<div class="bsr">${boostRow()}</div>`}${freeStrip('w')}`; dayTick();
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.bs) return; if (b.id === 'wX') { askScan(false); $('ground').focus({ preventScroll: true }); return; } startScan(!!b.dataset.deep); }; el.querySelector('.wh').focus({ preventScroll: true });
}
function startScan(deep) {
  if (view !== 'field') return; if (SV.on) return SV.scan(deep); askScan(false); audio(); const lens = deep && using('deep3'), cost = scanPrice(deep); if (cost && !useEnergy(cost)) { toast(t('noEnergyScan', { n: cost })); dashPaint(); return; } S.stat.scans++;
  if (!SITES[F.i].secret && !alive(F.i)) { bury(F.i); F.trail = []; F.heard = null; sizeField(); toast(t('fresh')); }
  F.fresh = false; if (lens) boostSpend('deep3'); if (deep) S.stat.deep++; if (F.charm) { F.charm = false; if (S.boost.fortune > 0) boostSpend('fortune'); } const secs = ECON.scanSecs * (using('battery') ? 1.5 : 1) * (1 + fx('secs')); wearTal(); if (using('battery')) boostSpend('battery'); save();
  F.charge = Math.max(0, F.charge) + secs; F.full = F.charge; if (deep) F.deep = Math.max(0, F.deep) + secs; tone(deep ? 196 : 262, 0, .5, .12, 'triangle'); tone(deep ? 392 : 523, .09, .6, .1, 'triangle'); if (deep) tone(784, .18, .7, .08, 'triangle'); buzz(20); dashPaint(); $('ground').focus({ preventScroll: true });
}
// "Excavate" on the map: pay, skip the detector, dig one hole and take what comes up.
async function blindDig(i) {
  audio(); if (SV.on) return SV.blind(i); if (!useEnergy(digCost())) { toast(t('noEnergy', { m: EN().every })); return; }
  enter(i); const k = Math.random() < ECON.digHit + fx('luckyDig') / 100 ? oneAt(i, layer(false)) : -1, p = k >= 0 ? { k, x: .5, y: .45, v: 80 } : { j: pickJunk(i), x: .5, y: .45, v: 12 }; askScan(false); noise(300, .25, .4); openPit({ p, d: 0, s: 1 }); D.blind = true;
}
const onward = () => { if (D.blind) { D.blind = false; leave(); } else show('field'); };
function dashPaint() { const on = F.charge > 0, b = (id, i, l, s2) => { $(id).innerHTML = `${ic(i)}<span>${l}${s2 ? `<small>${s2}</small>` : ''}</span>`; }; b('bScan', 'sonar', t('scanNow'), t('wh').costE.replace('{n}', scanPrice(false))); b('bDeep', 'layers', t('deepNow'), t('wh').costE.replace('{n}', scanPrice(true))); b('bDig', 'pick', t('dig'), t('wh').costE.replace('{n}', EN().dig));   /* every action shows its Energy cost first (C7) */ $('bDig').classList.toggle('hot', on); boostPaint(); }
function mythHere() { if (SV.on) return SV.myth(); F.myth = null; if (Shared.state !== 'live' || F.i < 0 || SITES[F.i].secret) return; const r = rumour(); if (r && r.w === S.world && r.site === F.i && !r.taken) F.myth = { myth: r.i, day: r.day, x: r.x, y: r.y, v: 98 }; }
function detPaint() { const l = level(); $('bSwap').innerHTML = `<img src="img-c22ee04e/scan/medal.webp" alt=""><span><small>${t('ranks')[rank()]}</small><b>${det()[S.lang][0]} T${det().tier} · ${['I', 'II', 'III'][l - 1]}</b><i>${[1, 2, 3].map(k => `<u class="${k <= l ? 'on' : ''}"></u>`).join('')}</i></span>`; $('bSwap').setAttribute('aria-label', `${t('swap')}: ${det()[S.lang][0]}. ${t('coils')[l - 1]}`); }
function swap() { if (S.owned.length < 2) { toast(t('swapOne')); return; } const own = DETECTORS.filter(d => S.owned.includes(d.id)); const nx = own[(own.findIndex(d => d.id === S.det) + 1) % own.length].id; if (SV.on) { SV.det(nx, () => { F.trail = []; detPaint(); lootPaint(); tone(520, 0, .25, .08, 'triangle'); toast(`${det()[S.lang][0]}. ${det()[S.lang][1]}`); }); return; } S.det = nx; save(); F.trail = []; detPaint(); lootPaint(); tone(520, 0, .25, .08, 'triangle'); toast(`${det()[S.lang][0]}. ${det()[S.lang][1]}`); $('ground').focus({ preventScroll: true }); }
function sizeField() {
  const c = $('ground'), w = c.clientWidth, h = c.clientHeight; if (!w) return; { const r = c.getBoundingClientRect(); F.left = r.left; F.top = r.top; } boostSpot(); const q = Math.min(devicePixelRatio || 1, window.UI2 && window.GFX ? { low: 1, balanced: 1.1, high: 1.5 }[GFX.level] : document.documentElement.classList.contains('phone') ? 1.1 : 1.5),   /* new layout: the graphics setting (drawing only; the detector works in screen pixels) */ fx = F.r ? (F.x - F.r.x) / F.r.w : .5, fy = F.r ? (F.y - F.r.y) / F.r.h : .5; F.w = w; F.h = h; F.q = q; c.width = w * q; c.height = h * q;
  const V = F.v = rect(), wide = V.w > V.h * 1.25, side = innerWidth > 860 ? $('loot').offsetWidth + 34 : V.x + 14; F.base = Math.sqrt(V.w * V.h); F.r = { x: V.x + 14, y: V.y + 10, w: V.w * (wide ? 1.9 : 2.6), h: V.h * (wide ? 1.9 : 1.4) }; F.W = F.r.x + F.r.w + side; F.H = F.r.y + F.r.h + h - V.y - V.h;
  F.x = F.tx = F.r.x + fx * F.r.w; F.y = F.ty = F.r.y + fy * F.r.h; F.p = null; camera(0); setScene(); for (const p of site().holes) dent(at({ x: p[0], y: p[1] }), p[2]);
}
// The view follows the coil once it leaves the middle of the screen. dt 0: jump there at once.
function camera(dt) {
  const V = F.v, C = F.cam || (F.cam = { x: 0, y: 0 }), go = (c, p, a, b, max) => { let g = c; if (p - g < a) g = p - a; if (p - g > b) g = p - b; g = clamp(g, 0, Math.max(0, max)); return dt ? c + (g - c) * (1 - Math.exp(-dt * (F.p ? 4.2 : 7))) : g; }, side = innerWidth > 860 ? $('loot').offsetWidth * .5 : 0, mx = V.x + V.w / 2 - side, my = V.y + V.h / 2;
  C.x = go(dt ? C.x : F.x - mx, F.x, mx - V.w * .29, mx + V.w * .29, F.W - F.w); C.y = go(dt ? C.y : F.y - my, F.y, my - V.h * .25, my + V.h * .25, F.H - F.h);
}
function hole(o, p, hit) { const G = GROUND[SITES[F.i].ground], r = hit ? 25 : 19; o.save(); o.translate(p.x, p.y); o.fillStyle = G.soil[1]; for (let k = 0; k < 26; k++) { const a = k * 2.4, d = r * (1 + .55 * hash2(k, p.x | 0)); o.globalAlpha = .85; o.beginPath(); o.arc(Math.cos(a) * d, Math.sin(a) * d * .8, 2 + 5 * hash2(k, 9), 0, TAU); o.fill(); } o.globalAlpha = 1; const g = o.createRadialGradient(-r * .2, r * .25, 2, 0, 0, r); g.addColorStop(0, G.soil[0]); g.addColorStop(1, 'rgba(0,0,0,.8)'); o.fillStyle = g; o.beginPath(); o.ellipse(0, 0, r, r * .8, 0, 0, TAU); o.fill(); if (hit) { o.fillStyle = 'rgba(230,169,78,.9)'; o.beginPath(); o.arc(0, 0, 3.5, 0, TAU); o.fill(); } o.restore(); }
// The strongest signal under the coil. blind: what is really there, power or not.
function nearest(blind) {
  if (!blind && F.charge <= 0) return null; const sec = SITES[F.i].secret, lv = eff(), D0 = det(), deep = F.deep > 0 ? ECON.deepRange : 1, dist = p => { const q = at(p); return Math.hypot(q.x - F.x, q.y - F.y); }, near = (d, R, p) => { let s = clamp(1 - d / R); s = s * s * (3 - 2 * s); return !sec && depthOf(p) > lv ? s * .24 : s; };
  let m = null; if (F.myth) { const d = dist(F.myth), s = near(d, F.base * .22 * deep * (1 + fx('mythEar')), F.myth); if (s > .02) m = { p: F.myth, d, s }; if (m && d < reach(F.myth) && MYTH_DEPTH <= lv) return m; }
  let b = null, bs = 0; const R = F.base * (sec ? 1.15 : (.165 + level() * .012) * D0.range * (1 + fx('range')) * deep); const sense = D0.quiet === 'scrap' || fx('scrapSense') > 0; for (const p of site().t || []) { if (!sec && (D0.quiet === 'iron' && p.v < 40 || sense && p.j != null)) continue; const d = dist(p), s = near(d, R, p); if (s > bs) { bs = s; b = { p, d, s }; } } return m && m.s >= bs ? m : b;
}
const reach = p => Math.max(F.base * .05, 24) * (SITES[F.i].secret ? 1.15 : p.myth != null ? 1 : det().reach * (1 + fx('reach')));
function doDig(e) {
  if (view !== 'field') return; audio();
  // the coil slips off the spot on the way to the button, or while clicking: dig where it last rang clearly
  if (e && F.best && F.t - F.best.t < (e.currentTarget === $('bDig') ? 3 : .5)) { const q = nearest(true); if (!q || q.d >= reach(q.p)) { F.x = F.tx = F.best.x; F.y = F.ty = F.best.y; } }
  const n = nearest(true), hit = n && n.d < reach(n.p); if (F.charge <= 0 && !(hit && F.heard === n.p)) { toast(t('needScan')); $('bScan').focus({ preventScroll: true }); return; }
  if (hit) { if (!SITES[F.i].secret && depthOf(n.p) > eff()) { toast(t('tooDeep', { coil: t('coils')[level() - 1] })); tone(130, 0, .5, .1); return; } if (!useEnergy(digCost())) { toast(t('noEnergy', { m: EN().every })); tone(130, 0, .5, .1); return; } noise(300, .25, .4); openPit(n); return; }
  const st = site(); if (st.holes.some(h => { const q = at({ x: h[0], y: h[1] }); return Math.hypot(q.x - F.x, q.y - F.y) < 24; })) { toast(t('dug')); return; }
  st.holes.push([(F.x - F.r.x) / F.r.w, (F.y - F.r.y) / F.r.h, 0]); if (SV.on) SV.hole((F.x - F.r.x) / F.r.w, (F.y - F.r.y) / F.r.h); S.stat.digs++; S.stat.empty++; save(); dent({ x: F.x, y: F.y }, 0); clods(F.x, F.y); noise(260, .3, .45); buzz(30); toast(t('empty'));
}
function clods(x, y) { const c = GROUND[SITES[F.i].ground].soil; for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 130; F.spark.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, r: 2 + Math.random() * 4, c: c[i % 2], l: .7 }); } }
let pulseT = 0, pulseA = 0;
function fieldFrame(dt) {
  const o = $('ground').getContext('2d'), K = F.keys, v = 210 * dt, here = view === 'field'; if (K.ArrowLeft) F.tx -= v; if (K.ArrowRight) F.tx += v; if (K.ArrowUp) F.ty -= v; if (K.ArrowDown) F.ty += v;
  if (F.p && here) { F.tx = F.p[0] + F.cam.x; F.ty = F.p[1] + F.cam.y; }
  F.tx = clamp(F.tx, 26, F.W - 26); F.ty = clamp(F.ty, 34, F.H - 34);   // anywhere on the ground, also beyond the part where things lie if (here && F.myth && Shared.claims[MYTHS[F.myth.myth].id]) F.myth = null;
  // The coil hangs on a spring: it stays close to the mouse, gathers speed and settles without a jerk. In small steps, so a slow frame does not make it jump.
  { const fg = F.touchy ??= document.documentElement.classList.contains('phone'), k = F.charge > 0 ? (fg ? 620 : 340) : (fg ? 700 : 420), c = 2 * Math.sqrt(k) * .94, top = F.base * (F.charge > 0 ? (fg ? 4.6 : 2.6) : (fg ? 7 : 5));   /* under a finger the coil keeps up: stiffer and faster than with a mouse */ let left = dt; while (left > 0) { const h = Math.min(left, .008); left -= h; F.vx += ((F.tx - F.x) * k - F.vx * c) * h; F.vy += ((F.ty - F.y) * k - F.vy * c) * h; const v2 = Math.hypot(F.vx, F.vy); if (v2 > top) { F.vx *= top / v2; F.vy *= top / v2; } F.x += F.vx * h; F.y += F.vy * h; } } F.t += dt; { const cx = F.cam.x, cy = F.cam.y; camera(dt); if (F.p && here) { F.x = clamp(F.x + F.cam.x - cx, 26, F.W - 26); F.y = clamp(F.y + F.cam.y - cy, 34, F.H - 34); } }   // while the view moves, the coil moves with it and stays under the mouse

  if (here && F.charge > 0) { F.charge -= dt; F.deep = Math.max(0, F.deep - dt); if (F.charge <= 0) { F.charge = F.deep = 0; tone(300, 0, .3, .1, 'triangle'); tone(200, .12, .4, .1, 'triangle'); dashPaint(); toast(t('scanEnd') + (F.heard ? ' ' + t('lastHint') : '')); } }
  const n = here ? nearest() : null, sec = SITES[F.i].secret, s = n ? n.s : 0, myth = !!n && n.p.myth != null; if (s > .5) F.heard = n.p; if (s > .86 && n.d < reach(n.p)) F.best = { x: F.x, y: F.y, t: F.t }; F.sig += (s - F.sig) * (1 - Math.exp(-dt * 12)); const jit = n ? (1 - s) * 7 * (vnoise(F.t * 9, 3) - .5) * 2 + (n.p.v < 40 ? (vnoise(F.t * 14, 8) - .5) * 12 : 0) : 0, vdi = n ? clamp(n.p.v + jit, 2, 99) : 0; F.vdi += ((n ? vdi : 0) - F.vdi) * (1 - Math.exp(-dt * 11)); pulseA = Math.max(0, pulseA - dt * 2.6);
  if (here) {
    if (sec) { hum(0); pulseT -= dt; if (pulseT <= 0 && F.charge > 0) { pulseT = lerp(1.35, .11, Math.pow(s, .8)); pulseA = 1; tone(lerp(220, 660, s), 0, .22, .05 + s * .11, 'triangle'); if (s > .9) buzz(12); } }
    else if (myth) hum(.02 + s * .1, 98, 430 + 260 * s + Math.sin(F.t * 11) * (50 + 90 * s)); else hum(s > .03 ? (.018 + s * .10) * (vdi < 40 && vnoise(F.t * 30, 1) < .35 ? .2 : 1) : 0, vdi);
    { const nd = (-88 + 176 * (sec ? 0 : F.vdi) / 100).toFixed(1); if (F.nd !== nd) { F.nd = nd; $('needle').setAttribute('transform', `rotate(${nd} 135 132)`); } }   // the needle's drawing changes only when it moves const lv = sec ? 0 : Math.round(F.sig * 13);if (F.lv !== lv) { F.lv = lv; [...$('bars').children].forEach((b, i) => b.className = i < lv ? 'on' : ''); } $('dash').classList.toggle('myth', myth); $('dash').classList.toggle('deep', F.deep > 0); $('charge').style.width = `${clamp(F.charge / F.full) * 100}%`;
    const deepIt = n && depthOf(n.p) > eff(), say = (id, a, b) => { const v = b ? `${a}|${b}` : a, e = $(id); if (e.dataset.v !== v) { e.dataset.v = v; e.innerHTML = b ? `${a} <small>(${b})</small>` : a; } };
    say('dSig', F.charge <= 0 ? t('off') : sec ? '?' : t(s < .03 ? 'sNone' : s < .4 ? 'sFaint' : s < .86 ? 'sGood' : 'sStrong'), s >= .86 && !sec && !deepIt ? t('sHere') : ''); if (sec) say('dTar', '?'); else if (s < .03) say('dTar', t('mNone')); else if (deepIt) say('dTar', t('mUnknown'), t('mDeep')); else if (myth) say('dTar', t('mSignal')); else if (vdi < 39) say('dTar', t('mIron'), t('mScrap')); else say('dTar', t('mRelic'), t(vdi < 47.5 ? 'mOdd' : vdi < 65 ? 'mBronze' : vdi < 83 ? 'mSilver' : 'mGold').toLowerCase());
    if (det().trail && !sec && s > .05 && !myth) { const l = F.trail[F.trail.length - 1]; if (!l || Math.hypot(l.x - F.x, l.y - F.y) > 15) { F.trail.push({ x: F.x, y: F.y, s }); if (F.trail.length > 260) F.trail.shift(); } }
  }
  F.spark = F.spark.filter(p => (p.l -= dt) > 0); for (const p of F.spark) { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  scanDraw(o, dt, n, s, sec, myth);
}

// A mythic relic belongs to whoever is first, so ask the shared island before showing it.
async function lift() {
  if (SV.on) return SV.finish(); D.busy = true; const p = D.p, me = MYTHS[p.myth]; $('pTip').textContent = t('mClaim'); const r = await Shared.claim(me.id, p.day, S.nick); D.on = false; if (view !== 'pit') return;
  if (!r.ok) { if (r.by) { F.myth = null; F.late = me.id; } show('field'); toast(r.by ? t('mLate', { n: who(r.by) }) : t('mErr')); tone(140, 0, .6, .12, 'square'); return; }
  F.myth = null; S.stat.digs++; S.stat.found++; S.stat.blows += D.hits; site().holes.push([p.x, p.y, 1]); dent(at(p), 1); gain(XP.mythic); save(); revealMyth(p.myth, true);
}
function finish() {
  if (SV.on) return SV.finish(); D.on = false; S.stat.digs++; S.stat.blows += D.hits; const st = site(), p = D.p; st.t = st.t.filter(q => q !== p); if (F.heard === p) F.heard = null; st.holes.push([p.x, p.y, 1]); dent(at(p), 1);
  if (D.r) { const l0 = level(), dup = has(p.k), first = !W.seen[p.k]; D.cond = Math.min(100, D.cond + fx('gentle')); give(S.world, p.k, D.cond); S.stat.found++; if (D.cond >= 95) S.stat.clean++; if (D.lossPull) S.stat.early++; if (D.r.r === 'original') { gain(XP.original); W.ended = true; save(); ending(); return; } const up = []; if (level() > l0) up.push(t('coilUp', { coil: t('coils')[level() - 1] })); const full = dup ? null : setsOf(S.world).find(q => q.items.includes(p.k) && q.items.every(k => has(k))); if (full) up.push(t('setNow', { s: full.name, v: num(setWorth(S.world, full)) })); const xp = Math.round(XP[D.r.r] * (.5 + D.cond / 200) * (first ? XP.first : 1) * (D.cond >= 95 ? XP.clean : 1) * (1 + fx('xp'))) + (full ? XP.set : 0); up.push(...gain(xp)); save(); revealFind(p.k, D.cond, up, dup, first, [D.hits ? t('whyHit', { n: D.hits, v: D.lossHit }) : '', D.lossPull ? t('whyPull', { v: D.lossPull }) : ''].filter(Boolean).join(' ') || t('whyClean'), xp); }
  else { S.junk += (JUNK[p.j].n || 1) + Math.round(fx('smelt')); S.stat.junk++; const up = gain(XP.scrap); save(); revealJunk(p.j, up); }
}

/* ---------- finds ---------- */
// On the reward screen a painted relic comes from its own large picture (img-c22ee04e/cut), the others are drawn.
const bigArt = (k, m) => { if (!(k in PAINT)) return copy(relicArt(k, m, 512)); const i = new Image(); i.src = `img-c22ee04e/cut/${k}.webp`; i.alt = ''; i.decoding = 'async'; return i; };
function frame(html, color, art) { $('reveal').style.setProperty('--rc', color); show('reveal'); $('rBox').innerHTML = html; $('rBox').classList.remove('rv2'); if (art) $('rBox').querySelector('.art').append(art); $('reveal').scrollTop = 0; if (typeof revealWrap === 'function') requestAnimationFrame(() => revealWrap('other')); }
const sells = k => RELICS[k].r !== 'original';
const xpLine = n => { const l = lvOf(S.xp), a = xpAt(l), b = xpAt(l + 1); return `<div class="xpl"><b>+${n} XP</b><span>${t('lvN', { n: l })}</span>${bar((S.xp - a) / (b - a))}</div>`; };
function revealFind(k, c, up, dup, first, why = '', xp = 0) {
  const r = RELICS[k], x = relTx(k), v = worth(S.world, k, c); back = 'field';
  frame(`<div class="art"><div id="rays"></div></div><span class="tag">${t(r.r)}</span><h2>${x[0]}</h2><p>${x[1]}</p><p>${why}</p>${condTag(c)}<p>${t(dup ? 'dup' : 'firstOne')} ${t('worthNow', { v: num(v) })}</p>${r.f && first ? `<div class="piece">${fragCut(S.world, r.s)}<span><b>${fragName(S.world, r.s)}</b><br><i>“${stoneTx(S.world, r.s)[1]}”</i><br>${t('fragGot')}</span></div>` : ''}${xp ? xpLine(xp) : ''}${up.map(u => `<p class="up">${u}</p>`).join('')}<div class="row mid"><button class="g" id="rOk">${t('keepIt')}</button><button class="b" id="rSell">${t('sellNow')}</button></div>`, hue[r.r], bigArt(r.k, r.m)); chord(r.r); buzz([20, 40, 60]);
  $('rOk').onclick = onward; $('rSell').onclick = () => askLot([k], '', S.world, onward); if (typeof revealWrap === 'function') revealWrap('find', k, c); $('rOk').focus({ preventScroll: true });
}
const chaChing = () => { tone(1320, 0, .18, .08, 'triangle'); tone(1760, .07, .35, .09, 'triangle'); };
function revealJunk(j, up = []) { back = 'field'; frame(`<div class="art"></div><span class="tag" style="color:#cbb7a6">${t('junk')}</span><h2>${JUNK[j][S.lang]}</h2><p>${t('junkLine', { n: scrapPer() })}</p>${xpLine(XP.scrap)}${up.map(u => `<p class="up">${u}</p>`).join('')}<div class="row mid"><button class="g" id="rOk">${t('toss')}</button></div>`, '#6d5a4c', bigArt(JUNK[j].k, JUNK[j].m || 'iron')); tone(160, 0, .3, .12, 'square'); $('rOk').onclick = onward; $('rOk').focus({ preventScroll: true }); }
function finalPic(w, size) { if (w === 0) { const i = new Image(); i.src = 'relic.webp'; i.alt = ''; return i; } const r = WORLDS[w].relics[origOf(w)]; return copy(relicArt(r.k, r.m, size)); }
function ending() { back = 'map'; frame(`<div class="art"><div id="rays"></div></div><span class="tag">${t('original')}</span><h2 style="font-size:clamp(44px,7vw,68px)">${t('endTitle')}</h2><p>${WD.done[S.lang]}</p><p class="up">${relTx(origOf(S.world))[0]}</p><div class="row mid"><button class="g" id="rOk">${t('endKeep')}</button></div>`, hue.original, finalPic(S.world, 640)); chord('original'); buzz([20, 40, 60, 40, 90]); $('rOk').onclick = leave; $('rOk').focus({ preventScroll: true }); }
function leave() { if (SV.on) SV.leave(); const st = site(); if (st && !(SITES[F.i].secret && W.ended)) { st.t = null; st.holes = []; } save(); back = 'map'; F.i = -1; F.charge = F.deep = 0; hum(0); if (MAP.ready) { MAP.back(); MAP.look(sel); } show(root); document.documentElement.classList.remove('roam'); }

