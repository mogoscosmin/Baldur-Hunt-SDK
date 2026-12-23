// Fifty more relics in ten collections of five, five collections on each map, and more kinds of scrap.
// c: the collection. t: the kind, which decides the talisman bonus. ab: the relic's own ability as a talisman, and how much
// (a share for the % ones, a whole number for points and scans). draw: the drawing it is made from, in its own metal.
// Each player's ground holds only three of a collection's five pieces (inGround): the other two come from other players or the Trader's Stall.
const COLLS = {
  ferry: { r: 'common', w: 0, en: ['The Ferry Toll', 'What the dead paid to cross, and what the living paid to come back.'] },
  shep: { r: 'common', w: 0, en: ['Shepherd’s Year', 'Four seasons on the fold, kept in four small things and one star.'] },
  smith: { r: 'uncommon', w: 0, en: ['The Smith’s Apprentice', 'Everything he made before he was allowed to make swords.'] },
  tide: { r: 'rare', w: 0, en: ['Tidewatch', 'The keepers who counted the sea.'] },
  crown: { r: 'epic', w: 0, en: ['The Drowned Crown', 'The regalia of a king who ruled from the bottom of the lake.'] },
  ledger: { r: 'uncommon', w: 1, en: ['Caravan Ledger', 'Proof of every deal on the road, honest or not.'] },
  kiln: { r: 'uncommon', w: 1, en: ['The Potter’s Kiln', 'Fired, cracked, mended and sold, in that order.'] },
  star: { r: 'rare', w: 1, en: ['Starfall Circle', 'Pieces of the night the stars fell on the desert.'] },
  jackal: { r: 'rare', w: 1, en: ['Jackal Court', 'The night court at the gate, where every soul was weighed.'] },
  light: { r: 'legendary', w: 1, en: ['The First Light', 'What the world used for light before there was a sun.'] },
  skald: { r: 'common', w: 2, en: ['The Skald’s Satchel', 'Everything a travelling poet needs, and a few things he borrowed.'] },
  hunt: { r: 'uncommon', w: 2, en: ['The Winter Hunt', 'What the hunters carried out onto the ice, and what they carried back.'] },
  whale: { r: 'rare', w: 2, en: ['Whalers’ Tally', 'Trade goods of the whale road, counted twice and believed once.'] },
  jarl: { r: 'epic', w: 2, en: ['The Jarl’s Hoard', 'The treasure a jarl hid from his own feast.'] },
  aurora: { r: 'legendary', w: 2, en: ['Lights of the North', 'Pieces of the sky that fell when the northern lights ran too low.'] }
};
const COLL_X = 1.8;   // guide price of a full collection sold as one lot, against its pieces
const R2 = (c, s, d, r, m, k, draw, t, ab, en, v) => ({ s, d, r, m, k, draw, t, c, ab, en, ...(v ? { v } : {}) });
const MORE = [
  [
    R2('ferry', 2, 1, 'common', 'bronze', 'ferryPenny', 'coinWave', 'coin', ['thrift', .03], ['Ferry Penny', 'Pressed into the bark with a thumb. The thumbprint is still there.']),
    R2('ferry', 4, 1, 'common', 'iron', 'oarRing', 'ring', 'ring', ['scrapWard', .10], ['Oar Ring', 'It held an oar to the boat. Now it holds nothing, very firmly.']),
    R2('ferry', 2, 1, 'uncommon', 'clay', 'tollTally', 'tile', 'scroll', ['trader', .05], ['Toll Tally', 'Every crossing scratched into clay. Someone paid twice.']),
    R2('ferry', 2, 2, 'uncommon', 'silver', 'boatBrooch', 'brooch', 'medal', ['gentle', 3], ['Boatman’s Brooch', 'Pinned to a cloak that went into the water without him.']),
    R2('ferry', 7, 2, 'rare', 'glass', 'farLantern', 'lamp', 'sphere', ['lantern', .12], ['Far-Shore Lantern', 'It burns brighter the further you are from home.']),
    R2('shep', 6, 1, 'common', 'bronze', 'shepHorn', 'horn', 'tool', ['kitSave', .05], ['Shepherd’s Horn', 'Two notes: come home, and come home now.']),
    R2('shep', 9, 1, 'common', 'gold', 'sprig', 'mistletoe', 'tool', ['lasting', .10], ['Midwinter Sprig', 'Hung over the fold door. The wolves found it unconvincing.']),
    R2('shep', 6, 2, 'uncommon', 'bronze', 'wolfTorc', 'torc', 'ring', ['scrapWard', .15], ['Wolf-Tooth Torc', 'Made from the wolf that came in as a necklace.']),
    R2('shep', 0, 1, 'uncommon', 'silver', 'herdCup', 'cup', 'tool', ['thrift', .05], ['Herdsman’s Cup', 'Traded for a lamb at the barrow feast. The lamb got the better deal.']),
    R2('shep', 5, 2, 'rare', 'silver', 'lambDisc', 'sunDisc', 'medal', ['mythEar', .20], ['Lambing Star Disc', 'Holes for the stars that say when the lambs will come.']),
    R2('smith', 3, 1, 'common', 'iron', 'spearhead', 'spear', 'tool', ['smelt', 1], ['Practice Spearhead', 'It points slightly left, like its maker.']),
    R2('smith', 3, 2, 'uncommon', 'iron', 'appArmring', 'armring', 'ring', ['smelt', 1], ['Apprentice’s Armring', 'Too big for him. He grew into it eventually.']),
    R2('smith', 8, 1, 'uncommon', 'bronze', 'shortScale', 'scale', 'medal', ['trader', .05], ['Short Weight Scale', 'He sold by the pound and lied by the ounce.']),
    R2('smith', 3, 3, 'rare', 'iron', 'emberHelm', 'helm', 'mask', ['gentle', 5], ['Ember Helm', 'Forged for a king who never came to collect it.']),
    R2('smith', 5, 2, 'rare', 'silver', 'stormBlade', 'blade', 'tool', ['scrapWard', .20], ['Storm-Quenched Blade', 'Quenched in the beacon’s ashes. It hums before a storm.']),
    R2('tide', 7, 1, 'uncommon', 'ivory', 'tideWhistle', 'horn', 'tool', ['mythEar', .15], ['Tide Whistle', 'Blown at low water. The sea answered at high water.']),
    R2('tide', 4, 2, 'rare', 'silver', 'keeperRing', 'ring', 'ring', ['lasting', .25], ['Keeper’s Ring', 'Passed from hand to hand at every change of watch.']),
    R2('tide', 7, 2, 'rare', 'silver', 'tideObol', 'coinWave', 'coin', ['thrift', .08], ['Tidewatch Obol', 'Paid to the keepers for every ship that came home. Few were paid twice.']),
    R2('tide', 7, 3, 'epic', 'gold', 'serpentArmlet', 'serpent', 'ring', ['deepOff', 1], ['Sea-Serpent Armlet', 'It coils tighter when a storm is coming.']),
    R2('tide', 5, 3, 'epic', 'glass', 'lightHeart', 'spherePast', 'sphere', ['lantern', .16], ['Lighthouse Heart', 'The beacon’s flame, kept in glass the night the watch went out.']),
    R2('crown', 4, 2, 'rare', 'silver', 'pearlPin', 'pin', 'medal', ['gentle', 5], ['Lake Pearl Pin', 'Grown around a lie the king told. It is a very large pearl.']),
    R2('crown', 7, 2, 'rare', 'gold', 'reedSceptre', 'spear', 'tool', ['luckyDig', 8], ['Reed Sceptre', 'It bent with the current instead of breaking. So did the king.']),
    R2('crown', 4, 3, 'epic', 'bronze', 'weedHelm', 'helm', 'mask', ['lasting', .35], ['Weed-Crowned Helm', 'Green with weed and older than the stair.']),
    R2('crown', 2, 3, 'epic', 'gold', 'undertowRing', 'armring', 'ring', ['thrift', .12], ['Undertow Ring', 'Lost in the lake, found in the ferryman’s mud. Water keeps secrets badly.']),
    R2('crown', 8, 3, 'legendary', 'gold', 'drownedCrown', 'crown', 'ring', ['mend', .20], ['The Drowned Crown', 'Salt kept it perfect, and kept the king’s temper too.'], 3100)
  ],
  [
    R2('ledger', 6, 1, 'common', 'silver', 'halfCoin', 'coinCamel', 'coin', ['trader', .03], ['Clipped Half-Coin', 'Cut in two to seal a deal. The other half is out there somewhere.']),
    R2('ledger', 0, 2, 'uncommon', 'silver', 'ledgerSeal', 'seal', 'scroll', ['mend', .08], ['Ledger Seal', 'Stamped on every page, including the pages that were torn out.']),
    R2('ledger', 0, 1, 'uncommon', 'bronze', 'camelBell', 'bell', 'medal', ['kitSave', .08], ['Lead Camel’s Bell', 'It rang at every step for a thousand miles. The camel was not asked.']),
    R2('ledger', 6, 2, 'rare', 'iron', 'northWeight', 'weight', 'coin', ['smelt', 2], ['Weight of the North', 'Carried south by the salt traders. It weighs a little more in the cold.']),
    R2('ledger', 7, 3, 'rare', 'gold', 'brokerEye', 'eye', 'mask', ['luckyDig', 8], ['The Broker’s Eye', 'It saw every price and forgot none of them.']),
    R2('kiln', 3, 1, 'common', 'clay', 'thumbPot', 'jug', 'tool', ['mend', .05], ['Thumb Pot', 'An apprentice’s first pot. It leaks in two directions.']),
    R2('kiln', 3, 1, 'common', 'clay', 'glazeShard', 'tile', 'scroll', ['gentle', 2], ['Blue Glaze Shard', 'The only blue that ever came out right.']),
    R2('kiln', 3, 2, 'uncommon', 'iron', 'kilnKey', 'key', 'tool', ['luckyDig', 5], ['Kiln Key', 'Locks the kiln so nobody opens it too early. Everybody does.']),
    R2('kiln', 4, 2, 'rare', 'clay', 'lotusBowl', 'cup', 'sphere', ['mend', .12], ['Lotus Bowl', 'Painted inside, so only the one who drinks can see it.']),
    R2('kiln', 3, 3, 'rare', 'gold', 'kilnMedal', 'medal', 'medal', ['kitSave', .12], ['Kiln Medal', 'For the potter whose pots survived the firing. There was one.']),
    R2('star', 8, 1, 'uncommon', 'glass', 'starBead', 'frost', 'sphere', ['lantern', .08], ['Fallen Star Bead', 'Cold to the touch in summer, warm in winter.']),
    R2('star', 5, 2, 'rare', 'iron', 'meteorPin', 'pin', 'medal', ['scrapWard', .20], ['Meteor Iron Pin', 'Hammered from a stone that fell beside the tower.']),
    R2('star', 5, 2, 'rare', 'silver', 'starHarp', 'harp', 'tool', ['mythEar', .20], ['Star Harp', 'Each string is tuned to a star. One is always out of tune.']),
    R2('star', 5, 3, 'epic', 'silver', 'cometDiadem', 'crown', 'ring', ['luckyDig', 12], ['Comet Diadem', 'She wore it to count the stars. It counted with her.']),
    R2('star', 8, 3, 'legendary', 'gold', 'starHeart', 'spherePast', 'sphere', ['deepOff', 2], ['Heart of the Fallen Star', 'It still remembers falling, and slows every scan around it.'], 2800),
    R2('jackal', 7, 1, 'uncommon', 'bronze', 'petToken', 'coinStar', 'coin', ['thrift', .05], ['Petitioner’s Token', 'You paid to be heard. Being listened to cost extra.']),
    R2('jackal', 7, 2, 'uncommon', 'clay', 'clerkMask', 'mask', 'mask', ['mend', .08], ['Clerk’s Mask', 'Worn so that nobody knew who wrote down the verdict.']),
    R2('jackal', 7, 2, 'rare', 'gold', 'gateScales', 'scale', 'medal', ['trader', .08], ['Scales of the Gate', 'One pan for the heart, one for the feather. The feather has never lost.']),
    R2('jackal', 2, 3, 'epic', 'gold', 'jackalCollar', 'torc', 'ring', ['scrapSense', 1], ['Jackal Collar', 'Taken from the statue’s dog. The statue has not noticed yet.']),
    R2('jackal', 1, 3, 'epic', 'gold', 'judgeEye', 'eye', 'mask', ['mythEar', .30], ['Judge’s Eye', 'Dropped down the well by a judge who wanted to forget a verdict.']),
    R2('light', 8, 2, 'rare', 'gold', 'emberChalice', 'cup', 'sphere', ['smelt', 2], ['Ember Chalice', 'It holds fire as if it were water, and spills about as much.']),
    R2('light', 9, 3, 'epic', 'gold', 'lanternTree', 'tree', 'tool', ['kitSave', .16], ['Lantern Tree', 'Its gold leaves light up one by one at dusk.']),
    R2('light', 2, 3, 'epic', 'gold', 'sunstone', 'sunDisc', 'medal', ['deepOff', 1], ['Sunstone Disc', 'The colossus held it up to the sun once, and once was enough.']),
    R2('light', 4, 3, 'legendary', 'ivory', 'twilightHorn', 'horn', 'tool', ['mythEar', .40], ['Twilight Horn', 'Blown at the end of the world, and at the start of the next.']),
    R2('light', 8, 3, 'legendary', 'glass', 'firstFlame', 'spherePast', 'sphere', ['thrift', .15], ['The First Flame', 'The spark the three spheres were lit from. It waited under the sand.'], 3600)
  ],
  [
    R2('skald', 1, 1, 'common', 'bronze', 'skaldPenny', 'coinStar', 'coin', ['thrift', .03], ['Skald’s Penny', 'Thrown at the skald to make him stop. He kept every one.']),
    R2('skald', 3, 1, 'common', 'ivory', 'runeTally', 'tile', 'scroll', ['gentle', 2], ['Rune Tally', 'Every verse counted in notches. The long sagas needed a second stick.']),
    R2('skald', 6, 1, 'uncommon', 'bronze', 'tuningKey', 'key', 'tool', ['kitSave', .05], ['Tuning Key', 'It tunes the harp. Nothing has ever tuned the skald.']),
    R2('skald', 9, 2, 'uncommon', 'silver', 'skaldCup', 'cup', 'tool', ['mend', .06], ['Skald’s Cup', 'Filled once for every verse. The sagas grew longer every year.']),
    R2('skald', 5, 2, 'rare', 'silver', 'wordBrooch', 'brooch', 'medal', ['lantern', .1], ['Word-Hoard Brooch', 'Given by a jarl for a poem about the jarl. It was a long poem.']),
    R2('hunt', 1, 1, 'common', 'iron', 'snareRing', 'ring', 'ring', ['scrapWard', .10], ['Snare Ring', 'Set for a hare. It caught a hunter, twice.']),
    R2('hunt', 4, 2, 'uncommon', 'ivory', 'clawAmulet', 'pin', 'medal', ['gentle', 3], ['Bear-Claw Amulet', 'It came off the bear in a fair fight. The bear disputes this.']),
    R2('hunt', 7, 2, 'uncommon', 'iron', 'hunterSeax', 'dagger', 'tool', ['smelt', 1], ['Hunter’s Seax', 'Short enough for the ice, sharp enough for the argument afterwards.']),
    R2('hunt', 0, 2, 'rare', 'silver', 'huntHorn', 'horn', 'tool', ['mythEar', .15], ['Hunting Horn', 'Its note carries over three valleys and comes back with news.']),
    R2('hunt', 1, 3, 'rare', 'gold', 'elkMedal', 'medal', 'medal', ['luckyDig', 6], ['Great Elk Medal', 'Struck for the hunter who let the great elk go.']),
    R2('whale', 8, 1, 'uncommon', 'bronze', 'oilWeight', 'weight', 'coin', ['trader', .05], ['Blubber Weight', 'Weighs exactly one barrel of oil, if the barrel is honest.']),
    R2('whale', 2, 2, 'rare', 'silver', 'seaRoadCoin', 'coinWave', 'coin', ['thrift', .08], ['Sea-Road Coin', 'Good in every harbour from here to the edge of the ice.']),
    R2('whale', 8, 2, 'rare', 'ivory', 'scrimshaw', 'tile', 'scroll', ['lantern', .12], ['Scrimshaw Plaque', 'A whale carved on a whale’s tooth. It looks pleased about it.']),
    R2('whale', 2, 3, 'epic', 'gold', 'narwhalRing', 'serpent', 'ring', ['deepOff', 1], ['Narwhal Ring', 'Made from the one tooth the narwhal will not miss.']),
    R2('whale', 7, 3, 'epic', 'silver', 'iceScales', 'scale', 'medal', ['lasting', .3], ['Ice-Trader’s Scales', 'Weighed in winter, sold in summer, and somehow always lighter.']),
    R2('jarl', 6, 2, 'rare', 'gold', 'feastGoblet', 'cup', 'sphere', ['mend', .12], ['Feast Goblet', 'It holds exactly one boast.']),
    R2('jarl', 6, 3, 'epic', 'gold', 'jarlArmring', 'armring', 'ring', ['kitSave', .14], ['Jarl’s Arm-Ring', 'Handed out to loyal men. He kept a spare, just in case.']),
    R2('jarl', 5, 3, 'epic', 'silver', 'mootSceptre', 'spear', 'tool', ['gentle', 6], ['Moot Sceptre', 'Whoever held it could speak. Whoever spoke too long had it taken back.']),
    R2('jarl', 3, 3, 'epic', 'gold', 'jarlCirclet', 'diadem', 'ring', ['luckyDig', 10], ['Jarl’s Circlet', 'Thin, so it would fit under a helmet. He always wore the helmet.']),
    R2('jarl', 0, 3, 'legendary', 'gold', 'sunShield', 'sunDisc', 'medal', ['mend', .22], ['The Jarl’s Sun-Shield', 'Too heavy to fight with and too bright to hide behind, so he hung it over the door.'], 3200),
    R2('aurora', 0, 2, 'rare', 'glass', 'auroraShard', 'frost', 'sphere', ['lantern', .14], ['Aurora Shard', 'Green in the dark, and still moving.']),
    R2('aurora', 4, 3, 'epic', 'glass', 'polarBead', 'spherePresent', 'sphere', ['deepOff', 1], ['Polar Star Bead', 'It points north from any pocket.']),
    R2('aurora', 9, 3, 'epic', 'silver', 'veilPin', 'pin', 'medal', ['thrift', .12], ['Veil Pin', 'It pinned the northern lights to the sky for one night, until morning took it out.']),
    R2('aurora', 3, 3, 'legendary', 'silver', 'northCrown', 'crown', 'ring', ['mythEar', .40], ['Crown of the Northern Lights', 'It glows only when nobody important is watching.'], 3000),
    R2('aurora', 7, 3, 'legendary', 'glass', 'skyTear', 'spherePast', 'sphere', ['lasting', .40], ['Tear of the Sky', 'The northern lights frozen in one drop. It hums at the pitch of the wind on the ice.'], 3500)
  ]
];
// Appended after each map's own relics, so the places of the old ones in a save stay the same.
const ALIAS = {};
MORE.forEach((L, w) => { for (const r of L) { WORLDS[w].relics.push(r); ALIAS[r.k] = r.draw; DRAW[r.k] = DRAW[r.draw]; TKIND[r.k] = r.t; } });
// The White Fjord's own drawings: three winter moons and the lantern under the lake.
Object.assign(DRAW, {
  sphereFrost(m, d) { P.disc(m, .8); lo(d); for (let i = 0; i < 6; i++) { d.save(); d.rotate(i / 6 * TAU); P.line(d, [0, -.13, 0, -.6], .05); P.line(d, [-.13, -.5, 0, -.38, .13, -.5], .04); P.line(d, [-.09, -.3, 0, -.23, .09, -.3], .035); d.restore(); } hi(d); P.disc(d, .1); lo(d); P.circ(d, .7, .03); },
  sphereNight(m, d) { P.disc(m, .8); lo(d); P.path(d, 'M.12 -.5A.52 .52 0 1 0 .12 .5A.4 .4 0 1 1 .12 -.5Z'); hi(d); for (const [x, y, r] of [[.4, -.32, .05], [.52, .06, .04], [.34, .4, .05], [.2, -.1, .03], [.58, -.2, .03]]) P.disc(d, r, x, y); lo(d); P.circ(d, .7, .03); },
  sphereThaw(m, d) { P.disc(m, .8); hi(d); P.arc(d, 0, .02, .28, Math.PI, TAU, .06); P.ray(d, 9, .36, .52, .04, Math.PI * 1.06); lo(d); d.lineCap = 'round'; for (let k = 0; k < 3; k++) { d.lineWidth = .05; d.beginPath(); for (let x = -.56; x <= .56; x += .04) d.lineTo(x, .16 + k * .16 + Math.sin(x * 11 + k * 1.7) * .04); d.stroke(); } P.circ(d, .7, .03); },
  aurora(m, d) { P.circ(m, .11, .07, 0, -.86); P.poly(m, [-.48, -.56, 0, -.8, .48, -.56]); P.path(m, 'M-.46 -.56L.46 -.56L.54 .48L-.54 .48Z'); P.cut(m, () => P.path(m, 'M-.34 -.44L.34 -.44L.4 .36L-.4 .36Z')); P.poly(m, [-.66, .48, .66, .48, .52, .74, -.52, .74]); P.disc(m, .13, -.17, -.17); P.disc(m, .13, .17, -.17); P.disc(m, .13, 0, .14); P.line(m, [0, -.44, 0, .36], .05);
    hi(d); P.circ(d, .13, .035, -.17, -.17); P.circ(d, .13, .035, .17, -.17); P.circ(d, .13, .035, 0, .14); lo(d); P.line(d, [-.42, -.5, .42, -.5], .04); P.line(d, [-.6, .56, .6, .56], .04); hi(d); for (let i = -2; i <= 2; i++) P.disc(d, .035, i * .2, .63); }
});
// Relics painted later (the owner's pictures): shown as their painted scene and cut-out, like the first painted ones.
const SCENES = ['sunDawn', 'twilightHorn', 'sunNoon', 'starHeart', 'sunDusk', 'firstFlame', 'sunBoat', 'auroraLantern', 'moonFrost', 'tideCompass', 'oracleSight', 'lastScales', 'nightSky'];
for (const W of WORLDS) for (const r of W.relics) if (SCENES.includes(r.k)) r.p = 1;
// Base relics drawn from another drawing (the third map's): the same aliases as the collections above.
for (const W of WORLDS) for (const r of W.relics) if (r.draw && !(r.k in ALIAS)) { ALIAS[r.k] = r.draw; DRAW[r.k] = DRAW[r.draw]; TKIND[r.k] = r.t; }

