// The painted maps. Each map is one picture: this file places it, moves it, and adds light, sparks and mist on top.
const PLATES = {
  island: { src: 'img-c22ee04e/isle.webp', w: 2064, h: 1188, at: [[339, 617], [883, 797], [506, 436], [1306, 851], [1663, 753], [1499, 439], [209, 414], [433, 889], [531, 224], [1040, 149], [938, 552]], fire: [1545, 330] },
  sands: { src: 'img-c22ee04e/sands.webp', w: 1550, h: 995, at: [[661, 714], [1112, 641], [292, 572], [1325, 462], [460, 410], [1056, 219], [1073, 410], [731, 194], [1290, 305], [352, 232], [782, 413]] },
  fjord: { src: 'img-c22ee04e/fjord.webp', w: 1548, h: 891, at: [[752, 116], [1121, 177], [1363, 301], [1153, 334], [1288, 461], [1237, 655], [912, 604], [599, 639], [301, 550], [414, 327], [865, 438]] }, ember: { src: 'img-c22ee04e/ember.webp', w: 1550, h: 995, at: [] }
};
// All the maps lie on one sea chart. x, y: the middle of each, in the island picture's own pixels, counted from the middle of Baldur's Island. k: size of the picture on the chart.
const ISLES = [{ x: 0, y: 0, k: 1 }, { x: 4200, y: 560, k: 1.22 }, { x: 8300, y: -520, k: 1.32 }, { x: 12400, y: 480, k: 1.24 }], UNIT = 2064, CHART = { l: -4100, r: 16500, u: -2700, d: 2700 };
const MAP = {
  ready: false, intro: false, hold: false, still: false, state: [], z: 1, zT: 1, x: 0, y: 0, xT: 0, yT: 0, t: 0, sparks: [], mist: [], hover: 0, base: { cx: 0, cy: 0, w: 1 },
  init(wd) {
    this.fx = $('fx'); SEA.init(); const R = rng(4); for (let i = 0; i < 9; i++) this.mist.push([R(), R(), .16 + R() * .2, .003 + R() * .006]);
    this.els = WORLDS.map((w, i) => { const P = PLATES[w.id], d = document.createElement('div'), m = new Image(); d.className = 'islep' + (w.soon ? ' far' : ''); d.style.width = P.w + 'px'; d.style.height = P.h + 'px'; m.alt = ''; d.append(m); $('isle').append(d); return { d, m, P, I: ISLES[i], on: null }; }); this.build(wd);
  },
  build(wd) { this.set(WORLDS.indexOf(wd)); this.zT = 1; this.xT = this.yT = 0; this.ready = true; this.resize(true); },
  set(i) { this.c = i; this.wd = WORLDS[i]; this.O = ISLES[i]; this.P = PLATES[this.wd.id]; this.img = this.els[i].m; this.load(i); this.sparks = []; this.focus = -1; document.documentElement.dataset.land = this.wd.id; },
  load(i) { const e = this.els[i]; if (e && !e.m.src) e.m.src = e.P.src; },
  // Another island becomes the current one while the view stays where it is.
  settle(i) { const O = this.O, N = ISLES[i], s = this.cs; this.set(i); this.x += (N.x - O.x) * s; this.y += (N.y - O.y) * s; this.xT = this.x; this.yT = this.y; this.place(); },
  wide: () => window.UI2 ? document.documentElement.dataset.mode === 'expanded' : vW() > 1000,   // the same limit as in the style sheets (new layout: the expanded mode)
  // Where the current island sits in each view, in the proportions of the design.
  fit() {
    const w = innerWidth, h = innerHeight, q = UNIT / 1188, big = this.wide(), top = $('hud').offsetHeight || 60;
    // New layout, phones and small tablets: the whole island fits in the space the panels leave free (views.js mapFree), so no pin is under a panel.
    if ((window.UI2 && !big || window.UIV === 3 && window.CE && CE.on) && !this.intro && typeof mapFree === 'function') { const f = mapFree(), fw = Math.max(80, f.r - f.l), fh = Math.max(80, f.b - f.t), W = Math.min(fw * .98, fh / .93 * q); return { cx: (f.l + f.r) / 2, cy: (f.t + f.b) / 2 + .0175 * W / q, w: W }; }
    if (big) {
      // The land runs from 3% to 93.5% of the picture's height. Its peaks stay clear of the top bar, and its shore of the cards below: it moves down first, and gets a little smaller only where there is no room.
      const b = this.intro ? { cx: w * .688, cy: Math.max(h * .375, top + 10), w: Math.min(w * .617, h * .632 * q) } : { cx: w * .478, cy: h * .425, w: Math.min(w * .60, h * .66 * q) }, up = top * 1.15 + 4;
      b.w = Math.min(b.w, (h * (this.intro ? .69 : .72) - up) / .905 * q); b.cy = Math.max(b.cy, up + b.w / q * .47); return b;
    }
    if (this.intro) { const W = Math.min(w * (w < 700 ? 1.32 : 1.02), h * .44 * q); return { cx: w * .5, cy: top + W / q * .47, w: W }; }
    const W = Math.max(w * (w < 700 ? 2 : 1.25), h * .5 * q * .8); return { cx: w * .5, cy: top + (h - top) * .42, w: W };
  },
  // On the front page the map keeps its own place and size, but it can still be dragged.
  resize(now) { const b = this.fit(); this.base = b; if (now || !this.on) { this.z = this.zT; this.x = this.xT; this.y = this.yT; this.on = true; } const c = this.fx; c.width = innerWidth; c.height = innerHeight; SEA.resize(); this.look(this.focus); this.place(); },
  unit(z = this.zT) { return this.base.w / UNIT * (this.intro ? 1 : z); },
  look(i) { this.focus = i; if (this.wide() || this.intro) { if (i < 0 || this.intro) return; if (Math.hypot(this.xT, this.yT) > innerWidth * .5) this.back(); } else if (i >= 0) { const s = this.unit() * this.O.k, [px, py] = this.P.at[i]; const f = window.UI2 && typeof mapFree === 'function' ? mapFree() : null, cx = f ? (f.l + f.r) / 2 : innerWidth * .5, cy = f ? (f.t + f.b) / 2 : innerHeight * .27; this.xT = cx - this.base.cx - (px - this.P.w / 2) * s; this.yT = cy - this.base.cy - (py - this.P.h / 2) * s; } },
  pan(dx, dy) { this.xT += dx; this.yT += dy; this.clampPan(); this.x = this.xT; this.y = this.yT; },
  // Closer or further around a point on the screen, so the place under the mouse stays there.
  zoom(k, px = innerWidth / 2, py = innerHeight / 2) { if (this.intro) return; const z = this.zT; this.zT = clamp(z * k, this.wide() ? .42 : .3, 2.6); const f = this.zT / z; this.xT = px - this.base.cx - (px - this.base.cx - this.xT) * f; this.yT = py - this.base.cy - (py - this.base.cy - this.yT) * f; this.clampPan(); },
  // The view may go anywhere on the sea chart, up to its edge.
  clampPan() { const s = this.unit(), one = (T, base, size, o, a, b) => { const h = size / 2 / s, c = o + (size / 2 - base - T) / s, m = (a + b) / 2, q = b - a < h * 2 ? m : clamp(c, a + h, b - h); return size / 2 - base - (q - o) * s; }; this.xT = one(this.xT, this.base.cx, innerWidth, this.O.x, CHART.l, CHART.r); this.yT = one(this.yT, this.base.cy, innerHeight, this.O.y, CHART.u, CHART.d); },
  far() { return Math.abs(this.zT - 1) > .12 || Math.hypot(this.xT, this.yT) > Math.min(innerWidth, innerHeight) * .16; },
  back() { this.xT = this.yT = 0; if (!this.intro) this.zT = 1; },
  // The island now in the middle of the view, and a glide to any of them.
  at() { const x = this.O.x - this.xT / this.unit(); let b = 0; ISLES.forEach((I, i) => { if (Math.abs(I.x - x) < Math.abs(ISLES[b].x - x)) b = i; }); return b; },
  go(i) { this.load(i); if (!this.intro) this.zT = 1; const s = this.unit(); this.xT = -(ISLES[i].x - this.O.x) * s; this.yT = -(ISLES[i].y - this.O.y) * s; },
  hit(px, py) { const s = this.cs; return ISLES.findIndex((I, i) => ((px - this.ox - I.x * s) / (this.els[i].P.w * I.k * s * .47)) ** 2 + ((py - this.oy - I.y * s) / (this.els[i].P.h * I.k * s * .46)) ** 2 < 1); },
  place() {
    const c = this.cs = this.unit(this.z), s = this.s = c * this.O.k; this.ox = this.base.cx + this.x - this.O.x * c; this.oy = this.base.cy + this.y - this.O.y * c; this.X = this.base.cx + this.x - this.P.w / 2 * s; this.Y = this.base.cy + this.y - this.P.h / 2 * s;
    this.els.forEach((e, i) => { const k = c * e.I.k, w = e.P.w * k, h = e.P.h * k, x = this.ox + e.I.x * c - w / 2, y = this.oy + e.I.y * c - h / 2, on = x < innerWidth + 300 && x + w > -300 && y < innerHeight + 200 && y + h > -200; if (on !== e.on) { e.on = on; e.d.style.display = on ? '' : 'none'; if (on) this.load(i); } if (on) e.d.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${k.toFixed(4)})`; });
  },
  project(i) { const [x, y] = this.P.at[i]; return { x: this.X + x * this.s, y: this.Y + y * this.s }; },
  frame(dt) {
    this.t += dt; const e = 1 - Math.exp(-dt * 7); this.z += (this.zT - this.z) * e; this.x += (this.xT - this.x) * e; this.y += (this.yT - this.y) * e; this.place(); SEA.draw(dt);
    if (SEA.lite && !this.still) { const n = performance.now(); if (n - (this.fxAt || 0) < 32) return; this.fxAt = n; }   // phones: the mist and the lights 30 times a second
    const c = this.fx, o = c.getContext('2d'), s = this.s, sand = this.wd.id === 'sands'; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, c.width, c.height); if (this.still) return; SEA.birds(o);
    // drifting mist, low over the water
    if (!this.fog) { const f = this.fog = canvas(256), g = f.getContext('2d'), R = rng(3); for (let i = 0; i < 24; i++) { const x = 128 + (R() - .5) * 150, y = 128 + (R() - .5) * 50, q = 22 + R() * 44, k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, 'rgba(120,205,205,.12)'); k.addColorStop(1, 'rgba(170,225,230,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); } }
    for (const m of this.mist) { m[0] = (m[0] + m[3] * dt + 1.3) % 1.3; const W = c.width * m[2] * 2.2, y = c.height * (.12 + m[1] * .62); o.globalAlpha = .22 * Math.sin(Math.PI * m[0] / 1.3); o.drawImage(this.fog, c.width * (m[0] - .2) - W * .2, y - W * .3, W, W * .6); }
    // light rising from every live signal
    o.globalCompositeOperation = 'lighter'; this.P.at.forEach((p, i) => {
      const st = this.state[i]; if (st === 'hidden' || !st) return; const q = this.project(i), r = 62 * s * (sand ? .8 : 1), gold = st === 'done' || i === this.focus && !this.intro || i === 10, a = .5 + .5 * Math.sin(this.t * 1.7 + i * 1.3), g = o.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 1.5); g.addColorStop(0, gold ? `rgba(255,190,80,${.30 + a * .16})` : `rgba(60,225,240,${.12 + a * .16})`); g.addColorStop(1, 'rgba(0,0,0,0)'); o.globalAlpha = 1; o.fillStyle = g; o.fillRect(q.x - r * 1.5, q.y - r * 1.5, r * 3, r * 3);
      if (Math.random() < dt * 5) this.sparks.push([i, (Math.random() - .5) * 74, 0, .5 + Math.random() * .6, 0, gold]);
    });
    if (this.P.fire && Math.random() < dt * 9) this.sparks.push([-1, (Math.random() - .5) * 26, 0, .6 + Math.random() * .8, 0, 1]);
    this.sparks = this.sparks.filter(p => (p[4] += dt * p[3]) < 1).slice(-160); this.names(o, c); for (const p of this.sparks) { const b = p[0] < 0 ? this.P.fire : this.P.at[p[0]], x = this.X + (b[0] + p[1] + Math.sin(p[4] * 7 + p[1]) * 5) * s, y = this.Y + (b[1] - p[4] * 130) * s; o.globalAlpha = Math.sin(Math.PI * p[4]) * .9; o.fillStyle = p[5] ? '#ffca6a' : '#7ff2fb'; o.fillRect(x, y, Math.max(1, 3.4 * s), Math.max(1, 3.4 * s)); }
    o.globalAlpha = 1;
  },
  // Away from the current island: names of the others, and mist over those that are not open yet.
  names(o, c) {
    const s = this.cs, here = this.at(); if (this.intro && !this.far()) return; o.save(); o.globalCompositeOperation = 'source-over'; o.textAlign = 'center';
    ISLES.forEach((I, i) => { if (i === this.c) return; const w = WORLDS[i], x = this.ox + I.x * s, y = this.oy + I.y * s, W = 2400 * s; if (x < -W || x > c.width + W) return; if (w.soon) for (let k = 0; k < 5; k++) { const a = this.t * .05 * (k % 2 ? 1 : -1) + k * 1.3; o.globalAlpha = .8; o.drawImage(this.fog, x + Math.cos(a) * 520 * s - W * .4, y + (k - 2.2) * 190 * s - W * .22, W * .8, W * .44); }
      if (i === here && !this.intro) return; const f = clamp(46 * s, 15, 26), Y = y + 640 * s; o.globalAlpha = 1; o.shadowColor = '#01171b'; o.shadowBlur = 8; o.fillStyle = '#ffe9b8'; o.font = `700 ${f}px Cinzel,serif`; o.fillText(w.name[S.lang], x, Y); o.font = `500 ${f * .68}px "Source Serif 4",serif`; o.fillStyle = '#cfe3dc'; o.fillText(w.soon ? t('soon') : isOpen(i) ? t('hop').tap : t('hop').lock, x, Y + f * 1.15); }); o.restore();
  }
};
// The sea around every map: one large chart, drawn under the islands, with islets, reefs, ships, wrecks and whirlpools.
// Places are in the island picture's own pixels, counted from its centre. [picture, x, y, size, mirrored]
const SEA = {
  pics: {}, t: 0, key: '',
  spots: [
    ['isle1', -1720, -620, .78], ['isle2', 1700, -560, .84], ['isle3', -1560, 560, .70], ['isle4', 1440, 860, .72], ['stones', 120, 1080, .78],
    ['rocks1', -1290, -380, .50], ['rocks2', 1240, -760, .55], ['rocks3', 1300, 300, .55], ['rocks3', -1180, 640, .50, 1], ['rocks2', -330, 830, .42], ['rocks1', 830, 780, .44, 1],
    ['wreck1', 1560, 260, .74], ['deep', -1500, 60, .85], ['wreck2', 720, -1010, .66], ['debris', 960, -900, .55], ['arch', -640, -1060, .72],
    ['isle4', 260, -1180, .60, 1], ['deep', -150, -900, .8, 1], ['stones', -2700, -1180, .84, 1], ['isle2', -2760, 260, .92, 1], ['rocks2', -2300, -220, .6, 1], ['rocks3', -2240, 720, .62],
    ['wreck1', -2050, 1180, .82, 1], ['debris', -1740, 1290, .6, 1], ['isle1', -940, 1500, .82, 1], ['rocks1', -560, 1310, .5], ['arch', 760, 1480, .8, 1], ['rocks2', 1130, 1380, .5], ['deep', 420, 1700, .95],
    ['isle1', 2420, 1240, .92], ['isle4', 2060, 1560, .64, 1], ['rocks3', 2860, 1430, .6, 1], ['isle3', 2700, 40, .84, 1], ['rocks1', 2360, 330, .58], ['wreck2', 2940, 620, .72, 1], ['debris', 2700, 760, .6],
    ['stones', 2560, -1080, .8], ['arch', 1900, -1360, .8], ['deep', 2250, -330, .9, 1], ['rocks2', 3040, -660, .66], ['isle2', 1080, -1720, .86, 1], ['rocks1', 1500, -1620, .55], ['isle4', -1300, -1560, .8], ['rocks3', -900, -1700, .6],
    ['isle3', -2060, -1720, .8], ['wreck2', -2560, -1840, .7], ['debris', -2350, -1690, .6, 1], ['isle1', -3420, -760, .84, 1], ['rocks1', -3330, 960, .7], ['arch', -3260, 1560, .84], ['isle4', -2700, 1780, .8, 1], ['deep', -3160, -1500, .95],
    ['stones', -1640, 2020, .78], ['rocks2', -1000, 2100, .6], ['isle2', 40, 2140, .84], ['wreck1', 1500, 2040, .8], ['debris', 1220, 2130, .6], ['isle3', 3340, 1960, .84], ['rocks1', 3480, 1120, .7, 1], ['isle1', 3560, -160, .84], ['isle4', 3420, -1460, .84, 1],
    ['rocks3', 2740, -1900, .7], ['wreck1', 3260, -2060, .8, 1], ['stones', 160, -2120, .8, 1], ['rocks2', -420, -2200, .6, 1], ['rocks3', 640, 2260, .6], ['rocks2', -3500, 2120, .7], ['rocks1', -3560, -2060, .7]],
  // whirlpools: x, y, width, turns per second
  whirls: [[-820, 1010, 330, .10], [1960, 60, 420, -.08], [1360, -1190, 320, .11], [-2380, -760, 470, .07], [2250, 780, 330, .1], [-2400, 1520, 360, -.09], [-300, -1560, 380, .09], [180, 1420, 300, -.11], [3080, -1080, 460, .07], [-3260, 320, 380, .09], [2520, 1960, 420, -.08]],
  // ships: picture, start, distance sailed, size, speed, time already at sea
  ships: [['ship2', -1230, -390, 1500, .36, 15, .2], ['ship2', 470, 1010, 900, .50, 17, .35], ['ship1', 1240, -1080, 1500, .54, 15, .3], ['ship3', 2360, 660, 900, .52, 14, .5], ['ship1', -2420, 760, 1200, .56, 16, .4], ['ship2', -2330, -300, 900, .52, 15, .2], ['ship3', 520, -1430, 1300, .5, 16, .6], ['ship2', -1500, 1760, 1700, .56, 18, .5], ['ship3', 3500, 820, 1300, .56, 15, .3], ['ship1', -3300, -1240, 1500, .56, 15, .5], ['ship2', 1500, 1760, 1500, .56, 17, .2], ['ship1', 2000, -1900, 1500, .54, 16, .5]],
  dir: { ship1: [.956, .293], ship2: [.976, -.217], ship3: [-.956, -.293] },
  serpents: [[2060, -880, .74, 0], [-1960, 300, .74, 14], [-60, 1760, .7, 25], [3060, 1720, .8, 8], [-3060, -340, .8, 19]],
  // The same things lie around every island, turned another way each time. Nothing may touch an island.
  spread() {
    const far = ([x, y]) => ISLES.every(I => ((x - I.x) / 1330) ** 2 + ((y - I.y) / 860) ** 2 > 1), last = ISLES.length - 1, all = (L, f) => ISLES.flatMap((I, i) => L.map(q => f(q, I, i % 2 ? -1 : 1, i > 1 ? -1 : 1, i)).filter(Boolean)), near = (x, i) => (x > -2100 || !i) && (x < 2100 || i === last);
    this.spots = all(this.spots, ([n, x, y, z, m], I, fx, fy, i) => { const X = x * fx, Y = y * fy; return near(X, i) && Math.abs(Y) < 2350 && (!i || far([I.x + X, I.y * .5 + Y])) ? [n, I.x + X, I.y * .5 + Y, z, !!m !== fx < 0] : null; });
    this.whirls = all(this.whirls, ([x, y, w, v], I, fx, fy, i) => near(x * fx, i) && (!i || far([I.x + x * fx, I.y * .5 + y * fy])) ? [I.x + x * fx, I.y * .5 + y * fy, w, v] : null);
    this.ships = all(this.ships, ([n, x, y, L, z, v, ph], I, fx, fy, i) => { const [dx, dy] = this.dir[n], end = [I.x + x + dx * L, y + dy * L], mid = [I.x + x + dx * L / 2, y + dy * L / 2]; return near(x, i) && (!i || [[I.x + x, y], mid, end].every(far)) ? [n, I.x + x, y, L, z, v, (ph + i * .23) % 1] : null; });
    this.serpents = all(this.serpents, ([x, y, z, ph], I, fx, fy, i) => near(x * fx, i) && (!i || far([I.x + x * fx, I.y * .5 + y * fy])) ? [I.x + x * fx, I.y * .5 + y * fy, z, ph + i * 5] : null);
  },
  init() {
    this.spread(); this.el = $('sea'); this.o = this.el.getContext('2d'); const all = new Set(['tile', 'whirl', 'whirl2', 'wake', 'serpent', ...this.spots.map(p => p[0]), ...this.ships.map(p => p[0])]);
    for (const n of all) { const i = this.pics[n] = new Image(); i.onload = () => { i.ok = true; this.key = ''; }; i.src = `img-c22ee04e/sea/${n}.webp`; } this.spots.sort((a, b) => a[2] - b[2]);
    const R = rng(8); this.gulls = Array.from({ length: 9 }, (_, i) => ({ c: this.spots.filter(p => /isle|arch|stones/.test(p[0]))[i * 2 % 20], r: 120 + R() * 150, v: (.16 + R() * .14) * (i % 2 ? 1 : -1), p: R() * 6 }));
  },
  resize() { this.lite = document.documentElement.classList.contains('phone'); const k = this.k = Math.min(devicePixelRatio || 1, window.UI2 && window.GFX ? GFX.dpr : this.lite ? 1.5 : 2);   /* new layout: the graphics setting */ this.el.width = Math.round(innerWidth * k); this.el.height = Math.round(innerHeight * k); this.key = ''; },
  pic(n, x, y, size, flip, a = 1, lift = 0) { const i = this.pics[n]; if (!i.ok) return; const w = i.width * size * this.s, h = i.height * size * this.s, X = this.ox + x * this.s, Y = this.oy + y * this.s + lift; if (X + w / 2 < 0 || X - w / 2 > innerWidth || Y + h / 2 < 0 || Y - h / 2 > innerHeight) return; const o = this.o; o.globalAlpha = a; if (flip) { o.save(); o.translate(X, 0); o.scale(-1, 1); o.drawImage(i, -w / 2, Y - h / 2, w, h); o.restore(); } else o.drawImage(i, X - w / 2, Y - h / 2, w, h); },
  // The opening view stays calm where text and panels sit; those places fill up as soon as the map is moved.
  veil(x, y) { x -= MAP.O.x; y -= MAP.O.y; const near = this.near; return near >= 1 || !MAP.wide() ? 1 : clamp(near + Math.min(clamp((x + (MAP.intro || y > -330 ? 1250 : 560)) / 200), clamp((MAP.intro ? 760 : 1000) - y, 0, 100) / 100)); },
  draw(dt) {
    const o = this.o, s = this.s = MAP.cs, still = MAP.still, k = this.k; this.ox = MAP.ox; this.oy = MAP.oy; this.t += dt; const t = still ? 0 : this.t;
    if (this.lite) return this.drawLite(t, still);
    const key = [this.ox | 0, this.oy | 0, s.toFixed(4), MAP.intro].join(); if (still && key === this.key) return; this.key = key; o.setTransform(k, 0, 0, k, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
    // water: the tile moves with the chart, and a second, slower layer keeps it alive
    this.water(o, t);
    // lighter water around the island, open sea darker, mist at the edge of the chart
    this.glow(o); this.near = clamp((Math.hypot(MAP.x, MAP.y) - 20) / 160 + Math.abs(MAP.z - 1) * 5);
    this.moving(t, still, true); this.fades(o);
  },
  water(o, t) { const s = this.s, W = innerWidth, H = innerHeight; const T = this.pics.tile; o.fillStyle = '#04292f'; o.fillRect(0, 0, W, H); if (T.ok) { const lay = (z, dx, dy, a) => { const q = T.width * z * s, x0 = ((this.ox + dx) % q + q) % q - q, y0 = ((this.oy + dy) % q + q) % q - q; o.globalAlpha = a; for (let x = x0; x < W; x += q) for (let y = y0; y < H; y += q) o.drawImage(T, x, y, q + .6, q + .6); }; lay(1.25, 0, 0, 1); lay(1.9, t * 5, Math.sin(t * .2) * 9, .42); } },
  glow(o) { const s = this.s, W = innerWidth; o.globalAlpha = 1; const R0 = 1500 * s; for (const I of ISLES) { const x = this.ox + I.x * s, y = this.oy + I.y * s; if (x + R0 < 0 || x - R0 > W) continue; const g = o.createRadialGradient(x, y, R0 * .2, x, y, R0); g.addColorStop(0, 'rgba(18,112,116,.55)'); g.addColorStop(.6, 'rgba(12,84,92,.30)'); g.addColorStop(1, 'rgba(8,60,68,0)'); o.fillStyle = g; o.fillRect(x - R0, y - R0, R0 * 2, R0 * 2); } },
  // all = false: only what moves (whirlpools, floating debris, the serpent, the ships); the islets stay in the picture painted once.
  moving(t, still, all) {
    const s = this.s;
    for (const [x, y, w, v] of this.whirls) { const a = this.veil(x, y); if (a > .01) this.whirl(x, y, w, t * v * 6.283, a); }
    for (const [n, x, y, z, f] of this.spots) { if (!all && n !== 'debris') continue; const a = this.veil(x, y); if (a > .01) this.pic(n, x, y, z, f, a, n === 'debris' ? Math.sin(t * 1.1 + x) * 2.4 * s : 0); }
    for (const [x, y, z, ph] of this.serpents) { const c = (t + ph + (still ? 6 : 0)) % 34, a = clamp(c / 3) * clamp((17 - c) / 3) * this.veil(x, y); if (a > .01) this.pic('serpent', x + c * 9, y, z, 0, a, (1 - a) * 14 * s + Math.sin(t * 1.3) * 2 * s); }
    for (const [n, x, y, L, z, v, ph] of this.ships) { const q = ((t * v / L + ph) % 1 + 1) % 1, [dx, dy] = this.dir[n], X = x + dx * q * L, Y = y + dy * q * L, a = clamp(q / .1) * clamp((1 - q) / .1) * this.veil(X, Y); if (a < .01) continue; this.wake(n, X, Y, z, a, dx, dy); this.pic(n, X, Y, z, 0, a, Math.sin(t * 1.2 + ph * 9) * 2.6 * s); }
  },
  islets() { for (const [n, x, y, z, f] of this.spots) { if (n === 'debris') continue; const a = this.veil(x, y); if (a > .01) this.pic(n, x, y, z, f, a, 0); } },
  fades(o) { const s = this.s, W = innerWidth, H = innerHeight; const e = 620 * s, l = this.ox + CHART.l * s, r = this.ox + CHART.r * s, u = this.oy + CHART.u * s, d = this.oy + CHART.d * s, fade = (x0, y0, x1, y1, a, b, c, f) => { const m = o.createLinearGradient(x0, y0, x1, y1); m.addColorStop(0, 'rgba(3,24,29,.96)'); m.addColorStop(1, 'rgba(3,24,29,0)'); o.fillStyle = m; o.fillRect(a, b, c, f); }; o.globalAlpha = 1;
    if (l + e > 0) fade(l, 0, l + e, 0, 0, 0, l + e, H); if (r - e < W) fade(r, 0, r - e, 0, r - e, 0, W - r + e, H); if (u + e > 0) fade(0, u, 0, u + e, 0, 0, W, u + e); if (d - e < H) fade(0, d, 0, d - e, 0, d - e, W, H - d + e); },
  // Phones (fit.js marks them): what only changes when the chart moves (the water, the light around the islands, the islets and the mist
  // at the chart's edge) is painted once for each position into a spare canvas. Every frame copies it and draws only what moves, at most
  // 30 times a second while the chart stands still. Nearly the same picture for a fraction of the work: the second water layer no longer
  // drifts, and a ship at the very edge of the chart is drawn over the mist instead of under it.
  drawLite(t, still) {
    const k = this.k, main = this.o, cw = this.el.width, ch = this.el.height; this.near = clamp((Math.hypot(MAP.x, MAP.y) - 20) / 160 + Math.abs(MAP.z - 1) * 5);
    const key = [this.ox | 0, this.oy | 0, this.s.toFixed(4), MAP.intro, this.near.toFixed(3), cw, ch].join(), now = performance.now();
    if (key !== this.liteKey) {
      // painted off screen and turned into a plain picture, so each frame copies pixels instead of repeating the gradients
      this.liteKey = key; const off = typeof OffscreenCanvas === 'function', c = off ? new OffscreenCanvas(cw, ch) : (this.cv = this.cv || document.createElement('canvas'));
      if (!off && (c.width !== cw || c.height !== ch)) { c.width = cw; c.height = ch; }
      const u = this.o = c.getContext('2d'); u.setTransform(k, 0, 0, k, 0, 0); u.globalAlpha = 1; u.globalCompositeOperation = 'source-over';
      this.water(u, 0); this.glow(u); this.islets(); u.globalAlpha = 1; this.fades(u); this.o = main;
      if (this.under && this.under.close) this.under.close(); this.under = off ? c.transferToImageBitmap() : c;
    } else if (still ? this.liteAt : now - (this.liteAt || 0) < 32) return;
    this.liteAt = now; const o = main;
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.drawImage(this.under, 0, 0);
    o.setTransform(k, 0, 0, k, 0, 0); this.moving(t, still, false);
  },
  whirl(x, y, w, a, al) { const i = this.pics.whirl, j = this.pics.whirl2, s = this.s, X = this.ox + x * s, Y = this.oy + y * s, r = w * s; if (!i.ok || !j.ok || X + r < 0 || X - r > innerWidth || Y + r < 0 || Y - r > innerHeight) return; const o = this.o; o.save(); o.globalAlpha = al * .92; o.translate(X, Y); o.scale(1, .5); o.save(); if (a < 0) o.scale(-1, 1); o.rotate(-Math.abs(a)); o.drawImage(i, -r, -r, r * 2, r * 2); o.restore(); o.drawImage(j, -r, -r, r * 2, r * 2); o.restore(); },
  wake(n, x, y, z, a, dx, dy) { const i = this.pics.wake; if (!i.ok) return; const o = this.o, s = this.s, X = this.ox + x * s, Y = this.oy + (y + 70 * z) * s, w = i.width * z * 1.5 * s, h = i.height * z * .8 * s; o.save(); o.globalAlpha = a * .8; o.translate(X, Y); o.rotate(Math.atan2(-dy, -dx)); o.drawImage(i, 40 * z * s, -h / 2, w, h); o.restore(); },
  // gulls circle over the islets, above everything else on the water
  birds(o) { const s = this.s; o.strokeStyle = '#e9f3ee'; o.lineCap = 'round'; o.lineJoin = 'round'; for (const b of this.gulls) { if (!b.c || this.veil(b.c[1], b.c[2]) < .5) continue; const q = this.t * b.v + b.p, x = this.ox + (b.c[1] + Math.cos(q) * b.r) * s, y = this.oy + (b.c[2] - 150 + Math.sin(q) * b.r * .4) * s, f = Math.sin(this.t * 6 + b.p) * .5 + .15, z = 13 * s; if (x < -20 || x > innerWidth + 20 || y < 0 || y > innerHeight) continue; o.globalAlpha = .8; o.lineWidth = Math.max(1, 3 * s); o.beginPath(); o.moveTo(x - z, y - f * z); o.quadraticCurveTo(x - z * .45, y - z * .55, x, y); o.quadraticCurveTo(x + z * .45, y - z * .55, x + z, y - f * z); o.stroke(); } o.globalAlpha = 1; }
};
// A small view of one place on a map, for site panels, lists and origin maps. w, h: shape of the window; k: how much of the map it shows.
function view2(wd, i, w, h, k = .3) { const P = PLATES[wd.id]; if (!P) return ''; if (!P.at[i]) return 'background-image:url(img-c22ee04e/work/stage.webp);background-size:cover;background-position:50% 35%'; const [x, y] = P.at[i], vw = P.w * k, s = 100 / k, px = clamp((x - vw / 2) / (P.w - vw)) * 100, vh = vw * h / w, py = clamp((y - vh * .56) / (P.h - vh)) * 100; return `background-image:url(${P.src});background-size:${s.toFixed(0)}% auto;background-position:${px.toFixed(1)}% ${py.toFixed(1)}%`; }
