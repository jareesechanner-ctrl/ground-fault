// TACTICS. Cover, aimed attacks, two-fighter combos, fields that change whatever passes through them, and getting people back up.
const low = t => !!t && ((t.stone > 0 && !t.tall) || (!!t.obj && !TALLO[t.obj])), mid = t => ({ x: t.x + .5, y: t.y + .5 });
const covered = (G, u, p) => { const a = Math.atan2(p.y - u.y, p.x - u.x); return [.65, .95, 1.15].some(d => { const x = u.x + Math.cos(a) * d, y = u.y + Math.sin(a) * d; return inb(G, x, y) && low(at(G, x, y)); }); };
const nextLow = (G, x, y) => { let b = null, bd = 1.2; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!inb(G, x + i, y + j)) continue; const t = at(G, x + i, y + j), d = Math.hypot(t.x + .5 - x, t.y + .5 - y); if (low(t) && d < bd) { bd = d; b = t; } } return b; };
function brace(G, u) { u.hug = (u.vel || 0) < .35 && !u.guarding && !u.px && !u.py && !(u.burn > 0) ? nextLow(G, u.x, u.y) : null; u.duck = !!u.hug && !u.wind && !u.charge && !u.melee && !(u.strike > .06) && !(u.bash > 0); }
const HARD = { crate: 2, bench: 3, drum: 1, shelf: 3, table: 3, car: 60, pipe: 1, tree: 3, rock: 7, cliff: 1e9, hedge: 3, log: 4, brazier: 1, planter: 3 };
function chipCover(G, t, n, a) { t.hp = (t.hp ?? (t.stone > 0 ? 4 : HARD[t.obj])) - n; shake(t); if (t.hp > 0) return; if (t.stone > 0) { t.stone = .01; t.hp = undefined; fxp(G, 'rock', t.x + .5, t.y + .5, { life: .4, a }); } else { t.hp = undefined; breakObj(G, t, a); } }
// a gap people have to walk through: never let a crate plug it
const gap = (G, t) => { const w = (i, j) => !inb(G, t.x + i, t.y + j) || !!at(G, t.x + i, t.y + j).wall; return !!t.door || (w(1, 0) && w(-1, 0)) || (w(0, 1) && w(0, -1)); };
const nearGap = (G, t) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => inb(G, t.x + i, t.y + j) && !at(G, t.x + i, t.y + j).wall && gap(G, at(G, t.x + i, t.y + j)));
function slide(G, t, a, by) { const nx = t.x + .5 + Math.cos(a) * 1.35, ny = t.y + .5 + Math.sin(a) * 1.35; if (!inb(G, nx, ny)) return false; const n = at(G, nx, ny); if (solid(n) || nearGap(G, n) || n.floor === 'deep') return false; const hitU = [...G.ops, ...G.foes].filter(u => alive(u) && u !== by && (u.x | 0) === n.x && (u.y | 0) === n.y); for (const u of hitU) { shove(u, a, 1.4); stun(u, 1.2); hurt(G, u, t.obj === 'drum' ? 12 : 14, by || null, 'slam'); jolt(G, a, 5); G.hs = Math.max(G.hs || 0, .03); G.sfx?.('hit'); } if (hitU.length && t.obj !== 'drum') { fxp(G, 'dust', n.x + .5, n.y + .5, { life: .4 }); } else if (hitU.length) return false; n.obj = t.obj; n.fuel = t.fuel; n.hp = t.hp; n.slid = { x: t.x - n.x, y: t.y - n.y, t: 1 }; n.fire = t.fire; t.obj = null; t.fuel = 0; t.fire = 0; G.dirty = true; noise(G, n.x + .5, n.y + .5, 4.5); return true; }
// a shot meets something waist-high. true = stopped
function coverHit(G, s, t) {
  if (s.low === t) return false; s.low = t; const c = mid(t); const U = (s.team ? G.ops : G.foes).find(u => alive(u) && u.hug && dist(u, c) < 1.5); if (dist(c, s.src) < 1.3 && !U) return false; const heavy = s.k === 'disc' || s.k === 'spike';
  if (t.obj === 'pipe') { burstPipe(G, t); return true; }
  if (t.obj === 'drum' && s.k !== 'gust' && s.k !== 'ice') { boom(G, t); return true; }
  if (heavy) { fxp(G, 'imp', s.x, s.y, { life: .42, a: s.a, el: 'earth', z: .9 }); chipCover(G, t, 1.5, s.a); if (U) U.pin = .6; return true; }
  if (s.k === 'gust' && t.obj === 'crate' && slide(G, t, s.a)) { fxp(G, 'whoosh', c.x, c.y, { life: .4, a: s.a }); return true; }
  if (s.k === 'flame' && t.fuel && G.rnd() < .45) ignite(G, t, 4);
  if (G.rnd() > (U ? U.duck ? .94 : .5 : .28)) return false;
  if (IMP[s.k]) fxp(G, 'imp', s.x, s.y, { life: .35, a: s.a, el: IMP[s.k], z: .6 }); else fxp(G, 'spark', s.x, s.y, { life: .25, c: s.k }); chipCover(G, t, s.k === 'bullet' ? .16 : .4, s.a); if (U) { U.pin = Math.max(U.pin || 0, U.team ? .45 : .22); if (!U.team) G.log.covered = (G.log.covered || 0) + 1; } return true; }
