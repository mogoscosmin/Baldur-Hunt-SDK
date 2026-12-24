// The second map, and the worlds list. Same fiction, same runes, a different sea.
const SANDS = {
  sites: [
    { x: -6, z: 36, rune: 'k', ground: 'dune', en: ['Caravan’s End', 'Loose dune sand', 'Forty camels, one well and a disagreement about who drinks first. The tents are still waiting for an apology.'] },
    { x: 18, z: 27, rune: 'u', ground: 'redrock', en: ['The Dry Well', 'Cracked red clay', 'It was dug deeper every year. At the bottom they found the bottom.'] },
    { x: -28, z: 21, rune: 'm', ground: 'dune', en: ['The Sleeping Colossus', 'Sand over fallen stone', 'He fell face up, so the builders called it a nap and asked to be paid.'] },
    { x: 34, z: 9, rune: 'p', ground: 'redrock', en: ['Potters’ Row', 'Clay, ash and broken pots', 'Every pot here has a flaw. The perfect ones were sold.'] },
    { x: -21, z: 3, rune: 'l', ground: 'mud', en: ['Oasis of Two Moons', 'Dark mud under palm trees', 'One moon in the sky and one in the water. The one in the water is closer.'] },
    { x: 21, z: -23, rune: 'g', ground: 'gravel', en: ['Stargazer’s Steps', 'Gravel at the foot of a tower', 'She counted the stars every night and was one short every morning.'] },
    { x: 19, z: 3, rune: 'h', ground: 'gravel', en: ['Market of Echoes', 'Trampled ground between columns', 'Prices were shouted here so loudly that some are still in the air.'] },
    { x: -4, z: -28, rune: 'j', ground: 'dune', en: ['Jackal Gate', 'Sand between two towers', 'The guards let everyone in. It was the way out that cost extra.'] },
    { x: 36, z: -10, rune: 'w', ground: 'glass', en: ['The Glass Field', 'Sand melted by lightning', 'Lightning struck the same place a thousand times, just to prove a point.'] },
    { x: -31, z: -15, rune: 'r', ground: 'redrock', en: ['The Queen’s Garden', 'Dry terraces', 'She ordered a garden in the desert. The desert agreed, for a while.'] },
    { x: 0, z: 0, rune: 'd', ground: 'glass', secret: true, en: ['The Buried Sun', 'The floor of the crater', 'No shadow falls here, at any hour. Something below is shining upward.'] }
  ],
  relics: [
    { s: 0, d: 1, r: 'common', m: 'bronze', k: 'coinCamel', f: 1, en: ['Camel coin', 'Worth one camel, or two if you bargain badly.'] },
    { s: 0, d: 2, r: 'uncommon', m: 'bronze', k: 'seal', en: ['Merchant’s seal', 'It promises quality. It does not say whose.'] },
    { s: 0, d: 3, r: 'epic', m: 'gold', k: 'dagger', en: ['Caravan master’s dagger', 'Drawn once, to cut a melon. Everyone agreed after that.'] },
    { s: 1, d: 1, r: 'common', m: 'clay', k: 'jug', en: ['Cracked jug', 'It holds water for exactly one trip.'] },
    { s: 1, d: 2, r: 'uncommon', m: 'silver', k: 'snake', f: 1, en: ['Well serpent', 'A bracelet that guards an empty well. It takes the job seriously.'] },
    { s: 1, d: 3, r: 'legendary', m: 'bronze', k: 'sunDawn', en: ['Sun of Dawn', 'Warm at the edge, cold in the middle, like every early start.'] },
    { s: 2, d: 1, r: 'common', m: 'bronze', k: 'scarab', f: 1, en: ['Mason’s scarab', 'It rolled away from work and was forgiven.'] },
    { s: 2, d: 2, r: 'uncommon', m: 'iron', k: 'chisel', en: ['Sculptor’s chisel', 'It did the nose. It would rather not talk about it.'] },
    { s: 2, d: 3, r: 'rare', m: 'gold', k: 'falcon', en: ['Falcon pectoral', 'Worn over the heart, so the falcon could hear it.'] },
    { s: 3, d: 1, r: 'common', m: 'clay', k: 'lamp', en: ['Oil lamp', 'No wishes. Good light, though.'] },
    { s: 3, d: 2, r: 'uncommon', m: 'clay', k: 'tile', f: 1, en: ['Star tile', 'The last one of a floor that was never finished.'] },
    { s: 3, d: 3, r: 'epic', m: 'gold', k: 'cat', en: ['Kiln cat', 'It slept in the warm kiln every night. The potters made it official.'] },
    { s: 4, d: 1, r: 'common', m: 'bronze', k: 'lotus', en: ['Lotus bead', 'It closes at night. Nobody has worked out how.'] },
    { s: 4, d: 2, r: 'rare', m: 'silver', k: 'mirror', f: 1, en: ['Moon mirror', 'It shows the face you had yesterday.'] },
    { s: 4, d: 3, r: 'legendary', m: 'gold', k: 'sunNoon', en: ['Sun of Noon', 'You cannot look at it for long, and it knows.'] },
    { s: 5, d: 1, r: 'common', m: 'bronze', k: 'coinStar', en: ['Star token', 'Good for one night on the tower roof.'] },
    { s: 5, d: 2, r: 'uncommon', m: 'bronze', k: 'sundial', f: 1, en: ['Pocket sundial', 'Always right, except in a pocket.'] },
    { s: 5, d: 3, r: 'epic', m: 'gold', k: 'astrolabe', en: ['Her astrolabe', 'One star has been added by hand.'] },
    { s: 6, d: 1, r: 'common', m: 'ivory', k: 'die', f: 1, en: ['Loaded die', 'Rolls a six, if you already paid for a six.'] },
    { s: 6, d: 2, r: 'rare', m: 'silver', k: 'sistrum', en: ['Dancer’s rattle', 'Shake it, and three streets away someone starts humming.'] },
    { s: 6, d: 3, r: 'rare', m: 'gold', k: 'beads', en: ['Necklace of yeses', 'One bead for every bargain she won.'] },
    { s: 7, d: 1, r: 'common', m: 'bronze', k: 'ankh', en: ['Guard’s charm', 'Standard issue. Protection not guaranteed.'] },
    { s: 7, d: 2, r: 'rare', m: 'silver', k: 'jackal', f: 1, en: ['Jackal mask', 'The eyes follow you, mostly out of boredom.'] },
    { s: 7, d: 3, r: 'rare', m: 'gold', k: 'feather', en: ['The weighing feather', 'Lighter than an honest answer.'] },
    { s: 8, d: 1, r: 'common', m: 'glass', k: 'fulgurite', en: ['Bottled lightning', 'The exact shape of a very bad moment.'] },
    { s: 8, d: 2, r: 'uncommon', m: 'glass', k: 'vial', f: 1, en: ['Glass vial', 'Empty, corked, and nobody will say why.'] },
    { s: 8, d: 3, r: 'legendary', m: 'silver', k: 'sunDusk', en: ['Sun of Dusk', 'The last light, folded small enough to keep.'] },
    { s: 9, d: 1, r: 'common', m: 'iron', k: 'shears', en: ['Gardener’s shears', 'Hardly used. There was hardly a garden.'] },
    { s: 9, d: 2, r: 'rare', m: 'gold', k: 'pome', en: ['Pomegranate pendant', 'Six seeds inside. Someone has eaten one.'] },
    { s: 9, d: 3, r: 'epic', m: 'gold', k: 'diadem', f: 1, en: ['The Queen’s diadem', 'She wore it while watering. She insisted on watering.'] },
    { s: 10, d: 3, r: 'original', m: 'gold', k: 'sunBoat', en: ['The Sun Boat', 'It carried the sun across the night, until one night it stopped here.'] }
  ],
  paths: [[0, 1], [0, 2], [2, 4], [1, 6], [6, 3], [3, 8], [8, 5], [5, 7], [7, 9], [9, 4]]
};

