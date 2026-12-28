// DUEL. Fights with room to think in them. Everybody runs dry, the first hit on somebody who never saw it hurts most, and a person left with nothing to do is a person in danger.
// how many you can throw before you have to stop, how long the stop is, and how hard each one lands
const CLIP = { fire: [5, 2.4, .78], air: [5, 2.2, .95], water: [4, 2.6, 1], earth: [2, 3.3, 1.25], plain: [5, 2.7, 1], gun: [5, 3.2, 1], shield: [6, 3, 1], shock: [3, 3, 1], foe: [4, 3, 1], foeEarth: [2, 3.4, 1.3], foeFire: [5, 2.7, .85] };
const clipOf = u => !u.team ? CLIP[u.id] || CLIP.plain : u.el === 'earth' ? CLIP.foeEarth : u.el === 'fire' ? CLIP.foeFire : CLIP[u.kind] || CLIP.foe, dueling = G => !G.arena && !G.pit;
const lone = G => dueling(G) && !G.pitCmd;
// someone with no order, no post and nobody to cover. they are on their own
const unposted = o => !o.orders.some(q => !q.auto) && !o.watch && !o.guard && !o.covering && !o.peek && o.react?.k !== 'drag';
const postR = o => Math.max(3, dist(o, o.watch) + 1), inPost = (o, f) => dist(o, f) <= postR(o) && Math.abs(angd(Math.atan2(o.watch.y - o.y, o.watch.x - o.x), Math.atan2(f.y - o.y, f.x - o.x))) < .95;
const onPost = o => !!o.watch && !o.orders.length;
// a sentry waits until somebody crosses the line, unless they have been hit. somebody caught out does not shoot back at once
function mayFire(G, o, foe) { if (!lone(G)) return true; if (o.shockT > G.time) return false; if (onPost(o)) return inPost(o, foe) || G.time - (o.hitT ?? -9) < 3; return true; }
const shootD = shoot; shoot = function (G, u, x, y, A) { if (!dueling(G) || u.kind === 'burner') return shootD(G, u, x, y, A); const C = clipOf(u); A = { ...A, dmg: A.dmg * (u.snipe ? 1 : C[2]) };
  if (!u.team && u.loose) { A.dmg *= .55; A.spread = (A.spread ?? .03) + .09; A.supp = 1; }
  if (!u.team && u.cls === 'marksman' && !u.loose && G.time - (u.stillT ?? G.time) > 1.2 && !(u.clip > 0)) { A.dmg *= 1.9; A.spread = .008; A.speed = Math.max(A.speed, 24); fxp(G, 'ring', u.x, u.y, { life: .3 }); }
  shootD(G, u, x, y, A); if (u.snipe) return; u.clip = (u.clip || 0) + (A.supp && !u.team && !u.loose ? .5 : 1); u.clipT = G.time; if (u.clip >= C[0]) { u.clip = 0; u.rel = C[1]; u.relD = C[1]; if (u.team) { tell(u, 'Reloading', C[1]); G.log.gaps = (G.log.gaps || 0) + 1; } } };
// what a hit is worth: unseen most, from behind more, face to face least
const hurtD = hurt; hurt = function (G, u, dmg, src, how) { if (how === 'shot' && src && dmg > 4 && dueling(G) && alive(u) && !!u.team !== !!src.team && !(u.stun > 0)) { const off = Math.abs(angd(u.face, Math.atan2(src.y - u.y, src.x - u.x))), unseen = u.team ? (u.aware ?? 0) < .9 || (off > 1.3 && !(u.hitT > G.time - 4)) : off > 1.3 || (src.seen ?? 1) < .4;
    if (unseen && !((u.surT ?? -9) > G.time - 5)) { u.surT = G.time; dmg *= u.team ? 1.65 : 1.5; if (u.team) { tell(u, 'Never saw it', 1.1); G.log.surprise = (G.log.surprise || 0) + 1; } else { u.shockT = G.time + 1.1; u.caught = G.time; G.log.caught = (G.log.caught || 0) + 1; } }
    else if (off > 1.75) { dmg *= u.team ? 1.35 : 1.18; if (u.team) { tell(u, 'Hit from behind', .9); G.log.opened = (G.log.opened || 0) + 1; } }
    else if (off < .75 && !unseen) dmg *= u.loose ? 1 : .8; } return hurtD(G, u, dmg, src, how); };