function findCover(G, f, p) { let b = null, bs = 99; for (const t of G.t) { if (!low(t) || t.obj === 'drum' || t.fire > 0 || Math.hypot(t.x + .5 - f.x, t.y + .5 - f.y) > 5.5) continue; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = t.x + i, y = t.y + j; if (!inb(G, x, y)) continue; const n = at(G, x, y), c = mid(n); if (solid(n) || n.door || n.floor === 'deep' || n.fire > 0 || n.lava > 0 || dist(c, p) < 3 || !covered(G, c, p)) continue; if ([...G.foes, ...G.ops].some(u => u !== f && alive(u) && (dist(u, c) < .6 || (u.cov && Math.hypot(u.cov.x - c.x, u.cov.y - c.y) < .6)))) continue; const w = astar(G, f.x, f.y, c.x, c.y, null, true); if (!w || w.length > 9) continue; const s = w.length + (clear(G, c, p) ? 0 : 1.5); if (s < bs) { bs = s; b = { ...c, t: 3.5 }; } } } return b; }
// ---- fields change shots that cross them ----
function infuse(G, s, t) { if (s.tile === t) return false; s.tile = t; const hot = t.fire > 0 || t.lava > 0;
  if ((s.k === 'disc' || s.k === 'spike' || s.k === 'shrap') && hot && s.inf !== 'fire') { s.inf = 'fire'; if (!s.team) combo(G, 'Meteor'); }
  else if (s.k === 'gust' && hot) { vortex(G, 'fire', t.x + .5, t.y + .5, s.a, 1.7, .8); t.fire = 0; return true; }
  else if (s.k === 'gust' && (t.smoke > .35 || t.steam > .35)) { const nx = t.x + .5 + Math.cos(s.a) * 1.4, ny = t.y + .5 + Math.sin(s.a) * 1.4; if (inb(G, nx, ny)) { const n = at(G, nx, ny); if (!solid(n)) { n.smoke = Math.min(1.5, n.smoke + t.smoke * .6); n.steam = Math.min(1.5, n.steam + t.steam * .6); if (t.fire > 0 || n.fire > 0) { ignite(G, n, 4); combo(G, 'Fanned flame'); } } } t.smoke *= .2; t.steam *= .2; fxp(G, 'whoosh', s.x, s.y, { life: .35, a: s.a }); return false; }
  else if (s.k === 'gust' && t.ice > 0) { vortex(G, 'ice', t.x + .5, t.y + .5, s.a, 1.7, .8); t.ice = 0; return true; }
  else if (s.k === 'ice' && hot) { t.fire = 0; t.steam = 1.4; combo(G, 'Steam screen'); fxp(G, 'steamy', s.x, s.y, { life: .5 }); return true; }
  else if (s.k === 'ice' && t.water > .3 && t.floor !== 'deep') { s.inf = 'ice'; for (const n of reach(G, t.x + .5, t.y + .5, 1.25)) if (n.water > .2 && n.floor !== 'deep') { n.ice = Math.max(n.ice, 7); n.water = 0; n.live = 0; } }
  else if (s.k === 'flame' && t.ice > 0) { t.ice = 0; t.water = .8; t.steam = Math.max(t.steam, .75); }
  else if (s.k === 'bolt' && (t.steam > .3 || t.water > .2)) { const q = [t], seen = new Set(q); while (q.length) { const n = q.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inb(G, n.x + i, n.y + j)) { const m = at(G, n.x + i, n.y + j); if ((m.steam > .25 || m.water > .2 || m.floor === 'grate') && !seen.has(m) && m.floor !== 'deep') { seen.add(m); q.push(m); } } } for (const m of seen) if (m.water > .1 || m.floor === 'grate') m.live = Math.max(m.live || 0, 1.3); for (const u of [...G.ops, ...G.foes]) if (alive(u) && seen.has(at(G, u.x, u.y))) { hurt(G, u, 22, null, 'shock'); stun(u, 1); fxp(G, 'arc', s.x, s.y, { life: .3, x2: u.x, y2: u.y }); } combo(G, t.steam > .3 ? 'Storm cloud' : 'Live water'); fxp(G, 'zap', s.x, s.y); return true; }
  return false; }
