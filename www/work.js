// The workshop. The restorer mends damaged relics a little at a time; relics at 100% can be set into the detector as talismans, where they wear down again.
const condQ = c => c >= 95 ? 3 : c >= 75 ? 2 : c >= 50 ? 1 : 0, condBar = c => `<span class="cnd" data-q="${condQ(c)}"><i style="width:${c}%"></i></span>`;
const condTag = c => `<span class="ctag" data-q="${condQ(c)}"><img src="img-c22ee04e/pit/shield.webp" alt=""><span>${t('condition')}: <b>${condName(c)}</b></span><em>${c}%</em>${condBar(c)}</span>`;
function takeAt(w, k, c) { const a = S.w[w].own[k] || [], i = a.indexOf(c); if (i < 0) return false; a.splice(i, 1); if (!a.length) delete S.w[w].own[k]; return true; }

/* ---------- talismans ---------- */
// The kind of piece decides what it does, its rarity how much. Each scan wears an active talisman by 1%; at DIM it goes dark until it is restored.
const TAL = { coin: 'luck', medal: 'hand', ring: 'range', scroll: 'xp', mask: 'reach', sphere: 'secs', tool: 'brush' }, POWER = { common: .04, uncommon: .06, rare: .09, epic: .13, legendary: .18, original: .25 }, DIM = 50;
const talOf = (w, k) => { const r = WORLDS[w].relics[k]; return { fx: TAL[kindOf(r.k)], p: POWER[r.r] }; }, talText = (w, k) => { const o = talOf(w, k), a = abText(WORLDS[w].relics[k]); return `${t('wk').fx[o.fx]} <b>+${Math.round(o.p * 100)}%</b>${a ? ` · ${a}` : ''}`; };
const fx = key => Math.min(ECON.caps[key] ?? Infinity, S.tal.reduce((a, o) => o && o.c > DIM && talOf(o.w, o.k).fx === key ? a + talOf(o.w, o.k).p : a, mythFx(key) + capeFx(key) + abFx(key))), slotsOpen = () => perk().slots;
function wearTal() { if (SV.on) return; const out = [], keep = fx('lasting'); for (const o of S.tal) if (o && o.c > DIM) { if (Math.random() < keep) continue; o.c--; if (o.c === DIM) out.push(relTx(o.k, o.w)[0]); } if (out.length) { const m = t('wk').dim.replace('{n}', out.join(', ')); tell(m); setTimeout(() => toast(m), 900); } }
function setTal(i, w, k) { if (SV.on) return SV.talSet(i, w, k); if (i < 0 || i >= slotsOpen() || !takeAt(w, k, 100)) return false; const old = S.tal[i]; if (old) give(old.w, old.k, old.c); S.tal[i] = { w, k, c: 100 }; save(); return true; }
function dropTal(i) { if (SV.on) return SV.talDrop(i); const o = S.tal[i]; if (!o) return; give(o.w, o.k, o.c); S.tal[i] = null; save(); }

/* ---------- the restorer ---------- */
// Standard restoration, and precision restoration: two and a half times the fee, about twice the gain.
const MEND = [[5, .5], [10, .3], [15, .2]], PREC = [[10, .5], [15, .3], [20, .2]], PREC_FEE = 2.5, KIT_MEND = 25, mendFee = (w, k, prec) => Math.max(2, Math.round((worth(w, k, 100) > 1 ? worth(w, k, 100) : ECON.guide.legendary) * .04 * (1 - fx('mend')) * (prec ? PREC_FEE : 1)));
const rollMend = (T = MEND) => { let q = Math.random(); for (const [n, p] of T) if ((q -= p) < 0) return n; return T.at(-1)[0]; };
async function mend(w, k, c, kit, prec) {
  if (SV.on) return SV.mend(w, k, c, kit, prec);
  if (c >= 100 || !copies(k, w).includes(c)) return null; if (kit) { if (!S.restore) return null; S.restore--; } else if (!await Wallet.pay(mendFee(w, k, prec), 'mend')) return 0;
  const n = kit ? KIT_MEND : rollMend(prec ? PREC : MEND), to = Math.min(100, c + n); takeAt(w, k, c); give(w, k, to); S.stat.mends++; let up = []; if (to === 100) { S.stat.whole++; up = gain(XP.whole); } save(); return { n, to, up };
}
const WK = LS.work = { sel: '', log: [], slot: -1, prec: false };

