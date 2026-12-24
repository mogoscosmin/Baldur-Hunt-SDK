// Lights, finishes and trails of the detector, cloaks, and the picture behind the profile. Only the cloaks help in the hunt, each a little in one or two ways:
// the shares below add to the talismans (work.js, fx). None of them touches which relics turn up.
const CAPE_FX = { cloak: { range: .06, secs: .06 }, capeN: { reach: .08 }, capeR: { xp: .1 }, capeG: { hand: .1 }, capeW: { secs: .1 } }, capeFx = k => (CAPE_FX[S.cape] || {})[k] || 0;
// kind of cosmetic -> the field of the save that says which one is in use
const LOOKS = { glow: 'wear', skin: 'skin', trail: 'trail', cape: 'cape', banner: 'banner' };
// colour laid over the metal, its strength, a second colour multiplied in, extra light
const SKINS = { skinOb: ['#2a2f3a', 1, '#5c6370', 0], skinSi: ['#93a0ae', 1, '', .75], skinRo: ['#f08c78', .8, '', .35], skinEm: ['#10b45c', .78, '', .1], skinSa: ['#2f6ff0', .8, '', .15], skinRu: ['#ffb21e', .95, '', .55] };
// colours, drift up (negative) or down, size, shape
const TRAILS = { trFire: [['255,176,72', '255,96,40'], -34, 2.6, 'dot'], trFrost: [['225,246,255', '150,214,255'], 20, 4.4, 'flake'], trLeaf: [['150,214,92', '226,170,64', '196,96,48'], 14, 5.2, 'leaf'], trRune: [['255,208,110', '255,236,180'], -12, 6, 'rune'], trStar: [['196,160,255', '130,235,255', '255,240,200'], -4, 4.6, 'star'] };
const BANNERS = { banV: 'img-0a3abbc8/vault.webp', banA: 'img-0a3abbc8/archive.webp', banS: 'img-0a3abbc8/home/lhero.webp', banD: 'img-0a3abbc8/home/h2hero.webp' }, BANNER_AR = { banV: '2280/1200', banA: '4656/1032', banS: '4096/808', banD: '2440/1212' };
GOODS.push(
  ...[['glowF', '150,222,255', 240], ['glowS', '255,216,96', 240], ['glowR', '255,76,92', 240], ['glowA', '150,240,220', 560]].map(([id, glow, p]) => ({ id, cat: 'cosmetics', kind: 'glow', p, glow, give: { cos: id }, one: 1 })),
  ...[['skinOb', 490], ['skinSi', 370], ['skinRo', 370], ['skinEm', 410], ['skinSa', 410], ['skinRu', 670]].map(([id, p]) => ({ id, cat: 'cosmetics', kind: 'skin', p, give: { cos: id }, one: 1 })),
  ...[['trFire', 320], ['trFrost', 320], ['trLeaf', 320], ['trRune', 430], ['trStar', 430]].map(([id, p]) => ({ id, cat: 'cosmetics', kind: 'trail', p, give: { cos: id }, one: 1 })),
  ...[['capeN', 450], ['capeR', 450], ['capeG', 450], ['capeW', 560]].map(([id, p]) => ({ id, cat: 'cosmetics', kind: 'cape', p, pic: id, give: { cos: id }, one: 1 })),
  ...['banV', 'banA', 'banS', 'banD'].map(id => ({ id, cat: 'cosmetics', kind: 'banner', p: 210, img: BANNERS[id], give: { cos: id }, one: 1 })),
  { id: 'shade', cat: 'bundles', p: 1100, pic: 'capeN', give: { cos: ['capeN', 'skinOb', 'trRune'] }, one: 1, list: 'shadeL' }
);
for (const g of GOODS) if (g.cat === 'cosmetics' && !g.kind) g.kind = g.glow ? 'glow' : 'cape';
Object.assign(TEXT.en.goods, {
  glowF: ['Frost Glow', 'Pale blue light, like ice at dawn.'], glowS: ['Sun Glow', 'Warm golden light.'], glowR: ['Ruby Glow', 'Deep red light.'], glowA: ['Northern Lights', 'The light keeps changing colour while you hunt.'],
  skinOb: ['Obsidian Finish', 'Black volcanic metal instead of bronze.'], skinSi: ['Moon Silver Finish', 'Bright polished silver.'], skinRo: ['Rose Gold Finish', 'Warm pink gold.'], skinEm: ['Emerald Enamel', 'Green enamel over the frame.'], skinSa: ['Sapphire Enamel', 'Blue enamel over the frame.'], skinRu: ['Royal Gold Finish', 'Polished gold, fit for a crowned head.'],
  trFire: ['Ember Trail', 'Sparks rise behind the coil.'], trFrost: ['Snow Trail', 'Snowflakes fall behind the coil.'], trLeaf: ['Autumn Trail', 'Leaves whirl behind the coil.'], trRune: ['Rune Trail', 'Golden runes float up from the ground.'], trStar: ['Stardust Trail', 'Small stars in three colours.'],
  capeN: ['Raven Cloak', 'Midnight blue with golden trim. Worn: 8% more room for aiming.'], capeR: ['Crimson Cloak', 'The red of the old expedition leaders. Worn: 10% more experience.'], capeG: ['Forest Cloak', 'Dark green, for those who hunt among the pines. Worn: shovel blows hurt 10% less.'], capeW: ['Frost Cloak', 'White as the peaks of the Frost Quarry. Worn: scans last 10% longer.'],
  banV: ['The Vault', 'The hall of mythics behind your name.'], banA: ['The Archive', 'The inscription hall behind your name.'], banS: ['Open Sea', 'The coast of Baldur behind your name.'], banD: ['The Expedition', 'The camp at dawn behind your name.'],
  shade: ['Night Hunter Bundle', 'Cloak, finish and trail that go together.']
});

