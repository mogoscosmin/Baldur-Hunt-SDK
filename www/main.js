// Input, the frame loop and the start of the game. Loaded last.
const ptr = new Map(); let moved = 0, pinch = 0; const mapEl = $('fx');
// A drag may start on the water or on a place name; it only counts as a click when the pointer has hardly moved.
for (const el of [mapEl, $('marks')]) el.addEventListener('pointerdown', e => { if (view !== 'map' && view !== 'site' || e.button) return; $('pop').hidden = true; if (!ptr.size) moved = 0; ptr.set(e.pointerId, [e.clientX, e.clientY]); });
addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) { if (moved > 8) { MAP.pan(dx, dy); roam(true); } } else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) MAP.zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; } });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (!ptr.delete(e.pointerId)) return; pinch = 0; roam(false); if (k !== 'pointerup' || moved > 8 || view !== 'map' || e.target !== mapEl) return; const j = MAP.hit(e.clientX, e.clientY); if (j >= 0 && j !== S.world) { MAP.go(j); return; } if (sel >= 0 && !MAP.wide()) pick(-1); });
// While the front page's map is being moved its text steps back; away from the island a button leads home again.
function roam(on) { const H = document.documentElement.classList; H.toggle('drag', on); H.toggle('roam', MAP.far()); }
$('bIsle').onclick = () => { MAP.back(); roam(false); };
mapEl.addEventListener('wheel', e => { if (view !== 'map') return; e.preventDefault(); MAP.zoom(Math.exp(-e.deltaY * .0011), e.clientX, e.clientY); roam(false); }, { passive: false });
$('marks').addEventListener('click', e => { const b = e.target.closest('.mk'); if (!b || moved > 8) return; audio(); $('pop').hidden = true; if (view === 'site') openGame(+b.dataset.i); else pick(+b.dataset.i); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('pop').hidden) $('pop').hidden = true; });
document.addEventListener('pointerdown', e => { if (!$('pop').hidden && !e.target.closest('#pop,#hud')) $('pop').hidden = true; }, true);
addEventListener('scroll', () => document.documentElement.classList.toggle('scrolled', view === 'site' && scrollY > 40), { passive: true });
// The coil follows the mouse everywhere on the scanning screen, also while it passes over the panel and the bar. A left click digs where the coil is, except on a button. A finger steers only on the ground.
const gEl = $('ground'), fEl = $('field'), stay = () => { if (F.p) { F.p = null; F.tx = F.x; F.ty = F.y; } }, move = e => { F.p = [e.clientX - F.left, e.clientY - F.top - (e.pointerType === 'touch' ? 46 : 0)]; }, touch = e => e.pointerType === 'touch'; let held = null;
gEl.addEventListener('pointerdown', e => { if (!touch(e)) return; audio(); move(e); try { gEl.setPointerCapture(e.pointerId); } catch (_) { } }); gEl.addEventListener('pointermove', e => { if (touch(e) && e.buttons) move(e); }); for (const k of ['pointerup', 'pointercancel']) gEl.addEventListener(k, e => { if (touch(e)) stay(); });
fEl.addEventListener('pointermove', e => { if (view === 'field' && !touch(e)) move(e); }); fEl.addEventListener('pointerdown', e => { held = view === 'field' && !touch(e) && !e.button && !e.target.closest('button') ? [e.clientX, e.clientY] : null; if (held) { audio(); move(e); } });
fEl.addEventListener('pointerup', e => { const p = held; held = null; if (p && view === 'field' && !e.button && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 12) doDig(e); });
// The mouse may leave the page, for example up to the browser's tabs: the coil goes on to the edge where it left and waits there, and follows again as soon as the mouse is back.
document.documentElement.addEventListener('mouseleave', e => { held = null; if (view === 'field' && F.p) F.p = [clamp(e.clientX - F.left, 4, F.w - 4), clamp(e.clientY - F.top, 4, F.h - 4)]; }); document.documentElement.addEventListener('mouseenter', e => { if (view === 'field') move(e); });
$('bDig').onclick = doDig; $('bScan').onclick = () => startScan(false); $('bDeep').onclick = () => startScan(true); $('bLeave').onclick = leave;
// In the hole: left button (or a finger) uses the tool, right button or keys 1 and 2 change it. Each press of the shovel takes off one layer.
const dEl = $('dig'), uv = e => { const r = dEl.getBoundingClientRect(); return { u: (e.clientX - r.left) / r.width, v: (e.clientY - r.top) / r.height }; };
dEl.addEventListener('pointerdown', e => { if (e.button === 2) tool(D.tool === 'shovel' ? 'brush' : 'shovel'); if (e.button) return; audio(); try { dEl.setPointerCapture(e.pointerId); } catch (_) { } const p = D.cur = uv(e); press(); drag(p.u, p.v); }); dEl.addEventListener('pointermove', e => { const p = D.cur = uv(e); if (e.buttons & 1 || e.pointerType === 'touch') drag(p.u, p.v); }); for (const k of ['pointerup', 'pointercancel']) dEl.addEventListener(k, () => { if (D.on) release(); }); dEl.addEventListener('pointerleave', e => { if (!e.buttons) D.cur = null; }); dEl.addEventListener('contextmenu', e => e.preventDefault());
$('tShovel').onclick = () => tool('shovel'); $('tBrush').onclick = () => tool('brush'); $('bFill').onclick = pitLeave; $('bLift').onclick = () => { if (canLift()) pull(); };
$('bSwap').onclick = swap; $('tKit').onclick = useKit;
addEventListener('keydown', e => {
    if (view === 'site') { if (e.key === 'Escape') $('ask').hidden = true; return; }
  if (e.key === 'Escape') { if (!$('ask').hidden) $('ask').hidden = true; else if (view === 'field' && !$('which').hidden) askScan(false); else if (view === 'pit') { if (!D.end) pitLeave(); } else if (view === 'reveal') { if ($('rOk')) $('rOk').click(); else $('sig').requestSubmit(); } else if (view !== 'map') leave(); else if (mtab !== 'map') { mtab = 'map'; show('map'); } return; }
    const ar = e.key.startsWith('Arrow'); if (view === 'field') { if (ar) { stay(); F.keys[e.key] = 1; e.preventDefault(); } if (e.key === 'Enter' && document.activeElement === gEl) { e.preventDefault(); doDig(); } if (e.key === ' ' && [gEl, $('bDig')].includes(document.activeElement)) e.preventDefault(); if (e.key === 'd' || e.key === 'D') swap(); if (e.key === 's' || e.key === 'S') startScan(false); }
    if (view === 'pit' && document.activeElement === dEl) { const c = D.cur || (D.cur = { u: .5, v: .5 }); if (ar) { e.preventDefault(); const q = .035; if (e.key === 'ArrowLeft') c.u -= q; if (e.key === 'ArrowRight') c.u += q; if (e.key === 'ArrowUp') c.v -= q; if (e.key === 'ArrowDown') c.v += q; c.u = clamp(c.u); c.v = clamp(c.v); } if (e.key === ' ') e.preventDefault(); if (e.key === 'Enter') { e.preventDefault(); stroke(c.u, c.v); } }
    if (view === 'pit' && D.on) { if (e.key === '1') tool('shovel'); if (e.key === '2') tool('brush'); }
  });