/* ---------- forged relics: three rare or epic relics of one map, melted down into one ---------- */
// need: the three relics of that map (by their key) that the forge takes. ab and ab2: two abilities at once. keep: a talisman that never wears down.
// They are never found in the ground (s: -1), never sold at the Trader's Stall, and the forge itself is run by the game server.
const FORGE = [
  [
    { k: 'tideCompass', draw: 'astrolabe', m: 'gold', t: 'ring', ab: ['lantern', .25], ab2: ['deepOff', 1], need: ['moon', 'chart', 'tidering'], v: 3400, en: ['The Tidecaller’s Compass', 'A moon dial, a chart of currents and a keeper’s ring, forged into one. It points at whatever the sea is hiding, and it is rarely wrong.'] },
    { k: 'oracleSight', draw: 'mask', m: 'gold', t: 'mask', ab: ['gentle', 8], ab2: ['thrift', .15], need: ['oracle', 'sigil', 'vane'], v: 3600, en: ['Oracle’s Second Sight', 'The oracle’s mask, set with salt and turned by the vane. It sees the blow coming before the shovel does.'] }
  ],
  [
    { k: 'lastScales', draw: 'scale', m: 'gold', t: 'medal', ab: ['trader', .20], ab2: ['smelt', 3], need: ['feather', 'beads', 'dagger'], v: 3400, en: ['Scales of the Last Bargain', 'The weighing feather, the necklace of yeses and the caravan dagger, melted into one pair of scales. Nobody has ever won an argument against them.'] },
    { k: 'nightSky', draw: 'astrolabe', m: 'silver', t: 'sphere', ab: ['lantern', .30], ab2: ['kitSave', .20], need: ['astrolabe', 'mirror', 'cat'], v: 3600, en: ['Eye of the Night Sky', 'Her astrolabe, the moon mirror and the kiln cat, forged together on a night without a moon. It sees in the dark and does not blink.'] }
  ],
  [
    { k: 'winterHelm', draw: 'helm', m: 'silver', t: 'mask', ab: ['gentle', 10], ab2: ['lasting', .30], need: ['jarlHelm', 'antlerCrown', 'selkieMirror'], v: 3800, en: ['Helm of the Long Winter', 'A jarl’s helm crowned with antlers and lined with the selkie’s mirror. Whoever wears it digs as if the ground had asked to be handled gently.'] },
    { k: 'iceOrrery', draw: 'sphereFuture', m: 'glass', t: 'sphere', ab: ['deepOff', 2], ab2: ['thrift', .12], need: ['iceAstrolabe', 'watchLantern', 'whaleHarp'], v: 3800, en: ['The Ice Orrery', 'The ice-reader’s astrolabe, the watch lantern and the whale harp, frozen into one turning sky. Deep ground answers to it as if it were shallow.'] }
  ]
];
FORGE.forEach((L, w) => { for (const f of L) { const made = f.need.map(k => WORLDS[w].relics.findIndex(r => r.k === k)); if (made.some(k => k < 0)) throw new Error('forge ' + f.k); WORLDS[w].relics.push({ s: -1, d: 3, r: 'legendary', m: f.m, k: f.k, draw: f.draw, t: f.t, ab: f.ab, ab2: f.ab2, made, keep: 1, v: f.v, en: f.en }); ALIAS[f.k] = f.draw; DRAW[f.k] = DRAW[f.draw]; TKIND[f.k] = f.t; } });
// Forged relics are added above, after the painted scenes were marked: mark the painted ones among them too.
for (const L of FORGE) for (const f of L) for (const W of WORLDS) for (const r of W.relics) if (r.k === f.k && SCENES.includes(r.k)) r.p = 1;
const forgeOf = w => WORLDS[w].relics.map((r, k) => k).filter(k => WORLDS[w].relics[k].made), isMade = r => !!(r && r.made);
// A forged relic has no zone: s is -1, and every map answers sites[-1] with the forge, so pages that name a relic's zone stay whole.
for (const W of WORLDS) if (W.sites.length) W.sites[-1] = { forge: 1, ground: 'grass', x: 0, z: 0, en: ['The Forge', 'The anvil at the forge', 'Made, not found: three relics of this map forged into one.'] };

