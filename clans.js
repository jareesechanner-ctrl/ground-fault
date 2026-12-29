// CLANS. Two clans share each element, and they do not fight alike. Rules only, no drawing. Loads after styles.js.
// way: how they behave when nobody is pressing the buttons (press, slip, wait, stand, range: the branches in styles.js).
// K: what they are better at with their own hands, and what it costs. The same for you in the pit, your allies, the lab, and close fights in missions.
// light, heavy, shove, shot: damage. push: how far a shove sends people. brk: breath a light hit takes off a guard. dodge: breath a dodge costs (18 is normal).
// soak: a wind up walks through one light hit. pull: their big hits keep people close. win: how late a guard can go up and still turn a blow. grd: breath their own guard costs.
const CLANF = {
  zephyr_scout: { way: 'slip', K: { dash: 1.35, dodge: 11, heavy: .85 }, up: 'Dodges cost less and dash strikes hit harder. Heavies are weak.' },
  wind_archer: { way: 'range', K: { push: 1.4, shot: 1, cd: .8, light: .82 }, up: 'A shove throws people well back, and the next shot is ready sooner. Quick hits are weak.' },
  ember_striker: { way: 'press', K: { brk: 23, light: 1.06, grd: 1.3 }, up: 'Quick hits wear a guard down fast. Not much of a guard of their own.' },
  cinder_caster: { way: 'range', K: { push: 1.2, shot: .8, burn: 1, light: .82 }, up: 'Shots that land leave fire on the floor. Quick hits are weak.' },
  tide_duelist: { way: 'press', K: { pull: 1, fin: 1.15, grd: 1.2 }, up: 'Big hits pull people in, not away. Their own guard tires them.' },
  tide_mender: { way: 'wait', K: { win: .21, back: 12, heavy: .85 }, up: 'More time to turn a blow back, and it gives breath. Heavies are weak.' },
  stone_bulwark: { way: 'stand', K: { soak: 1, slow: 1.12 }, up: 'A heavy walks through one quick hit. It takes a little longer to come.' },
  quarry_shaper: { way: 'range', K: { push: 1.15, shot: 1, cd: .85, light: .82 }, up: 'Thrown stone hits hard and comes often. Quick hits are weak.' },
  sentinel: { way: 'stand', K: { grd: .75, dash: .9 }, up: 'A guard that costs less to hold.' },
  marksman: { way: 'range', K: { push: 1.4, light: .85 }, up: 'Shoves people off and gets back to shooting.' },
  sapper: { way: 'wait', K: { dodge: 12, heavy: .9 }, up: 'Slippery. Dodges cost less.' } };
// how each way sees and answers a blow. slip, press, wait and stand start from the element that fights like that
// evening out: how hard each lands when the computer plays them (lab and missions). Tuned by playing every pair
const FIT = { zephyr_scout: 1.36, wind_archer: .87, ember_striker: 1.18, cinder_caster: .59, tide_duelist: 1.48, tide_mender: 1.12, stone_bulwark: 1.36, quarry_shaper: .96 };
Object.assign(STYLE, {
  press: { ...STYLE.fire }, wait: { ...STYLE.water }, stand: { ...STYLE.earth }, slip: { ...STYLE.air },
  range: { n: 'Keeps away', d: 'Gets you off them, then hits you from where you cannot reach.', read: .6, ans: { dodge: 5, guard: 2, late: .5 }, keep: 3.4, back: 30 } });
const clanFor = q => q.cls && CLANF[q.cls] ? q.cls : unitClassOf({ id: q.el, el: q.el, who: q.who || q.pid });
const clanOn = (u, cls) => { const c = CLANF[cls]; if (!c) return u; u.cls = cls; u.K = c.K; u.way = c.way; return u; };
const newPitK = newPit; newPit = function (o) { const G = newPitK(o); [o.me, ...(o.allies || [])].forEach((q, i) => clanOn(G.ops[i], clanFor(q))); return G; };
const newLabK = newLab; newLab = function (o) { const G = newLabK(o); if (o.k !== 'out' && o.b.cls) clanOn(G.foe, o.b.cls); for (const u of G.units) u.dm *= FIT[u.cls] || 1; return G; };
if (typeof window !== 'undefined') window.newLab = newLab, window.newPit = newPit;
const boutInK = boutIn; boutIn = function (G, P, u) { const had = P.map.has(u); boutInK(G, P, u); if (!had && !u.team && u.bout) { clanOn(u.bout, u.cls); u.bout.dm *= FIT[u.cls] || 1; } };