// The third map: a frozen island of pine and stone around a lake where three moons lie in the ice.
// draw: the drawing a relic is made from (more.js), t: its kind as a talisman.
const FJ = (s, d, r, m, k, draw, t, en, x = {}) => ({ s, d, r, m, k, draw, t, en, ...x });
const FJORD = {
  sites: [
    { x: -1, z: -33, rune: 'i', ground: 'snow', en: ['Skyhold Watch', 'Wind-packed snow on the summit', 'The last watchman left a fire laid and ready. Nobody has dared to light it without him.'] },
    { x: 15, z: -27, rune: 's', ground: 'snow', en: ['The Antler Grove', 'Snow between the pines', 'The elk drop their antlers here every spring, always on the same pile, as if paying a toll.'] },
    { x: 30, z: -12, rune: 't', ground: 'salt', en: ['The Seal Circle', 'Salt-crusted stone over the sea', 'Seals haul out on the round stones to sleep. Nobody knows what keeps the stones warm.'] },
    { x: 20, z: -9, rune: 'o', ground: 'snow', en: ['The Frost Totem', 'Hard snow round a carved pole', 'Every clan carved one face. Nobody remembers carving the face at the top.'] },
    { x: 26, z: 1, rune: 'e', ground: 'peat', en: ['The Bearskin Lodge', 'Frozen turf under a dome of earth', 'A house of turf with a bear’s skin for a door. The bear, they say, offered.'] },
    { x: 24, z: 18, rune: 'z', ground: 'gravel', en: ['The Frozen Moot', 'Gravel inside a ring of stones', 'Twelve stones for twelve jarls. They argued until the stones froze to the ground, then a little longer.'] },
    { x: 7, z: 14, rune: 'b', ground: 'ice', en: ['The Jarl’s Ruin', 'Ice over a broken floor', 'A hall with no roof, so the jarl could watch the northern lights from his chair.'] },
    { x: -9, z: 17, rune: 'f', ground: 'ice', en: ['Iceward Tower', 'Black ice at the foot of a tower', 'Built to watch the ice break up in spring. In the last hundred springs it has not.'] },
    { x: -24, z: 9, rune: 'n', ground: 'salt', en: ['Whale Rock', 'Salt spray on a sea stack', 'The whalers cut a mark on the rock for every whale. Then they cut an apology.'] },
    { x: -19, z: -10, rune: 'a', ground: 'gravel', en: ['The Hermit’s Tower', 'Scree on the mountain path', 'She climbed up to be alone, and found the whole village already there, also hoping to be alone.'] },
    { x: 4, z: 0, rune: 'd', ground: 'ice', secret: true, en: ['The Moonlit Lake', 'The ice of the lake, clear for one night', 'Three moons lie under the ice. Beneath them something has kept the night lit for a very long time.'] }
  ],
  relics: [
    FJ(0, 1, 'common', 'iron', 'watchFlint', 'arrow', 'tool', ['Watchman’s Flint', 'Struck ten thousand times. The fire it lit is the only thing that ever left the mountain.'], { f: 1 }),
    FJ(0, 2, 'rare', 'ivory', 'passHorn', 'horn', 'tool', ['Horn of the Pass', 'Blown once when travellers came up the pass, twice when they were relatives.']),
    FJ(0, 3, 'epic', 'gold', 'watchLantern', 'lamp', 'sphere', ['Watchman’s Lantern', 'Never lit. The watchman said he would know when.']),
    FJ(1, 1, 'common', 'ivory', 'antlerPin', 'pin', 'medal', ['Antler Pin', 'Cut from an antler that was dropped, not taken. The elk would want that known.']),
    FJ(1, 2, 'uncommon', 'bronze', 'elkBell', 'bell', 'medal', ['Elk Bell', 'It warned the herd of wolves. The wolves learned the tune.'], { f: 1 }),
    FJ(1, 3, 'epic', 'silver', 'antlerCrown', 'crown', 'ring', ['Crown of Antlers', 'Worn by the grove’s keeper for one winter only. Then it was the elk’s turn.']),
    FJ(2, 1, 'common', 'ivory', 'sealToggle', 'buckle', 'tool', ['Seal-Bone Toggle', 'Holds a coat shut against a wind that never stops trying.']),
    FJ(2, 2, 'rare', 'silver', 'selkieMirror', 'mirror', 'mask', ['Selkie’s Mirror', 'It shows a seal looking back, just as surprised as you are.'], { f: 1 }),
    FJ(2, 3, 'legendary', 'glass', 'moonFrost', 'sphereFrost', 'sphere', ['Moon of First Frost', 'The first of the three winter moons, white at the rim and blue at the heart. Of the three, this one holds the cold.'], { key: 1, v: 1600 }),
    FJ(3, 1, 'common', 'iron', 'carverKnife', 'dagger', 'tool', ['Carver’s Knife', 'Blunt on purpose. A totem has to be carved slowly or not at all.']),
    FJ(3, 2, 'uncommon', 'bronze', 'totemFace', 'mask', 'mask', ['Totem Face', 'The face that fell off the totem. It is smiling, and nobody can explain why.'], { f: 1 }),
    FJ(3, 3, 'epic', 'gold', 'wolfRavenTorc', 'torc', 'ring', ['Wolf-and-Raven Torc', 'Two heads that meet at the throat and have not stopped arguing since.']),
    FJ(4, 1, 'common', 'ivory', 'bearTooth', 'snake', 'ring', ['Bear-Tooth Bracelet', 'One tooth for every winter the lodge was not raided. There are three.']),
    FJ(4, 2, 'uncommon', 'clay', 'hearthStone', 'tile', 'scroll', ['Lodge Hearthstone', 'Still warm. The fire went out four hundred years ago.'], { f: 1 }),
    FJ(4, 3, 'rare', 'bronze', 'shamanDrum', 'sunDisc', 'medal', ['Shaman’s Drum', 'Beaten once to call the bear, twice to send it home.']),
    FJ(5, 1, 'common', 'silver', 'mootToken', 'coinStar', 'coin', ['Moot Token', 'Shown at the moot to earn the right to shout.']),
    FJ(5, 2, 'rare', 'gold', 'lawRing', 'ring', 'ring', ['Lawspeaker’s Ring', 'Worn by whoever remembered the laws. He made several of them up.'], { f: 1 }),
    FJ(5, 3, 'legendary', 'silver', 'moonNight', 'sphereNight', 'sphere', ['Moon of the Long Night', 'The second winter moon, which rises and simply stays. Of the three, this one holds the dark.'], { key: 1, v: 1750 }),
    FJ(6, 1, 'uncommon', 'silver', 'hornTip', 'horn', 'tool', ['Drinking-Horn Tip', 'All that is left of the jarl’s horn. He drank the rest.']),
    FJ(6, 2, 'uncommon', 'bronze', 'maidenBrooch', 'brooch', 'medal', ['Shieldmaiden’s Brooch', 'Pinned on the left, so the cloak fell away from the sword arm.'], { f: 1 }),
    FJ(6, 3, 'epic', 'iron', 'jarlHelm', 'helm', 'mask', ['Jarl’s Helm', 'Worn to every feast, in case the feast went badly.']),
    FJ(7, 1, 'common', 'iron', 'icePick', 'crampon', 'tool', ['Ice Pick', 'Used to cut the date of the thaw into the wall. The wall is still blank.']),
    FJ(7, 2, 'rare', 'iron', 'towerKey', 'key', 'tool', ['Tower Keeper’s Key', 'It opens the top room, where somebody is still waiting for spring.'], { f: 1 }),
    FJ(7, 3, 'rare', 'silver', 'iceAstrolabe', 'astrolabe', 'scroll', ['Ice-Reader’s Astrolabe', 'It reads how thick the ice is from the stars. Always right, always gloomy.']),
    FJ(8, 1, 'common', 'bronze', 'whaleCoin', 'coinWave', 'coin', ['Whaler’s Coin', 'Paid for one whale, or for half a whale and a good story.']),
    FJ(8, 2, 'uncommon', 'iron', 'harpoonHead', 'spear', 'tool', ['Harpoon Head', 'It came back without the whale. The whale sends its regards.'], { f: 1 }),
    FJ(8, 3, 'epic', 'ivory', 'whaleHarp', 'starHarp', 'tool', ['Whale-Song Harp', 'Strung with whale gut. It plays only the low notes, and slowly.']),
    FJ(9, 1, 'common', 'clay', 'hermitCup', 'cup', 'tool', ['Hermit’s Cup', 'One cup, because she never had guests. She had a great many guests.']),
    FJ(9, 2, 'rare', 'silver', 'silenceSeal', 'seal', 'scroll', ['Seal of Silence', 'Pressed into the wax of every letter she never sent.'], { f: 1 }),
    FJ(9, 3, 'legendary', 'glass', 'moonThaw', 'sphereThaw', 'sphere', ['Moon of the Thaw', 'The last winter moon, already dripping at the edges. Of the three, this one holds the spring.'], { key: 1, v: 1900 }),
    FJ(10, 3, 'original', 'gold', 'auroraLantern', 'aurora', 'sphere', ['The Aurora Lantern', 'Three moons, one long night, and the lantern that keeps the northern lights when the sky has no room for them.'])
  ],
  paths: [[0, 1], [1, 3], [3, 2], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]]
};

