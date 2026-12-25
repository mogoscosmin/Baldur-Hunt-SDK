// The Quests screen in the new layout (Phase C). The classic layout keeps qpage.js's screen unchanged.
// One reusable card (qCard) draws every kind of quest: what to do, the progress, the reward, the state (locked, in progress, ready,
// claimed, finished), a reset timer where there is one, and a button that goes where the quest is done. Future kinds (professions,
// guilds, seasons) only need an entry in Q_KIND and their quests in the server's view; none of them exists yet, so none is listed.
// Progress and rewards come only from the game server (SV.quests); this page counts nothing and gives nothing itself.
Object.assign(TEXT.en, { q2: { tut: 'Tutorial', tutSub: '{a} of {b} seen', tutAgain: 'Play the tutorial again', go: 'Go', ready: 'Ready', claimed: 'Claimed', going: 'In progress', locked: 'Locked', done: 'Finished', seen: 'Seen', resetD: 'New in {t}', resetW: 'New in {t}', none: 'Nothing here yet.', caps: 'Rewards today', reset: 'Resets' } });
const Q_KIND = { journey: { ic: 'route' }, daily: { ic: 'clock', reset: 'd' }, weekly: { ic: 'bars', reset: 'w' }, story: { ic: 'book' }, tut: { ic: 'help' } };
// where a quest's objective is done: the map for anything found in the ground, the workshop, the inscriptions, the forge, the museum
const qWhere = ev => { const k = ev.split('@')[0]; return /^(restore|whole|salvage|talisman)$/.test(k) ? 'work' : /^(frag|solve)$/.test(k) ? 'stone' : k === 'forge' ? 'forge' : k === 'set' ? 'museum' : 'map'; };
const qGoTo = ev => { const w = qWhere(ev), at = ev.split('@')[1]; if (w === 'work') openWork(ev.startsWith('talisman') ? 'tal' : undefined); else if (w === 'stone') openStone(); else if (w === 'forge') openForge(); else if (w === 'museum') openMuseum();
  else { const [m, z] = at ? at.split('.').map(Number) : [NaN, NaN]; openGame(m === S.world && !isNaN(z) ? z : -1); } };
