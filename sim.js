// SIMULATION. No drawing, no DOM. step(G, dt) advances the world.
const T2 = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angd = (a, b) => { let d = (b - a) % T2; if (d > Math.PI) d -= T2; if (d < -Math.PI) d += T2; return d; };
const WALLS = { '#': 'concrete', '=': 'drywall', P: 'polymer', G: 'glass' };
const FLOORS = { '.': 'concrete', ':': 'road', ',': 'lab', w: 'timber', g: 'grate', o: 'deep', '~': 'lab', q: 'grass', d: 'dirt', y: 'dry', n: 'sand', r: 'grass' };
const OBJ = { c: 'crate', k: 'bench', B: 'drum', s: 'shelf', t: 'table', V: 'car', p: 'pipe', T: 'tree', O: 'rock', M: 'cliff', Y: 'hedge', L: 'log', F: 'brazier', U: 'planter' }, TALLO = { shelf: 1, tree: 1, cliff: 1, hedge: 1 };

function newGame(m, load = {}, seed = 7) { m = roomy(m);
  const h = m.map.length, w = m.map[0].length;
  const G = { m, w, h, t: [], ops: [], foes: [], shots: [], fx: [], streams: [], items: [], time: 0, codes: [], radio: [], dirty: true, bpDirty: true, over: null, seed, synergy: 0, artCam: null, mod: m.mod || 'none', modT: 0,
    log: { cast: 0, waste: [], flank: 0, hits: 0, slip: 0, shock: 0, selfshock: 0, mat: [], smoke: 0, rubble: 0, combos: {}, cuffs: 0, downs: 0, splash: 0, burn: 0, doors: {}, syncs: 0, dry: 0, bends: 0, snuffs: 0, deflects: 0 }, gasT: 0, sayT: {}, newContact: false };
  G.rnd = () => { let t = G.seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const spawns = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = m.map[y][x], t = { x, y, floor: 'concrete', wall: null, door: null, open: false, obj: null, water: 0, ice: 0, fire: 0, fuel: 0, smoke: 0, steam: 0, crater: 0, rubble: 0, live: 0, scorch: 0, stone: 0, brittle: 0, seen: false, tags: {}, known: true };
    if (WALLS[c]) t.wall = WALLS[c]; else if ('DSKXR'.includes(c)) { t.door = c === 'S' ? 'steel' : 'wood'; t.gate = true; t.lock = { K: 'key', X: 'chain', R: 'bar' }[c] || null; }
    else if (OBJ[c]) t.obj = OBJ[c]; else if (FLOORS[c]) t.floor = FLOORS[c];
    if (!FLOORS[c]) { // floor under a thing copies a neighbour
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const n = m.map[y + dy]?.[x + dx]; if (FLOORS[n] && n !== '~' && n !== 'o') { t.floor = FLOORS[n]; break; } }
    }
    if (c === '~') { t.water = 1; t.pool = 1; } if (c === 'g') t.water = .6;
    t.fuel = t.obj === 'crate' ? 14 : t.obj === 'drum' ? 8 : t.obj === 'table' ? 10 : t.floor === 'timber' ? 10 : { tree: 12, hedge: 7, log: 9 }[t.obj] || (c === 'r' ? 4 : t.floor === 'dry' ? 5 : 0); if (c === 'r') t.reed = 1;
    if (c === '@') spawns.push([x + .5, y + .5]);
    if (DATA.foes[c]) { const T = m.tough || 1, b = DATA.foes[c], f = T === 1 ? b : { ...b, hp: b.hp * T, dmg: b.dmg * (1 + (T - 1) * .6) }; G.foes.push({ ...f, wind: null, wd: f.wind, team: 1, faction: 1, max: f.hp, x: x + .5, y: y + .5, face: Math.PI / 2, post: 0, id: G.foes.length, stam: 100, stun: 0, cool: 0, aware: 0, state: 'idle', path: null, t: G.foes.length * 1.7, blind: 0, px: 0, py: 0, wt: 0, seen: 0, ghost: null }); }
    if (c === 'E') G.items.push({ k: 'evidence', x: x + .5, y: y + .5, got: false });
    if (c === 'H') G.items.push(m.escort ? { k: 'hostage', x: x + .5, y: y + .5, got: false, hp: m.escortHp || 70, max: m.escortHp || 70, escort: 1, follow: null, path: null, pT: 0, face: 1.2, wt: 0, hitT: -9, hd: 1.2, vel: 0 } : { k: 'hostage', x: x + .5, y: y + .5, got: false, hp: 45 });
    G.t.push(t);
  }
  for (const [tag, a, b, c, d] of m.tags) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) at(G, x, y).tags[tag] = 1;
  G.halon = m.tags.filter(q => q[0] === 'halon').map(q => ({ r: q.slice(1), heat: 0, done: false }));
  for (const [a, b, c, d] of m.unknown) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) at(G, x, y).known = false;
  DATA.ops.forEach((o, i) => { const s = spawns[i], op = { ...o, atk: { ...o.atk }, lvl: o.lvl ?? 1, trust: o.trust ?? 70, team: 0, faction: 0, max: o.hp, x: s[0], y: s[1], face: -Math.PI / 2, stam: 100, chi: o.ch + (load[o.id] || 0), orders: [], stun: 0, cool: 0, px: 0, py: 0, wt: 0, look: null, down: false, doorT: 0, cast: 0, dryShots: 0, blind: 0, ping: [], bag: { ...(o.bag || {}) }, used: {} }; if (!op._classed && typeof applyUnitClass === 'function') applyUnitClass(op, FIRST?.[op.id] || op.who); op.max = op.hp; G.ops.push(op); });
  for (const f of G.foes) { let best = 0; for (let k = 0; k < 8; k++) { const a = k * T2 / 8, r = ray(G, f.x, f.y, a, 7); const v = r + (Math.sin(a) > .5 ? 1.5 : 0); if (v > best) { best = v; f.face = a; } } f.post = f.face; }
  if (G.ops.length === 1 && G.ops[0].id === 'earth') G.ops[0].discs += 5; foeKit(G); if (m.zones) zoneSetup(G); if (m.core) standSetup(G); if (m.arena) arenaSetup(G); G.autoRetreat = !m.arena; if (m.pit) { for (const t of G.t) t.seen = t.known = true; for (const f of G.foes) Object.assign(f, { aware: 1, state: 'fight', seen: 1, met: true, cool: 1.4, face: Math.PI / 2 }); } see(G); return G;
}
const VOID = { x: -9, y: -9, floor: 'concrete', wall: 'concrete', door: null, obj: null, stone: 0, fire: 0, water: 0, ice: 0, smoke: 0, steam: 0, live: 0, fuel: 0, tags: {} }; // beyond the edge of the map there is only wall
const at = (G, x, y) => x >= 0 && y >= 0 && x < G.w && y < G.h ? G.t[(y | 0) * G.w + (x | 0)] : VOID;
const inb = (G, x, y) => x >= 0 && y >= 0 && x < G.w && y < G.h;
const solid = t => !!(t.wall || t.stone > 0 || t.obj || (t.door === 'steel' && !t.open));
const opaque = t => !!((t.wall && t.wall !== 'glass') || (t.door && !t.open) || TALLO[t.obj] || (t.stone > 0 && t.tall));
// walls are thin slabs down the middle of their tile, joined to whatever wall or door is next to them
const TW = .17, joins = (G, x, y) => { if (!inb(G, x, y)) return false; const n = at(G, x, y); return !!(n.wall || n.gate); }, isWall = (G, x, y) => inb(G, x, y) && !!at(G, x, y).wall;
function slab(G, t, x, y) { const u = x - t.x - .5, v = y - t.y - .5, U = Math.abs(u), W = Math.abs(v); if ((TALLO[t.obj] || (t.stone > 0 && t.tall)) && !t.wall) return t.obj === 'tree' ? U < .27 && W < .27 : U < .46 && W < .46; if (t.door && !t.wall) return joins(G, t.x, t.y - 1) && joins(G, t.x, t.y + 1) ? U < .11 : W < .11; const sx = u < 0 ? -1 : 1, sy = v < 0 ? -1 : 1; if (U < TW && W < TW) return true; if (W < TW && joins(G, t.x + sx, t.y)) return true; if (U < TW && joins(G, t.x, t.y + sy)) return true; return isWall(G, t.x + sx, t.y) && isWall(G, t.x, t.y + sy) && isWall(G, t.x + sx, t.y + sy); }
const gas = t => t.smoke + t.steam;
const SOIL = { concrete: 1, road: 1, grass: 1, dirt: 1, dry: 1, sand: 1 }, earthy = t => !!t && (!!SOIL[t.floor]);
const fxp = (G, k, x, y, o = {}) => (o.el === 'plain' && (o.el = 'earth'), G.fx.push({ k, x, y, t: 0, life: .5, ...o }));
const alive = u => u.hp > 0 && !u.down && !u.cuffed;
const team = G => G.ops.filter(alive), hostile = G => G.foes.filter(alive);

function say(G, ev, who, gap = 7) {
  if ((G.sayT[ev] ?? -99) > G.time - gap) return;
  const b = DATA.lines[ev]; let o = G.ops.find(q => q.id === who && alive(q) && (b[q.id] || b.any)) || G.ops.find(q => alive(q) && b[q.id]); if (!o) return;
  const l = (typeof VOICE !== 'undefined' && VOICE[o.who || (o.cold ? 'res' : { air: 'jules', earth: 'marva', fire: 'renata', water: 'kofi' }[o.id])]?.[ev]) || b[o.id] || b.any; G.sayT[ev] = G.time; G.radio.push({ who: o.id, s: l[(G.rnd() * l.length) | 0], t: G.time });
}
// DDA ray: distance to first sight blocker. Marks tiles seen when mark is set.
function ray(G, x, y, a, max, mark) {
  const dx = Math.cos(a), dy = Math.sin(a); let cx = x | 0, cy = y | 0; const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const ix = Math.abs(1 / (dx || 1e-9)), iy = Math.abs(1 / (dy || 1e-9)); let tx = (dx > 0 ? cx + 1 - x : x - cx) * ix, ty = (dy > 0 ? cy + 1 - y : y - cy) * iy, d = 0, fog = 0;
  for (let n = 0; n < 60; n++) {
    const t = at(G, cx, cy); const nd = Math.min(tx, ty);
    if (mark && !t.seen) { t.seen = true; t.known = true; G.bpDirty = true; }
    if (n && opaque(t)) for (let q = d + .02; q < nd; q += .06) if (slab(G, t, x + dx * q, y + dy * q)) return mark ? Math.min(max, q + .3) : Math.min(max, q);
    const g = gas(t); if (g > .3) { const want = .9 - fog, seg = (nd - d) * Math.min(1.4, g); if (seg >= want) return Math.min(max, d + want / Math.min(1.4, g)); fog += seg; }
    d = nd; if (d >= max) return max;
    if (tx < ty) { tx += ix; cx += sx; } else { ty += iy; cy += sy; }
    if (!inb(G, cx, cy)) return d;
  }
  return d;
}
const clear = (G, a, b) => { const d = dist(a, b); return d < .5 || ray(G, a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x), d) >= d - .02; };
function see(G) { // squad vision
  for (const o of G.ops) { if (!alive(o)) { o.poly = null; continue; }
    const P = [], n = 84, f = DATA.rules.fov; for (let i = 0; i <= n; i++) { const a = o.face - f / 2 + f * i / n, r = ray(G, o.x, o.y, a, DATA.rules.viewDist, true); P.push(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); }
    o.poly = P; for (let i = 0; i < 16; i++) ray(G, o.x, o.y, i * T2 / 16, 1.5, true);
  }
  for (const f of G.foes) { const s = alive(f) && team(G).some(o => sees(G, o, f)); if (s) { if (!f.seen && !f.met) { f.met = true; G.newContact = true; say(G, 'contact', team(G).sort((a, b) => dist(a, f) - dist(b, f))[0].id, 4); } f.seen = 1; f.ghost = { x: f.x, y: f.y, t: G.time }; } else f.seen = Math.max(0, f.seen - .12); }
}
function sees(G, a, b, fov = DATA.rules.fov) { const d = dist(a, b), maxD = G.mod === 'blackout' && a.team ? 7.5 : DATA.rules.viewDist; if (a.blind > 0 || d > maxD) return false; if (d > 1.5 && Math.abs(angd(a.face, Math.atan2(b.y - a.y, b.x - a.x))) > fov / 2) return false; return clear(G, a, b); }

