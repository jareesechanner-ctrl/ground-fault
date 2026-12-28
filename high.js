// HIGH. Raised ground. A deck has rails you can hide behind and only a few ways up.
// From up there you see further, hit harder and shoot over low cover. From below, the rail protects whoever is above you.
OBJ['-'] = 'rail';
const HI = .46, elevAt = (G, x, y) => inb(G, x, y) ? at(G, x, y).elev || 0 : 0;
const roomyH = roomy; roomy = function (m) { return m.fin ? m : roomyH(m); };
const newGameH = newGame; newGame = function (m, load, seed) { const G = newGameH(m, load, seed); G.decks = m.decks || null; if (!m.decks) return G;
  for (const [x0, y0, x1, y1, R] of m.decks) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) at(G, x, y).elev = 1; for (const [x, y, dx, dy] of R) { const t = at(G, x, y); t.ramp = [dx, dy]; t.elev = .5; } }
  for (const f of G.foes) if (elevAt(G, f.x, f.y) === 1) { f.perch = { x: f.x, y: f.y }; f.post = 1; }
  return G; };
const above = (G, a, b) => elevAt(G, a.x, a.y) - elevAt(G, b.x, b.y);
// shooting down skips over a crate two times in three. shooting up at a rail does not
const coverHitH = coverHit; coverHit = function (G, s, t) { if (G.decks && s.src && elevAt(G, s.src.x, s.src.y) === 1) { if (t.obj === 'rail' && dist(s.src, mid(t)) < 2.3) return false; if (!t.elev && t.obj !== 'drum') { if (s.over === undefined) s.over = G.rnd() < .66; if (s.over) return false; } } return coverHitH(G, s, t); };
// in the open: nothing low beside you and no wall at your shoulder
const inOpen = (G, u) => { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = u.x + i * .95, y = u.y + j * .95; if (!inb(G, x, y)) continue; const t = at(G, x, y); if (low(t) || t.wall || (t.door && !t.open) || TALLO[t.obj]) return false; } return true; };
const placedH = G => !G.arena && !G.m.pit && !G.pitCmd && !G.m.dock;
const hurtH = hurt; hurt = function (G, u, dmg, src, how) { if (placedH(G) && src && src !== u && how === 'shot') { const d = G.decks ? above(G, src, u) : 0; if (d >= 1) { dmg *= 1.22; if (!src.team) G.log.high = (G.log.high || 0) + 1; } else if (d <= -1) dmg *= .85; if (inOpen(G, u)) dmg *= 1.15; } return hurtH(G, u, dmg, src, how); };
const stepH = step; step = function (G, dt) { if (G.decks) { for (const o of team(G)) { const e = elevAt(G, o.x, o.y) === 1; if (e !== !!o.hiR) { o.hiR = e; o.atk = { ...o.atk, range: o.atk.range + (e ? 1.6 : -1.6) }; if (e && !o.hiSaid) { o.hiSaid = 1; } } } for (const f of G.foes) if (alive(f)) { const e = elevAt(G, f.x, f.y) === 1; if (e !== !!f.hiR) { f.hiR = e; f.range += e ? 1.4 : -1.4; } } } stepH(G, dt); };
// rivals want the high ground too, and whoever already has it stays there
const findCoverH = findCover; findCover = function (G, f, p) { if (!G.decks) return findCoverH(G, f, p); const mine = elevAt(G, f.x, f.y) === 1; if (mine || (f.climb ??= G.rnd() < .4)) { let b = null, bs = 1e9; for (const t of G.t) { if (t.elev !== 1 || solid(t) || t.fire > 0) continue; const c = mid(t), d = dist(c, f); if (d > (mine ? 5 : 8) || !covered(G, c, p) || dist(c, p) < 2.5) continue; if ([...G.foes, ...G.ops].some(u => u !== f && alive(u) && (dist(u, c) < .7 || (u.cov && Math.hypot(u.cov.x - c.x, u.cov.y - c.y) < .7)))) continue; const w = astar(G, f.x, f.y, c.x, c.y, null, true); if (!w || w.length > (mine ? 8 : 14)) continue; const s = w.length + G.rnd() * 2; if (s < bs) { bs = s; b = c; } } if (b) return { ...findShape(b) }; } return findCoverH(G, f, p); };
const findShape = c => ({ x: c.x, y: c.y, t: 5 });
if (typeof window !== 'undefined') Object.assign(window, { elevAt, inOpen });

// a crew working without you sorts out its own locked doors: the right person for the lock, or a shoulder if that person is down
const stepK = step; step = function (G, dt) { if (G.auto && !G.over) { G.lkT = (G.lkT || 0) - dt; if (G.lkT <= 0) { G.lkT = 1; for (const o of team(G)) { const t = o.stuckT > 0 && o.stuck, L = t && locked(t); if (!L) { continue; } if (team(G).some(q => q.orders.some(r => r.k === 'unlock'))) break; const w = team(G).find(q => q.id === L.who && !(q.stun > 0)) || o; w.orders = []; if (orderUnlock(G, w, t, w.id !== L.who, true)) { if (w !== o) { o.orders = []; o.path = null; const a = Math.atan2(o.y - t.y - .5, o.x - t.x - .5); for (const e of [0, .8, -.8, 1.5, -1.5]) { const x = o.x + Math.cos(a + e) * 1.8, y = o.y + Math.sin(a + e) * 1.8; if (inb(G, x, y) && !solid(at(G, x, y)) && orderMove(G, o, x, y, false)) break; } } break; } } } } stepK(G, dt); };
