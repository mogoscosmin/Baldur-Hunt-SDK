// BALDUR: The Hunt. Texts (EN / RO), sites and relics.
// Everything here is fiction: no real coordinates, no real archaeological sites.

const TEXT = {
  en: {
    title: 'Baldur Hunt: The Lost Relic',
    tagline: 'Not everyone finds it.',
    intro: 'Three spheres were buried on this island so that no single hand could hold the light. Sweep the ground, trust your detector, and dig with care.',
    start: 'Start the hunt', resume: 'Continue the hunt',
    free: 'Free to play. A fictional world: relics have no cash value.',
    relics: 'Relics', rank: 'Rank', coil: 'Coil',
    museum: 'Museum', stone: 'Inscription', soundOn: 'Sound on', soundOff: 'Sound off', close: 'Close', back: 'Back to the map',
    pick: 'Choose a blue signal on the map.',
    scan: 'Scan the ground', ground: 'Ground', found: 'Found here',
    cleared: 'Every relic here has been found.',
    deepLeft: 'Something still lies too deep for your {coil}.',
    sweep: 'Move the coil slowly over the ground. Dig where the signal peaks.',
    sweepKeys: 'Drag to sweep, or use the arrow keys. Enter digs.',
    dig: 'Excavate', leave: 'Leave the site',
    signal: 'Signal', target: 'Target', depth: 'Depth',
    sNone: 'Quiet', sFaint: 'Faint', sGood: 'Good', sStrong: 'Exceptional',
    mIron: 'Iron', mBronze: 'Bronze', mSilver: 'Silver', mGold: 'Gold', mNone: 'None', mUnknown: 'Unknown',
    empty: 'Nothing but soil. The hole is marked so you can try elsewhere.',
    tooDeep: 'There is something down there, but deeper than your {coil} can read. Find more relics and come back.',
    dug: 'You already dug here.',
    shovel: 'Shovel', brush: 'Brush', condition: 'Condition',
    tipShovel: 'Cut the dark earth with the shovel. Each press takes off one layer. When the earth turns lighter, stop and take the brush.', tipNear: 'The earth has turned lighter, so the relic is close. Take the brush: from here the shovel can hit it.', tipFine: '{m} Brush off all the earth. The brush never harms it.', tipHard: 'This earth is packed hard and the brush will not move it. Use the shovel.', tipRock: 'A stone is in the way. Lift it out with the shovel.', tipHit: 'The shovel hit the relic: −{n}%. Switch to the brush.', tipLift: 'You can lift it now, but the earth still on it would tear pieces off. Brush it clean and it comes out whole.', tipClean: 'Out in one piece, without a scratch.', tipOut: 'It is out.', tipTorn: 'You pulled it out with earth still on it, and it lost some pieces.', pitTitle: 'Excavation site', pitSub: 'Carefully uncover what lies beneath the earth.', pitHow: 'Excavation instructions', freed: 'Uncovered', liftNow: 'Lift the relic', liftCond: 'now: {n}, {c}%', whyHit: 'Blows from the shovel: {n} (−{v}%).', whyPull: 'Lifted before it was clean (−{v}%).', whyClean: 'Lifted clean, without a single blow.',
    mats: { iron: 'Traces of iron: it takes a blow well.', bronze: 'Traces of bronze: it takes a blow well.', silver: 'Traces of silver: it scratches.', gold: 'Traces of gold: a soft metal, it scratches.', clay: 'Traces of clay: it breaks easily.', ivory: 'Traces of bone: it breaks easily.', paper: 'Traces of parchment: it tears easily.', glass: 'Traces of glass: it breaks very easily.', myth: 'You do not know this material.' },
    giveUp: 'Fill the hole',
    junk: 'Scrap', junkLine: 'Into the scrap bag. Every seeker has one.',
    keep: 'Take it to the museum', toss: 'Keep searching',
    common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', original: 'One of one',
    c3: 'Pristine', c2: 'Good', c1: 'Worn', c0: 'Damaged',
    fragGot: 'It carries a piece of the hidden inscription.',
    coilUp: 'New coil: {coil}. You can now read deeper signals.',
    rankUp: 'New rank: {rank}. You get {s} scans and an excavation kit.', lvUp: 'Level {n}! Energy full, scans received: {s}.', lvN: 'Level {n}',
    coils: ['bronze coil', 'silver coil', 'gold coil'],
    ranks: ['Explorer', 'Surveyor', 'Archivist', 'Keeper', 'Legend'],
    museumLine: '{n} of {t} relics found. Score {s}. Scrap collected: {j}.',
    unknown: 'Not found yet', unknownAt: 'Somewhere at {site}',
    stoneLine: 'The stone still shows worn traces of its ten symbols. Put each fragment onto the symbol it broke away from.', stonePick: 'Choose a fragment, then its place on the stone. You can also drag it.', stoneWhere: 'Now choose the matching symbol on the stone.', stoneNo: 'This symbol does not match. Look at the shape again.', stoneYes: 'It fits. The symbol means “{w}”.', stoneMore: 'You placed all the fragments you have. {n} are still in the ground.', stoneAt: 'Still in the ground at {s}', stoneSum: 'In place: {n} of 10. Fragments found: {m}.',
    stoneHave: 'You hold {n} of 10 pieces.', stoneNone: 'Relics marked with a rune carry the pieces. You have none yet.',
    stoneWrong: 'The cracks do not meet yet. {n} of 10 pieces sit where they belong.',
    stoneDone: 'The stone has spoken. The Black Mirror is marked on your map.',
    stoneClear: 'Clear', goMap: 'Show me on the map',
    spheresNeed: 'The water opens only for the three spheres. You carry {n} of 3.',
    listen: 'Your meter is dead here. Watch the pulse and listen: it quickens as you get closer.',
    endTitle: 'You found it', endLine: 'Baldur, the lost relic. Three spheres, one light, and the seeker who listened.',
    endStats: '{n} of {t} relics, score {s}.', endKeep: 'Keep exploring',
    reset: 'Start over', resetSure: 'Erase all progress?', yes: 'Erase', no: 'Keep it',
    loading: 'Raising the island', energy: 'Energy', enCost: 'Energy: {n}', enFull: 'Energy is full.', enNext: '+1 energy in {t}. Full in {f}.', noEnergy: 'Not enough energy for this excavation. It comes back over time (+1 every {m} minutes), fills up at every new level, and the shop has refills.', turnPhone: 'Turn your phone sideways to play', buySign: 'Your account is still loading. Try again in a moment.', bought: '{n}: bought and delivered.', buyWait: 'The store took the payment, but the game server has not confirmed it yet. The Gems arrive as soon as it does; nothing is lost.', buyFail: 'The purchase did not go through. Nothing was charged.', restored: 'Purchases checked: {n} delivered again.', restoreB: 'Restore purchases', soon: 'Coming soon', appT: 'Baldur Hunt on your phone', appL: 'Play the whole game on Android and iOS, with your progress on every device.', appBuy: '{n} ({p}) is sold inside the Android and iOS apps. Buy it there with the same account and the Gems are here too.', getOn: 'Get it on', dlOn: 'Download on the', appSoon: 'Coming soon', appSame: 'Sign in with the same account on the website and in the app: your progress, relics and purchases are the same everywhere.', oddsT: 'What a scan can bring', oddsA: 'Every find comes up from one of three layers. With the starting detector:', oddsB: 'Better detectors and the Fortune Charm make the middle and deep layers more likely. Each zone lists its own relics and their chances. A blind Excavate brings up a relic {h} times in 100, scrap the other times.', euroNote: 'Gem packs are priced in euros, VAT included, and paid through Google Play or the App Store. Everything else in the shop is paid in Gems.', buyFor: 'Buy for {p}', buyT: 'How buying works', noGl: 'Your browser has no 3D graphics, so this is the flat map.',
    order: ['BENEATH', 'THREE', 'SPHERES', 'THE', 'LIGHT', 'SLEEPS', 'UNTIL', 'ONE', 'SEEKER', 'LISTENS'],
    alt: 'THE LIGHT SLEEPS BENEATH THREE SPHERES UNTIL ONE SEEKER LISTENS'
  }
};

