// The scanning screen, after the owner's design: a painted scene, a detector of bronze, light in the grass and the panel below.
{ const i = new Image(); i.onload = () => { PICS.scene = i; if (view === 'field') sizeField(); }; i.src = 'img-0a3abbc8/scan/scene.webp'; }
// How the painted meadow turns into each other kind of ground: colour of the ground, how much the rest follows, the light, what floats in the air.
const LOOK = {
  grass: { air: 'fly' }, heath: { c: [1.1, .85, .95], a: .15, air: 'fly' }, mud: { c: [1.2, .98, .66], a: .12, air: 'fly' }, peat: { c: [.98, .80, .58], a: .22, dim: .9, air: 'fly' }, ash: { c: [1.02, .98, .97], a: .4, dim: .92, air: 'ember' }, gravel: { c: [1.18, 1.2, 1.2], a: .35, air: 'dust' },
  sand: { c: [1.95, 1.62, 1.08], a: .22, lit: .85, air: 'dust' }, salt: { c: [1.85, 2, 2.05], a: .35, lit: .68, air: 'dust' }, snow: { c: [1.9, 2.2, 2.5], a: .4, lit: .66, air: 'snow' }, mirror: { c: [.42, .98, 1.1], a: .45, dim: .8, air: 'fly' }, dune: { c: [2.2, 1.6, .92], a: .32, lit: .82, warm: 1, air: 'dust' }, redrock: { c: [2.05, 1.12, .74], a: .36, warm: 1, air: 'dust' }, glass: { c: [1.1, 1.85, 1.75], a: .28, warm: 1, air: 'fly' }, ice: { c: [1.55, 2.05, 2.55], a: .45, lit: .62, air: 'snow' }
};
// Paints the scene once per visit: F.ground as it lies in the dark, F.lit as the detector lights it up.
function setScene() {
  F.k = Math.min(F.q, Math.sqrt(4.4e6 / (F.W * F.H))); const W = Math.round(F.W * F.k), H = Math.round(F.H * F.k), a = canvas(W, H), o = a.getContext('2d', { willReadFrequently: true }), k = LOOK[SITES[F.i].ground] || LOOK.grass, P = PICS.scene; F.ground = a; { const e = $('dash').getBoundingClientRect(), g = $('ground').getBoundingClientRect(); F.cut = [e.left - g.left + e.width * .025, e.top - g.top + e.height * .3, e.width * .95, F.h]; } F.air = []; F.look = k; o.fillStyle = '#0a1f1a'; o.fillRect(0, 0, W, H);
  const b = F.lit = canvas(W, H), l = b.getContext('2d'); if (P) {
    const z = Math.max(W / P.width, H / P.height), w = P.width * z, h = P.height * z, flip = (F.i + site().n) % 2 === 0, x = (W - w) * (.2 + .6 * hash2(site().n + F.i * 7, 3)); o.imageSmoothingQuality = 'high'; o.save(); if (flip) { o.translate(W, 0); o.scale(-1, 1); o.drawImage(P, W - w - x, (H - h) * .5, w, h); } else o.drawImage(P, x, (H - h) * .5, w, h); o.restore();
    const im = o.getImageData(0, 0, W, H), d = im.data, li = l.createImageData(W, H), e = li.data, c = k.c, m = k.a || 0, dim = k.dim || 1, y = k.lit || 1;
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i], g = d[i + 1], u = d[i + 2]; if (c) { const L = g * .74 + r * .2 + u * .06, q = (g - (r + u) * .5) / (g + 6), f = q < .05 ? m : q > .27 ? 1 : m + (1 - m) * (q - .05) / .22; r += (L * c[0] - r) * f; g += (L * c[1] - g) * f; u += (L * c[2] - u) * f; d[i] = r *= dim; d[i + 1] = g *= dim; d[i + 2] = u *= dim; }
      e[i] = r * 2.15 * y + 7; e[i + 1] = g * 2 * y + 6; e[i + 2] = u * 1.55 * y + 2; e[i + 3] = 255;
    }
    o.putImageData(im, 0, 0); l.putImageData(li, 0, 0); const g = F.ground = canvas(W, H); g.getContext('2d').drawImage(a, 0, 0);   // read back once, then kept as a plain picture: the graphics card draws it without copying it every frame
  }
  miniReset();
}
const dent = (p, hit) => { for (const c of [F.ground, F.lit]) { const o = c.getContext('2d'); o.save(); o.scale(F.k, F.k); hole(o, p, hit); o.restore(); } };

