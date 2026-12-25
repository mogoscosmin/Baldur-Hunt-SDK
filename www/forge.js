// The Forge: three rare or epic relics of one map are melted down into one forged relic (the recipes are FORGE in more.js).
// It has its own page and its own tab in the menu. Forging has a fee; precision forging costs more and brings the relic out whole.
// There is no chance in it: what the page shows before the button is exactly what comes out.
Object.assign(TEXT.en, { forge: {
  t: 'The Forge', nav: 'Forge', caps: 'Relic Forging', txt: 'Three rare or epic relics of the same map, melted down into one legendary relic.',
  steps: [['tools', 'Select recipe', 'Choose a relic to forge.'], ['boxes', 'Prepare relics', 'Gather the three pieces it takes.'], ['orbs', 'Fuse in the forge', 'The three are melted down together.'], ['anvil', 'Forge and claim', 'A new legendary relic, yours.']],
  rec: 'Forge Recipes', recL: 'Three rare or epic relics of one map become one legendary relic.', ready: 'Ready',
  kind: 'Legendary forged relic', eternal: 'Never wears down', need: 'Requires (3 relics)', miss: 'Missing', best: 'best {c}%', inBag: '×{n} in your bag',
  cost: 'Forging cost', opts: 'Forging options', std: ['Standard Forging', 'Reliable and efficient.'], prec: ['Precision Forging', 'Higher cost, a flawless relic.'],
  result: 'Result condition', resultP: 'Precision: 100%', go: 'Forge for {v}', missing: 'Missing pieces',
  sure: 'Forge {n} for {v}? These three pieces are used up: {l}.', done: '{n} is forged, {c}% whole. You find it in your bag.', out: 'Forged',
  foot: 'Forged relics carry two abilities at once, work as legendary talismans and never wear down. The three pieces are used up.', mine: 'Forged so far: {n}',
  set: 'Forged relics', made: 'Forged at the forge', keep: 'Never wears down as a talisman.', poor: 'Not enough {c} for this forging.'
} });
TEXT.en.forgeN = 'Forge';
const FG = LS.forge = { sel: '', prec: false, last: '' };
// 4% of what the three pieces are worth when whole (at least 10); two and a half times that for precision. The server reckons the same (core.mjs).
// GDD v2.0 §6.6: the standard recipe is free; precision forging costs Gems (2.5 times 4% of what the three pieces are worth whole).
const forgeFee = (w, k, prec) => prec ? Math.max(10, Math.round(WORLDS[w].relics[k].made.reduce((a, q) => a + worth(w, q, 100), 0) * .04 * PREC_FEE)) : 0;
async function forge(w, k, prec) {
  if (SV.on) return SV.forge(w, k, prec);
  const r = WORLDS[w].relics[k]; if (!r.made || r.made.some(q => !copies(q, w).length)) return null;
  const fee = forgeFee(w, k, prec); if (fee && !await Wallet.pay(fee, 'forge')) return 0;
  const cs = r.made.map(q => Math.max(...copies(q, w))); r.made.forEach((q, i) => takeAt(w, q, cs[i]));
  const c = prec ? 100 : Math.round(cs.reduce((a, b) => a + b, 0) / cs.length); give(w, k, c); S.stat.forged = (S.stat.forged || 0) + 1; const up = gain(XP.set); save(); return { c, fee, up };
}
const forgeRows = () => WORLDS.map((W, w) => w).filter(w => w < PLAYABLE).flatMap(w => forgeOf(w).map(k => ({ w, k, r: WORLDS[w].relics[k], need: WORLDS[w].relics[k].made.map(q => ({ q, n: copies(q, w).length, c: copies(q, w).length ? Math.max(...copies(q, w)) : 0 })) })))
  .map(o => ({ ...o, id: `${o.w}.${o.k}`, got: o.need.filter(x => x.n > 0).length, ok: o.need.every(x => x.n > 0) }));
const forgeAvg = o => Math.round(o.need.reduce((a, x) => a + x.c, 0) / 3);