// theme: colours of the panels on that map. pal: colours of the ground. land: shape, see map.js.
const WORLDS = [
  {
    id: 'island', land: 'island', sites: SITES, relics: RELICS, paths: PATHS, price: 0,
    name: { en: 'Baldur’s Island' }, line: { en: 'A ring of land around a black lake.' }, keys: { en: 'The Three Spheres Set' },
    done: { en: 'Baldur, the lost relic. Three spheres, one light, and the seeker who listened.' }, mark: { en: 'The stone has spoken. The Black Mirror is marked on your map.' }, need: { en: 'The water opens only for the three spheres. You carry {n} of 3.' },
    order: { en: TEXT.en.order }, alt: { en: TEXT.en.alt },
    pal: { bed: '#16302f', wet: '#6f6a4c', sand: '#b39b69', grass: '#637a40', dark: '#35523a', heath: '#75604f', rock: '#6d7478', rock2: '#454c54', snow: '#cfdce2', ash: '#3a3736', salt: '#dfe5df', peat: '#40382a', road: '#c8b081' },
    sea: { deep: [.003, .040, .054], shal: [.012, .180, .200], foam: [.22, .52, .52], glint: 1, night: '#0b2a30', haze: '#0d424d' }, light: ['#cfe4f2', '#ff9d45', '#7fc0cf', '#16302a'],
    theme: { sea: '#0b2a30', p0: '#0b3236', p1: '#10393c', p2: '#0d3437', p3: '#114245', d1: '#0a2628', h1: '#1b4f50', s1: '#1f5a59', s2: '#0b2b2e', r1: '#2a6d69', r2: '#0c3033', r3: '#061b1e', line: '#2b6462', mute: '#b3cbc2', sil: '#0a2023' }
  },
  {
    id: 'sands', land: 'sands', sites: SANDS.sites, relics: SANDS.relics, paths: SANDS.paths, price: 1500,
    name: { en: 'The Silent Sands' }, line: { en: 'Red mesas and old dunes around a crater without shadows.' }, keys: { en: 'The three suns' },
    done: { en: 'The Sun Boat. Three suns, no shadow, and the seeker who dug at midnight.' }, mark: { en: 'The stone has spoken. The Buried Sun is marked on your map.' }, need: { en: 'The crater opens only for the three suns. You carry {n} of 3.' },
    order: { en: ['THE', 'SUN', 'SETS', 'TWICE', 'WHERE', 'NO', 'SHADOW', 'FALLS', 'ON', 'STONE'] }, alt: { en: 'WHERE NO SHADOW FALLS ON STONE THE SUN SETS TWICE' },
    pal: { bed: '#4a2a1e', wet: '#8f5b38', sand: '#d9a865', grass: '#cf955a', dark: '#b5713f', heath: '#c98550', rock: '#a64f33', rock2: '#6f2f22', snow: '#d98a55', ash: '#6b3b2a', salt: '#b9c2a0', peat: '#7a3a28', road: '#f0d3a0' },
    sea: { deep: [.040, .013, .010], shal: [.200, .075, .035], foam: [.50, .27, .13], glint: .35, night: '#2b1418', haze: '#4a231f' }, light: ['#ffe2c4', '#ff7a4a', '#c98f9a', '#3a1c14'],
    theme: { sea: '#2b1418', p0: '#48201f', p1: '#502624', p2: '#421d1d', p3: '#5b2c28', d1: '#2c1213', h1: '#7a3b31', s1: '#8a4535', s2: '#371718', r1: '#94492f', r2: '#431c1b', r3: '#210c0e', line: '#8a4c3e', mute: '#e2c0ab', sil: '#2a1011' }
  },
  {
    id: 'fjord', land: 'fjord', sites: FJORD.sites, relics: FJORD.relics, paths: FJORD.paths, price: 2500,
    name: { en: 'The White Fjord' }, line: { en: 'Ice, long inlets and a light under the frozen lake.' }, keys: { en: 'The three winter moons' },
    done: { en: 'The Aurora Lantern. Three moons, one long night, and the seeker who walked out onto the ice.' }, mark: { en: 'The stone has spoken. The Moonlit Lake is marked on your map.' }, need: { en: 'The ice opens only for the three moons. You carry {n} of 3.' },
    order: { en: ['UNDER', 'THREE', 'MOONS', 'THE', 'LIGHT', 'WAITS', 'FOR', 'ONE', 'LONG', 'NIGHT'] }, alt: { en: 'THE LIGHT WAITS UNDER THREE MOONS FOR ONE LONG NIGHT' },
    pal: { bed: '#1b3b52', wet: '#5d7f92', sand: '#a9c3cf', grass: '#cfdfe6', dark: '#7f9fae', heath: '#b4cad5', rock: '#5f7684', rock2: '#3f5361', snow: '#f7fcff', ash: '#5f7684', salt: '#f7fcff', peat: '#5f7684', road: '#fff' },
    sea: { deep: [.006, .03, .07], shal: [.03, .16, .26], foam: [.5, .7, .78], glint: .8, night: '#0a2236', haze: '#123a55' }, light: ['#d8ecff', '#a5d4ff', '#8fc8e0', '#142a3a'],
    theme: { sea: '#0a2236', p0: '#0c2a3e', p1: '#113248', p2: '#0e2c42', p3: '#153a54', d1: '#0a2132', h1: '#1d4766', s1: '#235273', s2: '#0b2537', r1: '#2f6a8f', r2: '#0d2c41', r3: '#061624', line: '#2f5f80', mute: '#b8cbdb', sil: '#091c2b' }
  },
  { id: 'ember', land: 'ember', soon: true, sites: [], relics: [], paths: [], name: { en: 'Ember Mountain' }, line: { en: 'A volcano that only pretends to sleep.' }, pal: { bed: '#120a10', wet: '#2a1a1c', sand: '#3a2826', grass: '#4a332c', dark: '#33231f', heath: '#5b3a2c', rock: '#2b2224', rock2: '#1a1416', snow: '#ff7a2f', ash: '#2b2224', salt: '#4a332c', peat: '#2b2224', road: '#ff9a4a' }, sea: { deep: [.012, .006, .02], shal: [.05, .02, .05] } }
];