// x, z: position on the island (north is negative z). rune: letter shown on the marker.
let SITES = [
  { x: -14, z: 25, rune: 'r', ground: 'heath', en: ['Raven Barrow', 'Heather over a burial mound', 'A chieftain was laid here with two ravens on his shoulders. The birds still circle at dusk, though nobody feeds them.'] },
  { x: 13, z: 20, rune: 'w', ground: 'grass', line: { en: 'A fallen circle, older than memory. The earth stirs with a buried relic.' }, en: ['The Tilted Stones', 'Short grass between standing stones', 'Nine stones, all leaning toward the lake. They say each one tilts a little further every winter, as if trying to hear.'] },
  { x: -21, z: 7, rune: 'a', ground: 'mud', en: ['Ferryman’s Ash', 'Lake mud and old roots', 'Travellers paid the ferryman by pressing a coin into the bark. The tree grew over the coins, then the tree died.'] },
  { x: 29, z: 13, rune: 'k', ground: 'ash', en: ['Smith’s Hollow', 'Charcoal, slag and a lot of iron', 'The forge burned for a hundred years and went out in one night. Expect scrap here, and be patient with it.'] },
  { x: 36, z: -5, rune: 'l', ground: 'sand', en: ['The Drowned Stair', 'Wet sand at low tide', 'Forty steps lead down into the sea. Nobody has counted past forty.'] },
  { x: 19, z: -21, rune: 'b', ground: 'gravel', en: ['Cold Beacon', 'Loose gravel on a windy ridge', 'The watch lit this fire only once. The ships it warned of never came, and the watch never came down.'] },
  { x: -34, z: 15, rune: 'f', ground: 'grass', en: ['Shepherd’s Fold', 'Grazed turf inside a stone ring', 'The wall kept wolves out for generations. Then someone began to wear the wolf’s head around their neck.'] },
  { x: 2, z: 36, rune: 'e', ground: 'peat', en: ['Longship Rest', 'Black peat near the shore', 'Stones set in the shape of a ship, bow to the open water. The crew wanted to be ready.'] },
  { x: -34, z: -9, rune: 'm', ground: 'salt', en: ['The Salt Crypt', 'White crust that cracks underfoot', 'Merchants stored their dead in salt, along with their debts. Both have kept very well.'] },
  { x: -11, z: -23, rune: 'n', ground: 'snow', en: ['Frost Quarry', 'Packed snow over cut stone', 'The blocks were cut for a hall that was never built. Someone was crowned here anyway.'] },
  { x: 0, z: 0, rune: 'd', ground: 'mirror', secret: true, en: ['The Black Mirror', 'The bed of the lake, dry for one night', 'Beneath three spheres the light sleeps. The water has drawn back to let you walk.'] }
];

