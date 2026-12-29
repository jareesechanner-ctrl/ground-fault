// BREATH. Powers cost breath, attacking stops it coming back, and running out leaves you Winded until you recover. Cover is the fastest place to do that.
// Anything ordered too early is not lost: the fighter waits for it, holds fire to save breath, and goes the moment they can.
const TIRE = { hold: 1.4, foeHold: 1.1, clear: 40, foeClear: 28, bend: 24, live: 14, bendCd: 5, liveCd: 3, cast: 34, castCd: 6, dash: 22, dashCd: 5, chaosCd: 1 };
const chaos = G => G.preset === 'chaos', gated = q => q && (q.k === 'bend' || q.k === 'dash' || (q.k === 'cast' && !DATA.abil[q.a].thr));
const breathRate = o => DATA.rules.stamRegen * (o.winded > 0 ? (o.hug ? 2.2 : (o.vel || 0) < .4 ? 1 : .6) : o.castLag > 0 ? .55 : o.hug ? 1.55 : (o.vel || 0) < .4 ? 1.25 : .72);
regenStam = function (u, dt) { if (u.stam === undefined) u.stam = 100; if (u.exT > 0) return; u.stam = Math.min(100, u.stam + breathRate(u) * dt); };
const costOf = (k, live) => k === 'bend' ? (live ? TIRE.live : TIRE.bend) : TIRE[k] || 0;
const untilStam = (o, n) => (o.stam ?? 100) >= n ? 0 : (o.exT || 0) + (n - o.stam) / breathRate(o);
const windLeft = o => o.winded > 0 ? Math.max(.1, untilStam(o, TIRE.clear)) : 0;
// seconds until this fighter can use a power. 0 is now
const powerT = (G, o, k, live) => chaos(G) ? (k === 'bend' ? o.bCd || 0 : k === 'dash' ? o.dashCd || 0 : 0) : Math.max(k === 'bend' ? o.bCd || 0 : k === 'cast' ? o.castCd || 0 : o.dashCd || 0, windLeft(o), untilStam(o, costOf(k, live)));
// Wait for a partner still en route. If their order is removed, release the
// surviving bend as a solo action and tell the player instead of deadlocking.
function orderT(G, o, q) {
  const t = powerT(G,o,q.k,q.real);
  if (!q.pair) return t;
  const partner = team(G).find(m => m !== o && m.orders.some(p => p.pair === q.pair));
  if (!partner) return t;
  const p = partner.orders[0];
  if (p?.pair !== q.pair || partner.stun > 0 || partner.vault || partner.lockB) return Math.max(t,.1);
  return Math.max(t,powerT(G,partner,p.k,p.real));
}
const step3 = step; step = function (G, dt) { const was = new Map(), cs = new Map();
  for (const u of [...G.ops, ...G.foes]) { if (u.exT > 0) u.exT = Math.max(0, u.exT - dt); if (!u.team) { if (u.bCd > 0) u.bCd = Math.max(0, u.bCd - dt); if (u.castCd > 0) u.castCd = Math.max(0, u.castCd - dt); } }
  for (const o of team(G)) { const q = o.orders[0]; o.waitT = 0;
    if (q?.pair && !team(G).some(m=>m!==o && m.orders.some(p=>p.pair===q.pair))) {
      delete q.pair;
      G.radio.push({who:o.id,s:'Partner unavailable. Bending solo.',t:G.time});
    }
    if (gated(q)) { const t = orderT(G, o, q); if (t > 0) { o.waitT = t; q.w = 0; o.cool = Math.max(o.cool || 0, .12); q.waited = (q.waited || 0) + dt;
    if (q.waited >= 14 && !q.warned) {
      q.warned = true;
      G.radio.push({ who: o.id, s: 'Still waiting. My order is queued.', t: G.time });
    } } else { q.waited = 0; q.warned = false; if (q.k === 'cast') cs.set(o, q); } } else if (o.winded > 0 && (q?.k === 'atk' || q?.k === 'suppress')) { o.cool = Math.max(o.cool || 0, .12); if (q.cd !== undefined || q.k === 'suppress') q.cd = Math.max(q.cd || 0, .12); } }
  for (const u of [...G.ops, ...G.foes]) was.set(u, [u.stam ?? 100, u.castLag || 0]);
  step3(G, dt);
  for (const [u, [s, lag]] of was) { if (!alive(u)) { u.wnd = 0; continue; } if (s - (u.stam ?? 100) > 2 && !chaos(G)) u.exT = u.team ? TIRE.foeHold : TIRE.hold;
    if (cs.has(u) && u.orders[0] !== cs.get(u) && (u.castLag || 0) > lag) u.castCd = chaos(G) ? 1 : TIRE.castCd;
    if (u.waitT > 0 && u.charge) u.charge = null;
    if (!u.wnd && (u.winded > 0 || (u.stam ?? 100) < 4) && !chaos(G)) { u.wnd = 1; if (!u.team) { G.log.winded = (G.log.winded || 0) + 1; G.sfx?.('empty'); } }
    if (u.wnd) { if ((u.stam ?? 100) >= (u.team ? TIRE.foeClear : TIRE.clear) || chaos(G)) u.wnd = u.winded = 0; else u.winded = Math.max(u.winded || 0, .3); } } };
const execBend0 = execBend; execBend = function (G, o, q) { const r = execBend0(G, o, q); if (r !== false && !o.team && !G.pit) { const live = !!q.real; if (chaos(G)) o.bCd = TIRE.chaosCd; else { o.stam = Math.max(0, o.stam - (costOf('bend', live) - (live ? 8 : 16))); o.bCd = live ? TIRE.liveCd : TIRE.bendCd; } } return r; };
const dash1 = execDash; execDash = function (G, o, x, y) { if (o.team) return dash1(G, o, x, y); if (powerT(G, o, 'dash') > 0) { o.orders.unshift({ k: 'dash', x, y }); return false; } const c0 = o.dashCd || 0, r = dash1(G, o, x, y); if ((o.dashCd || 0) > c0) { o.dashCd = TIRE.dashCd; o.stam = Math.max(0, o.stam - (TIRE.dash - 18)); } return r; };
// a dash can be queued while it is still recovering, the same as everything else
orderDash = function (G, o, x, y) { if (!G || !o || !alive(o) || o.id === 'plain') return false; o.orders.push({ k: 'dash', x: clamp(x, .2, G.w - .2), y: clamp(y, .2, G.h - .2) }); return true; };
// two people bending together wait for each other
const dual0 = orderDualBend; orderDualBend = function (G, o, pts, pace) { const n = new Map(team(G).map(m => [m, m.orders.length])), r = dual0(G, o, pts, pace); if (r) { const L = team(G).filter(m => m.orders.length > n.get(m) && m.orders[m.orders.length - 1].k === 'bend'); if (L.length === 2) { const id = G.pairN = Math.max(G.pairN || 0, ...G.ops.flatMap(u => u.orders.map(q => q.pair || 0))) + 1; for (const m of L) m.orders[m.orders.length - 1].pair = id; } } return r; };
// words and numbers for the screen
const secs = t => t > 0 ? Math.ceil(t) + 's' : '', waitWord = (o, t) => o.winded > 0 ? 'Winded ' + secs(t) : secs(t);
if (typeof window !== 'undefined') Object.assign(window, { costOf, secs, waitWord, TIRE, powerT, windLeft, orderT, orderDash, orderDualBend, execBend, execDash });