function burstFire(G, x, y, r, dmg, by) { fxp(G, 'imp', x, y, { life: .6, a: 0, el: 'fire', z: r * 1.15, round: 1 }); G.sfx?.('boom'); noise(G, x, y, 9); for (const t of reach(G, x, y, r)) if (G.rnd() < .6) ignite(G, t, 3); for (const u of [...G.ops, ...G.foes]) if (alive(u) && Math.hypot(u.x - x, u.y - y) < r + .3 && clearHard(G, { x, y }, u)) { hurt(G, u, u.team ? dmg : dmg * .4, by, 'boom'); heat(G, u, 1, by); shove(u, Math.atan2(u.y - y, u.x - x), 1.3); stun(u, .8); } }
function landed(G, s) { const x = clamp(s.x, .05, G.w - .05), y = clamp(s.y, .05, G.h - .05);
  if (s.inf === 'fire') burstFire(G, x - Math.cos(s.a) * .3, y - Math.sin(s.a) * .3, 1.7, 34, s.src); else if (s.inf === 'ice') { for (const t of reach(G, x, y, 1.1)) if (t.floor !== 'deep') { t.ice = 9; t.water = 0; } for (const f of G.foes) if (alive(f) && Math.hypot(f.x - x, f.y - y) < 1.3) chill(G, f, 2, s.src); fxp(G, 'crystal', x, y, { life: 1.1, r: 1.1 }); combo(G, 'Deep freeze'); }
  if (!s.pt || s.d > .15) return; const t = at(G, x, y); if (s.k === 'flame') ignite(G, t, 4); else if (s.k === 'ice') { for (const n of reach(G, x, y, .9)) if (n.floor !== 'deep') n.water = 1; fxp(G, 'splash', x, y, { life: .5 }); } else if (s.k === 'gust') { t.smoke = t.steam = 0; } else if (!solid(t) && !t.door && t.floor !== 'deep') t.rubble = 1; }
// ---- travelling storms ----
function vortex(G, kind, x, y, a, life, size = 1) { (G.vort ??= []).push({ kind, x, y, a, life, size, t: 0, v: 2.7, n: 0 }); combo(G, { fire: 'Fire tornado', ice: 'Ice storm' }[kind]); G.sfx?.('vortex'); noise(G, x, y, 8); }
function stepVort(G, dt) { for (const v of G.vort || []) { v.t += dt; const nx = v.x + Math.cos(v.a) * v.v * dt, ny = v.y + Math.sin(v.a) * v.v * dt; if (inb(G, nx, ny) && !opaque(at(G, nx, ny)) && at(G, nx, ny).wall !== 'glass') { v.x = nx; v.y = ny; } else v.v *= .5; v.n -= dt; const beatN = v.n <= 0; if (beatN) v.n = .22; const r = 1.2 * v.size; if (beatN) for (const t of reach(G, v.x, v.y, r * .8)) { if (v.kind === 'fire') { if (t.water > .1 || t.ice) { t.steam = 1.2; t.water = 0; t.ice = 0; } else if (G.rnd() < .5) ignite(G, t, 2.2); if (t.obj === 'drum') { boom(G, t); } } else if (t.floor !== 'deep') { if (t.fire > 0) { t.fire = 0; t.steam = 1; } else if (G.rnd() < .6) { t.ice = Math.max(t.ice, 7); t.water = 0; } } }
      for (const u of [...G.ops, ...G.foes]) { const d = Math.hypot(u.x - v.x, u.y - v.y); if (!alive(u) || d > r) continue; const k = u.team ? 1 : .4; hurt(G, u, (v.kind === 'fire' ? 30 : 20) * k * dt, null, 'storm'); if (beatN) { const q = Math.atan2(v.y - u.y, v.x - u.x) + 1.1; shove(u, q, .55); u.spin = .4; stun(u, .45); if (v.kind === 'fire') heat(G, u, .4, null); else if (u.team) chill(G, u, .7, null); } } } if (G.vort) G.vort = G.vort.filter(v => v.t < v.life); }
