// The header of the new layout (mobile spec v1.0, Phase B, decision C3): built from separate parts in the current art (crest, gold frames,
// the painted icons cut out of the old bar, live text), never one painted picture with buttons laid over it.
// The menu is a list of groups (Explore, Collections, Craft, Estate, Community, Quests, Market, Shop, Profile) and their destinations.
// A future destination is one line added to its group (NAV.add); the header finds room for it by itself:
// it shows every destination when they fit, then folds a group into one button with a menu, then hides labels, then moves groups into
// the More drawer. Every destination is always in the More drawer, on every screen size. Only Gems and Energy are shown as resources.
// The buttons keep the ids of the old header (bMaps, bMus, bWal, pFree, bQuest, bMe…), so the rest of the game works with both layouts.
Object.assign(TEXT.en, { nv: {
  explore: 'Explore', collections: 'Collections', craft: 'Craft', estate: 'Estate', community: 'Community', quests: 'Quests', market: 'Market', shop: 'Shop', profile: 'Profile',
  more: 'More', menu: 'Menu', soon: 'Coming in a future update', settings: 'Settings', news: 'News', gems: 'Gems', getGems: 'Get Gems', energy: 'Energy',
  enNow: '{a} of {n} Energy', enNext: '+1 Energy in {t}', enFull: 'Energy is full', enFullIn: 'Full in {t}', costs: 'What actions cost', getEn: 'Get Energy',
  cScan: 'Scan', cDeep: 'Deep scan', cDig: 'Excavation', thrift: 'With the Thrift skill an excavation sometimes costs 1 less: the server decides and shows it.',
  enWhy: 'Energy comes back by itself, 1 point every {m} minutes, up to {n}. A new level fills it.'
} });
const NAV = (() => {
  const go = f => () => f();
  // p: how long a group stays in the bar when room runs out (higher stays longer)
  const G = [
    { id: 'explore', icon: 'explore', p: 9, items: [{ id: 'bMaps', k: 'maps', icon: 'explore', go: go(() => openGame()), on: v => v === 'map' }], later: ['Treasure Maps', 'World Events'] },
    { id: 'collections', icon: 'museum', p: 6, items: [{ id: 'bMus', k: 'museum', icon: 'museum', go: go(() => openMuseum()), on: v => v === 'museum' }, { id: 'bStone', k: 'nInscr', icon: 'inscriptions', go: go(() => openStone()), on: v => v === 'stone' }, { id: 'bHall', k: 'myths', icon: 'mythics', go: go(() => openHall()), on: v => v === 'hall' }], later: ['Exhibition', 'Prestige'] },
    { id: 'craft', icon: 'workshop', p: 5, items: [{ id: 'bWork', k: 'workN', icon: 'workshop', go: go(() => openWork()), on: v => v === 'work' }, { id: 'bForge', k: 'forgeN', icon: 'forge', go: go(() => openForge()), on: v => v === 'forge' }], later: ['Alchemy', 'Research'] },
    { id: 'estate', icon: 'estate', p: 1, items: [], later: ['Estate', 'Harbor'] },
    { id: 'community', icon: 'community', p: 1, items: [], later: ['Guild'] },
    { id: 'quests', icon: 'quests', p: 7, items: [{ id: 'bQuest', k: 'quests', icon: 'quests', go: go(() => openQuests()), on: v => v === 'quests' }] },
    { id: 'market', icon: 'market', p: 4, items: [{ id: 'bMarket', k: 'market', icon: 'market', go: go(() => openMarket()), on: v => v === 'market' || v === 'wallet' }] },
    { id: 'shop', icon: 'shop', p: 8, items: [{ id: 'bShop', k: 'shop', icon: 'shop', go: go(() => openShop()), on: v => v === 'shop' }] },
    { id: 'profile', icon: 'profile', p: 10, items: [{ id: 'bMe', k: 'prof', icon: 'profile', go: go(() => openMe()), on: v => v === 'me' }] }
  ];
  return { groups: G, add(g, item) { const x = G.find(q => q.id === g); if (x && !x.items.some(i => i.id === item.id)) x.items.push(item); if ((window.UI2 || window.UIV === 3) && typeof hudPaint === 'function') hudPaint(); }, find: id => { for (const g of G) for (const i of g.items) if (i.id === id) return [g, i]; return [] } };
})();
const HDR = (() => {
  const PIC = { explore: 1, museum: 1, inscriptions: 1, mythics: 1, workshop: 1, forge: 1, market: 1, shop: 1 };
  // gold icons drawn for the destinations the painted bar did not have (filled, in the gold of the painted ones)
  const GOLD = {
    quests: '<path d="M7 3.5h10.5a2.5 2.5 0 0 1 0 5H17v10a3 3 0 0 1-3 3H5.5a2.5 2.5 0 0 1 0-5H7z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3" stroke="#3b2a0c" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="16.8" cy="17.8" r="3.2" fill="#b3261e" stroke="#4a0f0b" stroke-width=".7"/>',
    estate: '<path d="M3.5 21V10.5L5.5 9V5.5h2.2V8h2V5.5h4.6V8h2V5.5h2.2V9l2 1.5V21h-6v-4.5a2 2 0 0 0-4 0V21z"/><path d="M11 3l1-1.5 1 1.5-1 1z"/>',
    community: '<circle cx="12" cy="7" r="3"/><circle cx="5.5" cy="9" r="2.4"/><circle cx="18.5" cy="9" r="2.4"/><path d="M6.5 20c0-3.6 2.4-6.5 5.5-6.5s5.5 2.9 5.5 6.5zM1.5 19c0-2.8 1.8-5 4-5 1 0 1.9.4 2.6 1.2A8.3 8.3 0 0 0 5.5 19zM22.5 19c0-2.8-1.8-5-4-5-1 0-1.9.4-2.6 1.2A8.3 8.3 0 0 1 18.5 19z"/>',
    more: '<path d="M7 2.5l4.5 4.5L7 11.5 2.5 7zM17 2.5l4.5 4.5-4.5 4.5L12.5 7zM7 12.5l4.5 4.5L7 21.5 2.5 17zM17 12.5l4.5 4.5-4.5 4.5-4.5-4.5z"/>',
    bell: '<path d="M12 2.2c.9 0 1.6.7 1.6 1.6v.6a6.4 6.4 0 0 1 4.8 6.2v4.2l2 2.6v1.2H3.6v-1.2l2-2.6v-4.2a6.4 6.4 0 0 1 4.8-6.2v-.6c0-.9.7-1.6 1.6-1.6zM9.6 19.6h4.8a2.4 2.4 0 0 1-4.8 0z"/>',
    chev: '<path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    bolt: '<path d="M13.5 2 5 13.2h5.6L9.8 22l9-12.2h-5.7z"/>', plus: '<path d="M12 6v12M6 12h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'
  };
  const gold = k => `<svg class="hb-gi" viewBox="0 0 24 24" aria-hidden="true"><g fill="url(#hbG)" stroke="#4a3410" stroke-width=".6">${GOLD[k]}</g></svg>`;
  const icon = k => PIC[k] ? `<img class="hb-pi" src="img-c22ee04e/ui/i-${k}.webp" alt="" decoding="async">` : gold(k);
  const T = () => TEXT.en.nv, esc = s => UI.esc(s);
  const live = g => g.items.length > 0;
  const name = it => it.k ? t(it.k) : it.label;
  const cur = it => !!(it.on && it.on(view));
  let lvl = 0;   // how much the header had to fold, kept between paints so it does not flicker
  function html() {
    const tt = T(), gs = NAV.groups.filter(g => g.id !== 'profile');
    const tab = (it, extra = '') => `<button id="${it.id}" class="hb-b hb-tab${extra}" ${cur(it) ? 'aria-current="page"' : ''} aria-label="${esc(name(it))}">${icon(it.icon)}<span>${esc(name(it))}</span>${it.id === 'bQuest' ? '<em hidden></em>' : ''}</button>`;
    const nav = gs.filter(live).map(g => g.items.length === 1 ? `<div class="hb-grp one" data-g="${g.id}" data-p="${g.p}">${tab(g.items[0])}</div>`
      : `<div class="hb-grp" data-g="${g.id}" data-p="${g.p}"><button class="hb-b hb-tab hb-gt" data-gt="${g.id}" aria-haspopup="menu" aria-expanded="false" ${g.items.some(cur) ? 'aria-current="page"' : ''} aria-label="${esc(tt[g.id])}">${icon(g.icon)}<span>${esc(tt[g.id])}</span>${gold('chev').replace('hb-gi', 'hb-chev')}</button>${g.items.map(it => tab(it, ' hb-in')).join('')}</div>`).join('');
    const me = NAV.groups.find(g => g.id === 'profile').items[0];
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="hbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a8"/><stop offset=".45" stop-color="#d9a64a"/><stop offset=".6" stop-color="#94681f"/><stop offset="1" stop-color="#e6bf6c"/></linearGradient></defs></svg>
      <div class="hb-row">
        <button id="bHome" class="hb-b hb-crest" aria-label="Baldur Hunt: The Lost Relic"><img src="img-c22ee04e/ui/crest.webp" alt="" decoding="async"></button>
        <div class="hb-title" aria-hidden="true"><b>Baldur Hunt</b><small>The Lost Relic</small></div>
        <div class="hb-res">
          <button id="bWal" class="hb-b hb-pill gem" aria-label="${tt.gems}: ${money(S.bal)}. ${tt.getGems}"><img src="img-c22ee04e/gem.webp" alt=""><b id="hBal">${money(S.bal)}</b><i class="hb-plus">${gold('plus').replace('hb-gi', 'hb-pg')}</i></button>
          <button id="pFree" class="hb-b hb-pill en" aria-label="${tt.energy}: ${enTxt()}"><svg class="hb-bolt" viewBox="0 0 24 24" aria-hidden="true">${GOLD.bolt}</svg><b id="hFree">${enTxt()}</b><i class="hb-tm"><u></u></i><i class="hb-plus">${gold('plus').replace('hb-gi', 'hb-pg')}</i></button>
        </div>
        <nav id="nav" class="hb-nav" aria-label="${esc(tt.menu)}">${nav}</nav>
        <button id="bMore" class="hb-b hb-tab hb-more" aria-haspopup="dialog" aria-label="${esc(tt.more)}">${gold('more')}<span>${esc(tt.more)}</span></button>
        <button id="bBell" class="hb-b hb-ib ${S.news.some(n => n[1] > S.read) || todayNew() ? 'on' : ''}" aria-label="${esc(t('news'))}">${gold('bell')}</button>
        <button id="${me.id}" class="hb-b hb-me" ${cur(me) ? 'aria-current="page"' : ''} aria-label="${esc(t('prof'))}: ${esc(t('ranks')[rank()])}, ${esc(t('lvN', { n: lvOf(S.xp) }))}"><img src="img-c22ee04e/ui/medal.webp" alt="" decoding="async"><em>${lvOf(S.xp)}</em></button>
      </div>`;
  }
  // Folding, step by step, until the row fits: tighter tabs, no title, folded groups (largest first), no labels, no bell, then groups into More.
  const steps = () => { const s = [[], ['tight'], ['tight', 'notitle']]; const fold = NAV.groups.filter(g => g.items.length > 1).sort((a, b) => b.items.length - a.items.length || a.p - b.p).map(g => g.id); let f = []; for (const g of fold) { f = [...f, g]; s.push(['tight', 'notitle', ...f.map(x => 'fold:' + x)]); } const base = s[s.length - 1]; s.push([...base, 'nolabel']); s.push([...base, 'nolabel', 'nobell']); const out = NAV.groups.filter(g => g.id !== 'profile' && g.items.length).sort((a, b) => a.p - b.p).map(g => g.id); let o = []; for (const g of out.slice(0, -1)) { o = [...o, g]; s.push([...base, 'nolabel', 'nobell', ...o.map(x => 'out:' + x)]); } return s; };
  let STEPS = steps();
  function apply(h, step) {
    const k = STEPS[step]; h.classList.toggle('tight', k.includes('tight')); h.classList.toggle('notitle', k.includes('notitle')); h.classList.toggle('nolabel', k.includes('nolabel')); h.classList.toggle('nobell', k.includes('nobell'));
    for (const g of h.querySelectorAll('.hb-grp')) { g.classList.toggle('fold', k.includes('fold:' + g.dataset.g)); g.classList.toggle('out', k.includes('out:' + g.dataset.g)); }
  }
  const over = h => { const r = h.querySelector('.hb-row'), n = h.querySelector('.hb-nav'); return r.scrollWidth > r.clientWidth + 1 || n.scrollWidth > n.clientWidth + 1; };
  function fit() {
    const h = $('hud'); if (!h || h.hidden || !h.classList.contains('hb') || !h.offsetWidth) return;
    // compact phones start folded: their bar is one short row
    const m = uiMode(), from = m === 'compact' ? 2 : 0; let s = from; apply(h, s); while (s < STEPS.length - 1 && over(h)) apply(h, ++s); lvl = s;
    const more = h.querySelector('#bMore'), bell = h.querySelector('#bBell'); if (more) more.classList.toggle('dot', h.classList.contains('nobell') && bell && bell.classList.contains('on'));
  }
  function paint() {
    STEPS = steps(); const h = $('hud'); h.classList.add('hb'); h.innerHTML = html(); apply(h, Math.min(lvl, STEPS.length - 1));
    if (!h.dataset.hb) { h.dataset.hb = 1; h.addEventListener('click', click, true); }   // before the old header's handler (views.js), which still opens the destinations by id
    requestAnimationFrame(() => { fit(); tick(); });
  }
  function click(e) {
    if (!window.UI2 && window.UIV !== 3) return;
    const gt = e.target.closest('[data-gt]'); if (gt) { e.stopPropagation(); groupMenu(gt); return; }
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'bMore') { e.stopPropagation(); audio(); drawer(); return; }
      if (b.id === 'pFree') { e.stopPropagation(); audio(); energySheet(); return; }
      if (b.id === 'bWal') { e.stopPropagation(); audio(); openShop('gems'); return; }
  }
  // a folded group: its destinations in a small menu under its button
  function groupMenu(btn) {
    const g = NAV.groups.find(x => x.id === btn.dataset.gt); if (!g) return; audio();
    const m = document.createElement('div'); m.className = 'hb-menu'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', T()[g.id]);
    m.innerHTML = g.items.map(it => `<button class="hb-b hb-mi" role="menuitem" data-go="${it.id}" ${cur(it) ? 'aria-current="page"' : ''}>${icon(it.icon)}<span>${esc(name(it))}</span></button>`).join('');
    document.body.append(m); const r = btn.getBoundingClientRect(), w = m.offsetWidth; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; m.style.top = (r.bottom + 4) + 'px';
    btn.setAttribute('aria-expanded', 'true'); const close = () => { m.remove(); btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', out, true); UI.pop(api); }, api = { el: m, close };
    const out = e => { if (!m.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); };
    setTimeout(() => document.addEventListener('pointerdown', out, true)); UI.push(api);
    m.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; close(); const it = NAV.find(b.dataset.go)[1]; if (it) it.go(); };
    m.onkeydown = e => { const bs = [...m.querySelectorAll('button')], i = bs.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); bs[(i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus(); } };
    m.querySelector('button').focus();
  }
  // More: every group and every destination, large and labelled, on every screen size; the groups still to come are shown locked
  function drawer() {
    const tt = T(), body = document.createElement('div'); body.className = 'hb-dr';
    body.innerHTML = NAV.groups.map(g => `<section class="hb-dg" data-g="${g.id}"><h3>${g.items.length ? icon(g.icon) : gold(g.icon)}${esc(tt[g.id])}</h3>
      ${g.items.length ? `<div class="hb-dl">${g.items.map(it => `<button class="hb-b hb-di" data-go="${it.id}" ${cur(it) ? 'aria-current="page"' : ''}>${icon(it.icon)}<span>${esc(name(it))}</span>${it.id === 'bQuest' && SV.on && SV.quests && SV.quests.ready ? `<em>${SV.quests.ready}</em>` : ''}</button>`).join('')}</div>` : ''}
      ${g.later && !g.items.length ? `<p class="hb-soon">${UI.svg('empty')}<span><b>${esc(g.later.join(' · '))}</b>${esc(tt.soon)}</span></p>` : ''}</section>`).join('')
      + `<section class="hb-dg"><h3>${gold('more')}${esc(tt.settings)}</h3><div class="hb-dl"><button class="hb-b hb-di" data-act="news">${gold('bell')}<span>${esc(tt.news)}</span>${$('bBell') && $('bBell').classList.contains('on') ? '<em>•</em>' : ''}</button><button class="hb-b hb-di" data-act="settings">${gold('more')}<span>${esc(tt.settings)}</span></button></div></section>`;
    const d = UI.drawer({ title: tt.menu, body });
    body.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.close(); audio(); if (b.dataset.go) { const it = NAV.find(b.dataset.go)[1]; if (it) it.go(); } else if (b.dataset.act === 'news') { setTimeout(() => popNews(), 50); } else if (b.dataset.act === 'settings') settingsSheet(); };
  }
  function settingsSheet() { UI.sheet({ title: T().settings, body: UI.settings() }); }
  // Energy: what there is, when it comes back and what every action costs, from the server's own numbers (C7)
  function energySheet() {
    const tt = T(), e = EN(), body = document.createElement('div'); body.className = 'hb-en';
    const row = (l, n) => `<div class="hb-cr"><span>${esc(l)}</span>${UI.cost(n)}</div>`;
    const paint = () => { const a = Math.floor(energyNow()); body.innerHTML = `<div class="bh-prog"><div class="l"><span>${esc(UI.fill(tt.enNow, { a, n: e.max }))}</span><span>${a >= e.max ? esc(tt.enFull) : esc(UI.fill(tt.enNext, { t: hms(enNext()) }))}</span></div><div class="bh-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${e.max}" aria-valuenow="${a}"><i style="--v:${Math.min(1, a / e.max)}"></i></div>${a < e.max ? `<div class="l"><span></span><span>${esc(UI.fill(tt.enFullIn, { t: hms(enFull()) }))}</span></div>` : ''}</div>
      <p class="bh-sub">${esc(UI.fill(tt.enWhy, { m: e.every, n: e.max }))}</p><h3 class="bh-h">${esc(tt.costs)}</h3>${row(tt.cScan, scanPrice(false))}${row(tt.cDeep, scanPrice(true))}${row(tt.cDig, e.dig)}<p class="bh-cap">${esc(tt.thrift)}</p>`; };
    paint(); const iv = setInterval(() => body.isConnected ? paint() : clearInterval(iv), 1000);
    UI.sheet({ title: tt.energy, body, actions: [{ label: tt.getEn, kind: 'pri', onClick: (b, s) => { s.close(); openShop('boosters'); } }] });
  }
  // every second (dayTick): the bar under the Energy number shows how close the next point is
  function tick() { const u = document.querySelector('#hud.hb .hb-tm u'); if (!u) return; const e = EN(), a = energyNow(), full = a >= e.max, f = full ? 1 : 1 - enNext() / enStep(); u.style.width = (Math.max(0, Math.min(1, f)) * 100).toFixed(1) + '%'; u.parentElement.classList.toggle('full', full); }
  addEventListener('uimode', () => { lvl = 0; fit(); }); addEventListener('resize', () => { cancelAnimationFrame(fit.r); fit.r = requestAnimationFrame(() => { lvl = 0; fit(); }); });
  if (document.fonts) document.fonts.ready.then(() => { lvl = 0; fit(); });
  return { paint, fit, tick, drawer, energySheet, settingsSheet };
})();
