// Phones held sideways get the full game layout, drawn at a larger virtual size and scaled to the screen, so the graphics stay as they are.
// Inside the Android and iOS apps (Capacitor) the page is the game only: it opens on the maps and the website's front page is not used.
// In the apps the game fills the whole screen, also beside the camera cut-out (viewport-fit=cover, and the Android app does not pad the web view);
// on the website the page stays inside the safe area.
(() => {
  const H = document.documentElement, meta = document.querySelector('meta[name=viewport]'), cap = window.Capacitor;
  const app = !!(cap && cap.isNativePlatform && cap.isNativePlatform()) || /[?&]app=1\b/.test(location.search);
  const touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
  window.APP = app; if (app) H.classList.add('app');
  const TALL = 480, WIDE = 1101;           // the virtual screen is at least this tall and this wide, so the desktop layout always applies
  function fit() {
    const sw = screen.width, sh = screen.height, long = Math.max(sw, sh), short = Math.min(sw, sh);
    const side = (screen.orientation && /landscape/.test(screen.orientation.type)) || (typeof orientation === 'number' ? Math.abs(orientation) === 90 : innerWidth > innerHeight);
    const phone = touch && short < 600;
    H.classList.toggle('phone', phone); H.classList.toggle('upright', phone && !side);
    let c = 'width=device-width,initial-scale=1';
    if (phone && side) { const w = Math.max(WIDE, Math.round(long * TALL / short)); c = `width=${w},user-scalable=no`; H.style.setProperty('--vz', (long / w).toFixed(4)); }
    else H.style.removeProperty('--vz');
    if (app) c += ',viewport-fit=cover';
    if (meta && meta.content !== c) meta.content = c;
    H.classList.toggle('scaled', phone && side);
    H.dataset.fs = phone && side && floorPx() >= 11 ? 'l' : '';   // small phones: the raised captions are larger, so some screens show fewer lines
  }
  // On the shrunk virtual screen the smallest captions would be too small to read: they are raised to a floor, about 8 real pixels.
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
  watch();
  fit(); addEventListener('orientationchange', () => setTimeout(fit, 120)); addEventListener('resize', () => { clearTimeout(fit.t); fit.t = setTimeout(fit, 150); });
})();