let JUMP = false, RUN = false; // a sprint order may dive through glass
function astar(G, sx, sy, ex, ey, virt, foe) {
  sx |= 0; sy |= 0; ex |= 0; ey |= 0; const W = G.w, id = (x, y) => y * W + x, ok = (x, y) => { if (!inb(G, x, y)) return false; const t = at(G, x, y); return (!solid(t) || virt?.has(id(x, y))) && t.floor !== 'deep' && !(foe && t.lock && locked(t)); };
  if (!ok(ex, ey)) { let b = null, bd = 9; for (let y = ey - 1; y <= ey + 1; y++) for (let x = ex - 1; x <= ex + 1; x++) if (ok(x, y)) { const d = Math.hypot(x - ex, y - ey) + .01 * Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; b = [x, y]; } } if (!b) return null; [ex, ey] = b; }
  const g = new Map([[id(sx, sy), 0]]), from = new Map(), open = [[0, sx, sy]], done = new Set();
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i; const [, x, y] = open.splice(bi, 1)[0], c = id(x, y); if (done.has(c)) continue; done.add(c);
    if (x === ex && y === ey) { const p = []; let k = c; while (k !== undefined) { p.unshift([k % W + .5, (k / W | 0) + .5]); k = from.get(k); } return p; }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!ok(nx, ny)) continue; if (dx && dy && (!ok(x + dx, y) || !ok(x, y + dy) || at(G, nx, ny).door || at(G, x, y).door)) continue;
      const t = at(G, nx, ny), k = id(nx, ny), v = g.get(c) + Math.hypot(dx, dy) + (t.fire > 0 || t.lava > 0 ? 12 : 0) + (t.mud > 0 ? 1.2 : 0) + (t.live > 0 ? 6 : 0) + (t.door ? .4 : 0) + (t.lock && locked(t) ? 5 : 0) + (t.rubble ? .8 : 0) + (foe && t.ice ? .1 : 0);
      if (v < (g.get(k) ?? 1e9)) { g.set(k, v); from.set(k, c); open.push([v + Math.hypot(ex - nx, ey - ny), nx, ny]); } }
    if (!foe) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = inb(G, x + i, y + j) && at(G, x + i, y + j); if (!m || virt?.has(id(x + i, y + j)) || !hop(m, RUN) || !ok(x + 2 * i, y + 2 * j) || at(G, x + 2 * i, y + 2 * j).door || at(G, x + 2 * i, y + 2 * j).fire > 0) continue; const k = id(x + 2 * i, y + 2 * j), v = g.get(c) + (m.wall ? 7 : 2.9); if (v < (g.get(k) ?? 1e9)) { g.set(k, v); from.set(k, c); open.push([v + Math.hypot(ex - x - 2 * i, ey - y - 2 * j), x + 2 * i, y + 2 * j]); } }
  }
  return null;
}
function smooth(G, p, virt) { // string pulling so tap-moves walk straight
  if (!p || p.length < 3) return p; const out = [p[0]]; let i = 0;
  const free = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .15), nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1;
    for (let k = 0; k <= n; k++) for (const s of [-.3, .3]) { const t = at(G, a[0] + (b[0] - a[0]) * k / n + nx / l * s, a[1] + (b[1] - a[1]) * k / n + ny / l * s); if (solid(t) || t.door || t.floor === 'deep' || t.fire > 0) return false; } return true; };
  while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !free(p[i], p[j])) j--; out.push(p[j]); i = j; } return out;
}
// ---- orders (called by the UI) ----
const planPos = o => { for (let i = o.orders.length - 1; i >= 0; i--) if (o.orders[i].a === 'ride') return { x: o.orders[i].x, y: o.orders[i].y }; else if (o.orders[i].k === 'move') { const p = o.orders[i].path; return { x: p[p.length - 1][0], y: p[p.length - 1][1] }; } return { x: o.x, y: o.y }; };
const virtual = G => { const s = new Set(); for (const o of G.ops) for (const q of o.orders) if (q.k === 'cast' && (q.a === 'breach' || q.a === 'blast')) { const t = at(G, q.x, q.y); if (q.a === 'breach' ? t.wall !== 'polymer' : t.door) s.add((q.y | 0) * G.w + (q.x | 0)); } return s; };
function orderMove(G, o, x, y, sprint, fresh) { if (!inb(G, x, y)) return false; RUN = sprint === true; JUMP = o.id === 'air'; const p = planPos(o), v = virtual(G), path = smooth(G, astar(G, p.x, p.y, x, y, v), v); if (!path || path.length < 2) return false; path.shift(); sprint ||= false; const l = o.orders[o.orders.length - 1]; if (!fresh && l?.k === 'move' && !l.auto && l.sprint === sprint) { const j = l.path.length - 1; l.path.push(...path); bendJoin(G, o, l, j); } else o.orders.push({ k: 'move', path, sprint }); return true; }
function addSynergy(G, n) { G.synergy = clamp((G.synergy || 0) + n, 0, 100); if (!G.m?.camp) for (const o of G.ops) { if (G.synergy >= 50 && (o.lvl || 0) < 2) o.lvl = 2; if (G.synergy >= 85 && (o.lvl || 0) < 3) o.lvl = 3; } }
function callCode(G, c) { const w = team(G).filter(o => o.orders[0]?.k === 'hold' && o.orders[0].c === c); for (const o of w) o.orders.shift(); for (const o of team(G)) if (o.plan?.[0]?.k === 'hold' && o.plan[0].c === c) o.plan.shift(); if (w.length > 1) { G.log.syncs++; addSynergy(G, 25); } fxp(G, 'code', 0, 0, { life: .1 }); return w.length; }

// ---- effects on people ----
const HOWEL = { fire: 'fire', boom: 'fire', heat: 'fire', steam: 'fire', shock: 'shock' };
function hurt(G, u, dmg, src, how) {
  if (!alive(u)) return;
  if (G.suddenDeath) dmg *= 2.2;
  if (u.ward && HOWEL[how] === u.ward) dmg *= .5;
  if (src && src.id !== undefined && (G.ffa ? (src.faction ?? src.team) !== (u.faction ?? u.team) : !!src.team !== !!u.team)) { u.lastBy = src; u.hitT = G.time; }
  if (u.el === 'fire' && how === 'fire') return;
  if (!u.team) {
    if (u.id === 'fire' && how === 'fire') return;
    if (G.form === 'diamond' && src && how === 'shot') {
      const off = Math.abs(angd(u.face, Math.atan2(src.y - u.y, src.x - u.x)));
      if (off > 1.2) dmg *= .75;
    }
    dmg *= TRAIT[u.id].hurt * (u.hk || 1) * (G.rallyT > 0 ? .6 : bossNear(G, u) ? .88 : 1);
  } else if (src && !src.team && src.id === 'fire' && src.hp < src.max * .5) dmg *= 1.35;
  if (G.arena) dmg *= u.team ? .42 : .55;
  if (u.team === 1) { u.aware = 1; if (u.state === 'idle') u.state = 'alert'; if (src) u.last = { x: src.x, y: src.y }; }
  if (u.frozen > 0 && how === 'shot' && dmg > 5) { dmg *= 1.7; fxp(G, 'chips', u.x, u.y, { life: .5 }); }
  u.hp -= dmg; if (dmg > 3) { u.flash = .12; u.hitT = G.time; if (src) { u.hitA = Math.atan2(u.y - src.y, u.x - src.x); u.hitN = (u.hitN || 0) + 1; } } if (dmg > 3) fxp(G, 'hit', u.x, u.y, { life: .25 });
  if (u.team === 1 && u.el && dmg > 6 && u.hp > 0 && typeof rivalBark === 'function' && G.rnd() < .32) rivalBark(G, u, 'hurt', 7);
  if (u.team === 0 && dmg > 3) { G.log.hits++; if (src && how === 'shot') { const off = Math.abs(angd(u.face, Math.atan2(src.y - u.y, src.x - u.x))); if (off > 1.25) { G.log.flank++; say(G, 'flank', u.id, 6); } else say(G, 'hurt', u.id, 6); } }
  if (how === 'fire' && u.team === 0) G.log.burn += dmg;
  if (u.hp <= 0) { u.hp = 0; u.down = true; if (u.team === 0) { u.orders = []; if (G.revUsed) u.lost = true; else G.fell = u; fxp(G, 'down', u.x, u.y, { life: 1 }); } else { G.log.downs++; addSynergy(G, 10); if (src?.team === 0) say(G, 'down', src.id, 5); } }
}
let stun = (u, s) => { if (alive(u)) u.stun = Math.max(u.stun, s * (u.kind === 'burner' ? .55 : u.wpn && u.team ? .3 : u.el ? .8 : 1)); };
const shove = (u, a, d) => { if (!alive(u)) return; if (!u.team) d *= TRAIT[u.id].push * (u.alone || 1); if (u.light) d *= u.light; if (u.ward === 'air') d *= .4; if (u.vault?.ride) return; if (u.kind === 'shield') d *= u.mag ? .12 : 1; u.px = Math.cos(a) * d; u.py = Math.sin(a) * d; if (d > 1.1) u.knock = true; const q = u.orders?.[0]; if (q?.k === 'move') q.re = true; u.path = null; };
function chill(G, u, n, by) { // two ice hits freeze a dry target, one freezes a soaked one
  if (!alive(u) || u.thaw > 0 || u.el === 'water') return; if (at(G, u.x, u.y).water > .2) n = 2; u.chill = (u.chill || 0) + n * (u.ward === 'water' ? .5 : 1); u.chillT = u.ward === 'water' ? 4 : 2.5; u.burn = 0;
  if (u.chill >= 2) { u.chill = 0; const s = !u.team ? 1.1 : u.kind === 'burner' ? 1.2 : 2.6; u.frozen = s; u.stun = Math.max(u.stun, s); u.thaw = s + 3; fxp(G, 'crystal', u.x, u.y, { life: .9, r: .5 }); if (by?.team === 0) say(G, 'frozen', 'water', 9); } }
function heat(G, u, n, by) { if (!alive(u) || u.kind === 'burner' || u.el === 'fire' || (!u.team && u.id === 'fire') || at(G, u.x, u.y).water > .2) return; if (u.frozen > 0) { u.frozen = u.stun = 0; fxp(G, 'steamy', u.x, u.y, { life: .5 }); } u.heat = (u.heat || 0) + n * (u.ward === 'fire' ? .35 : 1); if (u.heat >= 1) { u.heat = 0; if (!u.burn) { fxp(G, 'burst', u.x, u.y, { life: .4 }); if (by?.team === 0) say(G, 'ablaze', 'fire', 9); } u.burn = u.team ? 2.4 : 1.4; } }
const decal = (G, k, x, y, a = 0, z = 1) => { (G.decals ??= []).push({ k, x, y, a, z }); if (G.decals.length > 90) G.decals.shift(); };
function noise(G, x, y, r) { for (const f of hostile(G)) if (Math.hypot(f.x - x, f.y - y) < r) { if (f.state === 'idle') { f.state = 'alert'; f.t = 0; } if (f.state !== 'fight') f.last = { x, y }; } }
function around(G, x, y, r, fn) { for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (inb(G, i, j) && Math.hypot(i + .5 - x, j + .5 - y) <= r) fn(at(G, i, j)); }
function reach(G, x, y, r) { // tiles in radius connected without crossing walls
  const o = []; around(G, x, y, r, t => { const c = { x: t.x + .5, y: t.y + .5 }; if (!t.wall && !(t.door && !t.open) && t.stone <= 0 && clearHard(G, { x, y }, c)) o.push(t); }); return o; }
const clearHard = (G, a, b) => { const n = Math.ceil(dist(a, b) / .09); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n, t = at(G, x, y); if (t.wall || (t.door && !t.open) || TALLO[t.obj] || (t.stone > 0 && t.tall)) { if (t.x === (b.x | 0) && t.y === (b.y | 0)) return true; if (slab(G, t, x, y)) return false; } } return true; };
function ignite(G, t, s = 4) { if (t.wall || t.floor === 'deep' || t.stone > 0 || (t.door && !t.open)) return; if (G.halon.some(h => h.done && inR(t, h.r))) return; if (t.ice) { t.ice = 0; t.water = .6; t.steam = Math.max(t.steam, .9); return; } if (t.water > .1) { t.water = 0; t.live = 0; t.steam = Math.max(t.steam, 1.4); return; } t.fire = Math.max(t.fire, s); t.scorch = 1; }
const inR = (t, r) => t.x >= r[0] && t.y >= r[1] && t.x <= r[2] && t.y <= r[3];
function smash(G, t, a, by) { const was = t.wall || t.door; t.wall = null; if (t.door) { t.door = null; } t.open = false; t.brittle = 0; if (was !== 'glass') t.rubble = 1; G.dirty = G.bpDirty = true; fxp(G, was === 'glass' ? 'glass' : was === 'steel' ? 'ice' : 'rubble', t.x + .5, t.y + .5, { a, life: .9 }); if (was !== 'glass') { const n = at(G, clamp(t.x + Math.round(Math.cos(a)), 0, G.w - 1), clamp(t.y + Math.round(Math.sin(a)), 0, G.h - 1)); if (!solid(n) && !n.door && n.floor !== 'deep') n.rubble = 1; } }
const combo = (G, k) => { G.log.combos[k] = (G.log.combos[k] || 0) + 1; addSynergy(G, 22); };
function electrify(G, t0) { const q = [t0], s = new Set([t0]); while (q.length) { const t = q.pop(); t.live = 1.3; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!inb(G, t.x + dx, t.y + dy)) continue; const n = at(G, t.x + dx, t.y + dy); if (n.water > .1 && !s.has(n) && n.floor !== 'deep') { s.add(n); q.push(n); } } } fxp(G, 'zap', t0.x + .5, t0.y + .5); say(G, 'shock', 'water'); }

