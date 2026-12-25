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
  const ui = (() => { const q = location.search.match(/[?&]ui=([123])\b/); try { if (q) localStorage.setItem('bh.ui', q[1]); const v = q ? q[1] : localStorage.getItem('bh.ui'); if (v) return +v; } catch (e) { if (q) return +q[1]; } const c = window.BALDUR_SITE; return c && (c.ui === 2 || c.ui === 3) ? c.ui : 1; })(), ui2 = ui === 2, ce = ui === 3;
  window.APP = app; window.UI2 = ui2; window.UIV = ui; if (app) H.classList.add('app'); if (ui2) H.classList.add('ui2'); if (ce) H.classList.add('ce'); H.classList.toggle('touch', touch);
  // Classic Enhanced (ui 3, Phase D): the classic layout's composition, drawn at the real size of the screen — never a scaled page. The
  // classic phone layout was designed for a virtual screen at least 1101 wide and 480 tall; here the page keeps the real screen and only the
  // classic layout's measures are taken from that virtual screen: its media queries (cssV below), its width tests in the scripts (vW, the
  // matchMedia shim) and its root size (--ce). Each component is then adapted on its own (classic.css): readable text, touch targets,
  // proportions. CE.on is true when the screen is smaller than the virtual one (phones and small tablets held sideways).
  const CE = window.CE = { on: false, w: 0, h: 0, k: 1 };
  window.vW = () => CE.on ? CE.w : innerWidth; window.vH = () => CE.on ? CE.h : innerHeight;
  const feat = /\((min|max)-(width|height)\s*:\s*(-?[\d.]+)px\)/g;
  const evalV = q => q.split(',').some(part => { const t = part.trim(); if (/\bnot\b|\bonly\b/.test(t)) return null; let ok = true; t.replace(feat, (m, mm, wh, v) => { const x = wh === 'width' ? CE.w : CE.h; if (mm === 'min' ? x < +v : x > +v) ok = false; return m; }); return ok; });
  // the stylesheets' own size tests, answered for the virtual screen; anything else (hover, motion, orientation) is left to the browser
  const orig = new WeakMap(), virt = q => q.replace(feat, (m, mm, wh, v) => { const x = wh === 'width' ? CE.w : CE.h; return (mm === 'min' ? x >= +v : x <= +v) ? '(min-width:0px)' : '(max-width:-1px)'; });
  const walk = rules => { for (const r of rules) { if (r.media && r.cssRules) { if (!orig.has(r)) orig.set(r, r.media.mediaText); const o = orig.get(r), v = CE.on ? virt(o) : o; if (r.media.mediaText !== v) r.media.mediaText = v; } if (r.cssRules) walk(r.cssRules); } };
  // the style sheets written for the real screen (Classic Enhanced, the tutorial, and the new layout parts it shares) keep their own size tests
  const cssV = () => { if (!ce) return; for (const sh of document.styleSheets) { if (/(classic|tutorial|screens|ui|tokens|header)\.css/.test(sh.href || '')) continue; let rs; try { rs = sh.cssRules; } catch (e) { continue; } if (rs) walk(rs); } };
  window.cssV = cssV;
  if (ce) { const mm = window.matchMedia.bind(window);
    window.matchMedia = q => { if (!CE.on || !/(width|height)/.test(q)) return mm(q); return { media: q, get matches() { return evalV(q); }, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } }; };
    document.addEventListener('DOMContentLoaded', cssV); addEventListener('load', () => { cssV(); setTimeout(() => { cssV(); H.classList.add('cev'); }, 150); }); document.addEventListener('load', e => { if (e.target && e.target.tagName === 'LINK') cssV(); }, true); }
  // switching layouts from the game's settings: remembered on this device, then the page starts again in the other layout
  // A replace to the same address that differs only by its #part does not reload the page (the game's address keeps #play), so without
  // ?ui= in the address the page is reloaded instead (Phase C fix: Settings > Layout seemed to do nothing until the app was restarted).
  window.setLayout = v => { const n = v === true ? '2' : v === false ? '1' : String(v); try { localStorage.setItem('bh.ui', n); } catch (e) { } const q = location.search.replace(/([?&])ui=[123]\b&?/, '$1').replace(/[?&]$/, ''); if (q !== location.search) location.replace(location.pathname + q + location.hash); else location.reload(); };
  const TALL = 480, WIDE = 1101;           // old layout: the virtual screen is at least this tall and this wide, so the desktop layout always applies
  const mode = (w, h) => h < 420 || w < 760 ? 'compact' : w >= 1100 && h >= 600 ? 'expanded' : 'regular';
  function fit() {
    const sw = screen.width, sh = screen.height, long = Math.max(sw, sh), short = Math.min(sw, sh);
    const side = (screen.orientation && /landscape/.test(screen.orientation.type)) || (typeof orientation === 'number' ? Math.abs(orientation) === 90 : innerWidth > innerHeight);
    const phone = touch && short < 600;
    H.classList.toggle('phone', phone); H.classList.toggle('upright', phone && !side);
    let c = 'width=device-width,initial-scale=1';
    if (ce) { const iw = innerWidth, ih = innerHeight, w = Math.max(WIDE, Math.round(iw * TALL / Math.max(1, ih))), on = side && (w > iw + 1);
      CE.on = on; CE.w = on ? w : iw; CE.h = on ? Math.round(ih * w / iw) : ih; CE.k = on ? iw / w : 1; H.style.setProperty('--ce', CE.k.toFixed(4)); H.style.removeProperty('--vz'); cssV(); }
    else if (!ui2 && phone && side) { const w = Math.max(WIDE, Math.round(long * TALL / short)); c = `width=${w},user-scalable=no`; H.style.setProperty('--vz', (long / w).toFixed(4)); }
    else H.style.removeProperty('--vz');
    if (app || ui2 || ce) c += ',viewport-fit=cover';
    if (meta && meta.content !== c) meta.content = c;
    H.classList.toggle('scaled', ce ? CE.on : !ui2 && phone && side);
    H.dataset.fs = !ui2 && !ce && phone && side && floorPx() >= 11 ? 'l' : '';   // old layout, small phones: the raised captions are larger, so some screens show fewer lines
    if (ui2 || ce) { const m = mode(innerWidth, innerHeight); if (H.dataset.mode !== m) { H.dataset.mode = m; dispatchEvent(new CustomEvent('uimode', { detail: m })); } }
  }
  window.uiMode = () => H.dataset.mode || '';
  // Old layout only: on the shrunk virtual screen the smallest captions would be too small to read: they are raised to a floor, about 8 real pixels.
  let todo = new Set(), queued = false; const seen = new WeakSet();   // an element measured once is not measured again when only its text changes (the scan panel changes its numbers every frame)
  const floorPx = () => ce ? 12 : Math.min(12, Math.max(10, 8.2 / (parseFloat(getComputedStyle(H).getPropertyValue('--vz')) || 1)));
  function raise() {
    queued = false; if (!H.classList.contains('scaled') && !ce) { todo.clear(); return; } const min = floorPx(), low = [];
    // all the reading first, then all the writing: a write between two reads would make the browser lay the page out again each time
    for (const root of todo) { if (!root.isConnected) continue; for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.dataset.fl || seen.has(el) || /^(SCRIPT|STYLE|SVG|CANVAS|IMG|PATH)$/i.test(el.tagName) || el.closest('svg,#nav')) continue;
      let txt = false; for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { txt = true; break; } if (!txt) continue;
      const f = parseFloat(getComputedStyle(el).fontSize); seen.add(el); if (f && f < min) low.push(el); } }
    todo.clear(); for (const el of low) { el.style.setProperty('font-size', min + 'px', ce ? 'important' : ''); el.dataset.fl = 1; }   // Classic Enhanced: above the classic styles' own !important sizes
  }
  const watch = () => { if (!document.body) return setTimeout(watch, 50); todo.add(document.body); raise(); new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) todo.add(n); else if (n.nodeType === 3 && n.parentElement) todo.add(n.parentElement); if (todo.size && !queued) { queued = true; requestAnimationFrame(raise); } }).observe(document.body, { childList: true, subtree: true }); };
  if (!ui2) watch();
  fit(); addEventListener('orientationchange', () => setTimeout(fit, 120)); addEventListener('resize', () => { clearTimeout(fit.t); fit.t = setTimeout(fit, ui2 ? 60 : 150); });
})();
