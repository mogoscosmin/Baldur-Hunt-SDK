// The Quests screen (GDD v2.0 §8) and the first-session tutorial.
// The game server counts the quests and pays them (server/quest.mjs, the same engine as quest.js); this page only shows what it sends.
// Without the server (the website's demo) the quests are shown as they would start, and the page says how to take part.
const QE = makeQuests({ rng, has: (st, c) => { const [k, w] = String(c).split('@'), v = st.w[+w]; return k === 'solved' ? !!(v && v.solved) : k === 'ended' ? !!(v && v.ended) : k === 'open' ? isOpen(+w) : false; } });
const QTX = {
  quests: 'Quests', qCaps: 'Journey \u2022 Daily \u2022 Weekly \u2022 Story', qText: 'Short goals for every day and longer ones for the week, the first seven days of a hunter and the secrets of each map. Quests give Energy, XP, kits, tools and cosmetics.',
  qToday: 'Today\u2019s quests', qHow: 'How to play', qTabs: { journey: 'Journey', daily: 'Daily', weekly: 'Weekly', story: 'Story' },
  qSub: { journey: 'Day {a} of 7', daily: '{a} of {b} done', weekly: '{a} of {b} done', story: '{a} chains' },
  qClaim: 'Claim', qClaimed: 'Claimed', qGoing: 'In progress', qChange: 'Change', qLocked: 'Opens in {h}', qDay: 'Day {n}', qChapter: 'Step {a} of {b}', qDone: 'Finished',
  qMap: 'Opens with {m}', qGot: 'Claimed: {r}', qNothing: 'Claimed.', qReady: '{n} ready to claim', qEnergyDay: 'Energy from daily quests today', qEnergyWeek: 'Energy from weekly quests this week',
  qResetD: 'New daily quests in', qResetW: 'New weekly quests in', qRules: 'How quests work', qRule1: 'The game server counts every quest from what you really do; nothing is counted twice.',
  qRule2: 'Quests give Energy, XP, kits, tools, scrap and cosmetics. They never give Gems.', qRule3: 'A missed day loses nothing: journey days wait for you and the story keeps its place.',
  qRule4: 'You may change one unstarted daily quest a day.', qDemo: 'Quests are counted by the game server. Play in the app, or sign in, to take part.',
  qKinds: { daily: 'Daily', weekly: 'Weekly', journey: 'Journey', story: 'Story' },
  qStory: { 's.mirror': ['The Secret of the Black Mirror', 'Salt, fragments and a stone that speaks: follow the merchants\u2019 dead to the lake.'], 's.sun': ['The Secret of the Buried Sun', 'Under the glass field the sands keep a sun that never set.'], 's.lake': ['The Secret of the Moonlit Lake', 'Whale Rock, a frozen inscription and the lake that holds the moon.'] },
  qR: { en: '+{n} Energy', xp: '+{n} XP', kits: ['+1 excavation kit', '+{n} excavation kits'], restore: ['+1 restoration tool', '+{n} restoration tools'], junk: '+{n} scrap' },
  qEv: {
    find: ['Dig up a relic', 'Dig up {n} relics'], careful: ['Lift a relic at 90% or better', 'Lift {n} relics at 90% or better'], newRelic: ['Find a relic not yet in your Museum', 'Find {n} relics not yet in your Museum'],
    scrap: ['Dig up scrap', 'Dig up scrap {n} times'], restore: ['Restore a relic', 'Restore {n} relics'], whole: ['Restore a relic to 100%', 'Restore {n} relics to 100%'], dig: ['Finish an excavation', 'Finish {n} excavations'],
    scan: ['Run a scan', 'Run {n} scans'], deep: ['Run a deep scan', 'Run {n} deep scans'], zoneD: ['Search a zone today', 'Search {n} different zones today'], zoneW: ['Search a new zone', 'Search {n} different zones'],
    enter: ['Enter a zone', 'Enter {n} zones'], frag: ['Set an inscription fragment', 'Set {n} inscription fragments'], solve: ['Complete the inscription', 'Complete the inscription'],
    secret: ['Enter the hidden site', 'Enter the hidden site'], original: ['Recover the relic of the hidden site', 'Recover the relic of the hidden site'], set: ['Complete a set', 'Complete {n} sets'],
    forge: ['Forge a relic', 'Forge {n} relics'], salvage: ['Salvage a relic', 'Salvage {n} relics'], talisman: ['Set a talisman into your detector', 'Set {n} talismans']
  },
  qAt: { zone: '{t} at {z}', map: '{t} on {m}' },
  qIc: { find: 'pick', careful: 'heart', newRelic: 'hall', scrap: 'cube', restore: 'tools', whole: 'check', dig: 'pick', scan: 'sonar', deep: 'layers', zoneD: 'map', zoneW: 'map', enter: 'pin', frag: 'slab', solve: 'book', secret: 'lock', original: 'crown', set: 'orbs', forge: 'anvil', salvage: 'cube', talisman: 'star4' },
  tut: [
    ['Welcome, hunter', 'Tap a zone on the island to start searching for relics.'],
    ['Choose a scan', 'A normal scan costs 1 Energy. A deep scan costs 6 and reads one layer deeper.'],
    ['Listen to the detector', 'Move the detector over the ground. The needle and the sound rise near a relic. When the signal is strong, tap Excavate.'],
    ['Dig with care', 'Dig with the shovel, then brush the relic free. Lift it only when it is clear, or it gets damaged.'],
    ['Your first find', 'It goes to your Museum. Damaged relics can be restored in the Workshop.'],
    ['Quests', 'Quests give Energy, XP and tools. Open them from the scroll at the top. Day 1 of your journey is waiting.']
  ],
  tutNext: 'Got it', tutSkip: 'Skip the tutorial'
};
for (const [k, v] of Object.entries(QTX)) TEXT.en[k] = v;
IC.quest = 'M7 3.500h10.500a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7M7 3.500a2.500 2.500 0 0 0-2.500 2.500v1.500h4M7 3.500a2.500 2.500 0 0 1 2.500 2.500v12.500a2 2 0 0 0 2 2M12 9h4.500M12 12.500h4.500M12 16h3';