function magma(G, t, by) { const L = [t, ...[[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => inb(G, t.x + i, t.y + j)).map(([i, j]) => at(G, t.x + i, t.y + j)).filter(n => !solid(n) && !n.door && n.floor !== 'deep')]; t.stone = 0; t.hp = undefined; for (const n of L) { n.lava = 9; n.fire = 0; n.water = 0; n.ice = 0; n.rubble = 0; } fxp(G, 'pillar', t.x + .5, t.y + .85, { life: .85, h: 2 }); G.dirty = true; }
function mudslide(G, x, y) { for (const t of reach(G, x, y, 2)) if (t.floor !== 'deep') { t.mud = 14; t.water = 0; t.ice = 0; t.fire = 0; } for (const u of [...G.ops, ...G.foes]) if (alive(u) && Math.hypot(u.x - x, u.y - y) < 2.1) { stun(u, u.team ? 1.8 : .5); hurt(G, u, u.team ? 10 : 0, null, 'mud'); } fxp(G, 'dust', x, y, { life: .6 }); fxp(G, 'imp', x, y, { life: .6, a: 0, el: 'earth', z: 1.9, round: 1 }); combo(G, 'Mudslide'); }
function scald(G, x, y, by) { for (const t of reach(G, x, y, 2.4)) { t.steam = Math.max(t.steam, 1.3); if (t.floor !== 'grate') t.water = 0; t.ice = 0; } for (const u of [...G.ops, ...G.foes]) if (alive(u) && u !== by && Math.hypot(u.x - x, u.y - y) < 2.4 && clearHard(G, { x, y }, u)) { hurt(G, u, u.team ? 34 : 12, by, 'steam'); stun(u, u.team ? 1.5 : .5); u.blind = u.team ? 2 : .6; shove(u, Math.atan2(u.y - y, u.x - x), 1.3); } fxp(G, 'imp', x, y, { life: .6, a: 0, el: 'water', z: 2.1, round: 1 }); fxp(G, 'steamy', x, y, { life: .6 }); G.sfx?.('boom'); combo(G, 'Steam blast'); noise(G, x, y, 9); }
const wetAt = (G, x, y, r) => reach(G, x, y, r).filter(t => (t.water > .25 || t.ice > 0) && t.floor !== 'deep').length;
// called from the abilities in sim.js; true = the combo replaced the plain effect on that tile or spot
const COMBO = {
  fireOn(G, o, x, y) { return wetAt(G, x, y, 1.2) > 2 ? (scald(G, x, y, o), true) : false; },
  stoneOn(G, o, x, y) { return at(G, x, y).water > .3 && !solid(at(G, x, y)) ? (mudslide(G, x, y), true) : false; },
  windOn(G, o, T, a) { const see = T.filter(t => clearHard(G, o, mid(t))), hot = see.filter(t => t.fire > 0 || t.lava > 0), wet = see.filter(t => (t.water > .3 || t.ice > 0) && t.floor !== 'deep'), st = see.filter(t => t.stone > 0); let hit = false;
    if (hot.length) { const t = hot[0]; for (const q of hot) q.fire = 0; vortex(G, 'fire', t.x + .5, t.y + .5, a, 2.6); hit = true; } else if (wet.length > 2) { const t = wet[wet.length >> 1]; for (const q of wet) if (q.floor !== 'grate') { q.water = 0; q.ice = 0; } vortex(G, 'ice', t.x + .5, t.y + .5, a, 2.6); hit = true; }
    if (st.length) { for (const t of st) { t.stone = 0; t.hp = undefined; t.rubble = 1; t.smoke = .9; fxp(G, 'rock', t.x + .5, t.y + .5, { life: .4, a }); for (let i = 0; i < 6; i++) { const q = a + (G.rnd() - .5) * .95; G.shots.push({ x: t.x + .5 + Math.cos(q) * .3, y: t.y + .5 + Math.sin(q) * .3, vx: Math.cos(q) * 13, vy: Math.sin(q) * 13, d: 5.5, R: 5.5, id: G.rnd() * 99, dmg: 22, k: 'shrap', src: o, team: 0, a: q, low: t }); } } G.dirty = true; combo(G, 'Stone shrapnel'); hit = true; } return hit; } };
// ---- orders ----
const spotFor = (G, o, x, y, range) => { const p = planPos(o), P = { x, y }, ok = c => dist(c, P) <= range && dist(c, P) > .9 && clearHard(G, c, P); if (ok(p)) return null; const v = virtual(G), L = []; for (const t of G.t) { const c = mid(t); if (solid(t) || t.door || t.floor === 'deep' || t.fire > 0 || t.lava > 0 || !ok(c) || dist(c, P) < 1.6) continue; if (G.ops.some(q => q !== o && alive(q) && dist(planPos(q), c) < .6)) continue; L.push([dist(c, p) - (nextLow(G, c.x, c.y) && covered(G, c, P) ? 1.6 : 0), c]); } L.sort((a, b) => a[0] - b[0]); let b = false, bl = 1e9; for (const [, c] of L.slice(0, 7)) { const w = astar(G, p.x, p.y, c.x, c.y, v); if (w && w.length < bl) { bl = w.length; b = c; } } return b; };
function goFor(G, o, x, y, range, pace) { const s = spotFor(G, o, x, y, range); if (s === false) return false; if (s) orderMove(G, o, s.x, s.y, pace, true); return true; }
function orderAttack(G, o, f, x, y, pace) { if (!goFor(G, o, x, y, o.atk.range * .92, pace)) return false; o.orders.push({ k: 'atk', f: f ? f.id : null, x, y, w: 0 }); return true; }
function orderCast(G, o, a, x, y, pace) { const D = DATA.abil[a]; if (!D.tile && !D.thru && !goFor(G, o, x, y, D.dir ? 3.4 : D.range * .95, pace)) return false; o.orders.push({ k: 'cast', a, x, y }); return true; }
const pair = (G, c) => [c.a, c.b].map(q => [G.ops.find(o => o.id === q[0]), q[1]]), free = o => o.chi - o.orders.filter(q => q.k === 'cast' && !DATA.abil[q.a].thr).length;
const combosFor = (G, o) => DATA.combos.filter(c => ![c.a[0], c.b[0]].some(e => G.ops.find(p => p.id === e)?.cold) && (c.a[0] === o.id || c.b[0] === o.id) && pair(G, c).every(([u]) => u && alive(u) && free(u) > 0));
function readyCombos(G) { const F = hostile(G).filter(f => f.seen > .45); if (!F.length) return []; const out = []; for (const c of DATA.combos) { const [[p, a], [q, b]] = pair(G, c); if (!p || !q || p.cold || q.cold || !alive(p) || !alive(q) || free(p) < 1 || free(q) < 1) continue; const ra = DATA.abil[a].dir ? 4.4 : DATA.abil[a].range, rb = DATA.abil[b].dir ? 4.4 : DATA.abil[b].range; const tgt = F.find(f => dist(p, f) <= ra * 1.15 && dist(q, f) <= rb * 1.15 && (DATA.abil[a].thru || clearHard(G, p, f)) && (DATA.abil[b].thru || clearHard(G, q, f))); if (tgt) out.push({ c, p, q, f: tgt }); } return out; }
function orderCombo(G, c, f, x, y, pace) { const [[p, a], [q, b]] = pair(G, c), keep = [[...p.orders], [...q.orders]], l = (G.linkN = (G.linkN || 0) + 1); const need = u => DATA.abil[u].dir ? 3.2 : DATA.abil[u].range * .95; if (!goFor(G, p, x, y, need(a), pace) || !goFor(G, q, x, y, need(b), pace)) { p.orders = keep[0]; q.orders = keep[1]; return false; } p.orders.push({ k: 'cast', a, x, y, l, f: f ? f.id : null }); q.orders.push({ k: 'wait', l, who: p.id, x, y }, { k: 'cast', a: b, x, y, from: l }); return true; }
function reroute(G, o) { const L = o.orders; o.orders = []; for (const q of L) { if (q.k === 'move') { const p = planPos(o), v = virtual(G), w = smooth(G, astar(G, p.x, p.y, ...q.path[0], v), v); if (!w) { const e = q.path[q.path.length - 1]; orderMove(G, o, e[0], e[1], q.sprint, true); continue; } const near = Math.hypot(q.path[0][0] - p.x, q.path[0][1] - p.y) < .1; q.path = [...(near ? [] : w.slice(1)), ...q.path.slice(1)]; if (q.path.length) o.orders.push(q); } else o.orders.push(q); } }
const orderStrike = (G, o, f, x, y) => (o.orders.push({ k: 'atk', m: 1, f: f.id, x, y, w: 0 }), true);
const isRangedCls = o => ['wind_archer', 'quarry_shaper', 'cinder_caster', 'marksman', 'tide_mender'].includes(o.cls);
function spotNear(G, o, tx, ty, ax, ay, minR, maxR, used) {
  const p = planPos(o), P = { x: tx, y: ty }, v = virtual(G), L = [];
  for (const t of G.t) {
    const c = mid(t), dT = dist(c, P);
    if (dT < minR || dT > maxR || solid(t) || t.door || t.floor === 'deep' || t.fire > 0 || t.lava > 0 || !(t.seen || t.known || t.floor === 'road')) continue;
    if (used.some(q => dist(q, c) < .7) || !clearHard(G, c, P)) continue;
    L.push([Math.hypot(c.x - ax, c.y - ay) + dist(c, p) * .25 - (nextLow(G, c.x, c.y) && covered(G, c, P) ? .9 : 0), c]);
  }
  L.sort((a, b) => a[0] - b[0]);
  for (const [, c] of L.slice(0, 8)) {
    const w = dist(c, p) < .45 || astar(G, p.x, p.y, c.x, c.y, v);
    if (w) return c;
  }
  return null;
}
function orderFormAtk(G, kind, lead, x, y, pace) {
  const T = team(G); if (!T.length) return 0;
  const L = [lead, ...T.filter(o => o !== lead)].filter(Boolean);
  const baseA = Math.atan2(lead.y - y, lead.x - x), used = []; let n = 0;
  if (kind === 'crossfire') {
    const angs = [-.56, .56, -1.05, 1.05];
    L.forEach((o, i) => {
      const a = baseA + angs[i % angs.length], r = clamp((o.atk?.range || 7) * .72, 2.8, 8.2);
      const c = spotNear(G, o, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 2.2, Math.max(4, o.atk.range * .95), used);
      if (c) { used.push(c); if (dist(planPos(o), c) > .45) orderMove(G, o, c.x, c.y, pace, true); }
      if (isRangedCls(o)) o.orders.push({ k: 'suppress', x, y, left: 3.8, cd: 0 });
      else o.orders.push({ k: 'atk', f: null, x, y, w: 0 }, { k: 'look', x, y });
      n++;
    });
    return n;
  }
  if (kind === 'phalanx') {
    const ordered = [...L].sort((a, b) => (isRangedCls(a) ? 1 : 0) - (isRangedCls(b) ? 1 : 0));
    ordered.forEach((o, i) => {
      const rear = isRangedCls(o) || i >= 2, lat = (i % 2 ? 1 : -1) * (rear ? 1.1 : .65), row = rear ? 4.4 : 2.1;
      const ax = x + Math.cos(baseA) * row - Math.sin(baseA) * lat, ay = y + Math.sin(baseA) * row + Math.cos(baseA) * lat;
      const c = spotNear(G, o, x, y, ax, ay, 1.6, Math.max(4.5, o.atk.range * .96), used);
      if (c) { used.push(c); if (dist(planPos(o), c) > .45) orderMove(G, o, c.x, c.y, pace, true); }
      if (!rear) o.orders.push({ k: 'shield' }, { k: 'atk', f: null, x, y, w: 0 });
      else o.orders.push({ k: 'suppress', x, y, left: 4.2, cd: 0 });
      n++;
    });
    return n;
  }
  if (kind === 'pincer') {
    L.forEach((o, i) => {
      const side = i % 2 ? 1 : -1, a = baseA + side * (1.28 + (i > 1 ? .45 : 0)), r = clamp((o.atk?.range || 6) * .68, 2.5, 6.8);
      const c = spotNear(G, o, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 2.0, Math.max(4.2, o.atk.range * .95), used);
      if (c) { used.push(c); if (dist(planPos(o), c) > .45) orderMove(G, o, c.x, c.y, pace, true); }
      o.orders.push({ k: 'hold', c: 'A' });
      if (isRangedCls(o)) o.orders.push({ k: 'suppress', x, y, left: 3.5, cd: 0 });
      else o.orders.push({ k: 'atk', f: null, x, y, w: 0 });
      n++;
    });
    return n;
  }
  if (kind === 'diamond_sweep') {
    const quads = [0, -Math.PI / 2, Math.PI / 2, Math.PI];
    L.forEach((o, i) => {
      const a = baseA + quads[i % 4], r = clamp((o.atk?.range || 6.5) * .7, 2.2, 6.5);
      const c = spotNear(G, o, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.6, Math.max(4.5, o.atk.range * .95), used);
      if (c) { used.push(c); if (dist(planPos(o), c) > .45) orderMove(G, o, c.x, c.y, pace, true); }
      o.orders.push({ k: 'look', x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 8 });
      if (isRangedCls(o)) o.orders.push({ k: 'suppress', x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, left: 3.5, cd: 0 });
      else o.orders.push({ k: 'atk', f: null, x, y, w: 0 });
      n++;
    });
    return n;
  }
  if (kind === 'storm_volley') {
    L.forEach((o, i) => {
      const a = baseA + (i - 1.5) * .35, r = clamp((o.atk?.range || 7) * .8, 2.4, 7.5);
      const c = spotNear(G, o, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.8, Math.max(4.5, o.atk.range * .95), used);
      if (c) { used.push(c); if (dist(planPos(o), c) > .45) orderMove(G, o, c.x, c.y, pace, true); }
      o.orders.push({ k: 'atk', f: null, x, y, w: 0 }, { k: 'look', x, y });
      n++;
    });
    return n;
  }
  return 0;
}
function orderSquadStack(G, lead, t, code = 'A', pace) {
  const T = team(G); if (!T.length) return 0;
  const p = planPos(lead), v = virtual(G);
  v.add(t.y * G.w + t.x);
  const path = astar(G, p.x, p.y, t.x + .5, t.y + .5, v);
  let s = null;
  if (path && path.length > 1) {
    const pt = path[path.length - 2];
    s = [pt[0] | 0, pt[1] | 0];
  } else {
    let bd = 99;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cx = t.x + dx, cy = t.y + dy;
      if (!inb(G, cx, cy)) continue;
      const tile = at(G, cx, cy);
      if (!solid(tile) && !tile.door && tile.floor !== 'deep') {
        const d = Math.hypot(cx + .5 - p.x, cy + .5 - p.y);
        if (d < bd) { bd = d; s = [cx, cy]; }
      }
    }
  }
  if (!s) return 0;
  const d = [t.x - s[0], t.y - s[1]], tx = -d[1], ty = d[0];
  const ordered = [lead, ...T.filter(o => o !== lead).sort((a, b) => (a.id === 'earth' ? -1 : b.id === 'earth' ? 1 : 0))];
  const offsets = [1, -1, 2, -2, 3, -3];
  const used = []; let n = 0;
  ordered.forEach((o, i) => {
    let best = null, bd = 99;
    for (const m of offsets) {
      const cx = s[0] + tx * m, cy = s[1] + ty * m;
      if (!inb(G, cx, cy)) continue;
      const tile = at(G, cx, cy);
      if (solid(tile) || tile.door || tile.floor === 'deep' || tile.fire > 0 || used.some(u => dist(u, { x: cx + .5, y: cy + .5 }) < .6)) continue;
      const dFromDoor = Math.hypot(cx - t.x, cy - t.y);
      if (dFromDoor < bd) { bd = dFromDoor; best = { x: cx + .5, y: cy + .5 }; }
    }
    if (!best) best = { x: s[0] + .5, y: s[1] + .5 };
    used.push(best);
    if (dist(planPos(o), best) > .35) orderMove(G, o, best.x, best.y, pace, true);
    o.orders.push({ k: 'look', x: t.x + .5 + d[0] * .5, y: t.y + .5 + d[1] * .5 });
    o.orders.push({ k: 'hold', c: code });
    if (o === lead && t.door) o.orders.push({ k: 'kick', x: t.x + .5, y: t.y + .5 });
    n++;
  });
  return n;
}
function quadState(G) {
  const T = team(G), n = T.length;
  const avgTrust = n ? Math.round(T.reduce((s, o) => s + (o.trust ?? 50), 0) / n) : 0;
  const syn = Math.round(Math.max(G.synergy || 0, G.m?.camp ? avgTrust : 0));
  const maxLvl = n ? Math.max(...T.map(o => o.lvl || 0)) : 0;
  const sumLvl = T.reduce((s, o) => s + (o.lvl || 0), 0);
  const reqSyn = 65, reqLvl = 2, cd = Math.max(0, Math.ceil((G.quadAt || 0) - G.time));
  const lvlOk = maxLvl >= reqLvl || sumLvl >= 4;
  const ok = n >= 4 && syn >= reqSyn && lvlOk && cd <= 0;
  const why = n < 4 ? `Needs 4 active operatives (${n}/4)` : syn < reqSyn ? `Needs Synergy ${reqSyn}+ (${syn})` : !lvlOk ? `Needs Lvl ${reqLvl}+ operative` : cd > 0 ? `Recharging (${cd}s)` : 'Ready';
  return { ok, why, syn, avgTrust, maxLvl, sumLvl, reqSyn, reqLvl, cd };
}
function orderQuad(G, kind, lead, x, y, pace) {
  const st = quadState(G); if (!st.ok) return false;
  const T = team(G), L = [lead, ...T.filter(o => o !== lead)].filter(Boolean), used = [];
  const names = { quad_breach: 'Quad Breach', tempest_ring: 'Tempest Ring', aegis_lock: 'Aegis Lock' };
  if (kind === 'quad_breach') {
    L.forEach((o, i) => {
      const a = Math.atan2(lead.y - y, lead.x - x) + [-.45, .45, -1.25, 1.25][i % 4];
      const c = spotNear(G, o, x, y, x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 2.0, Math.max(5, o.atk.range * .95), used);
      if (c) { used.push(c); if (dist(planPos(o), c) > .45) orderMove(G, o, c.x, c.y, true, true); }
      const castKey = { air: 'blast', fire: 'fireline', water: 'flood', earth: 'bulwark' }[o.id];
      if (castKey && o.chi > 0 && DATA.abil[castKey]) o.orders.push({ k: 'cast', a: castKey, x, y });
      else o.orders.push({ k: 'suppress', x, y, left: 4, cd: 0 });
    });
  } else if (kind === 'tempest_ring') {
    L.forEach((o, i) => {
      const a = i * Math.PI / 2 + .35;
      const c = spotNear(G, o, x, y, x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.2, Math.max(5, o.atk.range * .95), used);
      if (c) { used.push(c); if (dist(planPos(o), c) > .45) orderMove(G, o, c.x, c.y, pace, true); }
      const castKey = { water: 'flood', fire: 'fireline', air: 'blast', earth: 'bulwark' }[o.id];
      if (castKey && o.chi > 0 && DATA.abil[castKey]) o.orders.push({ k: 'cast', a: castKey, x, y });
      else o.orders.push({ k: 'atk', f: null, x, y, w: 0 });
    });
  } else if (kind === 'aegis_lock') {
    L.forEach((o, i) => {
      const rear = i >= 2, a = Math.atan2(lead.y - y, lead.x - x) + (i % 2 ? .55 : -.55), r = rear ? 4.2 : 2.3;
      const c = spotNear(G, o, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.8, Math.max(5, o.atk.range * .95), used);
      if (c) { used.push(c); if (dist(planPos(o), c) > .45) orderMove(G, o, c.x, c.y, pace, true); }
      o.orders.push({ k: 'shield' });
      if (rear) o.orders.push({ k: 'suppress', x, y, left: 4.5, cd: 0 });
      else o.orders.push({ k: 'atk', f: null, x, y, w: 0 });
    });
  } else return false;
  G.quadAt = G.time + 10;
  G.log.combos[names[kind]] = (G.log.combos[names[kind]] || 0) + 1;
  G.artCam = { name: names[kind], el: lead.id, x, y, big: 1, t: 1.45, max: 1.45 };
  fxp(G, 'ping', x, y, { life: 1.1 });
  G.sfx?.('open');
  return true;
}
function orderSuppress(G, o, x, y, pace) {
  const r = Math.min(11, Math.max(5.2, (o.atk?.range || 7) * 1.12));
  if (!goFor(G, o, x, y, r, pace)) return false;
  o.orders.push({ k: 'suppress', x, y, left: 4.5, cd: 0 });
  return true;
}
function setWayLook(o, orderIdx, pathIdx, a) {
  const q = o?.orders?.[orderIdx];
  if (!q || q.k !== 'move' || !q.path?.[pathIdx]) return false;
  q.lookPts = (q.lookPts || []).filter(p => p.i !== pathIdx);
  q.lookPts.push({ i: pathIdx, a });
  q.lookPts.sort((p, b) => p.i - b.i);
  return true;
}
function splitMoveHold(G, o, orderIdx, pathIdx, code) {
  const q = o?.orders?.[orderIdx];
  if (!q || q.k !== 'move' || !q.path || pathIdx < 0 || pathIdx >= q.path.length - 1) return false;
  const headPath = q.path.slice(0, pathIdx + 1), tailPath = q.path.slice(pathIdx + 1), lps = q.lookPts || [];
  const q1 = { k: 'move', path: headPath, sprint: q.sprint }, q2 = { k: 'move', path: tailPath, sprint: q.sprint };
  const lp1 = lps.filter(p => p.i <= pathIdx).map(p => ({ ...p })), lp2 = lps.filter(p => p.i > pathIdx).map(p => ({ i: p.i - (pathIdx + 1), a: p.a }));
  if (lp1.length) q1.lookPts = lp1; if (lp2.length) q2.lookPts = lp2;
  o.orders.splice(orderIdx, 1, q1, { k: 'hold', c: code }, q2);
  return true;
}
// attack and wait orders, stepped from stepOp
function stepAtk(G, o, q, foe, bd, dt) { q.w += dt; const T = q.f != null ? G.foes[q.f] : null, A = o.atk;
  if (T) { if (!alive(T)) { o.orders.shift(); return; } const v = sees(G, o, T, 6.3); if (v) { q.x = T.x; q.y = T.y; q.lost = 0; if (q.m ? dist(o, T) > 1 : dist(o, T) > A.range * .95) walk(G, o, T.x, T.y, q.m ? DATA.rules.sprint : DATA.rules.walk, dt); } else { q.lost = (q.lost || 0) + dt; if (dist(o, q) > 1.4 && q.lost > .5) { if (!walk(G, o, q.x, q.y, DATA.rules.walk, dt)) q.lost += dt * 3; turn(o, o.go ?? o.face, 6 * dt); } else turn(o, Math.atan2(q.y - o.y, q.x - o.x), 6 * dt); if (q.lost > 4) o.orders.shift(); } if (q.w > 16) o.orders.shift(); return; }
  const a = Math.atan2(q.y - o.y, q.x - o.x); turn(o, a, 10 * dt); if (q.fired) { if (!o.wind) o.orders.shift(); return; } if (o.wind || o.cool > 0 || o.stam < A.cost || Math.abs(angd(o.face, a)) > .2) { if (q.w > 5) o.orders.shift(); return; }
  o.combo = (o.combo | 0) + 1; o.stam -= A.cost; o.cool = A.cd; q.fired = 1; const ground = o.id === 'earth' && earthy(at(G, o.x, o.y)) && earthy(at(G, q.x, q.y)); o.wind = { t: A.wind, d: A.wind, x: q.x, y: q.y, pt: 1, A: { ...A, type: ground ? 'spike' : A.type, range: Math.max(.6, dist(o, q) - .3) / 1.15, spread: 0, pt: 1 } }; }