const collKeys = (w, c) => WORLDS[w].relics.map((r, k) => k).filter(k => WORLDS[w].relics[k].c === c);
// The three pieces of a collection in this player's ground: the same for the whole game, different for each player.
const groundMemo = {};
function inGround(w, k) {
  const r = WORLDS[w].relics[k]; if (!r || !r.c) return true; const id = `${S.seed}.${w}.${r.c}`;
  if (!groundMemo[id]) { const ks = collKeys(w, r.c), out = new Set(); let i = 0; const h = [...r.c].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7); while (out.size < 2 && i < 50) out.add(ks[Math.floor(hash2(S.seed % 1e6 + w * 977, h + i++) * ks.length)]); groundMemo[id] = ks.filter(q => !out.has(q)); }
  return groundMemo[id].includes(k);
}

/* ---------- abilities of the new relics, while they are talismans ---------- */
// These two change how often tradable relics turn up: closed where the site says so (ECON.luckFx), until the legal check.
const AB_ODDS = ['mythEar', 'luckyDig'];
const abList = r => r ? [r.ab, r.ab2].filter(Boolean) : [];
const abFx = key => (AB_ODDS.includes(key) && ECON.luckFx === false) ? 0 : S.tal.reduce((a, o) => { if (!o || o.c <= DIM) return a; return a + abList(WORLDS[o.w].relics[o.k]).reduce((b, q) => q[0] === key ? b + q[1] : b, 0); }, 0);
const abOne = ([k, v]) => { const T = t('abil')[k]; return T ? `${T[0]}: ${T[1].replace('{v}', Math.round(v * 100)).replace('{n}', v).replace('{s}', v > 1 ? 's' : '')}` : ''; }, abText = r => abList(r).map(abOne).filter(Boolean).join(' · ');

