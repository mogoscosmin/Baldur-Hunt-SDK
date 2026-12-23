// Accounts on the website and in the apps: signing in, keeping the progress in the account. In the apps a guest account is made at the first start.
// The game itself does not know about any of this. It only calls Site when it exists.
const SITE_TX = {
  en: { in: 'Sign in', title: 'Your account', line: 'With an account your progress is kept and follows you to any device. You can also trade with other players and keep mythic relics. The demo does not move into the account.', email: 'Your email address', send: 'Send me a code', sent: 'We sent a message to {e}. Type the code from it, or press its link.', code: 'Code from the email', go: 'Continue', other: 'Use another address', google: 'Continue with Google', law: ['Legal texts', [['terms', 'Terms & Conditions'], ['rules', 'Player Rules'], ['privacy', 'Privacy Policy'], ['cookies', 'Cookies'], ['token', 'Risk Notice'], ['marks', 'Trademarks & Copyright'], ['notice', 'Legal Notice & Contact']]], gAdd: 'Connect Google', gOn: 'Google is connected. It opens this same account now.', gTaken: 'That Google account already has progress of its own, so it was not connected.', gNo: 'Signing in with Google did not finish: {w}', gStop: 'it was cancelled.', gSide: 'a setting on our side is wrong. Please try again later, or sign in another way.', gLate: 'it took too long. Try again.', wal: 'With a Solana wallet', walIn: 'Continue with {w}', noWal: 'No wallet was found in this browser.', get: 'Get one:', openIn: 'Open the game inside your wallet app:', agree: 'By signing in you accept the <a href="terms.html" target="_blank">Terms</a> and the <a href="privacy.html" target="_blank">Privacy Policy</a>.', state: 'I want to sign in to Baldur Hunt.', join: 'I want to add this wallet to my Baldur Hunt account.',
    adm: 'Administrator page', guest: 'You play without an account. Your progress is only in this browser.', guestB: 'Sign in and keep it', gst: 'You play as a guest. Your progress is kept on the game server, but only this phone can open it. Save it with your email to keep it on any phone or on the website, and to trade on the market.', gstB: 'Save my progress', svT: 'Save your progress', svL: 'Type your email address. We send you a code (or a link). After that you can sign in with this email on any phone or on the website.', svSent: 'We sent an email to {e}. Type the code from it, or open its link and then press Done.', svDone: 'Done', svNot: 'Not confirmed yet. Open the email, then try again.', svOk: 'Your progress is saved with {e}.', svOff: 'Saving with an email address opens soon. Until then your progress stays safe on this phone.', acc: 'Account', saved: 'Progress saved in your account.', saving: 'Saving...', wait: 'Not saved in the account yet: no connection. It is safe in this browser and will be sent.', ways: 'You sign in with', way: { email: 'email', google: 'Google', web3: 'wallet' }, out: 'Sign out', del: 'Delete account', delSure: 'This deletes your account and all progress in it for good. Type DELETE to confirm.', delWord: 'DELETE', delGo: 'Delete for good', gone: 'Your account has been deleted.', bye: 'You signed out. Your progress is in your account.', hi: 'Signed in. Your progress is now kept in your account.', hiDemo: 'Signed in. Your account has its own hunt: the demo stays behind.', never: 'Cancel',
    pick: 'Which progress do you keep?', pickL: 'Your account and this browser hold different progress. The one you do not choose is lost.', cloud: 'From the account', here: 'From this browser', sum: 'Level {l}, {r} different relics', at: 'Saved {t}', keep: 'Keep it', newV: 'A new version of the game is ready. Your progress stays.', newB: 'Load it', ver: 'Version of {t}.',
    myW: 'Your Solana wallet', wNone: 'Connect your wallet to see your $BALDUR. Nothing is paid: you only sign a message.', wAdd: 'Connect a wallet', wOff: 'Disconnect', wOn: 'Wallet connected.', wGone: 'Wallet disconnected.', wOnly: 'The wallet is your only way in, so disconnecting signs you out. Your progress stays in your account.', wTaken: 'This wallet already has an account with its own progress. Sign in with it instead.', wTok: '$BALDUR in your wallet', wSoon: 'The balance in the game is not linked to the tokens in your wallet, and has no cash value.', copy: 'Copy the address', copied: 'Address copied.', wWords: ['Your wallet', 'Your $BALDUR and SOL, read straight from the Solana network.'],
    err: { net: 'The server does not answer. Try again in a moment.', code: 'The code is wrong or has expired. Ask for a new one.', many: 'Too many tries. Wait a minute, then try again.', mail: 'We could not send the email. Check the address or sign in another way.', no: 'You closed the wallet window, so nothing changed.', wal: 'The wallet did not sign the message.', srv: 'The server did not accept the sign-in.' } }
};
for (const [L, F] of [['en', { 1: 'Yes. The website has the whole game, and the Android and iOS apps too. Sign in with the same account everywhere: progress, relics and Gems are the same.', 5: 'In your account, if you sign in: it follows you on any device. Without an account it stays only in this browser.', n: 'Android and iOS apps, with Gem packs', d: 'Accounts and sign-in with Google, Apple or email', w: 'Everything that comes in and goes out, in Gems.' }]]) {
  const A = TEXT[L].about, Q = A.faq[1]; Q[1][1] = F[1]; Q[5][1] = F[5]; A.road[1][1][1][1] = F.n; A.road[1][0][1].push(F.d); TEXT[L].walletLine = F.w;
}
Object.assign(TEXT.en, { aRead: 'You are visiting. Sign in to buy, sell and bid.', mRead: 'Sign in to be able to keep a mythic relic.' }); 