const classSummaryK = classSummary; classSummary = function (who, el) { const s = classSummaryK(who, el), c = CLANF[s.cls]; return c ? { ...s, tip: `${s.tip} Up close: ${c.up}` } : s; };

// ---- what their hands do ----
const pstartK = pstart; pstart = function (G, u, k) { if (k === 'light' && u.ai && !u.team && relayOn(G) && !(u.tg?.folT > G.time) && G.units.some(q => q !== u && !q.team && q.tg === u.tg && q.waitT > G.time) && G.rnd() < .6) k = 'shove'; /* somebody is waiting on you: open them up */ const r = pstartK(G, u, k), K = u.K; if (r && K && u.act) { const A = u.act; if (A.k === 'shot' && K.cd) u.cd.shot *= K.cd; if (K.slow && (A.k === 'heavy' || A.k === 'fin')) A.t = A.d *= K.slow; } return r; };
const pdodgeK = pdodge; pdodge = function (G, u, a) { const r = pdodgeK(G, u, a); if (r && u.K?.dodge) u.stam = Math.min(100, u.stam + 18 - u.K.dodge); return r; };
const plandK = pland; pland = function (G, a, b, M, k, o) { const K = a.K, D = b.K; let m = M;
  if (K) { const x = (k === 'shot' ? K.shot : K[k]) || 1; m = { ...M, dmg: M.dmg * x }; if (k === 'shove' && K.push) m.push *= K.push; if (k === 'light' && K.brk) m.brk = K.brk; }
  if (D?.grd && b.guarding) m = { ...m, brk: (m.brk || m.dmg * (k === 'light' ? CRISP.tire : 1.35)) * D.grd };
  if (D?.soak && k === 'light' && b.act && !b.act.ph && !b.act.soaked && (b.act.k === 'heavy' || b.act.k === 'fin')) { b.act.soaked = 1; b.arm = Math.max(b.arm || 0, .02); if (G.lab) tellof(b, 'Walked through it', 'ok'); }
  const w = CRISP.window; if (D?.win) CRISP.window = D.win; const r = plandK(G, a, b, m, k, o); CRISP.window = w;
  if (r === 'parry' && D?.back) b.stam = Math.min(100, b.stam + D.back);
  if (K?.pull && r === 'hit' && (k === 'heavy' || k === 'fin' || k === 'shove') && !(b.arm > 0)) { b.kx *= -.3; b.ky *= -.3; b.flung = 0; }
  if (K?.burn && k === 'shot' && r === 'hit' && !G.bout) G.floor.push({ k: 'fire', x: b.x, y: b.y, r: .55, t: 1.8, arm: .5, by: a });
  if (r === 'hit' && M.fol) { b.stun = Math.max(b.stun, .55); named(G, a, 'Follow-up', b.x, b.y); G.folN = (G.folN || 0) + 1; if (!a.team && relayOn(G)) opening(G, b, a, 1); }
  if (b.hp > 0 && (r === 'parry' ? a : b).stun >= .4 && r !== 'none' && r !== 'miss' && !M.fol) opening(G, r === 'parry' ? a : b, r === 'parry' ? b : a);
  return r; };

