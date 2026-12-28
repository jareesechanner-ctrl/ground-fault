// TIDE. A street battle three blocks long. City guards fight beside you and think for themselves. Clear a block, everybody moves up.
// The guards live in G.ops so the whole fight treats them as people on your side, but they carry npc:1: no cards, no orders, and losing them does not lose the job.
const mine = G => G.ops.filter(o => !o.npc), TIDE = { most: 4, heal: .5, gap: .8 };
const TIDEB = [
  { n: 'West Market', eye: 50.4, back: 58.5, top: 42, flags: [[10.5, 57.5], [29.5, 57.5]], foes: [['1', 14.5, 45.6], ['1', 25.6, 46.6], ['3', 19.5, 46.8], ['8', 21.5, 42.6], ['1', 5.5, 51.5], ['6', 25.6, 42.5]] },
  { n: 'Canal Bridge', eye: 31, back: 42, top: 24, flags: [[14.5, 33.5], [25.5, 33.5]], say: 'The market is ours. The bridge is next, and it is narrow.', foes: [['1', 14.6, 26.4], ['1', 25, 26.4], ['3', 19.5, 27.6], ['7', 8.4, 25.2], ['5', 33.5, 25.4], ['2', 17.6, 24]], wave: { at: 3, foes: [['1', 16.5, 14.5], ['1', 23.5, 14.5]], say: 'More of them, coming down from the plaza!' } },
  { n: 'Town Hall Plaza', eye: 11.4, back: 24, top: 5, flags: [[14.5, 7.5], [25.5, 7.5]], say: 'Last block. They have the guard post at the top. Take it back.', foes: [['3', 17.5, 15.6], ['3', 22.5, 15.6], ['1', 14.6, 12.2], ['1', 25, 12.2], ['6', 9.6, 13], ['8', 30.4, 12.6], ['4', 20, 9], ['1', 19.5, 4.5]] } ];
const TIDEG = [['hinge', 'Sergeant Hinge', 11.5, 59.5], ['res', 'Guard Lin', 15.5, 59.5], ['res', 'Guard Vance', 24.5, 59.5], ['res', 'Guard Orla', 28.5, 59.5], ['res', 'Guard Bram'], ['res', 'Guard Sorrel'], ['res', 'Guard Tessa'], ['res', 'Guard Dev']];
function pal(G, i, x, y) { const [who, call] = TIDEG[i % TIDEG.length], b = DATA.plain, o = { ...b, atk: { ...b.atk, dmg: 16, cd: .58, spread: .07 }, npc: 1, who, cold: who === 'res' ? 1 : 0, call, name: call, col: '#a9b8d6', lvl: 0, trust: 60, team: 0, faction: 0, hp: 105, max: 105, x, y, face: -Math.PI / 2, stam: 100, chi: 0, orders: [], stun: 0, cool: 0, px: 0, py: 0, wt: 0, look: null, down: false, doorT: 0, cast: 0, dryShots: 0, blind: 0, ping: [], bag: {}, used: {}, lane: [12.5, 16.5, 23.5, 27.5][i % 4], palT: i * .17 }; if (who === 'res') o.who = undefined; o.max = o.hp; G.ops.push(o); return o; }
function tideFoes(G, L, n, rush) { const all = G.foes, from = all.length; for (const [k, x0, y0] of L) { const free = (a, b) => { const t = at(G, a, b); return !solid(t) && !t.door && t.floor !== 'deep'; }; let x = x0, y = y0; for (let r = 1; !free(x, y) && r < 4; r++) for (let i = 0; i < 8 && !free(x, y); i++) { x = Math.floor(x0 + Math.cos(i * .785) * r) + .5; y = Math.floor(y0 + Math.sin(i * .785) * r) + .5; } spawnFoe(G, k, x, y); const f = all[all.length - 1]; f.blk = n; f.stam = 100; f.state = rush ? 'alert' : 'idle'; if (rush) { const o = mine(G).filter(alive)[0]; if (o) f.last = { x: o.x, y: o.y }; } } G.foes = all.slice(from); foeKit(G); G.foes = all; }
const newT = newGame; newGame = function (m, load, seed) { const G = newT(m, load, seed); if (!m.tide) return G; G.tide = { n: 0, held: 0, wave: 0, pals: 4 }; G.eye = TIDEB[0].eye; G.lastBlow = 1; G.tide.key = G.items; G.items = []; TIDEG.slice(0, 4).forEach(([, , x, y], i) => pal(G, i, x, y)); tideFoes(G, TIDEB[0].foes, 0); for (const t of G.t) if (t.floor === 'road' || t.floor === 'concrete' && t.y > 57) t.known = true; see(G); return G; };
const tideLeft = G => G.foes.filter(f => alive(f) && f.blk === G.tide.n).length, palsUp = G => G.ops.filter(o => o.npc && alive(o));
function tideNext(G) { const T = G.tide, sp = mine(G).filter(alive)[0]; T.held = T.n + 1; T.n++; const B = TIDEB[T.n]; G.sfx?.('open'); addSynergy(G, 12);
  for (const o of G.ops) if (alive(o)) { o.hp = Math.min(o.max, o.hp + o.max * TIDE.heal); o.stam = 100; o.winded = 0; if (o.ch) o.chi = Math.min(o.ch, (o.chi || 0) + 1); if (o.id === 'earth') o.discs = (o.discs || 0) + 2; }
  for (const o of G.ops) if (o.npc && !alive(o)) o.gone = 1; let k = 0; while (palsUp(G).length < TIDE.most && k++ < 3) pal(G, T.pals++, 17 + k * 2, Math.min(G.h - 1.5, B.back + 6));
  tideFoes(G, B.foes, T.n); if (T.n === TIDEB.length - 1) { G.lastBlow = 0; G.items = T.key; } G.newContact = false; if (sp) G.radio.push({ who: sp.id, s: B.say, t: G.time }); }