/* ---------- breaking a spare down in the workshop ---------- */
const SALVAGE = { common: { junk: 3 }, uncommon: { junk: 6 }, rare: { restore: 1 }, epic: { restore: 2 }, legendary: { kits: 1, restore: 2 } };
const salvageTx = r => { const g = SALVAGE[r.r]; if (!g) return ''; const m = t('salv'); return [g.kits && m.kits.replace('{n}', g.kits).replace('{s}', g.kits > 1 ? 's' : ''), g.restore && m.restore.replace('{n}', g.restore).replace('{s}', g.restore > 1 ? 's' : ''), g.junk && m.junk.replace('{n}', g.junk)].filter(Boolean).join(' + '); };
function salvage(w, k) {
  if (SV.on) return SV.salvage(w, k);
  const r = WORLDS[w].relics[k], g = SALVAGE[r.r], q = [...copies(k, w)].sort((a, b) => a - b); if (!g || !q.length) return false;
  takeAt(w, k, q[0]); if (g.junk) S.junk += g.junk; if (g.restore) S.restore += g.restore; if (g.kits) S.kits += g.kits; save(); return true;
}

/* ---------- more kinds of scrap ---------- */
// w: the map it belongs to (none: both). s: the zone where it turns up most. n: pieces of scrap it gives. f: how often.
Object.assign(JUNK[0], { n: 1, f: 3 }); Object.assign(JUNK[1], { w: 0, s: 6, n: 1, f: 3 }); Object.assign(JUNK[2], { w: 0, s: 7, n: 1, f: 3 }); Object.assign(JUNK[3], { w: 0, s: 3, n: 1, f: 3 });
const J2 = (k, draw, m, w, s, n, f, en) => ({ k, draw, m, w, s, n, f, en });
JUNK.push(
  J2('jHook', 'pin', 'iron', 0, 4, 1, 3, 'Rusty fish hook'), J2('jRivet', 'nail', 'iron', 0, 7, 1, 3, 'Ship’s rivet'), J2('jBlank', 'key', 'bronze', 0, 0, 1, 1.5, 'Snapped key blank'),
  J2('jTongue', 'pin', 'iron', 0, 9, 1, 1.5, 'Frozen buckle tongue'), J2('jRim', 'armring', 'bronze', 0, 2, 2, 1.5, 'Pot rim'), J2('jLadle', 'spear', 'iron', 0, 3, 2, 1.5, 'Broken ladle'),
  J2('jPeg', 'nail', 'iron', 1, 0, 1, 3, 'Tent peg'), J2('jShard', 'tile', 'clay', 1, 3, 1, 3, 'Clay shard'), J2('jBlob', 'fulgurite', 'glass', 1, 8, 1, 3, 'Glass blob'),
  J2('jSpoon', 'feather', 'bronze', 1, 6, 1, 1.5, 'Bent spoon'), J2('jStub', 'arrow', 'iron', 1, 7, 1, 1.5, 'Arrowhead stub'), J2('jHandle', 'torc', 'iron', 1, 1, 2, 1.5, 'Bucket handle'),
  J2('jClapper', 'bell', 'bronze', 1, 0, 3, .4, 'Bell clapper'), J2('jLeaf', 'feather', 'gold', 1, 9, 3, .4, 'Gold-leaf flake'),
  J2('jFishHook', 'pin', 'iron', 2, 8, 1, 3, 'Bent fish hook'), J2('jSledNail', 'nail', 'iron', 2, 1, 1, 3, 'Sled nail'), J2('jIceGlass', 'fulgurite', 'glass', 2, 6, 1, 3, 'Lump of old glass'),
  J2('jHoop', 'armring', 'iron', 2, 4, 2, 1.5, 'Barrel hoop'), J2('jAdze', 'spear', 'iron', 2, 3, 2, 1.5, 'Broken adze'), J2('jIceBead', 'frost', 'glass', 2, 0, 3, .4, 'Ice-glass bead')
);
for (const j of JUNK) if (j.draw) { ALIAS[j.k] = j.draw; DRAW[j.k] = DRAW[j.draw]; }
// A piece of scrap for zone i of the map in use: that map's kinds, three times as likely in the zone where each belongs.
function pickJunk(i) { const L = JUNK.map((j, n) => n).filter(n => JUNK[n].w == null || JUNK[n].w === S.world), wt = n => (JUNK[n].f || 1) * (JUNK[n].s === i ? 3 : 1); let x = Math.random() * L.reduce((a, n) => a + wt(n), 0); for (const n of L) if ((x -= wt(n)) < 0) return n; return L[0]; }

