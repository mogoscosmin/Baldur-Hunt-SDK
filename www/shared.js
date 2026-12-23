// The shared part of the world, on the public website: who holds which mythic relic, and the auction house.
// Same members as in the version inside Claude, but the answers come from the site's own database (supabase/schema.sql).
const Shared = {
  state: 'wait',        // wait, live (signed in), read (visitor), off
  claims: {}, market: {}, marketReady: false, uid: null, listeners: [], traders: [], first: true, busy: null, fails: 0,
  onChange(f) { this.listeners.push(f); }, onMarket(f) { this.traders.push(f); }, tell(news) { for (const f of this.listeners) f(news); },
  async init() { await Site.start(); this.refresh(); setInterval(() => { if (!document.hidden) this.refresh(); }, 12000); addEventListener('visibilitychange', () => { if (!document.hidden) this.refresh(); }); },
  who(id) { this.uid = id; this.state = id ? 'live' : 'read'; if (!id) this.marketReady = false; this.tell([]); return this.refresh(); },
  refresh() { return this.busy ||= this.load().finally(() => { this.busy = null; }); },
  async load() {
    const uid = this.uid, { data, error } = await Site.rpc('world'); if (uid !== this.uid) return; if (error || !data) { if (++this.fails > 2 && this.state !== 'off') { this.state = 'off'; this.tell([]); } return; }
    Site.flags(data.ways); this.fails = 0; const skew = Date.now() - data.now, m = {}, now = {}, news = [], was = this.state; for (const [id, v] of Object.entries(data.lots)) { const q = this.clean({ ...v, at: v.at + skew, end: v.end + skew }); if (q) m[id] = q; }
    for (const [id, v] of Object.entries(data.myths)) if (v && typeof v.uid === 'string' && Number.isFinite(v.day)) { now[id] = v; if (!this.first && !this.claims[id] && v.uid !== this.uid) news.push(id); }
    const same = JSON.stringify([now, Object.keys(now).length]) === JSON.stringify([this.claims, Object.keys(this.claims).length]), lots = JSON.stringify(m) !== JSON.stringify(this.market) || !this.marketReady; this.claims = now; this.market = m; this.first = false; this.state = this.uid ? 'live' : 'read'; this.marketReady = !!this.uid;
    if (!same || was !== this.state) this.tell(news); if (lots) for (const f of this.traders) f();
  },
  async ask(fn, args, bad) { const { data, error } = await Site.rpc(fn, args); if (error) return bad; this.busy = null; await this.refresh(); return data; },
  async claim(id, day, name) { if (this.state !== 'live') return { ok: false, error: true }; return this.ask('claim_myth', { p_id: id, p_day: day, p_name: String(name || '') }, { ok: false, error: true }); },
  sign(id, name) { return this.ask('sign_myth', { p_id: id, p_name: String(name) }, false); },
  pass(id, name, lot) { return this.ask('pass_myth', { p_id: id, p_lot: lot, p_name: String(name || '') }, false); },
  // Lots come from other people, so take only what has the right shape.
  clean(v) {
    if (!v || typeof v.uid !== 'string' || !Array.isArray(v.items) || !v.items.length || v.items.length > 5) return null; const n = (x, d = 0) => Number.isFinite(x) && x >= 0 ? Math.floor(x) : d, w = n(v.w, -1), wd = WORLDS[w]; if (!wd || wd.soon) return null;
    const items = v.items.map(q => [n(q && q.k, -1), Math.min(100, n(q && q.c, 50))]), myth = !!v.myth; if (myth ? items.length > 1 || !MYTHS[items[0][0]] : items.some(([k]) => !wd.relics[k] || wd.relics[k].r === 'original')) return null;
    return { uid: v.uid, name: String(v.name || '').slice(0, 24), w, items, myth, set: String(v.set || '').slice(0, 8), fix: !!v.fix, start: Math.max(1, n(v.start, 1)), now: n(v.now), at: n(v.at), end: n(v.end), bid: n(v.bid), bidder: String(v.bidder || ''), bname: String(v.bname || '').slice(0, 24), done: !!v.done, paid: !!v.paid, got: !!v.got };
  },
  minBid: v => v.bid ? Math.max(v.bid + 1, Math.ceil(v.bid * 1.05)) : v.start,
  async list(lot) { if (this.state !== 'live') return false; return !!await this.ask('list_lot', { p: { name: lot.name, w: lot.w, items: lot.items.map(([k, c]) => ({ k, c })), set: lot.set || '', myth: !!lot.myth, mid: lot.myth ? MYTHS[lot.items[0][0]].id : '', fix: !!lot.fix, start: lot.start, now: lot.now || 0, ms: lot.ms } }, false); },
  bid(id, sum, name) { return this.ask('bid_lot', { p_id: id, p_sum: sum, p_name: String(name || '') }, 'net'); },
  buy(id, name) { return this.ask('buy_lot', { p_id: id, p_name: String(name || '') }, 'net'); },
  mark(id, patch) { return this.ask('mark_lot', { p_id: id, p_what: patch.paid ? 'paid' : 'got' }, 'net'); },
  drop(id) { return this.ask('drop_lot', { p_id: id }, 'net'); }, testBuy(id) { return this.ask('test_buy', { p_id: id }, 'net'); }
};
