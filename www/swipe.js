// Phones held sideways (html.scaled): a swipe left or right on a grid that has pages turns the page, like the arrows under it.
// Only where a pager sits right under the grid; never on the map, the detector, the dig, text fields or anything that scrolls sideways.
(() => {
  const H = document.documentElement; let x0 = 0, y0 = 0, t0 = 0, box = null;
  // A pager (‹ 1 2 3 ›) right under a grid, or a pair of side arrows (the islands, the inscriptions): [the box, its previous button, its next button].
  const pagerOf = el => { for (let e = el; e && e !== document.body; e = e.parentElement) {
    const p = e.querySelector(':scope > .pager'); if (p) return [e, p.firstElementChild, p.lastElementChild, p];
    const l = e.querySelector(':scope > .har.left'), r = e.querySelector(':scope > .har.right'); if (l && r) return [e, l, r, null];
    if (e.classList.contains('page')) break; } return null; };
  // a strip that scrolls sideways by itself (the shop, the mythic relics) is left to the browser; a panel that scrolls up and down is not one
  const sideways = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.scrollWidth <= e.clientWidth + 4) continue; const c = getComputedStyle(e); if (/(auto|scroll)/.test(c.overflowX) && (c.overflowY === 'hidden' || e.scrollHeight <= e.clientHeight + 4)) return true; } return false; };
  addEventListener('touchstart', e => {
    box = null; if (!H.classList.contains('scaled') || e.touches.length !== 1) return; const el = e.target;
    if (el.closest('input,select,textarea,[data-noswipe]') || (el.tagName === 'CANVAS' && !el.closest('.pic')) || sideways(el)) return;   // a relic's small painted picture is part of its card
    const f = pagerOf(el); if (!f) return; box = f; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = performance.now();
  }, { passive: true });
  addEventListener('touchend', e => {
    if (!box) return; const [grid, prev, nextB, pager] = box; box = null; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4 || performance.now() - t0 > 700) return;
    const next = dx < 0, b = next ? nextB : prev, cur = pager && pager.querySelector('[aria-current]');
    if (!b || b.disabled || (cur && b.dataset.p === cur.dataset.p)) return;
    b.click(); if (!pager) return;
    requestAnimationFrame(() => { const g = grid.querySelector(':scope > :not(.pager)') || grid; g.classList.remove('swiped', 'back'); void g.offsetWidth; g.classList.add('swiped'); g.classList.toggle('back', !next); });
  }, { passive: true });
  // Inscriptions on a phone: Archive Index switches between the inscription and the archive of fragments instead of scrolling down to it.
  addEventListener('click', e => {
    const b = H.classList.contains('scaled') && e.target.closest('#stone [data-a=idx]'); if (!b) return; const pg = document.getElementById('stone'), on = !pg.classList.contains('arch');
    pg.classList.toggle('arch', on); b.setAttribute('aria-pressed', on);
  }, true);
})();