/* ---------- the detector ---------- */
const glowOf = () => S.wear === 'glowA' ? aurora() : (GOODS.find(g => g.id === S.wear && g.glow) || {}).glow || '92,234,222';
// colour laid over the bronze, its strength, the light in the hub, width of the ring
const COIL = { path: ['', 0, '64,236,214', 1], raven: ['#2f4a78', .62, '120,170,255', 1.14], needle: ['#a03c22', .5, '255,150,90', .84], echo: ['#1f8f90', .55, '90,240,250', 1.04], t2: ['#ffa912', .8, '255,214,110', 1.06], t3: ['#7a3fd6', .55, '200,140,255', 1.1], light: ['#ffcf5a', .45, '255,250,225', 1.06] }, HUB = [230, 138], RIM = 130, LEAN = -.55, coils = {};
function coilPic(kind, shade) {
  const sk = !shade && SKINS[S.skin], id = kind + (shade ? '.s' : sk ? '.' + S.skin : ''); if (coils[id]) return coils[id]; const P = PICS.coil; if (!P) return null; const c = canvas(P.width, P.height), o = c.getContext('2d'), [tint, a] = COIL[kind] || COIL.path; o.drawImage(P, 0, 0);
  if (shade) { const s = canvas(P.width / 5 | 0, P.height / 5 | 0), q = s.getContext('2d'); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#000'; o.fillRect(0, 0, c.width, c.height); q.imageSmoothingQuality = 'high'; for (const [x, y] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) { q.globalAlpha = .28; q.drawImage(c, x, y, s.width, s.height); } return coils[id] = s; }
  if (sk) { const paint = (m, f, al) => { o.globalCompositeOperation = m; o.globalAlpha = al; o.fillStyle = f; o.fillRect(0, 0, c.width, c.height); }; paint('color', sk[0], sk[1]); if (sk[2]) paint('multiply', sk[2], 1); if (sk[3]) paint('soft-light', '#fff', sk[3]); o.globalAlpha = 1; o.globalCompositeOperation = 'destination-in'; o.drawImage(P, 0, 0); }
  else if (a) { o.globalCompositeOperation = 'color'; o.globalAlpha = a; o.fillStyle = tint; o.fillRect(0, 0, c.width, 470); if (kind === 'light' || kind === 't2') { o.globalCompositeOperation = 'soft-light'; o.globalAlpha = .85; o.fillStyle = kind === 't2' ? '#ffd98a' : '#fff'; o.fillRect(0, 0, c.width, 330); } o.globalAlpha = 1; o.globalCompositeOperation = 'destination-in'; o.drawImage(P, 0, 0); }
  return coils[id] = c;
}
// s: strength of the signal. r: radius of the ring on screen. Also used for the pictures in the shop.
function coilArt(o, x, y, s, p, kind = 'path', r = 40, ember, off, lean = LEAN) {
  const C = COIL[kind] || COIL.path, z = r / RIM, pic = coilPic(kind), sh = coilPic(kind, true), gl = ember ? '255,120,84' : S.wear ? glowOf() : C[2]; if (!pic) return; o.save(); o.translate(x, y); o.save(); o.translate(-r * .34, r * .42); o.rotate(lean); o.globalAlpha = .55; o.drawImage(sh, -HUB[0] * z * C[3], -HUB[1] * z, pic.width * z * C[3], pic.height * z); o.restore();
  o.save(); o.rotate(lean); if (C[3] === 1) o.drawImage(pic, -HUB[0] * z, -HUB[1] * z, pic.width * z, pic.height * z); else { const cut = 300; o.drawImage(pic, 0, 0, pic.width, cut, -HUB[0] * z * C[3], -HUB[1] * z, pic.width * z * C[3], cut * z); o.drawImage(pic, 0, cut, pic.width, pic.height - cut, -HUB[0] * z, (cut - HUB[1]) * z, pic.width * z, (pic.height - cut) * z); } o.restore();
  o.globalCompositeOperation = 'lighter'; const a = off ? .10 : .34 + s * .34, R = r * (off ? .3 : .40 + s * .28 + p * .4); o.globalAlpha = a; o.drawImage(glow('c' + gl, 0, [[0, `rgba(${gl},1)`], [.35, `rgba(${gl},.4)`], [1, `rgba(${gl},0)`]]), -R, -R, R * 2, R * 2); o.restore();
}

/* ---------- light in the grass ---------- */
// The outline of a buried thing in lines of gold, taken from its own drawing.
const ghosts = {};
function ghost(kind, metal) {
  const id = kind + metal; if (ghosts[id]) return ghosts[id]; const n = 220, c = canvas(n, n), o = c.getContext('2d', { willReadFrequently: true }); o.drawImage(relicArt(kind, metal, 256), 14, 14, n - 28, n - 28); const im = o.getImageData(0, 0, n, n), d = im.data, L = new Float32Array(n * n); for (let i = 0; i < n * n; i++) { const a = d[i * 4 + 3] / 255; L[i] = a * (.9 + (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 900); }
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x, e = clamp(Math.hypot(L[i + 1] - L[i - 1], L[i + n] - L[i - n]) * 1.25 - .10), a = d[i * 4 + 3] / 255; d[i * 4] = 255; d[i * 4 + 1] = 178 + e * 56; d[i * 4 + 2] = 66 + e * 96; d[i * 4 + 3] = 255 * clamp(e + a * .13); } for (let i = 0; i < n; i++) for (const k of [i, (n - 1) * n + i, i * n, i * n + n - 1]) d[k * 4 + 3] = 0; o.putImageData(im, 0, 0);
  const g = ghosts[id] = canvas(n, n), q = g.getContext('2d'); q.globalAlpha = .5; const s = canvas(n / 6 | 0), so = s.getContext('2d'); so.imageSmoothingQuality = 'high'; so.drawImage(c, 0, 0, s.width, s.height); q.imageSmoothingQuality = 'high'; q.drawImage(s, 0, 0, n, n); q.globalAlpha = 1; q.drawImage(c, 0, 0); return g;
}
// Broken runes around the coil: [ring, angle, strokes], each stroke a run of points.
const SIGNS = (() => { const R = rng(21), S1 = [[[-1, 1], [-.7, -.9], [0, .2], [.7, -.9], [1, 1]], [[-.8, -.8], [0, 0], [.9, -.6]], [[0, -1], [0, 1], [.8, .3], [0, -.3]], [[-.7, 1], [-.7, -1], [.8, 1], [.8, -1]], [[-.9, .2], [0, -.9], [.9, .2], [0, 1], [-.9, .2]], [[0, 1], [0, -1], [-.8, -.2], [0, .1], [.8, -.4]]]; return Array.from({ length: 11 }, (_, i) => [.52 + R() * .24, i / 11 * TAU + R() * .3, S1[i % 6], .8 + R() * .5, R() * 6]); })();
function rings(o, x, y, R, s, on, deep, ember, dt) {
  const T = F.t, gl = ember ? '255,128,92' : deep ? '120,214,255' : glowOf(), Y = .92, left = clamp(F.charge / F.full), el = (k, a, b, w, c) => { o.strokeStyle = c; o.lineWidth = w; o.beginPath(); o.ellipse(x, y, R * k, R * k * Y, 0, a, b); o.stroke(); };
  o.save(); o.globalCompositeOperation = 'lighter'; o.lineCap = 'round';
  if (on) {
    // the outer circle is also the clock: it runs out with the scan
    el(1, 0, TAU, 1, `rgba(${gl},.14)`); el(1, -Math.PI / 2, -Math.PI / 2 + TAU * left, 1.6, `rgba(${gl},.62)`); o.setLineDash([1.5, 6]); o.lineDashOffset = -T * 9; el(.83, 0, TAU, 5, `rgba(${gl},.34)`); o.lineDashOffset = T * 14; el(.70, T * .1, T * .1 + 4.4, 2, `rgba(255,196,96,${.10 + s * .5})`); o.setLineDash([]);
    for (const [k, v, l] of [[1, .32, .55], [1, -.21, .4], [.83, .5, .35], [.70, -.4, .6]]) { const a = T * v + k * 9 + l * 7; el(k, a, a + l, 2.4, `rgba(${k === .70 ? '255,206,120' : gl},${k === .70 ? s * .8 : .7})`); }
    for (let i = 0; i < 8; i++) { const k = i % 3 ? 1 : .83, a = i * 2.13 + T * (i % 2 ? .13 : -.09), X = x + Math.cos(a) * R * k, Q = y + Math.sin(a) * R * k * Y, w = 5 + 4 * Math.sin(T * 2 + i * 2), z = w * 1.7; o.drawImage(glow('s' + gl, 0, [[0, 'rgba(235,255,250,.95)'], [.3, `rgba(${gl},.55)`], [1, `rgba(${gl},0)`]]), X - z, Q - z, z * 2, z * 2); }
    const sw = (T * (deep ? .5 : .34)) % 1; el(sw, 0, TAU, 1.5, `rgba(${gl},${(1 - sw) * .4})`);
  }
  if (s > .04) {
    const c = ember ? '255,110,60' : '255,146,44', r = R * .30, E = R * (.55 + s * .35), st = Math.round(s * 8), dk = ember ? '110,26,8' : '104,56,6';   // the size of the inner core follows the signal in 8 steps
    o.globalCompositeOperation = 'source-over'; o.globalAlpha = s; o.drawImage(glow('b' + dk + st, r * .4 / E, [[0, `rgba(${dk},.72)`], [.5, `rgba(${dk},.38)`], [1, 'rgba(104,56,6,0)']]), x - E, y - E, E * 2, E * 2);
    o.globalCompositeOperation = 'lighter'; o.drawImage(glow('g' + c + st, r * .5 / E, [[0, `rgba(${c},.62)`], [.4, `rgba(${c},.27)`], [1, `rgba(${c},0)`]]), x - E, y - E, E * 2, E * 2); o.globalAlpha = 1;
    o.globalCompositeOperation = 'source-over'; o.shadowColor = `rgba(${ember ? '255,90,40' : '255,150,40'},${s})`; if (SEA.lite) el(.345, 0, TAU, 7, `rgba(${ember ? '255,90,40' : '255,150,40'},${s * .22})`); else o.shadowBlur = 9 * F.q; el(.345, 0, TAU, 2.2, `rgba(255,222,150,${s * .85})`); o.setLineDash([2, 5]); el(.40, 0, TAU, 2, `rgba(255,206,120,${s * .75})`); o.setLineDash([]); const v = clamp(s * 1.25 - .2);
    if (v > 0) for (const [k, a0, P, z, ph] of SIGNS) { const a = a0 + T * .03, X = x + Math.cos(a) * R * k, Q = y + Math.sin(a) * R * k * Y, q = R * .055 * z, al = v * (.55 + .45 * Math.sin(T * 1.6 + ph)); o.strokeStyle = `rgba(255,196,92,${al * .95})`; o.lineWidth = 1.5; o.beginPath(); P.forEach(([u, w], i) => { const cx = X + (u * Math.cos(ph) - w * Math.sin(ph)) * q, cy = Q + (u * Math.sin(ph) + w * Math.cos(ph)) * q; i ? o.lineTo(cx, cy) : o.moveTo(cx, cy); }); o.stroke(); o.fillStyle = `rgba(255,240,200,${al})`; for (const [u, w] of P) { o.beginPath(); o.arc(X + (u * Math.cos(ph) - w * Math.sin(ph)) * q, Q + (u * Math.sin(ph) + w * Math.cos(ph)) * q, 1.7, 0, TAU); o.fill(); } }
  }
  o.restore();
}
// What floats over the ground: fireflies, embers, dust or snow.
function airDraw(o, dt) {
  const k = F.look.air, n = Math.round(clamp(F.w * F.h / 26000, 18, k === 'snow' ? 90 : 46)), A = F.air; while (A.length < n) A.push({ x: Math.random(), y: Math.random(), p: Math.random() * 6, v: .4 + Math.random() * .8, z: .6 + Math.random() }); o.save(); o.globalCompositeOperation = k === 'snow' || k === 'dust' ? 'source-over' : 'lighter';
  for (const q of A) { if (!calm) { if (k === 'snow') { q.y += dt * .055 * q.v; q.x += dt * (.012 * Math.sin(F.t + q.p) - .008); } else if (k === 'ember') { q.y -= dt * .035 * q.v; q.x += dt * .012 * Math.sin(F.t * 1.3 + q.p); } else if (k === 'dust') { q.x += dt * .03 * q.v; q.y += dt * .006 * Math.sin(F.t + q.p); } else { q.x += dt * .012 * Math.sin(F.t * .7 + q.p); q.y += dt * .01 * Math.cos(F.t * .9 + q.p * 2); } q.x = (q.x + 1) % 1; q.y = (q.y + 1) % 1; } const X = ((q.x * F.w - F.cam.x) % F.w + F.w) % F.w, Y = ((q.y * F.h - F.cam.y) % F.h + F.h) % F.h, b = .5 + .5 * Math.sin(F.t * 1.8 + q.p * 3), r = k === 'snow' ? 1 + q.z * 1.3 : k === 'dust' ? .8 + q.z * .7 : 1 + q.z; o.globalAlpha = k === 'snow' ? .55 : k === 'dust' ? .22 : .15 + b * .7; o.fillStyle = { snow: '#eef7ff', ember: '#ff9a4a', dust: '#f3dfb4' }[k] || '#ffd98a'; o.beginPath(); o.arc(X, Y, r, 0, TAU); o.fill(); if (k === 'fly' || k === 'ember') { o.globalAlpha *= .22; o.beginPath(); o.arc(X, Y, r * 3.4, 0, TAU); o.fill(); } } o.restore();
}
let lamp = null, lean = 0;
// The soft disc that lets the lit scene through, and the dark around the lamp: drawn once and kept, not made again every frame.
// A round glow, painted once and reused at any size: id names it, in (0 to 1) is where it starts, stops are its colours.
const glows = {}; function glow(id, inn, stops) { id += '|' + inn.toFixed(2); if (glows[id]) return glows[id]; const n = 128, c = canvas(n, n), q = c.getContext('2d'), g = q.createRadialGradient(n / 2, n / 2, n / 2 * inn, n / 2, n / 2, n / 2); for (const [t, k] of stops) g.addColorStop(t, k); q.fillStyle = g; q.fillRect(0, 0, n, n); return glows[id] = c; }
const lampMasks = {}; function lampMask(d, on) { const id = d + (on ? 'on' : ''); if (lampMasks[id]) return lampMasks[id]; if (Object.keys(lampMasks).length > 8) for (const k in lampMasks) delete lampMasks[k];
  const c = canvas(d, d), q = c.getContext('2d'), m = q.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, d / 2), k = on ? .92 : .5; m.addColorStop(0, `rgba(0,0,0,${k})`); m.addColorStop(.45, `rgba(0,0,0,${k * .72})`); m.addColorStop(.75, `rgba(0,0,0,${k * .28})`); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, d, d); return lampMasks[id] = c; }
