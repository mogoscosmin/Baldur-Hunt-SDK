// The reward screen in the new layout (Phase C): the relic on the left with its light, what it is on the right, then what the find
// moved forward (the island's collection, the quests it counts for) and the next steps. The reveal is not held back by any animation:
// the buttons work at once. Built on the same screen (#reveal, game.js frame) so the classic layout is unchanged.
Object.assign(TEXT.en, { rv: { coll: 'Collection', island: '{n} of {m} relics found on {i}', quests: 'Quests', ready: '{n} ready to claim', open: 'Open the quests', next: 'Next', hunt: 'Keep hunting', museum: 'View in museum', work: 'Restore it', list: 'Sell on market' } });
function revealWrap(kind, k, c) {
  if (!window.UI2 && window.UIV !== 3) return; const box = $('rBox'); if (!box || box.querySelector('.rinfo')) return;
  const art = box.querySelector('.art'), info = document.createElement('div'); info.className = 'rinfo';
  for (const el of [...box.children]) if (el !== art) info.append(el);
  box.append(info); box.classList.add('rv2');
  if (kind !== 'find') return;
  const T = t('rv'), acts = info.querySelector('.row.mid'), W0 = WORLDS[S.world], got = count(), all = RELICS.length;
  // what the find moved forward: the island's collection, and the quests that count finds (from the server in the app)
  let q = ''; try { const V = qView(), list = [...(V.daily || []), ...(V.weekly || [])].filter(x => !x.c && /^(find|careful|newRelic|set|dig)/.test(x.ev)).sort((a, b) => b.n / b.need - a.n / a.need).slice(0, 2);
    q = list.map(x => `<div class="rq">${qIcon(x.ev)}<span>${qText(x.ev, x.need)}</span>${qBar(x.n, x.need)}</div>`).join('') + (V.ready ? `<button class="bh-btn ghost rqb" data-go="quests">${UI.fill(T.ready, { n: V.ready })} · ${T.open}</button>` : ''); } catch (e) { q = ''; }
  const more = document.createElement('div'); more.className = 'rmore';
  more.innerHTML = `<section><h3>${T.coll}</h3><div class="bh-prog gold"><div class="l"><span>${UI.fill(T.island, { n: got, m: all, i: W0.name[S.lang] })}</span><span>${Math.round(got / all * 100)}%</span></div><div class="bh-bar"><i style="--v:${got / all}"></i></div></div></section>${q ? `<section><h3>${T.quests}</h3>${q}</section>` : ''}`;
  info.insertBefore(more, acts);
  // the next steps: keep hunting first; the museum, the workshop when the relic is damaged, the market
  if (acts) { const ok = $('rOk'), sell = $('rSell'); ok.textContent = T.hunt; if (sell) sell.textContent = T.list;
    const extra = [['museum', T.museum], ...(c < 100 ? [['work', T.work]] : [])].map(([g, l]) => `<button class="b" data-go="${g}">${l}</button>`).join('');
    acts.insertAdjacentHTML('beforeend', extra); acts.classList.add('racts'); }
  info.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; audio(); const g = b.dataset.go;
    if (g === 'quests') openQuests(); else if (g === 'museum') { LS.mus.sel = `r${S.world}.${k}`; openMuseum(); } else if (g === 'work') openWork(); };
}