addEventListener('keyup', e => { delete F.keys[e.key]; }); addEventListener('blur', () => { F.keys = {}; });
addEventListener('visibilitychange', () => { if (A.x) document.hidden ? A.x.suspend().catch(() => { }) : S.sound && A.x.resume().catch(() => { }); });
addEventListener('resize', () => { MAP.resize(true); if (F.i >= 0) sizeField(); });
addEventListener('gfx', () => { MAP.resize(true); if (F.i >= 0) sizeField(); });   // the graphics setting changed: the map and the scan field are drawn again at the new resolution

/* ---------- loop ---------- */
let last = 0, farOn = false, tinyOn = false;
function tick(now) {
  const dt = clamp((now - last) / 1000 || .016, .001, .05); last = now;
  if (view === 'map' && mtab === 'map' || view === 'site' && scrollY < innerHeight) { MAP.frame(dt); if (view === 'map') hopPaint(); if (MAP.far() !== farOn && !document.documentElement.classList.contains('drag')) { farOn = MAP.far(); document.documentElement.classList.toggle('roam', farOn); } if (MAP.z < .62 !== tinyOn) { tinyOn = MAP.z < .62; document.documentElement.classList.toggle('tiny', tinyOn); } const top = $('hud').offsetHeight; for (const b of $('marks').children) { const p = MAP.project(+b.dataset.i); b.style.transform = `translate(${p.x.toFixed(1)}px,${(p.y - (view === 'site' ? 0 : 0)).toFixed(1)}px)`; b.style.visibility = p.y < top ? 'hidden' : ''; } if ((window.UI2 || window.UIV === 3) && now - (marksTidy.t || 0) > 250) { marksTidy.t = now; marksTidy(); } }
  else if (view === 'field') fieldFrame(dt); else if (view === 'pit' && D.on) pitFrame(dt);
  if (!window.BALDUR.pause) requestAnimationFrame(tick);
}
window.BALDUR = { Shared, rumour, Wallet, F, D, at, tick, stroke, tool, press, drag, pull, Soil, nearest, bury, get S() { return S; }, get W() { return W; }, get view() { return view; }, set: f => { f(S, W); save(); hudPaint(); } };
function boot(h) {
  load(h); $('wait').firstElementChild.textContent = t('loading'); 
  loadPics().then(() => { MAP.still = calm; MAP.init(WD); if (window.APP || location.hash === '#play') openGame(); else { show('site'); scrollTo(0, 0); } $('wait').hidden = true; Shared.init(); Store.init(); requestAnimationFrame(tick); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
addEventListener('hashchange', () => { if (location.hash === '#play' && root === 'site') openGame(); });
