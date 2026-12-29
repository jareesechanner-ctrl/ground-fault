// ENGAGE. What somebody does when a rival is on them, in missions. Loads after clans.js.
// The order of things: fight, take the moment when it comes, get to cover, then carry on to where you sent them. A run order skips all that and pushes through.
// Rivals who fight with their hands or an element come to you, one to a person. Gunmen, shock crews and shields stay back and shoot.
const ENGAGE = { see: 8.5, close: 2.9, square: 3.5, step: 4.2, min: 3, gap: 2.3, free: 1.8, cover: 4.5, beat: 1.3, hurt: .4, tick: .35, start: .5, brave: .3, call: 10, hear: 18, most: 2 };
const engOn = G => bouts(G) && !(typeof soloOn === 'function' && soloOn(G) && !G.auto) && G.m?.id !== 'dock';
const farHand = o => CLANF[o.cls]?.way === 'range' || o.id === 'plain';
// who is walking up to whom. One rival to a person, so nobody is buried
let closeTo = (G, f, o) => dist(f, o), closeCap = () => 1, closeNo = () => false; // rivals.js makes these cleverer
function closers(G) { const T = team(G).filter(o => !o.vault), used = new Map(); for (const o of T) used.set(o, o.bout ? G.boutP.units.filter(q => q.team && pd(q, o.bout) < 3).length : 0);
  const L = hostile(G).filter(f => !f.bout && boutable(null, f) && !(f.stun > 0) && !f.cov && !f.snipe && f.hp > f.max * ENGAGE.brave && !closeNo(G, f));
  const ok = (f, o) => used.get(o) < closeCap(G, o) && dist(f, o) < ENGAGE.see && clear(G, f, o);
  for (const f of L) if (f.clo && alive(f.clo) && ok(f, f.clo)) used.set(f.clo, used.get(f.clo) + 1); else f.clo = null;
  for (const f of L) if (!f.clo) { const o = T.filter(o => ok(f, o)).sort((a, b) => closeTo(G, f, a) - closeTo(G, f, b))[0]; if (o) { f.clo = o; f.cloT = G.time; used.set(o, 1); } } }
const stepFoeE = stepFoe; stepFoe = function (G, f, dt) { if (f.callIn > G.time && !f.clo && !f.bout && f.state === 'alert' && alive(f.callO) && !(f.stun > 0) && !(f.burn > 0) && !f.wind && engOn(G) && dist(f, f.callO) > 5) { f.last = { x: f.callO.x, y: f.callO.y }; f.t = 0; physics(G, f, dt); if (!alive(f)) return; if (!clear(G, f, f.callO)) { walk(G, f, f.last.x, f.last.y, 2.6, dt); turn(f, f.go ?? f.face, 7 * dt); return; } }
  const o = f.clo; if (!o || f.bout || !engOn(G)) return stepFoeE(G, f, dt);
  if (!alive(o) || !boutable(null, f) || f.stun > 0 || f.frozen > 0 || f.burn > 0 || f.cov || f.wind || f.melee || f.rep || f.pin > 0 || G.time - f.cloT < ENGAGE.start) return stepFoeE(G, f, dt);
  const d = dist(f, o); if (d > ENGAGE.square && f.cool <= 0 && !(f.winded > 0) && G.rnd() < dt * .7) return stepFoeE(G, f, dt); // a throw on the way in, now and then
  physics(G, f, dt); if (!alive(f)) return; f.t += dt; regenStam(f, dt); f.state = 'fight'; f.lost = 0; f.last = { x: o.x, y: o.y }; turn(f, Math.atan2(o.y - f.y, o.x - f.x), 8 * dt);
  if (!walk(G, f, o.x, o.y, ENGAGE.close, dt)) f.clo = null; };
// a fight is loud. While yours is going on, rivals who are good up close come from further away, one every few seconds, never more at once than you have people to meet them
function callIn(G) { if ((G.callT || 0) > G.time) return; const T = team(G), H = hostile(G), L = H.filter(f => boutable(null, { ...f, aware: 1, state: 'fight' }) && !f.snipe && !(f.stun > 0)); if (!H.some(f => f.state === 'fight' && f.aware >= 1) || L.filter(f => f.bout || f.clo || f.callIn > G.time).length >= Math.min(ENGAGE.most, T.length)) return;
  const near = f => Math.min(...T.map(o => dist(o, f))), f = L.filter(f => !f.bout && !f.clo && !(f.callIn > G.time) && f.state !== 'fight' && near(f) < ENGAGE.hear).sort((a, b) => near(a) - near(b))[0]; if (!f) return;
  const o = T.sort((a, b) => dist(a, f) - dist(b, f))[0]; f.callIn = G.time + 9; f.callO = o; f.state = 'alert'; f.t = 0; f.last = { x: o.x, y: o.y }; f.aware = Math.max(f.aware, .6); G.callT = G.time + ENGAGE.call; }
