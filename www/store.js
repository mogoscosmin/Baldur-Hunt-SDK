/* ---------- Gem packs, the only purchases in euros ----------
   Inside the Android and iOS apps every Gem pack goes through Google Play or the App Store (Capacitor plugin @capgo/native-purchases),
   and the game server checks the store's receipt before anything is delivered (site/srv.js, SV.iap). On the website the shop is shown in full,
   and buying a pack points to the apps: the Gems reach the same account. Everything else in the shop is paid in Gems (shop.js). Prices here are the list prices in euros, VAT included; inside the apps
   the store's own price for the player's country is shown. Keep this list and the prices in Google Play Console and App Store Connect the same. */
const EUR = { gems500: 4.99, gems1000: 9.99, gems1500: 14.49, gems2000: 18.99, gems5000: 44.99 };   // the Gem packs, the only items sold for euros
const euro = v => new Intl.NumberFormat(S.lang === 'ro' ? 'ro-RO' : 'en-IE', { style: 'currency', currency: 'EUR' }).format(v);
const Store = (() => {
  const cap = window.Capacitor, native = !!(cap && cap.isNativePlatform && cap.isNativePlatform()), NP = native && cap.Plugins ? cap.Plugins.NativePurchases : null;
  const plat = native ? cap.getPlatform() : 'web', C = window.BALDUR_SITE || {}, links = Object.assign({ android: '', ios: '' }, C.stores || {});
  const pid = id => 'bh.' + id.toLowerCase(), PACKS = () => GOODS.filter(g => g.cat === 'gems'), idOf = p => (PACKS().find(g => pid(g.id) === p) || {}).id, local = {};
  let busy = false;
  async function init() {
    if (!NP) return; try { await NP.configure({ autoFinishTransactions: false }); } catch (_) { }
    try { const { products } = await NP.getProducts({ productIdentifiers: PACKS().map(g => pid(g.id)), productType: 'inapp' }); for (const p of products || []) { const id = idOf(p.identifier); if (id) local[id] = p.priceString; } } catch (e) { console.warn('store prices', e); }
    // a purchase that was paid but not delivered (the app closed, the network fell): hand it to the server again
    try { const { transactions } = await NP.getUnfinishedTransactions(); for (const tx of transactions || []) await deliver(tx, true); } catch (_) { }
  }
  const label = g => local[g.id] || euro(EUR[g.id] || 0), each = (g, n) => euro((EUR[g.id] || 0) / n);
  // the receipt goes to the game server, which checks it with Google or Apple and delivers once; only then is the purchase closed in the store
  async function deliver(tx, quiet) {
    const id = idOf(tx.productIdentifier); if (!id || !SV.on || !SV.iap) return false;
    const r = await SV.iap({ store: plat === 'ios' ? 'apple' : 'google', id, jws: tx.jwsRepresentation || '', token: tx.purchaseToken || '', tx: tx.transactionId || '', order: tx.orderId || '' }, quiet);
    if (!r || !r.ok) return false; const g = GOODS.find(q => q.id === id);
    try { if (plat === 'ios') await NP.finishTransaction({ transactionId: tx.transactionId }); else await NP.consumePurchase({ purchaseToken: tx.purchaseToken }); } catch (e) { console.warn('finish', e); }
    return true;
  }
  async function buy(id) {
    const g = GOODS.find(q => q.id === id); if (!g || g.cat !== 'gems') return; if (!NP) { getApp(id); return; } if (busy) return;
    if (!SV.on || !SV.uid) { toast(t('buySign')); return; } if (shut('pay')) return;
    busy = true; try {
      const tx = await NP.purchaseProduct({ productIdentifier: pid(id), productType: 'inapp', appAccountToken: SV.uid, isConsumable: true, autoAcknowledgePurchases: false });
      if (tx && await deliver(tx)) { chord('epic'); toast(t('bought', { n: goodName(g) })); } else toast(t('buyWait'));
    } catch (e) { const m = String(e && (e.message || e)); if (!/cancel/i.test(m)) toast(t('buyFail')); } finally { busy = false; if (view === 'shop') openShop(); }
  }
  async function restore() {
    if (!NP) return; try { await NP.restorePurchases(); const { purchases } = await NP.getPurchases({ productType: 'inapp' }); let n = 0; for (const tx of purchases || []) if (await deliver(tx, true)) n++; toast(t('restored', { n })); } catch (e) { toast(t('buyFail')); }
    if (view === 'shop') openShop();
  }
  // the website: where to get the apps
  function getApp(id) {
    const g = id && GOODS.find(q => q.id === id), box = $('ask'), btn = (k, name, sub) => links[k] ? `<a class="g store" href="${esc(links[k])}" target="_blank" rel="noopener">${ic(k === 'ios' ? 'apple' : 'play')}<span><small>${sub}</small>${name}</span></a>` : `<span class="b store off">${ic(k === 'ios' ? 'apple' : 'play')}<span><small>${t('appSoon')}</small>${name}</span></span>`;
    box.innerHTML = `<div id="inf" class="fr getapp" role="dialog" aria-label="${t('appT')}"><button class="xb" data-x="1" aria-label="${t('close')}">${ic('x')}</button><div class="scr"><div class="ih"><span class="tile"><img src="img-c22ee04e/mark.webp" alt=""></span><div><h2>${t('appT')}</h2><p>${g ? t('appBuy', { n: goodName(g), p: label(g) }) : t('appL')}</p></div></div>
      <div class="stores">${btn('android', 'Google Play', t('getOn'))}${btn('ios', 'App Store', t('dlOn'))}</div><p class="q2">${t('appSame')}</p></div></div>`;
    box.hidden = false; box.onclick = e => { const b = e.target.closest('button'); if (e.target === box || b && b.dataset.x) box.hidden = true; };
  }
  return { native, plat, init, label, each, buy, restore, getApp, pid };
})();
// What a scan can bring: shown in the shop before anything is bought, as the stores ask.
function oddsBox() {
  const o = ECON.odds;
  return `<h2>${ic('spark')}${t('oddsT')}</h2><p class="q2">${t('oddsA')}</p><div class="bagl odds">${t('wh').lay.map((n, i) => `<div><span>${n}</span><b class="note">${Math.round((o[i] || 0) * 100)}%</b></div>`).join('')}</div><p class="q2">${t('oddsB', { h: Math.round(ECON.digHit * 100) })}</p>`;
}