// alone, nobody can pick you up. so once per job you get up by yourself
function windUp(G, dt) { const o = G.ops[0]; if (G.ops.length !== 1 || G.revUsed || G.m.pit || !o.down || o.sunk) return false; o.lost = false; o.bleed = 30; o.rise = (o.rise || 0) + dt; if (o.rise > 1.8) { Object.assign(o, { down: false, hp: Math.round(o.max * .5), rise: 0, bleed: undefined, stun: 0, orders: [], stam: 100, guard: false, fieldT: 0, press: 0 }); G.log.wind = 1; G.revUsed = true; o.orders.push({ k: 'shield' }); for (const f of hostile(G)) if (dist(f, o) < 5) f.stun = Math.max(f.stun || 0, 1.2); fxp(G, 'cuff', o.x, o.y, { life: 1 }); G.sfx?.('blast'); G.radio.push({ who: o.id, s: 'No. Not yet.', t: G.time }); } return true; }
// the commander on the floor: people near them take less damage, and once per job they can rally everyone
const bossNear = (G, u) => { const b = G.ops.find(o => o.boss); return !!b && alive(b) && (b === u || dist(b, u) < 6); };
function rally(G) { const b = G.ops.find(o => o.boss); if (!b || !alive(b) || G.rallied) return false; G.rallied = 1; G.rallyT = 6; for (const o of team(G)) { Object.assign(o, { stun: 0, stam: 100, fieldT: 0, press: 0, frozen: 0 }); o.hp = Math.min(o.max, o.hp + 25); fxp(G, 'chips', o.x, o.y, { life: .8 }); } for (const f of hostile(G)) if (dist(f, b) < 6 && f.seen > .4) f.stun = Math.max(f.stun || 0, .9); fxp(G, 'ping', b.x, b.y, { life: 1.2 }); G.sfx?.('open'); G.log.rally = 1; G.radio.push({ who: b.id, s: ['On me!', 'Hold together!', 'Now! With me!'][G.rnd() * 3 | 0], t: G.time }); return true; }
function tactics(G, dt) { if (G.rallyT > 0) G.rallyT -= dt; stepVort(G, dt); for (const t of G.t) { if (t.lava > 0) { t.lava -= dt; if (t.lava <= 0) t.rubble = 1; } if (t.mud > 0) t.mud -= dt; }
  for (const u of [...G.ops, ...G.foes]) { if (!alive(u)) { u.hug = null; u.duck = false; continue; } brace(G, u); const t = at(G, u.x, u.y); if (t.lava > 0 && u.kind !== 'burner') { hurt(G, u, 26 * dt, null, 'fire'); heat(G, u, dt * 2, null); } }
  for (const o of G.ops) if (o.down && !o.lost) { o.bleed = (o.bleed ?? 30) - dt; if (o.bleed <= 0) { o.lost = true; continue; } const h = o.saving && team(G).find(p => dist(p, o) < 1.15 && (p.vel || 0) < .4 && !p.wind && !p.melee); if (h) { h.cuffing = .3; const revRate = (h.cls === 'tide_mender' || h.clan === 'stide') ? 1.65 : 1; o.rev = (o.rev || 0) + dt * revRate; if (o.rev > 2) { Object.assign(o, { down: false, hp: 45, rev: 0, bleed: undefined, stun: .6, orders: [], stam: 50, guard: false }); G.log.revived = 1; G.revUsed = true; for (const p of G.ops) if (p.down) p.lost = true; fxp(G, 'cuff', o.x, o.y, { life: 1 }); G.radio.push({ who: h.id, s: `On your feet, ${o.call}.`, t: G.time }); } } else o.rev = 0; } }