// site, depth (1 to 3), rarity, metal, drawing, inscription piece?, [name, story].
// p: painted relic (picture in img-c22ee04e/). v: guide price when it differs from its rarity. key: one of the three spheres. st: also part of that set. col: collection it is known under.
let RELICS = [
  { s: 0, d: 1, r: 'common', m: 'bronze', k: 'coinRaven', en: ['Raven Penny', 'Struck off-centre, so the raven has lost its tail.'] },
  { s: 0, d: 2, r: 'uncommon', m: 'bronze', k: 'key', f: 1, en: ['Barrow Key', 'It fits no door on the island. Perhaps the door is below.'] },
  { s: 0, d: 3, r: 'rare', p: 1, k: 'sunward', en: ['Sunward Relic', 'A sun with a human face, buried looking up. It is said to turn a little each day, the way a flower would.'] },
  { s: 1, d: 1, r: 'common', m: 'bronze', k: 'axe', f: 1, en: ['Toy Axe', 'Too small to cut anything except bad luck.'] },
  { s: 1, d: 2, r: 'rare', m: 'silver', k: 'moon', en: ['Moon Dial', 'Counts thirteen moons. The last one has been scratched out.'] },
  { s: 1, d: 3, r: 'epic', p: 1, k: 'verdant', key: 1, v: 530, en: ['Verdant Sphere', 'A forest grows inside it and has never needed rain. Of the three spheres, this one holds the land.'] },
  { s: 2, d: 1, r: 'uncommon', p: 1, k: 'tradecoins', f: 1, v: 95, en: ['Voyager’s Trade Coins', 'Good in every harbour, which is exactly why nobody ever asked where they came from.'] },
  { s: 2, d: 2, r: 'rare', p: 1, k: 'token', en: ['Ferrywalker’s Token', 'Pays for one crossing. The needle points at the far shore, whichever shore you are on.'] },
  { s: 2, d: 3, r: 'epic', p: 1, k: 'inscroll', v: 450, col: { en: 'The Starbound Archive' }, en: ['Mythic Inscription Scroll', 'It writes itself, slowly, and pauses whenever someone looks.'] },
  { s: 3, d: 1, r: 'common', m: 'iron', k: 'hammer', en: ['Smith’s Mark', 'His only advertisement, worn at every market.'] },
  { s: 3, d: 2, r: 'uncommon', m: 'bronze', k: 'arrow', f: 1, en: ['Practice Arrowhead', 'Slightly bent. The apprentice was slightly early.'] },
  { s: 3, d: 3, r: 'legendary', p: 1, k: 'navastro', v: 1950, en: ['Navigator’s Astrolabe', 'It finds the way by a star that has not been lit yet.'] },
  { s: 4, d: 1, r: 'common', m: 'bronze', k: 'buckle', en: ['Sea-Worn Buckle', 'The belt is gone. So is the sailor.'] },
  { s: 4, d: 2, r: 'uncommon', p: 1, k: 'drownseal', f: 1, en: ['Drowned Seal', 'The trident was cut by someone holding his breath.'] },
  { s: 4, d: 3, r: 'epic', p: 1, k: 'tidering', v: 270, en: ['Tidekeeper’s Ring', 'The stone darkens an hour before high water. The Tidekeepers were never late for anything.'] },
  { s: 5, d: 1, r: 'common', m: 'bronze', k: 'coinSun', en: ['Watchman’s Wage', 'One coin per night. He was owed three hundred.'] },
  { s: 5, d: 2, r: 'rare', p: 1, k: 'chart', f: 1, v: 150, en: ['Chart of Lost Currents', 'Every line on it was true once. The sea has changed its mind since.'] },
  { s: 5, d: 3, r: 'legendary', p: 1, k: 'ember', key: 1, v: 1500, en: ['Ember Sphere', 'The last spark of the first fire, kept in glass. Of the three spheres, this one holds the sky.'] },
  { s: 6, d: 1, r: 'common', m: 'bronze', k: 'bell', en: ['Flock Bell', 'The lead ewe wore it. The others wore the sound.'] },
  { s: 6, d: 2, r: 'uncommon', m: 'silver', k: 'pin', f: 1, en: ['Cloak Pin', 'The shepherd was richer than he let on.'] },
  { s: 6, d: 3, r: 'epic', p: 1, k: 'core', st: 1, v: 420, en: ['Balance Core', 'It has no colour of its own. Set beside the three spheres, it borrows theirs.'] },
  { s: 7, d: 1, r: 'common', m: 'ivory', k: 'king', f: 1, en: ['King’s Piece', 'The game was left one move from the end.'] },
  { s: 7, d: 2, r: 'rare', m: 'gold', k: 'vane', en: ['Weather Vane', 'It pointed home, even against the wind.'] },
  { s: 7, d: 3, r: 'legendary', p: 1, k: 'pioneer', v: 1400, col: { en: 'The First Explorers' }, en: ['Pioneer’s Sovereign Coin', 'Struck in honour of the first man to land here. He asked for a boat back and got a coin.'] },
  { s: 8, d: 1, r: 'common', m: 'bronze', k: 'weight', f: 1, en: ['Honest Weight', 'Four dots for four measures. It really does weigh four.'] },
  { s: 8, d: 2, r: 'rare', p: 1, k: 'sigil', en: ['Salt Sigil', 'Salt that grew into a crystal around a promise. Lick it and you will tell the truth for a day.'] },
  { s: 8, d: 3, r: 'legendary', p: 1, k: 'orb', key: 1, v: 1650, en: ['Orb of Tides', 'A primeval sphere that holds the memory of Baldur’s first ocean. It is said to contain the boundless tides that shaped the island, capable of stirring waters, calming storms, or revealing what lies beneath the surface.'] },
  { s: 9, d: 1, r: 'common', m: 'iron', k: 'crampon', en: ['Ice Cleat', 'The other one is still on the way down.'] },
  { s: 9, d: 2, r: 'rare', p: 1, k: 'starfrag', f: 1, v: 180, en: ['Star Sphere Fragment', 'A sphere that fell from very high and never quite finished breaking.'] },
  { s: 9, d: 3, r: 'epic', p: 1, k: 'aether', st: 1, v: 490, en: ['Aether Crown', 'Made for a king who had no head for heights. It weighs nothing at all.'] },
  { s: 8, d: 3, r: 'epic', p: 1, k: 'oracle', v: 390, en: ['Fallen Oracle Mask', 'She foresaw everything except the step behind her.'] },
  { s: 9, d: 3, r: 'legendary', p: 1, k: 'armillary', v: 2150, col: { en: 'The Starbound Archive' }, en: ['Celestial Armillary', 'A primordial instrument that once mapped the movements of the First Stars.'] },
  { s: 10, d: 3, r: 'original', m: 'gold', k: 'baldur', en: ['The Three Spheres', 'Three luminous spheres, born of the same celestial source. This is Baldur, the lost relic: three spheres, one light.'] }
];