const CAST = {
  breach(G, o, x, y, a) { const t = at(G, x, y); noise(G, x, y, 10);
    if (t.wall === 'polymer' || (t.door === 'steel' && !t.brittle)) { fxp(G, 'dust', x, y, { life: .5 }); G.log.mat.push(t.wall === 'polymer' ? 'Breach on polymer' : 'Breach on unfrozen steel'); if (t.wall) say(G, 'wall', 'earth'); return false; }
    if (!t.wall && !t.door) return false; if (t.brittle) combo(G, 'Shatter breach'); smash(G, t, a);
    for (const f of hostile(G)) if (dist(f, { x: x + Math.cos(a), y: y + Math.sin(a) }) < 2.4) { stun(f, 2.2); hurt(G, f, 12, o); } return true; },
  bulwark(G, o, x, y, a) { if (COMBO.stoneOn(G, o, x, y)) return true; const c = at(G, x, y), n = earthy(c) ? [0, 1, -1] : [0]; let k = 0; for (const i of n) { const tx = x - Math.sin(a) * i, ty = y + Math.cos(a) * i; if (!inb(G, tx, ty)) continue; const t = at(G, tx, ty); if (solid(t) || t.door || t.floor === 'deep' || [...G.ops, ...G.foes].some(u => alive(u) && (u.x | 0) === t.x && (u.y | 0) === t.y)) continue; t.stone = 25; t.tall = 0; t.hp = 4; t.fire = 0; k++; fxp(G, 'dust', t.x + .5, t.y + .5, { life: .6 }); }
    if (earthy(at(G, o.x, o.y))) { const t = at(G, o.x + Math.cos(a), o.y + Math.sin(a)); if (!solid(t) && !t.door && earthy(t)) { t.crater = 1; } } G.dirty = true; noise(G, x, y, 5); return k > 0; },
  flood(G, o, x, y) { let steam = 0; for (const t of reach(G, x, y, 1.6)) { if (t.fire > 0) { t.fire = 0; t.steam = 1.6; steam++; } else if (t.floor !== 'deep') t.water = 1; } if (steam) { combo(G, 'Steam screen'); for (const t of reach(G, x, y, 2.4)) t.steam = Math.max(t.steam, 1.2); say(G, 'steam', G.rnd() < .5 ? 'water' : 'fire'); } fxp(G, 'wave', o.x, o.y, { life: .55, x2: x, y2: y }); for (const u of [...hostile(G), ...team(G)]) if (u !== o && Math.hypot(u.x - x, u.y - y) < 2.2 && clearHard(G, { x, y }, u)) { if (u.team && Math.hypot(u.x - x, u.y - y) < 1.7) { u.burn = 0; shove(u, Math.atan2(u.y - o.y, u.x - o.x), 1.2); stun(u, .8); } else if (!u.team) { u.burn = 0; u.stam = Math.min(100, u.stam + (o.mender >= 1 || o.clan === 'stide' ? 18 : 10)); fxp(G, 'chips', u.x, u.y, { life: .4 }); } } return steam > 0 || hostile(G).some(f => Math.hypot(f.x - x, f.y - y) < 4) || null; },
  freeze(G, o, x, y) { let k = 0; around(G, x, y, 1.7, t => { if (t.door === 'steel' && !t.open) { t.brittle = 25; k++; G.dirty = true; say(G, 'brittle', 'water'); } }); for (const t of reach(G, x, y, 1.7)) if (t.water > .1 && t.floor !== 'deep') { t.ice = 20; t.water = 0; t.live = 0; k++; if (t.floor === 'grate') t.water = 0; }
    for (const f of hostile(G)) if (Math.hypot(f.x - x, f.y - y) < 1.9 && clearHard(G, { x, y }, f)) { const wet = at(G, f.x, f.y).ice; stun(f, wet ? 3.5 : 1); if (wet) { combo(G, 'Ice lock'); f.frozen = 3.5; f.thaw = 6; } else chill(G, f, 1, o); k++; } fxp(G, 'crystal', x, y, { life: 1.5, r: 1.7 }); return k > 0; },
  fireline(G, o, x, y, a) { if (COMBO.fireOn(G, o, x, y)) { fxp(G, 'sweep', o.x, o.y, { life: .5, x2: x, y2: y, a }); return true; } let k = 0; const st = [-1, 0, 1].map(i => [x - Math.sin(a) * i, y + Math.cos(a) * i]).filter(p => inb(G, ...p)).map(p => at(G, ...p)).filter(t => t.stone > 0); if (st.length) { for (const t of st) magma(G, t, o); combo(G, 'Magma floor'); k++; } for (const i of [-1, 0, 1]) { const tx = x - Math.sin(a) * i, ty = y + Math.cos(a) * i; if (!inb(G, tx, ty)) continue; const t = at(G, tx, ty); ignite(G, t, 8); if (t.fire) { k++; fxp(G, 'pillar', t.x + .5, t.y + .85, { life: .85, h: i ? 1.7 : 2.5 }); } for (const f of hostile(G)) if (dist(f, { x: t.x + .5, y: t.y + .5 }) < .9) heat(G, f, 1, o); } fxp(G, 'sweep', o.x, o.y, { life: .5, x2: x, y2: y, a }); noise(G, x, y, 5); return k > 0; },
  flare(G, o, x, y) { let k = COMBO.fireOn(G, o, x, y) ? 1 : 0; for (const u of [...hostile(G), ...team(G)]) if (u !== o && Math.hypot(u.x - x, u.y - y) < (u.team ? 3.4 : 1.6) && clearHard(G, { x, y }, u)) { stun(u, u.team ? 2.5 : 1); u.blind = 2.5; if (u.team) k++; } ignite(G, at(G, x, y), at(G, x, y).fuel ? 5 : 1.2); fxp(G, 'flash', x, y, { life: .5 }); fxp(G, 'imp', x, y, { life: .6, a: 0, el: 'fire', z: 2.4, round: 1 }); noise(G, x, y, 8); return k > 0; },
  vacuum(G, o, x, y) { let k = 0; for (const t of reach(G, x, y, 2.1)) { if (t.fire > 0 || gas(t) > .2) k++; t.fire = 0; t.smoke = t.steam = 0; } const D = at(G, x, y).tags.damped ? .5 : 1; for (const u of [...hostile(G), ...team(G)]) if (u !== o && Math.hypot(u.x - x, u.y - y) < 2 && clearHard(G, { x, y }, u)) { stun(u, 2.4 * D); if (u.team) k++; } fxp(G, 'vac', x, y, { life: .6 }); return k > 0; },
  blast(G, o, x, y, a) { const D = at(G, o.x, o.y).tags.damped ? .5 : 1; let k = 0; const R = 4.6 * (D < 1 ? .75 : 1), T = [];
    const cone = (px, py) => { const d = Math.hypot(px - o.x, py - o.y); return d < R && d > .2 && Math.abs(angd(a, Math.atan2(py - o.y, px - o.x))) < .55; };
    around(G, o.x, o.y, R, t => { if (cone(t.x + .5, t.y + .5)) T.push(t); }); T.sort((p, q) => dist(o, { x: p.x + .5, y: p.y + .5 }) - dist(o, { x: q.x + .5, y: q.y + .5 }));
    if (COMBO.windOn(G, o, T, a)) k++;
    for (const t of T) { const c = { x: t.x + .5, y: t.y + .5 }; if (!clearHard(G, o, c)) continue; if (t.door === 'wood' && !locked(t)) { if (!t.open) k++; t.door = null; t.open = false; t.rubble = 1; fxp(G, 'planks', c.x, c.y, { life: .8, a }); G.dirty = G.bpDirty = true; } else if (t.obj === 'drum') { boom(G, t); k++; } else if (t.brittle) { combo(G, 'Shatter breach'); smash(G, t, a); k++; } else if (t.wall === 'glass') { smash(G, t, a); k++; } }
    for (const t of T.reverse()) { if (t.wall || !clearHard(G, o, { x: t.x + .5, y: t.y + .5 })) continue; const nx = t.x + .5 + Math.cos(a) * 1.7, ny = t.y + .5 + Math.sin(a) * 1.7; const n = inb(G, nx, ny) ? at(G, nx, ny) : t, free = n !== t && !solid(n) && !(n.door && !n.open) && n.floor !== 'deep';
      if (free) { if (gas(t) > .2) { n.smoke += t.smoke * .5; n.steam += t.steam * .5; k++; } if (t.water > .1 && t.floor !== 'grate') { n.water = 1; t.water = 0; } if (t.obj === 'crate' && !nearGap(G, n) && ![...G.ops, ...G.foes].some(u => alive(u) && (u.x | 0) === n.x && (u.y | 0) === n.y)) { n.obj = 'crate'; n.fuel = t.fuel; n.hp = 1; n.slid = { x: t.x - n.x, y: t.y - n.y, t: 1 }; n.fire = t.fire; t.obj = null; t.fuel = 0; t.fire = 0; G.dirty = true; } if (t.rubble && !n.door) { n.rubble = 1; t.rubble = 0; } if (t.fire > 0) { ignite(G, n, 4); combo(G, 'Fanned flame'); } } t.smoke *= .1; t.steam *= .1; }
    for (const u of [...hostile(G), ...team(G)]) if (u !== o && cone(u.x, u.y) && clearHard(G, o, u)) { shove(u, a, 3 * D); stun(u, u.team ? 1.6 : .7); if (u.team) k++; }
    fxp(G, 'wind', o.x, o.y, { a, life: .55, r: R }); noise(G, x, y, 7); return k > 0; },
};

function shoot(G, u, x, y, A) { const a = Math.atan2(y - u.y, x - u.x) + (G.rnd() - .5) * 2 * (A.spread ?? .03) * (u.supp > 0 ? 2.4 : 1); G.shots.push({ R: A.range * 1.15, id: G.rnd() * 99, x: u.x + Math.cos(a) * .35, y: u.y + Math.sin(a) * .35, vx: Math.cos(a) * A.speed, vy: Math.sin(a) * A.speed, d: A.range * 1.15, pt: A.pt, dmg: A.dmg, k: A.type, proj: A.proj || null, pierce: A.pierce || 0, supp: A.supp || 0, hitU: new Set(), src: u, team: u.team, faction: u.faction ?? u.team, a }); u.cast = .3; u.strike = .34; u.big = null; fxp(G, 'muz', u.x + Math.cos(a) * .4, u.y + Math.sin(a) * .4, { life: .1, c: A.type, a }); }