// ---- people on their own diveD for cover. they do not win the fight for you ----
function diveD(G, o) { if (!o.loose || G.roe === 0 || o.vault || o.stun > 0 || o.react || (o.diveCd || 0) > G.time) { if (!o.loose) o.diveAt = 0; return; }
  const hit = G.time - (o.hitT ?? -9) < .15 || (o.press || 0) > .3, seen = hostile(G).filter(f => f.seen > .4 && f.state === 'fight' && !(f.stun > 0) && dist(f, o) < 11 && clear(G, f, o)); if (!hit && !seen.length && !o.diveAt) return;
  if (!o.diveAt) { o.diveAt = G.time + (o.shockT > G.time ? .5 : .3); return; } if (G.time < o.diveAt) return; o.diveAt = 0; o.diveCd = G.time + 3.5;
  const T = seen.length ? seen : [o.lastBy && alive(o.lastBy) ? o.lastBy : o.from].filter(Boolean); if (!T.length || (o.hug && T.every(f => covered(G, o, f)))) return; const c = bestCover(G, o, T, 7, true); if (!c || dist(c, o) < .4) return;
  setAside(o); o.react = { k: 'cover', t: 0 }; if (auto(G, o, c.x, c.y, true)) { o.dived = G.time; G.log.dives = (G.log.dives || 0) + 1; } else resume(G, o); }
const stepD = step; step = function (G, dt) { if (!dueling(G)) return stepD(G, dt); const L = lone(G);
  for (const u of [...G.ops, ...G.foes]) { if (!alive(u)) { u.rel = u.clip = 0; continue; } if (u.rel > 0) { u.rel = Math.max(0, u.rel - dt * (u.hug ? 1.35 : 1)); u.cool = Math.max(u.cool || 0, u.team ? .32 : .15); const q = u.orders?.[0]; if (q?.k === 'suppress') q.cd = Math.max(q.cd || 0, .12); } else if (u.clip > 0 && G.time - (u.clipT || 0) > 2.5) u.clip = 0; if ((u.vel || 0) > .5) u.stillT = G.time; else u.stillT ??= G.time; }
  for (const o of team(G)) { const free = L && G.time > .5 && unposted(o); o.freeT = free ? (o.freeT || 0) + dt : 0; o.loose = o.freeT > .5; }
  stepD(G, dt); if (!L || G.over) return; for (const o of team(G)) diveD(G, o); };
