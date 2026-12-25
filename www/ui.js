// Shared parts of the new layout (mobile spec v1.0, Phase B): sheets, drawer, dialogs, toasts, the states of a region, the Energy cost,
// rarity badges, the connection banner and the graphics setting. The look is in ui.css; the words are in TEXT.en.ui (English only).
// Overlays sit on one stack: Escape, the phone's Back button and a tap on the dim background close the top one first, focus stays inside
// it while it is open, and goes back where it was when it closes.
Object.assign(TEXT.en, { ui: {
  close: 'Close', cancel: 'Cancel', ok: 'OK', retry: 'Try again', loading: 'Loading…', costE: 'Costs {n} Energy', haveE: 'You have {n} Energy',
  offline: 'You are offline. What you see is kept; actions start again when the connection is back.', slow: 'The game server is not answering. Your progress is safe.',
  emptyT: 'Nothing here yet', errT: 'Something went wrong', errP: 'This could not be loaded. Your progress is safe.', offT: 'No connection', offP: 'Connect to the internet to see this.',
  rar: { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic', original: 'One of one' },
  gfx: 'Graphics', gfxP: 'Changes how much the screens draw: resolution, particles, water and shadows. It never changes rewards or difficulty.',
  gfxL: { low: 'Low', balanced: 'Balanced', high: 'High' }, gfxNote: { low: 'Saves battery and keeps the phone cool.', balanced: 'Sharp and smooth on most phones.', high: 'Full resolution and every effect.' },
  layout: 'Layout', layoutP: 'Classic Enhanced is the classic look made for this screen. Classic and New stay available while it is tested.', layoutNew: 'New', layoutOld: 'Classic', layoutCe: 'Enhanced',
  motion: 'Reduce motion', motionP: 'Fewer moving effects in menus.', on: 'On', off: 'Off', hand: 'Controls', handP: 'Which side the dig tools and the scan buttons sit on.', right: 'Right hand', left: 'Left hand'
} });
const UI = (() => {
  const T = () => TEXT.en.ui, H = document.documentElement;
  const P = {   // small icons of the parts (24×24, currentColor)
    x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    bolt: '<path d="M13.5 2 5 13.2h5.6L9.8 22l9-12.2h-5.7z" fill="currentColor"/>',
    off: '<path d="M2 8.8a15 15 0 0 1 20 0M5.5 12.3a10 10 0 0 1 13 0M9 15.8a5 5 0 0 1 6 0" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="19.5" r="1.4" fill="currentColor"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    alert: '<path d="M12 3 2 20h20z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M12 9v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/>',
    empty: '<path d="M3 9l9-5 9 5v9l-9 4-9-4z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M3 9l9 4 9-4M12 13v9" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    common: '<circle cx="12" cy="12" r="8"/>', uncommon: '<rect x="4.5" y="4.5" width="15" height="15" rx="2"/>', original: '<path d="M12 2l3 7h7l-5.6 4.4L18.5 21 12 16.6 5.5 21l2.1-7.6L2 9h7z" opacity=".55"/><circle cx="12" cy="12" r="3.2"/>', rare: '<path d="M12 2l9 10-9 10-9-10z"/>', epic: '<path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/>',
    legendary: '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/>', mythic: '<path d="M3 18l1.5-11 4.5 5 3-7 3 7 4.5-5L21 18z"/>'
  };
  const svg = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[k] || ''}</svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o && k in o ? o[k] : m);
  // ---- the overlay stack ----
  const stack = [];
  const focusables = el => [...el.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e => e.offsetParent !== null || e === document.activeElement);
  document.addEventListener('keydown', e => {
    if (!stack.length) return; const top = stack[stack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); top.close(); return; }
    if (e.key === 'Tab') { const f = focusables(top.el); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  }, true);
  function overlay(kind, { title = '', body = '', actions = [], label, onClose, cls = '' } = {}) {
    const back = document.activeElement, scrim = document.createElement('div'), el = document.createElement('section');
    scrim.className = 'bh-scrim'; el.className = `bh-sheet bh-${kind} ${cls}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', label || title);
    el.innerHTML = `${title || kind !== 'dialog' ? `<header><h2>${esc(title)}</h2><button class="bh-btn ghost icon bh-x" data-x aria-label="${T().close}">${svg('x')}</button></header>` : ''}<div class="bd"></div>${actions.length ? '<footer></footer>' : ''}`;
    const bd = el.querySelector('.bd'); if (typeof body === 'string') bd.innerHTML = body; else if (body) bd.append(body);
    const ft = el.querySelector('footer'); for (const a of actions) { const b = document.createElement('button'); b.className = `bh-btn ${a.kind || ''}`; b.innerHTML = esc(a.label) + (a.cost != null ? ' ' + cost(a.cost) : ''); b.onclick = () => a.onClick ? a.onClick(b, api) : api.close(); ft.append(b); }
    document.body.append(scrim, el); let shut = false;
    const api = { el, body: bd, close(v) { if (shut) return; shut = true; const i = stack.indexOf(api); if (i >= 0) stack.splice(i, 1); scrim.classList.remove('on'); el.classList.remove('on'); const end = () => { scrim.remove(); el.remove(); }; if (getComputedStyle(H).getPropertyValue('--motion').trim() === '0') end(); else setTimeout(end, 240); if (back && back.focus && back.isConnected) back.focus({ preventScroll: true }); onClose && onClose(v); } };
    scrim.onclick = () => api.close(); el.addEventListener('click', e => { if (e.target.closest('[data-x]')) api.close(); });
    stack.push(api); requestAnimationFrame(() => { scrim.classList.add('on'); el.classList.add('on'); const f = focusables(el); (f.find(e => !e.matches('[data-x]')) || f[0] || el).focus({ preventScroll: true }); });
    return api;
  }
  // a side sheet on landscape and large screens, a bottom sheet only when the screen is narrow (portrait tablets)
  const sheet = o => overlay(innerWidth >= 560 ? 'side' : 'bottom', o);
  const drawer = o => overlay('left', o);
  const dialog = o => overlay('dialog', o);
  const confirm = ({ title, text, ok, cancel, cost: c, kind = 'pri' }) => new Promise(res => { let v = false; dialog({ title, body: `<p>${esc(text)}</p>`, onClose: () => res(v), actions: [{ label: cancel || T().cancel, kind: 'ghost' }, { label: ok || T().ok, kind, cost: c, onClick: (b, d) => { v = true; d.close(true); } }] }); });
  // ---- toasts ----
  let tz; function toast(text, { kind = '', ms = 3200 } = {}) { if (!tz) { tz = document.createElement('div'); tz.className = 'bh-toasts'; tz.setAttribute('role', 'status'); tz.setAttribute('aria-live', 'polite'); document.body.append(tz); } const e = document.createElement('div'); e.className = 'bh-toast ' + kind; e.textContent = text; tz.append(e); while (tz.children.length > 3) tz.firstChild.remove(); setTimeout(() => e.remove(), ms); return e; }
  // ---- the states of a region: what it shows while loading, when it is empty, offline or failed; always with a next step ----
  function state(el, kind, { title, text, action } = {}) {
    const t = T(), d = { loading: [t.loading, ''], empty: [t.emptyT, ''], error: [t.errT, t.errP], offline: [t.offT, t.offP] }[kind] || ['', ''];
    const ic = kind === 'loading' ? '<div class="spin" aria-hidden="true"></div>' : svg(kind === 'error' ? 'alert' : kind === 'offline' ? 'off' : 'empty', 'bh-ic');
    el.innerHTML = `<div class="bh-state ${kind}" ${kind === 'loading' ? 'role="status" aria-live="polite"' : ''}>${ic}<h3>${esc(title || d[0])}</h3>${text || d[1] ? `<p>${esc(text || d[1])}</p>` : ''}${action ? `<button class="bh-btn ${kind === 'empty' ? 'pri' : ''}" data-act>${esc(action.label)}</button>` : ''}</div>`;
    if (action) el.querySelector('[data-act]').onclick = action.onClick; return el.firstElementChild;
  }
  // ---- the Energy cost of an action (C7): the server's own number, shown on the button before the action ----
  const energyNow = () => typeof window.energyNow === 'function' ? Math.floor(window.energyNow()) : 0;
  function cost(n, have) { const h = have == null ? energyNow() : have, short = typeof h === 'number' && h < n; return `<span class="bh-cost${short ? ' short' : ''}" title="${esc(fill(T().costE, { n }))}" aria-label="${esc(fill(T().costE, { n }))}">${svg('bolt')}${n}</span>`; }
  const rar = (r, inline) => `<span class="bh-rar${inline ? ' inline' : ''}" data-r="${r}">${svg(r)}${esc(T().rar[r] || r)}</span>`;
  // ---- connection: a banner under the header while the device is offline or the server keeps failing ----
  let netEl, fails = 0;
  function netPaint() { if (!H.classList.contains('ui2') || !document.body) return; const off = navigator.onLine === false, slow = fails >= 2; if (!netEl) { netEl = document.createElement('div'); netEl.className = 'bh-net'; netEl.setAttribute('role', 'status'); netEl.setAttribute('aria-live', 'polite'); document.body.append(netEl); } netEl.hidden = !(off || slow); if (netEl.hidden) return; netEl.innerHTML = `${svg('off')}<span>${off ? T().offline : T().slow}</span>${off ? '' : `<button class="bh-btn ghost">${T().retry}</button>`}`; const b = netEl.querySelector('button'); if (b) b.onclick = () => { fails = 0; netPaint(); if (typeof settle === 'function') settle(true); }; }
  addEventListener('online', netPaint); addEventListener('offline', netPaint);
  const net = { fail() { fails++; netPaint(); }, ok() { if (fails) { fails = 0; netPaint(); } }, paint: netPaint };
  // ---- graphics: Low, Balanced, High, kept on this device. Renderers read GFX.dpr and GFX.fx; rewards and difficulty never depend on it. ----
  const GFXS = { low: { dpr: 1, fx: 0.35, water: 0, shadow: 0 }, balanced: { dpr: 1.5, fx: 0.7, water: 1, shadow: 1 }, high: { dpr: 2, fx: 1, water: 1, shadow: 2 } };
  const gfxDefault = () => H.classList.contains('phone') ? 'balanced' : 'high';   // starting values; to be set from real-device measurements (Phase D)
  function gfxGet() { let v; try { v = localStorage.getItem('bh.gfx'); } catch (e) { } return GFXS[v] ? v : gfxDefault(); }
  function gfxApply() { const v = gfxGet(); for (const k of Object.keys(GFXS)) H.classList.toggle('gfx-' + k, k === v); window.GFX = { level: v, ...GFXS[v] }; let rm = false, lh = false; try { rm = localStorage.getItem('bh.rm') === '1'; lh = localStorage.getItem('bh.lh') === '1'; } catch (e) { } H.classList.toggle('rm', rm); H.classList.toggle('lh', lh); }
  function gfxSet(v) { if (!GFXS[v]) return; try { localStorage.setItem('bh.gfx', v); } catch (e) { } gfxApply(); dispatchEvent(new CustomEvent('gfx', { detail: window.GFX })); }
  gfxApply();
  // the settings block (graphics, reduced motion, layout), used by the profile's Settings
  function settings() {
    const t = T(), g = gfxGet(); let rm = false; try { rm = localStorage.getItem('bh.rm') === '1'; } catch (e) { }
    const seg = (name, opts, cur) => `<div class="bh-seg" role="radiogroup" aria-label="${esc(name)}">${opts.map(([v, l]) => `<button role="radio" aria-checked="${v === cur}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
    const el = document.createElement('div'); el.className = 'bh-settings';
    el.innerHTML = `<div class="bh-set"><div><b>${t.gfx}</b><span class="bh-sub">${t.gfxP}</span><div class="bh-cap" data-gn>${t.gfxNote[g]}</div></div>${seg(t.gfx, Object.entries(t.gfxL), g)}</div>
      <div class="bh-set"><div><b>${t.motion}</b><span class="bh-sub">${t.motionP}</span></div>${seg(t.motion, [['0', t.off], ['1', t.on]], rm ? '1' : '0')}</div>
      <div class="bh-set"><div><b>${t.hand}</b><span class="bh-sub">${t.handP}</span></div>${seg(t.hand, [['0', t.right], ['1', t.left]], H.classList.contains('lh') ? '1' : '0')}</div>
      <div class="bh-set"><div><b>${t.layout}</b><span class="bh-sub">${t.layoutP}</span></div>${seg(t.layout, [['3', t.layoutCe], ['1', t.layoutOld], ['2', t.layoutNew]], String(window.UIV || 1))}</div>`;
    const [sg, sm, sh, sl] = el.querySelectorAll('.bh-seg'), pick = (s, v) => { for (const b of s.children) b.setAttribute('aria-checked', b.dataset.v === v); };
    sg.onclick = e => { const b = e.target.closest('button'); if (!b) return; gfxSet(b.dataset.v); pick(sg, b.dataset.v); el.querySelector('[data-gn]').textContent = t.gfxNote[b.dataset.v]; };
    sm.onclick = e => { const b = e.target.closest('button'); if (!b) return; try { localStorage.setItem('bh.rm', b.dataset.v); } catch (x) { } pick(sm, b.dataset.v); gfxApply(); };
    sh.onclick = e => { const b = e.target.closest('button'); if (!b) return; try { localStorage.setItem('bh.lh', b.dataset.v); } catch (x) { } pick(sh, b.dataset.v); gfxApply(); dispatchEvent(new Event('resize')); };
    sl.onclick = e => { const b = e.target.closest('button'); if (!b || b.getAttribute('aria-checked') === 'true') return; pick(sl, b.dataset.v); setTimeout(() => window.setLayout && setLayout(b.dataset.v), 150); };
    for (const s of [sg, sm, sh, sl]) s.onkeydown = e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const bs = [...s.children], i = bs.findIndex(b => b.getAttribute('aria-checked') === 'true'), n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click(); };
    return el;
  }
  const push = a => stack.push(a), pop = a => { const i = stack.indexOf(a); if (i >= 0) stack.splice(i, 1); };   // for small menus that close like an overlay
  return { push, pop, svg, esc, fill, sheet, drawer, dialog, confirm, toast, state, cost, rar, net, settings, gfx: { get: gfxGet, set: gfxSet }, open: () => stack.length, back: () => stack.length ? (stack[stack.length - 1].close(), true) : false };
})();