const allCopies = f => S.w.flatMap((v, w) => w < PLAYABLE ? Object.entries(v.own).flatMap(([k, q]) => q.filter(f).map(c => ({ w, k: +k, c }))) : []).sort((a, b) => worth(b.w, b.k, 100) - worth(a.w, a.k, 100) || b.c - a.c), wid = o => `${o.w}.${o.k}.${o.c}`;
function openWork(to) {
  back = 'work'; const m = t('wk'), hurt = allCopies(c => c < 100), whole = allCopies(c => c === 100), open = slotsOpen(); if (to && to !== 'tal') { if (WK.sel !== to) WK.log = []; WK.sel = to; } let o = null; if (WK.sel) { const [w, k, c] = WK.sel.split('.').map(Number); if (copies(k, w).includes(c)) o = { w, k, c }; } if (!o) { o = hurt[0] || null; WK.sel = o ? wid(o) : ''; WK.log = []; }
  const sock = i => { const q = S.tal[i], need = PERKS.findIndex(p => p.slots > i); if (i >= open && !q) return `<li class="lock"><span class="tile"><span class="icp">${ic('lock')}</span></span><div><b>${m.locked}</b><p>${m.from.replace('{r}', t('ranks')[need]).replace('{n}', RANK_LV[need])}</p></div></li>`; if (!q) return `<li class="${WK.slot === i ? 'on' : ''}"><button class="tile" data-sock="${i}" aria-label="${m.free}"><span class="icp">${ic('plus')}</span></button><div><b>${m.free}</b><p>${m.freeL}</p></div></li>`; const live = q.c > DIM; return `<li class="${live ? 'live' : 'dead'}"><span class="tile">${picSlot(q.w, q.k)}</span><div><b>${relTx(q.k, q.w)[0]}</b><p>${live ? talText(q.w, q.k) : m.dark}</p>${condBar(q.c)}<p class="q2">${q.c}%. ${live ? m.left.replace('{n}', q.c - DIM) : m.fix}</p></div><button class="b" data-out="${i}">${m.out}</button></li>`; };
  const bench = () => { if (!o) return `<p class="q2 mpick">${hurt.length ? m.none : m.noHurt}</p>`; const r = WORLDS[o.w].relics[o.k], P = WK.prec, fee = mendFee(o.w, o.k, P), v = r.r === 'original' ? 0 : worth(o.w, o.k, o.c), full = o.c >= 100, T = P ? PREC : MEND, coin = `<img class="coin" src="img-c22ee04e/gem.webp" alt="">`;
    return `<div class="whead"><span class="tile" style="--q:${hue[r.r]}">${picSlot(o.w, o.k)}</span><div><h3>${r[S.lang][0]}</h3>${gemWord(r.r)}<p class="wcnd">${m.cond}: <b>${condName(o.c)}</b></p><div class="wbar">${condBar(o.c)}<em>${o.c}%</em></div></div></div>
    ${v ? `<div class="wval"><span><small>${m.cur}</small>${coin}<b>${num(v)} ${HPN()}</b></span><i>${ic('right')}${ic('right')}</i><span><small>${m.fixed}</small>${coin}<b class="wg">${num(worth(o.w, o.k, 100))} ${HPN()}</b></span></div>` : ''}
    ${full ? `<p class="note">${m.done}</p><div class="macts"><button class="g" data-tal="${o.w}.${o.k}">${ic('spark')}${m.put}</button></div>` : `<h4 class="wopt">${m.opts}</h4><div class="wmode" role="radiogroup">${[['std', 'pick', m.std, false], ['prec', 'aim', m.prec, true]].map(([id, i, [a, b], on]) => `<button class="${P === on ? 'on' : ''}" data-mode="${id}" role="radio" aria-checked="${P === on}">${ic(i)}<span><b>${a}</b>${b}</span></button>`).join('')}</div>
    <div class="wcost"><span>${m.cost}</span><b>${coin}${num(fee)} ${HPN()}</b></div><h4 class="wopt">${ic('spark')}${m.chance}</h4><div class="odd">${T.map(([n, p]) => `<span><b>+${n}%</b>${m.of.replace('{p}', Math.round(p * 100))}</span>`).join('')}</div>
    <button class="g wgo" id="wGo" ${funds() < fee && ECON.pay ? 'disabled' : ''}>${ic('tools')}${m.go.replace('{v}', num(fee))}</button>${S.restore ? `<button class="b" id="wKit">${ic('boxes')}${m.kit.replace('{p}', KIT_MEND).replace('{n}', S.restore)}</button>` : `<p class="q2"><button class="lnk" data-shop="tools">${m.buyKit}</button></p>`}${funds() < fee ? `<p class="note">${t('poor')}</p>` : ''}`}
    <ol class="wlog" aria-live="polite">${WK.log.map(q => `<li>${q}</li>`).join('')}</ol>`; };
  // On a wide screen the workshop is the painted room itself: everything sits where the picture has its panels (positions in its own pixels, 1672 × 941).
  $('work').classList.toggle('wfull', WK.wide = roomWide());
  if (WK.wide) {
    const r0 = o ? WORLDS[o.w].relics[o.k] : null, coin = '<img class="coin" src="img-c22ee04e/gem.webp" alt="">';
    const head = () => { if (!o) return `<p class="wx-none">${hurt.length ? m.none : m.noHurt}</p>`; const r = r0, P = WK.prec, fee = mendFee(o.w, o.k, P), v = r.r === 'original' ? 0 : worth(o.w, o.k, o.c), full = o.c >= 100, T = P ? PREC : MEND;
      return `<div class="wx-head"><span class="tile cut" style="--q:${hue[r.r]}">${cutPic(o.w, o.k, true)}</span><div><h3>${r[S.lang][0]}</h3><p class="wx-rar" style="--q:${hue[r.r]}">${gemIc(r.r)}<span>${t(r.r)}</span></p><p class="wx-cond">${m.cond}: <b>${condName(o.c)}</b></p><div class="wx-bar"><span class="cnd" data-q="${condQ(o.c)}"><i style="width:${o.c}%"></i></span><em>${o.c}%</em></div></div></div>
      ${v ? `<div class="wx-val"><span>${coin}<span><small>${m.cur}</small><b>${num(v)} ${HPN()}</b></span></span><i>»</i><span>${coin}<span><small>${m.fixed}</small><b class="wg">${num(worth(o.w, o.k, 100))} ${HPN()}</b></span></span></div>` : ''}
      ${full ? `<p class="wx-done">${m.done}</p><button class="wx-go" data-tal="${o.w}.${o.k}">${ic('spark')}${m.put}</button>` : `<h4 class="wx-h">${m.opts}</h4><div class="wx-mode" role="radiogroup">${[['std', 'pick', m.std, false], ['prec', 'aim', m.prec, true]].map(([id, i, [a, b], on]) => `<button class="${P === on ? 'on' : ''}" data-mode="${id}" role="radio" aria-checked="${P === on}">${ic(i)}<span><b>${a}</b>${b}</span></button>`).join('')}</div>
      <div class="wx-cost"><span>${m.cost}</span><b>${coin}${num(fee)} ${HPN()}</b></div><div class="wx-chh"><h4>${ic('spark')}${m.chance}</h4>${S.restore ? `<button class="wx-kit" id="wKit">${ic('boxes')}${m.kit.replace('{p}', KIT_MEND).replace('{n}', S.restore)}</button>` : `<button class="wx-kit" data-shop="tools">${ic('boxes')}${m.buyKit}</button>`}</div>
      <div class="wx-odd">${T.map(([n, p]) => `<span><b>+${n}%</b>${m.of.replace('{p}', Math.round(p * 100))}</span>`).join('')}</div><button class="wx-go" id="wGo" ${funds() < fee && ECON.pay ? 'disabled' : ''}>${ic('tools')}${m.go.replace('{v}', num(fee))}</button>`}`; };
    const sock2 = i => { const q = S.tal[i], need = PERKS.findIndex(p => p.slots > i); if (i >= open && !q) return `<li class="lock"><span class="tile"><span class="icp">${ic('lock')}</span></span><div><b>${m.locked}</b><p>${m.from.replace('{r}', t('ranks')[need]).replace('{n}', RANK_LV[need])}</p></div></li>`; if (!q) return `<li class="${WK.slot === i ? 'on' : ''}"><button class="tile" data-sock="${i}" aria-label="${m.free}"><span class="icp">${ic('plus')}</span></button><div><b>${m.free}</b><p>${m.freeL}</p></div></li>`; const live = q.c > DIM; return `<li class="${live ? 'live' : 'dead'}"><span class="tile">${picSlot(q.w, q.k)}</span><div><b>${relTx(q.k, q.w)[0]}</b><p>${live ? talText(q.w, q.k) : m.dark} · ${q.c}%</p></div><button class="wx-out" data-out="${i}" aria-label="${m.out}">${ic('x')}</button></li>`; };
    const el = page('work', `<div class="wkx" id="wRest" role="region" aria-label="${m.t}"><h1 class="sr">${m.t}</h1>
      <span class="wx-cnt" aria-label="${m.await}: ${hurt.length}">${hurt.length}</span>
      <div class="wx-list">${hurt.length ? hurt.map(q => `<button class="wi ${wid(q) === WK.sel ? 'on' : ''}" data-tip="rel.${wid(q)}" data-pc="${wid(q)}" style="--q:${hue[WORLDS[q.w].relics[q.k].r]}"><em>${q.c}%</em><span class="tile cut">${cutPic(q.w, q.k, true)}</span><span class="nm">${relTx(q.k, q.w)[0]}</span>${condBar(q.c)}</button>`).join('') : `<p class="wx-none">${m.noHurt}</p>`}</div>
      <canvas class="swb" id="swB" data-cy=".467" data-top=".1" data-bot=".76" data-r=".25"></canvas><div class="wrel ${o && o.c >= 100 ? 'is100' : ''}" id="bPic">${r0 && r0.k in PAINT ? `<img src="img-c22ee04e/cut/${r0.k}.webp" alt="">` : ''}</div><canvas class="swf" id="swF"></canvas>
      <aside class="wx-bench" id="wBench">${head()}</aside>
      <ul class="wx-socks">${[0, 1, 2].map(sock2).join('')}</ul></div>
      <section class="fr pan" id="wTal"><h2>${ic('spark')}${m.ready} (${whole.length})</h2><p class="q2">${m.talL.replace('{d}', DIM)}</p>${whole.length ? `<div class="bgrid">${whole.map(q => `<button class="bi tl" data-tip="rel.${q.w}.${q.k}.100" data-tal="${q.w}.${q.k}" style="--q:${hue[WORLDS[q.w].relics[q.k].r]}"><span class="tile">${picSlot(q.w, q.k)}</span><span class="nm">${relTx(q.k, q.w)[0]}</span><span class="tx">${talText(q.w, q.k)}</span></button>`).join('')}</div>` : `<p class="none">${m.noWhole}</p>`}</section>`);
    if (r0 && !(r0.k in PAINT)) $('bPic').append(bigArt(r0.k, r0.m)); if (PH()) { const g = el.querySelector('.wx-bench .wx-go'); if (g) el.querySelector('.wkx').append(g); } swirl(!!o); fillPics(el); fillCuts(el); if (to === 'tal') $('wTal').scrollIntoView({ block: 'start' });
    wireWork(el, o, open); return;
  }
  const big = o ? WORLDS[o.w].relics[o.k] : null, stagePic = big ? (big.k in PAINT ? `<img src="img-c22ee04e/cut/${big.k}.webp" alt="">` : '') : '';
  const el = page('work', `<div class="hero whero"><i class="bgp" style="background-image:url(img-c22ee04e/home/exl.webp);width:34rem;aspect-ratio:764/456;right:0;top:-2.4rem;-webkit-mask:linear-gradient(90deg,transparent,#000 40%);mask:linear-gradient(90deg,transparent,#000 40%)"></i>${titleBox(t('eco'), m.t, m.caps, m.txt)}</div>
  <ol class="steps">${m.steps.map(([i, a, b], n) => `<li class="card">${ic(i)}<span><b>${n + 1}. ${a}</b>${b}</span></li>`).join('')}</ol>
  <section class="fr pan wkm" id="wRest"><div class="wkl"><h2>${ic('tools')}${m.await}<span class="cnt">${hurt.length}</span></h2><p class="q2">${m.awaitL}</p>${hurt.length ? `<div class="wgrid">${hurt.map(q => `<button class="wi ${wid(q) === WK.sel ? 'on' : ''}" data-tip="rel.${wid(q)}" data-pc="${wid(q)}" style="--q:${hue[WORLDS[q.w].relics[q.k].r]}"><em>${q.c}%</em><span class="tile">${picSlot(q.w, q.k)}</span><span class="nm">${relTx(q.k, q.w)[0]}</span>${condBar(q.c)}</button>`).join('')}</div>` : `<p class="none">${m.noHurt}</p>`}</div>
  <div class="wks" id="wStage" aria-label="${m.stage}"><img class="bg" src="img-c22ee04e/work/stage.webp" alt=""><canvas class="swb" id="swB" data-cy=".27" data-top=".03" data-bot=".47" data-r=".17"></canvas><div class="wrel ${o && o.c >= 100 ? 'is100' : ''}" id="bPic">${stagePic}</div><canvas class="swf" id="swF"></canvas>${o ? '' : `<p class="widle">${m.idle}</p>`}</div>
  <aside class="mpan wbench" id="wBench">${bench()}</aside></section>
  <section class="fr pan" id="wTal"><h2>${ic('spark')}${m.tal}</h2><p class="q2">${m.talL.replace('{d}', DIM)}</p><ul class="socks">${[0, 1, 2].map(sock).join('')}</ul><h3 style="margin:1.2rem 0 .6rem">${m.ready} (${whole.length})</h3>${whole.length ? `<div class="bgrid">${whole.map(q => `<button class="bi tl" data-tip="rel.${q.w}.${q.k}.100" data-tal="${q.w}.${q.k}" style="--q:${hue[WORLDS[q.w].relics[q.k].r]}"><span class="tile">${picSlot(q.w, q.k)}</span><span class="nm">${relTx(q.k, q.w)[0]}</span><span class="tx">${talText(q.w, q.k)}</span></button>`).join('')}</div>` : `<p class="none">${m.noWhole}</p>`}</section>`);
  if (big && !(big.k in PAINT)) $('bPic').append(bigArt(big.k, big.m)); swirl(!!o);
  fillPics(el); if (to === 'tal') $('wTal').scrollIntoView({ block: 'start' }); else if (to && innerWidth < 1100) $('wBench').scrollIntoView({ block: 'nearest' });
  wireWork(el, o, open);
}