TEXT.en.shadeL = ['Raven Cloak', 'Obsidian Finish', 'Rune Trail']; 
Object.assign(TEXT.en.me.slots, { skin: 'Finish', trail: 'Trail', banner: 'Background' }); 
const cosOf = g => [].concat(g.give.cos || []), lookOf = id => LOOKS[(GOODS.find(g => g.id === id) || {}).kind], worn = id => S[lookOf(id)] === id;
function wearCos(id) { const f = lookOf(id); if (f) S[f] = S[f] === id ? '' : id; }
// The changing light: a slow walk through green, blue and violet.
const aurora = () => { const h = 150 + 65 * (1 + Math.sin(F.t * .7)), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (.72 - .26 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return `${f(0)},${f(8)},${f(4)}`; };

/* ---------- what the coil leaves behind ---------- */
const puffs = []; let puffWay = 0;
function puffShape(o, kind, q, rot, k) {
  o.save(); o.rotate(rot); if (kind === 'dot') { o.beginPath(); o.arc(0, 0, q, 0, TAU); o.fill(); }
  if (kind === 'flake') { o.lineWidth = 1.2; o.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, x = Math.cos(a) * q, y = Math.sin(a) * q; o.moveTo(-x, -y); o.lineTo(x, y); } o.stroke(); }
  if (kind === 'leaf') { o.beginPath(); o.moveTo(-q, 0); o.quadraticCurveTo(0, -q * .8, q, 0); o.quadraticCurveTo(0, q * .8, -q, 0); o.fill(); }
  if (kind === 'star') { o.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? q * .28 : q; o.lineTo(Math.cos(a) * r, Math.sin(a) * r); } o.fill(); }
  if (kind === 'rune') { o.lineWidth = 1.6; o.beginPath(); SIGNS[k % SIGNS.length][2].forEach(([x, y], i) => i ? o.lineTo(x * q, y * q) : o.moveTo(x * q, y * q)); o.stroke(); } o.restore();
}
function puffDraw(o, dt) {
  const T = TRAILS[S.trail]; if (!T && !puffs.length) return; const v = Math.hypot(F.vx, F.vy);
  if (T && !calm) { puffWay += v * dt; while (puffWay > 13) { puffWay -= 13; if (puffs.length > 130) puffs.shift(); const a = Math.random() * TAU, r = F.base * .07 * Math.sqrt(Math.random()); puffs.push({ x: F.x + Math.cos(a) * r - F.vx * .03, y: F.y + Math.sin(a) * r * .8 - F.vy * .03, vx: (Math.random() - .5) * 26, vy: T[1] + (Math.random() - .5) * 18, l: 0, m: .7 + Math.random() * .8, c: T[0][Math.random() * T[0].length | 0], z: T[2] * (.6 + Math.random() * .8), k: T[3], w: Math.random() * TAU, s: (Math.random() - .5) * 4, n: Math.random() * 11 | 0 }); } } else puffWay = 0;
  o.save(); o.globalCompositeOperation = T && T[3] === 'leaf' ? 'source-over' : 'lighter';
  for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; if ((p.l += dt) > p.m) { puffs.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; const a = Math.sin(Math.PI * Math.min(1, p.l / p.m * 1.02)) * .9; o.fillStyle = o.strokeStyle = `rgba(${p.c},${a.toFixed(2)})`; o.save(); o.translate(p.x, p.y); puffShape(o, p.k, p.z, p.k === 'rune' ? (p.n % 5 - 2) * .2 : p.w + p.s * p.l, p.n); o.restore(); } o.restore();
}