// ---- follow-ups ----
// somebody is off balance. One free teammate comes in and lands the next one. One claim for each opening, then a rest, so nobody is juggled.
// Relay is the same thing as an order: one person opens, the others stand off and wait for it. And it keeps going: each hit opens the rival up for the next person, once each. They come from further out, and hit harder because they had time to set their feet. The cost is fewer hands swinging in between. When the one in front runs out of breath, somebody fresh takes over.
const FOLLOW = { look: 3.4, relay: 4.8, rest: 3.2, restR: 1.9, t: 1.3, tr: 1.8, dmg: .8, dmgR: 1.35, wind: .24, tired: 34, wait: 2.2, free: 5.5, freeR: 7.5, lane: .55 };
const relayOn = G => G.bout ? !!G.relay : G.order === 'relay';
const laneOpen = (L, u, o) => !L.some(p => p !== u && segd(u, o, p) < FOLLOW.lane);
function opening(G, o, by, on) { if (G.lab && !G.bout || !by || by.team === o.team) return; if (!on && o.folT > G.time) return; o.folL = on ? [...(o.folL || []), by] : [by]; const R = !by.team && relayOn(G), far = R ? FOLLOW.relay : FOLLOW.look;
  const L = G.units.filter(u => !o.folL.includes(u) && u.team === by.team && u.ai && u.hp > 0 && pfree(u) && !u.fol && u.stam > 16 && pd(u, o) < (u.way === 'range' && !G.bout ? 8 : far) && (!u.job || u.job.k === 'fight' || u.job.k === 'cover' || (u.job.k === 'hold' && pd(u, o) < 1.6)) && !G.units.some(q => q.team !== u.team && q !== o && q.tg === u && q.act && !q.act.ph && pd(q, u) < 2)).filter(u => !pray(G, u.x, u.y, o.x, o.y, t => t.tall || t.k !== 'barrel'));
  if (G.bout && by.team) { const p = G.pairs, b = p && p.a === by.src && p.o === o.src && L.find(q => q.src === p.b); if (!b) return; o.folT = G.time + FOLLOW.rest; b.fol = { o, end: G.time + FOLLOW.t + .3 }; return; } // rivals only when two of them have agreed on it (rivals.js)
  o.folT = G.time + (R ? FOLLOW.restR : FOLLOW.rest); const u = L.sort((a, b) => pd(a, o) - pd(b, o))[0]; if (u) u.fol = { o, end: G.time + (R ? FOLLOW.tr : FOLLOW.t) }; else if (G.bout) G.call = { o, by, t: G.time }; }
function followBrain(G, u) { const f = u.fol, o = f.o, I = {}; if (o.hp <= 0 || G.time > f.end) { u.fol = null; return null; } if (!pfree(u)) { if (u.stun > 0 || (u.act && u.act.M.fol)) { if (u.stun > 0) u.fol = null; } return I; }
  u.tg = o; const d = pd(u, o), a = pan(u, o); if (u.md !== undefined || G.lab) doing(u, 'Following up');
  if (u.way === 'range' && !G.bout && d > 2.2 && !(u.cd.shot > 0) && laneOpen(G.units.filter(q => q.team === u.team && q.hp > 0), u, o)) { if (pstart(G, u, 'shot')) { u.act.M = { ...u.act.M, fol: 1, dmg: u.act.M.dmg * 1.3 }; u.fol = null; } return I; }
  if (d < u.E.reach + .55) { if (pstart(G, u, 'heavy')) { u.act.k = 'fin'; u.act.M = { ...PITMOVE.fin, dmg: PITMOVE.fin.dmg * (!u.team && relayOn(G) ? FOLLOW.dmgR : FOLLOW.dmg), fol: 1 }; u.act.t = u.act.d = FOLLOW.wind; u.fol = null; } return I; }
  I.mx = Math.cos(a); I.my = Math.sin(a); u.kx += I.mx * .22; u.ky += I.my * .22; return I; }
// under Relay, the one already on them keeps the job and the rest stand off, ready
const relayRank = u => ({ stand: 0, wait: 1, press: 2, slip: 3, range: 4 }[u.way] ?? 2) + (u.stam < FOLLOW.tired ? 5 : 0) + u.i * .01;
function relayWait(G, u) { const o = u.tg; if (!o || u.team || !relayOn(G) || !u.ai || (u.job && u.job.k !== 'fight') || u.way === 'range' && !G.bout) return null; const lead = G.units.some(q => q !== u && !q.team && q.hp > 0 && q.tg === o && pd(q, o) < 3 && (!q.ai || relayRank(q) < relayRank(u))); if (!lead || G.units.some(q => q.team !== u.team && q.hp > 0 && q.tg === u && pd(q, u) < 2.2)) return null;
  const spare = G.units.find(q => q.team !== u.team && q.hp > 0 && q !== o && pd(q, u) < 5 && !G.units.some(m => m !== u && m.team === u.team && m.hp > 0 && m.tg === q)); if (spare) { u.tg = spare; return null; } // nobody waits while a rival is free to roam
  const d = pd(u, o), a = pan(u, o), I = {}, s = u.A.side || 1, t = d < FOLLOW.wait - .3 ? a + Math.PI + s * .5 : d > FOLLOW.wait + .5 ? a : a + s * 1.5; doing(u, 'Waiting for it'); u.waitT = G.time + .3; I.mx = Math.cos(t) * .8; I.my = Math.sin(t) * .8; return I; }
