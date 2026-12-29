// BOUT. One set of fighting rules. When a crew member and a close fighter meet at arm's length in a mission, the pit's rules decide it (pit.js).
// Same moves, guard, late guard, dodge, breath. You give the job, they pick the stance. A walk order waits: fight first, go when there is a moment (engage.js). A run order means get there, whoever is in the way.
// Hold means keep this spot and do not chase. No order means fight. styles.js decides how each element does it.
// Every mission except the ones in BOUT.off, which have their own fight rules. Gunfire, throws and gunmen stay exactly as they were.
const BOUT = { off: ['ring', 'league', 'proving', 'pitcmd', 'onejob'], near: 2.3, far: 3.5, look: 5, cool: 1.6, crew: .72, foe: .5, clock: 1.6, hit: [1.45, .62] };
const BFOES = ['gale', 'ember', 'mason', 'rime'], bouts = G => !BOUT.off.includes(G.m?.id) && !BOUT.off.includes(G.m?.base) && !G.arena && !G.ffa && !G.pit;
// a blade has no element: ordinary feet, longer arm
const PLAINE = { spd: 4.2, dash: 2.7, dmg: 1, wind: .14, reach: 1.5, push: 1, hurt: 1 };
const boutable = (u, f) => alive(f) && !(f.boutT > 0) && (f.aware >= 1 || f.state === 'fight') && (f.wpn || BFOES.includes(f.kind)) && !f.lockB && !f.sigw && !f.charge && !f.lun && !f.flur && !f.vault;
const boutOp = (G, o) => alive(o) && !o.vault && o.react?.k !== 'drag' && !o.lockB && !(o.boutT > G.time);

function boutHall(G) { const P = newPit({ me: { el: 'air', hp: 100 }, foes: [0], seed: 11 }); P.obs = []; P.units = []; P.w = G.w; P.h = G.h; P.bout = 1; P.lab = 'bout'; P.order = 'free'; P.map = new Map(); P.walls = ''; return P; }
// the walls of the mission, as the pit understands walls. read again when a door opens or a wall falls
function boutWalls(G, P) { const L = []; for (const t of G.t) if (solid(t) || t.stone > 0) L.push(t); const k = L.length + ':' + L.reduce((a, t) => (a * 31 + t.x * 97 + t.y) | 0, 7); if (k === P.walls) return; P.walls = k; P.obs = L.map(t => ({ k: 'pillar', x: t.x + .5, y: t.y + .5, w: 1, h: 1, hp: 1, tall: 1 })); P.gv = (P.gv || 0) + 1; }
// a reflex (cover, a dive) set your order aside. A fight ends the reflex, so the order comes back. It used to be lost, and they stood there
function giveBack(G, u) { if (u.team || !(u.react || u.plan)) { u.react = null; return; } resume(G, u); u.retreating = 0; }
function boutIn(G, P, u) { if (P.map.has(u)) return; const el = u.team ? u.el || 'plain' : elemOf(u); const q = pitUnit({ team: u.team ? 1 : 0, ai: 1, id: el, el, E: PITEL[el] || PLAINE, hp: u.hp, dm: BOUT.hit[u.team ? 1 : 0] * (LAB.dm[el] || 1), sp: 1, sk: u.team ? BOUT.foe : BOUT.crew, job: { k: 'fight' }, n: { hit: 0, miss: 0, block: 0, turn: 0, slip: 0, broke: 0, bend: 0 }, ward: u.ward, who: u.who, F: { k: 'bout', think: .7, def: .3, tell: u.team ? 1.15 : .9, mv: {} }, A: { t: .2 + G.rnd() * .4, side: G.rnd() < .5 ? 1 : -1, idle: 0 } });
  q.max = u.max || u.hp; q.stam = u.stam ?? 100; q.src = u; P.units.push(q); P.map.set(u, q); u.bout = q; u.wind = u.melee = u.charge = null; if (!u.team) giveBack(G, u), u.orders = u.orders.filter(q => !q.auto), u.bOrd = null, boutJob(G, P, u); }
// what your order means with somebody in your face
function boutJob(G, P, o) { const q = o.bout, m = o.orders[0], w = P.units.find(f => f.team === q.team && f !== q && f.job.k === 'out' && pd(f, q) < 6); if (o.bOrd && (q.job.k === 'cover') === (!!w && !m && !o.post) && m === o.bOrd[0] && o.orders.length === o.bOrd[1] && (q.job.k === 'hold') === !!o.post) return true; o.bOrd = [m, o.orders.length]; q.A.stuck = 0;
  if (m && m.k !== 'move') return false; // anything that is not about where to be: break off and do it
  if (m) { const e = m.path[m.path.length - 1]; o.post = null; q.job = P.units.some(f => f.team !== q.team && Math.hypot(f.x - e[0], f.y - e[1]) < 1.6) ? { k: 'fight' } : { k: m.sprint === true ? 'out' : 'fight', x: e[0], y: e[1], m }; if (q.act && !q.act.ph) q.act = null; return true; }
  q.job = o.post ? { k: 'hold', x: o.post.x, y: o.post.y, r: .7 } : w ? { k: 'cover', who: w } : { k: 'fight' }; return true; }
