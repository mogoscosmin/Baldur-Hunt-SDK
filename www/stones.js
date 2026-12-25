// The inscriptions of the zones, the Trinity Crown and the clock of the free scans.

/* ---------- one inscription in every zone of every map: its name and the line cut into it ---------- */
const STONES = [[
  { en: ['Highland Glyph', 'Two ravens left him their names, so the dark would know whom to ask for.'] },
  { en: ['Warden’s Mark', 'Nine of us stood here. We agreed to lean, so the lake would look straight.'] },
  { en: ['Sunken Rite Fragment', 'Pay with something you would miss. The river counts nothing else.'] },
  { en: ['Current Rune', 'The fire burned a hundred years. On the last night it asked for water.'] },
  { en: ['Origin Sigil', 'Thirty-nine steps are for those who come back.'] },
  { en: ['Cyclone Script', 'We lit it for the ships. What answered had no sails.'] },
  { en: ['Shepherd’s Tally', 'Every evening one sheep more than in the morning. We stopped counting.'] },
  { en: ['Fernwood Script', 'They buried the ship and not the crew. The oars were still wet.'] },
  { en: ['Tidekeeper Fragment', 'Salt keeps what the sea wanted back.'] },
  { en: ['Frostbound Letter', 'Cut the last block small. The king it is for has not been born.'] }
], [
  { en: ['The Last Tally', 'Forty camels set out. Forty arrived. None of them were ours.'] },
  { en: ['The Rope-Maker’s Line', 'The rope is long enough. It is the well that stops.'] },
  { en: ['The Mason’s Oath', 'We carved his eyes shut. He was the one who asked.'] },
  { en: ['The Thumbprint Tablet', 'One bowl in a hundred stays unfired, for the guest nobody invited.'] },
  { en: ['The Water Verse', 'Drink from the moon that does not move.'] },
  { en: ['The Star Reckoning', 'One star comes early every year. We wrote down its excuse.'] },
  { en: ['The Crier’s Seal', 'Whatever you shout here has already been sold.'] },
  { en: ['The Gatekeeper’s Warning', 'He weighs your shadow, not your heart.'] },
  { en: ['The Lightning Script', 'The sand remembers the light and keeps it sharp.'] },
  { en: ['The Queen’s Seal', 'Water them at noon. They were never alive, but they like to be asked.'] }
], [
  { en: ['The Watchman’s Word', 'Light it when you see them. You will know them by their lanterns.'] },
  { en: ['The Elk Toll', 'One antler for the grove, one for the road, none for the hunter.'] },
  { en: ['The Seal Song', 'Warm stones for the ones who swim home. Cold ones for the rest.'] },
  { en: ['The Twelfth Face', 'We carved eleven. The twelfth was there in the morning.'] },
  { en: ['The Bear’s Bargain', 'The skin for the door, the door for the winter, the winter for the bear.'] },
  { en: ['The Moot Law', 'Whoever speaks last has to put the stones back.'] },
  { en: ['The Jarl’s Boast', 'No roof, so that the sky could hear me too.'] },
  { en: ['The Thaw Count', 'Ninety-nine springs. The hundredth will be early.'] },
  { en: ['The Whalers’ Apology', 'We took one more than we needed. We are sorry, and we are still hungry.'] },
  { en: ['The Hermit’s Rule', 'Come up alone. Leave together.'] }
]];
Object.assign(TEXT.en.ins, {
  fjord: { n: 'The Pact of the Ice', k: 'Northern Lore', s: 6, d: 'Ten stones under the ice of the White Fjord, cut by twelve jarls who could agree on nothing else.', l: 'Fishermen say the ice sings along the same ten lines every winter. The jarls broke the pact into ten stones and hid one in every zone. Read in order, they point at the lake where the three moons sleep.' },
  ember: { n: 'The Song of the Ember', k: 'Fire Lore', d: 'Ten stones around the crater of Ember Mountain. They are still warm.', l: 'The smiths of Smith’s Hollow are said to have learned their fire from these lines. The map opens later.' }
});

TEXT.en.stn = { of: 'Inscription {a} of {b}', prev: 'Inscription of the map before', next: 'Inscription of the next map', zones: 'Zone inscriptions', with: 'It lies in this zone together with {r}.', go: 'To the map', lock: 'This map is still closed. Find {n} more relics on {m}, or use a Map Key.', soon: 'The ten zones of this map appear here once the map is ready.', line: 'What it says', have: 'Inscription found', miss: 'Inscription still in the ground' };