let PATHS = [[7, 0], [7, 1], [0, 6], [0, 2], [2, 8], [6, 8], [8, 9], [9, 5], [5, 4], [4, 3], [3, 1]];

const JUNK = [
  { k: 'nail', en: 'Bent nail' },
  { k: 'shoe', en: 'Horseshoe' },
  { k: 'chain', en: 'Chain link' },
  { k: 'slag', en: 'Lump of slag' }
];

// Player progression: everything that is dug up or solved gives experience. A rank starts at a level and brings lasting benefits.
// scans: free scans a day. luck: how much more often middle and deep relics turn up. hand: how much less a blow of the shovel hurts. scrap: pieces of scrap for one scan. slots: how many talismans the detector takes.
const RANK_LV = [1, 10, 20, 35, 50], PERKS = [{ scans: 10, luck: 0, hand: 0, scrap: 10, slots: 1 }, { scans: 10, luck: .05, hand: .1, scrap: 9, slots: 1 }, { scans: 10, luck: .1, hand: .2, scrap: 8, slots: 2 }, { scans: 10, luck: .15, hand: .3, scrap: 7, slots: 2 }, { scans: 10, luck: .25, hand: .4, scrap: 6, slots: 3 }];
const XP = { common: 20, uncommon: 35, rare: 60, epic: 120, legendary: 250, original: 600, mythic: 500, scrap: 3, first: 1.5, clean: 1.25, set: 150, solve: 300, whole: 15 }, GIFT = { level: 3, rank: 10 };   // scans for a new level (which also fills the energy) and for a new rank
const xpAt = l => 40 * (l - 1) + 4 * (l - 1) ** 2, lvOf = x => 1 + Math.floor((Math.sqrt(1600 + 16 * x) - 40) / 8 + 1e-9);
const COIL_AT = [0, 6, 14];