/* ---------- the economy, in one place ---------- */
// All amounts are Gems, the game's currency: earned in the game or bought in packs in the apps, never cashed out. Change them here, nowhere else. Shop prices in euros are in shop.js (EUR).
// Every price in $BALDUR (here, GOODS in words.js and style.js, DETECTORS, TIERS and the relics' v in data.js) was first sized from a planned token distribution
// (1,000,000,000 in all). Players can only ever hold what comes out of the Game Treasury (300M), Liquidity (200M) and Marketing (50M): 550M. Sized for
// 100,000 players that is 5,500 $BALDUR each over the game's life, and that is what an engaged player's start costs: the First Steps bundle, one
// detector and its T2 upgrade, ten scan packs, a cloak, excavation and restoration kits. The founder's, development's and reserve's shares never count.
// For another number of players every price moves in proportion (10,000 players: ten times these).
const ECON = {
  start: 0,                                     // GDD v2.0: Gems come only from purchases, so a new player begins with none
  freeScans: 0, scanSecs: 7,                    // GDD v2.0: no Scans; a normal scan is free and powers the detector this many seconds
  deepCost: 0, deepRange: 1.6,                  // a deep scan reads one level deeper and hears further (its price is energy.deep)
  digCost: 3, digHit: .4,                       // "Excavate" on the map: price of a blind dig, and how often it brings up a relic instead of scrap
  odds: [.70, .24, .06], perGround: 7, scrapGround: 14,   // chance of the shallow, middle and deep relic of a site; relics and pieces of scrap in each fresh patch of ground
  energy: { max: 60, every: 12, scan: 1, dig: 5, deep: 5, cap: 120, kitEvery: 5, level: 5, refills: 3 },   // GDD v2.0 §4.1 with the founder's change of 24 Dec 2026: natural cap, minutes per point, a scan, an excavation, the Deep Scan surcharge, the hard cap with refills, a kit every 5 levels, Energy per new level, paid refills a day
  scrap: 0,                                     // scrap no longer turns into scans (GDD v2.0 §6.5)
  guide: { common: 15, uncommon: 55, rare: 170, epic: 390, legendary: 1500, mythic: 1150 },   // guide prices for a pristine piece. The game never pays them.
  setBonus: 1.5, keyBonus: 2,                   // guide price of a full site set, and of the key set of a map, against its pieces
  solve: 0, solveGive: { kits: 2, restore: 2 }, keyRefund: 390,   // a solved inscription pays kits and restoration tools, never Gems; unused map keys were refunded at the price paid
  fee: .05,                                     // taken from every sale between players
  bulk: 3, bulkOff: .10,                        // this many different items in the cart take this much off
  stall: { n: 10, hours: 12, refresh: 45, markup: 1.15 },   // the trader in the market: 10 relics for 12 hours, a fresh set costs this much, prices this much above the guide
  caps: { mend: .5, trader: .15, thrift: .25 },   // the most that talismans, abilities, mythic relics and capes may add up to for these effects together
  testMarket: false,                            // test lots and test buyers, so one person can try the market. Set to false at launch.
  pay: true, trade: true,                       // the shop and trading with players (the website and the apps can close them: site/config.js, flags).
  chain: false,                                 // not used
  demo: true,                                   // a visitor without an account: the balance is demo money that stays in this browser
  topUp: 0                                      // free Gems for tests only. 0 keeps it closed.
};