const mayFireE = mayFire; mayFire = function (G, o, foe) { return !(foe.bout && !o.bout && !o.folM) && mayFireE(G, o, foe); }; // same on your side: only a follow-up goes into somebody else's fight
const comingAt = (G, o) => hostile(G).find(f => f.clo === o && !f.bout && !(f.stun > 0) && dist(f, o) < ENGAGE.square && clearHard(G, f, o));
const stepOpE = stepOp; stepOp = function (G, o, dt) { if (!engOn(G) || !alive(o) || o.bout || o.vault || o.stun > 0 || o.react || o.folM || o.wind || o.melee || o.guard || !boutOp(G, o)) return stepOpE(G, o, dt);
  const q = o.orders[0], f = comingAt(G, o);
  // somebody is coming at them: feet set, face them. The order waits
  if (f && q?.k === 'move' && !q.auto && q.sprint !== true && !farHand(o)) { physics(G, o, dt); if (alive(o)) { regenStam(o, dt); o.vel = (o.vel || 0) * .8; turn(o, Math.atan2(f.y - o.y, f.x - o.x), 10 * dt); } return; }
  // nothing to do and a rival close by: go and deal with them
  if (!q && !o.post && !o.watch && G.roe !== 0 && !farHand(o) && o.hp > o.max * ENGAGE.hurt && o.stam > 25) { const r = hostile(G).filter(r => boutable(o, r) && !r.bout && dist(r, o) < ENGAGE.step && clearHard(G, o, r)).sort((a, b) => dist(a, o) - dist(b, o))[0]; if (r) { physics(G, o, dt); if (alive(o)) { turn(o, Math.atan2(r.y - o.y, r.x - o.x), 10 * dt); moveTo(G, o, r.x, r.y, DATA.rules.walk * 1.2, dt); } return; } }
  return stepOpE(G, o, dt); };
// the moment: everybody near them is reeling, flat, or shoved clear
const theMoment = (P, q) => !P.units.some(f => f.team && f.hp > 0 && pd(f, q) < ENGAGE.gap && !(f.stun > .3));
const boutInE = boutIn; boutIn = function (G, P, u) { if (!P.map.has(u)) u.engT = G.time; boutInE(G, P, u); u.clo = null; };
const boutOutE = boutOut; boutOut = function (G, P, u, cool) { const was = !!u.bout; boutOutE(G, P, u, cool); if (was && !u.team && alive(u) && !cool) u.aft = G.time; };
const boutStepE = boutStep; boutStep = function (G, dt) { if (!engOn(G)) return boutStepE(G, dt);
  G.cloT = (G.cloT || 0) - dt; if (G.cloT <= 0) { G.cloT = ENGAGE.tick; closers(G); callIn(G); } boutStepE(G, dt); const P = G.boutP; if (!P) return;
  for (const q of [...P.units]) { const o = q.src, J = q.job; if (q.team || !J.m || J.k !== 'fight' || q.fol || !pfree(q) || !alive(o)) continue; if ((G.time - o.engT > ENGAGE.min || o.hp < o.max * ENGAGE.hurt) && theMoment(P, q)) { q.press = 1; boutOut(G, P, o); o.boutT = G.time + ENGAGE.free; } }
  // out of the fight: behind something for a breath, then on
  for (const o of team(G)) { if (!o.aft) continue; if (o.bout || o.react || G.time - o.aft > 1) { o.aft = 0; continue; } const m = o.orders[0]; if (o.vault || o.stun > 0 || o.guard || o.post || (m && (m.k !== 'move' || m.sprint === true))) { o.aft = 0; continue; }
    const T = threats(G, o).filter(f => clear(G, o, f)); if (!T.length) continue; o.aft = 0; if (o.rgT > G.time) continue; o.rgT = G.time + 6; if (o.hug && T.every(f => covered(G, o, f))) continue; const c = bestCover(G, o, T, ENGAGE.cover, true); if (!c || dist(c, o) < .4) continue;
    setAside(o); o.react = { k: 'cover', t: 0, beat: ENGAGE.beat }; if (auto(G, o, c.x, c.y, true)) G.log.regroup = (G.log.regroup || 0) + 1; else resume(G, o); } };
// something real to bend in a close fight: a puddle, a burning floor, bare ground, smoke. It is stronger than what you carry with you
const pnearE = pnear; pnear = function (P, u, o) { if (!P.bout || !P.M) return pnearE(P, u, o); const G = P.M; let b = null, bs = 6; for (let y = Math.max(0, (u.y | 0) - 3); y <= Math.min(G.h - 1, (u.y | 0) + 3); y++) for (let x = Math.max(0, (u.x | 0) - 3); x <= Math.min(G.w - 1, (u.x | 0) + 3); x++) { const t = at(G, x, y); if (t.wall || t.door) continue; if (!(u.el === 'fire' ? t.fire > 0 : u.el === 'water' ? t.water > .2 || t.ice > 0 : u.el === 'earth' ? earthy(t) || t.rubble : t.smoke > .35 || t.steam > .35)) continue; const s = Math.hypot(x + .5 - u.x, y + .5 - u.y) + .3 * Math.hypot(x + .5 - o.x, y + .5 - o.y); if (s < bs) { bs = s; b = { x: x + .5, y: y + .5, r: .5, p: 1 }; } } return b || (pd(u, o) < 5.2 ? { me: 1, x: u.x, y: u.y, r: .5, p: .7 } : null); };
if (typeof window !== 'undefined') Object.assign(window, { ENGAGE, closers });