// a guard keeps pace with your people, a step or two behind the front, uses cover, and backs off when hurt. they never run ahead of you
function palThink(G, o) { const O = mine(G).filter(alive), B = TIDEB[G.tide.n]; if (!O.length || o.stun > 0 || o.wind || o.melee || o.vault || o.react) return; const ys = O.map(p => p.y).sort((a, b) => a - b), front = Math.max(B.top, (ys.length > 1 ? (ys[0] + ys[1]) / 2 : ys[0]) + TIDE.gap), hurtN = o.hp < o.max * .35, Y = Math.min(G.h - 1.5, front + (hurtN ? 4 : 0)), F = hostile(G).filter(f => f.seen > .4).sort((a, b) => dist(a, o) - dist(b, o)), th = F[0], used = G.ops.filter(p => p !== o && alive(p)).map(p => planPos(p));
  if (th) { o.watch = { x: th.x, y: th.y }; } else o.watch = { x: o.x, y: o.y - 6 }; const mv = o.orders[0]?.k === 'move'; if (mv && G.time - (o.setT ?? -9) < 4) return; const fighting = th && dist(o, th) < o.atk.range && clear(G, o, th); if (mv) o.orders = [];
  if (fighting && !hurtN) { if (o.hug || G.time - (o.setT ?? -9) < 5) return; const c = spotBy(G, o, o.x, o.y + .6, th, used, 3); o.setT = G.time; if (c && dist(c, o) > .8 && covered(G, c, th)) { orderMove(G, o, c.x, c.y, false, true); for (const q of o.orders) q.auto = 1; } return; }
  if (Math.abs(o.y - Y) < 2.2 && Math.abs(o.x - o.lane) < 4) return; if (o.y < Y && !hurtN) return; const c = spotBy(G, o, o.lane, Y, th, used, 3) || spotBy(G, o, O[0].x, O[0].y + 2, th, used, 4); if (c) { o.setT = G.time; orderMove(G, o, c.x, c.y, dist(o, c) > 9 && o.stam > 50, true); for (const q of o.orders) q.auto = 1; } }
