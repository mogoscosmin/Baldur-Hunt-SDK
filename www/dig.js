// The dig itself, without pictures or sound: the ground, the relic lying in it, every stroke of the shovel and the brush,
// the blows that hurt the relic and the moment it is lifted out. The browser and the game server run this same file,
// so the server replays every dig from its log and decides the relic's condition itself.
// Only + - * / sqrt floor and integer hashes are used, so every browser and the server reach the same numbers.
function makeDig(DATA) {
  const GW = 132, GH = 90, ASP = GW / GH, PX = 264, PY = 180, SPADE = .135, BRUSH = .1, WIDE = .155, FREE = .5, CLEAN = .97, PI = 3.141592653589793, TAU = 2 * PI, Q = 4096;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const len = (x, y) => Math.sqrt(x * x + y * y);
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash2(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
  function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v); }
  function fbm(x, y, o = 4) { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); n += a; a *= .5; const u = x * 1.62 - y * 1.22 + 17.1; y = x * 1.22 + y * 1.62 + 9.7; x = u; } return s / n; }
  // sine and cosine from a short series and three doublings: the same digits everywhere
  function sc(x) {
    x -= TAU * Math.floor(x / TAU + .5); const a = x / 8, a2 = a * a; let s = a, t = a, c = 1, u = 1;
    for (let k = 1; k < 9; k++) { t *= -a2 / ((2 * k) * (2 * k + 1)); s += t; u *= -a2 / ((2 * k - 1) * (2 * k)); c += u; }
    for (let k = 0; k < 3; k++) { const s2 = 2 * s * c, c2 = c * c - s * s; s = s2; c = c2; } return [s, c];
  }
  function soft(a, w, h, r) { let s = a, d = new Float32Array(w * h); for (let p = 0; p < 2; p++) { for (let y = 0; y < h; y++) { let v = 0; for (let x = -r; x <= r; x++) v += s[y * w + cl(x, 0, w - 1)]; for (let x = 0; x < w; x++) { d[y * w + x] = v / (2 * r + 1); v += s[y * w + Math.min(w - 1, x + r + 1)] - s[y * w + Math.max(0, x - r)]; } } const e = new Float32Array(w * h); for (let x = 0; x < w; x++) { let v = 0; for (let y = -r; y <= r; y++) v += d[cl(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { e[y * w + x] = v / (2 * r + 1); v += d[Math.min(h - 1, y + r + 1) * w + x] - d[Math.max(0, y - r) * w + x]; } } s = e; } return s; }
  const ABC = DATA.abc, M = DATA.n;
  function unpack(s, n) { const o = new Uint8Array(n); let p = 0, b = 0; for (let i = 0; i < s.length; i++) { const L = ABC.indexOf(s[i]); if (b) o.fill(1, p, Math.min(n, p + L)); p += L; b ^= 1; } return o; }
  const HARD = unpack(DATA.hard, GW * GH), SHAPES = {};
  const shape = k => SHAPES[k] || (SHAPES[k] = DATA.masks[k] ? unpack(DATA.masks[k], M * M) : null);

  // o: { seed, kind, relic (a relic or myth, not scrap), last (the Original), lv (depth 1-3), frail, hand, fh (the hand talismans), brush (the brush bonus) }
  function open(o) {
    const R = rng(o.seed), last = !!o.last, lv = cl(o.lv | 0, 1, 3), pic = shape(o.kind) || shape('nail');
    const rot = last ? 0 : (R() - .5) * 1.9, size = last ? .74 : .56 + R() * .07, cx = .5 + (last ? 0 : (R() - .5) * .2), cy = .5 + (last ? 0 : (R() - .5) * .14);
    const [rs, rc] = sc(rot), side = PY * size, big = new Float32Array(PX * PY);
    for (let Y = 0; Y < PY; Y++) for (let X = 0; X < PX; X++) { const px = X + .5 - PX * cx, py = Y + .5 - PY * cy, fx = (px * rc + py * rs) / side + .5, fy = (py * rc - px * rs) / side + .5; if (fx >= 0 && fx < 1 && fy >= 0 && fy < 1) big[Y * PX + X] = pic[(fy * M | 0) * M + (fx * M | 0)]; }
    const wide = soft(big, PX, PY, 13), mask = new Uint8Array(GW * GH), halo = new Float32Array(GW * GH), Z = new Float32Array(GW * GH), B = new Float32Array(GW * GH), hard = new Uint8Array(GW * GH), sd = R() * 500, a = R() * TAU, flip = R() < .5; let area = 0;
    const z0 = [2.35, 3.2, 4.05][lv - 1], thick = 1.22 + R() * .24, tilt = last ? 0 : .3 + R() * .25, [as, ac] = sc(a), look = (x, y) => x * ac + y * as;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, j = y * 2 * PX + x * 2, u = (x + .5) / GW, v = (y + .5) / GH; halo[i] = wide[j]; if (big[j] > .45) { mask[i] = 1; area++; } Z[i] = z0 + tilt * cl(look((u - cx) * ASP, v - cy) / size, -.6, .6); B[i] = Z[i] - thick + (fbm(u * 9 + sd, v * 7, 3) - .5) * .3; hard[i] = HARD[y * GW + (flip ? GW - 1 - x : x)] && halo[i] < .03 ? 1 : 0; }
    const rocks = []; for (let q = 0; q < 60 && rocks.length < 3; q++) { const s = rocks.length, g = R() * TAU, e = (.12 + R() * .22), [gs, gc] = sc(g), u = cx + gc * e / ASP, v = cy + gs * e, k = { u, v, r: .05 + R() * .028, i: R() * 4 | 0, a: (R() - .5) * 1.2, z: s < 2 ? 0 : z0 - thick + .1, on: true, t: 0 }; if (u < .1 || u > .9 || v < .14 || v > .86 || hard[(v * GH | 0) * GW + (u * GW | 0)] || rocks.some(w => len((w.u - u) * ASP, w.v - v) < w.r + k.r + .05)) continue; rocks.push(k); }
    const cells = []; for (let i = 0; i < GW * GH; i++) if (mask[i]) cells.push(i);
    const E = { GW, GH, rot, size, cx, cy, flip, mask, area, halo, Z, B, hard, rocks, d: new Float32Array(GW * GH), top: new Float32Array(GW * GH), relic: !!o.relic, frail: +o.frail || 1, hand: +o.hand || 0, fh: +o.fh || 0, brush: +o.brush || 0,
      tool: 'shovel', safe: false, last: null, wait: 0, hitT: -1e9, cond: 100, hits: 0, hq: [], ht: [], lossHit: 0, lossPull: 0, free: 0, near: false, pf: 0, out: 100, end: false, endMs: 0 };
    const under = (u, v) => E.rocks.find(k => k.on && E.d[cl(v * GH | 0, 0, GH - 1) * GW + cl(u * GW | 0, 0, GW - 1)] >= k.z - .12 && len((k.u - u) * ASP, k.v - v) < k.r * 1.05);
    const brushR = () => (E.safe ? WIDE : BRUSH) * (1 + E.brush);
    const pullLoss = () => E.safe ? 0 : Math.round(78 * cl((CLEAN - E.free) / CLEAN) * Math.min(1.3, E.frail));
    function pull(ms) { if (E.end) return null; const l = E.relic ? pullLoss() : 0; E.pf = E.free; E.out = Math.max(10, E.cond - l); E.lossPull = E.cond - E.out; if (l > 0) E.cond = E.out; E.end = true; E.endMs = ms; return { pulled: true, torn: l > 0 }; }
    function strike(n, ms) {
      if (ms - E.hitT < 380) return null; E.hitT = ms; const q = cl(n / (E.area * .16)), loss = Math.max(3, Math.round((5 + 9 * q) * E.frail * (1 - E.hand) * (1 - E.fh)));
      E.hits++; E.hq.push(q); E.ht.push(ms); const c0 = E.cond; E.cond = Math.max(20, E.cond - loss); E.lossHit += c0 - E.cond; return c0 - E.cond;
    }
    function cut(u, v, ms) {
      if (E.end) return null; const sh = E.tool === 'shovel', d = E.d, rad = sh ? SPADE : brushR(), cx = u * GW, cy = v * GH, rr = rad * GH, rock = under(u, v), was = E.free, nearWas = E.near;
      if (rock) {
        if (!sh) return { skid: 'rock' }; rock.on = false;
        for (let y = Math.max(0, (rock.v - rock.r) * GH | 0); y < Math.min(GH, (rock.v + rock.r) * GH + 1); y++) for (let x = Math.max(0, rock.u * GW - rock.r * GH | 0); x < Math.min(GW, rock.u * GW + rock.r * GH + 1); x++) { const e = len(x + .5 - rock.u * GW, y + .5 - rock.v * GH) / (rock.r * GH); if (e < 1) { const i = y * GW + x; d[i] = Math.max(d[i], Math.min(Z[i] - .3, d[i] + .55 * sm(1, .5, e))); E.top[i] = Math.max(E.top[i], d[i]); } }
        E.wait = ms + 260; return { rock };
      }
      if (sh && ms < E.wait) return null;
      let moved = 0, blow = 0, fineN = 0, dark = 0;
      for (let y = Math.max(0, cy - rr | 0); y < Math.min(GH, cy + rr + 1); y++) for (let x = Math.max(0, cx - rr | 0); x < Math.min(GW, cx + rr + 1); x++) {
        const e = len(x + .5 - cx, y + .5 - cy) / rr; if (e >= 1) continue; const i = y * GW + x; if (hard[i]) continue; const o = d[i], on = mask[i], floor = on ? Z[i] : Z[i] + .3; let s;
        if (sh) { s = Math.max(o, Math.min(E.top[i] + sm(1, .55, e), floor)); if (on && E.top[i] + sm(1, .55, e) > Z[i] - .04 && s > Z[i] - .12) s = Math.max(o, Z[i] - .12); if (on && e < .72 && E.top[i] + sm(1, .55, e) > Z[i] - .04) blow++; }
        else { const f = o >= B[i] - .06, thin = !f && o > B[i] - .5; f || thin ? fineN++ : dark++; if (f && under((x + .5) / GW, (y + .5) / GH)) continue; s = Math.min(floor, o + sm(1, .25, e) * (f ? .068 : thin ? .034 : .004)); if (s < o) s = o; }
        moved += s - o; d[i] = s;
      }
      // steep ridges between two cuts crumble
      if (sh) for (let q = 0; q < 3; q++) for (let y = Math.max(1, cy - rr * 1.3 | 0); y < Math.min(GH - 1, cy + rr * 1.3 + 1); y++) for (let x = Math.max(1, cx - rr * 1.3 | 0); x < Math.min(GW - 1, cx + rr * 1.3 + 1); x++) { const i = y * GW + x; if (hard[i]) continue; const a = (d[i - 1] + d[i + 1] + d[i - GW] + d[i + GW]) / 4 - .06; if (a > d[i]) d[i] = Math.max(d[i], Math.min(a, Z[i] - .12)); }
      const hit = blow > 2 && !E.safe ? strike(blow, ms) : null;
      let ok = 0, near = 0; for (const i of cells) { if (Z[i] - d[i] < .09) ok++; if (d[i] > B[i] + .1) near++; }
      E.free = area ? ok / area : 0; E.near = near > area * .035;
      const r = { sh, u, v, rad, moved, fineN, dark, hit, freeWas: was, nearNow: E.near && !nearWas };
      if (E.free >= (E.relic ? CLEAN : .5)) r.pull = pull(ms); return r;
    }
    // what a player can do: put the tool down, lift it, drag it, strike once (keyboard), change tools, use a kit, lift the find
    E.press = () => { E.top.set(E.d); E.last = null; };
    E.up = () => { E.last = null; };
    E.cut = (u, v, ms) => cut(u, v, ms);
    E.drag = (u, v, ms) => { const l = E.last; if (!l) { E.last = { u, v }; return [cut(u, v, ms)]; } const st = E.tool === 'shovel' ? .1 : .032, dd = len((u - l.u) * ASP, v - l.v); if (dd < st) return null; const n = Math.min(24, Math.floor(dd / st)), out = []; for (let k = 1; k <= n; k++) out.push(cut(l.u + (u - l.u) * k / n, l.v + (v - l.v) * k / n, ms)); E.last = { u, v }; return out; };
    E.moves = (u, v) => { const l = E.last; return !l || len((u - l.u) * ASP, v - l.v) >= (E.tool === 'shovel' ? .1 : .032); };   // would this drag do anything?
    E.setTool = k => { E.tool = k === 'brush' ? 'brush' : 'shovel'; };
    E.kit = () => { E.safe = true; };
    E.canLift = () => E.relic && E.free >= FREE && !E.end;
    E.lift = ms => E.canLift() ? pull(ms) : null;
    E.pullLoss = pullLoss;
    return E;
  }

  // The log a browser sends: [ms since the pit opened, code, u, v] with u, v in 1/4096 of the pit.
  // codes: 0 tool down, 1 tool up, 2 drag, 3 one keyboard stroke, 4 shovel, 5 brush, 6 kit, 7 lift
  const q = x => Math.round(cl(x) * Q) / Q;
  function replay(o, log, opt = {}) {
    if (!Array.isArray(log) || log.length > (opt.max || 15000)) return { bad: 'shape' };
    const E = open(o); let lastMs = 0, kit = false, moves = 0, downs = 0, tools = 0;
    for (const e of log) {
      if (!Array.isArray(e) || !Number.isInteger(e[0]) || !Number.isInteger(e[1]) || e[0] < lastMs || e[1] < 0 || e[1] > 7) return { bad: 'shape' };
      const ms = lastMs = e[0], c = e[1];
      if (E.end) return { bad: 'after' };
      if (c === 2 || c === 3) { if (!Number.isInteger(e[2]) || !Number.isInteger(e[3]) || e[2] < 0 || e[2] > Q || e[3] < 0 || e[3] > Q) return { bad: 'shape' }; const u = e[2] / Q, v = e[3] / Q; if (c === 2) { if (!E.moves(u, v)) return { bad: 'idle' }; E.drag(u, v, ms); moves++; } else { E.press(); E.cut(u, v, ms); downs++; } }
      else if (c === 0) { E.press(); downs++; } else if (c === 1) E.up();
      else if (c === 4 || c === 5) { E.setTool(c === 5 ? 'brush' : 'shovel'); tools++; }
      else if (c === 6) { if (!opt.kit) return { bad: 'kit' }; E.kit(); kit = true; }
      else if (c === 7) { if (!E.lift(ms)) return { bad: 'lift' }; }
    }
    return { E, end: E.end, endMs: E.endMs, lastMs, moves, downs, tools, kit };
  }
  return { open, replay, q, Q, GW, GH, PX, PY, FREE, CLEAN, sc };
}
