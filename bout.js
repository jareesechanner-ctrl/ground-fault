// BOUT. One set of fighting rules. When a crew member and a close fighter meet at arm's length in a mission, the pit's rules decide it (pit.js).
// Same moves, guard, late guard, dodge, breath. You choose the attitude: Pressure walks in and breaks a guard. Counter waits and punishes.
// First slice: only the missions in BOUT.on. Gunfire, throws and gunmen stay exactly as they were.
const BOUT = { on: ['shop'], near: 2.3, far: 3.5, look: 5, cool: 1.6, crew: .72, foe: .5, feint: [.5, .2], clock: 1.6, hit: [1.2, .78] };
const BFOES = ['gale', 'ember', 'mason', 'rime'], bouts = G => BOUT.on.includes(G.m?.id) && !G.arena;
// a blade has no element: ordinary feet, longer arm
const PLAINE = { spd: 4.2, dash: 2.7, dmg: 1, wind: .14, reach: 1.5, push: 1, hurt: 1 };
// how each kind likes to fight when nobody tells them otherwise
const boutWay = u => u.team ? (u.wpn || u.el === 'earth' || u.el === 'water' ? 'counter' : 'pressure') : u.stance || 'counter'; // nobody runs off until you say so
const boutable = (u, f) => alive(f) && (f.aware >= 1 || f.state === 'fight') && (f.wpn || BFOES.includes(f.kind)) && !f.lockB && !f.sigw && !f.charge && !f.lun && !f.flur && !f.vault;
const boutOp = (G, o) => alive(o) && !o.vault && o.react?.k !== 'drag' && !o.lockB && !(o.boutT > G.time);

function boutHall(G) { const P = newPit({ me: { el: 'air', hp: 100 }, foes: [0], seed: 11 }); P.obs = []; P.units = []; P.w = G.w; P.h = G.h; P.bout = 1; P.order = 'free'; P.map = new Map(); P.walls = ''; return P; }
// the walls of the mission, as the pit understands walls. read again when a door opens or a wall falls
function boutWalls(G, P) { const L = []; for (const t of G.t) if (solid(t)) L.push(t); const k = L.length + ':' + L.reduce((a, t) => (a * 31 + t.x * 97 + t.y) | 0, 7); if (k === P.walls) return; P.walls = k; P.obs = L.map(t => ({ k: 'pillar', x: t.x + .5, y: t.y + .5, w: 1, h: 1, hp: 1, tall: 1 })); P.gv = (P.gv || 0) + 1; }
function boutIn(G, P, u) { if (P.map.has(u)) return; const el = u.team ? u.el || 'plain' : elemOf(u); const q = pitUnit({ team: u.team ? 1 : 0, ai: 1, id: el, el, E: PITEL[el] || PLAINE, hp: u.hp, dm: BOUT.hit[u.team ? 1 : 0], sp: 1, ward: u.ward, who: u.who, F: { k: 'bout', think: .7, def: .3, tell: u.team ? 1.15 : .9, mv: {} }, A: { t: .2 + G.rnd() * .4, side: G.rnd() < .5 ? 1 : -1, idle: 0 } });
  q.max = u.max || u.hp; q.stam = u.stam ?? 100; q.src = u; P.units.push(q); P.map.set(u, q); u.bout = q; u.wind = u.melee = u.charge = null; if (!u.team) u.orders = u.orders.filter(q => !q.auto), u.bOrd = [u.orders[0], u.orders.length]; }
function boutOut(G, P, u, cool) { P.units = P.units.filter(q => q.src !== u); P.map.delete(u); for (const q of P.units) if (q.tg?.src === u) q.tg = null; u.bout = null; u.wind = null; if (!u.team) { u.guarding = false; if (cool) u.boutT = G.time + BOUT.cool; } }