/* ---------- mythic relics: one of each in the whole world, shared by every player ---------- */
// One surfaces per day (UTC), at the same spot for everyone, on the map it belongs to (w): three on each map. The first player to dig it up keeps it.
const MYTHS = [
  { id: 'serpent', w: 1, p: 1, k: 'phoenix', en: ['Phoenix Quill', 'Whatever is written with it cannot be burned. Whoever writes with it should wear gloves.'] },
  { id: 'horn', w: 0, p: 1, k: 'trident', en: ['Trident of Aegir', 'The sea god lost it in a bet and has been in a mood ever since.'] },
  { id: 'helm', w: 0, p: 1, k: 'sunkenking', en: ['Crown of the Sunken King', 'He would not take it off to swim.'] },
  { id: 'cup', w: 1, p: 1, k: 'hourglass', en: ['Chronos Hourglass', 'Turn it over and the last hour happens again, politely, as if for the first time.'] },
  { id: 'tree', w: 2, p: 1, k: 'worldroot', en: ['Worldroot Medallion', 'As many roots as branches. Turn it over and nothing changes.'] },
  { id: 'blade', w: 1, p: 1, k: 'skyblade', en: ['Skyward Blade', 'It fell from the sky once and has been pointing back up ever since.'] },
  { id: 'harp', w: 0, k: 'harp', en: ['Harp of the Drowned', 'It plays only at low tide, and only for those who came back.'] },
  { id: 'eye', w: 2, k: 'eye', en: ['The Eye Under the Ice', 'It blinked when you brushed the frost away.'] },
  { id: 'mistletoe', w: 2, k: 'mistletoe', en: ['The Mistletoe Sprig', 'Everything on earth swore never to harm Baldur. Nobody thought to ask this.'] }
];
const MYTH_DEPTH = 2;   // needs the silver coil, which is earned by playing and is never for sale
const RUMOURS = {
  en: ['Where two birds guard a man who no longer needs his shoulders.', 'Among nine listeners who never sit down.', 'Where the fare was paid to a tree.', 'Where a hundred years of fire ended in one night.', 'Where the fortieth step is always wet.', 'Where someone waited for ships that had other plans.', 'Behind the wall, where the wolf came in as a necklace.', 'Aboard a ship that has never touched water.', 'Where debts keep better than debtors.', 'Where a king was crowned in a hall with no roof, no walls and no hall.']
};
// The rumour of each zone of the second and third maps, in the same order as their sites.
const RUMOURS_W = [null, {
  en: ['Where forty camels are still owed an apology.', 'At the bottom of the bottom.', 'Beside a giant who was paid to nap.', 'Among pots that were not good enough to sell.', 'Where the second moon is closer than the first.', 'Below a tower that is one star short every morning.', 'Where the prices are still in the air.', 'Where the way out costs extra.', 'Where lightning came back a thousand times to make a point.', 'In a garden the desert agreed to, for a while.']
}, {
  en: ['Beside a fire laid ready for a watchman who never came back.', 'Where the elk pay their toll in antlers.', 'On warm stones where the seals sleep.', 'Under a face nobody remembers carving.', 'Behind a door the bear offered.', 'Where twelve jarls argued until the stones froze.', 'In a hall with no roof, under the northern lights.', 'At the foot of a tower still waiting for spring.', 'Where the whalers cut an apology into the rock.', 'Where everyone went to be alone, together.']
}];
const rumourTx = (w, i) => (w ? RUMOURS_W[w] : RUMOURS)[S.lang][i];

