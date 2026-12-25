/* The game server, on the public website. While the player is signed in, every step that moves value (scans, digs, what comes up and in what
   condition, the workshop, the stall, the market, the inscription, purchases) is asked of the server, which decides it and keeps it.
   This file only sends the player's actions and shows the answers: it fills in SV (game.js) and the game calls it at those steps. */
const SRV = (() => {
  const C = window.BALDUR_SITE || {}, N = (C.nets || {})[C.net] || {}, FN = C.url ? C.url + '/functions/v1/game' : '';
  const ECO = ['xp', 'en', 'enAt', 'refill', 'scans', 'free', 'junk', 'kits', 'restore', 'keys', 'boost', 'use', 'owned', 'det', 'tier', 'cos', 'wear', 'cape', 'skin', 'trail', 'banner', 'stall', 'claimed', 'open', 'seed', 'hp'];
  const T = { notDone: 'This quest is not finished yet.', claimed: 'Already claimed.', notYet: 'This one is not open yet.', rolled: 'You have already changed a daily quest today.', started: 'A quest you have started cannot be changed.', noQuest: 'This quest is no longer here. The list has been refreshed.', noEnergy: 'Not enough Energy. It comes back by itself, 1 every 12 minutes, and the shop has refills.', refillLimit: 'You have used today\'s 3 Energy refills. Energy keeps coming back by itself.', energyFull: 'Energy can hold at most 120.', closed: 'This is no longer part of the game.', badReceipt: 'The store receipt could not be checked. If you were charged, the Gems arrive at the next start of the game.', storeDown: 'The store does not answer right now. Your purchase is kept and delivered at the next start.', storeOff: 'Store purchases are not set up on the server yet.', otherAccount: 'This purchase belongs to another account. Sign in with that account to get it.', refunded: 'This purchase was refunded, so nothing is delivered.', pending: 'The store is still processing this payment. The Gems arrive when it is done.', wrongProduct: 'The receipt is for another item.', wrongApp: 'The receipt is for another app.', badItems: 'Something in the cart cannot be bought.', stopped: 'The game economy is paused for a moment. Nothing was taken from you.', guest: 'The market is for saved accounts. Save your progress with an email address, then you can buy, sell and bid.', closed: 'The game server is closed right now. Nothing was taken from you.', slow: 'Too many steps at once. Wait a few seconds.', busy: 'The server is busy. Try again in a moment.',
    server: 'The game server did not answer. Nothing was taken from you.', poorHP: 'Not enough Gems.', noKit: 'No excavation kits left.', notYours: 'That piece is no longer in your bag.', mythGone: 'Someone was faster. The hole is empty.', tooFast: 'Take a moment longer with the brush.',
    noWallet: 'Sign in first.', payGo: 'Buy for {v} Gems?', payWait: 'Waiting for the store to confirm the purchase...',
    payOk: 'Bought and delivered.', payNo: 'The purchase was not accepted: {w}. Nothing was delivered.', payLate: 'The purchase is waiting for a check.',
    hp: 'Gems', hpLine: 'Gems are the game\'s currency: bought in packs in the apps, or paid to you by other hunters for what you sell them. They cannot be cashed out.', chanceClosed: 'This item is not on sale right now.', shopClosed: 'The shop is closed right now.', rateStale: 'Prices are being updated. Try again in a minute.', owned: 'You already have this.', tier: 'Upgrade the detector in use one step at a time.',
    sellClosed: 'Instant Sell is closed right now.', sellLevel: 'Instant Sell opens at level {n}.', sellAge: 'Instant Sell opens two days after your account was made.', sellLimit: 'You have reached today\'s Instant Sell limit. It opens again tomorrow.',
    sellBudget: 'Instant Sell has used its budget for today. Try again tomorrow.', notSellable: 'This piece cannot be sold back to the game (pieces from the stall or the market, and the original relics, cannot).',
    sellOk: 'Sold to the Treasury Vault for {v} Gems.', sellAsk: 'Sell {n} to the game for {v} Gems?', scrapCap: 'You have made all the scans scrap can give today. The rest of your scrap waits for tomorrow.',
    badDig: 'That dig could not be checked. Try lifting it again.', proofNeeded: 'Sign in again to go on.', high: 'That bid is too far above the guide value.', badForge: 'That relic cannot be forged.', notHeld: 'One of the three relics is no longer in your bag.', notYet: 'Not all of the pieces have been found yet.' };
  const VERSION = 30;   // the server answers "closed" to older pages, which then keep their old way
  let sess = null, prices = null, on = false, me = null, lastLog = 0, lastLook = 0, lastLots = 0;
  const key = () => 'c' + crypto.randomUUID().replace(/-/g, '').slice(0, 24), say = e => T[e] || t('netErr');
  // Safe retries: a request the platform cut off (546 worker limit, 502/503/504, or no answer at all) is sent again with the SAME
  // idempotency key, so the server does it at most once (game.idem); the actions sent without a key are ones whose repeat changes
  // nothing (sync, travel, wear, det, boost on/off, hole, leave, orders, paid) or opens a new scan session. A rate limit (429) waits once.
  const RETRY = new Set([0, 502, 503, 504, 546]), ONCE = new Set(['proof']);
  async function call(action, args = {}, k) {
    let j = null;
    for (let i = 0; ; i++) {
      let st = 0; j = null;
      try { const tok = await Site.token(), r = await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify({ action, args, key: k, v: VERSION }) }); st = r.status; j = await r.json().catch(() => null); } catch (e) { st = 0; j = null; }
      if (ONCE.has(action) || i >= 3 || !(RETRY.has(st) || (st === 429 && i === 0))) break;
      await new Promise(res => setTimeout(res, (st === 429 ? 2500 : [600, 1500, 3000][i]) * (0.8 + Math.random() * 0.4)));
    }
    if (window.UI) { if (j) UI.net.ok(); else UI.net.fail(); }   // no answer after the retries: the connection banner (new layout)
    if (j && j.view) apply(j.view, action === 'travel'); return j || { error: 'server' };
  }
  // The server's state goes into S; what carries no value (name, sound, language, news, favourites, cart) stays the browser's.
  function apply(v, keepWorld) {
    for (const k of ECO) if (k in v) S[k] = v[k]; S.stat = { ...S.stat, ...v.stat }; if (!keepWorld) S.world = v.world;
    v.w.forEach((x, i) => { const w = S.w[i] || (S.w[i] = newWorld()); w.own = x.own; w.seen = x.seen; w.slots = x.slots; w.solved = x.solved; w.ended = x.ended; });
    S.tal = v.tal.map(q => q && { w: q.w, k: q.k, c: q.c }); S.ids = v.ids; sess = v.sess; SV.quests = v.quests || null; if (v.energy && typeof v.energy === 'object') ECON.energy = { ...ECON.energy, ...v.energy };   /* the Energy costs shown on every action are the server's (C7) */ SV.blindCost = v.blindCost; SV.sell = v.sell; SV.scrapLeft = v.scrapLeft; if (!keepWorld && WD !== WORLDS[S.world]) enterWorld(S.world); else W = S.w[S.world];
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (typeof hudPaint === 'function' && ready()) hudPaint(); if (typeof questBadge === 'function' && ready()) questBadge();
    if (v.ecoNote && ready()) { let seen = ''; try { seen = localStorage.getItem('bh.eco2') || ''; } catch (e) { } if (!seen) { try { localStorage.setItem('bh.eco2', '1'); } catch (e) { } const n = v.ecoNote; setTimeout(() => toast(t('ecoNote', { s: num(n.scans) }).replace('{k}', n.refund ? t('ecoKeys', { g: num(n.refund) }) : '')), 1500); } }
  }
  const ready = () => !!document.getElementById('hud');
  const idOf = (w, k, c) => { const L = (S.ids[w] || {})[k] || []; const q = c == null ? L.slice().sort((a, b) => a[1] - b[1])[0] : L.find(x => x[1] === c); return q && q[0]; };
  const upLines = (up, l0) => [...(l0 != null && level() > l0 ? [t('coilUp', { coil: t('coils')[level() - 1] })] : []), ...(up || []).map(u => u.rank != null ? t('rankUp', { rank: t('ranks')[u.rank] }) : t('lvUp', { n: u.lv, e: u.energy || 0 }))];
  // targets as the field draws them: where, how deep, which metal; scrap is told apart only by a detector that can do it
  const targets = s => (s && s.t || []).filter(p => !p.m).map(p => ({ id: p.id, x: p.x, y: p.y, v: p.v, d: p.d, ...(p.s ? { j: 0, srvJ: 1 } : {}) }));
  function mythOf(s) { const p = s && s.t.find(q => q.m), r = p && typeof rumour === 'function' && rumour(); return p && r ? { myth: r.i, day: r.day, x: p.x, y: p.y, v: 98, id: p.id, d: p.d } : null; }

  const SVX = {
    bury(i) { const st = W.sites[i]; st.t = sess && sess.i === i ? targets(sess) : []; st.holes = []; F.fresh = !!(sess && sess.fresh); F.charm = !!(sess && sess.charm); },
    myth() { F.myth = mythOf(sess); },
    async enter(i) { const r = await call('enter', { i }); if (r.error) { toast(say(r.error) || t('netErr')); return; } SV.quiet = true; try { enter(i); } finally { SV.quiet = false; } },
    async scan(deep) {
      askScan(false); audio(); const r = await call('scan', { sess: sess && sess.id, deep: !!deep }, key());
      if (r.error) { if (r.error === 'noScans') { openShop('field'); toast(t('noScans', { n: perk().scans, h: clock() })); } else toast(say(r.error)); dashPaint(); return; }
      if (r.res.fresh) { SVX.bury(F.i); SVX.myth(); F.trail = []; F.heard = null; sizeField(); toast(t('fresh')); } if (r.res.thrift) toast(t('abThrift'));
      const secs = r.res.secs; F.charge = Math.max(0, F.charge) + secs; F.full = F.charge; if (deep) F.deep = Math.max(0, F.deep) + secs;
      tone(deep ? 196 : 262, 0, .5, .12, 'triangle'); tone(deep ? 392 : 523, .09, .6, .1, 'triangle'); if (deep) tone(784, .18, .7, .08, 'triangle'); buzz(20); dashPaint(); boostPaint(); $('ground').focus({ preventScroll: true });
    },
    async dig(n) {
      if (SVX.digging) return; SVX.digging = true; const r = await call('dig', { sess: sess && sess.id, t: n.p.id }, key()); SVX.digging = false;
      if (r.error) { if (r.error === 'tooDeep') toast(t('tooDeep', { coil: t('coils')[level() - 1] })); else if (r.error === 'needScan') toast(t('needScan')); else if (r.error === 'mythGone') { F.myth = null; toast(T.mythGone); } else toast(say(r.error)); return; }
      Object.assign(n.p, r.res.pit); n.ok = true; openPit(n);
    },
    async blind(i) {
      const r = await call('blind', { i }, key()); if (r.error) { toast(r.error === 'poorHP' ? t('digPoor', { n: (SV.blindCost || [])[i] || ECON.digCost }) : say(r.error)); return; }
      SV.quiet = true; try { enter(i); } finally { SV.quiet = false; } const q = r.res.pit, p = q.k != null ? { k: q.k, x: .5, y: .45, v: 80, seed: q.seed } : { j: q.j, x: .5, y: .45, v: 12, seed: q.seed }; askScan(false); noise(300, .25, .4); openPit({ p, d: 0, s: 1, ok: true }); D.blind = true;
    },
    hole(x, y) { if (sess) call('hole', { sess: sess.id, x, y }); },
    async kit() { const r = await call('kit', { sess: sess && sess.id }, key()); if (r.error) { toast(say(r.error)); return; } if (r.res.saved) toast(t('abKit')); kitOn(); kitPaint(); tool('brush'); tell2('kitOn', {}, 4); freePaint(); chord('uncommon'); },
    async finish() {
      // the server replays the dig from its log (dig.js) and decides the condition itself
      if (SVX.ending) return; SVX.ending = true; D.busy = true; const p = D.p, l0 = level(), r = await call('finish', { sess: sess && sess.id, dig: 2, log: D.log || [], c: D.cond }, key()); SVX.ending = false; D.on = false;
      if (r.error === 'tooFast') { setTimeout(() => SVX.finish(), 900); return; } if (r.error) { D.busy = false; toast(say(r.error)); show('field'); return; }
      const st = site(); if (st) { st.t = (st.t || []).filter(q => q !== p); st.holes.push([p.x, p.y, 1]); } if (F.heard === p) F.heard = null; dent(at(p), 1); const R = r.res;
      if (p.myth != null) { F.myth = null; if (R.late) { show('field'); toast(t('mLate', { n: t('someone') })); tone(140, 0, .6, .12, 'square'); return; } await Shared.refresh(); revealMyth(p.myth, true); return; }
      if (p.k != null) {
        if (R.end) { W.ended = true; ending(); return; } const up = upLines(R.up, l0), full = R.set && setsOf(S.world).find(q => q.id === R.set); if (full) up.unshift(t('setNow', { s: full.name, v: num(setWorth(S.world, full)) }));
        revealFind(p.k, R.c, up, R.dup, R.first, [D.hits ? t('whyHit', { n: D.hits, v: R.lossHit }) : '', R.lossPull ? t('whyPull', { v: R.lossPull }) : ''].filter(Boolean).join(' ') || t('whyClean'), R.xp); return;
      }
      revealJunk(p.j, upLines(R.up));
    },
    leave() { if (sess) call('leave'); },
    async boost(k) {
      const m = t('bst'), n = t('goods')[k][0], on1 = !using(k), r = await call('boost', { k, on: on1 }); if (r.error) { toast(say(r.error)); return; }
      tone(on1 ? 660 : 392, 0, .22, .08, 'triangle'); if (on1) tone(880, .08, .3, .06, 'triangle'); let msg = (on1 ? m.isOn : m.isOff).replace('{n}', n);
      if (k === 'fortune') { if (r.res.again) { SVX.bury(F.i); SVX.myth(); F.trail = []; F.heard = null; } else if (on1) msg = m.next.replace('{n}', n); lootPaint(); }
      dashPaint(); if (!$('which').hidden) askScan(true); toast(msg);
    },
    async det(id, then) { const r = await call('det', { id }); if (r.error) toast(say(r.error)); else if (then) then(); },
    async wear(kind, id, then) { const r = await call('wear', { kind, id }); if (r.error) toast(say(r.error)); else if (then) then(); },
    async mend(w, k, c, kit, prec) { const id = idOf(w, k, c); if (!id) return null; const r = await call('mend', { id, kit: !!kit, prec: !!prec }, key()); if (r.error) return r.error === 'poorHP' ? 0 : (toast(say(r.error)), null); return { n: r.res.n, to: r.res.to, up: upLines(r.res.up) }; },
    talSet(i, w, k) { const id = idOf(w, k, 100); if (!id) return false; return call('talSet', { slot: i, id }, key()).then(r => { if (r.error) toast(say(r.error)); openWork('tal'); }); },
    talDrop(i) { return call('talDrop', { slot: i }, key()).then(r => { if (r.error) toast(say(r.error)); if (view === 'work') openWork(); }); },
    async forge(w, k, prec) { const r = await call('forge', { w, k, prec: !!prec }, key()); if (r.error) { if (r.error === 'poorHP') return 0; toast(say(r.error)); return null; } return { c: r.res.c, fee: r.res.fee, up: upLines(r.res.up) }; },
    salvage(w, k) { const id = idOf(w, k); if (!id) return false; return call('salvage', { id }, key()).then(r => { if (r.error) toast(say(r.error)); if (view === 'me') openMe(); }); },
    async scrap(then) { const r = await call('scrap', {}, key()); if (r.error) { toast(r.error === 'scrapCap' ? T.scrapCap : say(r.error)); return; } chord('common'); toast(t('scrapGot', { v: r.res.scans })); if (then) then(); },
    async slot(w, i, again) { const r = await call('slot', { w, i }, key()); if (r.error) { toast(say(r.error)); return; } SV.ok = true; try { again(); } finally { SV.ok = false; } if (r.res.give) toast(t('iPaid')); },
    async prize(k, again) { const r = await call('prize', { k }, key()); if (r.error) { toast(say(r.error)); return; } SV.ok = true; try { again(); } finally { SV.ok = false; } },
    async travel(i, again) { const r = await call('travel', { w: i }); if (r.error) { toast(say(r.error)); return; } SV.ok = true; try { again(); } finally { SV.ok = false; } },
    async openKey(i) { const r = await call('openKey', { w: i }, key()); if (r.error) { toast(say(r.error)); return; } chord('legendary'); explorePaint(); toast(t('opened', { m: WORLDS[i].name[S.lang] })); },
    async stall(b) {
      const d = b.dataset; b.disabled = true; audio(); const r = d.roll ? await call('stallRoll', {}, key()) : await call('stallBuy', { id: d.stall }, key()); b.disabled = false;
      if (r.error) { toast(r.error === 'poorHP' ? t('poor') : say(r.error)); openMarket(); return; } if (d.roll) { chaChing(); openMarket(); toast(t('stRolled')); return; }
      chord(WORLDS[r.res.w].relics[r.res.k].r); openMarket(); toast(t('stGot', { n: WORLDS[r.res.w].relics[r.res.k][S.lang][0] }));
    },
    // the market in Hunt Points: the database checks ownership, holds bids in escrow and settles
    async market(d, id, sum, redo) {
      const k = key(), r = d.buy ? await Site.rpc('hp_buy', { p_lot: id, p_key: k }) : d.bid ? await Site.rpc('hp_bid', { p_lot: id, p_sum: sum, p_key: k }) : await Site.rpc('hp_drop', { p_lot: id }), x = r.data || {};
      await call('sync'); Shared.busy = null; await Shared.refresh(); redo();
      if (r.error) { toast(/guest/.test(r.error.message) ? T.guest : say(/too many/.test(r.error.message) ? 'slow' : /closed/.test(r.error.message) ? 'closed' : 'server')); return; }
      if (x.ok) { chaChing(); toast(d.bid ? t('bd').done.replace('{v}', num(sum)) : d.buy ? t('gotIt') : t('backLot', { l: '' })); return; }
      toast(x.why === 'high' ? T.high : t({ low: 'lowBid', gone: 'goneLot', own: 'yourLot', poor: 'poor', bids: 'goneLot' }[x.why] || 'netErr'));
    },
    async list(o) {
      const ids = o.myth ? [] : o.set ? o.items.map(k => { const L = ((S.ids[o.w] || {})[k] || []).slice().sort((a, b) => b[1] - a[1]); return L[0] && L[0][0]; }) : [idOf(o.w, o.items[0], o.c)];
      if (ids.some(x => !x)) { toast(T.notYours); return; }
      const r = await Site.rpc('hp_list', { p_ids: ids, p_myth: o.myth ? MYTHS[o.items[0]].id : null, p_fix: !!o.fix, p_start: o.start, p_ms: o.ms, p_set: o.set || '', p_key: key() });
      await call('sync'); Shared.busy = null; await Shared.refresh(); if (r.error || !r.data || !r.data.ok) { toast(r.error && /guest/.test(r.error.message || '') ? T.guest : r.error && /too far above/.test(r.error.message || '') ? T.high.replace('bid', 'price') : t('netErr')); return; } tell(`${t('listed')} ${names(o.w, o.items, o.myth)}.`); chaChing(); toast(t('listed'));
    },
    // Market news. On the timer: every 30 s, every 10 s while the market is open; the scheduler settles finished lots every minute,
    // so the page asks for settling only while the market is open. After the player's own bid or listing: at once.
    async settle(why) {
      const now = Date.now(), mk = typeof view !== 'undefined' && view === 'market'; if (why === 'tick' && now - lastLook < (mk ? 10e3 : 30e3)) return; lastLook = now;
      if (why !== 'tick' || (mk && now - lastLots >= 10e3)) { lastLots = now; await Site.rpc('hp_settle'); } const r = await Site.rpc('hp_me'); if (!r.data) return; const fresh = r.data.log.filter(q => q.at > lastLog && /sale|refund/.test(q.kind)); if (r.data.log[0]) lastLog = Math.max(lastLog, r.data.log[0].at);
      if (!fresh.length) return; await call('sync'); const news = fresh.map(q => q.kind === 'sale' ? t('soldLot', { v: num(q.d) }) : t('outbid')); news.forEach(tell); if (view === 'market' && $('ask').hidden) openMarket(); else hudPaint(); if (view !== 'pit') { toast(news.join(' ')); chaChing(); }
    },
    // Instant Sell, in Hunt Points: the game buys a piece into the Treasury Vault. The server decides whether it may and what it pays.
    sellable(w, k) { const s = SV.sell; if (!s || !s.on) return null; const L = ((S.ids[w] || {})[k] || []).filter(([id]) => s.p[id] != null).sort((a, b) => a[1] - b[1]); return L.length ? { id: L[0][0], c: L[0][1], p: s.p[L[0][0]], left: s.leftHP } : null; },
    async sell(w, k, then) {
      const q = SVX.sellable(w, k); if (!q) { toast(T.notSellable); return; } const name = `${WORLDS[w].relics[k][S.lang][0]} (${q.c}%)`;
      if (!confirm(T.sellAsk.replace('{n}', name).replace('{v}', num(q.p)))) return; const r = await call('sell', { ids: [q.id] }, key());
      if (r.error) { toast((T[r.error] || say(r.error)).replace('{n}', (SV.sell || {}).minLevel || 5)); return; } chaChing(); toast(T.sellOk.replace('{v}', num(r.res.hp))); tell(T.sellOk.replace('{v}', num(r.res.hp))); if (then) then(); else repaintNow();
    },
    // Quests (GDD v2.0 §8): the server counted the progress; claiming pays once, and only what the quest gives (never Gems).
    async qclaim(kind, id) {
      const l0 = level(), r = await call('qclaim', { kind, id }, key()); if (r.error) { toast(T[r.error] || say(r.error)); return null; }
      chord('rare'); const g = r.res.got || {}; toast(questGot(g)); for (const line of upLines(r.res.up, l0)) tell(line); return r.res;
    },
    async qroll(id) { const r = await call('qroll', { id }, key()); if (r.error) { toast(T[r.error] || say(r.error)); return null; } return r.res; },
    // The shop in Gems: the server checks the cart, takes the Gems and hands over the goods (core.mjs, A.shop).
    async buy(items, after) {
      const r = await call('shop', { items }, key()); if (r.error) { toast(T[r.error] || say(r.error)); return false; } chord('epic'); toast(T.payOk); if (after) after(); else repaintNow(); return true;
    },
    // A Gem pack bought in the app (store.js): the store's receipt goes to the server, which checks it with Apple or Google and adds the Gems once.
    async iap(p, quiet) {
      const r = await call('iap', p); if (r.error) { if (!quiet) toast(T[r.error] || say(r.error)); return { ok: false, error: r.error }; } repaintNow(); return { ok: true, gems: r.gems };
    }
  };
  const repaintNow = () => { if (view === 'shop') openShop(); else if (view === 'me') openMe(); else hudPaint(); };
  return {
    get on() { return on; }, T, call,
    // After sign-in: the server's state replaces whatever the browser had. false when the server cannot be used (the old way stays).
    async start(m) {
      if (!FN) return false; me = m; let r = await call('sync');
      if (r.error) { if (!['closed', 'server'].includes(r.error)) toast(say(r.error)); return false; }   // no game server yet: the old way goes on
      on = true; Object.assign(SV, SVX, { on: true, uid: m.id }); S.nick = m.name || S.nick; ECON.trade = true; ECON.pay = true; ECON.testMarket = false;
      lastLog = Date.now(); if (typeof Store !== 'undefined') Store.init(); return true;
    },
    stop() { on = false; SV.on = false; sess = null; }
  };
})();