function physics(G, u, dt) { // shoves, floor hazards, timers
  for (const k of ['slide', 'skid', 'pin', 'bash', 'cuffing', 'counter', 'strike', 'guardT', 'guardCool', 'dodge', 'spin', 'jet', 'thaw', 'frozen', 'chillT', 'burn', 'stun', 'blind', 'cool', 'cast', 'flash', 'supp', 'slipT', 'winded', 'castLag', 'dashCd']) if (u[k] > 0) u[k] = Math.max(0, u[k] - dt);
  if (!(u.stun > 0)) u.knock = false; if (u.mv > 0) u.mv -= dt; else { u.vel = Math.max(0, (u.vel || 0) - 9 * dt); u.bank = (u.bank || 0) * .85; u.acl = (u.acl || 0) * .86; } if (u.vault) return stepVault(G, u, dt); if (!u.chillT) u.chill = 0; if (u.heat) u.heat = Math.max(0, u.heat - dt * .3);
  if (u.burn > 0) { const w = at(G, u.x, u.y); if (w.water > .2 || w.ice) { u.burn = 0; fxp(G, 'steamy', u.x, u.y, { life: .5 }); } else { hurt(G, u, (u.team ? 9 : 5) * dt, null, 'fire'); if (w.fuel > 0 && G.rnd() < dt * .8) ignite(G, w, 3); } }
  if (u.px || u.py) { const l = Math.hypot(u.px, u.py), s = Math.min(l, 9 * dt), slick = at(G, u.x, u.y).ice > 0 ? .45 : 1, nx = u.x + u.px / l * s, ny = u.y + u.py / l * s, t = at(G, nx + Math.sign(u.px) * .25, ny + Math.sign(u.py) * .25), t2 = at(G, nx, ny);
    if (!t || !t2 || !inb(G, nx + Math.sign(u.px) * .25, ny + Math.sign(u.py) * .25)) { u.px = u.py = 0; stun(u, .6); return; }
    if (t2.floor === 'deep' && !t2.wall) { u.px = u.py = 0; fxp(G, 'splash', nx, ny, { life: .9 }); if (u.team === 1) { u.cuffed = true; u.sunk = true; u.x = nx; u.y = ny; G.log.splash++; G.log.cuffs++; say(G, 'splash', 'air'); } else { if (G.arena) { u.down = u.lost = u.sunk = true; u.x = nx; u.y = ny; u.orders = []; say(G, 'ringout', team(G)[0]?.id, 0); } else { hurt(G, u, 25, null, 'fall'); stun(u, 2); } } return; }
    if ((solid(t) || (t.door && !t.open)) && !(t.floor === 'deep')) { const a = Math.atan2(u.py, u.px); u.px = u.py = 0; splat(G, u, t, l, a); }
    else { u.x = nx; u.y = ny; u.px -= u.px / l * s * slick; u.py -= u.py / l * s * slick; if (t2.fire > 0 && u.team) heat(G, u, 1.2 * dt, null); if (Math.hypot(u.px, u.py) < .02) u.px = u.py = 0; } }
  const inside = at(G, clamp(u.x, 0, G.w - .01), clamp(u.y, 0, G.h - .01)); if (solid(inside) || inside.floor === 'deep') { let b = null, bd = 9; for (let r = 1; !b && r < 5; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (!inb(G, inside.x + i, inside.y + j)) continue; const n = at(G, inside.x + i, inside.y + j), d = Math.hypot(n.x + .5 - u.x, n.y + .5 - u.y); if (!solid(n) && n.floor !== 'deep' && d < bd) { bd = d; b = n; } } if (b) { const k = Math.min(1, 5 * dt / bd); u.x += (b.x + .5 - u.x) * k; u.y += (b.y + .5 - u.y) * k; u.path = null; } } // never leave anyone stuck in a wall
  const t = at(G, u.x, u.y); if (t.fire > 0) { hurt(G, u, 16 * dt, null, 'fire'); u.supp = .5; }
  if (t.live > 0) { hurt(G, u, 14 * dt, null, 'shock'); if (u.stun < .3 && u.ward !== 'shock') { stun(u, .9); if (u.team === 0) G.log.shock++; else combo(G, 'Live water'); } }
  if (t.smoke > .4 && u.team === 0) { u.stam = Math.max(0, u.stam - 22 * dt); G.log.smoke += dt; }
}
function stepOp(G, o, dt) {
  physics(G, o, dt); if (!alive(o)) return; if (o.vault) { o.wind = o.melee = o.charge = null; return; } if (o.stun > 0) { o.wind = o.charge = o.melee = null; return; } o.charge = null;
  const q = o.orders[0]; let foe = null, bd = 99; RUN = q?.sprint === true; JUMP = o.id === 'air';
  for (const f of hostile(G)) { const d = dist(o, f); const e = d - (o.covering && f.wind?.tg === o.covering ? 6 : 0) + (typeof onPost === 'function' && lone(G) && onPost(o) && !inPost(o, f) ? 20 : 0); if (e < bd && sees(G, o, f)) { bd = e; foe = f; } } if (foe) bd = dist(o, foe);
  if (!G.arena) for (const f of hostile(G)) if (f.stun > 0 && !G.m.dock && (f.kind !== 'burner' || f.hp < f.max * .5) && dist(o, f) < 1.25 && clearHard(G, o, f)) { f.cuffT = (f.cuffT || 0) + dt; o.cuffing = .3; if (f.cuffT > .45) { f.cuffed = true; G.log.cuffs++; addSynergy(G, 12); say(G, 'cuff', o.id, 4); fxp(G, 'cuff', f.x, f.y, { life: .8 }); } }
  if (q?.k === 'atk' && q.f != null) { const T = G.foes[q.f]; if (T && alive(T) && sees(G, o, T)) { foe = T; bd = dist(o, T); } }
  const sprint = q?.k === 'move' && q.sprint === true, A = o.atk; if (q?.k === 'move') o.guard = q.sprint === 'guard' && !(o.guardCool > 0); const wantGuard = !!o.guard && q?.k !== 'cast' && !(o.guardCool > 0) && o.stam > 0;
  if (wantGuard && !o.guarding && (o.guardLeft ?? 0) <= 0) o.guardLeft = 6;
  o.guarding = wantGuard && (o.guardLeft ?? 6) > 0;
  if (o.guarding) { o.stam = Math.max(0, o.stam - 11 * dt); o.guardLeft = Math.max(0, (o.guardLeft ?? 6) - dt); if (o.stam <= 0 || o.guardLeft <= 0) { o.guard = false; o.guarding = false; o.guardLeft = 0; o.guardCool = 3.5; if (q?.k === 'move' && q.sprint === 'guard') q.sprint = false; } }
  else if (!(o.guardCool > 0)) o.guardLeft = Math.min(6, (o.guardLeft ?? 6) + 1.5 * dt);
  if (foe && bd < 1.1 && o.vel > RUNAT && !(o.momT > 0) && !(foe.stun > 0) && !o.guarding) { o.momT = 1; o.face = Math.atan2(foe.y - o.y, foe.x - o.x); brawl(G, o, foe, 0, 0, 0, true); o.vel *= .3; }
  if (o.melee) { const w = o.melee; w.t -= dt; turn(o, Math.atan2(w.f.y - o.y, w.f.x - o.x), 14 * dt); if (w.t <= 0) { o.melee = null; brawl(G, o, w.f, 24, 1.5, 1.5); } }
  else if (foe && bd < 1.2 && !(foe.stun > 0) && !o.guarding && !sprint && !o.wind && q?.k !== 'cast' && o.cool < .7) { o.melee = { t: .2, d: .2, f: foe }; o.cool = 1; }
  if (o.wind) { const w = o.wind; w.t -= dt; const e = w.pt ? w : foe || w; turn(o, Math.atan2(e.y - o.y, e.x - o.x), 9 * dt); if (w.t <= 0) { o.wind = null; shoot(G, o, e.x, e.y, w.A); } } let shooting = false;
  const drag = o.react?.k === 'drag' ? o.react.st : 0;
  // single stamina pool (stam 0-100): sprints and guards drain, zero stam still walks/takes cover, element moves refill slower
  if (sprint && o.vel > RUNAT) o.stam = Math.max(0, o.stam - 10 * dt);
  else if (!o.guarding && !o.wind && !o.melee && q?.k !== 'suppress') { regenStam(o, dt); if (o.winded > 0 && o.stam >= Math.max(A.cost * 2, 18)) o.winded = 0; }
  if (foe && !sprint && (typeof mayFire !== 'function' || mayFire(G, o, foe)) && drag !== 'fix' && !o.guarding && bd < A.range && !(q?.k === 'suppress') && !(q?.k === 'atk' && (q.f == null || (q.m && bd < 7)))) { shooting = true; turn(o, Math.atan2(foe.y - o.y, foe.x - o.x), 9 * dt);
    const inert = foe.stun > 0 && team(G).some(p => dist(p, foe) < 1.6);
    if (!o.wind && !o.melee && !(o.pin > 0) && o.cool <= 0 && !(o.winded > 0) && !inert && Math.abs(angd(o.face, Math.atan2(foe.y - o.y, foe.x - o.x))) < .3) {
      if (o.stam < A.cost) { o.winded = 1.0; o.burstR = 0; o.cool = .4; }
      else { let ok = true; const t = at(G, o.x, o.y);
        if (o.id === 'earth') { if (earthy(t)) { const c = at(G, o.x + Math.cos(o.face), o.y + Math.sin(o.face)); if (G.rnd() < .5 && earthy(c) && !solid(c) && !c.door) { c.crater = 1; G.dirty = true; } } else if (o.discs > 0) o.discs--; else { ok = false; say(G, 'empty', 'earth', 12); } }
        if (o.id === 'water' && t.tags.dry) { if (o.dryShots % 3 === 0) { if (o.chi > 0) { o.chi--; G.log.dry++; say(G, 'dry', 'water', 20); } else ok = false; } if (ok) o.dryShots++; }
        if (o.id === 'fire' && G.halon.some(h => h.done && inR(t, h.r))) ok = false;
        if (ok) { o.combo = (o.combo | 0) + 1; o.burstR = (o.burstR || 0) + 1; const set = ready(o, q, foe), wd = o.counter > 0 ? A.wind * .45 : set ? A.wind * .4 : A.wind; if (set) { G.log.ready = (G.log.ready || 0) + 1; if (foe.wind && !(foe.kind === 'burner')) foe.wind.t += .12; } o.counter = 0; o.wind = { t: wd, d: wd, x: foe.x, y: foe.y }; o.wind.A = (o.id === 'earth' && earthy(t) && earthy(at(G, foe.x, foe.y)) ? { ...A, type: 'spike' } : A); o.stam = Math.max(0, o.stam - A.cost); if (o.stam < A.cost) o.winded = 1.4; }
        const cadence = o.burstR >= 3 ? (o.burstR = 0, A.cd * 1.4) : A.cd; o.cool = cadence; } } }
  else if (!shooting) o.burstR = 0;
  if (!q) { if (!shooting && o.watch) turn(o, Math.atan2(o.watch.y - o.y, o.watch.x - o.x), 6 * dt); else if (!shooting && o.look != null) turn(o, o.look, 6 * dt); return; }
  // Cooldowns must gate the actual action as well as its charge animation.
  if (o.waitT > 0 && gated(q)) return;
  if (q.k === 'move') { if (q.re) { q.re = false; const e = q.path[q.path.length - 1], p = astar(G, o.x, o.y, e[0], e[1], virtual(G)); if (p) { p.shift(); q.path = p.length ? p : [e]; if (q.lookPts?.length) q.lookPts = q.lookPts.map(lp => ({ ...lp, i: Math.min(lp.i, q.path.length - 1) })); } }
    const v = (sprint && o.stam > 0 ? DATA.rules.sprint : DATA.rules.walk) * (typeof footWork === 'function' ? footWork(o, shooting) : o.wind || o.melee ? .2 : shooting ? .55 : 1) * (drag === 'pull' ? .62 : o.press > .6 && !sprint ? .75 : 1); let rem = 0; { let X = o.x, Y = o.y; for (const w of q.path) { rem += Math.hypot(w[0] - X, w[1] - Y); X = w[0]; Y = w[1]; if (rem > 2.6) break; } } o.brake = (rem < 2.6 && o.orders.length === 1) || o.orders[1]?.k === 'hold'; o.rem = rem; const E = q.path[q.path.length - 1], ed = Math.hypot(E[0] - o.x, E[1] - o.y); if (sprint && q.path.length === 1 && ed < 1.5 && ed > .7 && o.vel > 3 && !(o.slide > 0) && nextLow(G, E[0], E[1])) { o.slide = .55; o.brake = true; G.log.slides = (G.log.slides || 0) + 1; fxp(G, 'dust', o.x, o.y, { life: .4 }); G.sfx?.('scuff'); } const r = moveTo(G, o, q.path[0][0], q.path[0][1], v, dt); if (r === 'wait' && !o.stuck && !(o.doorT > 0)) { if ((o.waitT = (o.waitT || 0) + dt) > .4) { o.waitT = 0; q.re = true; } } else o.waitT = 0;
    const lp = q.lookPts?.find(z => z.i === 0);
    if (!shooting) turn(o, drag === 'pull' ? (o.go ?? o.face) + Math.PI : lp ? lp.a : o.watch && !sprint ? Math.atan2(o.watch.y - o.y, o.watch.x - o.x) : Math.atan2(q.path[0][1] - o.y, q.path[0][0] - o.x), (sprint ? 11 : 8) * heftOf(o).t * dt);
    o.look = lp ? lp.a : null;
    if (r === 'at' || (q.path.length > 1 && Math.hypot(q.path[0][0] - o.x, q.path[0][1] - o.y) < .28 && !hopAhead(G, o, q.path))) { q.path.shift(); if (q.lookPts?.length) q.lookPts = q.lookPts.map(z => ({ i: z.i - 1, a: z.a })).filter(z => z.i >= 0); if (!q.path.length) o.orders.shift(); } if (sprint && G.rnd() < dt * 2) noise(G, o.x, o.y, 3.5); }
  else if (q.k === 'look') { const a = Math.atan2(q.y - o.y, q.x - o.x); o.look = a; if (shooting || Math.abs(angd(o.face, a)) < .1) o.orders.shift(); else turn(o, a, 7 * dt); }
  else if (q.k === 'shield') { q.w = (q.w || 0) + dt; o.charge = { k: Math.min(1, q.w / .3), a: 'field' }; if (q.w > .3) { o.charge = null; raiseField(G, o); o.orders.shift(); } }
  else if (q.k === 'peek') stepPeek(G, o, q, foe, dt);
  else if (q.k === 'cover') stepCover(G, o, q, foe, shooting, dt);
  else if (q.k === 'watch') { o.watch = q.off ? null : { x: q.x, y: q.y }; o.orders.shift(); }
  else if (q.k === 'unlock') stepUnlock(G, o, q, dt);
  else if (q.k === 'listen') stepListen(G, o, q, dt);
  else if (q.k === 'arm') { o.arm = q.a; o.orders.shift(); }
  else if (q.k === 'rescue') { const c = G.ops.find(p => p.id === q.who); o.orders.shift(); if (c?.down && !c.lost && !c.helper) startRescue(G, o, c); }
  else if (q.k === 'atk') stepAtk(G, o, q, foe, bd, dt);
  else if (q.k === 'suppress') {
    const a = Math.atan2(q.y - o.y, q.x - o.x); turn(o, a, 11 * dt); o.look = a; q.left = (q.left ?? 4.5) - dt; q.cd = Math.max(0, (q.cd || 0) - dt);
    const supCost = Math.max(2, Math.round(A.cost * .48));
    if (q.left <= 0 || (o.stam < supCost && (q.w = (q.w || 0) + dt) > .6)) { o.orders.shift(); return; }
    if (q.cd <= 0 && !o.wind && !(o.pin > 0) && o.stam >= supCost && Math.abs(angd(o.face, a)) < .28) {
      o.stam = Math.max(0, o.stam - supCost); q.cd = Math.max(.22, A.cd * .52); q.w = 0; o.combo = (o.combo | 0) + 1;
      shoot(G, o, q.x, q.y, { ...A, speed: Math.max(A.speed, 18), dmg: A.dmg * .52, cost: supCost, spread: (A.spread ?? .03) + .085, supp: 1, range: Math.min(12, A.range * 1.15) });
    }
  }
  else if (q.k === 'wait') { if (!shooting) turn(o, Math.atan2(q.y - o.y, q.x - o.x), 6 * dt); const L = G.links?.[q.l], p = G.ops.find(u => u.id === q.who); if (L ? G.time > L.t : !alive(p) || ![...p.orders, ...(p.plan || [])].some(z => z.l === q.l)) o.orders.shift(); }
  else if (q.k === 'hold') { if (!shooting && o.look != null) turn(o, o.look, 6 * dt); }
  else if (q.k === 'shove') { const t = at(G, q.x, q.y), a = Math.atan2(q.y - o.y, q.x - o.x); turn(o, a, 12 * dt); if (!t.obj || (TALLO[t.obj] && t.obj !== 'tree')) { o.orders.shift(); return; } q.w = (q.w || 0) + dt; if (q.w < (t.obj === 'tree' ? 1.1 : t.obj === 'rock' && o.id !== 'earth' ? .7 : .22)) return; o.bash = .24; o.orders.shift(); if (slide(G, t, q.a ?? a, o)) { o.stam = Math.max(0, o.stam - 8); fxp(G, 'dust', q.x, q.y, { life: .4 }); G.sfx?.('scuff'); noise(G, q.x, q.y, 4); } else { chipCover(G, t, 1, a); } }
  else if (q.k === 'smash') { const t = at(G, q.x, q.y), a = Math.atan2(q.y - o.y, q.x - o.x); turn(o, a, 14 * dt); if (t.wall !== 'glass') { o.orders.shift(); return; } q.w = (q.w || 0) + dt; if (q.w < .18) return; o.bash = .24; o.orders.shift(); smash(G, t, a, o); jolt(G, a, 4); G.sfx?.('hit'); noise(G, q.x, q.y, 7); for (const f of hostile(G)) if (dist(f, t) < 2.1) stun(f, .7); }
  else if (q.k === 'kick' || q.k === 'open') { const t = at(G, q.x, q.y), a = Math.atan2(q.y - o.y, q.x - o.x); turn(o, a, 14 * dt); if (!t.door || t.open) { o.orders.shift(); return; } if (locked(t)) { say(G, 'locked', o.id, 2); G.needs = t; o.orders.shift(); return; } q.w = (q.w || 0) + dt; if (q.k === 'kick' && q.w > .16) { o.bash = Math.max(o.bash || 0, .12); o.combo = 1; } if (q.w < (q.k === 'kick' ? .26 : .5)) return; o.orders.shift(); o.look = a;
    if (t.door === 'steel' && !t.brittle) { say(G, 'steel', o.id, 3); G.log.mat.push('Kick on a steel door'); return; }
    if (q.k === 'open') { t.open = true; G.dirty = G.bpDirty = true; noise(G, q.x, q.y, 1.6); fxp(G, 'door', q.x, q.y); return; }
    kickIn(G, o, t, a); }
  else if (q.k === 'bend') { const a = Math.atan2(q.y - o.y, q.x - o.x); turn(o, a, 14 * dt); q.w = (q.w || 0) + dt; o.charge = { k: Math.min(1, q.w / .18), a: 'bend' }; if (q.w < .18) return;
    if (q.pair) {
      const other = team(G).find(m => m !== o && m.orders[0]?.pair === q.pair);
      if (!other || !(other.orders[0].w >= .18) || other.waitT > 0 || other.stun > 0) return;
      const mate = other.orders.shift();
      other.charge = null;
      other.look = Math.atan2(mate.y-other.y,mate.x-other.x);
      execBend(G,other,mate);
    }
    o.charge = null; o.orders.shift(); o.look = a; execBend(G, o, q); }
  else if (q.k === 'dash') { o.orders.shift(); if (typeof execDash === 'function') execDash(G, o, q.x, q.y); }
  else if (q.k === 'cast') { if (q.from && G.links?.[q.from]) { q.x = G.links[q.from].x; q.y = G.links[q.from].y; } if (q.f != null && !(q.w > .3)) { const T = G.foes[q.f]; if (T && alive(T) && T.seen > .4 && dist(o, T) < DATA.abil[q.a].range) { q.x = T.x; q.y = T.y; } } const a = Math.atan2(q.y - o.y, q.x - o.x), D = DATA.abil[q.a]; turn(o, a, 12 * dt); if (Math.abs(angd(o.face, a)) > .15) return; q.w = (q.w || 0) + dt; o.charge = { k: Math.min(1, q.w / .6), a: q.a }; if (q.w < .6) return; o.charge = null; o.strike = .5; o.big = q.a; o.orders.shift(); if (q.l) (G.links ??= {})[q.l] = { x: q.x, y: q.y, t: G.time + .3 }; o.look = a;
    if (D.thr ? !(o.bag?.[q.a] > 0) : o.chi <= 0) { say(G, 'empty', o.id, 3); return; }
    if (!D.dir && !D.thru && !D.tile && !clearHard(G, o, q)) { say(G, 'nolos', o.id, 2); return; }
    if (D.thr) o.bag[q.a]--; else { o.chi--; o.stam = Math.max(0, o.stam - DATA.rules.castStam); o.castLag = 2.6; G.log.cast++; } G.sfx?.(q.a); const r = CAST[q.a](G, o, q.x, q.y, a); if (r === false && !D.thr) G.log.waste.push(o.call + ': ' + D.name); }
}
function regenStam(u, dt) { if (u.stam === undefined) u.stam = 100; const k = u.castLag > 0 ? .55 : u.winded > 0 ? 1.8 : u.hug ? 1.55 : (u.vel || 0) < .4 ? 1.25 : .72; u.stam = Math.min(100, u.stam + DATA.rules.stamRegen * k * dt); }
const turn = (u, a, m) => { const d = angd(u.face, a); u.face += clamp(d, -m, m); };
// gunmen do not stand and trade: every third shot they find a new angle
function shift(G, f, w) { let b = null, bs = 0; for (let i = 0; i < 10; i++) { const a = G.rnd() * T2, d = 1.1 + G.rnd() * 1.1, x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d; if (!inb(G, x, y)) continue; let ok = true; for (let k = 1; k <= 6 && ok; k++) for (const [i2, j2] of [[.25, .25], [-.25, .25], [.25, -.25], [-.25, -.25]]) { const t = at(G, clamp(f.x + (x - f.x) * k / 6 + i2, 0, G.w - .1), clamp(f.y + (y - f.y) * k / 6 + j2, 0, G.h - .1)); if (solid(t) || t.door || t.floor === 'deep' || t.fire > 0 || t.lava > 0 || t.live > 0) { ok = false; break; } } if (!ok) continue; const s = 1 + G.rnd() + Math.min(5, Math.hypot(x - w.x, y - w.y)) * .3 + (covered(G, w, { x, y }) ? 0 : .9) - hostile(G).filter(o => o !== f && Math.hypot(o.x - x, o.y - y) < 1.2).length; if (s > bs) { bs = s; b = { x, y, t: 1.1 }; } } f.rep = b; }
function stepFoe(G, f, dt) {
  physics(G, f, dt); if (!alive(f)) return; f.t += dt; if (f.stam === undefined) f.stam = 100; if (!f.wind && !f.melee) { regenStam(f, dt); if (f.winded > 0 && f.stam >= Math.max((f.cost || 7) * 2, 18)) f.winded = 0; } if (f.stun > 0) { f.wind = f.melee = f.rep = f.cov = f.charge = null; f.aware = Math.max(f.aware, .5); if (f.state === 'idle') f.state = 'alert'; return; } f.cuffT = 0;
  if (f.burn > 0) { f.state = 'alert'; f.panT = (f.panT || 0) - dt; if (f.panT <= 0) { f.panT = .35; f.panA = G.rnd() * T2; } moveTo(G, f, f.x + Math.cos(f.panA), f.y + Math.sin(f.panA), 2.4, dt); turn(f, f.panA, 14 * dt); return; }
  if (f.melee) { const w = f.melee; w.t -= dt; turn(f, Math.atan2(w.f.y - f.y, w.f.x - f.x), 12 * dt); if (w.t <= 0) { f.melee = null; brawl(G, f, w.f, 13, .7, .9); } return; }
  if (f.wind) { const w = f.wind; w.t -= dt; const e = w.tg; if (alive(e) && sees(G, f, e, 3.4)) { w.x = e.x; w.y = e.y; } turn(f, Math.atan2(w.y - f.y, w.x - f.x), 6 * dt); if (w.t <= 0) { f.wind = null; shoot(G, f, w.x, w.y, w.A); f.burst = (f.burst || 0) + 1; if (f.kind === 'gun' && f.burst > 2) { f.burst = 0; if (!f.hug || !covered(G, f, w) || G.rnd() < .22) shift(G, f, w); } if (w.A.type === 'bullet') noise(G, f.x, f.y, 5); } return; }
  const fPool = G.ffa ? [...team(G), ...hostile(G)].filter(u => u !== f && (u.faction ?? u.team) !== (f.faction ?? f.team)) : team(G);
  let tg = null, bd = 99, bSc = -1e9;
  for (const o of fPool) {
    const d = dist(f, o);
    if (!sees(G, f, o, f.state === 'idle' ? 2 : 3)) continue;
    if (f.state !== 'fight' && !o.team && o.duck && d > 2.2 && covered(G, o, f)) continue;
    const oe = o.el || (!o.team && WEAK[o.id] ? o.id : null);
    let sc = -d * 1.1 + (1 - o.hp / Math.max(1, o.max)) * 2.2;
    if (f.el && oe) { if (WEAK[oe] === f.el) sc += 2.6; else if (oe === f.el) sc -= 2.4; }
    if (o.stun > 0 || o.frozen > 0 || o.winded > 0) sc += 1.4; else if (o.rec > .3) sc += .7;
    if (!covered(G, o, f)) sc += .9;
    if (f.lastBy === o) sc += 1.1;
    if (o.loose) sc += o.hug ? .8 : 2.4; // nobody is watching this one
    if (G.arena && !G.ffa) sc += markLean(G, o); else if (calls(G) && o === chiefOf(G) && smart(G) > .55 && !G.ops.some(p => p !== o && alive(p) && dist(p, o) < 3.2)) sc += 1.7; // the chief on their own is worth more than anybody
    if (sc > bSc) { bSc = sc; tg = o; bd = d; }
  }
  if (tg) { f.aware = Math.min(1, f.aware + dt / (f.state === 'idle' ? .4 : .2) * (tg.peek ? .4 : 1)); f.last = { x: tg.x, y: tg.y }; turn(f, Math.atan2(tg.y - f.y, tg.x - f.x), 7 * dt); } else f.aware = Math.max(0, f.aware - dt * .25);
  f.covT = (f.covT || 0) - dt; if (f.cov) { f.cov.t -= dt; if (dist(f, f.cov) < .16 || f.cov.t <= 0) f.cov = null; else { if (!walk(G, f, f.cov.x, f.cov.y, f.run || 2.8, dt)) f.cov.t -= dt * 4; return; } }
  if (tg && f.bag && foeThrow(G, f, tg, bd, dt)) return; if (f.kind === 'burner' && boss(G, f, dt, tg, bd)) return; if (POWER[f.kind] && elite(G, f, dt, tg, bd)) return; if (G.arena) { ringWalk(G, f, tg, dt); if (!tg) return; } if (f.unarmed && tg) { if (bd > 1.05) { walk(G, f, tg.x, tg.y, 2.5, dt); return; } if (f.cool <= 0) { f.melee = { t: .32, d: .32, f: tg }; f.cool = 1.3; } return; }
  if (tg && (f.kind === 'gun' || (f.el && f.hp < f.max * .5)) && f.aware >= 1 && f.covT <= 0 && !(f.hug && covered(G, f, tg))) { f.covT = 2.6; f.cov = findCover(G, f, tg); if (f.cov) { f.path = null; f.rep = null; f.state = 'fight'; if (f.el && typeof rivalBark === 'function') rivalBark(G, f, 'retreat', 7); return; } }
  if (f.rep) { f.rep.t -= dt; const r = moveTo(G, f, f.rep.x, f.rep.y, 2.3, dt); if (r !== 'go' || f.rep.t <= 0) f.rep = null; return; }
  if (tg && f.aware >= 1 && bd < 1.15 && f.cool <= .3 && f.kind !== 'burner') { f.melee = { t: .3, d: .3, f: tg }; f.cool = 1.2; f.state = 'fight'; return; }
  if (tg && f.aware >= 1) { if (f.state !== 'fight') { f.state = 'fight'; noise(G, f.x, f.y, 6); } f.lost = 0;
    const fc = f.cost ?? 7; if (bd < f.range && f.cool <= 0 && !(f.pin > 0) && !(f.winded > 0)) { if (f.stam < fc) { f.winded = 1.0; f.burstR = 0; f.cool = .4; } else { f.stam = Math.max(0, f.stam - fc); if (f.stam < fc) f.winded = 1.0; f.burstR = (f.burstR || 0) + 1; f.cool = (f.burstR >= 3 ? (f.burstR = 0, f.cd * 1.4) : f.cd) * (.85 + G.rnd() * .4); const type = { gun: 'bullet', shield: 'bullet', shock: 'bolt', burner: 'flame', ...FOESHOT }[f.kind]; f.combo = (f.combo | 0) + 1; f.wind = { t: f.wd ?? .3, d: f.wd ?? .3, x: tg.x, y: tg.y, tg }; f.wind.A = ({ type, dmg: f.dmg, speed: type === 'bullet' ? 17 : type === 'bolt' ? 14 : type === 'flame' ? 8.5 : 12, range: f.range, spread: f.spread }); if (type === 'flame' && G.rnd() < .14) ignite(G, at(G, tg.x, tg.y), 2.5); } }
    if (!G.arena && f.kind === 'gun' && bd > f.range * .95) walk(G, f, tg.x, tg.y, 1.7, dt); if (!G.arena && f.kind !== 'gun' && bd > (f.kind === 'shield' ? 2.6 : f.range * .75)) walk(G, f, tg.x, tg.y, f.kind === 'shield' ? 1.2 : 1.7, dt); return; }
  if (G.zones && !tg && f.state !== 'fight') { f.state = 'alert'; zoneWalk(G, f, dt); return; }
  if (f.state === 'fight') { if (f.kind === 'gun' && !f.unarmed && f.last && f.lost < 1.2 && f.cool <= 0 && !(f.pin > 0) && thin(G, f, f.last)) { f.cool = f.cd * 1.6; f.combo = (f.combo | 0) + 1; f.wind = { t: f.wd, d: f.wd, x: f.last.x, y: f.last.y, tg: { hp: 0 }, A: { type: 'bullet', dmg: f.dmg, speed: 17, range: f.range, spread: .16 } }; } f.lost = (f.lost || 0) + dt; if (f.lost > 1.5) { f.state = 'alert'; f.t = 0; } }
  if (f.state !== 'idle' && f.last) { if (f.kind !== 'gun' || f.t > 2 + f.id % 3) { if (f.t < 11 && dist(f, f.last) > 1.2) { if (walk(G, f, f.last.x, f.last.y, 1.5, dt)) turn(f, f.go ?? f.face, 6 * dt); return; } } if (f.t > 11) f.last = null; else turn(f, Math.atan2(f.last.y - f.y, f.last.x - f.x) + Math.sin(f.t * 1.5) * .3, 4 * dt); }
  else turn(f, f.post + Math.sin(f.t * .5) * .7, 1.5 * dt);
}
function walk(G, f, x, y, v, dt) { f.pT = (f.pT || 0) - dt; if (!f.path || f.pT <= 0) { const p = smooth(G, astar(G, f.x, f.y, x, y, null, true)); f.path = p ? p.slice(1) : []; f.pT = .7; } if (!f.path.length) return false; const n = f.path[0], t = at(G, n[0], n[1]); if (t.fire > 0 || t.lava > 0 || t.live > 0) return false; if (moveTo(G, f, n[0], n[1], v, dt) === 'at') f.path.shift(); return true; }