/* ---------- detectors ---------- */
// range: how far it hears. reach: how exactly you must stand to dig. quiet: 'iron' mutes all iron, 'scrap' mutes scrap only.
// Mythic signals ignore the detector. Only scans help there: more of them, or deep ones.
const DETECTORS = [
  { id: 'path', price: 0, range: 1, reach: 1, light: 1, en: ['Pathfinder', 'The one everybody starts with. Does everything, brags about nothing.'] },
  { id: 'raven', price: 370, range: 1.45, reach: .8, light: 1, en: ['Raven', 'A wide coil that hears from far away, but you must pinpoint more carefully.'] },
  { id: 'needle', price: 470, range: .85, reach: 1.45, light: 1, quiet: 'iron', en: ['Needle', 'A small coil that ignores iron. Two relics are made of iron, so keep your old detector.'] },
  { id: 'echo', price: 660, range: 1.15, reach: 1, light: 1, trail: 1, en: ['Echo', 'Leaves a glowing trail wherever it heard something.'] },
  { id: 'light', price: 1150, range: 1.35, reach: 1.3, light: 1.4, trail: 1, quiet: 'scrap', en: ['Lightbearer', 'Knows scrap from relics, leaves a trail, and carries a brighter lantern.'] }
];
// Every detector leaves the workshop at T1. T2 and T3 are upgrades bought for one detector at a time: they keep its ability and raise
// how deep it reads (the share of middle and deep relics) and, a little, its range, precision and lantern.
const TIERS = [{ k: 1, odds: [.70, .24, .06] }, { k: 1.1, odds: [.60, .30, .10], price: 730 }, { k: 1.2, odds: [.50, .34, .16], price: 1400 }];
Object.assign(TEXT.en, {
  myths: 'Mythics', shop: 'Shop', balance: 'Gems', mythic: 'Mythic', someone: 'an unnamed seeker', reset: 'Start over',
  mythLine: 'Nine relics that exist only once, for all players together, three on each map. One surfaces each day on its own map, in the same place for everyone. The first to dig it up keeps it.',
  mToday: 'Today’s rumour', mTodayDone: 'Today’s relic has been found', mNext: 'The next one surfaces at {h}.', mNeed: 'It lies deep: you need the silver coil, which you get after 6 relics, or a deep scan.',
  mFree: 'Nobody has found it yet', mBy: 'Found by {n}, {d}', mYou: 'Found by you, {d}', mOver: 'All nine have been found. The season is over.',
  mWait: 'Listening for the other seekers', mOff: 'The shared hunt cannot be reached from here right now, so no mythic relic will surface. Your own relics work as usual.',
  mRead: 'You can follow the hunt here, but this link does not let you claim a mythic relic.',
  mSignal: 'Like nothing you know', mFound: 'Only one exists, and now it is yours.', mSign: 'Sign your find. Every player will see this name.', mSignBtn: 'Sign and take it', mName: 'Seeker name',
  mLate: '{n} got here first. The hole is empty.', mErr: 'The shared island did not answer, so the relic is still in the ground. Dig again in a moment.', mClaim: 'Lifting it out',
  mNews: '{n} has found a mythic relic: {r}.', mMine: 'Your mythic relics',
  clearedOwn: 'You have found all your relics here. A mythic one may still surface some day.',
  shopLine: 'More scans mean more ground covered, so more finds.',
  range: 'Range', precise: 'Precision', perkIron: 'Mutes all iron', perkScrap: 'Mutes scrap', perkTrail: 'Leaves a trail', perkLight: 'Brighter lantern', perkNone: 'No special ability',
  use: 'Use', using: 'In use', buy: 'Buy for {p}', short: '{p}, you need {n} more', bought: '{d} is yours and ready to use.', swapOne: 'You own one detector. Get others in the shop.', swap: 'Switch detector', tierUp: 'Upgrade to T{n}', tierTop: 'Fully upgraded', tierGot: '{d} is now T{n}.', tierNeed: 'Get this detector first.', tierFor: 'For the detector in use: {d} (now T{n}).'
});

