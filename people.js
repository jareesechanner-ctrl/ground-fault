// PEOPLE. What everyone wears, what they do with their hands, and how their face sits. Drives the portraits and the 3D figures.
// Element colours stay on one accent each (scarf, tie, coat) so the squad still reads at a glance.
const CUT = { // kind: shell (street jacket), suit, vest (bare arms). glow is their one light. eye colours the iris
  jules:  { skin: '#a8704c', kind: 'shell', coat: '#e6e0d0', dark: '#a9a292', in: '#1b3a36', glow: '#5fe0b8', eye: '#5fe0b8', hair: 'swept', hairc: '#1f4a40', band: '#1f7d66', pod: 1, scarf: '#49c9a2', brow: 'up', mouth: 'smirk', pick: 1, bg: '#2b6d67', jaw: 'slim', wear: 'Pale storm coat, collar up, green locs tied straight up.', habit: 'Flips a coin when he is bored. He is always bored.' },
  marva:  { skin: '#7a4c34', kind: 'vest', coat: '#c98a2a', dark: '#85550f', in: '#15161c', glow: '#ffc04a', eye: '#ffc04a', hair: 'puffs', hairc: '#1c1a2a', gog: '#7a5a3a', lens: '#ffcf6a', choker: 1, tat: 1, mech: 1, brow: 'sharp', mouth: 'frown', lips: '#8a3f3a', bg: '#7a5a28', jaw: 'square', big: 1, wear: 'Her father\'s amber work vest, welding goggles, one steel arm.', habit: 'Cracks her knuckles one at a time. The steel ones are louder.' },
  renata: { skin: '#b9784f', kind: 'shell', coat: '#33262b', dark: '#1a1217', in: '#d22d34', glow: '#ff5a3a', eye: '#ff8a3a', hoodd: '#d22d34', hair: 'afro', hairc: '#c9481a', hair2: '#ff8f3a', hoops: '#ffcf5a', respn: 1, patch: 1, brow: 'sharp', mouth: 'grin', bg: '#8f2630', jaw: 'slim', wear: 'Black bomber with red seams, filter mask at her neck, hoops big enough to be a hazard.', habit: 'Lights her thumb and blows it out.' },
  kofi:   { skin: '#7d4f36', kind: 'shell', coat: '#2b4270', dark: '#16233f', in: '#0f1626', glow: '#59b7ff', eye: '#bfe6ff', hood: 1, hair: 'crop', hairc: '#17141a', glasses: '#8fdcff', resp: 1, strap: 1, brow: 'worry', mouth: 'soft', bg: '#24508f', jaw: 'long', wear: 'Navy rain shell, hood up, filter mask, round lenses that light when he thinks.', habit: 'Checks his father\'s watch. It stopped eleven years ago.' },
  teo:    { skin: '#c99068', kind: 'shell', coat: '#2a5e52', dark: '#1a3d36', in: '#e8b13a', glow: '#ffc04a', eye: '#7a5a2a', hat: 'bucket', hatc: '#d8c79a', hair: 'crop', hairc: '#3a2417', brow: 'worry', mouth: 'grin', bg: '#2d7f77', jaw: 'slim', wear: 'Big green coat, yellow stripe, bucket hat. Shows people his back first.', habit: 'Looks behind him.' },
  tamsin: { skin: '#5f3b29', kind: 'shell', coat: '#39434a', dark: '#1e262b', in: '#bff3df', glow: '#5fe0b8', eye: '#7fe3c6', hair: 'locs', hairc: '#17131a', gog: '#2b3a40', lens: '#7fe3c6', strap: 1, brow: 'up', mouth: 'smirk', bg: '#2a7f6c', jaw: 'slim', wear: 'Courier jacket, long locs, mint goggles, one trouser leg rolled for the chain.', habit: 'Bounces on her toes.' },
  hettie: { skin: '#dda982', kind: 'shell', coat: '#6a6240', dark: '#3f3a24', in: '#d9c89a', glow: '#ffb04a', eye: '#6b8f4a', hat: 'beanie', hatc: '#d8a030', hair: 'crop', hairc: '#8c4a22', patch: 1, brow: 'flat', mouth: 'soft', freckle: 1, bg: '#7d7234', jaw: 'square', wear: 'Olive digger\'s coat, knit cap, old headphones, soil under every nail.', habit: 'Hums hymns, slightly wrong.' },
  josiah: { skin: '#4f3325', kind: 'suit', coat: '#4a4844', dark: '#2c2b29', in: '#1d1a18', glow: '#ff4a4a', eye: '#d9b26a', hair: 'bald', hairc: '#120d0a', beard: 1, implant: '#ff4a4a', brow: 'sharp', mouth: 'flat', big: 1, scar: 1, bg: '#66523a', jaw: 'square', wear: 'Grey coat with the Halcyon badge cut off. Steel jaw brace, and one red eye that is not his.', habit: 'Stands exactly where the door will open.' },
  errol:  { skin: '#8a5433', kind: 'shell', coat: '#2c2b30', dark: '#1b1a1e', in: '#3a2a26', glow: '#ff7a2a', eye: '#f0913a', hair: 'locs', hairc: '#2a1a14', brow: 'down', mouth: 'grin', bg: '#7a3a24', jaw: 'long', wear: 'Black field jacket piped in orange, heat vents on the shoulder, a gold chain he will tell you about.', habit: 'Tells you about his last fight while he is in this one.' },
  paz:    { skin: '#6b432e', kind: 'vest', coat: '#d63a2c', dark: '#87180f', in: '#17181d', glow: '#ff4a3a', eye: '#ff4a3a', hair: 'spike', hairc: '#6a6070', visor: '#ff5a4a', pod: 1, mech: 1, brow: 'flat', mouth: 'flat', bg: '#7a2a2c', jaw: 'square', wear: 'Ring vest, red visor, steel hands she paid for herself.', habit: 'Shadow-boxes. Expects you to watch.' },
  basil:  { skin: '#ecc3a2', kind: 'shell', coat: '#4c7fb8', dark: '#2a4c74', in: '#ece6d6', glow: '#fff0a0', eye: '#5a86a8', hat: 'cap', hatc: '#37669b', lampc: 1, hair: 'crop', hairc: '#c9893e', strap: 1, brow: 'worry', mouth: 'soft', bg: '#3a6d9f', jaw: 'round', big: 1, wear: 'Boiler suit, cap with a head torch, ear guards he forgets he is wearing.', habit: 'Taps pipes and listens.' },
  maren:   { skin: '#8b5a3d', kind: 'shell', coat: '#1f3f63', dark: '#0f2238', in: '#f0b52c', glow: '#ffd84a', eye: '#59b7ee', hat: 'beanie', hatc: '#f0b52c', hair: 'curl', hairc: '#1b1210', strap: 1, patch: 1, brow: 'sharp', mouth: 'smirk', bg: '#1f6f8a', jaw: 'square', wear: 'Harbour rescue shell, yellow knit. Smells of diesel.', habit: 'Ties and unties the same knot.' },
  nia:    { skin: '#7a4a30', kind: 'shell', coat: '#ebe6e4', dark: '#a9a3a8', in: '#123a5e', glow: '#6fe0ff', eye: '#6fe0ff', hoodd: '#ff6a55', hair: 'pony', hairc: '#1a1520', band: '#ff6a55', brow: 'sharp', mouth: 'frown', scar: 1, bg: '#2a6a94', jaw: 'slim', wear: 'The champion\'s robe, with the league\'s name unpicked from the back.', habit: 'Tapes her hands. Never takes the tape off.' },
  ines:   { skin: '#8c5d40', kind: 'shell', coat: '#6e2430', dark: '#3f1019', in: '#e8a93a', glow: '#ffb04a', eye: '#c98a3a', fur: '#8a7a70', hair: 'locs', hairc: '#4a3a3c', grey: 1, hoops: '#e9dcc0', brow: 'flat', mouth: 'smirk', bg: '#1f6f6a', jaw: 'square', wear: 'Old sea coat, fur collar, good silk, and no apology for any of it.', habit: 'Makes tea wherever she is standing.' },
  moss:   { skin: '#653f2c', kind: 'suit', coat: '#6d3a92', dark: '#3f1f5c', in: '#f0d8ea', glow: '#ff9ae0', eye: '#c98a4a', hat: 'wrap', hatc: '#e8a92f', hair: 'crop', hairc: '#171010', studs: '#ffd76a', brow: 'up', mouth: 'flat', lips: '#8f2348', bg: '#5a3a7a', jaw: 'round' },
  reyne:  { skin: '#cfa283', kind: 'suit', coat: '#3f4b60', dark: '#222b3b', in: '#dfe5ee', tie: '#141b28', glow: '#8fd0ff', eye: '#8fb0c8', hair: 'slick', hairc: '#a9b2bf', pod: 1, brow: 'flat', mouth: 'soft', lines: 1, bg: '#34465f', jaw: 'long', wear: 'Slate coat with the collar up, black tie, an old unit harness he never gave back, and a pin that glows.', habit: 'Straightens his cuffs before he names a price.' },
  vale:   { skin: '#dcb191', kind: 'suit', coat: '#f4eee2', dark: '#b8ae9c', in: '#6a1030', tie: '#f4eee2', glow: '#ff5fa8', eye: '#5a8a6a', flower: '#ff5fa8', hair: 'slick', hairc: '#5a3118', stache: 1, brow: 'up', mouth: 'smirk', bg: '#8f2a55', jaw: 'long' },
  odile:  { skin: '#e8c0a0', kind: 'suit', coat: '#d5e0ec', dark: '#8fa3bb', in: '#1b2536', tie: '#d5e0ec', glow: '#8fe6ff', eye: '#8fe6ff', hair: 'bob', hairc: '#eee6d2', pod: 1, brow: 'sharp', mouth: 'flat', lips: '#b8324a', bg: '#5f7f9f', jaw: 'slim' },
  toll:   { skin: '#9b6a4a', kind: 'shell', coat: '#3a2018', dark: '#1f0f0a', in: '#c9a05a', glow: '#ffb04a', eye: '#8a5a2a', fur: '#6b4a34', implant: '#ffb04a', hair: 'slick', hairc: '#17100c', beard: 1, brow: 'flat', mouth: 'grin', big: 1, tooth: 1, bg: '#7a4a26', jaw: 'round' },
  hinge:  { skin: '#6b432c', kind: 'shell', coat: '#3a4656', dark: '#1d2530', in: '#cfd8e2', glow: '#dfe4f2', eye: '#cfd8e2', hair: 'bun', hairc: '#8f8a90', strap: 1, scar: 1, brow: 'flat', mouth: 'flat', bg: '#4a586c', jaw: 'square', wear: 'Old guard coat with the number unpicked, plates under it, grey hair pinned flat.', habit: 'Tests every door handle she walks past.' },
  tally:  { skin: '#4f3325', kind: 'suit', coat: '#4d5a48', dark: '#262e24', in: '#e8e2d0', glow: '#dfe4f2', eye: '#d9c08a', hair: 'crop', hairc: '#141014', specs: 1, beard: 1, brow: 'up', mouth: 'smirk', bg: '#56604c', jaw: 'long', wear: 'Green waistcoat, sleeves rolled, small steel glasses, a pencil behind one ear.', habit: 'Counts under his breath. Never says what.' },
  moth:   { skin: '#c99068', kind: 'shell', coat: '#6a4a5a', dark: '#382634', in: '#ffd9a0', glow: '#dfe4f2', eye: '#a8d0c0', hair: 'curl', hairc: '#c96a3a', gog: '#3a2f36', lens: '#ffd9a0', strap: 1, brow: 'up', mouth: 'grin', bg: '#7a5060', jaw: 'round', wear: 'Plum jacket covered in small burns, welding goggles, more pockets than sense.', habit: 'Shakes a tin next to her ear and smiles.' },
  res:    { skin: '#b0805f', kind: 'shell', coat: '#4a586c', dark: '#2a3442', in: '#cfd8e2', glow: '#ffcf5a', eye: '#6a5a4a', hat: 'peak', hatc: '#36414f', hair: 'crop', hairc: '#2a1b14', strap: 1, brow: 'worry', mouth: 'flat', bg: '#48586c', jaw: 'round' },
};
// you. a dark coat, a cap pulled low, and eyes the colour of what you shape. the portrait is the same person each time, with the eyes and light of the element
for (const [e, g, k] of [['air', '#5fe0b8', '#1c3a36'], ['earth', '#ffc04a', '#3d2f18'], ['fire', '#ff5a3a', '#3d1a18'], ['water', '#59b7ff', '#182c4c']]) CUT['boss-' + e] = { skin: '#8a5a3c', kind: 'shell', coat: k, dark: '#12151f', in: '#0c0f18', glow: g, eye: g, hair: 'crown', hairc: '#1b1411', scarf: '#262e3c', hoops: '#dfe6f2', strap: 1, scar: 1, brow: 'sharp', mouth: 'flat', bg: '#10141f', jaw: 'square', boss: 1, wear: 'Dark coat, heavy cowl, a harness with gold buckles, small silver hoops. Four names stitched inside the collar.', habit: 'Counts people out of a room.' };
const FIRST = { air: 'jules', earth: 'marva', fire: 'errol', water: 'kofi', plain: 'res' };
const CLAN = {
  wair:    { name: 'High Line Runners', tag: 'High Line', col: '#5fe0b8', tip: 'Rooftop archers. They would rather hit you from the far end of the street.' },
  courier: { name: 'Switchback Couriers', tag: 'Couriers', col: '#a6e86a', tip: 'Street riders. They close the distance and never stop moving.' },
  breaker: { name: 'Breakwater Ring', tag: 'Breakwater', col: '#7f9bff', tip: 'Ring fighters. They pull you in and finish it close.' },
  stide:   { name: 'Deepwater Order', tag: 'Deepwater', col: '#59b7ff', tip: 'Extended water mender aura, +65% revive speed, and stamina-restoring surges.' },
  basing:  { name: 'Seawall Guard', tag: 'Wall Guard', col: '#e0b04a', tip: 'Heavy seawall armor, strong stone shields, and shattering close discs.' },
  quarry:  { name: 'Corrow Quarry', tag: 'Quarry', col: '#d49a38', tip: 'Long-range sling throwers carrying extra stone discs with brisk windup.' },
  sunfire: { name: 'Sunfire Vanguard', tag: 'Sunfire', col: '#ff6a3d', tip: 'Aggressive short-range breachers built for tight corners and fast strikes.' },
  caldera: { name: 'Caldera Battery', tag: 'Caldera', col: '#ff964a', tip: 'Long-range flame lancers with tight spread down long sightlines.' },
  guard:   { name: 'Low Tide Guard', tag: 'City Guard', col: '#c7d2e2', tip: 'Steady non-bender specialists: armored breachers, marksmen, or sappers.' },
};
const SCLASS = {
  wind_archer:   { clan: 'wair', name: 'Wind Archer', band: 'Long Range', tip: 'Fires piercing long-range air arrows (11.4t) that stagger foes. Lighter frame (-10% HP), nimble (+7% move).', hpm: .90, spd: 1.07, set: { proj: 'arrow', pierce: 1, range: 11.4, speed: 23, dmg: 21, cd: .76, wind: .20, cost: 7, spread: .018 } },
  zephyr_scout:  { clan: 'courier', name: 'Zephyr Scout', band: 'Short Range', tip: 'Rapid street flanker (+12% move). Close gusts hit +16% harder with crisp cadence.', hpm: .95, spd: 1.12, mul: { range: .84, dmg: 1.16, cd: .82, wind: .86, speed: 1.12 }, costSet: 6 },
  tide_mender:   { clan: 'stide', name: 'Tide Mender', band: 'Mid-Long Support', tip: 'Deepwater healer: +65% revive speed, 3.6t aura refills ally stamina (+5.8/s) & HP (to 85%), Flood restores +18 stam.', hpm: 1.0, spd: 1.0, mul: { range: 1.05, dmg: .94, cd: 1.0 }, mender: 1 },
  tide_duelist:  { clan: 'breaker', name: 'Tide Duelist', band: 'Short Range', tip: 'Ring duelist: tighter ice lashes hit +18% harder with faster cadence. Heals less than a Deepwater mender.', hpm: 1.02, spd: 1.04, mul: { range: .78, dmg: 1.18, cd: .84, wind: .88 }, costSet: 6, mender: .5 },
  stone_bulwark: { clan: 'basing', name: 'Stone Bulwark', band: 'Close Frontline', tip: 'Heavy wall guard (+18% HP, +1 disc). Shorter 7.2t reach with crushing frontline discs.', hpm: 1.18, spd: .96, mul: { range: .80, dmg: 1.14, cd: 1.06 }, discsAdd: 1 },
  quarry_shaper: { clan: 'quarry', name: 'Quarry Shaper', band: 'Long Range', tip: 'Quarry long-range thrower (11.0t, +2 discs, -15% windup). Lighter guard (-6% HP).', hpm: .94, spd: 1.02, mul: { range: 1.22, dmg: .95, cd: .92, wind: .85, speed: 1.2 }, discsAdd: 2 },
  ember_striker: { clan: 'sunfire', name: 'Ember Striker', band: 'Short Range', tip: 'Close Sunfire breacher (+6% move). Tight 5.8t flame bursts hit +18% harder.', hpm: 1.02, spd: 1.06, mul: { range: .85, dmg: 1.18, cd: .85, wind: .86 } },
  cinder_caster: { clan: 'caldera', name: 'Cinder Caster', band: 'Long Range', tip: 'Caldera precision flame lancer (9.5t) with narrow spread and fast bolt speed.', hpm: .92, spd: .98, mul: { range: 1.40, dmg: .96, cd: 1.08, speed: 1.24, spread: .45 } },
  sentinel:      { clan: 'guard', name: 'Breach Sentinel', band: 'Short-Mid Guard', tip: 'Armored City Guard (+10% HP). Steady close-to-mid carbine response.', hpm: 1.10, spd: .98, mul: { range: .92, dmg: 1.06, cd: .94 } },
  marksman:      { clan: 'guard', name: 'Ferry Marksman', band: 'Long Range', tip: 'Long-range sharpshooter (+34% range, -45% spread, +14% hit). Lighter frame (-8% HP).', hpm: .92, spd: 1.0, mul: { range: 1.34, dmg: 1.14, cd: 1.12, spread: .55, speed: 1.22 } },
  sapper:        { clan: 'guard', name: 'Ordnance Sapper', band: 'Mid / Utility', tip: 'Agile munitions tech (+6% move, +1 extra gear slot).', hpm: .96, spd: 1.06, mul: { range: .96, dmg: .98, cd: .95 }, bagAdd: 1 },
};
const RECRUIT_CLASS = {
  jules: 'wind_archer', tamsin: 'zephyr_scout', 'boss-air': 'wind_archer', res_air: 'zephyr_scout',
  kofi: 'tide_mender', basil: 'tide_mender', nia: 'tide_duelist', 'boss-water': 'tide_mender', res_water: 'tide_mender',
  marva: 'stone_bulwark', josiah: 'stone_bulwark', hettie: 'quarry_shaper', 'boss-earth': 'stone_bulwark', res_earth: 'stone_bulwark',
  errol: 'ember_striker', paz: 'ember_striker', renata: 'cinder_caster', ines: 'cinder_caster', 'boss-fire': 'ember_striker', res_fire: 'ember_striker',
  hinge: 'sentinel', res: 'sentinel', res_plain: 'sentinel', tally: 'marksman', moth: 'sapper',
};
function unitClassOf(o, who) {
  const w = who || o?.who || o?.pid || FIRST[o?.id || 'plain'] || ('res_' + (o?.id || 'plain'));
  const el = o?.id || o?.el || 'plain';
  return RECRUIT_CLASS[w] || { air: 'zephyr_scout', water: 'tide_mender', earth: 'stone_bulwark', fire: 'ember_striker', plain: 'sentinel' }[el];
}
function applyUnitClass(o, who) {
  const k = unitClassOf(o, who), sc = SCLASS[k], cl = CLAN[sc.clan];
  o._classed = 1; o.cls = k; o.clan = sc.clan; o.clanName = cl.name; o.clanTag = cl.tag; o.clsName = sc.name; o.rangeBand = sc.band; o.classTip = sc.tip; o.mender = sc.mender || 0;
  o.hp = Math.round((o.hp || 90) * sc.hpm); o.max = o.hp; o.quick = (o.quick || 1) * sc.spd;
  o.atk = { ...(o.atk || {}) }; o.atk.spread = o.atk.spread ?? .03;
  if (sc.set) Object.assign(o.atk, sc.set);
  if (sc.mul) for (const [f, m] of Object.entries(sc.mul)) if (o.atk[f] != null) o.atk[f] *= m;
  if (sc.costSet != null) o.atk.cost = sc.costSet;
  if (sc.discsAdd) o.discs = (o.discs || 0) + sc.discsAdd;
  o.bagn = (o.bagn ?? (o.id === 'plain' ? 4 : 2)) + (sc.bagAdd || 0);
  return o;
}
function classSummary(who, el) {
  const k = unitClassOf({ el, who }, who), sc = SCLASS[k], cl = CLAN[sc.clan];
  return { cls: k, clan: sc.clan, clanName: cl.name, clanTag: cl.tag, clsName: sc.name, band: sc.band, tip: sc.tip, col: cl.col };
}
// the painted portraits live in faces/. ID.webp has its background, ID-cut.webp is cut out for scenes and the poster
// where each head sits in its picture: centre x, centre y, size of the square, on a 210 x 260 card
const HEAD = { jules: [102, 104, 146], marva: [105, 104, 138], renata: [100, 106, 146], kofi: [102, 100, 134], teo: [118, 92, 116], tamsin: [106, 104, 128], hettie: [104, 106, 128], josiah: [104, 92, 122], errol: [100, 92, 124], paz: [104, 94, 136], basil: [102, 92, 122], maren: [107, 94, 126], nia: [112, 94, 138], ines: [106, 100, 126], moss: [100, 90, 116], reyne: [111, 74, 112], vale: [106, 92, 116], odile: [108, 96, 118], toll: [108, 96, 124], res: [98, 90, 118], hinge: [105, 98, 144], tally: [105, 98, 140], moth: [105, 98, 150] };
for (const e of ['air', 'earth', 'fire', 'water']) HEAD['boss-' + e] = [111, 74, 112];
function bust(id, crop = 'face') { if (!HEAD[id]) id = 'res'; const [x, y, d] = HEAD[id], box = crop === 'face' ? [Math.max(0, Math.min(210 - d, x - d / 2)), Math.max(0, y - d / 2), d, d] : [0, 0, 210, 260]; return `<svg class="bust ${crop}" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYM${crop === 'big' ? 'ax meet' : 'in slice'}" role="img" aria-label="${id}"><image href="faces/${id}${crop === 'big' ? '-cut' : ''}.webp" width="210" height="260" preserveAspectRatio="none"/></svg>`; }
const mixp = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