const IMP = { flame: 'fire', ice: 'water', disc: 'earth', spike: 'earth', gust: 'air', shrap: 'earth' };
function stepShots(G, dt) {
  for (const s of G.shots) { if (s.k === 'flame') { const w = at(G, s.x, s.y); if (w.water > .1 && !w.wall && w.floor !== 'deep') { ignite(G, w, 0); fxp(G, 'steamy', s.x, s.y, { life: .4 }); } } let left = Math.hypot(s.vx, s.vy) * dt; while (left > 0 && !s.dead) { const st = Math.min(left, .12); left -= st; s.x += Math.cos(s.a) * st; s.y += Math.sin(s.a) * st; s.d -= st; if (s.k === 'spike') { s.gap = (s.gap || 0) + st; if (s.gap > .3) { s.gap = 0; if (!earthy(at(G, s.x, s.y))) { s.dead = 1; break; } fxp(G, 'tooth', s.x, s.y, { life: .75, a: s.a, z: .75 + G.rnd() * .5 }); decal(G, 'crack', s.x, s.y, s.a); } } if (s.d <= 0 || !inb(G, s.x, s.y)) { s.dead = 1; break; }
      const t = at(G, s.x, s.y), hits = (t.wall || opaque(t)) && slab(G, t, s.x, s.y); if (t.wall === 'glass' && hits) { smash(G, t, s.a); if (s.k !== 'bullet' && s.proj !== 'arrow') s.dead = 1; continue; }
      if (infuse(G, s, t)) { s.dead = 1; continue; }
      if (t.brittle && t.door && (s.k === 'disc' || s.k === 'spike')) { combo(G, 'Shatter breach'); smash(G, t, s.a); s.dead = 1; continue; }
      if (s.k === 'bullet' && hits && opaque(t) && (t.wall === 'drywall' || t.door === 'wood') && (s.pen === t || (!s.pen && s.tried !== t && (s.tried = t, G.rnd() < .4)))) { if (s.pen !== t) { s.pen = t; s.dmg *= .55; fxp(G, 'spark', s.x, s.y, { life: .2, c: 'bullet' }); } continue; }
      if (hits && opaque(t)) { s.dead = 1; if ((TALLO[t.obj] || tall(t)) && !t.wall) chipCover(G, t, s.k === 'disc' || s.k === 'spike' ? 1.5 : s.k === 'bullet' ? .1 : .4, s.a); if ((s.k === 'disc' || s.k === 'spike') && (t.wall === 'drywall' || (t.door === 'wood' && !locked(t)))) { if ((t.hp = (t.hp ?? 2) - 1) <= 0) smash(G, t, s.a); else shake(t); } if (IMP[s.k]) fxp(G, 'imp', s.x, s.y, { life: .42, a: s.a, el: IMP[s.k], z: .8 }); if (s.k !== 'flame') fxp(G, s.k === 'disc' || s.k === 'spike' ? 'rock' : s.k === 'ice' ? 'chips' : 'spark', s.x, s.y, { life: .4, c: s.k, a: s.a + Math.PI }); if (s.k === 'ice') decal(G, 'frost', s.x, s.y, s.a); continue; }
      if (low(t) && coverHit(G, s, t)) { s.dead = 1; continue; }
      if (fieldStop(G, s)) continue;
      const tgts = G.ffa ? [...G.ops, ...G.foes].filter(u => u !== s.src && (u.faction ?? u.team) !== (s.faction ?? s.src?.faction ?? s.team)) : (s.team ? G.ops : G.foes);
      for (const u of tgts) { if (!alive(u) || s.miss === u || s.hitU?.has(u) || u.vault?.ride) continue; const d = dist(u, s); if (d < .9 && defend(G, u, s)) { if (s.dead) break; continue; }
        if (d < .4) { s.hitU?.add(u); if (s.proj === 'arrow' && s.pierce > 0) { s.pierce--; } else { s.dead = 1; } let dm = s.dmg; if (s.proj === 'arrow' && s.hitU?.size > 1) dm *= .78; if (IMP[s.k]) { fxp(G, 'imp', u.x, u.y, { life: .5, a: s.a, el: IMP[s.k], z: s.proj === 'arrow' ? 1.0 : 1.15 }); G.hs = s.k === 'spike' || s.k === 'disc' ? .07 : .035; } if (u.kind === 'shield' && u.stun <= 0 && Math.abs(angd(u.face, s.a + Math.PI)) < 1) { dm *= .12; fxp(G, 'spark', s.x, s.y, { life: .2, c: s.k }); }
          if (u.kind === 'burner' && s.k === 'flame') dm *= .2; const em = elem(u, s.k === 'bolt' ? 'shock' : KEL[s.k]); dm *= em; if (s.team && !u.team) { if (em > 1.2) { G.log.weakop = (G.log.weakop || 0) + 1; say(G, 'weakto', u.id, 14); if (s.src?.el && typeof rivalBark === 'function' && G.rnd() < .6) rivalBark(G, s.src, 'counter', 6); } else if (u.ward && em < .8) G.log.warded = (G.log.warded || 0) + 1; } else if (s.team && u.team && G.ffa && s.src?.el && typeof rivalBark === 'function' && G.rnd() < .45) { rivalBark(G, s.src, 'ffa_third', 7); } else if (!s.team && em > 1) { stun(u, .5); G.log.weak = (G.log.weak || 0) + 1; } else if (!s.team && em < 1 && u.ward) G.log.blunted = (G.log.blunted || 0) + 1; else if (!s.team && em < 1) { G.log.resist = (G.log.resist || 0) + 1; say(G, 'resist', s.src?.id, 9); } hurt(G, u, dm, s.src, 'shot'); if (s.supp && u.team === 1) { const prev = u.press || 0; u.press = Math.min(1.4, prev + .55); if (u.press >= .7) { u.pin = Math.max(u.pin || 0, .85); if (prev < .7) addSynergy(G, 14); } } if (G.arena && s.k !== 'gust' && s.k !== 'disc' && s.k !== 'spike') shove(u, s.a, .55); if (s.proj === 'arrow') { shove(u, s.a, .65); stun(u, .32); fxp(G, 'whoosh', u.x, u.y, { life: .32, a: s.a }); } else if (s.k === 'gust') { shove(u, s.a, 2.1); stun(u, .65); u.spin = .5; const g = at(G, u.x, u.y); g.smoke = Math.max(0, g.smoke - .6); g.steam = Math.max(0, g.steam - .6); fxp(G, 'whoosh', u.x, u.y, { life: .4, a: s.a }); jolt(G, s.a, 2.5); } if (s.k === 'disc' || s.k === 'spike') { shove(u, s.a, u.ward === 'earth' ? .5 : 1.45); if (u.ward !== 'earth') stun(u, .9); fxp(G, s.k === 'spike' ? 'spikes' : 'rock', u.x, u.y, { life: .8, a: s.a }); jolt(G, s.a, 5); const g = at(G, u.x, u.y); if (s.k === 'disc' && !solid(g) && !g.door) g.rubble = 1; } if (s.k === 'ice') { chill(G, u, 1, s.src); const g = at(G, u.x, u.y); if (g.floor !== 'deep' && !g.wall) g.water = Math.max(g.water || 0, .45); fxp(G, 'chips', u.x, u.y, { life: .4, a: s.a }); decal(G, 'frost', u.x, u.y, s.a); } if (s.k === 'flame') { u.supp = 1.2; heat(G, u, s.team ? .24 : .55, s.src); } if (s.k === 'bullet' && !s.team) stun(u, .18);
          if (s.k === 'bolt') { fxp(G, 'arc', s.src.x, s.src.y, { life: .3, x2: u.x, y2: u.y }); if (u.ward !== 'shock') stun(u, .7); const w = at(G, u.x, u.y); if (w.water > .1) electrify(G, w); } if (s.dead) break; } }
      if (!s.dead && s.team && G.m.escort) for (const it of G.items) if (it.escort && it.follow && !it.got && it.hp > 0 && dist(it, s) < .32) { s.dead = 1; it.hp = Math.max(0, it.hp - s.dmg * .42); it.hitT = G.time; fxp(G, 'hit', it.x, it.y, { life: .35 }); if (it.hp <= 0 && !G.over) G.over = 'hostage'; break; } }
    if (s.dead && (s.inf || s.pt)) landed(G, s);
    if (s.dead && s.k === 'flame') { if (s.d <= 0) fxp(G, 'imp', s.x, s.y, { life: .35, a: s.a, el: 'fire', z: .6 }); const t = at(G, clamp(s.x, 0, G.w - .01), clamp(s.y, 0, G.h - .01)); if (t.fuel > 0 && G.rnd() < .28) ignite(G, t, 4); } }
  if (G.shots.length) G.shots = G.shots.filter(s => !s.dead);
}
function boom(G, t) { jolt(G, 1.2, 8); t.obj = null; t.fuel = 0; G.dirty = true; const x = t.x + .5, y = t.y + .5; fxp(G, 'boom', x, y, { life: .8 }); G.sfx?.('boom'); noise(G, x, y, 12); for (const n of reach(G, x, y, 1.9)) { if (n.obj && n.obj !== 'drum') breakObj(G, n, Math.atan2(n.y + .5 - y, n.x + .5 - x)); ignite(G, n, 4); } for (const u of [...G.ops, ...G.foes]) if (alive(u) && Math.hypot(u.x - x, u.y - y) < 2.3 && clearHard(G, { x, y }, u)) { hurt(G, u, 48, null, 'boom'); shove(u, Math.atan2(u.y - y, u.x - x), 1.5); stun(u, 1.5); } if (G.m.escort) for (const it of G.items) if (it.escort && !it.got && it.hp > 0 && Math.hypot(it.x - x, it.y - y) < 2.3 && clearHard(G, { x, y }, it)) { it.hp = Math.max(0, it.hp - 26); it.hitT = G.time; if (it.hp <= 0 && !G.over) G.over = 'hostage'; } }
function burstPipe(G, t) { t.obj = null; t.rubble = 1; G.dirty = true; const x = t.x + .5, y = t.y + .5; fxp(G, 'steamy', x, y, { life: 1.2 }); if (typeof scald === 'function') scald(G, x, y, null); else { t.steam = 1.8; for (const u of [...G.ops, ...G.foes]) if (alive(u) && Math.hypot(u.x - x, u.y - y) < 2.2) { hurt(G, u, 16, null, 'steam'); stun(u, .7); } } G.sfx?.('mist'); noise(G, x, y, 7); }
const shake = t => { t.jolt = .25; };
function breakObj(G, t, a) { const x = t.x + .5, y = t.y + .5; fxp(G, t.obj === 'crate' ? 'planks' : 'glass', x, y, { life: .7, a }); t.obj = null; t.fuel = Math.min(t.fuel, 5); t.rubble = 1; G.dirty = true; noise(G, x, y, 5); }
// ---- defense: each element answers an incoming shot its own way ----
function defend(G, u, s) {
  if (s.saved?.has(u)) return s.miss === u; (s.saved ??= new Set()).add(u); if (u.stun > 0 || u.wind || u.charge) return false; const a = s.a + Math.PI, front = Math.abs(angd(u.face, a)) < 1.15;
  if (u.peek && s.src && (s.src.x - u.x) * u.peek.n[0] + (s.src.y - u.y) * u.peek.n[1] < 0 && G.rnd() < .62) { s.dead = 1; fxp(G, 'spark', s.x, s.y, { life: .25, c: s.k }); G.log.frame = (G.log.frame || 0) + 1; return true; }
  if (u.slide > 0 && G.rnd() < .5) { s.miss = u; return true; }
  if (u.team) { if (u.kind === 'burner' && s.k !== 'spike' && s.k !== 'disc' && front && G.rnd() < .35) { block(G, u, s, 'fire'); return true; } if ((u.kind === 'gun' || u.kind === 'gale') && u.aware >= 1 && G.rnd() < .16) return dodge(G, u, s); return false; }
  const [p, cost] = DATA.ward[u.id]; if (u.stam < cost || (u.id !== 'fire' && !front) || G.rnd() > (u.guarding ? 1 : G.m.dock ? 0 : p)) return false;
  if (u.id === 'water' && s.k === 'bolt') return false; // water carries current
  u.stam -= cost * (u.guarding ? .6 : 1); G.log.blocks = (G.log.blocks || 0) + 1; addSynergy(G, 5); say(G, 'block', u.id, 9);
  if (u.id === 'fire' && s.k !== 'flame') return dodge(G, u, s);
  block(G, u, s, u.id); if (u.id === 'air' && s.k !== 'flame' && G.rnd() < .6) { G.shots.push({ ...s, saved: null, dead: 0, team: u.team ?? 0, faction: u.faction ?? (u.team ? 1 : 0), src: u, bentBy: u, bentT: G.time, hitU: new Set(), a: a + (G.rnd() - .5) * .3, d: 8, R: 8, x: u.x + Math.cos(a) * .5, y: u.y + Math.sin(a) * .5 }); G.log.deflects = (G.log.deflects || 0) + 1; } return true; }