const stepT = step; step = function (G, dt) { stepT(G, dt); const T = G.tide; if (T && G.over === 'won' && T.n < TIDEB.length - 1) G.over = null; if (!T || G.over) return; const O = mine(G).filter(alive);
  if (!O.length) { if (!windUp(G, dt)) G.over = 'lost'; return; }
  for (const o of G.ops) if (o.npc && alive(o) && (o.palT -= dt) <= 0) { o.palT = .5; palThink(G, o); }
  const B = TIDEB[T.n], left = tideLeft(G), e = B.eye; if (Math.abs(G.eye - e) > .02) G.eye += clamp(e - G.eye, -7 * dt, 7 * dt); if (B.wave && T.wave <= T.n && left <= B.wave.at && left > 0) { T.wave = T.n + 1; tideFoes(G, B.wave.foes, T.n, 1); G.radio.push({ who: O[0].id, s: B.wave.say, t: G.time }); }
  // the last one or two come looking for you, so nobody has to search the shops
  if (left && left < 3) { T.hunt = (T.hunt || 0) + dt; if (T.hunt > 14) { T.hunt = 6; for (const f of G.foes) if (alive(f) && f.blk === T.n && !team(G).some(o => dist(o, f) < 10 && clear(G, o, f))) { const o = [...O].sort((a, b) => dist(a, f) - dist(b, f))[0]; f.state = 'alert'; f.t = 0; f.path = null; f.cov = null; f.last = { x: o.x, y: o.y }; } } } else T.hunt = 0;
  if (!left && T.n < TIDEB.length - 1) { T.rest = (T.rest || 0) + dt; if (T.rest > 1.2) { T.rest = 0; tideNext(G); } } else if (!left) T.held = TIDEB.length; };