function openForge(sel) {
  back = 'forge'; const F = t('forge'), L = forgeRows(); if (sel) { FG.sel = sel; if (sel !== FG.last) FG.last = ''; }
  let o = L.find(x => x.id === FG.sel); if (!o) { o = L.find(x => x.ok) || L.find(x => x.got) || L[0]; FG.sel = o.id; }
  const fee = forgeFee(o.w, o.k, FG.prec), coin = '<img class="coin" src="img-c22ee04e/gem.webp" alt="">', name = (w, k) => relTx(k, w)[0], wn = w => WORLDS[w].name[S.lang];
  const row = x => `<button class="fx-row ${x.id === o.id ? 'on' : ''} ${x.ok ? 'ok' : ''}" data-fsel="${x.id}" data-tip="rel.${x.id}"><span class="tile cut" style="--q:${hue.legendary}">${cutPic(x.w, x.k, true)}</span>
    <span class="fx-nm"><b>${name(x.w, x.k)}</b><small>${ic('star4')}${wn(x.w)}</small></span>${x.ok ? `<em class="fx-st ok">${ic('check')}${F.ready}</em>` : `<em class="fx-st"><i class="ring" style="--p:${x.got / 3}"></i>${x.got}/3</em>`}</button>`;
  const r = o.r, poor = funds() < fee, made = FG.last === o.id;
  const det = `<div class="fx-head"><span class="tile cut" style="--q:${hue.legendary}" data-tip="rel.${o.id}" data-info="rel.${o.id}">${cutPic(o.w, o.k, true)}</span><div><h3>${name(o.w, o.k)}</h3>
      <p class="fx-ln"><span style="color:#ffcf5e">${ic('star4')}</span>${wn(o.w)}</p><p class="fx-ln">${gemIc('legendary').replace('class="gi"', `class="gi" style="--q:${hue.legendary}"`)}${F.kind}</p><p class="fx-ln">${ic('rise')}${F.eternal}</p></div></div>
    <p class="fx-ab">${abText(r)}</p>
    <h4 class="fx-h">${F.need}</h4><div class="fx-need">${o.need.map(x => { const q = WORLDS[o.w].relics[x.q]; return `<span class="fx-in ${x.n ? 'has' : 'miss'}" data-tip="rel.${o.w}.${x.q}" style="--q:${hue[q.r]}"><span class="tile cut">${cutPic(o.w, x.q, x.n > 0)}${x.n ? `<i class="ok">${ic('check')}</i>` : ''}</span><span class="nm">${name(o.w, x.q)}</span><small>${x.n ? `${F.inBag.replace('{n}', x.n)} · ${F.best.replace('{c}', x.c)}` : F.miss}</small></span>`; }).join('')}</div>
    <div class="fx-cost"><span>${F.cost}</span><b>${coin}${num(fee)} ${HPN()}</b></div>
    <h4 class="fx-h">${F.opts}</h4><div class="fx-mode" role="radiogroup">${[['std', 'tools', F.std, false], ['prec', 'aim', F.prec, true]].map(([id, i, [a, b], on]) => `<button class="${FG.prec === on ? 'on' : ''}" data-fmode="${id}" role="radio" aria-checked="${FG.prec === on}">${ic(i)}<span><b>${a}</b>${b}</span></button>`).join('')}</div>
    <div class="fx-res"><span>${ic('spark')}${F.result}</span><b>${o.ok ? (FG.prec ? 100 : forgeAvg(o)) + '%' : '–'}</b><i>»</i><small>(${F.resultP})</small></div>
    <button class="fx-go" id="fGo" ${o.ok && !(poor && ECON.pay) ? '' : 'disabled'}>${ic('anvil')}${o.ok ? F.go.replace('{v}', `${num(fee)} ${HPN()}`) : F.missing}</button>${o.ok && poor ? `<p class="fx-poor">${F.poor.replace('{c}', HPN())}</p>` : ''}`;
  const mid = `<div class="fx-mid ${made ? 'out' : ''} ${o.ok ? 'ready' : ''}" id="fMid">${o.need.map((x, i) => `<span class="fx-pc p${i} ${x.n ? 'has' : 'miss'}" data-tip="rel.${o.w}.${x.q}">${cutPic(o.w, x.q, x.n > 0)}</span>`).join('')}
    <span class="fx-made" aria-live="polite">${made ? `${cutPic(o.w, o.k, true)}<b>${F.out}: ${name(o.w, o.k)}</b>` : ''}</span></div>`;
  const list = `<h2 class="fx-t">${ic('tools')}${F.rec}<span class="fx-cnt">${L.length}</span></h2><p class="fx-sub">${F.recL}</p><div class="fx-rows">${L.map(row).join('')}</div>`;
  const foot = `${F.foot} <b>${F.mine.replace('{n}', S.stat.forged || 0)}</b>`;
  $('forge').classList.toggle('wfull', FG.wide = roomWide());
  const el = FG.wide
    ? page('forge', `<div class="fgx" role="region" aria-label="${F.t}"><h1 class="sr">${F.t}</h1><div class="fx-list">${list}</div>${mid}<aside class="fx-det" id="fDet">${det}</aside><p class="fx-foot">${foot}</p></div>`)
    : page('forge', `<div class="hero whero">${titleBox(t('eco'), F.t, F.caps, F.txt)}</div><ol class="steps">${F.steps.map(([i, a, b], n) => `<li class="card">${ic(i)}<span><b>${n + 1}. ${a}</b>${b}</span></li>`).join('')}</ol>
      <section class="fr pan fgn"><div class="fx-list">${list}</div>${mid}<aside class="fx-det" id="fDet">${det}</aside></section><p class="fx-foot">${foot}</p>`);
  if (FG.wide && PH()) { const g = el.querySelector('.fx-det .fx-go'); if (g) el.querySelector('.fgx').append(g); }
  fillCuts(el); wireForge(el, o, fee);
}
function wireForge(el, o, fee) {
  const F = t('forge');
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; audio();
    if (d.fsel) { openForge(d.fsel); return; }
    if (d.fmode) { FG.prec = d.fmode === 'prec'; openForge(); return; }
    if (b.id === 'fGo' && !shut('pay')) {
      const r = o.r; if (!confirm(F.sure.replace('{n}', relTx(o.k, o.w)[0]).replace('{v}', `${num(fee)} ${HPN()}`).replace('{l}', r.made.map(q => relTx(q, o.w)[0]).join(', ')))) return;
      b.disabled = true; $('fMid').classList.add('go'); tone(196, 0, .5, .12, 'triangle'); tone(98, .1, .9, .1, 'sawtooth');
      Promise.all([forge(o.w, o.k, FG.prec), new Promise(ok => setTimeout(ok, 900))]).then(([x]) => {
        if (!x) { if (x === 0) toast(F.poor.replace('{c}', HPN())); openForge(); return; }
        FG.last = o.id; chord('legendary'); buzz(30); openForge(); toast([F.done.replace('{n}', relTx(o.k, o.w)[0]).replace('{c}', x.c), ...(x.up || [])].join(' '));
      });
    }
  };
}
addEventListener('resize', () => { if (view === 'forge' && FG.wide !== roomWide()) openForge(); });

addEventListener('uimode', () => { if (view === 'forge' && FG.wide !== roomWide()) openForge(); });