/* ---------- wallets: found through the Wallet Standard, which Phantom, Solflare, Backpack and the others follow ---------- */
const refused = e => /reject|cancel|denied|declin|closed|4001/i.test(`${e && (e.message || e)} ${e && e.code || ''}`);
const Wallets = (() => {
  const list = []; const ok = w => w && w.features && w.features['standard:connect'] && (w.features['solana:signIn'] || w.features['solana:signMessage']) && (w.chains || []).some(c => String(c).startsWith('solana:')), api = Object.freeze({ register(...ws) { for (const w of ws) if (ok(w) && !list.some(q => q.name === w.name)) list.push(w); return () => { for (const w of ws) { const i = list.indexOf(w); if (i >= 0) list.splice(i, 1); } }; } });
  addEventListener('wallet-standard:register-wallet', e => { try { e.detail(api); } catch (_) { } }); try { dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: api })); } catch (_) { }
  return {
    // Tells the wallets to forget this site. The game itself keeps no access to them.
    off() { for (const w of list) { const d = w.features['standard:disconnect']; if (d && w.accounts && w.accounts.length) Promise.resolve(d.disconnect()).catch(() => { }); } },
    // A payment: the wallet that holds the player's own address signs and sends the transaction the game built. Nothing else is ever asked of it.
    async send(addr, tx, cluster) {
      const can = w => w.features['solana:signAndSendTransaction'] || w.features['solana:signTransaction'], has = w => (w.accounts || []).some(a => a.address === addr); let w = list.find(q => can(q) && has(q));
      if (!w) for (const q of list.filter(can)) { try { await q.features['standard:connect'].connect(); } catch (e) { if (refused(e)) throw e; continue; } if (has(q)) { w = q; break; } }
      if (!w) throw new Error(`open the wallet ${addr.slice(0, 4)}…${addr.slice(-4)} in this browser`); const account = w.accounts.find(a => a.address === addr), chain = 'solana:' + cluster, F = w.features;
      if (F['solana:signAndSendTransaction']) { const r = await F['solana:signAndSendTransaction'].signAndSendTransaction({ account, transaction: tx, chain }), o = Array.isArray(r) ? r[0] : r; return { sig: o.signature instanceof Uint8Array ? o.signature : Uint8Array.from(Object.values(o.signature)) }; }
      const r = await F['solana:signTransaction'].signTransaction({ account, transaction: tx, chain }), o = Array.isArray(r) ? r[0] : r; return { signed: o.signedTransaction instanceof Uint8Array ? o.signedTransaction : Uint8Array.from(Object.values(o.signedTransaction)) };
    },
    all: () => list.map(w => ({ name: String(w.name).slice(0, 30), icon: /^data:image\/(svg\+xml|png|webp|gif|jpeg);/.test(w.icon) ? w.icon : '', w })),
    // Gets a signed "Sign in with Solana" message from a wallet. The one-step signIn comes first, as the wallets ask for; connect and signMessage are kept for those without it, or when it breaks.
    async sign(w, statement, nonce) {
      const F = w.features, host = location.host, uri = location.origin + '/', at = new Date().toISOString(), raw = v => v instanceof Uint8Array ? v : Uint8Array.from(v && typeof v.length !== 'number' ? Object.values(v) : v || []), text = v => typeof v === 'string' ? v : new TextDecoder().decode(raw(v)), full = o => { if (!o.message || o.signature.length !== 64) throw new Error('empty signature'); return o; };
      const ways = [F['solana:signIn'] && (async () => { const r = await F['solana:signIn'].signIn({ domain: host, uri, version: '1', statement, issuedAt: at, ...(nonce ? { nonce } : {}) }), o = Array.isArray(r) ? r[0] : r; return full({ message: text(o.signedMessage), signature: raw(o.signature) }); }),
        F['solana:signMessage'] && (async () => {
          const r = await F['standard:connect'].connect(), A = r && r.accounts && r.accounts.length ? r.accounts : w.accounts, a = A.find(q => (q.chains || []).some(c => String(c).startsWith('solana:'))) || A[0]; if (!a) throw new Error('no Solana account');
          const message = [`${host} wants you to sign in with your Solana account:`, a.address, '', statement, '', 'Version: 1', `URI: ${uri}`, `Issued At: ${at}`, ...(nonce ? [`Nonce: ${nonce}`] : [])].join('\n'), q = await F['solana:signMessage'].signMessage({ account: a, message: new TextEncoder().encode(message) }), o = Array.isArray(q) ? q[0] : q; return full({ message, signature: raw(o.signature) });
        })].filter(Boolean);
      let last; for (const go of ways) try { return await go(); } catch (e) { console.warn('wallet', w.name, e); last = e; if (refused(e)) break; } throw Object.assign(new Error(String(last && last.message || last || '')), { code: last && last.code, wallet: String(w.name).slice(0, 30) });
    }
  };
})();