/* ---------- maps, scans, market ---------- */
Object.assign(TEXT.en, {
  free: 'Free to play. Gems are the game\'s currency, with no cash value.',
  intro: 'Three spheres were buried on this island so that no single hand could hold the light. Scan the ground, trust your detector, dig with care, then keep what you find or sell it.',
  maps: 'Maps', market: 'Market', scans: 'Scans',
  sweep: 'Sweep the ground with the coil to find the strongest signal. Use a Deep Scan to reveal what lies beneath.', byClick: 'Left-click to excavate.', sHere: 'dig here', mRelic: 'Ancient Relic', mScrap: 'often scrap', mDeep: 'too deep', listen: 'Start a scan. Your meter is dead here: watch the pulse and listen, it quickens as you get closer.',
  scanNow: 'Scan', deepNow: 'Deep scan', left: '{n} left', off: 'Detector off', needScan: 'Start a scan first, then dig where the signal peaks.', noScans: 'No scans left. You get {n} free ones at {h}, or you can buy more now.', fresh: 'The wind has turned the soil. There is something new here.', scanEnd: 'The scan has run out.', lastHint: 'You can still dig at the last strong signal.', mOdd: 'Something odd',
  tooDeep: 'There is something down there, but deeper than your {coil} can read. Try a deep scan, or find more relics.', odds: 'Chance per find',
  dup: 'You already have one, so this copy can go.', firstOne: 'New in your museum.', worthNow: 'Worth {v} Gems right away, more in a full set.', keepIt: 'Keep it', sellNow: 'Sell for {v} Gems', auctionIt: 'Auction it', setNow: 'Full set: {s}. Together they sell for {v} Gems.', copies: 'You own {n}', noCopy: 'You found this one and let it go.', junkLine: 'Into the scrap bag. It sells for a little.',
  museumLine: '{m}. {n} of {t} relics found. What you hold is worth {v} Gems by direct sale.',
  mapsLine: 'Each map has its own relics, its own inscription and its own final find. Coils start again at bronze on every map.', here: 'You are here', go: 'Travel here', soon: 'In a future season', needMap: 'Find {n} relics on {m}: {a} of {n}', openFor: 'Open now for {p} Gems', opened: '{m} is open.', travel: 'Raising the land',
  scanPacks: 'Scans', perScan: '{p} each', packBuy: 'Buy for {p} Gems', gotScans: '+{n} scans', scanHow: 'A scan powers your detector for {s} seconds. You get {f} free every day. A deep scan costs {d} scans, reads one level deeper and hears further, mythic relics included.', oddsLine: 'What lies under each site: shallow relic {a}%, middle relic {b}%, deep relic {c}%. The odds are the same for everyone. More scans give you more tries, not better odds.', detTitle: 'Detectors',
  topUp: 'Add {n} Gems', topLine: '', bal: 'Gems',
  marketLine: 'Two ways to turn finds into Gems: sell to the game at once for a fixed price, or let other players bid.', tSell: 'Direct sale', tAuction: 'Auction house', tMine: 'My lots and bids',
  sellDup: 'Sell {n} spare copies for {v} Gems', sellJunk: 'Sell {n} pieces of scrap for {v} Gems', sold: 'Sold. +{v} Gems', sellBtn: 'Sell to the game for {v} Gems (your copy at {c}%)', nothingDup: 'No spare copies yet', setsTitle: 'Sets', setsLine: 'A full set sells for {b} times the price of its pieces, the three key relics for {k} times.', setSell: 'Sell the set for {v} Gems', missing: 'Missing: {l}', singles: 'Your relics', noSingles: 'Nothing in your bag yet. Go and dig something up.',
  aLine: 'Bid on what you are missing. A finished auction costs the seller {f}%.', aOnly: 'Only what I am missing', aNone: 'No player lots right now. List something and be the first.', aOff: 'The auction house cannot be reached from here right now. Direct sale and the traders still work.', aRead: 'You can look around, but this link does not let you bid or sell.', players: 'From other players', traders: 'Today’s offers from the traders', tradersLine: 'Run by the game, not by players. They change every day.', by: 'Seller: {n}', bidNow: 'Bid {v} Gems', buyNow: 'Buy now for {v} Gems', topBid: 'Highest bid: {v} Gems ({n})', startAt: 'Starts at {v} Gems', youLead: 'You are leading', yourLot: 'Your lot', need: 'You are missing this', gotIt: 'Bought', poor: 'Not enough Gems.', wonLot: 'You won the lot: {l}.', soldLot: 'Your lot was sold. +{v} Gems after the fee.', backLot: 'Nobody bid, so your lot came back: {l}.', outbid: 'You were outbid. Your Gems came back.', goneLot: 'That lot is no longer available.', lowBid: 'Someone was faster. The price has moved.', bidOk: 'Your bid is in.', noMine: 'You have no lots and no bids.', cancel: 'Take it back', ended: 'Ended', netErr: 'The auction house did not answer. Nothing was taken from you.',
  listTitle: 'Put up for auction', listStart: 'Starting price, Gems', listNow: 'Buy-now price, Gems (optional)', listFor: 'Ends after', listGo: 'List it', listed: 'Your lot is up.', listMax: 'You can have {n} lots at a time.', h1: '10 minutes', h2: '1 hour', h3: '24 hours', never: 'Never mind', set: 'Set'
});