// out of shots means moving, not standing there
const stepFoeD = stepFoe; stepFoe = function (G, f, dt) { if (f.snipe && snipe(G, f, dt)) return; if (dueling(G) && f.rel > 0 && f.kind === 'gun' && !f.snipe && !f.cov && !f.vault && !(f.stun > 0) && !(f.relMove > G.time) && f.last && !(f.hug && covered(G, f, f.last))) { f.relMove = G.time + 3; const c = findCover(G, f, f.last); if (c) { f.cov = c; f.run = 3; f.path = null; f.wind = null; } else shift(G, f, f.last); } stepFoeD(G, f, dt); };
// ---- the long gun. one line, a slow aim, one heavy shot. fire, smoke and steam all spoil the view ----
const SNIPE = { r: 17, aim: 2.3, rest: 2.8, dmg: 50 };
const hazeD = (G, a, b) => { const d = dist(a, b), n = Math.ceil(d / .3); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n, t = at(G, x, y); if (t.fire > 0 || t.smoke > .35 || t.steam > .35) return true; } return false; };
const laneD = (G, f, o) => dist(f, o) <= SNIPE.r && clear(G, f, o) && !hazeD(G, f, o) && !(o.hug && covered(G, o, f));
// a place with a long view, away from everybody
function perchD(G, f, from) { const T = team(G), L = []; for (const t of G.t) { const c = mid(t); if (solid(t) || t.door || t.floor === 'deep' || t.water > .2 || t.fire > 0 || t.obj) continue; const dn = Math.min(99, ...T.map(o => dist(o, c))); if (dn < 8) continue; if (from && (dist(c, from) < 3 || dist(c, from) > 10)) continue; if (G.foes.some(q => q !== f && alive(q) && dist(q, c) < 2)) continue; let v = 0; for (let i = 0; i < 16; i++) v += Math.min(13, ray(G, c.x, c.y, i / 16 * T2, 13)); L.push([v + G.rnd() * 8 + (dn > 11 ? 6 : 0), c]); } L.sort((a, b) => b[0] - a[0]); for (const [, c] of L.slice(0, 8)) { if (!from) return c; const w = astar(G, f.x, f.y, c.x, c.y, null, true); if (w && w.length < 18) return c; } return null; }
function snipe(G, f, dt) { if (!alive(f)) return false; const T = team(G); if (f.cov || f.vault || f.stun > 0 || f.frozen > 0 || f.burn > 0 || T.some(o => dist(o, f) < 4 && sees(G, f, o, 5))) { f.aimT = 0; f.aimO = null; return false; }
  physics(G, f, dt); if (!alive(f)) return true; f.t += dt; f.restT = Math.max(0, (f.restT || 0) - dt); f.wind = null;
  if ((f.press || 0) > .5 || f.pin > 0) { if (f.aimT > .2) tell(f, 'Head down', .9); f.aimT = 0; f.aimO = null; f.press = Math.max(0, f.press - dt * .2); return true; }
  let o = f.aimO; if (!o || !alive(o) || !laneD(G, f, o)) { if (o) { f.aimT = Math.max(0, (f.aimT || 0) - dt * 3); if (f.aimT > 0 && alive(o)) return true; } f.aimO = null; const L = T.filter(p => laneD(G, f, p) && (dist(p, f) < 14 || p.vel > .3 || f.state === 'fight')); o = L.sort((a, b) => (b.loose ? 5 : 0) - (a.loose ? 5 : 0) + (a.hp - b.hp) * .03)[0]; if (o) { f.aimO = o; f.aimT = 0; } }
  if (!o) { turn(f, (f.last ? Math.atan2(f.last.y - f.y, f.last.x - f.x) : f.post) + Math.sin(f.t * .4) * 1.2, 1.4 * dt); return true; }
  f.aware = 1; f.state = 'fight'; f.last = { x: o.x, y: o.y }; turn(f, Math.atan2(o.y - f.y, o.x - f.x), 5 * dt); if (f.restT > 0) return true; f.aimT = (f.aimT || 0) + dt * (o.vel > 2.6 ? .65 : 1);
  if (!G.snipeSaid) { G.snipeSaid = 1; G.radio.push({ who: o.id, s: 'Long gun. Get behind something and find it.', t: G.time }); }
  if (f.aimT > SNIPE.aim) { f.aimT = 0; f.restT = SNIPE.rest; f.shotN = (f.shotN || 0) + 1; f.glint = G.time; shoot(G, f, o.x, o.y, { type: 'bullet', dmg: SNIPE.dmg * (f.dmg / 25), speed: 36, range: SNIPE.r, spread: .012 }); noise(G, f.x, f.y, 5); G.log.sniped = (G.log.sniped || 0) + 1; if (f.shotN % 2 === 0) { const c = perchD(G, f, f); if (c) { f.cov = { ...c, t: 8 }; f.run = 2.7; f.path = null; tell(f, 'Moves', 1); } } }
  return true; }
const newGameD = newGame; newGame = function (m, load, seed) { const G = newGameD(m, load, seed); if (G.arena || m.pit || m.pitCmd || m.sneak || m.bench || m.solo && !m.camp || m.core || m.tutorial || ['dock', 'proving', 'market'].includes(m.id) || G.w * G.h < 300) return G; const guns = G.foes.filter(f => f.kind === 'gun'); if (guns.length < (m.camp ? 3 : 2) || !G.ops.length) return G; if (guns.length < 3) { const f = { ...guns[0], id: G.foes.length, bag: null, ward: null, ghost: null }; G.foes.push(f); guns.push(f); }
  const n = guns.length > 7 && (m.tough || 1) > 1.05 ? 2 : 1; for (let i = 0; i < n; i++) { const f = guns[guns.length - 1 - i], c = perchD(G, f); if (!c) break; Object.assign(f, { snipe: 1, x: c.x, y: c.y, name: 'Sniper', hp: Math.round(f.max * .75), max: Math.round(f.max * .75), tool: null, toolN: 0, bag: null, restT: 1.5 }); const T = G.ops[0]; f.post = f.face = Math.atan2(T.y - f.y, T.x - f.x); } return G; };
if (typeof window !== 'undefined') Object.assign(window, { CLIP, dueling, lone, unposted, onPost, SNIPE });