function block(G, u, s, el) { s.dead = 1; u.guardT = .4; u.face = s.a + Math.PI; fxp(G, 'block', u.x - Math.cos(s.a) * .5, u.y - Math.sin(s.a) * .5, { life: .35, a: s.a + Math.PI, el }); if (el === 'water') { const t = at(G, u.x, u.y); if (!t.tags.dry && t.floor !== 'deep') t.water = Math.max(t.water, .4); } }
function dodge(G, u, s) { const d = G.rnd() < .5 ? 1 : -1; for (const k of [d, -d]) { const x = -Math.sin(s.a) * k, y = Math.cos(s.a) * k, t = at(G, clamp(u.x + x * .9, 0, G.w - .1), clamp(u.y + y * .9, 0, G.h - .1)); if (solid(t) || t.door || t.floor === 'deep' || t.fire > 0) continue; u.px = x * .75; u.py = y * .75; u.dodge = .32; u.dA = Math.atan2(y, x); const q = u.orders?.[0]; if (q?.k === 'move') q.re = true; u.path = null; s.miss = u; fxp(G, 'dust', u.x, u.y, { life: .3 }); return true; } return false; }
function stepTiles(G, dt) {
  for (const t of G.t) { if (t.jolt > 0) t.jolt -= dt; if (t.slid) { t.slid.t -= dt * 4; if (t.slid.t <= 0) { t.slid = null; } G.dirty = true; } if (t.stone > 0) { t.stone -= dt; if (t.stone <= 0) { t.stone = 0; t.rubble = 1; G.dirty = true; } } if (t.live > 0) { t.live -= dt; if (t.live > .25) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!inb(G, t.x + dx, t.y + dy)) continue; const n = at(G, t.x + dx, t.y + dy); if (!n.wall && (n.water > .15 || n.floor === 'grate') && (n.live || 0) < .15) { n.live = t.live * .88; fxp(G, 'arc', t.x + .5, t.y + .5, { x2: n.x + .5, y2: n.y + .5, life: .22 }); for (const u of [...G.ops, ...G.foes]) if (alive(u) && (u.x | 0) === n.x && (u.y | 0) === n.y) { hurt(G, u, 10, null, 'shock'); stun(u, .6); } } } } if (t.brittle > 0) { t.brittle -= dt; if (t.brittle <= 0) { t.brittle = 0; G.dirty = true; } } if (t.ice > 0) { t.ice -= dt; if (t.ice <= 0) { t.ice = 0; t.water = .7; } } if (t.water > 0 && t.floor !== 'grate') t.water = Math.max(0, t.water - dt * (t.tags.dry ? .09 : t.pool ? .006 : .04)); if (t.floor === 'grate' && !t.ice) t.water = .6; }
  G.gasT += dt; if (G.gasT < .12) return; const g = G.gasT; G.gasT = 0;
  for (const h of G.halon) if (!h.done) { let n = 0; for (const t of G.t) if (t.fire > 0 && inR(t, h.r)) n++; h.heat = n > 1 ? h.heat + g : 0; if (h.heat > .7) { h.done = true; for (const t of G.t) if (inR(t, h.r)) { t.fire = 0; t.smoke = 0; t.steam = Math.max(t.steam, .35); } G.log.mat.push('Fire in a halon room'); say(G, 'halon', 'fire'); fxp(G, 'halon', (h.r[0] + h.r[2] + 1) / 2, (h.r[1] + h.r[3] + 1) / 2, { life: 1 }); } }
  for (const t of G.t) { if (t.fire > 0) { t.smoke = Math.min(1.5, t.smoke + g * .32); if (t.fuel > 0) { t.fuel -= g; t.fire = Math.max(t.fire, 1); if (t.obj === 'drum') { boom(G, t); continue; } if (t.fuel <= 0) { if (t.obj) { t.obj = null; G.dirty = true; } } } t.fire = Math.max(0, t.fire - g);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!inb(G, t.x + dx, t.y + dy)) continue; const n = at(G, t.x + dx, t.y + dy); if (n.fuel > 0 && !n.fire && G.rnd() < g * .16) ignite(G, n, 3); if (n.water > 0 && !n.wall) n.water = Math.max(0, n.water - g * .06); } } }
  const S = G.t.map(t => t.smoke), V = G.t.map(t => t.steam); for (let i = 0; i < G.t.length; i++) { const t = G.t[i]; if (opaque(t) || t.wall) { t.smoke = t.steam = 0; continue; } let s = 0, v = 0, n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!inb(G, t.x + dx, t.y + dy)) continue; const m = at(G, t.x + dx, t.y + dy); if (opaque(m) || m.wall) continue; const j = m.y * G.w + m.x; s += S[j]; v += V[j]; n++; } if (n) { t.smoke += (s / n - t.smoke) * .22; t.steam += (v / n - t.steam) * .1; } t.smoke = Math.max(0, t.smoke - g * .03); t.steam = Math.max(0, t.steam - g * .085); if (t.floor === 'road') { t.smoke *= .85; } }
}
function stepModifiers(G, dt) {
  const m = G.mod;
  if (!m || m === 'none' || G.over) return;
  G.modT = (G.modT || 0) + dt;
  if (m === 'surge') {
    for (const t of G.t) if (t.fire > 0) t.fire = Math.min(10, t.fire + dt * .42);
    if (G.modT > 4.6) {
      G.modT = 0;
      const open = G.t.filter(t => !t.wall && !t.door && t.floor !== 'deep' && !t.water && !t.ice);
      if (open.length) {
        const pick = open[(G.rnd() * open.length) | 0];
        ignite(G, pick, 3.6);
        fxp(G, 'burst', pick.x + .5, pick.y + .5, { life: .5 });
      }
    }
  } else if (m === 'tide') {
    if (G.modT > 5) {
      G.modT = 0;
      const cand = G.t.filter(t => !t.wall && !t.door && t.floor !== 'deep' && !t.ice && t.fire <= 0);
      for (let i = 0; i < 3 && cand.length; i++) {
        const pick = cand[(G.rnd() * cand.length) | 0];
        pick.water = Math.max(pick.water || 0, .9);
        fxp(G, 'splash', pick.x + .5, pick.y + .5, { life: .45 });
      }
    }
  } else if (m === 'blackout') {
    if (G.modT > 4.2) {
      G.modT = 0;
      const wet = G.t.filter(t => !t.wall && (t.water > .25 || t.floor === 'grate'));
      if (wet.length) electrify(G, wet[(G.rnd() * wet.length) | 0]);
    }
  } else if (m === 'squall') {
    for (const t of G.t) { if (t.smoke > 0) t.smoke = Math.max(0, t.smoke - dt * .55); if (t.steam > 0) t.steam = Math.max(0, t.steam - dt * .45); }
    if (G.modT > 4.8) {
      G.modT = 0;
      const a = G.rnd() * T2;
      fxp(G, 'wind', G.w / 2, G.h / 2, { a, life: .6, r: 5 });
      for (const u of [...team(G), ...hostile(G)]) {
        if (!u.hug && !u.guarding && G.rnd() < .55) shove(u, a, .7);
      }
    }
  }
}
function step(G, dt) {
  if (G.over) { G.overT = (G.overT || 0) + dt; } G.time += dt; for (const o of G.ops) if (!o.down) stepOp(G, o, dt); for (const f of G.foes) if (alive(f)) stepFoe(G, f, dt);
  stepShots(G, dt); stepTiles(G, dt); stepModifiers(G, dt); if (typeof stepStreams === 'function') stepStreams(G, dt); if (typeof stepPit === 'function') stepPit(G, dt); tactics(G, dt); pressure(G, dt); react(G, dt); arts(G, dt); traits(G, dt); locks(G, dt); gears(G, dt); watching(G, dt); for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < f.life);
  const T = team(G); for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j], d = dist(a, b); if (d < .5 && !a.orders[0]?.path && !b.orders[0]?.path) { const s = (.5 - d) * .1, n = d > .01 ? Math.atan2(b.y - a.y, b.x - a.x) : 1; const mv = (u, x, y) => { const t = at(G, x + Math.sign(x - u.x) * .25, y + Math.sign(y - u.y) * .25); if (!solid(t) && t.floor !== 'deep' && !t.door) { u.x = x; u.y = y; } }; mv(a, a.x - Math.cos(n) * s, a.y - Math.sin(n) * s); mv(b, b.x + Math.cos(n) * s, b.y + Math.sin(n) * s); } }
  for (const it of G.items) {
    if (it.escort) {
      const who = G.m.who || 'VIP', ex = G.m.ex;
      if (!it.got && !it.follow) {
        const l = T.find(o => dist(o, it) < 1.25 && clearHard(G, o, it));
        if (l) { it.follow = l.id; fxp(G, 'cuff', it.x, it.y, { life: .9 }); G.radio.push({ who: l.id, s: `${who} is with us. Get to the pickup point.`, t: G.time }); }
      } else if (!it.got && it.follow && it.hp > 0) {
        let l = T.find(o => o.id === it.follow) || [...T].sort((a, b) => dist(a, it) - dist(b, it))[0];
        if (l) {
          it.follow = l.id;
          const dl = dist(it, l);
          it.pT = (it.pT || 0) - dt;
          if (dl > 1.15) {
            if (!it.path?.length || it.pT <= 0) { const p = smooth(G, astar(G, it.x, it.y, l.x, l.y, null, true)); it.path = p ? p.slice(1) : []; it.pT = .42; }
            if (it.path.length) {
              const n = it.path[0], nt = at(G, n[0], n[1]);
              if (nt.fire > 0) it.path = null;
              else {
                const st = moveTo(G, it, n[0], n[1], dl > 2.8 ? 2.85 : 2.35, dt);
                it.face = it.go ?? Math.atan2(n[1] - it.y, n[0] - it.x);
                if (st === 'at') it.path.shift();
              }
            }
          } else { it.vel = 0; it.face = Math.atan2(l.y - it.y, l.x - it.x); }
        }
        if (ex && Math.hypot(it.x - ex[0], it.y - ex[1]) <= (ex[2] ?? 2)) {
          it.got = true; it.follow = null; fxp(G, 'cuff', it.x, it.y, { life: 1.2 });
          G.radio.push({ who: (T[0] || G.ops[0]).id, s: `${who} made the pickup. We are clear.`, t: G.time });
        }
      }
      if (it.hp > 0 && !it.got) { const t = at(G, it.x, it.y); if (t.fire > 0) { it.hp -= 12 * dt; it.hitT = G.time; } if (t.smoke > .75) it.hp -= 2.5 * dt; if (t.live > 0) { it.hp -= 10 * dt; it.hitT = G.time; } if (it.hp <= 0 && !G.over) G.over = 'hostage'; }
    } else {
      if (!it.got && !(G.m.sneak && it.hold !== false)) for (const o of T) if (dist(o, it) < (G.m.sneak ? 1.25 : 1.05) && clearHard(G, o, it)) { it.got = true; fxp(G, 'cuff', it.x, it.y, { life: 1 }); G.radio.push({ who: o.id, s: it.k === 'hostage' ? 'Champion secured. She is breathing.' : 'Got the paperwork.', t: G.time }); }
      if (it.k === 'hostage' && it.hp > 0) { const t = at(G, it.x, it.y); if (t.fire > 0) it.hp -= 14 * dt; if (t.smoke > .7) it.hp -= 3 * dt; if (t.live > 0) it.hp -= 12 * dt; if (it.hp <= 0 && !G.over) G.over = 'hostage'; }
    }
  }
  const b = team(G).find(o => o.id === 'earth'); if (b) { b.sT = (b.sT || 0) + dt; if (b.sT > .45) { b.sT = 0; for (const f of hostile(G)) if (dist(b, f) < 5.5 && !f.seen && f.path?.length && !at(G, f.x, f.y).tags.damped && !at(G, b.x, b.y).tags.damped) fxp(G, 'ping', f.x, f.y, { life: .8 }); } }
  see(G); if (!G.zones && !G.arena && !G.endless && !G.lastBlow && G.foes.length && !hostile(G).length && !G.m.escort) { G.lastBlow = 1; G.slow = 1.1; }
  if (!G.over && G.m.id === 'dock' && !G.m.camp && !G.auto && G.items.some(i => i.k === 'evidence' && i.got)) {
    const crew = mine(G);
    const safe = crew.filter(o => alive(o) && at(G, o.x, o.y)?.floor === 'road' && o.y >= G.h - 3);
    G.pickup = (safe.length && safe.length === crew.length) ? (G.pickup || 0) + dt : 0;
    if (G.pickup >= 2 - 1e-8 && hostile(G).length) {
      G.extracted = true;
      G.over = 'won';
    }
  }
  if (G.arena) stepArena(G, dt); else if (G.core) stepStand(G, dt); else if (G.zones) stepZones(G, dt); if (!G.over && !G.arena) { if (!T.length) { if (!windUp(G, dt)) G.over = 'lost'; } else if (G.m.escort) { if (G.items.every(i => i.got)) G.over = 'won'; } else if (!G.zones && !hostile(G).length && G.items.every(i => i.got)) { if (G.endless && typeof advanceEndlessWave === 'function') advanceEndlessWave(G); else G.over = 'won'; } }
}
// ---- after-action review ----
function review(G, bet) {
  const L = G.log, F = [], win = G.over === 'won', dn = G.ops.filter(o => o.down);
  if (dn.length) F.push(['bad', `${dn.length > 3 ? 'All four' : dn.map(o => o.call).join(' and ')} went down.`, G.ops.length > 1 ? 'Check who entered first and whether anyone covered them.' : 'Alone, only ever let one of them see you at a time.']);
  if (L.flank) F.push(['bad', `${L.flank} hit${L.flank > 1 ? 's' : ''} from an angle nobody watched.`, 'Set someone to Cover them, or keep aiming at the door they are not using.']);
  if (L.mat.length) F.push(['bad', `${[...new Set(L.mat)].join('. ')}.`, 'The drawing told you the material. Read the room before you spend.']);
  if (L.waste.length) F.push(['bad', `${L.waste.length} of ${L.cast} canisters hit nothing useful (${[...new Set(L.waste)].join(', ')}).`, 'Hold the shot on a go-code until there is something behind the door.']);
  if (L.dry) F.push(['note', `Dov burned ${L.dry} canister${L.dry > 1 ? 's' : ''} fighting in dry air.`, 'Keep him in the hall. Let someone else take the dry rooms.']);
  if (L.shock || L.slip) F.push(['bad', `Wet floor cost you: ${L.shock} shock${L.shock === 1 ? '' : 's'}, ${L.slip} slip${L.slip === 1 ? '' : 's'}.`, 'Walk through water. Freeze it when shock guards are near.']);
  if (L.burn > 8 || L.smoke > 3) F.push(['note', `Your own weather hurt you: ${Math.round(L.burn)} burn damage${L.smoke >= 1 ? `, ${L.smoke.toFixed(0)} seconds in smoke` : ''}.`, 'Pell can vacuum a room clear before the squad goes in.']);
  if (L.rubble > 4) F.push(['note', `${L.rubble.toFixed(0)} seconds wading through rubble and craters.`, 'Breach one hole, then route the rest of the squad elsewhere.']);
  if (L.covered) F.push(['good', `Cover stopped ${L.covered} shot${L.covered > 1 ? 's' : ''}.`, 'Crates break and stone wears down. Move before it goes.']); else if (L.hits > 3 && !G.arena) F.push(['note', 'Nobody used cover.', 'Stop next to a crate and they crouch on their own. Or have Bedrock raise a Bulwark.']);
  if (L.frame) F.push(['good', `The door frame stopped ${L.frame} shot${L.frame > 1 ? 's' : ''}.`, 'Peeking shows half the room and hides most of you.']);
  if (G.zones && !G.core) F.push([win ? 'good' : 'note', `${G.score[0] | 0} to ${G.score[1] | 0}, ${L.taken || 0} zones taken.`, 'Take ground early while the waves are small, then hold two.']);
  if (L.shielded) F.push(['good', `Shields stopped ${L.shielded} shot${L.shielded > 1 ? 's' : ''}.`, 'They cost no canisters. They only cost time to come back.']); else if (!L.fields && L.hits > 3) F.push(['note', 'Nobody put up a shield.', 'Every fighter has one and it is free. Use it before you cross open ground.']);
  if (L.healed > 8) F.push(['good', `Dov healed ${L.healed | 0} health.`, 'Keep him beside whoever took the last hit.']);
  if (G.arena) F.push([win ? 'good' : 'note', `${G.arena.won[0]} to ${G.arena.won[1]} in rounds, ${L.ground || 0} line${L.ground === 1 ? '' : 's'} taken.`, 'Three people pushing one opponent moves the line faster than three separate duels.']);
  if (G.m.escort && win) { const left = hostile(G).length, vip = G.items.find(i => i.escort); F.push(['good', `${G.m.who || 'They'} made it out with ${Math.ceil(vip?.hp || 0)} health${left ? ` and ${left} still standing` : ''}.`, 'Escort jobs end at the pickup ring. Smoke and speed count as much as clearing every gun.']); }
  if (L.weak) F.push(['good', `${L.weak} hit${L.weak > 1 ? 's' : ''} on a weakness.`, 'Water beats fire. Fire beats air. Air beats stone. Stone beats water.']);
  if (L.weakop > 1) F.push(['bad', `${L.weakop} hits landed on somebody's weakness.`, 'Fire hurts air, wind hurts stone, ice hurts fire, stone hurts water. Swap who faces them, or buy the gear that blunts it.']);
  if (L.warded) F.push(['good', `Gear took the edge off ${L.warded} hit${L.warded > 1 ? 's' : ''}.`, 'It halves that one element. It does nothing for the others.']);
  if (L.blunted > 1) F.push(['note', `${L.blunted} hits landed on somebody wearing gear for it.`, 'They bought protection from their weakness. Use a different element, or throw something.']);
  if (L.trapped) F.push(['good', `${L.trapped} walked into a slow fuse.`, 'Put it where they are going to be, then make a noise.']);
  if (L.tricks?.decoy) F.push(['good', 'You sent them to look at nothing.', 'A thrown voice empties a room before you open the door.']);
  if (L.tricks?.seal) F.push(['good', `${L.tricks.seal} way${L.tricks.seal > 1 ? 's' : ''} sealed.`, 'Half the fight is choosing which door they can use.']);
  if (L.rolled) F.push(['note', `The squad rolled clear of ${L.rolled} grenade${L.rolled > 1 ? 's' : ''}.`, 'Gunmen throw at people who sit still. Move before the second one.']);
  if (L.resist > 2) F.push(['bad', 'You fought an element with itself.', 'A shaper barely feels their own element. Send someone else.']);
  if (L.locks) F.push(['good', `${L.locks} lock${L.locks > 1 ? 's' : ''} opened.`, 'Dov hacks keypads, Fuse burns chains, Bedrock breaks bars. Anyone can force one, but it takes 9 loud seconds.']);
  if (L.parry) F.push(['bad', 'The burner threw someone.', 'He counters anyone who comes alone from the front. Pressure him, or send two.']);
  if (L.disarms) F.push(['good', `${L.disarms} disarmed.`, 'A gunman without a gun has to come to you.']);
  if (L.drags) F.push(['good', `${L.drags} dragged out of the line of fire.`, 'One teammate goes, the rest keep shooting.']);
  if (L.rams) F.push(['good', `${L.rams} door${L.rams > 1 ? 's' : ''} taken at a run.`, 'Fast and it stuns whoever is behind it. Everyone nearby hears it.']);
  if (L.broke > 2) F.push(['note', `The squad broke for cover ${L.broke} times.`, 'That is your route walking them into open ground. Move them crate to crate.']);
  if (L.revived) F.push(['good', `${L.revived} picked back up under fire.`, 'That was the only one you get. Anyone who falls after that stays down.']);
  if (L.blocks) F.push(['good', `${L.blocks} shot${L.blocks > 1 ? 's' : ''} blocked or dodged.`, 'Guard pace stops everything from the front while stamina lasts. It cannot attack.']);
  if (L.bends) F.push(['good', `${L.bends} environmental bend${L.bends > 1 ? 's' : ''}${L.snuffs ? ` (${L.snuffs} fire tile${L.snuffs > 1 ? 's' : ''} pulled)` : ''}.`, 'Pulling fire, deep water, and cover slabs shapes the fight without wasting canisters.']);
  if (L.deflects) F.push(['good', `${L.deflects} shot${L.deflects > 1 ? 's' : ''} redirected in mid-air.`, 'Bending across live fire turns enemy shots back down their own lane.']);
  if (L.syncs) F.push(['good', `${L.syncs} synchronised entr${L.syncs > 1 ? 'ies' : 'y'} on a go-code.`, 'Two angles at once splits every gun in the room.']); else if (G.ops.length > 1 && !G.arena && !G.pitCmd) F.push(['note', 'No synchronised entry.', 'Set Hold A on two operators at two doors, then call it.']);
  if (G.endless) F.push([G.wave >= 3 ? 'good' : 'note', `Endless Gauntlet reached Wave ${G.wave}.`, 'Use elemental barriers, dual bends, and dashes between waves to conserve chi.']);
  for (const k in L.combos) F.push(['good', `${k}${L.combos[k] > 1 ? ' x' + L.combos[k] : ''}.`, { 'Steam screen': 'Water on fire. They could not see you move.', 'Shatter breach': 'Frozen, then struck. Steel stopped mattering.', 'Ice lock': 'Soaked, then frozen in place.', 'Ice slick': 'They ran. The floor did the rest.', 'Fanned flame': 'Air pushed your fire further down the room.', 'Live water': 'Their own current, in your puddle.', 'Running takedown': 'Speed is the weapon. Nobody gets to react.', 'Wall slam': 'The wall did the work. Line them up before you hit.', 'Through the furniture': 'It cost them their cover too.', Meteor: 'Rock through fire lands as a bomb.', 'Deep freeze': 'Ice through water freezes everything it touches.', 'Storm cloud': 'Current through steam hit everyone inside.', 'Tornado Cyclone': 'Crossing fire and wind spun up a blazing cyclone.', 'Blizzard Vortex': 'Crossing water and wind froze the intersection.', 'Scalding Steam Cloud': 'Crossing fire and water boiled the lane.', 'Molten Magma Surge': 'Crossing fire and earth melted the floor to lava.', 'Shatter Shrapnel': 'Crossing earth and wind blasted razor rock splinters.', 'Bog Mudslide': 'Crossing earth and water churned deep mud across the floor.' }[k] || DATA.combos.find(c => c.name === k)?.tip || '']);
  if (G.extracted) F.unshift(['good', 'Manifest extracted with the whole squad.', hostile(G).length + ' hostile personnel remained at the docks.']);
  let s = win ? 90 : 30; s -= dn.length * 20 + L.flank * 3 + L.hits * 2 + L.waste.length * 5 + L.mat.length * 4; s += L.cuffs * 3 + L.syncs * 4 + Object.keys(L.combos).length * 4 + Math.min(8, (L.bends || 0) * 2 + (L.deflects || 0) * 2) + (bet === G.m.bet?.a ? 5 : 0); if (!win) s = Math.min(s, 45); s = clamp(Math.round(s), 0, 100);
  return { win, score: s, grade: s >= 95 ? 'S' : s >= 82 ? 'A' : s >= 68 ? 'B' : s >= 50 ? 'C' : 'D', F, time: G.time, cuffs: L.cuffs, downs: L.downs, cast: L.cast };
}