const pbrainK = pbrain; pbrain = function (G, u, dt) { if (u.fol) { const I = followBrain(G, u); if (I) return I; } if (pfree(u)) { const w = relayWait(G, u); if (w) return w; } return pbrainK(G, u, dt); };

// ---- missions: the people who are not in the fight yet can answer the opening too ----
const boutStepK = boutStep; boutStep = function (G, dt) { if (G.boutP) G.boutP.relay = G.relay; boutStepK(G, dt); const P = G.boutP; if (!P) return;
  // people who fight from range use their hands to get clear, then go back to what they are good at
  for (const q of [...P.units]) if (!q.team && q.way === 'range' && q.job.k === 'fight' && !q.fol && pfree(q) && !P.units.some(f => f.team && pd(f, q) < 2.6)) { const u = q.src; boutOut(G, P, u); u.boutT = G.time + .7; }
  const c = P.call; P.call = null; if (c && c.o.src && alive(c.o.src)) { const f = c.o.src, T = team(G), idle = o => !c.o.folL.some(q => q.src === o) && !o.bout && boutOp(G, o) && !o.orders.some(q => !q.auto) && !o.guard && !o.post && !(o.watch && !o.autoW) && !o.react && !o.wind && !o.melee && !(o.stun > 0) && !(o.press > .5) && G.roe !== 0 && o.stam > 20 && clearHard(G, o, f), rng = o => CLANF[o.cls]?.way === 'range' || o.id === 'plain', far = G.relay ? FOLLOW.freeR : FOLLOW.free;
    const o = T.filter(idle).filter(o => rng(o) ? dist(o, f) < o.atk.range * .95 && dist(o, f) > 1.4 && laneOpen(T, o, f) : dist(o, f) < far).sort((a, b) => dist(a, f) - dist(b, f))[0];
    if (o) { o.folM = { f, end: G.time + 1.5, shot: rng(o) }; o.orders = []; if (o.folM.shot) { const A = { ...o.atk, dmg: o.atk.dmg * 1.25 }; o.face = Math.atan2(f.y - o.y, f.x - o.x); o.stam = Math.max(0, o.stam - A.cost); o.cool = A.cd; o.wind = { t: A.wind * .5, d: A.wind * .5, x: f.x, y: f.y, pt: 1, A }; } } } };
const stepOpK = stepOp; stepOp = function (G, o, dt) { const m = o.folM; if (!m) return stepOpK(G, o, dt); if (!alive(o) || !alive(m.f) || G.time > m.end || o.orders.some(q => !q.auto)) { o.folM = null; return stepOpK(G, o, dt); }
  if (m.shot) return stepOpK(G, o, dt);
  if (o.bout) { const q = G.boutP.map.get(m.f); if (q) o.bout.fol = { o: q, end: G.boutP.time + FOLLOW.t }; o.folM = null; m.f.folBy = { o, t: G.time + 1.4 }; return stepOpK(G, o, dt); }
  physics(G, o, dt); if (o.stun > 0) return; turn(o, Math.atan2(m.f.y - o.y, m.f.x - o.x), 12 * dt); moveTo(G, o, m.f.x, m.f.y, DATA.rules.sprint * 1.15, dt); };
// you should be able to see it from up there: one word over the rival and a beat of stillness
const folShow = (G, u) => { combo(G, 'Follow-up'); G.hs = Math.max(G.hs || 0, .08); G.folW = { x: u.x, y: u.y, t: G.time }; };
const hurtK = hurt; hurt = function (G, u, d, s, h) { if (s?.folM?.shot && s.folM.f === u && d > 1) { s.folM = null; folShow(G, u); } return hurtK(G, u, d, s, h); };
const boutShowK = boutShow; boutShow = function (G, P) { for (const f of P.fx) if (!f.told && f.k === 'combo' && f.s === 'Follow-up' && !f.u?.team) { const q = P.units.find(q => q.team && Math.hypot(q.x - f.x, q.y - f.y) < .3); folShow(G, q?.src || f); } boutShowK(G, P); };
if (typeof window !== 'undefined') Object.assign(window, { CLANF, FIT, FOLLOW, relayOn });