// the brain in a mission fight. it presses the same buttons the pit does
function boutBrain(G, u, dt) { const A = u.A, I = {}, way = boutWay(u.src), sk = u.team ? BOUT.foe : BOUT.crew, go = (t, k = 1) => { I.mx = Math.cos(t) * k; I.my = Math.sin(t) * k; }; A.t -= dt; const L = pfoes(G, u); if (!L.length) return I;
  if (!u.tg || u.tg.hp <= 0 || G.tick % 30 === u.i % 30) u.tg = L.sort((a, b) => pd(a, u) - pd(b, u))[0]; const o = u.tg; A.hold = (A.hold || 0) - dt; A.tire = Math.max(0, (A.tire || 0) - dt * .45); // reading a fighter is work. every answer makes the next one harder for a while
  // a feint. only worth it against somebody who is waiting for the real thing: their guard comes up for nothing, and then it gets pushed aside
  if (way === 'pressure' && u.act && !u.act.ph && u.act.fake && u.act.t < .11) { u.act = null; A.t = .3; A.push = 1; return I; }
  if (!pfree(u)) return I; if (A.hold > 0) { I.guard = true; return I; } const d = pd(u, o), a = pan(u, o), R = u.E.reach;
  // read what is coming. harder from the side, harder when tired
  for (const q of L) if (q.act && !q.act.ph && q.tg === u && pd(q, u) < 2.8 && A.saw !== q.act) { A.saw = q.act; const f = Math.abs(angd(u.face, pan(u, q))) < 1.35; if (G.rnd() < (way === 'counter' ? sk : sk * .6) * (f ? 1 : .25) * (.5 + u.stam / 200) * .62 ** (A.tire || 0)) { A.tire = Math.min(3, (A.tire || 0) + 1); A.ans = { q, act: q.act, k: q.act.M.unb || (way !== 'counter' && G.rnd() < .5) ? 'dodge' : way === 'counter' ? 'late' : 'guard' }; } }
  if (A.ans) { const { q, act, k } = A.ans; if (q.act !== act || act.ph) A.ans = null; else if (k === 'dodge') { if (act.t < .16) { A.ans = null; pdodge(G, u, pan(q, u) + (G.rnd() < .5 ? .9 : -.9)); return I; } } else if (k === 'guard' || act.t < .13) { if (k === 'late') A.hold = .34; I.guard = true; return I; } }
  const crowd = G.units.filter(q => q !== u && q.team === u.team && q.tg === o && q.act).length >= 2, open = o.stun > .2 || o.act?.ph === 2;
  // an opening is an opening, whoever you are
  if (open && !crowd && u.stam > 12) { if (d < R) { if (pstart(G, u, u.chain === 2 && u.chainT > 0 ? 'fin' : o.stun > .5 ? 'heavy' : 'light')) A.idle = 0; } else go(a); return I; }
  if (u.stam < 24) { go(a + Math.PI + A.side * .7, .7); return I; }
  if (way === 'pressure') { if (d > R * .88) { go(a); return I; } if (A.push) { A.push = 0; if (o.guarding) { pstart(G, u, 'shove'); return I; } } if (A.t <= 0 && !crowd) { A.t = .45 + G.rnd() * .55; const w = boutWay(o.src) === 'counter'; if (o.guarding) pstart(G, u, 'shove'); else if (pstart(G, u, G.rnd() < .25 ? 'heavy' : 'light') && w && G.rnd() < BOUT.feint[u.team]) u.act.fake = 1; return I; } go(a + A.side * 1.4, .5); return I; }
  // counter: stay just out of reach. two people waiting on each other: sooner or later one tests it
  A.idle += dt; const bold = A.idle > (A.wait ??= 1 + G.rnd()); if (bold && d < R + .1 && !crowd) { A.idle = 0; A.wait = null; pstart(G, u, G.rnd() < .4 ? 'shove' : 'light'); return I; }
  if (G.rnd() < dt * .4) A.side *= -1; go(bold ? a : d < 1.55 && A.idle < 1.2 ? a + Math.PI + A.side * .5 : d > 2.15 ? a : a + A.side * 1.5, bold || d > 2.15 ? .85 : .55); return I; }
const pbrainB = pbrain; pbrain = function (G, u, dt) { return G.bout ? boutBrain(G, u, dt) : pbrainB(G, u, dt); };

// what the pit says happened, in the mission's own signs
function boutShow(G, P) { const near = (f, w) => P.units.reduce((b, q) => { const d = Math.hypot(q.x - f.x, q.y - f.y); return d < (b ? b.d : .6) && (w === undefined || q.team === w) ? { q, d } : b; }, null)?.q;
  for (const f of P.fx) { if (f.told) continue; f.told = 1; if (f.k === 'hit') { fxp(G, 'imp', f.x, f.y, { life: .4, a: f.a, el: f.el === 'plain' ? 'steel' : f.el, z: f.z || 1 }); G.sfx?.('hit'); }
    else if (f.k === 'block') fxp(G, 'block', f.x, f.y, { life: .3, a: f.a, el: 'steel' });
    else if (f.k === 'parry') { fxp(G, 'block', f.x, f.y, { life: .5, a: f.a, el: 'steel', z: 1.4 }); G.hs = .06; if (near(f, 0)) { combo(G, 'Turned back'); G.log.blocks = (G.log.blocks || 0) + 1; } }
    else if (f.k === 'broken' || f.k === 'opened') { fxp(G, 'spark', f.x, f.y, { life: .4, a: 0, el: 'steel' }); if (f.u?.team) combo(G, 'Guard broken'); }
    else if (f.k === 'swing') { fxp(G, 'smear', f.x, f.y, { life: .26, a: f.a, el: f.el === 'plain' ? 'steel' : f.el, z: (f.r || 1.3) * .62 }); G.sfx?.('scuff'); } } }