function boutOut(G, P, u, cool) { const J = u.bout?.job, m = J?.m; if (m && u.orders[0] === m && alive(u)) { const rest = u.orders.slice(1); u.orders = []; if (Math.hypot(u.x - J.x, u.y - J.y) > .7) orderMove(G, u, J.x, J.y, m.sprint, true); u.orders.push(...rest); if (u.bout.press) { combo(G, 'Got clear'); u.bout.press = 0; } u.boutT = G.time + .6; } P.units = P.units.filter(q => q.src !== u); P.map.delete(u); for (const q of P.units) if (q.tg?.src === u) q.tg = null; u.bout = null; u.wind = null; if (u.charge?.a === 'bend') u.charge = null; if (!u.team) { u.guarding = false; if (cool) u.boutT = G.time + BOUT.cool; } }

// what the pit says happened, in the mission's own signs
function boutShow(G, P) { const near = (f, w) => P.units.reduce((b, q) => { const d = Math.hypot(q.x - f.x, q.y - f.y); return d < (b ? b.d : .6) && (w === undefined || q.team === w) ? { q, d } : b; }, null)?.q;
  for (const f of P.fx) { if (f.told) continue; f.told = 1; if (f.k === 'hit') { fxp(G, 'imp', f.x, f.y, { life: .4, a: f.a, el: f.el === 'plain' ? 'steel' : f.el, z: f.z || 1 }); G.sfx?.('hit'); }
    else if (f.k === 'block') fxp(G, 'block', f.x, f.y, { life: .3, a: f.a, el: 'steel' });
    else if (f.k === 'parry') { fxp(G, 'block', f.x, f.y, { life: .5, a: f.a, el: 'steel', z: 1.4 }); G.hs = .06; if (near(f, 0)) { combo(G, 'Turned back'); G.log.blocks = (G.log.blocks || 0) + 1; } }
    else if (f.k === 'broken' || f.k === 'opened') { fxp(G, 'spark', f.x, f.y, { life: .4, a: 0, el: 'steel' }); if (f.u?.team) combo(G, 'Guard broken'); }
    else if (f.k === 'swing') { fxp(G, 'smear', f.x, f.y, { life: .26, a: f.a, el: f.el === 'plain' ? 'steel' : f.el, z: (f.r || 1.3) * .62 }); G.sfx?.('scuff'); } } }