/* ---------- pictures of cosmetics ---------- */
const cosPic = id => { const g = GOODS.find(q => q.id === id); return g.pic ? `<img src="img-0a3abbc8/shop/${g.pic}.webp" alt="" loading="lazy">` : g.img ? `<img src="${g.img}" alt="" loading="lazy">` : `<canvas data-cos="${id}" width="480" height="300"></canvas>`; };
function paintCos(c) {
  const id = c.dataset.cos, g = GOODS.find(q => q.id === id), o = c.getContext('2d'), w = c.width, h = c.height; if (PICS.bg) { const z = Math.max(w / PICS.bg.width, h / PICS.bg.height); o.drawImage(PICS.bg, (w - PICS.bg.width * z) / 2, (h - PICS.bg.height * z) / 2, PICS.bg.width * z, PICS.bg.height * z); }
  const was = [S.wear, S.skin, F.t], x = w * .44, y = h * .42, r = h * .25; F.t = 1.4; S.wear = g.kind === 'glow' ? id : ''; S.skin = g.kind === 'skin' ? id : '';
  if (g.kind === 'glow') { o.save(); o.globalCompositeOperation = 'lighter'; for (const [k, a] of [[2.2, .34], [1.35, .5]]) { const q = o.createRadialGradient(x, y, r * .5, x, y, r * k); q.addColorStop(0, `rgba(${glowOf()},${a})`); q.addColorStop(1, `rgba(${glowOf()},0)`); o.fillStyle = q; o.fillRect(0, 0, w, h); } o.strokeStyle = `rgba(${glowOf()},.85)`; o.lineWidth = 2; o.setLineDash([2, 7]); o.beginPath(); o.ellipse(x, y, r * 1.35, r * 1.24, 0, 0, TAU); o.stroke(); o.restore(); }
  coilArt(o, x, y, .55, .2, 'path', r);
  if (g.kind === 'trail') { const T = TRAILS[id], R = rng(id.length * 7 + id.charCodeAt(2)); o.save(); o.globalCompositeOperation = T[3] === 'leaf' ? 'source-over' : 'lighter'; for (let i = 0; i < 46; i++) { const f = R(), X = x - r * .4 + f * w * .56, Y = y + r * .5 + Math.sin(f * 5) * h * .09 + (R() - .5) * h * (.22 + f * .3), z = h / 300; o.fillStyle = o.strokeStyle = `rgba(${T[0][i % T[0].length]},${(1 - f * .55).toFixed(2)})`; o.save(); o.translate(X, Y); puffShape(o, T[3], T[2] * z * (1.1 + R() * 1.3), T[3] === 'rune' ? (i % 5 - 2) * .2 : R() * 6, i); o.restore(); } o.restore(); }
  [S.wear, S.skin, F.t] = was;
}