const QS = { tab: '' };
const qView = () => SV.on && SV.quests ? SV.quests : QE.view(structuredClone(S), Date.now(), QE.defs());
const qPlace = (ev, s) => { const [, at] = ev.split('@'); if (!at) return s; const [w, i] = at.split('.').map(Number), m = (WORLDS[w] || {}).name ? WORLDS[w].name[S.lang] : '';
  if (i != null && !isNaN(i) && WORLDS[w] && WORLDS[w].sites[i]) return t('qAt').zone.replace('{t}', s).replace('{z}', WORLDS[w].sites[i][S.lang][0]); return /hidden site|inscription/.test(s) ? `${s} (${m})` : t('qAt').map.replace('{t}', s).replace('{m}', m); };
const qText = (ev, n) => { const k = ev.split('@')[0], T = t('qEv')[k]; return qPlace(ev, T ? (n === 1 ? T[0] : T[1]).replace('{n}', num(n)) : ev); };
const qIcon = ev => ic(t('qIc')[ev.split('@')[0]] || 'star');
const qRew = r => Object.entries(r || {}).filter(([k, v]) => v).map(([k, v]) => { if (k === 'cos') { const g = good(v); return `<span class="qr cos">${ic('spark')}${g ? goodName(g) : v}</span>`; } const T = t('qR')[k], s = Array.isArray(T) ? (v === 1 ? T[0] : T[1]) : T;
  return `<span class="qr ${k}">${ic({ en: 'bolt', xp: 'star4', kits: 'pick', restore: 'tools', junk: 'cube' }[k] || 'gift')}${s.replace('{n}', num(v))}</span>`; }).join('');
