/* ---------- excavation ---------- */
// The hole is a grid of cells. Depth is counted in spade layers: one press of the shovel takes one layer off.
// Dark packed earth can only be cut with the shovel. Under it lies fine, lighter earth, thicker than one layer, and the relic is in it.
// So the shovel is always safe on dark earth and risky once the colour has changed; the brush moves only fine earth and never does harm.
const GW = 132, GH = 90, ASP = GW / GH, PX = 264, PY = 180, DM = 6, SPADE = .135, BRUSH = .1, WIDE = .155, FREE = .5, CLEAN = .97, D = { on: false };
// what a relic is made of decides how badly a blow or a rough pull hurts it
const FRAIL = { iron: .7, bronze: .8, silver: 1, gold: 1, clay: 1.3, ivory: 1.3, paper: 1.4, glass: 1.6, myth: 1 };
const STAIN = { iron: [140, 62, 30], bronze: [48, 128, 100], silver: [82, 112, 126], gold: [186, 134, 44], clay: [178, 92, 52], ivory: [196, 176, 134], paper: [128, 98, 58], glass: [64, 150, 150], myth: [176, 44, 34] };
const MADE = { pioneer: 'gold', worldroot: 'bronze', tidering: 'silver', chart: 'paper', oracle: 'clay', starfrag: 'glass', sunkenking: 'gold', navastro: 'bronze', tradecoins: 'gold', inscroll: 'paper', armillary: 'bronze', orb: 'glass', ember: 'gold', verdant: 'glass', aether: 'silver', sunward: 'gold', sigil: 'glass', token: 'bronze', drownseal: 'bronze', core: 'glass', guardian: 'clay', hourglass: 'glass', phoenix: 'paper', skyblade: 'iron', trident: 'gold', baldur: 'gold' };
const DIG = makeDig(DIGDATA);   // the dig itself (dig.js), the same the game server replays
const PIT = {}; for (const k of ['dirt', 'fine', 'solid', 'stones', 'trowel', 'brush']) { const i = new Image(); i.onload = () => { PIT[k] = i; if (k === 'solid') { const c = canvas(GW, GH), o = c.getContext('2d', { willReadFrequently: true }); o.drawImage(i, 0, 0, GW, GH); const q = o.getImageData(0, 0, GW, GH).data; PIT.hard = new Float32Array(GW * GH); for (let j = 0; j < GW * GH; j++) PIT.hard[j] = q[j * 4] / 255; } Soil.pics(); }; i.src = `img-0a3abbc8/pit/${k}.webp`; }
function soft(a, w, h, r) { let s = a, d = new Float32Array(w * h); for (let p = 0; p < 2; p++) { for (let y = 0; y < h; y++) { let v = 0; for (let x = -r; x <= r; x++) v += s[y * w + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { d[y * w + x] = v / (2 * r + 1); v += s[y * w + Math.min(w - 1, x + r + 1)] - s[y * w + Math.max(0, x - r)]; } } const e = new Float32Array(w * h); for (let x = 0; x < w; x++) { let v = 0; for (let y = -r; y <= r; y++) v += d[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { e[y * w + x] = v / (2 * r + 1); v += d[Math.min(h - 1, y + r + 1) * w + x] - d[Math.max(0, y - r) * w + x]; } } s = e; } return s; }

function openPit(n) {
  if (SV.on && !n.ok) return SV.dig(n);
  { const q = n.p.myth != null ? MYTHS[n.p.myth] : n.p.k != null ? RELICS[n.p.k] : null; if (q && q.k in PAINT) new Image().src = `img-0a3abbc8/cut/${q.k}.webp`; }   // the large picture for the reward, fetched while digging
  const p = n.p, r = p.myth != null ? { ...MYTHS[p.myth], r: 'mythic' } : p.k != null ? RELICS[p.k] : null, kind = r ? r.k : JUNK[p.j].k, m0 = p.myth != null ? 'myth' : r ? r.m : JUNK[p.j].m || 'iron', mat = p.myth != null ? 'myth' : MADE[kind] || m0 || 'bronze', art = relicArt(kind, m0, 512), last = r && r.r === 'original', lv = clamp(depthOf(p), 1, 3);
  // the ground, the relic's place and the stones come from the dig engine and the pit's seed (the game server's, when it runs the game)
  const E = DIG.open({ seed: p.seed != null ? p.seed >>> 0 : Math.random() * 4294967296 >>> 0, kind, relic: !!r, last, lv, frail: FRAIL[mat], hand: perk().hand, fh: fx('hand'), brush: fx('brush') }), rot = E.rot, size = E.size, cx = E.cx, cy = E.cy;
  const lay = (w, h) => { const c = canvas(w, h), o = c.getContext('2d', { willReadFrequently: true }); o.translate(w * cx, h * cy); o.rotate(rot); o.imageSmoothingQuality = 'high'; o.drawImage(art, -h * size / 2, -h * size / 2, h * size, h * size); return c; };
  const al = lay(PX, PY).getContext('2d').getImageData(0, 0, PX, PY).data, big = new Float32Array(PX * PY); for (let i = 0; i < PX * PY; i++) big[i] = al[i * 4 + 3] / 255;
  const wide = soft(big, PX, PY, 13), edge = soft(big, PX, PY, 2);   // for the picture only
  Object.assign(D, { on: true, blind: false, safe: false, busy: false, n, p, r, kind, mat, frail: FRAIL[mat], E, mask: E.mask, area: E.area, halo: E.halo, Z: E.Z, B: E.B, hard: E.hard, rocks: E.rocks, flip: E.flip, wide, edge, art: lay(1040, 711), d: E.d, top: E.top, cond: 100, out: 100, hits: 0, hq: E.hq, ht: E.ht, log: [], t0: performance.now(), pf: 0, lossHit: 0, lossPull: 0, free: 0, near: false, seen: false, tool: 'shovel', hitT: 0, shake: 0, dirt: true, fresh: true, bits: [], pops: [], cur: null, end: 0, last: null, dip: 0, sway: 0, skid: 0, say: 0, c: [cx, cy], tint: GROUND[SITES[F.i].ground].soil.map(hex), T: 0 });
  D.stainC = STAIN[D.mat]; Soil.k = Soil.colours(); show('pit'); pitSize(); tool('shovel'); condPaint(); freePaint(); kitPaint(); $('dig').focus({ preventScroll: true });
}
function pitSize() { const b = $('digw'), w = Math.max(280, b.clientWidth || 600), k = Math.min(2, devicePixelRatio || 1), W = Math.round(Math.min(1500, w * k)), H = Math.round(W / ASP); D.W = W; D.H = H; const c = $('dig'); c.width = W; c.height = H; Soil.size(Math.round(W * (D.slow || 1)), Math.round(H * (D.slow || 1))); D.dirt = true; }
addEventListener('resize', () => { if (view === 'pit' && D.on) pitSize(); });

// The line of advice under the earth. A warning stays for a moment, then the advice for the current step returns.
function coach() {
  if (!D.on || D.say > 0) return; const k = D.end ? '' : canLift() ? 'tipLift' : D.near ? (D.tool === 'brush' ? 'tipFine' : 'tipNear') : D.tool === 'brush' ? 'tipHard' : 'tipShovel'; $('tBrush').classList.toggle('call', D.near && D.tool === 'shovel' && !D.end); $('tShovel').classList.toggle('call', !D.near && D.tool === 'brush' && !D.end);
  const s = k && t(k, { m: t('mats')[D.mat] }); if (s && $('pTip').textContent !== s) $('pTip').textContent = s;
}
function tell2(k, v, s = 2.6) { D.say = s; $('pTip').textContent = t(k, v); }
function tool(k) { const E = D.E; if (E && D.on && !E.end && E.tool !== k) { rec(k === 'brush' ? 5 : 4); E.setTool(k); } D.tool = k; D.skid = 0; $('tShovel').setAttribute('aria-pressed', k === 'shovel'); $('tBrush').setAttribute('aria-pressed', k === 'brush'); if (D.say < 1.2) D.say = 0; coach(); }
function kitPaint() { const b = $('tKit'); b.hidden = !S.kits && !D.safe; b.setAttribute('aria-pressed', !!D.safe); b.lastElementChild.textContent = t('kitUse', { n: S.kits }); }
function useKit() { if (D.safe || !S.kits || !D.on) return; if (SV.on) return SV.kit(); if (Math.random() < fx('kitSave')) toast(t('abKit')); else S.kits--; kitOn(); save(); kitPaint(); tool('brush'); tell2('kitOn', {}, 4); freePaint(); chord('uncommon'); }
function kitOn() { const E = D.E; if (E && !E.end) { rec(6); E.kit(); } D.safe = true; }
function condPaint() { $('cVal').textContent = condName(D.cond); $('cNum').textContent = D.cond + '%'; const b = $('cBar'); b.style.clipPath = `inset(0 ${100 - D.cond}% 0 0)`; b.dataset.q = D.cond > 74 ? 2 : D.cond > 49 ? 1 : 0; }
const canLift = () => D.r && D.free >= FREE && !D.end;
const pullLoss = () => D.safe ? 0 : Math.round(78 * clamp((CLEAN - D.free) / CLEAN) * Math.min(1.3, D.frail));
const outNow = () => Math.max(10, D.cond - pullLoss());
function freePaint() { const f = Math.min(100, Math.round(D.free / CLEAN * 100)); $('fNum').textContent = f + '%'; $('fBar').style.width = f + '%'; const c = canLift(); $('bLift').hidden = $('lCond').hidden = !c; $('bFill').classList.toggle('mini', c); if (c) $('lCond').textContent = t('liftCond', { c: outNow(), n: condName(outNow()).toLowerCase() }); }

const under = (u, v) => D.rocks.find(k => k.on && D.d[clamp(v * GH | 0, 0, GH - 1) * GW + clamp(u * GW | 0, 0, GW - 1)] >= k.z - .12 && Math.hypot((k.u - u) * ASP, k.v - v) < k.r * 1.05);
const crumbs = (u, v, n, q, up, r, cols, l) => { for (let k = 0; k < n; k++) { const a = Math.random() * TAU, s = q * (.35 + Math.random()); D.bits.push({ x: u + Math.cos(a) * r * .5 / ASP, y: v + Math.sin(a) * r * .5, vx: Math.cos(a) * s / ASP, vy: Math.sin(a) * s - up, r: (.0025 + Math.random() * .009) * (up > .1 ? 1 : .5), c: cols[k % cols.length], l: l * (.6 + Math.random() * .7) }); } };
const brushR = () => (D.safe ? WIDE : BRUSH) * (1 + fx('brush'));
// a press remembers how deep every cell was, so holding the button down takes off one layer, not more
// every action at the pit is written down [ms, code, u, v] and handed to the engine; the server replays the same list (dig.js)
function rec(c, U, V) { const E = D.E, ms = Math.round(performance.now() - D.t0); if (!E || E.end || !D.on || D.log.length >= (c === 7 ? 15000 : 14980)) return -1; D.log.push(U == null ? [ms, c] : [ms, c, U, V]); return ms; }
const sync = () => { const E = D.E; Object.assign(D, { free: E.free, cond: E.cond, hits: E.hits, lossHit: E.lossHit, lossPull: E.lossPull, pf: E.pf, out: E.out, safe: E.safe, near: E.near, last: E.last }); };
function press() { if (rec(0) < 0) return; D.E.press(); D.last = null; }
function release() { if (D.E && D.E.last && rec(1) >= 0) D.E.up(); D.last = null; }
function stroke(u, v) { const U = Math.round(clamp(u) * 4096), V = Math.round(clamp(v) * 4096), ms = rec(3, U, V); if (ms < 0) return; D.E.press(); fxCut(D.E.cut(U / 4096, V / 4096, ms)); sync(); }
function drag(u, v) { const E = D.E; if (!E || E.end || !D.on) return; const U = Math.round(clamp(u) * 4096), V = Math.round(clamp(v) * 4096), uu = U / 4096, vv = V / 4096, l = E.last; if (!E.moves(uu, vv)) return; const ms = rec(2, U, V); if (ms < 0) return; const res = E.drag(uu, vv, ms); if (l) D.sway += (uu - l.u) * 9; for (const r of res || []) fxCut(r); sync(); }
// what a stroke did, made visible and audible
function fxCut(r) {
  if (!r) return; const cols = D.cols;
  if (r.skid === 'rock') { if (++D.skid > 5) { D.skid = 0; tell2('tipRock'); tone(210, 0, .09, .07, 'square'); } return; }
  if (r.rock) { const rock = r.rock; D.pops.push({ ...rock, t: 0, vx: (rock.u - .5 || .1) * 1.6, vy: -1.15 }); D.dip = 1; D.dirt = true; noise(900, .12, .3); tone(320, 0, .12, .12, 'triangle'); tone(190, .05, .16, .1, 'triangle'); buzz(25); crumbs(rock.u, rock.v, 14, .5, .4, rock.r, D.cols, .6); return; }
  const { sh, u, v, rad, moved, fineN, dark } = r, rr = rad * GH; if (moved > .05) D.dirt = true; D.dip = sh ? 1 : D.dip;
  if (sh) { const m = clamp(moved / (rr * rr * 1.7)); if (m > .02) { crumbs(u, v, 5 + 16 * m | 0, .5, .36, rad, cols, .7); noise(230 + Math.random() * 120, .2, .4 * m + .08); buzz(18); } }
  else if (fineN > dark * .6) { D.skid = 0; if (moved > .2) { crumbs(u, v, 3, .2, .04, rad, [cols[1], cols[2]], .4); noise(2600 + Math.random() * 900, .07, .05); } }
  else if (dark && ++D.skid > 7) { D.skid = 0; tell2('tipHard'); noise(1500, .06, .06); }
  sync(); if (r.hit != null) strike(u, v, r.hit);
  if (r.nearNow) { tone(660, 0, .5, .05); tone(990, .08, .6, .04); if (D.say < .8) D.say = 0; }
  if ((D.free * 100 | 0) !== (r.freeWas * 100 | 0)) { freePaint(); if (D.free >= FREE && r.freeWas < FREE && D.r) { chord('common'); D.say = 0; } }
  coach(); if (r.pull) pull(r.pull.torn);
}
function strike(u, v, loss) {
  D.shake = calm ? 0 : 1; const c0 = D.cond + loss;
  // the blow leaves its mark on the piece
  const A = D.art, o = A.getContext('2d'), x = u * A.width, y = v * A.height, q = A.height; o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; const soft1 = ['iron', 'bronze', 'silver', 'gold'].includes(D.mat); o.lineCap = 'round';
  for (let k = 0; k < (soft1 ? 3 : 6); k++) { let a = soft1 ? -.65 + (k - 1) * .05 : k * 1.05 + Math.random() * .7, X = x + (soft1 ? (k - 1) * q * .014 : 0) - Math.cos(a) * q * (soft1 ? .05 : 0), Y = y + (soft1 ? (k - 1) * q * .02 : 0) - Math.sin(a) * q * (soft1 ? .05 : 0); const P = [[X, Y]]; for (let s = 0; s < 6; s++) { if (!soft1) a += (Math.random() - .5) * .9; X += Math.cos(a) * q * .018; Y += Math.sin(a) * q * .018; P.push([X, Y]); } for (const [c, w, dd] of [['rgba(255,240,210,.55)', .0065, 1.5], ['rgba(14,8,4,.85)', .0045, 0]]) { o.strokeStyle = c; o.lineWidth = q * w; o.beginPath(); P.forEach((s, i) => i ? o.lineTo(s[0] + dd, s[1] + dd) : o.moveTo(s[0] + dd, s[1] + dd)); o.stroke(); } }
  o.restore(); D.fresh = D.dirt = true; tone(1150, 0, .35, .13, 'square'); tone(1730, .01, .5, .07); buzz([40, 30, 40]); crumbs(u, v, 14, .8, .1, .05, [[255, 236, 180], [255, 190, 90]], .35); D.pops.push({ txt: `−${loss}%`, u, v, t: 0 }); condPaint(); freePaint(); tell2('tipHit', { n: c0 - D.cond }, 3.4);
}
// taking the relic out, clean or before its time
function pull(torn) {
  if (!D.on || D.end) return; const E = D.E; if (torn === undefined) { if (!E.canLift()) return; const ms = rec(7); if (ms < 0) return; const r = E.lift(ms); if (!r) { D.log.pop(); return; } torn = r.torn; } sync();
  if (torn) { noise(180, .35, .6); tone(120, .02, .3, .14, 'square'); buzz([60, 30, 30]); if (!calm) D.shake = .8; crumbs(D.c[0], D.c[1], 46, .8, .5, .4, D.cols, .9); condPaint(); } else { noise(500, .3, .2); crumbs(D.c[0], D.c[1], 18, .5, .25, .4, D.cols, .7); }
  D.end = .001; hum(0); $('bLift').hidden = $('lCond').hidden = true; $('pTip').textContent = t(D.r ? torn ? 'tipTorn' : D.hits ? 'tipOut' : 'tipClean' : 'tipOut'); for (const b of ['tShovel', 'tBrush']) $(b).classList.remove('call');
}
function pitLeave() { D.on = false; onward(); }

/* The earth itself is lit in a shader; without WebGL a plainer picture is mixed on the processor. */
const Soil = {
  c: null, g: null, tex: {}, ready: false,
  init() {
    if (this.c) return; this.c = $('soil'); const g = this.g = this.c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return;
    const mk = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); return s; }, P = this.p = g.createProgram();
    g.attachShader(P, mk(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}')); g.attachShader(P, mk(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(P)); this.g = null; return; }
    g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const k of ['T', 'F', 'S', 'H', 'K', 'A', 'c0', 'c1', 'c2', 'st', 'q']) this.u[k] = g.getUniformLocation(P, k); 'TFSHKA'.split('').forEach((k, i) => { const x = this.tex[k] = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); for (const [q, w] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, q, w); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([k === 'S' ? 0 : 60, 48, 36, 255])); g.uniform1i(this.u[k], i); });
    this.c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.g = null; }); this.c.addEventListener('webglcontextrestored', () => { this.c = null; this.init(); this.pics(); D.fresh = D.dirt = true; }); this.pics();
  },
  put(k, src, w, h) { const g = this.g; g.activeTexture(g.TEXTURE0 + 'TFSHKA'.indexOf(k)); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k === 'A'); w ? g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, src) : g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); },
  pics() { if (!this.g) return; for (const [k, n] of [['T', 'dirt'], ['F', 'fine'], ['S', 'solid']]) if (PIT[n]) this.put(k, PIT[n]); D.dirt = true; },
  size(w, h) { this.init(); if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; if (this.g) this.g.viewport(0, 0, w, h); } },
  colours() { const [a, b] = D.tint, lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, dark = a.map(v => v * Math.min(1, 62 / lum(a)) * (lum(a) > 90 ? 1.35 : 1)), k = Math.max(1, 128 / lum(b)), light = b.map(v => Math.min(235, v * k)); D.cols = [dark, light, light.map((v, i) => v * .55 + D.stainC[i] * .45)]; return { dark, light, top: a.map((v, i) => lerp(1, clamp(v / [74, 56, 38][i], .75, 2.6), .55)) }; },
  draw() {
    if (!this.g) { if (D.dirt || D.end || D.fresh) this.plain(); D.fresh = D.dirt = false; return; } const g = this.g, n = GW * GH;
    if (D.fresh) { const q = new Uint8Array(PX * PY * 4); for (let y = 0; y < PY; y++) for (let x = 0; x < PX; x++) { const i = y * PX + x, j = (y >> 1) * GW + (x >> 1); q[i * 4] = D.B[j] / DM * 255; q[i * 4 + 1] = D.Z[j] / DM * 255; q[i * 4 + 2] = D.wide[i] * 255; q[i * 4 + 3] = D.edge[i] * 255; } this.put('K', q, PX, PY); this.put('A', D.art); D.fresh = false; }
    if (D.dirt) { const h = this.h ||= new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const v = clamp(D.d[i] / DM) * 65535 | 0; h[i * 4] = v >> 8; h[i * 4 + 1] = v & 255; h[i * 4 + 3] = 255; } this.put('H', h, GW, GH); D.dirt = false; }
    const f = (k, a) => g.uniform3f(this.u[k], a[0], a[1], a[2]), c = a => a.map(v => v / 255); f('c0', this.k.top); f('c1', c(this.k.dark)); f('c2', c(this.k.light)); f('st', c(D.stainC)); g.uniform4f(this.u.q, D.flip ? 1 : 0, calm ? 1.2 : D.T, D.end, 0); g.drawArrays(g.TRIANGLES, 0, 3);
  },
  plain() {
    const w = PX, h = PY, b = this.b ||= canvas(w, h), a = this.a ||= canvas(w, h), o = b.getContext('2d'), im = o.createImageData(w, h), rv = o.createImageData(w, h), q = this.k; if (!this.n) { this.n = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.n[y * w + x] = fbm(x * .11, y * .11, 4) - .5; }
    const at2 = (x, y) => { x = clamp(x, 0, GW - 1.01); y = clamp(y, 0, GH - 1.01); const i = x | 0, j = y | 0, f = x - i, g = y - j, k = j * GW + i, d = D.d; return lerp(lerp(d[k], d[k + 1], f), lerp(d[k + GW], d[k + GW + 1], f), g); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = (y >> 1) * GW + (x >> 1), d = at2(x / 2, y / 2), dx = d - at2(x / 2 - 1, y / 2), dy = d - at2(x / 2, y / 2 - 1), n = this.n[i], li = clamp(1 - (dx + dy) * 1.5 + n * .7, .3, 1.6), f = smooth(-.1, .2, d - D.B[j] + n * .5), s = D.wide[i] * smooth(1.3, .1, D.Z[j] - d) * .8, z = i * 4; for (let k = 0; k < 3; k++) im.data[z + k] = lerp(q.dark[k], lerp(q.light[k], D.stainC[k], s), f) * li; im.data[z + 3] = 255 * smooth(.05, .4, d); rv.data[z + 3] = D.end ? 255 : 255 * smooth(.26, .04, D.Z[j] - d); }
    o.putImageData(im, 0, 0); const e = a.getContext('2d'); e.globalCompositeOperation = 'copy'; const t0 = this.t0 ||= canvas(w, h); t0.getContext('2d').putImageData(rv, 0, 0); e.drawImage(t0, 0, 0); const W = this.c.width, H = this.c.height, m = this.m ||= canvas(W, H); m.width = W; m.height = H; const mo = m.getContext('2d'); mo.drawImage(a, 0, 0, W, H); mo.globalCompositeOperation = 'source-in'; mo.drawImage(D.art, 0, 0, W, H);
    const c = this.c.getContext('2d'); if (!c) return; c.fillStyle = '#2a1d13'; c.fillRect(0, 0, W, H); c.save(); if (D.flip) { c.translate(W, 0); c.scale(-1, 1); } if (PIT.dirt) c.drawImage(PIT.dirt, 0, 0, W, H); c.restore(); c.drawImage(b, 0, 0, W, H); c.drawImage(m, 0, 0);
  }
};
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D T,F,S,H,K,A;uniform vec3 c0,c1,c2,st;uniform vec4 q;
const vec2 px=vec2(1./132.,1./90.);const float DM=6.;
float dep(vec2 p){vec4 h=texture2D(H,p);return(h.r*65280.+h.g*255.)/65535.*DM;}
void main(){
 vec2 w=vec2(mix(v.x,1.-v.x,q.x),v.y);vec4 k=texture2D(K,v);float B=k.r*DM,Z=k.g*DM,halo=k.b;
 float solid=smoothstep(.35,.65,texture2D(S,w).r)*(1.-smoothstep(.02,.12,halo));
 vec3 top=texture2D(T,w).rgb;float lt=dot(top,vec3(.3,.59,.11));float g=texture2D(F,v).r,g2=texture2D(F,fract(v*2.3+.37)).r;
 float n=(g-.5)*.8+(g2-.5)*.4;float d=dep(v);vec2 e=px*1.1;
 float dx=dep(v+vec2(e.x,0.))-dep(v-vec2(e.x,0.)),dy=dep(v+vec2(0.,e.y))-dep(v-vec2(0.,e.y));
 vec2 gr=vec2(texture2D(F,v+vec2(.0016,0.)).r-g,texture2D(F,v+vec2(0.,.0022)).r-g);
 float dug=smoothstep(.04,.34,d+n*.22);
 vec3 N=normalize(vec3(dx*1.9-gr.x*2.6*dug,dy*1.9-gr.y*2.6*dug,1.));vec3 L=normalize(vec3(-.52,-.66,.62));float li=dot(N,L)/L.z;
 float av=0.,sh=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 o=vec2(cos(a)*.68,sin(a));av+=dep(v+o*.045)+dep(v+o*.1);}av/=16.;
 for(int i=1;i<5;i++){float s=float(i)*.016;sh=max(sh,d-dep(v+vec2(-.42,-.8)*s)-s*9.);}
 float ao=1.-.62*smoothstep(0.,1.5,d-av)+.16*smoothstep(0.,.8,av-d);float cs=1.-.5*smoothstep(.05,.7,sh);
 float c=Z-d,f=smoothstep(-.1,.16,d-B+n*.34);
 vec3 pack=c1*(.42+g*1.15)*mix(1.,.86,smoothstep(0.,2.5,d));
 float stn=smoothstep(.06,.5,halo)*smoothstep(1.35,.1,c+n*.5);
 float m1=texture2D(F,v*.31+.2).r+texture2D(F,vec2(v.y,v.x)*.17+.4).r-1.;vec3 cf=mix(c2,c2*vec3(.70,.60,.50),clamp(.42+m1*2.2+(g2-.5)*.9,0.,1.));
 vec3 fine=mix(cf,mix(cf,st,.78)*vec3(.92,.9,.86),stn*.8)*(.16+g*1.34);
 vec3 col=mix(top*c0*1.12,mix(pack,fine,f),dug);
 float shade=clamp(li,.25,1.7)*ao*cs;col*=mix(1.,shade,max(dug,.35));
 col=mix(col,top*c0*1.05*mix(.8,1.,ao),solid);
 float vis=smoothstep(.3,.03,c*(1.+n*2.6));
 vec2 o=vec2(.010,.015);float near=texture2D(A,v-o).a*smoothstep(.34,.1,c);
 vec4 a=texture2D(A,v);col*=1.-.5*near*(1.-a.a*vis);
 vec3 rel=a.rgb*mix(.72,1.06,clamp(li*.6+.4,0.,1.3)*.8)*mix(1.,cs,.6)*mix(ao,1.,.55);
 rel=mix(rel,fine*a.a*1.1,(1.-vis)*.8);
 col=mix(col,rel/max(a.a,.001),a.a*vis);
 float band=exp(-pow((k.a-.42)*7.5,2.)),run=texture2D(F,vec2(v.x*.42+q.y*.006,v.y*.42)).r,vein=smoothstep(.40,.66,run+(g-.5)*.4);
 float up=smoothstep(.06,-.10,texture2D(K,v+vec2(-.014,-.02)).a-k.a);
 float gl=band*(.25+vein)*(.35+.65*up)*mix(.11,1.,smoothstep(3.4,.35,c))*(1.-vis*.75)*(.8+.2*sin(q.y*2.1+v.x*9.));
 col+=vec3(1.,.62,.22)*gl*.95+vec3(1.,.45,.12)*halo*smoothstep(2.6,.3,c)*.05*(1.-vis);
 vec2 m=abs(v-.5)*2.;float vg=1.-.42*smoothstep(.72,1.05,max(m.x,m.y));col*=mix(1.,vg,dug*(1.-solid));
 if(q.z>0.){float r=smoothstep(0.,.7,q.z);vec2 m0=vec2(.5);vec2 vs=m0+(v-m0)/(1.+.14*r)+vec2(0.,.03*r);vec2 so=vs-vec2(.02,.035)*r;float s=texture2D(A,so).a;col*=1.-.55*s*r;
  float ray=pow(max(0.,1.-length((v-.5)*vec2(1.46,1.))*1.5),2.);col+=vec3(1.,.72,.32)*ray*r*.55;vec4 b=texture2D(A,vs);col=mix(col,b.rgb/max(b.a,.001)*(1.+.12*r),b.a*max(vis,smoothstep(0.,.25,q.z)));}
 gl_FragColor=vec4(col,1.);}`;

function pitFrame(dt) {
  D.T += dt; const c = $('dig'), o = c.getContext('2d'), W = D.W, H = D.H, sh = D.tool === 'shovel'; if (D.end) D.end += dt; if (D.say > 0 && (D.say -= dt) <= 0) coach(); if (D.pops.length || D.dip > 0) D.dip = Math.max(0, D.dip - dt * 6); D.sway *= Math.pow(.002, dt);
  // a weak graphics chip gets a smaller picture
  D.lag = lerp(D.lag || .016, dt, .06); if (D.lag > .036 && !D.slow && D.T > 1.5) { D.slow = .6; pitSize(); }
  Soil.draw(); const k = D.shake > 0 ? D.shake : 0, jx = (Math.random() - .5) * 1.6 * k, jy = (Math.random() - .5) * 1.6 * k; if (k) D.shake -= dt * 4; $('soil').style.transform = k > .02 ? `translate(${jx}%,${jy}%)` : '';
  o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.imageSmoothingQuality = 'high';
  const pic = (q, x, y, s, a, al, up) => { if (!PIT.stones) return; const z = PIT.stones.height; o.save(); o.globalAlpha = al; o.translate(x, y); o.rotate(a); o.shadowColor = `rgba(0,0,0,${up ? .4 : .75})`; o.shadowBlur = H * (up ? .03 : .014); o.shadowOffsetX = H * (up ? .03 : .008); o.shadowOffsetY = H * (up ? .05 : .012); o.drawImage(PIT.stones, q * z, 0, z, z, -s, -s, s * 2, s * 2); o.restore(); };
  for (const r of D.rocks) if (r.on) { const d = D.d[(r.v * GH | 0) * GW + (r.u * GW | 0)], al = r.z ? smooth(r.z - .5, r.z - .1, d) : 1; if (al > .02) pic(r.i, r.u * W, r.v * H, r.r * H * 1.25, r.a, al * (D.end ? Math.max(0, 1 - D.end * 3) : 1)); }
  D.bits = D.bits.filter(p => (p.l -= dt) > 0); for (const p of D.bits) { p.vy += dt * 1.6; p.x += p.vx * dt; p.y += p.vy * dt; o.globalAlpha = clamp(p.l * 3); o.fillStyle = `rgb(${p.c.map(Math.round)})`; o.beginPath(); o.ellipse(p.x * W, p.y * H, p.r * H, p.r * H * .8, p.x * 40, 0, TAU); o.fill(); } o.globalAlpha = 1;
  D.pops = D.pops.filter(p => (p.t += dt) < (p.txt ? 1.3 : .8)); for (const p of D.pops) { if (p.txt) { o.globalAlpha = clamp((1.3 - p.t) * 2); o.font = `700 ${H * .062}px "Source Serif 4",Georgia,serif`; o.textAlign = 'center'; o.lineWidth = H * .012; o.strokeStyle = 'rgba(20,4,0,.85)'; o.fillStyle = '#ff9a6b'; const y = (p.v - .06 - p.t * .07) * H; o.strokeText(p.txt, p.u * W, y); o.fillText(p.txt, p.u * W, y); o.globalAlpha = 1; } else pic(p.i, (p.u + p.vx * p.t * .6) * W, (p.v + p.vy * p.t + 1.9 * p.t * p.t) * H, p.r * H * 1.25 * (1 + p.t * .7), p.a + p.t * 7 * Math.sign(p.vx), clamp((.8 - p.t) * 4), true); }
  if (D.cur && !D.end) hand(o, D.cur.u, D.cur.v, W, H, sh);
  if (D.end > (calm ? .3 : 1.05) && !D.busy) { if (D.p.myth != null) lift(); else finish(); }
}
// The tool in the hand, with the double ring round the spot it works on. The ring tells what the tool will do here: gold is fine, red means the shovel may hit the relic, grey means nothing will move.
function hand(o, u, v, W, H, sh) {
  const x = u * W, y = v * H, i = clamp(v * GH | 0, 0, GH - 1) * GW + clamp(u * GW | 0, 0, GW - 1), rock = under(u, v), rad = (sh ? SPADE : brushR()) * H, over = D.d[i] > D.B[i] - .02, risky = sh && !rock && over && D.halo[i] > .12, idle = D.hard[i] || (!sh && (rock || !over)), col = risky ? '255,96,60' : idle ? '176,180,176' : sh ? '255,206,120' : '150,240,216', al = idle ? .55 : 1;
  o.save(); o.translate(x, y); o.lineCap = 'butt'; const spin = calm ? 0 : D.T * .12;
  for (const [q, n, w, a] of [[1, 24, .0055, .95], [1.24, 30, .004, .5]]) { o.strokeStyle = `rgba(${col},${a * al})`; o.shadowColor = `rgba(${col},.8)`; o.shadowBlur = H * .012; o.lineWidth = Math.max(1.2, H * w); const R = rad * q, s = TAU / n; o.beginPath(); for (let k = 0; k < n; k++) { if (k % (n / 4 | 0) === 0) continue; const b = k * s + spin * (q > 1 ? -1 : 1); o.moveTo(Math.cos(b - s * .3) * R, Math.sin(b - s * .3) * R); o.arc(0, 0, R, b - s * .3, b + s * .3); } o.stroke(); o.fillStyle = `rgba(${col},${Math.min(1, a * 1.3) * al})`; for (let k = 0; k < 4; k++) { const b = k * TAU / 4 + spin * (q > 1 ? -1 : 1), X = Math.cos(b) * R, Y = Math.sin(b) * R, z = H * .012 * (q > 1 ? .9 : 1); o.beginPath(); for (let j = 0; j < 8; j++) { const e = j * TAU / 8, l = j % 2 ? z * .32 : z; o.lineTo(X + Math.cos(e) * l, Y + Math.sin(e) * l); } o.fill(); } }
  const g = o.createRadialGradient(0, 0, 0, 0, 0, H * .05); g.addColorStop(0, `rgba(${col},.5)`); g.addColorStop(1, `rgba(${col},0)`); o.shadowBlur = 0; o.fillStyle = g; o.beginPath(); o.arc(0, 0, H * .05, 0, TAU); o.fill(); o.fillStyle = '#fff3cf'; o.beginPath(); o.arc(0, 0, H * .007, 0, TAU); o.fill();
  const P = PIT[sh ? 'trowel' : 'brush']; if (P) { const L = H * (sh ? .5 : .44), h = L * P.height / P.width, dip = D.dip * H * .03; o.translate(H * .022 - dip, H * .03 + dip * .8); o.rotate(-.63 + (sh ? -D.dip * .12 : clamp(D.sway, -.35, .35) + (D.last ? Math.sin(D.T * 26) * .05 : 0))); o.shadowColor = 'rgba(0,0,0,.6)'; o.shadowBlur = H * .025; o.shadowOffsetX = H * .02; o.shadowOffsetY = H * .035; o.drawImage(P, 0, -h / 2, L, h); } o.restore();
}