/* ---------- six rarities, and a market between players ---------- */
const RARITY = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
Object.assign(TEXT.en, {
  uncommon: 'Uncommon', wallet: 'Wallet', scrapLine: 'Scrap turns into scans: {n} pieces for one scan.', scrapGo: 'Trade {n} scrap for {v} scans', scrapGot: '+{v} scans from scrap',
  dup: 'You already have one, so this copy can go.', firstOne: 'New in your museum.', worthNow: 'Guide price: {v} Gems.', sellNow: 'Sell it', setNow: 'Full set: {s}. Guide price together: {v} Gems.', junkLine: 'Into the scrap bag. {n} pieces make a free scan.', toMarket: 'Sell at a fixed price or by auction',
  museumLine: '{m}. {n} of {t} relics found. Guide value of what you hold: {v} Gems.',
  marketLine: 'You sell to other players, never to the game: at a fixed price, or to the highest bidder. A sale costs the seller {f}%.', tSell: 'Sell', tDirect: 'Direct sale', tAuction: 'Auction house', tMine: 'My lots and bids',
  setsLine: 'A full set is worth more than its pieces. The guide price is {b} times the pieces, or {k} times for the three key relics.', setSell: 'Sell the set', guide: 'Guide price {v} Gems', singles: 'Your relics', spare: 'You can spare {n}',
  dLine: 'Fixed prices. Pay and it is yours at once.', aLine: 'Bid on what you are missing. The highest bid at the end wins.', aOff: 'The market cannot be reached from here right now.', aRead: 'You can look around, but this link does not let you buy or sell.', dNone: 'Nobody is selling at a fixed price right now. Put something up and be the first.', aNone: 'No auctions right now. Put something up and be the first.',
  stT: 'The Trader’s Stall', stL: 'Ten relics sold by the game itself, for 12 hours. Then the trader packs up and brings ten others. Missing a piece of a set? Look here before you look for it in the ground.', stNew: 'New wares in', stRoll: 'New wares now', stSold: 'Sold', stGot: 'Bought from the trader: {n}.', stRolled: 'The trader brought ten new relics.', stNeed: 'You miss this one', setSeen: 'Every piece found, but you no longer hold them all.', traders: 'Test lots', tradersLine: 'Put here by the game so you can try buying on your own. They are not players and they go away at launch.', listTitle: 'Sell', howDirect: 'Direct sale', howAuction: 'Auction', listPrice: 'Price, Gems', listGo: 'Put it up', listed: 'It is up for sale.', soldLot: 'Sold. +{v} Gems after the fee.', backLot: 'Nobody bought it, so it came back: {l}.', price: '{v} Gems', buyFix: 'Buy for {v} Gems', testNote: 'Test version: a fixed price at or below the guide price finds a test buyer within a minute.',
  netErr: 'The market did not answer. Nothing was taken from you.', testBuyer: 'test buyer',
  walletLine: 'Everything that comes in and goes out, in Gems.', flow: 'How Gems move', history: 'Movements', noHist: 'Nothing yet.',
  flowSteps: [['Your Gems', 'You earn Gems.'], ['The hunt', 'You spend them on scans, detectors, maps and repairs.'], ['Finds', 'You collect relics and complete sets.'], ['Market', 'You sell relics to other players, directly or by auction.'], ['Your Gems', 'What your sales bring comes in here.'], ['Gem packs', 'Packs of Gems are sold for euros in the Android and iOS apps. Gems cannot be cashed out.']],
  mv: { stall: 'Bought from the trader', roll: 'New wares at the trader', mend: 'Restoration', top: 'Test top-up', scans: 'Scans', det: 'Detector', map: 'Map', buy: 'Bought on the market', sale: 'Sold on the market', bid: 'Bid placed', back: 'Bid returned', start: 'Starting balance' }
});