Object.assign(TEXT.en, {
  abil: { thrift: ['Thrift', '{v}% chance a scan is not used up'], scrapWard: ['Scrap Ward', '{v}% less scrap in fresh ground'], scrapSense: ['Scrap Sense', 'the detector tells scrap from relics'], smelt: ['Scrap Smelter', '{n} piece{s} of scrap less for a scan'],
    deepOff: ['Deep Discount', 'a deep scan costs {n} scan{s} less'], gentle: ['Gentle Hands', 'relics come up {n} points better'], mend: ['Restorer’s Favour', 'restoration {v}% cheaper'], lasting: ['Lasting Charm', 'talismans wear {v}% slower'],
    kitSave: ['Kit Saver', '{v}% chance a kit is not used up'], lantern: ['Bright Lantern', '{v}% brighter lantern'], mythEar: ['Mythic Ear', 'hears the day’s mythic relic {v}% further'], luckyDig: ['Lucky Dig', 'Excavate on the map finds a relic {n} points more often'], trader: ['Trader’s Friend', '{v}% cheaper at the Trader’s Stall'] },
  abTitle: 'Its own ability', abThrift: 'Thrift: that scan was free.', abKit: 'Kit Saver: the kit is still there.', notGround: 'Not in your ground: get it from other players or the Trader’s Stall.', inGround: 'In your ground',
  salv: { t: 'Break it down', l: 'A spare taken apart in the workshop gives: {g}.', done: 'Broken down: {g}.', kits: '{n} excavation kit{s}', restore: '{n} restoration use{s}', junk: '{n} scrap', no: 'This one cannot be broken down.' },
  collX: 'Collection'
});