// o: { kind, state: lock|going|ready|claimed|done, head, title, line, tasks:[{ev,n,need,now}], bar:[n,need], rew, claim:'kind|id', go: ev, lockTx, roll: id }
function qCard(o, live) {
  const T = t('q2'), K = Q_KIND[o.kind] || {}, st = o.state;
  const timer = K.reset && st !== 'claimed' ? `<span class="qtm" data-reset="${K.reset}">${ic('clock')}<b></b></span>` : '';
  const tasks = o.tasks ? `<ul class="qt">${o.tasks.map(x => { const ok = x.n >= x.need; return `<li class="${ok ? 'ok' : x.now ? 'now' : ''}">${ic(ok ? 'check' : x.lock ? 'lock' : t('qIc')[x.ev.split('@')[0]] || 'star')}<span>${qText(x.ev, x.need)}</span>${x.lock ? '' : `<b>${num(Math.min(x.n, x.need))}/${num(x.need)}</b>`}</li>`; }).join('')}</ul>` : '';
  const act = st === 'lock' ? `<button class="b" disabled>${ic('lock')}${o.lockTx || T.locked}</button>`
    : st === 'claimed' ? `<span class="qst c">${ic('check')}${T.claimed}</span>` : st === 'done' ? `<span class="qst c">${ic('check')}${T.done}</span>`
    : st === 'ready' ? (live ? `<button class="g" data-qc="${o.claim}">${ic('gift')}${t('qClaim')}</button>` : `<span class="qst ok">${ic('check')}${T.ready}</span>`)
    : `${o.go ? `<button class="b qgo" data-qg="${o.go}">${ic('right')}${T.go}</button>` : `<span class="qst">${T.going}</span>`}`;
  return `<section class="card qc2 s-${st}" data-kind="${o.kind}"><header class="qh">${ic(st === 'lock' ? 'lock' : o.icon || K.ic || 'star')}<span>${o.head}</span>${timer}${o.roll && live ? `<button class="qrr" data-qr="${o.roll}" aria-label="${t('qChange')}">${ic('swap')}</button>` : ''}</header>
    <h3>${o.title}</h3>${o.line ? `<p class="ql">${o.line}</p>` : ''}${tasks}${o.bar ? qBar(o.bar[0], o.bar[1]) : ''}${o.rew ? `<div class="qrw">${o.rew}</div>` : ''}<div class="qact">${act}</div></section>`;
}
const openQuests1 = openQuests;
openQuests = function (tab) {
  if (!window.UI2) return openQuests1(tab);
  back = 'quests'; const V = qView(), live = !!(SV.on && SV.quests), T = t('q2'); if (tab) QS.tab = tab;
  const dayNo = Math.min(7, V.day - V.born + 1), dDone = V.daily.filter(x => x.c).length, wDone = V.weekly.filter(x => x.c).length, tutN = Math.min(6, S.tut | 0);
  if (!QS.tab) QS.tab = V.journey.some(j => j.open && !j.c) && dayNo <= 7 ? 'journey' : 'daily';
  const rdy = k => k === 'journey' ? V.journey.filter(j => j.open && !j.c && j.tasks.every(x => x.n >= x.need)).length : k === 'story' ? V.story.filter(s => s.open && s.step && s.step.n >= s.step.need).length : k === 'tut' ? 0 : V[k].filter(x => !x.c && x.n >= x.need).length;
  const tabs = [['journey', t('qTabs').journey, t('qSub').journey.replace('{a}', dayNo)], ['daily', t('qTabs').daily, t('qSub').daily.replace('{a}', dDone).replace('{b}', V.daily.length)], ['weekly', t('qTabs').weekly, t('qSub').weekly.replace('{a}', wDone).replace('{b}', V.weekly.length)], ['story', t('qTabs').story, t('qSub').story.replace('{a}', V.story.filter(s => s.open).length)], ['tut', T.tut, T.tutSub.replace('{a}', tutN).replace('{b}', 6)]];
  const plain = (kind, x) => { const done = x.n >= x.need; return qCard({ kind, state: x.c ? 'claimed' : done ? 'ready' : 'going', icon: t('qIc')[x.ev.split('@')[0]], head: t('qKinds')[kind], title: qText(x.ev, x.need), bar: [x.n, x.need], rew: qRew(x.r), claim: `${kind}|${x.id}`, go: x.ev, roll: kind === 'daily' && V.roll && !x.c && !x.n ? x.id : '' }, live); };
  const jour = j => { const done = j.open && j.tasks.every(x => x.n >= x.need), next = j.tasks.find(x => x.n < x.need);
    return qCard({ kind: 'journey', state: !j.open ? 'lock' : j.c ? 'claimed' : done ? 'ready' : 'going', head: `${t('qKinds').journey} · ${j.d} / ${V.journey.length}`, title: t('qDay').replace('{n}', j.d), tasks: j.tasks, rew: qRew(j.r), claim: `journey|${j.d}`, go: next && next.ev, lockTx: t('qLocked').replace('{h}', qLeft((V.born + j.d - 1) * 864e5 - Date.now())) }, live); };
  const story = s => { const [nm, line] = t('qStory')[s.id] || [s.id, '']; const st = s.step, done = st && st.n >= st.need;
    return qCard({ kind: 'story', state: !s.open ? 'lock' : !st ? 'done' : done ? 'ready' : 'going', head: s.open ? (st ? t('qChapter').replace('{a}', s.s + 1).replace('{b}', s.of) : t('qDone')) : t('qMap').replace('{m}', WORLDS[s.map].name[S.lang]), title: nm, line,
      tasks: s.steps.map((x, i) => ({ ev: x.ev, need: x.need, n: i < s.s ? x.need : i === s.s && st ? st.n : 0, now: i === s.s && s.open, lock: i > s.s || !s.open })), rew: st ? qRew(st.r) : '', claim: `story|${s.id}`, go: st && s.open ? s.steps[s.s].ev : '', lockTx: t('qMap').replace('{m}', WORLDS[s.map].name[S.lang]) }, live); };
  // the tutorial: its six notes, the ones already seen ticked; it gives nothing, it can be played again
  const tut = () => t('tut').map(([h, p], i) => `<section class="card qc2 ${i < tutN ? 's-done' : i === tutN ? 's-going' : 's-lock'}" data-kind="tut"><header class="qh">${ic(i < tutN ? 'check' : 'help')}<span>${T.tut} ${i + 1} / 6</span></header><h3>${h}</h3><p class="ql">${p}</p><div class="qact">${i < tutN ? `<span class="qst c">${ic('check')}${T.seen}</span>` : ''}</div></section>`).join('');
  const cards = QS.tab === 'journey' ? V.journey.map(jour).join('') : QS.tab === 'story' ? V.story.map(story).join('') : QS.tab === 'tut' ? tut() : V[QS.tab].map(x => plain(QS.tab, x)).join('');
  const m = page('quests', `<div class="hero q2h"><i class="bgp" style="background-image:url(img-c22ee04e/site1.webp)"></i><div class="tit"><h1>${t('quests')}</h1><p class="caps">${t('qCaps')}</p></div><div class="btns"><button class="g" data-qt="daily">${ic('clock')}${t('qToday')}</button>${QS.tab === 'tut' ? `<button class="b" data-a="tut">${ic('help')}${T.tutAgain}</button>` : ''}</div></div>
    <div class="q2b"><nav class="q2tabs" role="tablist">${tabs.map(([k, n, l]) => `<button role="tab" data-qt="${k}" aria-selected="${QS.tab === k}" class="${QS.tab === k ? 'on' : ''}">${ic(Q_KIND[k].ic)}<span><b>${n}${rdy(k) && live ? ` <i class="qn">${rdy(k)}</i>` : ''}</b><small>${l}</small></span></button>`).join('')}</nav>
    <div class="q2g" id="qg">${cards || `<p class="none">${T.none}</p>`}</div>
    <aside class="q2side fr pan">${live ? '' : `<p class="note">${t('qDemo')}</p>`}<h2>${ic('bolt')}${T.caps}</h2>
      <div class="qline"><span>${t('qEnergyDay')}</span><b>${num(V.ed)} / ${num(V.caps.dayEnergy)}</b></div>${bar(V.caps.dayEnergy ? V.ed / V.caps.dayEnergy : 0)}
      <div class="qline"><span>${t('qEnergyWeek')}</span><b>${num(V.ew)} / ${num(V.caps.weekEnergy)}</b></div>${bar(V.caps.weekEnergy ? V.ew / V.caps.weekEnergy : 0)}
      <h2>${ic('clock')}${T.reset}</h2><div class="qline"><span>${t('qResetD')}</span><b data-reset="d"></b></div><div class="qline"><span>${t('qResetW')}</span><b data-reset="w"></b></div>
      <h2>${ic('info')}${t('qRules')}</h2><ul class="qrl"><li>${t('qRule1')}</li><li>${t('qRule2')}</li><li>${t('qRule3')}</li><li>${t('qRule4')}</li></ul></aside></div>`);
  const tick = () => { for (const n of m.querySelectorAll('[data-reset]')) { const s = qLeft((n.dataset.reset === 'd' ? V.next : V.nextW) - Date.now()), b = n.tagName === 'B' ? n : n.querySelector('b'); if (b) b.textContent = n.tagName === 'B' ? s : T.resetD.replace('{t}', s); } };
  tick(); clearInterval(QS.tick); QS.tick = setInterval(() => { if (view !== 'quests') { clearInterval(QS.tick); return; } tick(); if (Date.now() >= V.next && SV.on) { clearInterval(QS.tick); SV.call('sync').then(() => openQuests()); } }, 1000);
  m.onclick = async e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; audio();
    if (d.qt) { QS.tab = d.qt; openQuests(); return; }
    if (d.a === 'tut') { tutStart(true); openGame(); return; }
    if (d.qg) { qGoTo(d.qg); return; }
    if (d.qc && SV.on) { b.disabled = true; const [kind, id] = d.qc.split('|'); await SV.qclaim(kind, kind === 'journey' ? +id : id); openQuests(); return; }
    if (d.qr && SV.on) { b.disabled = true; await SV.qroll(d.qr); openQuests(); return; }
  };
  questBadge();
};