// the vignette is painted small (it is only a smooth shade) and wide enough to cover the screen wherever the coil is
let vig = null; function vignette(L, w, h) { const R = Math.max(w, h) * .8, r = R * 1.5, id = `${Math.round(L)}|${Math.round(R)}`; if (vig && vig.id === id) return vig; const n = 256, c = canvas(n, n), q = c.getContext('2d'), g = q.createRadialGradient(n / 2, n / 2, n / 2 * (L * .5 / r), n / 2, n / 2, n / 2 * (R / r)); g.addColorStop(0, 'rgba(2,12,14,0)'); g.addColorStop(1, 'rgba(2,12,14,.62)'); q.fillStyle = g; q.fillRect(0, 0, n, n); c.r = r; c.id = id; return vig = c; }
function scanDraw(o, dt, n, s, sec, myth) {
  const w = F.w, h = F.h, on = F.charge > 0, deep = F.deep > 0, S1 = sec ? pulseA * .55 : F.sig, R = clamp(F.base * .285, 104, 270) * (.94 + det().light * (1 + fx('lantern')) * .06), r = clamp(F.base * .077, 34, 78); o.setTransform(F.q, 0, 0, F.q, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; const cx = F.cam.x, cy = F.cam.y, X = F.x - cx, Y = F.y - cy; o.drawImage(F.ground, cx * F.k, cy * F.k, w * F.k, h * F.k, 0, 0, w, h);
  // the lit patch: the bright copy of the scene, seen through a soft disc
  const L = R * (on ? 1.42 : 1.05) * det().light * (1 + fx('lantern')), d = Math.ceil(L * 2 * F.q); if (!lamp || lamp.width !== d) lamp = canvas(d, d); const q = lamp.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(F.lit, (F.x - L) * F.k, (F.y - L) * F.k, L * 2 * F.k, L * 2 * F.k, 0, 0, d, d); q.globalCompositeOperation = 'destination-in'; q.drawImage(lampMask(d, on), 0, 0);
  { const V = vignette(L, w, h); o.drawImage(V, X - V.r, Y - V.r, V.r * 2, V.r * 2); } o.drawImage(lamp, X - L, Y - L, L * 2, L * 2); airDraw(o, dt); o.save(); o.translate(-cx, -cy);
  if (F.trail.length) { o.save(); o.globalCompositeOperation = 'lighter'; for (const p of F.trail) { o.fillStyle = `rgba(${glowOf()},${(.10 + p.s * .5).toFixed(2)})`; o.beginPath(); o.arc(p.x, p.y, 2 + p.s * 5, 0, TAU); o.fill(); } o.restore(); }
  puffDraw(o, dt); rings(o, F.x, F.y, R, clamp(S1), on, deep, myth, dt);
  // a deep scan shows the outline of everything inside the circle; otherwise only what lies right below begins to show
  if (on && !sec) { const lv = eff(); o.save(); for (const p of [...(site().t || []), ...(F.myth ? [F.myth] : [])]) { const a = at(p), D1 = Math.hypot(a.x - F.x, a.y - F.y), hid = depthOf(p) > lv, al = hid ? 0 : Math.max(deep ? clamp((R - D1) / (R * .35)) * .8 : 0, n && n.p === p ? clamp((s - .55) / .4) * .95 : 0); if (al < .02) continue; const Q = p.myth != null ? MYTHS[p.myth] : p.k != null ? RELICS[p.k] : p.j != null ? JUNK[p.j] : ghostOf(p.v), g = ghost(Q.k, p.myth != null ? 'myth' : p.k != null || Q.g ? Q.m : 'iron'), z = r * (p.k != null || p.myth != null || Q.g && p.v >= 40 ? 3.1 : 2); o.save(); o.translate(a.x, a.y); o.rotate((hash2(p.x * 999 | 0, 7) - .5) * 1.4); o.globalAlpha = al * (.82 + .18 * Math.sin(F.t * 3 + p.x * 9)); o.drawImage(g, -z / 2, -z / 2, z, z); o.restore(); } o.restore(); }
  for (const p of F.spark) { o.globalAlpha = clamp(p.l * 2.5); o.fillStyle = p.c; o.beginPath(); o.arc(p.x, p.y, p.r, 0, TAU); o.fill(); } o.globalAlpha = 1;
  o.restore();
  const want = clamp((F.tx - F.x) / 260, -.12, .12); lean += (want - lean) * (1 - Math.exp(-dt * 5)); o.save(); o.beginPath(); o.rect(0, 0, w, h); o.rect(...F.cut); o.clip('evenodd'); coilArt(o, X, Y, S1, sec ? pulseA : 0, det().id, r, myth, !on, LEAN - lean); o.restore(); miniDraw(on && !sec, sec);
}

/* ---------- what this place can give, and a small map of it ---------- */
// The bar lists every reward of the zone: in colour what you have, dimmed what you still miss, with the chance of each in one find.
// On the website the server tells only where a target is, how deep and its metal reading, so the faint outline is a likeness of that metal, not the piece itself.
const ghostOf = v => v < 40 ? { k: 'nail', m: 'iron', g: 1 } : v < 47.5 ? { k: 'jug', m: 'clay', g: 1 } : v < 65 ? { k: 'coinRaven', m: 'bronze', g: 1 } : v < 83 ? { k: 'tidering', m: 'silver', g: 1 } : { k: 'sunward', m: 'gold', g: 1 };
function lootPaint() {
  const el = $('loot'), i = F.i; if (i < 0) return; const sec = SITES[i].secret, O = oddsNow(), ks = sec ? [] : relicsAt(i).sort((a, b) => RELICS[a].d - RELICS[b].d || RELICS[a].v - RELICS[b].v), f = ks.find(k => RELICS[k].f), mine = myMyths().length, rows = ks.map(k => { const r = RELICS[k], n = copies(k).length, got = !!W.seen[k]; return [got, hue[r.r], picSlot(S.world, k, got), relTx(k)[0], t(r.r), n ? t('lHave', { n }) : t(got ? 'lHad' : 'lMiss'), pct(O[r.d - 1] / ks.filter(q => RELICS[q].d === r.d).length)]; });
  if (f != null) rows.push([!!W.seen[f], '#7ff2fb', fragPic(S.world, i, stoneGot(S.world, i)), fragName(S.world, i), t('rFrag'), t(W.seen[f] ? 'lHaveF' : 'lMiss'), '']); if (!sec && !S.world) rows.push([mine > 0, hue.mythic, '<img src="img-0a3abbc8/frag/w2.webp" alt="">', t('rMyth'), t('lDay'), mine ? t('lHave', { n: mine }) : t('lMiss'), '']);
  const have = rows.filter(q => q[0]).length; if (!el.firstChild) el.innerHTML = '<h3></h3><ul></ul><div class="mm2"><canvas id="mini"></canvas></div>'; el.classList.toggle('sec', !!sec);
  el.children[0].innerHTML = `${ic('chest')}<span>${t('rewards')}</span><b>${have} / ${rows.length}</b>`; el.children[1].innerHTML = rows.map(([g, c, p, a, b, s, n]) => `<li class="${g ? 'has' : 'miss'}" style="--q:${c}" title="${a}: ${s}"><span class="tile">${p}</span><span><b>${a}</b><small><i>${b}</i>${s}</small></span>${n ? `<em title="${t('hm').mk.ch}">${n}</em>` : ''}</li>`).join(''); fillPics(el.children[1]);
}
// The small map: bright where the coil has already listened, a frame for the part on screen, marks for what was dug.
const MINI = { t: 0 };
function miniReset() { const n = 300, h = Math.round(n * F.H / F.W); MINI.n = n; MINI.h = h; const a = MINI.dark = canvas(n, h), b = MINI.lit = canvas(n, h); MINI.seen = canvas(n, h); for (const [c, g] of [[a, F.ground], [b, F.lit]]) { const o = c.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(g, 0, 0, n, h); } MINI.mix = canvas(n, h); }
function miniDraw(on, sec) {
  const z = MINI.n / F.W, c = $('mini'); if (!c || !MINI.seen) return; if (on) { const o = MINI.seen.getContext('2d'), R = F.base * (.165 + level() * .012) * det().range * (1 + fx('range')) * (F.deep > 0 ? ECON.deepRange : 1) * .72 * z, g = o.createRadialGradient(F.x * z, F.y * z, 0, F.x * z, F.y * z, R); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(.7, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = g; o.fillRect(F.x * z - R, F.y * z - R, R * 2, R * 2); }
  if (MINI.t++ % 3) return; if (c.width !== MINI.n || c.height !== MINI.h) { c.width = MINI.n; c.height = MINI.h; } const o = c.getContext('2d'), m = MINI.mix.getContext('2d'); m.globalCompositeOperation = 'copy'; m.drawImage(MINI.seen, 0, 0); m.globalCompositeOperation = 'source-in'; m.drawImage(MINI.lit, 0, 0);
  o.drawImage(MINI.dark, 0, 0); o.drawImage(MINI.mix, 0, 0); o.drawImage(MINI.mix, 0, 0); for (const p of site().holes) { const a = at({ x: p[0], y: p[1] }); o.fillStyle = p[2] ? '#ffcf73' : '#1a0f07'; o.strokeStyle = p[2] ? '#3a2208' : '#c99a5a'; o.lineWidth = 1.5; o.beginPath(); o.arc(a.x * z, a.y * z, p[2] ? 4.5 : 3.5, 0, TAU); o.fill(); o.stroke(); }
  o.strokeStyle = 'rgba(255,226,160,.85)'; o.lineWidth = 2; o.strokeRect(F.cam.x * z + 1, F.cam.y * z + 1, F.w * z - 2, F.h * z - 2); o.fillStyle = '#6ff5ea'; o.strokeStyle = '#032'; o.beginPath(); o.arc(F.x * z, F.y * z, 6, 0, TAU); o.fill(); o.stroke();
}

/* ---------- the dial of the panel ---------- */
(() => {
  const C = [135, 132], P = (r, a) => `${(C[0] - Math.cos(a) * r).toFixed(1)} ${(C[1] - Math.sin(a) * r).toFixed(1)}`, A = (r, a, b) => `M${P(r, a)}A${r} ${r} 0 0 1 ${P(r, b)}`, stops = [[0, 176, 42, 28], [.22, 214, 84, 30], [.42, 226, 150, 52], [.52, 214, 190, 90], [.62, 70, 206, 176], [.8, 54, 232, 220], [1, 24, 120, 122]], N = 22; let s = '';
  const tone1 = v => { let i = 0; while (i < stops.length - 2 && stops[i + 1][0] < v) i++; const a = stops[i], b = stops[i + 1], f = (v - a[0]) / (b[0] - a[0]); return `rgb(${[1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * f)).join()})`; };
  for (let i = 0; i < N; i++) { const a = Math.PI * (i + .07) / N, b = Math.PI * (i + .93) / N; s += `<path d="M${P(119, a)}A119 119 0 0 1 ${P(119, b)}L${P(97, b)}A97 97 0 0 0 ${P(97, a)}Z" fill="${tone1((i + .5) / N)}"/>`; }
  for (let i = 1; i < 12; i++) s += `<path d="M${P(30, Math.PI * i / 12)}L${P(90, Math.PI * i / 12)}" stroke="#2d7a78" stroke-width=".7" opacity=".55"/>`;
  $('dial').innerHTML = `<defs><radialGradient id="dg1" cx="${C[0]}" cy="${C[1]}" r="92" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0f5a58" stop-opacity=".75"/><stop offset="1" stop-color="#03181d" stop-opacity=".2"/></radialGradient><linearGradient id="dg2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3cf"/><stop offset=".5" stop-color="#e9b85e"/><stop offset="1" stop-color="#8a5c22"/></linearGradient><linearGradient id="dg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d494"/><stop offset="1" stop-color="#8f6127"/></linearGradient></defs>
  <path d="${A(92, 0, Math.PI)}Z" fill="url(#dg1)"/><g fill="none" stroke="#2d7a78" stroke-width=".8" opacity=".7"><path d="${A(92, 0, Math.PI)}"/><path d="${A(74, 0, Math.PI)}" stroke-dasharray="2 4"/><path d="${A(50, 0, Math.PI)}"/></g>${s}<g fill="none" stroke="url(#dg3)"><path d="${A(130, 0, Math.PI)}L265 137H5Z" stroke-width="2.4"/><path d="${A(124, .02, Math.PI - .02)}" stroke-width=".9" opacity=".8"/></g>
  <g id="needle" transform="rotate(-88 135 132)"><path d="M131.500 134L134.200 22L135.800 22L138.500 134Z" fill="url(#dg2)" stroke="#3a250c" stroke-width=".6"/></g><circle cx="135" cy="132" r="15" fill="#1c1509" stroke="url(#dg3)" stroke-width="3"/><circle cx="135" cy="132" r="9.500" fill="url(#dg3)"/><path d="M135 125v14M128 132h14M130 127l10 10M140 127l-10 10" stroke="#4a3212" stroke-width="1.300"/>`;
})(); $('bars').innerHTML = '<i></i>'.repeat(13);