function boutStep(G, dt) { const T = team(G), H = hostile(G); if (!G.boutP && !T.some(o => H.some(f => boutable(o, f) && dist(o, f) < BOUT.near))) return; const P = G.boutP ??= boutHall(G);
  for (const u of [...P.map.keys()]) if (!alive(u) || u.vault || u.react?.k === 'drag' || u.lockB || u.cuffed) boutOut(G, P, u); else { giveBack(G, u); u.peek = null; } // hands first. running for cover comes later
  // you gave an order: they break off and follow it
  for (const o of T) if (o.bout && o.orders.some(q => q.auto)) o.orders = o.orders.filter(q => !q.auto); // reflexes do not count, only you
  for (const o of T) if (o.bout) { if (!boutJob(G, P, o)) boutOut(G, P, o, 1); else if (o.bout.job.k === 'out') { const J = o.bout.job; if (P.units.some(f => f.team !== o.bout.team && pd(f, o.bout) < 1.8)) o.bout.press = 1; if (Math.hypot(o.x - J.x, o.y - J.y) < .7) boutOut(G, P, o); } }
  for (const o of T) for (const f of H) if (boutOp(G, o) && boutable(o, f) && (!o.bout || !f.bout) && dist(o, f) < BOUT.near && clearHard(G, o, f)) { boutIn(G, P, o); boutIn(G, P, f); }
  for (const u of [...P.map.keys()]) if (!P.units.some(q => q.team !== (u.team ? 1 : 0) && dist(q.src, u) < BOUT.far)) boutOut(G, P, u);
  if (!P.units.length) { P.flows = []; return; } P.M = G; boutWalls(G, P);
  for (const q of P.units) { const u = q.src; q.x = u.x; q.y = u.y; q.hp = q.hp0 = u.hp; q.stam = clamp(u.stam ?? 100, 0, 100); q.foc = 0; if (u.frozen > 0) q.stun = Math.max(q.stun, u.frozen); }
  P.me = P.units.find(q => !q.team) || P.units[0]; P.over = null; const n = Math.max(1, Math.ceil(dt * 60)); for (let i = 0; i < n; i++) { const g = P.units.map(q => q.guarding); pstep(P, dt / n * BOUT.clock, {}); P.over = null; for (const f of P.fx) if (f.k === 'hit' && !f.chk) { f.chk = 1; P.units.forEach((q, k) => { if (g[k] && !q.guarding && q.lastBy?.act?.k === 'shove' && Math.hypot(q.x - f.x, q.y - f.y) < .5) { q.stun = Math.max(q.stun, .85); pfx(P, 'opened', q.x, q.y, { u: q }); } }); } }
  // a line they bent: the mission draws it with its own water, stone, fire and wind
  for (const f of P.flows) if (!f.told && f.P.length > 2) { f.told = 1; (G.streams ??= []).push({ show: 1, el: f.el, sub: null, pts: f.P.map(p => [p[0], p[1]]), idx: 0, segT: 0, speed: f.v * BOUT.clock, power: f.p, src: f.u.src, team: f.u.src?.team || 0, faction: f.u.src?.faction ?? 0, hitU: new Set(), tiles: new Set(), t: 0, life: 1.4 }); G.sfx?.({ fire: 'fireline', water: 'flood', earth: 'bulwark', air: 'blast' }[f.el]); if (!f.u.team) G.log.bends = (G.log.bends || 0) + 1; }
  boutShow(G, P);
  for (const q of [...P.units]) { const u = q.src, x0 = u.x, y0 = u.y; u.x = q.x; u.y = q.y; u.face = q.face; u.stam = q.stam; u.vel = Math.hypot(u.x - x0, u.y - y0) / Math.max(dt, .001); u.strike = Math.max(u.strike || 0, q.strike || 0); u.bash = q.bash || 0; u.big = q.strike > 0 && q.big === 'bend' ? 'bend' : null; if (q.act?.k === 'bend' && !q.act.ph) u.charge = { k: clamp(1 - q.act.t / q.act.d, .1, 1), a: 'bend' }; else if (u.charge?.a === 'bend') u.charge = null; u.guarding = q.guarding; u.boutStun = q.stun;
    const A = q.act; u.wind = A && !A.ph && A.k !== 'bend' && q.tg ? { t: A.t, d: A.d, x: q.tg.x, y: q.tg.y, tg: q.tg.src, A: { type: 'strike', dmg: A.M.dmg || 1, range: q.E.reach } } : null;
    const lost = q.hp0 - q.hp; if (lost > 0) hurt(G, u, lost, q.lastBy?.src, 'melee'); if (!alive(u)) boutOut(G, P, u); } }

// somebody in a fight has no attention for anything else. physics still counts
const stepOpX = stepOp; stepOp = function (G, o, dt) { if (o.bout) return physics(G, o, dt); stepOpX(G, o, dt);
  if (!bouts(G) || !alive(o) || o.orders.length || o.wind || o.stun > 0 || o.react) return;
  // told to hold a spot: go back to it once the fight is over
  if (o.post) { if (Math.hypot(o.x - o.post.x, o.y - o.post.y) > .4) moveTo(G, o, o.post.x, o.post.y, DATA.rules.walk, dt); return; }
  // somebody next to them is trying to get out: step in without being asked
  if (o.guard || o.watch || !G.roe || !G.boutP || !boutOp(G, o)) return; const w = G.boutP.units.find(q => !q.team && q.job.k === 'out' && q.press && Math.hypot(q.x - o.x, q.y - o.y) < 5), f = w && G.boutP.units.filter(q => q.team && clearHard(G, o, q.src)).sort((a, b) => pd(a, w) - pd(b, w))[0]; if (f) { turn(o, Math.atan2(f.y - o.y, f.x - o.x), 9 * dt); moveTo(G, o, f.x, f.y, DATA.rules.walk, dt); } };
const stepFoeX = stepFoe; stepFoe = function (G, f, dt) { return f.bout ? physics(G, f, dt) : stepFoeX(G, f, dt); };
// fists run at the pit's speed even though missions run slow, so a mission does not slow down a second time for them
const paceB = pace; pace = function (G, dt) { if (!G.boutP?.units.length) return paceB(G, dt); G.pcT = 0; G.pc = (G.pc ?? 1) + (1 - (G.pc ?? 1)) * Math.min(1, dt * 6); return PACE.base * G.pc; };
const stepBT = step; step = function (G, dt) { stepBT(G, dt); if (!G.over && !G.pit && bouts(G)) boutStep(G, dt); };
if (typeof window !== 'undefined') Object.assign(window, { BOUT, bouts });