// a guard who goes down is carried off. your one revive is for your own people
const hurtT = hurt; hurt = function (G, u, d, s, h) { const was = u.down; hurtT(G, u, d, s, h); if (u.npc && u.down && !was) { u.lost = true; u.bleed = 0; if (G.fell === u) G.fell = null; G.log.pals = (G.log.pals || 0) + 1; const o = mine(G).filter(alive)[0]; if (o && !(G.time - (G.palS ?? -9) < 8)) { G.palS = G.time; G.radio.push({ who: o.id, s: `${u.call} is hurt. They are pulling them back.`, t: G.time }); } } };
const reviewT = review; review = function (G, bet) { if (!G.tide) return reviewT(G, bet); const all = G.ops; G.ops = mine(G); let r; try { r = reviewT(G, bet); } finally { G.ops = all; } const n = G.log.pals || 0; r.F.unshift([n > 3 ? 'bad' : n ? 'note' : 'good', n ? `${n} guard${n > 1 ? 's were' : ' was'} carried off. ${palsUp(G).length} still standing at the end.` : 'Every guard who came with you walked home.', 'They follow your front line. Go too far ahead and they have to cross open ground to reach you.']); if (r.win !== true) r.F.unshift(['note', `You took ${G.tide.held} of ${TIDEB.length} blocks.`, 'Clearing a block patches everyone up. Do not rush the next one hurt.']); return r; };
DATA.missions.push({ id: 'tide', name: 'Red Tide', place: 'Founders Avenue, market to Town Hall, 21:30', tag: 'Outdoor · street battle', outdoor: 1, tight: 1, tide: 1, span: 24, tough: .66, map: [
      '########################################',
      '#............##############............#',
      '#............#wwwwwwwwwwcw#............#',
      '#............DwwkwwEwwwkwwD............#',
      '#............#wwwwwwwwwwww#............#',
      '#............#wwwwwwwwwwww#............#',
      '#............##GGDG##GDGG##............#',
      '#......................................#',
      '#..qqqqqqq...F..::::::::..F...qqqqqqq..#',
      '#..qqTqqqq..U...::::::::...U..qqqqTqq..#',
      '#..qqqqqqq..U...::::::::...U..qqqqqqq..#',
      '#...............::oooo::...............#',
      '#.......t.......::oooo::.......t.......#',
      '#.............cc::::::::cc.............#',
      '#..qqqqqqq......::::::::......qqqqqqq..#',
      '#..qqTqqTq......U::::::U......qTqqTqq..#',
      '#..qqqqqqq......::::::::......qqqqqqq..#',
      '#...............:::cc:::...............#',
      '#........Bc.....::::::::.....c.........#',
      '#...............::::::::...............#',
      '##########..cc..::::::cc......##########',
      '##########..:::::cc::::::::c..##########',
      '#...........::::::::::::::::...........#',
      '#...........::::::::::::::::...........#',
      '#...c.......::::::::::::::::.......c...#',
      '#...........::::::::VV::::::B..........#',
      '#..p....c...::::::::::::::::...c.......#',
      '#......c....::cc::::::::cc::....c......#',
      '#...........::::::::::::::::...........#',
      '#ooowwooooooooowwwwwwwwwwooooooooowwooo#',
      '#ooowwooooooooowwwwwwwwwwooooooooowwooo#',
      '#ooowwooooooooowwwwwwwwwwooooooooowwooo#',
      '#ooowwooooooooowwwwwwwwwwooooooooowwooo#',
      '#...........:F::::::::::::F:...........#',
      '####D#GG##.U::::::::::::::::U.##GG#D####',
      '##wwwwwww#..:::::c::::::::::..#wwwwwww##',
      '##wwwwwww#..::::::::::c:::::..#wwwwwww##',
      '##wwwwkwwD..c:::::::::::::::..Dwwkwwcw##',
      '##wwwwwww#..:::::::::::::::c..#wwwwwcw##',
      '##sswwwww#..::::::::::::::::..#wwwwwww##',
      '####D#####..::::::::::::::::..#####D####',
      '##wwwwwww#..::::::::::::::::..#,,,,,,,##',
      '##sswwwww#..::::::::::::::::..#,,,,,,,##',
      '##wwwwwww#..::::::B::::::::F..#,,kk,,,##',
      '##wwwwkww#.t::::::::::::::::..#,,,,,,,##',
      '##wwwwwww#..:::::::::::cc:::..D,,,,,,,##',
      '##wwwwwwwD..F:::::::::::::::..#,,,,,,s##',
      '##wwwwwww#..::cc::::::::::::t.#,,,,,,,##',
      '##===D===#..:::::::c::::::::..#===D===##',
      '##,,,,,,,#.t::::::::::::c:::..#wwwwwww##',
      '##,,,,,c,#..::::::::::::::::..Gwwwwccw##',
      '##,,,,,,,G..::::::::::::::::..Gwwwwwww##',
      '##,,kk,,,G..::::VV::::::::::t.#wwwwwww##',
      '##,,,,,,,#.U::::::::::::::::..#wwwwwww##',
      '##,,,,,,,D..:::::::::c::::::..Dwwwwwww##',
      '##,,,,,,,#..:c::::::::::::c:..#wwwwwwB##',
      '##,,,,,,,#..::::::::::::::::U.#wwwwwww##',
      '##########..::::::::::::::::..##########',
      '::::::::::::::::::::::::::::::::::::::::',
      '::::::::::::::::::::::::::::::::::::::::',
      ':::::::::::::@:::@::::@:::@:::::::::::::',
      '::::::::::::::::::::::::::::::::::::::::'],
    tags: [], unknown: [[13, 1, 26, 6]], est: 'twenty or more, over three blocks', goal: 'Take back the avenue block by block and get the radio key from the guard post',
    brief: ['They came up the avenue with red flags and the city guard fell back to the ferry road. Sergeant Hinge has three people left and one more push in them.', 'Three blocks: the market, the canal bridge, the plaza. The guards fight on their own and stay just behind you. You decide where the front is.'],
    intel: ['The shops on both sides connect to the street. Go through one and you come out beside them.', 'The bridge is wide and watched. There is a footbridge at each end of the canal.', 'Clear a block and everybody gets patched up before the next one.', 'You do not give the guards orders. They follow whoever is in front.'],
    bet: { q: 'How do you cross the canal?', o: ['Guards hold the bridge, two of you take a footbridge', 'Everybody over the bridge at once', 'Wait for them to come to you'], a: 0, why: 'Every gun on the far bank points at the bridge. Somebody has to keep them looking there while you arrive from the side.' },
    open: [['earth', 'Hinge. You look terrible.'], ['fire', 'Three blocks. I have had longer walks for bread.']], end: [['water', 'Somebody should take those flags down.'], ['air', 'Already did. Kept one.']], found: 'The radio key opens a channel nobody at the city admits to. Somebody has been giving the red flags their orders on it.' });