const Site = (() => {
  const C = window.BALDUR_SITE || {}, OWN = 'baldur-owner', x = k => SITE_TX[S.lang][k], fil = (s, o) => { for (const k in o) s = s.replaceAll(`{${k}}`, o[k]); return s; };
  // Coming back from Google the address carries the answer. If an open account asked for it (Connect Google), the answer belongs to a session of its own.
  const gWhy = r => { r = String(r || ''); for (let i = 0; i < 2 && /%[0-9A-F]{2}/i.test(r); i++) try { r = decodeURIComponent(r.replace(/\+/g, ' ')); } catch (e) { break; } return /exchange external code|invalid_client|server_error/i.test(r) ? 'side' : r.replace(/:\s*\S+$/, '').slice(0, 160); };
  const back = new URLSearchParams(location.hash.slice(1) || location.search), came = back.has('code') || back.has('access_token') || back.has('error') || back.has('error_description'), GJ = 'baldur-google', gBad = came && !back.has('access_token') && !back.has('code') ? (back.get('error') === 'access_denied' ? 'stop' : gWhy(back.get('error_description') || back.get('error'))) : '';
  let gJoin = null; try { const q = JSON.parse(sessionStorage.getItem(GJ)); sessionStorage.removeItem(GJ); if (came && q && Date.now() - q.at < 6e5) gJoin = q.code; } catch (e) { }
  // Just back from signing in with Google: if that is the administrator's account (the server says so), it goes straight to admin.html.
  let cameIn = came && !gJoin && (back.has('access_token') || back.has('code'));
  // Google refuses to open inside the small browsers of other apps, so there the button is not shown.
  const inApp = /; wv\)/.test(navigator.userAgent) || /iPhone|iPad/.test(navigator.userAgent) && !/Safari\//.test(navigator.userAgent), byGoogle = () => C.google && !inApp;
  const toGoogle = () => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
  // The second session (Connect Google to an open account) keeps its session in memory only, but reads the code verifier the main client wrote before going to Google.
  const mem = {}, linkStore = { getItem: k => k.endsWith('-code-verifier') ? localStorage.getItem('baldur-auth-code-verifier') : mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { if (k.endsWith('-code-verifier')) localStorage.removeItem('baldur-auth-code-verifier'); delete mem[k]; } };
  // In the apps the sign-in is kept in the phone's own app storage (Capacitor Preferences), not in the web view's storage, which the system may clear:
  // a guest account has nothing else to come back with.
  const NP = window.APP && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences, appStore = NP ? { getItem: async k => (await NP.get({ key: k })).value, setItem: (k, v) => NP.set({ key: k, value: v }), removeItem: k => NP.remove({ key: k }) } : null;
  const make = o => supabase.createClient(C.url, C.key, { auth: { flowType: 'pkce', ...o } }), sb = C.url && C.key ? make({ storageKey: 'baldur-auth', detectSessionInUrl: !gJoin && !NP, ...(appStore ? { storage: appStore } : {}) }) : null, gTwo = sb && gJoin ? make({ storageKey: 'baldur-link', storage: linkStore, autoRefreshToken: false, detectSessionInUrl: true }) : null;
  let me = null, rev = 0, on = 'guest', timer = 0, first = 0, putting = null, ready = false, asking = false, mail = '', token = null;   // on: guest, enter, saved, saving, wait
  const owner = () => { try { return JSON.parse(localStorage.getItem(OWN)) || {}; } catch (e) { return {}; } }, own = o => { try { o ? localStorage.setItem(OWN, JSON.stringify(o)) : localStorage.removeItem(OWN); } catch (e) { } };
  const rpc = async (fn, args, c = sb) => { if (!c) return { error: { message: 'no server' } }; try { return await c.rpc(fn, args); } catch (e) { return { error: { message: String(e.message || e) } }; } };
  const played = s => (s.xp || 0) > 0 || (s.stat && s.stat.digs > 0) || (s.log || []).length > 1 || s.w.some(w => Object.keys(w.seen).length), hud = () => { if (ready) hudPaint(); const e = $('sState'); if (e) e.textContent = stateText(); };
  const canon = o => o && typeof o === 'object' ? Array.isArray(o) ? `[${o.map(canon)}]` : `{${Object.keys(o).sort().map(k => k + ':' + canon(o[k]))}}` : JSON.stringify(o) ?? 'null';   // the database does not keep the order of the keys
  const stateText = () => x({ saved: 'saved', saving: 'saving', wait: 'wait', enter: 'saving' }[on] || 'guest'), short = a => `${a.slice(0, 4)}…${a.slice(-4)}`;
  const setOn = v => { if (on !== v) { on = v; hud(); } };

  /* progress */
  function adopt(s) { S = upgrade(s.data); rev = s.rev; own({ id: me.id, rev, dirty: false }); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } redraw(); }
  function redraw() { sel = -1; F.i = -1; F.charge = F.deep = 0; D.on = false; hum(0); enterWorld(S.world); homeLang = ''; MAP.build(WD); if (view === 'site') show('site'); else if (/field|pit|reveal|map/.test(view)) openGame(); else repaint(); }
  function put(force) {
    // with the game server the browser uploads nothing: any old "unsaved" mark from before is dropped, so sign-out and linking never wait for it
    if (typeof SRV !== 'undefined' && SRV.on) { clearTimeout(timer); timer = first = 0; if (me) own({ id: me.id, rev, dirty: false }); setOn('saved'); return Promise.resolve(); }
    if (!me || asking) return; clearTimeout(timer); timer = first = 0; if (putting) return putting.then(() => owner().dirty && put(force)); setOn('saving'); own({ id: me.id, rev, dirty: true }); const who = me.id;
    return putting = rpc('put_save', { p_data: S, p_rev: rev, p_force: !!force }).then(async ({ data, error }) => { putting = null; if (!me || me.id !== who) return; if (error) { own({ id: who, rev, dirty: true }); setOn('wait'); if (!/kept by the game server/.test(error.message || '')) timer = setTimeout(put, 12000); return; } if (data.ok) { rev = data.rev; own({ id: who, rev, dirty: !!timer }); setOn(timer ? 'saving' : 'saved'); return; } await choose(data.save); });
  }
  let prefT = 0; const prefs = () => { clearTimeout(prefT); prefT = setTimeout(() => rpc('set_prefs', { p: { nick: S.nick || '', sound: !!S.sound } }).then(({ error }) => setOn(error ? 'wait' : 'saved')), 1500); setOn('saving'); };
  function dirty() { if (typeof SRV !== 'undefined' && SRV.on) { if (me) prefs(); return; } if (!me || asking) return; own({ id: me.id, rev, dirty: true }); const now = Date.now(); first ||= now; clearTimeout(timer); timer = setTimeout(put, Math.max(0, Math.min(2500, first + 10000 - now))); if (on === 'saved') setOn('saving'); }
  const sums = s => fil(x('sum'), { l: lvOf(s.xp || 0), r: s.w.reduce((a, w) => a + Object.keys(w.seen).length, 0) });
  function choose(save) {
    asking = true; return new Promise(done => {
      const box = $('ask'), draw = () => { box.onclick = null; box.innerHTML = `<div id="login" class="fr"><h2>${x('pick')}</h2><p>${x('pickL')}</p><div class="two2 pk2">${[['cloud', upgrade(save.data), fil(x('at'), { t: ago(save.at) })], ['here', S, '']].map(([k, s, a]) => `<div class="card"><h3>${x(k)}</h3><p>${sums(s)}</p><p class="q2">${a}</p><button class="b" data-pick="${k}">${x('keep')}</button></div>`).join('')}</div></div>`; box.hidden = false; };
      const hold = setInterval(() => { if (box.hidden || !box.querySelector('[data-pick]')) { draw(); wire(); } }, 400), wire = () => { for (const b of box.querySelectorAll('[data-pick]')) b.onclick = async () => { clearInterval(hold); box.hidden = true; asking = false; if (b.dataset.pick === 'cloud') { adopt(save); setOn('saved'); } else { rev = save.rev; await put(true); } done(); }; }; draw(); wire();
    });
  }
  async function enter(session) {
    if (token === session.user.id) return; token = session.user.id; setOn('enter'); const { data, error } = await rpc('hello'); if (token !== session.user.id) return; if (error) { token = null; setOn('guest'); if (!/JWT|401|sign in/i.test(error.message)) toast(x('err').net); setTimeout(async () => { const q = await sb.auth.getSession(); if (q.data.session && !me) enter(q.data.session); }, 15000); return; }
    me = data; me.anon = !!session.user.is_anonymous; const o = owner(), mine = o.id === me.id, s = data.save, fresh1 = !mine; if ($('login')) $('ask').hidden = true;
    const demo = !o.id && played(S); if (!mine) { S = { ...fresh(), lang: S.lang, sound: S.sound }; enterWorld(0); }   // a visitor's demo, or another account's progress, never goes into this account
    Chain.sign(true, me.wallet);
    // the game server keeps the progress: the browser only shows it (srv.js). The old upload of the whole save stays only for when the server cannot be used.
    if (typeof SRV !== 'undefined' && await SRV.start(me)) { if (token !== session.user.id) return; redraw(); setOn('saved'); }
    else if (!s) { rev = 0; await put(); redraw(); } else if (mine && o.rev === s.rev) { rev = s.rev; if (o.dirty) await put(); else setOn('saved'); } else if (mine && o.dirty && played(S) && canon(S) !== canon(s.data)) await choose(s); else { adopt(s); setOn('saved'); }
    Chain.paint(); await Shared.who(me.oid || me.id); hud(); if (/^(me|wallet|market|hall)$/.test(view)) repaint(); if (fresh1) toast(x(demo ? 'hiDemo' : 'hi'));
    const adm = await rpc('am_admin'), go = cameIn; cameIn = false; if (!me || token !== session.user.id) return; me.admin = adm.data === true; if (me.admin && go) { if (owner().dirty || putting) await put(); location.replace('admin.html'); return; } if (me.admin && view === 'me') repaint();
  }
  async function leave(msg, wipe = true) { if (typeof SRV !== 'undefined' && SRV.on) { SRV.stop(); try { localStorage.removeItem(KEY); } catch (e) { } location.reload(); return; } me = null; token = null; rev = 0; clearTimeout(timer); timer = first = 0; own(null); on = 'guest'; if (wipe) { S = { ...fresh(), lang: S.lang, sound: S.sound }; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } redraw(); } Chain.sign(false); hud(); await Shared.who(null); hud(); if (msg) toast(msg); }
  async function start() {
    ready = true; Chain.paint(); hud(); if (!sb) return; askWays(); if (gTwo && !gBad) await endGoogle(); sb.auth.onAuthStateChange((ev, s) => { setTimeout(() => { if (s && s.user) enter(s); else if (ev === 'SIGNED_OUT' && me) leave(); }, 0); }); const s0 = await sb.auth.getSession(); if (came) history.replaceState(null, '', location.pathname);
    // In the Android and iOS apps the game starts at once: a guest account is made on the first start, so purchases and progress are kept on the server. It can be linked to Google, Apple or email later (Profile, Account).
    if (window.APP && !s0.data.session) { try { const { error } = await sb.auth.signInAnonymously({ options: { captchaToken: await captcha() } }); if (error) console.warn('guest', error.message); } catch (e) { console.warn('guest', e); } } if (gBad) { const m = fil(x('gNo'), { w: gBad === 'stop' ? x('gStop') : gBad === 'side' ? x('gSide') : gBad }); s0.data.session ? toast(m) : open('', esc(m)); }
    addEventListener('visibilitychange', () => { if (document.hidden && me && owner().dirty) put(); }); addEventListener('online', () => { if (me && owner().dirty) put(); });
  }

  /* signing in */
  // What the wallet or the server itself said goes along with our own words: without it nobody can tell what went wrong.
  const told = (who, e) => { const m = String(e && e.message || '').replace(/\s+/g, ' ').trim().slice(0, 140), c = e && e.code ? ` (${String(e.code).slice(0, 40)})` : ''; return m || c ? ` ${who}: “${m || '-'}”${c}` : ''; };
  const why = e => { const m = String(e && (e.message || e)), c = String(e && e.code || ''); if (e && e.wallet) return refused(e) ? x('err').no : x('err').wal + told(e.wallet, e); const k = /rate|too many|429/i.test(m + c) || e && e.status === 429 ? 'many' : /expired|invalid.*(otp|token)|otp/i.test(m + c) ? 'code' : /email|smtp/i.test(m + c) ? 'mail' : /fetch|network/i.test(m) ? 'net' : 'srv'; return x('err')[k] + (k === 'srv' ? told('Server', e) : ''); };
  const phone = () => /android|iphone|ipad/i.test(navigator.userAgent), here = () => location.origin + '/';
  function walletRows() {
    const L = Wallets.all(), u = encodeURIComponent(here()); if (L.length) return L.map((w, i) => `<button class="b" data-w="${i}">${w.icon ? `<img src="${esc(w.icon)}" alt="">` : ic('wallet')}${fil(x('walIn'), { w: esc(w.name) })}</button>`).join('');
    return phone() ? `<p class="q2">${x('openIn')}</p><div class="row"><a class="b" href="https://phantom.app/ul/browse/${u}?ref=${u}">Phantom</a><a class="b" href="https://solflare.com/ul/v1/browse/${u}?ref=${u}">Solflare</a></div>` : `<p class="q2">${x('noWal')} ${x('get')} <a href="https://phantom.com/download" target="_blank" rel="noopener">Phantom</a>, <a href="https://solflare.com/download" target="_blank" rel="noopener">Solflare</a></p>`;
  }
  function open(step = '', msg = '') {
    if (me && step !== 'join') { openMe(); return; } const box = $('ask'), join = step === 'join';
    box.innerHTML = `<div id="login" class="fr"><button class="xb" id="oX" aria-label="${x('never')}">${ic('x')}</button><h2>${join ? x('wAdd') : x('title')}</h2><p>${join ? x('wNone') : x('line')}</p><p class="note" role="alert" id="lErr">${msg}</p>
    ${join ? '' : `${byGoogle() ? `<button class="b" id="lG">${ic('user')}${x('google')}</button>` : ''}${C.email ? step === 'code' ? `<form id="lC"><p>${fil(x('sent'), { e: esc(mail) })}</p><label for="lCode">${x('code')}</label><input class="in" id="lCode" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required><div class="row"><button class="g">${x('go')}</button><button type="button" class="lnk" id="lO">${x('other')}</button></div></form>` : `<form id="lE"><label for="lMail">${x('email')}</label><input class="in" id="lMail" type="email" autocomplete="email" maxlength="200" value="${esc(mail)}" required><button class="g">${x('send')}</button></form>` : ''}`}
    ${C.wallet ? `${join || !(byGoogle() || C.email) ? '' : `<h3>${x('wal')}</h3>`}<div class="wls">${walletRows()}</div>` : ''}${join ? '' : `<p class="q2 agr">${x('agree')}</p>`}</div>`; box.hidden = false; const err = m => { if ($('lErr')) $('lErr').textContent = m; };
    box.onclick = async e => {
      const b = e.target.closest('button'); if (!b) { if (e.target === box) box.hidden = true; return; } if (b.id === 'oX') box.hidden = true; if (b.id === 'lO') open(); if (b.id === 'lG') { const { error } = await toGoogle(); if (error) err(why(error)); }
      if (b.dataset.w != null) { const w = Wallets.all()[+b.dataset.w]; if (!w) return; err(''); b.disabled = true; try { join ? await addWallet(w.w) : await useWallet(w.w); } catch (q) { err(q.said || why(q)); } if (b.isConnected) b.disabled = false; }
    };
    if ($('lE')) $('lE').onsubmit = async e => { e.preventDefault(); const b = e.submitter || $('lE').querySelector('.g'); mail = $('lMail').value.trim(); b.disabled = true; const captchaToken = await captcha().catch(() => undefined), { error } = await sb.auth.signInWithOtp({ email: mail, options: { emailRedirectTo: location.origin + location.pathname, ...(captchaToken ? { captchaToken } : {}) } }); b.disabled = false; error ? err(why(error.code ? error : { message: 'email ' + error.message, status: error.status })) : open('code'); };
    if ($('lC')) { $('lCode').focus(); $('lC').onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.verifyOtp({ email: mail, token: $('lCode').value.replace(/\s/g, ''), type: 'email' }); if (error) err(why(error)); }; }
  }
  // A guest account (made by the app at the first start) gets an email address: the same account, same progress, now with a way to sign in anywhere.
  function keep(step = '', msg = '') {
    const box = $('ask'), err = m => { if ($('lErr')) $('lErr').textContent = m; };
    box.innerHTML = `<div id="login" class="fr"><button class="xb" id="oX" aria-label="${x('never')}">${ic('x')}</button><h2>${x('svT')}</h2><p>${x('svL')}</p><p class="note" role="alert" id="lErr">${msg}</p>
    ${step === 'code' ? `<form id="kC"><p>${fil(x('svSent'), { e: esc(mail) })}</p><label for="lCode">${x('code')}</label><input class="in" id="lCode" inputmode="numeric" autocomplete="one-time-code" maxlength="10"><div class="row"><button class="g">${x('go')}</button><button type="button" class="b" id="kD">${x('svDone')}</button><button type="button" class="lnk" id="lO">${x('other')}</button></div></form>` : `<form id="kE"><label for="lMail">${x('email')}</label><input class="in" id="lMail" type="email" autocomplete="email" maxlength="200" value="${esc(mail)}" required><button class="g">${x('send')}</button></form>`}<p class="q2 agr">${x('agree')}</p></div>`;
    box.hidden = false;
    const after = async () => { const u = (await sb.auth.getUser()).data.user; if (u && !u.is_anonymous) { const { data } = await rpc('hello'); me.anon = false; me.ways = data && data.ways && data.ways.length ? data.ways : ['email']; box.hidden = true; toast(fil(x('svOk'), { e: esc(mail) })); if (/^(me)$/.test(view)) repaint(); return true; } return false; };
    box.onclick = async e => { const b = e.target.closest('button'); if (!b) { if (e.target === box) box.hidden = true; return; } if (b.id === 'oX') box.hidden = true; if (b.id === 'lO') keep(); if (b.id === 'kD') { b.disabled = true; await sb.auth.refreshSession(); if (!(await after())) err(x('svNot')); b.disabled = false; } };
    if ($('kE')) $('kE').onsubmit = async e => { e.preventDefault(); const b = $('kE').querySelector('.g'); mail = $('lMail').value.trim(); b.disabled = true; const { error } = await sb.auth.updateUser({ email: mail }, { emailRedirectTo: C.site || location.origin }); b.disabled = false; error ? err(why(error)) : keep('code'); };
    if ($('kC')) $('kC').onsubmit = async e => { e.preventDefault(); const c = $('lCode').value.replace(/\s/g, ''); if (!c) return; const { error } = await sb.auth.verifyOtp({ email: mail, token: c, type: 'email_change' }); if (error) { err(why(error)); return; } await sb.auth.refreshSession(); if (!(await after())) err(x('svNot')); };
  }
  let tsReady = null; const captcha = async () => { if (!C.turnstile || !window.fetch) return undefined; tsReady ||= new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
    await tsReady; return new Promise((ok, no) => { const d = document.createElement('div'); d.className = 'ts'; (document.getElementById('login') || document.body).appendChild(d); window.turnstile.render(d, { sitekey: C.turnstile, callback: t => { ok(t); setTimeout(() => d.remove(), 500); }, 'error-callback': () => { d.remove(); no(new Error('captcha')); } }); }); };
  // A wallet sign-in carries a nonce from the server; the signed message then proves the wallet to the game server once for this session.
  let pending = null; const b58 = u => Sol.b58enc(u instanceof Uint8Array ? u : Uint8Array.from(u));
  const proveWith = async (client, o) => { const q = await client.auth.getSession(), tok = q.data.session && q.data.session.access_token; if (!tok || !C.url) return { error: 'signIn' };
    try { return await (await fetch(C.url + '/functions/v1/game', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify({ action: 'proof', args: { message: o.message, signature: b58(o.signature) }, v: 25 }) })).json(); } catch (e) { return { error: 'server' }; } };
  async function byWallet(client, w, statement) {
    const { data: nonce } = await rpc('wallet_nonce'), o = await Wallets.sign(w, statement, typeof nonce === 'string' ? nonce : undefined), captchaToken = await captcha();
    const { error } = await client.auth.signInWithWeb3({ chain: 'solana', message: o.message, signature: o.signature, ...(captchaToken ? { options: { captchaToken } } : {}) }); if (error) throw error;
    if (client === sb) pending = o; return o;
  }
  // Asked by the game server (an older session, or a proof that did not arrive): the message just signed, or a fresh one from the wallet of this account.
  async function prove() {
    if (pending) { const o = pending; pending = null; const r = await proveWith(sb, o); if (r.ok) return true; }
    const L = Wallets.all(), w = L.find(q => (q.w.accounts || []).some(a => a.address === (me && me.wallet))) || L[0]; if (!w) return false;
    try { const { data: nonce } = await rpc('wallet_nonce'), o = await Wallets.sign(w.w, x('state'), nonce); return !!(await proveWith(sb, o)).ok; } catch (e) { return false; }
  }
  const useWallet = w => byWallet(sb, w, x('state'));
  // The wallet signs in in a session of its own, and that session hands in the code the account asked for.
  async function addWallet(w) {
    const a = await rpc('link_start'); if (a.error) throw a.error; const two = make({ storageKey: 'baldur-link', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }), signed = await byWallet(two, w, x('join')); await proveWith(two, signed);
    const { data, error: e2 } = await rpc('link_finish', { p_code: a.data }, two); two.auth.signOut({ scope: 'local' }).catch(() => { }); if (e2) throw e2; if (!data.ok) throw { said: data.why === 'taken' ? x('wTaken') : x('err').wal }; me.wallet = data.wallet; Chain.set(me.wallet); if (!me.ways.includes('web3')) me.ways.push('web3'); $('ask').hidden = true; toast(x('wOn')); repaint();
  }
  // The same for Google: the page goes to Google and comes back, so the code waits in this tab meanwhile.
  async function addGoogle() { if (owner().dirty || putting) await put(); const a = await rpc('link_start'); if (a.error) { toast(x('err').net); return; } try { sessionStorage.setItem(GJ, JSON.stringify({ code: a.data, at: Date.now() })); } catch (e) { toast(x('err').net); return; } const { error } = await toGoogle(); if (error) toast(why(error)); }
  async function endGoogle() {
    const { data: q } = await gTwo.auth.getSession(); if (!q.session) { toast(fil(x('gNo'), { w: x('gLate') })); return; } const { data, error } = await rpc('link_finish', { p_code: gJoin }, gTwo); gTwo.auth.signOut({ scope: 'local' }).catch(() => { });
    toast(error ? x('err').net : data.ok ? x('gOn') : data.why === 'taken' ? x('gTaken') : fil(x('gNo'), { w: x('gLate') }));
  }
  // Google is offered as soon as it is switched on in Supabase, with nothing to change here.
  const again = () => { if ($('lErr') && !$('lC') && !me && !$('ask').hidden) open('', $('lErr').innerHTML); };
  async function askWays() { try { const r = await fetch(C.url + '/auth/v1/settings', { headers: { apikey: C.key } }); if (!r.ok) return; const g = !!((await r.json()).external || {}).google; if (g !== C.google) { C.google = g; again(); if (me && view === 'me') repaint(); } } catch (e) { } }
  async function dropWallet() { const { data, error } = await rpc('link_drop'); if (error) { toast(x('err').net); return; } Wallets.off(); if (!data.ok) { await out(); return; } me.wallet = null; Chain.set(null); me.ways = me.ways.filter(q => q !== 'web3'); toast(x('wGone')); repaint(); }
  async function out() { if (owner().dirty || putting) await put(); if (owner().dirty) { toast(x('wait')); return; } const m = x('bye'); await leave(m); await sb.auth.signOut({ scope: 'local' }); }
  function erase() { const box = $('ask'); box.innerHTML = `<form id="login" class="fr"><h2>${x('del')}</h2><p>${x('delSure')}</p><input class="in" id="dW" autocomplete="off" aria-label="${x('delWord')}"><div class="row"><button class="b">${x('delGo')}</button><button type="button" class="g" id="dN">${x('never')}</button></div></form>`; box.hidden = false; box.onclick = null; $('dN').onclick = () => { box.hidden = true; }; $('login').onsubmit = async e => { e.preventDefault(); if ($('dW').value.trim().toUpperCase() !== x('delWord')) return; const { error } = await rpc('delete_me'); if (error) { toast(x('err').net); return; } box.hidden = true; const m = x('gone'); await leave(m); sb.auth.signOut({ scope: 'local' }).catch(() => { }); }; }

  /* what the pages show */
  const walletBox = () => {
    if (!C.wallet || !sb) return ''; const a = me && me.wallet, only = a && me.ways.every(w => w === 'web3'); return `<section class="fr pan swal"><h2>${ic('wallet')}${x('myW')}</h2>${a ? `<p class="adr"><b title="${a}">${short(a)}</b><button class="lnk" data-site="copy">${x('copy')}</button>${Chain.on ? `<a class="lnk" href="${Chain.link('address', a)}" target="_blank" rel="noopener">${Chain.text.ex}</a>` : ''}</p>${Chain.on ? Chain.box() : `<p class="q2">${x('wSoon')}</p>`}<button class="b" data-site="drop">${ic('out')}${x('wOff')}</button>${only ? `<p class="q2">${x('wOnly')}</p>` : ''}` : `<p class="q2">${x('wNone')}</p><button class="g" data-site="join">${ic('wallet')}${x('wAdd')}</button>`}</section>`;
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-site]'); if (!b) return; audio(); const a = b.dataset.site; if (a === 'in') open(); if (a === 'save') C.email ? keep() : toast(x('svOff')); if (a === 'join') open(me ? 'join' : ''); if (a === 'drop') dropWallet(); if (a === 'google') addGoogle(); if (a === 'reread') Chain.read(true); if (a === 'out') out(); if (a === 'del') erase(); if (a === 'copy') navigator.clipboard.writeText(me.wallet).then(() => toast(x('copied')), () => { }); });
  // An open page looks now and then whether a newer version of the site is out, and offers to load it. Never in the middle of a dig.
  const V = document.querySelector('meta[name=version]'); let newer = false, seenAt = 0;
  async function look() {
    if (!V || document.hidden) return; if (!newer && Date.now() - seenAt > 6e4) { seenAt = Date.now(); try { const r = await fetch('version.json', { cache: 'no-store' }); newer = r.ok && (await r.json()).id !== V.content; } catch (e) { } }
    let b = $('newer'); const show = newer && view !== 'field' && view !== 'pit' && view !== 'reveal'; if (!show) { if (b) b.hidden = true; return; }
    if (!b) { b = document.createElement('div'); b.id = 'newer'; b.setAttribute('role', 'status'); b.innerHTML = `<span>${x('newV')}</span><button class="s">${x('newB')}</button>`; b.lastElementChild.onclick = () => location.reload(); document.body.append(b); } b.hidden = false;
  }
  setInterval(look, 5000); document.addEventListener('visibilitychange', () => { seenAt = 0; look(); });
  return {
    prove,
    token: async () => { const q = sb && await sb.auth.getSession(); return q && q.data.session ? q.data.session.access_token : ''; },
    start, dirty, open, version: () => V ? fil(x('ver'), { t: new Date(V.dataset.at).toLocaleString(loc(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }) : '', rpc: (f, a) => rpc(f, a), walletBox, walletWords: () => x('wWords'), get me() { return me; }, get on() { return on; }, get rev() { return rev; }, put,
    legal: () => `<nav class="lgl" aria-label="${x('law')[0]}">${x('law')[1].map(([k, n]) => `<a href="${k === 'terms' || k === 'privacy' ? k + '.html' : 'legal.html#' + k}" target="_blank">${n}</a>`).join('')}</nav>`,
    button: () => sb && !me ? `<button class="b sin" data-site="in">${x('in')}</button>` : '',
    // which ways to sign in are on is said by the database (table settings)
    flags(w) { let d = false; for (const k of ['email', 'wallet']) if (w && typeof w[k] === 'boolean' && w[k] !== C[k]) { C[k] = w[k]; d = true; } if (d) again(); },
    panel: () => !sb ? '' : me ? `<section class="fr pan sacc"><h2>${ic('user')}${x('acc')}</h2><p id="sState" role="status">${stateText()}</p>${!me.anon ? `<p class="q2">${x('ways')}: ${me.ways.map(w => x('way')[w] || w).join(', ')}${me.wallet ? ` (${short(me.wallet)})` : ''}</p>` : `<p class="q2">${x('gst')}</p><button class="g" data-site="save">${ic('user')}${x('gstB')}</button>`}<div class="row">${me.admin ? `<a class="b" href="admin.html">${ic('bars')}${x('adm')}</a>` : ''}${C.wallet && !me.wallet ? `<button class="b" data-site="join">${ic('wallet')}${x('wAdd')}</button>` : ''}${byGoogle() && !me.ways.includes('google') ? `<button class="b" data-site="google">${ic('user')}${x('gAdd')}</button>` : ''}${!me.anon ? `<button class="b" data-site="out">${ic('out')}${x('out')}</button>` : ''}<button class="lnk" data-site="del">${x('del')}</button></div></section>` : `<section class="fr pan sacc"><p>${x('guest')}</p><button class="g" data-site="in">${ic('user')}${x('guestB')}</button></section>`
  };
})();
window.Site = Site;
