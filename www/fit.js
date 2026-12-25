// The screen: which layout the game uses, and how the page fills the screen.
// Inside the Android and iOS apps (Capacitor) the page is the game only: it opens on the maps and the website's front page is not used.
//
// Two layouts, chosen by a switch (mobile spec v1.0, Phase B):
//  - the new layout (html.ui2): the page is the real size of the screen, never scaled. It is one of three modes, from the size in CSS
//    pixels (spec §3): compact (height under 420 or width under 760: phones held sideways), expanded (width at least 1100 and height at
//    least 600: desktops and large tablets) and regular (the rest: large phones, small tablets). Safe areas come from the browser
//    (env()) or, in older Android web views, from the variables the app may set; tokens.css takes the larger of the two, never both.
//  - the old layout (the rollback): phones held sideways get the desktop layout drawn on a larger virtual screen and scaled down.
// The switch: ?ui=2 or ?ui=1 in the address (remembered on this device), then what this device remembers, then the build's
// settings (config.js: ui: 2 in the test builds). Without any of them the old layout stays.
(() => {
  const H = document.documentElement, meta = document.querySelector('meta[name=viewport]'), cap = window.Capacitor;
  const app = !!(cap && cap.isNativePlatform && cap.isNativePlatform()) || /[?&]app=1\b/.test(location.search);
  const touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
  const ui2 = (() => { const q = location.search.match(/[?&]ui=([12])\b/); try { if (q) localStorage.setItem('bh.ui', q[1]); const v = q ? q[1] : localStorage.getItem('bh.ui'); if (v) return v === '2'; } catch (e) { if (q) return q[1] === '2'; } const c = window.BALDUR_SITE; return !!(c && c.ui === 2); })();
  window.APP = app; window.UI2 = ui2; if (app) H.classList.add('app'); if (ui2) H.classList.add('ui2'); H.classList.toggle('touch', touch);
  // switching layouts from the game's settings: remembered on this device, then the page starts again in the other layout
  // A replace to the same address that differs only by its #part does not reload the page (the game's address keeps #play), so without
  // ?ui= in the address the page is reloaded instead (Phase C fix: Settings > Layout seemed to do nothing until the app was restarted).
  window.setLayout = v => { try { localStorage.setItem('bh.ui', v ? '2' : '1'); } catch (e) { } const q = location.search.replace(/([?&])ui=[12]\b&?/, '$1').replace(/[?&]$/, ''); if (q !== location.search) location.replace(location.pathname + q + location.hash); else location.reload(); };
  const TALL = 480, WIDE = 1101;           // old layout: the virtual screen is at least this tall and this wide, so the desktop layout always applies
  const mode = (w, h) => h < 420 || w < 760 ? 'compact' : w >= 1100 && h >= 600 ? 'expanded' : 'regular';
  function fit() {
    const sw = screen.width, sh = screen.height, long = Math.max(sw, sh), short = Math.min(sw, sh);
    const side = (screen.orientation && /landscape/.test(screen.orientation.type)) || (typeof orientation === 'number' ? Math.abs(orientation) === 90 : innerWidth > innerHeight);
    const phone = touch && short < 600;
    H.classList.toggle('phone', phone); H.classList.toggle('upright', phone && !side);
    let c = 'width=device-width,initial-scale=1';
    if (!ui2 && phone && side) { const w = Math.max(WIDE, Math.round(long * TALL / short)); c = `width=${w},user-scalable=no`; H.style.setProperty('--vz', (long / w).toFixed(4)); }
    else H.style.removeProperty('--vz');
    if (app || ui2) c += ',viewport-fit=cover';
    if (meta && meta.content !== c) meta.content = c;
    H.classList.toggle('scaled', !ui2 && phone && side);
    H.dataset.fs = !ui2 && phone && side && floorPx() >= 11 ? 'l' : '';   // old layout, small phones: the raised captions are larger, so some screens show fewer lines
    if (ui2) { const m = mode(innerWidth, innerHeight); if (H.dataset.mode !== m) { H.dataset.mode = m; dispatchEvent(new CustomEvent('uimode', { detail: m })); } }
  }
  window.uiMode = () => H.dataset.mode || '';
  // Old layout only: on the shrunk virtual screen the smallest captions would be too small to read: they are raised to a floor, about 8 real pixels.
  let todo = new Set(), queued = false; const seen = new WeakSet();   // an element measured once is not measured again when only its text changes (the scan panel changes its numbers every frame)
  const floorPx = () => Math.min(12, Math.max(10, 8.2 / (parseFloat(getComputedStyle(H).getPropertyValue('--vz')) || 1)));
  function raise() {
    queued = false; if (!H.classList.contains('scaled')) { todo.clear(); return; } const min = floorPx(), low = [];
    // all the reading first, then all the writing: a write between two reads would make the browser lay the page out again each time
    for (const root of todo) { if (!root.isConnected) continue; for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.dataset.fl || seen.has(el) || /^(SCRIPT|STYLE|SVG|CANVAS|IMG|PATH)$/i.test(el.tagName) || el.closest('svg,#nav')) continue;
      let txt = false; for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { txt = true; break; } if (!txt) continue;
      const f = parseFloat(getComputedStyle(el).fontSize); seen.add(el); if (f && f < min) low.push(el); } }
    todo.clear(); for (const el of low) { el.style.fontSize = min + 'px'; el.dataset.fl = 1; }
  }
  const watch = () => { if (!document.body) return setTimeout(watch, 50); todo.add(document.body); raise(); new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) todo.add(n); else if (n.nodeType === 3 && n.parentElement) todo.add(n.parentElement); if (todo.size && !queued) { queued = true; requestAnimationFrame(raise); } }).observe(document.body, { childList: true, subtree: true }); };
  if (!ui2) watch();
  fit(); addEventListener('orientationchange', () => setTimeout(fit, 120)); addEventListener('resize', () => { clearTimeout(fit.t); fit.t = setTimeout(fit, ui2 ? 60 : 150); });
})();