function wireWork(el, o, open) {
  const m = t('wk');
  const work = async (kit, b) => { b.disabled = true; const r = await mend(o.w, o.k, o.c, kit, !kit && WK.prec); if (!r) { openWork(); if (r === 0) toast(t('poor')); return; } WK.log.unshift(`${kit ? m.byKit : m.byMan} <b>+${r.to - o.c}%</b> → ${r.to}%`); WK.log.length = Math.min(5, WK.log.length); WK.sel = `${o.w}.${o.k}.${r.to}`; noise(1400, .25, .12); tone(r.n > 10 ? 880 : r.n > 5 ? 740 : 587, .05, .5, .08, 'triangle'); if (r.to === 100) chord('epic'); buzz(20); openWork(); $('bPic').classList.add(r.to === 100 ? 'whole' : 'mended'); SW.burst = 1; if (r.to === 100) toast([m.isWhole.replace('{n}', relTx(o.k, o.w)[0]), ...r.up].join(' ')); };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; audio(); if (d.pc) { openWork(d.pc); SW.burst = .6; return; } if (d.mode) { WK.prec = d.mode === 'prec'; openWork(); return; } if (b.id === 'wGo' && !shut('pay')) work(false, b); if (b.id === 'wKit') work(true, b); if (d.shop) openShop(d.shop); if (d.sock) { WK.slot = +d.sock; openWork(); toast(m.choose); }
    if (d.out) { dropTal(+d.out); tone(330, 0, .3, .07, 'triangle'); openWork(); } if (d.tal) { const [w, k] = d.tal.split('.').map(Number); let i = WK.slot >= 0 && !S.tal[WK.slot] && WK.slot < open ? WK.slot : S.tal.findIndex((q, n) => !q && n < open); if (i < 0) { toast(m.noRoom); return; } if (setTal(i, w, k)) { WK.slot = -1; chord('rare'); openWork('tal'); toast(m.isIn.replace('{n}', relTx(k, w)[0])); } }
  };
}
// Crossing the width where the page changes shape draws it again.
addEventListener('resize', () => { if (view === 'work' && WK.wide !== roomWide()) openWork(); });