Object.assign(TEXT.en, { znTop: 'Discovered on {m}', znRel: 'Relics', znOpen: 'Zones explored', znFull: 'Zones complete', znIns: 'Inscriptions' }); 
const stoneTx = (w, i) => STONES[w][i][S.lang], stoneRel = (w, i) => WORLDS[w].relics.findIndex(r => r.f && r.s === i), stoneGot = (w, i) => !!S.w[w].seen[stoneRel(w, i)];

/* ---------- The Trinity Crown: the reward for the three spheres ---------- */
// One power for each sphere (land, sea, sky) and one for the fourth point.
const CROWN = { fx: [['hand', .1], ['range', .1], ['secs', .1], ['luck', .1]], pic: 'img-c22ee04e/rel/tricrown.webp', en: ['The Trinity Crown', 'Three golden spheres for the land, the sea and the sky, and a fourth point that nobody has explained. It is forged only from the hidden relics of the Black Mirror, the Buried Sun and the Moonlit Lake, and answers only to the one who brought all three together.'] };
Object.assign(TEXT.en, { crFrom: 'Made from', crWhy: ['land', 'sea', 'sky', 'the fourth point'], crDo: 'It works all the time once you have it, in every zone and with every detector. It does not wear down.', crNo: 'It cannot be sold: it belongs to whoever completed the set.', crHow: 'Bring back the hidden relics of the Black Mirror, the Buried Sun and the Moonlit Lake, then claim it here: {l}.', crRdy: 'The Trinity Set is complete. The Trinity Crown is waiting for you under Mythics.', crGot: 'The crown is yours. You find it in your bag.' });

TEXT.en.trinRL = CROWN.en[1]; 
// The Trinity Set: the relic that lies at the secret site of each of the first three maps.
const hasCrown = () => !!S.claimed.trinity, crownSet = () => [0, 1, 2].filter(w => w < PLAYABLE).map(w => [w, origOf(w)]), crownN = () => crownSet().filter(([w, k]) => S.w[w] && S.w[w].seen[k]).length, crownPic = (lit = true) => `<span class="pic"><img src="${CROWN.pic}" alt="" class="${lit ? '' : 'off'}"></span>`;
const crownFx = key => hasCrown() ? CROWN.fx.reduce((a, [k, p]) => k === key ? a + p : a, 0) : 0, crownRows = () => CROWN.fx.map(([k, p], i) => ['orbs', cap(t('crWhy')[i]), `${t('wk').fx[k]} <b>+${Math.round(p * 100)}%</b>`]);
function crownSay() { if (crownN() < 3 || hasCrown() || S.claimed.triSaid) return; S.claimed.triSaid = 1; tell(t('crRdy')); setTimeout(() => { if (!hasCrown()) toast(t('crRdy')); }, 1200); }

/* ---------- the clock of the free scans ---------- */
Object.assign(TEXT.en, { frIn: 'Energy {a} / {n}', frNext: '+1 in', frHave: 'Full in {t}', frFull: 'Energy full', frGone: 'Full: it waits for you.' }); 
const dayLeft = () => (today() + 1) * 864e5 - Date.now(), hms = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), q = v => String(v).padStart(2, '0'); return `${q(s / 3600 | 0)}:${q((s / 60 | 0) % 60)}:${q(s % 60)}`; };
// GDD v2.0: the strip shows Energy (no more free scans): how much there is, when the next point comes and when it is full. dayTick keeps every strip in step.
const freeStrip = (c = '') => `<span class="fbar ${c}" data-free><span>${ic('bolt')}<em></em><b></b></span><i><u></u></i><small></small></span>`;
let dayNow = today();
function dayTick() {
  const e = Math.floor(energyNow()), mx = EN().max, full = e >= mx, put = (q, v) => { if (q && q.textContent !== v) q.textContent = v; };
  for (const q of document.querySelectorAll('[data-free]')) { put(q.querySelector('em'), t('frIn', { a: e, n: mx })); put(q.querySelector('b'), full ? '' : `${t('frNext')} ${hms(enNext())}`); put(q.lastElementChild, full ? t('frFull') : t('frHave', { t: hms(enFull()) })); q.querySelector('u').style.width = `${Math.min(100, e / mx * 100).toFixed(1)}%`; }
  const f = $('hFree'); if (f) { put(f, enTxt()); $('pFree').title = enTip(); }
  if (window.UI2 || window.UIV === 3) HDR.tick();
  if (today() !== dayNow) { dayNow = today(); hudPaint(); if (view === 'map') explorePaint(); if (view === 'field') { dashPaint(); if (!$('which').hidden) askScan(true); } }
}
setInterval(dayTick, 1000);