function questGot(g) { const s = Object.entries(g || {}).filter(([, v]) => v).map(([k, v]) => { if (k === 'cos') { const x = good(v); return x ? goodName(x) : v; } const T = t('qR')[k], s = Array.isArray(T) ? (v === 1 ? T[0] : T[1]) : T; return s.replace('{n}', num(v)); }).join(', '); return s ? t('qGot').replace('{r}', s) : t('qNothing'); }
const qBar = (n, need) => `<div class="qp">${bar(need ? n / need : 0)}<b>${num(Math.min(n, need))} / ${num(need)}</b></div>`;
const qLeft = ms => { const s = Math.max(0, Math.round(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? `${d}d ${h}h` : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function questBadge() { const b = $('bQuest'); if (!b) return; const n = SV.on && SV.quests ? SV.quests.ready : 0; b.classList.toggle('on', n > 0); const e = b.querySelector('em'); if (e) { e.textContent = n || ''; e.hidden = !n; } }

function openQuests(tab) {
  back = 'quests'; const V = qView(), live = !!(SV.on && SV.quests); if (tab) QS.tab = tab;
  const dayNo = Math.min(7, V.day - V.born + 1), dDone = V.daily.filter(x => x.c).length, wDone = V.weekly.filter(x => x.c).length;
  if (!QS.tab) QS.tab = V.journey.some(j => j.open && !j.c) && dayNo <= 7 ? 'journey' : 'daily';
  const tabs = [['journey', 'route', t('qSub').journey.replace('{a}', dayNo)], ['daily', 'clock', t('qSub').daily.replace('{a}', dDone).replace('{b}', V.daily.length)], ['weekly', 'bars', t('qSub').weekly.replace('{a}', wDone).replace('{b}', V.weekly.length)], ['story', 'book', t('qSub').story.replace('{a}', V.story.filter(s => s.open).length)]];
  const rdy = k => k === 'journey' ? V.journey.filter(j => j.open && !j.c && j.tasks.every(x => x.n >= x.need)).length : k === 'story' ? V.story.filter(s => s.open && s.step && s.step.n >= s.step.need).length : V[k].filter(x => !x.c && x.n >= x.need).length;
  const btn = (kind, id, done, c) => !live ? '' : c ? `<button class="b" disabled>${ic('check')}${t('qClaimed')}</button>` : done ? `<button class="g" data-qc="${kind}|${id}">${ic('gift')}${t('qClaim')}</button>` : `<button class="b" disabled>${t('qGoing')}</button>`;
  const card = (kind, x) => { const done = x.n >= x.need; return `<section class="card qc ${x.c ? 'c' : done ? 'ok' : ''}"><p class="qk">${qIcon(x.ev)}${t('qKinds')[kind]}${kind === 'daily' && live && V.roll && !x.c && !x.n ? `<button class="qrr" data-qr="${x.id}" aria-label="${t('qChange')}">${ic('swap')}${t('qChange')}</button>` : ''}</p><h3>${qText(x.ev, x.need)}</h3><span class="qbig">${qIcon(x.ev)}</span>${qBar(x.n, x.need)}<div class="qrw">${qRew(x.r)}</div>${btn(kind, x.id, done, x.c)}</section>`; };
  const jcard = j => { const done = j.open && j.tasks.every(x => x.n >= x.need); return `<section class="card qc ${j.c ? 'c' : done ? 'ok' : ''} ${j.open ? '' : 'lk'}"><p class="qk">${ic(j.open ? 'route' : 'lock')}${t('qDay').replace('{n}', j.d)}</p><ul class="qt">${j.tasks.map(x => `<li class="${x.n >= x.need ? 'ok' : ''}">${ic(x.n >= x.need ? 'check' : t('qIc')[x.ev.split('@')[0]] || 'star')}<span>${qText(x.ev, x.need)}</span><b>${num(Math.min(x.n, x.need))}/${num(x.need)}</b></li>`).join('')}</ul><div class="qrw">${qRew(j.r)}</div>${j.open ? btn('journey', j.d, done, j.c) : `<button class="b" disabled>${ic('lock')}${t('qLocked').replace('{h}', qLeft((V.born + j.d - 1) * 864e5 - Date.now()))}</button>`}</section>`; };
  const scard = s => { const [nm, line] = t('qStory')[s.id] || [s.id, '']; const st = s.step, done = st && st.n >= st.need;
    return `<section class="card qc st ${!s.open ? 'lk' : !st ? 'c' : done ? 'ok' : ''}"><p class="qk">${ic(s.open ? 'book' : 'lock')}${s.open ? (st ? t('qChapter').replace('{a}', s.s + 1).replace('{b}', s.of) : t('qDone')) : t('qMap').replace('{m}', WORLDS[s.map].name[S.lang])}</p><h3>${nm}</h3><p class="ql">${line}</p>
      <ol class="qt">${s.steps.map((x, i) => `<li class="${i < s.s ? 'ok' : i === s.s && s.open ? 'now' : ''}">${ic(i < s.s ? 'check' : i === s.s ? t('qIc')[x.ev.split('@')[0]] || 'star' : 'lock')}<span>${qText(x.ev, x.need)}</span>${i === s.s && st ? `<b>${num(Math.min(st.n, st.need))}/${num(st.need)}</b>` : ''}</li>`).join('')}</ol>
      ${st ? `<div class="qrw">${qRew(st.r)}</div>${s.open ? btn('story', s.id, done, false) : ''}` : ''}</section>`; };
  const cards = QS.tab === 'journey' ? V.journey.map(jcard) : QS.tab === 'story' ? V.story.map(scard) : V[QS.tab].map(x => card(QS.tab, x));
  const m = page('quests', `<div class="split"><div class="stack"><div class="hero big"><i class="bgp" style="background-image:url(img-c22ee04e/site1.webp);width:60%;aspect-ratio:1704/512;right:-1.4rem;top:-1.1rem"></i>${titleBox(t('eco'), t('quests'), t('qCaps'), t('qText'))}<div class="btns"><button class="g" data-qt="daily">${ic('clock')}${t('qToday')}</button><button class="b" data-a="tut">${ic('help')}${t('qHow')}</button></div></div>
    <div class="tabs4 qtabs">${tabs.map(([k, i, l]) => `<button class="b" data-qt="${k}" aria-pressed="${QS.tab === k}">${ic(i)}<span><b>${t('qTabs')[k]}${rdy(k) && live ? ` <i class="qn">${rdy(k)}</i>` : ''}</b><small>${l}</small></span></button>`).join('')}</div>
    <div class="srow qrow" id="qg"></div></div>
    <aside class="stack"><section class="fr pan qside">${live ? '' : `<p class="note">${t('qDemo')}</p>`}<h2>${ic('bolt')}${t('quests')}</h2>
      <div class="qline"><span>${t('qEnergyDay')}</span><b>${num(V.ed)} / ${num(V.caps.dayEnergy)}</b></div>${bar(V.caps.dayEnergy ? V.ed / V.caps.dayEnergy : 0)}
      <div class="qline"><span>${t('qEnergyWeek')}</span><b>${num(V.ew)} / ${num(V.caps.weekEnergy)}</b></div>${bar(V.caps.weekEnergy ? V.ew / V.caps.weekEnergy : 0)}
      <div class="qline"><span>${t('qResetD')}</span><b id="qResD">${qLeft(V.next - Date.now())}</b></div><div class="qline"><span>${t('qResetW')}</span><b id="qResW">${qLeft(V.nextW - Date.now())}</b></div></section>
      <section class="fr pan qside"><h2>${ic('info')}${t('qRules')}</h2><ul class="qrl"><li>${t('qRule1')}</li><li>${t('qRule2')}</li><li>${t('qRule3')}</li><li>${t('qRule4')}</li></ul></section></aside></div>`);
  if (PH()) stripRow($('qg'), cards.join(''), (n => window.UIV === 3 ? Math.max(2, Math.min(n, Math.floor(($('qg').clientWidth || innerWidth * .6) / 190))) : n)(QS.tab === 'story' || QS.tab === 'daily' ? 3 : 4));   // Classic Enhanced: as many cards as fit at readable sizes else $('qg').innerHTML = `<div class="sw">${cards.join('')}</div>`;
  clearInterval(QS.tick); QS.tick = setInterval(() => { if (view !== 'quests') { clearInterval(QS.tick); return; } const a = $('qResD'), b = $('qResW'); if (a) a.textContent = qLeft(V.next - Date.now()); if (b) b.textContent = qLeft(V.nextW - Date.now()); if (Date.now() >= V.next && SV.on) { clearInterval(QS.tick); SV.call('sync').then(() => openQuests()); } }, 1000);
  m.onclick = async e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; audio();
    if (d.qt) { QS.tab = d.qt; openQuests(); return; }
    if (d.a === 'tut') { tutStart(true); openGame(); return; }
    if (d.qc && SV.on) { b.disabled = true; const [kind, id] = d.qc.split('|'); await SV.qclaim(kind, kind === 'journey' ? +id : id); openQuests(); return; }
    if (d.qr && SV.on) { b.disabled = true; await SV.qroll(d.qr); openQuests(); return; }
  };
  questBadge();
}

// The first game of a new hunter: six short notes, each shown at the step it explains, then never again (Skip ends them at once).
function tutStart(again) { if (again) S.tut = 0; save(); tutPaint(); }
const tutStep = () => { const v = view, s = S.tut | 0;
  if (s === 0) return v === 'map' ? 0 : v === 'field' ? (S.tut = 1, 1) : -1;
  if (s === 1) return v === 'field' && !$('which').hidden ? 1 : v === 'field' && F.charge > 0 ? (S.tut = 2, 2) : -1;
  if (s === 2) return v === 'field' ? 2 : v === 'pit' ? (S.tut = 3, 3) : -1;
  if (s === 3) return v === 'pit' ? 3 : v === 'reveal' ? (S.tut = 4, 4) : -1;
  if (s === 4) return v === 'reveal' ? 4 : v === 'field' || v === 'map' ? (S.tut = 5, 5) : -1;
  if (s === 5) return v === 'map' || v === 'field' ? 5 : -1; return -1; };
// Phase D: the notes are larger (16–18 px on phones), numbered, in short lines; a gold frame shows what each note is about, and the
// note is placed beside it, never over it. Back shows the previous note again (the game's own progress does not go back), Next returns,
// Got it moves on, Skip ends the tutorial.
const TUT_AT = [() => [...document.querySelectorAll('#marks .mk:not(.done)')].find(e => e.getBoundingClientRect().width && e.style.visibility !== 'hidden'),
  () => document.querySelector('#which:not([hidden]) .whs') || document.querySelector('#which:not([hidden])'), () => $('dash'), () => document.querySelector('#pit .tools') || $('pit'),
  () => document.querySelector('#rBox .row.mid') || document.querySelector('#rBox .art'), () => $('bQuest')];
const tutLines = i => { const sp = typeof scanPrice === 'function' ? [scanPrice(false), scanPrice(true)] : [1, 6];
  return [['Tap a glowing zone on the island to start searching for relics.'],
    [`A normal scan costs ${sp[0]} Energy.`, `A deep scan costs ${sp[1]} Energy and reads one layer deeper.`],
    ['Move the detector over the ground.', 'The needle and the sound rise near a relic.', 'When the signal is strong, tap Excavate.'],
    ['Dig with the shovel, then brush the relic free.', 'Lift it only when it is clear, or it gets damaged.'],
    ['Your find goes to your Museum.', 'Damaged relics can be restored in the Workshop.'],
    ['Quests give Energy, XP and tools.', 'Open them from the scroll at the top.', 'Day 1 of your journey is waiting.']][i] || [t('tut')[i][1]]; };
let TUTK = 0;   // how many notes back the reader is looking
function tutPlace(c, el) {
  const hl = $('tutHl'), vw = innerWidth, vh = innerHeight, m = 10, top = ($('hud') && !$('hud').hidden ? $('hud').getBoundingClientRect().bottom : 0) + 6;
  const r = el && el.getBoundingClientRect(), ok = r && r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < vh;
  if (hl) { hl.hidden = !ok; if (ok) Object.assign(hl.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' }); }
  // where the note may go: beside what it explains first, then the corners and the edges; each place is scored by how much it would
  // cover what it explains (heavily) and the screen's other buttons (they must stay reachable)
  c.classList.toggle('tbar', vh <= 430);   // short screens (phones held sideways): a wide, low note, so it fits beside what it explains
  const w = c.offsetWidth, h = c.offsetHeight, ov = (x, y, q) => Math.max(0, Math.min(x + w, q.right) - Math.max(x, q.left)) * Math.max(0, Math.min(y + h, q.bottom) - Math.max(y, q.top));
  const scr = document.querySelector('.page:not([hidden]), #field:not([hidden]), #pit:not([hidden]), #reveal:not([hidden])') || document.body;
  const btns = [...scr.querySelectorAll('button')].concat([...document.querySelectorAll('#marks .mk')]).filter(b => !c.contains(b)).map(b => b.getBoundingClientRect()).filter(q => q.width > 0 && q.bottom > 0 && q.top < vh);
  const cand = ok ? [[r.right + m, (r.top + r.bottom - h) / 2], [r.left - m - w, (r.top + r.bottom - h) / 2], [(r.left + r.right - w) / 2, r.bottom + m], [(r.left + r.right - w) / 2, r.top - m - h]] : [];
  for (const fx of [0, .5, 1]) for (const fy of [0, .5, 1]) cand.push([m + fx * (vw - w - 2 * m), top + fy * (vh - h - m - top)]);
  let best = null;
  for (let [x, y] of cand) { x = Math.max(m, Math.min(vw - w - m, x)); y = Math.max(top, Math.min(vh - h - m, y)); const sc = (ok ? ov(x, y, r) * 20 : 0) + btns.reduce((a, q) => a + ov(x, y, q), 0); if (!best || sc < best[2] - 1) best = [x, y, sc]; if (!sc) break; }
  // the note stays where it is unless the new place is clearly better, so it never hops between two equal places
  const x0 = parseFloat(c.style.left), y0 = parseFloat(c.style.top);
  if (!isNaN(x0) && !isNaN(y0) && c.dataset.pn === c.dataset.n) { const cx = Math.max(m, Math.min(vw - w - m, x0)), cy = Math.max(top, Math.min(vh - h - m, y0)), now = (ok ? ov(cx, cy, r) * 20 : 0) + btns.reduce((a, q) => a + ov(cx, cy, q), 0); if (now <= best[2] * 1.25 + 400) best = [cx, cy, now]; }
  c.dataset.pn = c.dataset.n; c.style.left = Math.round(best[0]) + 'px'; c.style.top = Math.round(best[1]) + 'px';
}
function tutPaint() {
  let c = $('coach'); if (S.tut == null) S.tut = (S.stat && S.stat.digs) || (S.xp > 0) ? 9 : 0;
  if (S.tut >= 6) { if (c) c.hidden = true; const hl = $('tutHl'); if (hl) hl.hidden = true; return; }
  const i = tutStep(); if (!c) { c = document.createElement('div'); c.id = 'coach'; c.className = 'fr'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-live', 'polite'); document.body.append(c);
    const hl = document.createElement('div'); hl.id = 'tutHl'; hl.hidden = true; hl.setAttribute('aria-hidden', 'true'); document.body.append(hl);
    c.onclick = e => { const b = e.target.closest('button'); if (!b) return; audio(); const d = b.dataset;
      if (d.tb) { TUTK = Math.min(TUTK + 1, +c.dataset.at); c.dataset.k = ''; tutPaint(); } else if (d.tf) { TUTK = Math.max(0, TUTK - 1); c.dataset.k = ''; tutPaint(); }
      else if (d.tn) { TUTK = 0; S.tut = (S.tut | 0) + 1; save(); tutPaint(); } else if (d.ts) { TUTK = 0; S.tut = 9; save(); tutPaint(); } }; }
  const hl = $('tutHl');
  if (i < 0) { c.hidden = true; if (hl) hl.hidden = true; TUTK = 0; return; }
  const k = Math.min(TUTK, i), n = i - k, key = `${i}.${k}`;
  if (c.hidden || c.dataset.k !== key) {
    const [h] = t('tut')[n], L = tutLines(n);
    c.innerHTML = `<p class="tn">Step ${n + 1} of 6</p><b>${ic(n === 5 ? 'quest' : 'help')}${h}</b><ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>
      <div>${n > 0 ? `<button class="b" data-tb="1" aria-label="Previous note">${ic('left')}Back</button>` : ''}<span class="sp"></span>${k > 0 ? `<button class="g" data-tf="1">Next${ic('right')}</button>` : `<button class="g" data-tn="1">${t('tutNext')}</button>`}<button class="b" data-ts="1">Skip</button></div>`;
    c.dataset.at = i; c.dataset.k = key; c.dataset.n = n; c.hidden = false;
  }
  tutPlace(c, (TUT_AT[n] || (() => null))());
}
addEventListener('resize', () => { const c = $('coach'); if (c && !c.hidden) tutPlace(c, (TUT_AT[+c.dataset.n] || (() => null))()); });
setInterval(() => { if (typeof view !== 'undefined' && document.getElementById('hud')) tutPaint(); }, 400);