function boutStep(G, dt) { const T = team(G), H = hostile(G); if (!G.boutP && !T.some(o => H.some(f => boutable(o, f) && dist(o, f) < BOUT.near))) return; const P = G.boutP ??= boutHall(G);
  for (const u of [...P.map.keys()]) if (!alive(u) || u.vault || u.react?.k === 'drag' || u.lockB || u.cuffed) boutOut(G, P, u); else u.react = u.peek = null; // hands first. running for cover comes later
  // you gave an order: they break off and follow it
  for (const o of T) if (o.bout && o.orders.some(q => q.auto)) o.orders = o.orders.filter(q => !q.auto); // reflexes do not count, only you
  for (const o of T) if (o.bout && (o.orders[0] !== o.bOrd[0] || o.orders.length !== o.bOrd[1])) boutOut(G, P, o, 1);
  for (const o of T) for (const f of H) if (boutOp(G, o) && boutable(o, f) && (!o.bout || !f.bout) && dist(o, f) < BOUT.near && clearHard(G, o, f)) { boutIn(G, P, o); boutIn(G, P, f); }
  for (const u of [...P.map.keys()]) if (!P.units.some(q => q.team !== (u.team ? 1 : 0) && dist(q.src, u) < BOUT.far)) boutOut(G, P, u);
  if (!P.units.length) return; boutWalls(G, P);
  for (const q of P.units) { const u = q.src; q.x = u.x; q.y = u.y; q.hp = q.hp0 = u.hp; q.stam = clamp(u.stam ?? 100, 0, 100); q.foc = 0; if (u.frozen > 0) q.stun = Math.max(q.stun, u.frozen); }
  P.me = P.units.find(q => !q.team) || P.units[0]; P.over = null; const n = Math.max(1, Math.ceil(dt * 60)); for (let i = 0; i < n; i++) { const g = P.units.map(q => q.guarding); pstep(P, dt / n * BOUT.clock, {}); P.over = null; for (const f of P.fx) if (f.k === 'hit' && !f.chk) { f.chk = 1; P.units.forEach((q, k) => { if (g[k] && !q.guarding && q.lastBy?.act?.k === 'shove' && Math.hypot(q.x - f.x, q.y - f.y) < .5) { q.stun = Math.max(q.stun, .85); pfx(P, 'opened', q.x, q.y, { u: q }); } }); } }
  boutShow(G, P);
  for (const q of [...P.units]) { const u = q.src, x0 = u.x, y0 = u.y; u.x = q.x; u.y = q.y; u.face = q.face; u.stam = q.stam; u.vel = Math.hypot(u.x - x0, u.y - y0) / Math.max(dt, .001); u.strike = Math.max(u.strike || 0, q.strike || 0); u.bash = q.bash || 0; u.big = null; u.guarding = q.guarding; u.boutStun = q.stun;
    const A = q.act; u.wind = A && !A.ph && q.tg ? { t: A.t, d: A.d, x: q.tg.x, y: q.tg.y, tg: q.tg.src, A: { type: 'strike', dmg: A.M.dmg || 1, range: q.E.reach } } : null;
    const lost = q.hp0 - q.hp; if (lost > 0) hurt(G, u, lost, q.lastBy?.src, 'melee'); if (!alive(u)) boutOut(G, P, u); } }

// somebody in a fight has no attention for anything else. physics still counts
const stepOpX = stepOp; stepOp = function (G, o, dt) { if (o.bout) return physics(G, o, dt); stepOpX(G, o, dt);
  // Pressure goes looking for it, if you have not asked for anything else
  if (!bouts(G) || boutWay(o) !== 'pressure' || !o.stance || !boutOp(G, o) || o.orders.length || o.guard || o.watch || !G.roe || o.wind || o.stun > 0) return; const f = hostile(G).filter(f => boutable(o, f) && f.seen > .4 && dist(f, o) < BOUT.look && clearHard(G, o, f)).sort((a, b) => dist(a, o) - dist(b, o))[0]; if (f) { turn(o, Math.atan2(f.y - o.y, f.x - o.x), 9 * dt); moveTo(G, o, f.x, f.y, DATA.rules.walk, dt); } };
const stepFoeX = stepFoe; stepFoe = function (G, f, dt) { return f.bout ? physics(G, f, dt) : stepFoeX(G, f, dt); };
// fists run at the pit's speed even though missions run slow, so a mission does not slow down a second time for them
const paceB = pace; pace = function (G, dt) { if (!G.boutP?.units.length) return paceB(G, dt); G.pcT = 0; G.pc = (G.pc ?? 1) + (1 - (G.pc ?? 1)) * Math.min(1, dt * 6); return PACE.base * G.pc; };
const stepBT = step; step = function (G, dt) { stepBT(G, dt); if (!G.over && !G.pit && bouts(G)) boutStep(G, dt); };
if (typeof window !== 'undefined') Object.assign(window, { BOUT, bouts, boutWay });