/* ---------- the swirl around the relic on the table ---------- */
// Ribbons of cyan light wind around the piece; the half of each turn behind it is drawn on a canvas under the picture, the half in front on one over it.
// SW.burst flares it up for a moment when the restorer works.
const SW = { raf: 0, t: 0, burst: 0, on: false, last: 0 };
function swirl(on) {
  SW.on = on; if (SW.raf) return; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = now => {
    const B = $('swB'), Fc = $('swF'); if (!B || !Fc || view !== 'work') { SW.raf = 0; return; } const r = B.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * q), h = Math.round(r.height * q);
    for (const c of [B, Fc]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const dt = Math.min(.05, (now - (SW.last || now)) / 1000); SW.last = now; SW.burst = Math.max(0, SW.burst - dt * .7); const k = 1 + SW.burst * 2.2; SW.t += dt * (still ? 0 : .55 * k);
    const ob = B.getContext('2d'), of = Fc.getContext('2d'); for (const o of [ob, of]) { o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, w, h); o.globalCompositeOperation = 'lighter'; o.lineCap = 'round'; }
    const P = B.dataset, cx = w * .5, cy = h * (+P.cy || .37), R = w * (+P.r || .2), top = h * (+P.top || .06), bot = h * (+P.bot || .62), a0 = SW.on ? 1 : .45, br = .55 + SW.burst * .45;
    for (let s = 0; s < 4; s++) {
      const ph = s * 1.7 + SW.t * (1 + s * .13), rx = R * (1.05 + .22 * Math.sin(s * 2.3 + SW.t * .3)), turns = .85 + s * .16, n = 80, y0 = bot - (s % 2) * h * .06, y1 = top + (s > 1) * h * .08;
      let px, py, pz;
      for (let i = 0; i <= n; i++) {
        const u = i / n, th = ph + u * turns * TAU, rr = rx * (.7 + .4 * Math.sin(u * Math.PI)), y = y0 - (y0 - y1) * u + Math.sin(th) * rr * .28, x = cx + Math.cos(th) * rr, z = Math.sin(th);
        if (i) { const o = (z + pz) / 2 < 0 ? ob : of, fade = Math.pow(Math.sin(u * Math.PI), 1.6), al = a0 * br * fade * (.35 + .65 * ((z + 1) / 2)); o.strokeStyle = `rgba(90,240,235,${al * .5})`; o.lineWidth = q * (3 + 10 * fade) * (.6 + .4 * (z + 1) / 2); o.beginPath(); o.moveTo(px, py); o.lineTo(x, y); o.stroke(); o.strokeStyle = `rgba(210,255,250,${al * .55})`; o.lineWidth = q * (1 + 1.6 * fade); o.stroke(); }
        px = x; py = y; pz = z;
      }
    }
    for (let i = 0; i < 46; i++) {   // sparks riding the ribbons
      const th = i * 2.399 + SW.t * (1.4 + (i % 5) * .2), u = (i * .137 + SW.t * .08 * (1 + i % 3)) % 1, y = bot - (bot - top) * u, rr = R * (.8 + .5 * Math.sin(u * Math.PI)), x = cx + Math.cos(th) * rr, z = Math.sin(th), o = z < 0 ? ob : of, al = a0 * br * Math.sin(u * Math.PI) * (.4 + .6 * (z + 1) / 2), s = q * (1 + (i % 4) * .6);
      o.fillStyle = `rgba(170,255,250,${al})`; o.beginPath(); o.arc(x, y, s, 0, TAU); o.fill();
    }
    const g = ob.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6); g.addColorStop(0, `rgba(80,230,230,${.18 * a0 * br})`); g.addColorStop(1, 'rgba(80,230,230,0)'); ob.fillStyle = g; ob.fillRect(0, 0, w, h);
    SW.raf = requestAnimationFrame(draw);
  };
  SW.last = 0; SW.raf = requestAnimationFrame(draw);
}

addEventListener('uimode', () => { if (view === 'work' && WK.wide !== roomWide()) openWork(); });
