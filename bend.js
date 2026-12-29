// BEND. Freeform environmental source-grab & drag bending, plus Pit: Commander Arena mode (4v4, 2v2, FFA).
const BEND_BRAZIERS = [[5, 2], [16, 2], [5, 19], [16, 19]];
const BEND_EL_LABEL = { fire: 'Fire', water: 'Water', earth: 'Earth', air: 'Air' };
const FAC_COL = ['#5fe0b8', '#ff5a79', '#ffc04a', '#a77bff'];

function tagRival(f, fac, idx = 0) {
  const pool = typeof RIVAL_CAST !== 'undefined' ? RIVAL_CAST[f.kind] : null;
  const pick = pool?.[idx % pool.length];
  f.col = FAC_COL[fac] || '#ff5a79';
  f.faction = fac;
  if (pick) { f.call = pick.call; f.tag = pick.tag; }
  else f.call = f.call || f.name;
}

function spawnEndlessWave(G, wave) {
  const ring = [[5.5, 3.2], [16.5, 3.2], [4.2, 11.5], [17.8, 11.5], [11, 2.8], [8.5, 4.5], [13.5, 4.5]];
  const pool = ['8', '7', '6', '5'];
  const count = Math.min(6, 3 + Math.floor((wave - 1) / 2));
  const bossWave = wave >= 3 && wave % 3 === 0;
  for (let i = 0; i < count; i++) {
    const isBoss = bossWave && i === 0;
    const k = isBoss ? '4' : pool[(wave + i) % pool.length];
    const [x, y] = ring[(wave + i) % ring.length];
    spawnFoe(G, k, x, y);
    const f = G.foes[G.foes.length - 1];
    const scale = 1 + (wave - 1) * .14;
    Object.assign(f, {
      aware: 1, state: 'fight', seen: 1, met: true,
      cool: Math.max(.45, .95 - wave * .04), powT: Math.max(2.2, 4.2 - wave * .15),
      bendCd: Math.max(.9, 1.8 - wave * .08)
    });
    tagRival(f, 1, wave + i);
    if (isBoss) { f.call = `W${wave} Boss`; f.el = 'fire'; }
    f.max = f.hp = Math.round(f.hp * scale);
    f.dmg = Math.round((f.dmg || 20) * (1 + (wave - 1) * .08));
    fxp(G, 'burst', x, y, { life: .6 });
  }
}

function advanceEndlessWave(G) {
  if (!G.endless) return false;
  G.wave = (G.wave || 1) + 1;
  G.bestWave = Math.max(G.bestWave || 1, G.wave);
  G.foes = G.foes.filter(f => alive(f));
  G.lastBlow = 0;
  for (const o of team(G)) {
    o.hp = Math.min(o.max, Math.round(o.hp + o.max * .35));
    o.chi = Math.min(6, (o.chi || 0) + 2);
    if (o.id === 'earth') o.discs = Math.min(8, (o.discs || 0) + 3);
    o.stam = 100; o.dashCd = 0;
    fxp(G, 'chips', o.x, o.y, { life: .6 });
  }
  const mods = ['none', 'surge', 'tide', 'squall', 'blackout'];
  G.mod = G.wave >= 2 ? mods[G.wave % mods.length] : 'none';
  spawnEndlessWave(G, G.wave);
  const lead = team(G)[0] || G.ops[0];
  const bossTag = G.wave % 3 === 0 ? ' Champion incoming!' : '';
  if (lead) G.radio.push({ who: lead.id, s: `Wave ${G.wave} entering the pit!${bossTag}`, t: G.time });
  G.artCam = { name: `Wave ${G.wave}`, el: lead?.id || 'fire', x: 11, y: 11, big: G.wave % 3 === 0 ? 1 : 0, t: 1.3, max: 1.3 };
  G.sfx?.('open');
  return true;
}

function pitSetup(G, pick = 0) {
  G.pitCmd = true;
  let matchup = pick;
  let preset = 'standard';
  if (pick === 3) { matchup = 0; preset = 'hazard'; }
  else if (pick === 4) { matchup = 2; preset = 'sudden'; }
  else if (pick === 5) { matchup = 0; preset = 'chaos'; }
  else if (pick === 6) { matchup = 0; preset = 'endless'; G.endless = true; G.wave = 1; G.bestWave = 1; }
  G.matchup = matchup;
  G.preset = preset;
  G.ffa = matchup === 2;
  G.foes = [];
  G.streams = [];
  if (preset === 'sudden') G.suddenDeath = true;
  if (preset === 'chaos') G.freeBend = true;
  for (const t of G.t) t.seen = t.known = true;
  // Light perimeter braziers on the timber decks so live fire is always ready to pull or curve
  for (const [bx, by] of BEND_BRAZIERS) {
    const t = at(G, bx, by);
    if (t && !t.wall) { t.fuel = Math.max(t.fuel || 0, 45); t.fire = 14; t.scorch = 1; }
  }
  if (preset === 'hazard') {
    const extra = [[8, 7], [13, 7], [8, 16], [13, 16]];
    for (const [bx, by] of extra) {
      const t = at(G, bx, by);
      if (t && !t.wall) { t.fuel = 50; t.fire = 18; t.scorch = 1; }
    }
    for (let x = 6; x <= 15; x++) {
      const t1 = at(G, x, 6), t2 = at(G, x, 17);
      if (t1 && !t1.wall) t1.water = 1;
      if (t2 && !t2.wall) t2.water = 1;
    }
    for (const t of G.t) {
      if (t.floor === 'grate') { t.live = 25; t.water = 1; }
    }
  }
  if (matchup === 0) {
    // 4v4 Squad War or Endless Gauntlet
    const xs = [7.5, 9.8, 12.2, 14.5];
    G.ops.forEach((o, i) => {
      o.x = xs[i]; o.y = 20.5; o.face = -Math.PI / 2;
      o.chi = preset === 'chaos' ? 99 : Math.max(o.chi || 3, 4); o.faction = 0; o.lvl = Math.max(o.lvl || 1, 2);
      if (preset === 'chaos') o.discs = 10;
    });
    if (G.endless) {
      spawnEndlessWave(G, 1);
    } else {
      const keys = ['8', '7', '6', '5'], fxs = [5.5, 9.5, 12.5, 16.5];
      keys.forEach((k, i) => {
        spawnFoe(G, k, fxs[i], 3.5);
        const f = G.foes[G.foes.length - 1];
        Object.assign(f, { aware: 1, state: 'fight', seen: 1, met: true, cool: .9 + i * .2, powT: 4 + i * 1.4, bendCd: 1.5 + i * .6 });
        tagRival(f, 1, i);
        f.max = f.hp *= (preset === 'sudden' ? .85 : 1.15);
      });
    }
  } else if (matchup === 1) {
    // 2v2 Elemental Duo (Fuse Fire + Dov Water)
    const duo = G.ops.filter(o => o.id === 'fire' || o.id === 'water');
    G.ops = duo.length >= 2 ? duo : G.ops.slice(0, 2);
    G.ops.forEach((o, i) => {
      o.x = 9.5 + i * 3; o.y = 20.5; o.face = -Math.PI / 2;
      o.chi = Math.max(o.chi || 3, 5); o.faction = 0; o.max = o.hp = Math.round(o.max * 1.2); o.lvl = Math.max(o.lvl || 1, 2);
    });
    [['8', 8.5, 3.5], ['7', 13.5, 3.5]].forEach(([k, x, y], i) => {
      spawnFoe(G, k, x, y);
      const f = G.foes[G.foes.length - 1];
      Object.assign(f, { aware: 1, state: 'fight', seen: 1, met: true, cool: .9 + i * .3, powT: 4 + i * 1.6, bendCd: 1.6 + i * .7 });
      tagRival(f, 1, i);
      f.max = f.hp *= 1.25;
    });
  } else {
    // All For Yourself (1v1v1v1 FFA)
    const hero = G.ops.find(o => o.id === 'air') || G.ops[0];
    G.ops = [hero];
    Object.assign(hero, { x: 11, y: 20.5, face: -Math.PI / 2, chi: preset === 'chaos' ? 99 : 6, faction: 0, lvl: 2 });
    hero.max = hero.hp = Math.round(hero.max * (preset === 'sudden' ? .85 : 1.45));
    [['8', 4.5, 4.5, 1], ['7', 17.5, 4.5, 2], ['6', 11, 6.2, 3]].forEach(([k, x, y, fac], i) => {
      spawnFoe(G, k, x, y);
      const f = G.foes[G.foes.length - 1];
      Object.assign(f, { aware: 1, state: 'fight', seen: 1, met: true, cool: .8 + i * .25, powT: 3.5 + i * 1.2, bendCd: 1.4 + i * .6 });
      tagRival(f, fac, i);
      f.max = f.hp *= (preset === 'sudden' ? .85 : 1.25);
    });
  }
  if (typeof see === 'function') see(G);
  G.dirty = G.bpDirty = true;
}

function stepPit(G, dt) {
  if (!G.pitCmd || G.over) return;
  if (G.preset === 'chaos') {
    for (const o of [...team(G), ...hostile(G)]) {
      o.chi = 99;
      if (o.discs !== undefined) o.discs = 10;
      o.stam = 100;
      o.cool = Math.min(o.cool, .18);
    }
  }
  G.pitRegenT = (G.pitRegenT || 0) + dt;
  if (G.pitRegenT >= (G.preset === 'hazard' ? 3.5 : 6)) {
    G.pitRegenT = 0;
    for (const o of team(G)) {
      if (o.chi < 4) o.chi++;
      if (o.id === 'earth' && o.discs < 5) o.discs++;
    }
    for (const [bx, by] of BEND_BRAZIERS) {
      const t = at(G, bx, by);
      if (t && !t.wall && t.fire <= 0 && t.water <= .2 && !t.ice) {
        t.fuel = Math.max(t.fuel || 0, 30);
        t.fire = 10;
        fxp(G, 'burst', bx + .5, by + .5, { life: .4 });
      }
    }
    if (G.preset === 'hazard') {
      const hz = [[8, 7], [13, 7], [8, 16], [13, 16]];
      for (const [bx, by] of hz) {
        const t = at(G, bx, by);
        if (t && !t.wall && t.fire <= 0) { t.fuel = 30; t.fire = 10; fxp(G, 'burst', bx + .5, by + .5, { life: .4 }); }
      }
      for (const t of G.t) {
        if (t.floor === 'grate' && G.rnd() < .3) { t.live = 5; t.water = 1; fxp(G, 'zap', t.x + .5, t.y + .5); }
      }
    }
  }
  if (G.ffa) {
    for (const f of hostile(G)) { f.seen = 1; f.aware = 1; f.ghost = { x: f.x, y: f.y, t: G.time }; }
  }
}

function resamplePath(pts, stepDist = .5, maxLen = 8.5) {
  if (!pts || !pts.length) return [];
  const out = [[pts[0][0], pts[0][1]]];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    let cur = out[out.length - 1];
    const b = pts[i];
    let dx = b[0] - cur[0], dy = b[1] - cur[1], d = Math.hypot(dx, dy);
    while (d >= stepDist && total + stepDist <= maxLen) {
      const nx = cur[0] + dx / d * stepDist, ny = cur[1] + dy / d * stepDist;
      cur = [nx, ny];
      out.push(cur);
      total += stepDist;
      dx = b[0] - nx; dy = b[1] - ny; d = Math.hypot(dx, dy);
      if (out.length >= 22) return out;
    }
  }
  const tail = pts[pts.length - 1], last = out[out.length - 1];
  const dTail = Math.hypot(tail[0] - last[0], tail[1] - last[1]);
  if (dTail > .15 && total < maxLen) {
    const k = Math.min(1, (maxLen - total) / dTail);
    out.push([last[0] + (tail[0] - last[0]) * k, last[1] + (tail[1] - last[1]) * k]);
  }
  if (out.length === 1) out.push([out[0][0] + .05, out[0][1]]);
  return out;
}

function findBendSource(G, o, sx, sy) {
  const myEl = o?.el || o?.id;
  if (!G || !o || myEl === 'plain') return null;
  const free = !!G.m?.freeBend || !!G.freeBend;
  const cand = { fire: null, water: null, earth: null, air: null };
  const put = (el, score, data) => {
    if (!free && el !== myEl) return;
    if (el === myEl) score += .35;
    if (!cand[el] || score > cand[el].score) cand[el] = { el, score, ...data };
  };

  // Check active shots for air redirection
  for (const s of G.shots || []) {
    const d = Math.hypot(s.x - sx, s.y - sy);
    if (d < 1.65) put('air', 4.2 - d * .45, { real: true, power: 1.35, hasShot: true, label: 'Incoming Shot', sx: s.x, sy: s.y });
  }

  // Check active other-element streams for live mid-air fusion
  for (const S of G.streams || []) {
    if (S.el === myEl && !free) continue;
    for (const p of S.pts || []) {
      const d = Math.hypot(p[0] - sx, p[1] - sy);
      if (d < 1.45) put(myEl, 3.35 - d * .4, { real: true, power: 1.3, label: `Fuse ${BEND_EL_LABEL[S.el] || 'Stream'}`, sx: p[0], sy: p[1], crossEl: S.el });
    }
  }

  around(G, sx, sy, 1.35, t => {
    if (!t || (!t.seen && !t.known && !G.pitCmd && !o.team)) return;
    const d = Math.hypot(t.x + .5 - sx, t.y + .5 - sy);
    const prox = 1.4 - d * .45;
    if (t.fire > 0) put('fire', 3.1 + prox, { real: true, power: 1.2 + Math.min(.6, t.fire * .06), label: 'Live Fire', sx: t.x + .5, sy: t.y + .5 });
    else if (t.lava > 0) put('fire', 3.0 + prox, { real: true, power: 1.45, label: 'Magma Pool', sx: t.x + .5, sy: t.y + .5 });
    else if (t.obj === 'brazier') put('fire', 2.9 + prox, { real: true, power: 1.35, label: 'Brazier', sx: t.x + .5, sy: t.y + .5 });
    else if (t.obj === 'drum') put('fire', 2.4 + prox, { real: true, power: 1.3, label: 'Fuel Drum', sx: t.x + .5, sy: t.y + .5 });

    if (t.floor === 'deep') put('water', 3.1 + prox, { real: true, deep: true, power: 1.65, label: 'Deep Water', sx: t.x + .5, sy: t.y + .5 });
    else if (t.ice > 0) put('water', 2.7 + prox, { real: true, hasIce: true, power: 1.25, label: 'Ice Sheet', sx: t.x + .5, sy: t.y + .5 });
    else if (t.water > .15) put('water', 2.6 + prox, { real: true, power: 1.2, label: 'Water Pool', sx: t.x + .5, sy: t.y + .5 });

    if (t.smoke > .2 || t.steam > .2) put('air', 2.5 + prox, { real: true, hasGas: true, power: 1.25, label: t.steam > t.smoke ? 'Steam Cloud' : 'Smoke Cloud', sx: t.x + .5, sy: t.y + .5 });

    if (t.stone > 0) put('earth', 2.8 + prox, { real: true, hasCover: true, power: 1.45, label: 'Stone Slab', sx: t.x + .5, sy: t.y + .5 });
    else if (t.obj === 'rock') put('earth', 3.1 + prox, { real: true, hasCover: true, rock: true, power: 1.5, label: 'Boulder', sx: t.x + .5, sy: t.y + .5 });
    else if (t.obj === 'planter') put('earth', 2.6 + prox, { real: true, hasCover: true, power: 1.3, label: 'Planter Soil', sx: t.x + .5, sy: t.y + .5 });
    else if (t.obj === 'crate' || t.obj === 'bench') put('earth', 2.2 + prox, { real: true, hasCover: true, power: 1.25, label: 'Cover Slab', sx: t.x + .5, sy: t.y + .5 });
    else if (t.wall === 'drywall' || t.wall === 'concrete') put('earth', 2.1 + prox, { real: true, hasCover: true, power: 1.3, label: 'Wall Stone', sx: t.x + .5, sy: t.y + .5 });
    else if (t.rubble || t.crater) put('earth', 2.0 + prox, { real: true, hasCover: true, power: 1.2, label: 'Rubble', sx: t.x + .5, sy: t.y + .5 });
    else if (earthy(t)) put('earth', 1.2 + prox * .6, { real: true, power: 1.0, label: 'Earth Ground', sx: t.x + .5, sy: t.y + .5 });
  });

  const best = Object.values(cand).filter(Boolean).sort((a, b) => b.score - a.score)[0];
  if (best) return best;

  const p = o.team ? o : planPos(o);
  const tHere = at(G, sx, sy);
  if (myEl === 'earth') {
    if (earthy(tHere) || earthy(at(G, p.x, p.y))) return { el: 'earth', real: true, power: 1, label: 'Earth Ground', sx, sy };
    if ((o.discs || 0) > 0) return { el: 'earth', real: false, power: .95, label: 'Stone Disc', sx, sy };
    return { el: 'earth', real: false, blocked: true, power: 0, label: 'Needs Earth or Disc', sx, sy };
  }
  const hasChi = o.team ? o.stam >= 20 : (o.chi || 0) > 0;
  return { el: myEl, real: false, blocked: !hasChi && !free, power: 1.0, label: `${BEND_EL_LABEL[myEl] || 'Element'} (Canister)`, sx, sy };
}

function classifyBend(G, o, src, pts) {
  if (!src || !pts || pts.length < 1) return { el: o?.id || 'air', sub: 'wind_stream', tag: 'Wind Stream', pts: pts || [] };
  const el = src.el;
  const maxLen = (G.m?.freeBend || G.freeBend) ? 9.5 : 7.2;
  const clean = resamplePath(pts, .5, maxLen);
  let len = 0;
  for (let i = 1; i < clean.length; i++) len += Math.hypot(clean[i][0] - clean[i - 1][0], clean[i][1] - clean[i - 1][1]);
  const a0 = clean[0], aN = clean[clean.length - 1];
  const chord = Math.hypot(aN[0] - a0[0], aN[1] - a0[1]);
  const curve = chord > .35 ? (len / chord) - 1 : 0;
  const barrier = curve > .26 && len >= 1.4;
  const startFoe = [...hostile(G), ...(G.ffa ? team(G) : [])].find(u => u !== o && alive(u) && (u.seen > .3 || G.pitCmd) && Math.hypot(u.x - a0[0], u.y - a0[1]) < 1.55);

  if (el === 'fire') {
    if (src.real && at(G, a0[0], a0[1]).fire > 0 && len < 2.0) {
      return { el, sub: 'pull_out', tag: 'Pull & Extinguish Fire', pts: clean };
    }
    if (barrier) return { el, sub: 'flame_wall', barrier: true, tag: 'Sustained Flame Barrier', pts: clean };
    return { el, sub: 'flame_whip', tag: src.real ? 'Bend Live Fire' : 'Flame Ribbon', pts: clean };
  }
  if (el === 'water') {
    if (startFoe && len >= 1.3) return { el, sub: 'whip_pull', tag: 'Water Whip · Yank', pts: clean };
    if ((src.hasIce || curve > .18) && len >= 1.4) return { el, sub: 'ice_wall', barrier: true, tag: 'Sculpt Ice Wall', pts: clean };
    return { el, sub: 'tidal_surge', tag: src.deep ? 'Tidal Basin Surge' : 'Water Surge', pts: clean };
  }
  if (el === 'earth') {
    if (src.rock && len >= 1.2) return { el, sub: 'boulder', tag: 'Roll the Boulder', pts: clean };
    if (src.hasCover && len >= 1.5 && curve <= .18) return { el, sub: 'boulder', tag: 'Rip & Hurl Stone', pts: clean };
    if (curve > .18 && len >= 1.4) return { el, sub: 'rock_wall', barrier: true, tag: 'Raise Stone Cover', pts: clean };
    return { el, sub: 'rock_wave', tag: 'Seismic Rock Wave', pts: clean };
  }
  // air
  const catchShot = src.hasShot || (G.shots || []).some(s => clean.some(p => Math.hypot(s.x - p[0], s.y - p[1]) < 1.65));
  if (catchShot) return { el, sub: 'deflect', barrier: barrier, tag: 'Redirect Projectiles', pts: clean };
  if (barrier) return { el, sub: 'wind_barrier', barrier: true, tag: 'Sustained Wind Curtain', pts: clean };
  if (src.hasGas) return { el, sub: 'pull_cloud', tag: 'Sweep Smoke / Steam', pts: clean };
  return { el, sub: 'wind_stream', tag: 'Wind Corridor', pts: clean };
}

function orderBend(G, o, rawPts, pace) {
  if (!G || !o || !alive(o) || !rawPts || rawPts.length < 2) return false;
  const src = findBendSource(G, o, rawPts[0][0], rawPts[0][1]);
  if (!src || src.blocked) return false;
  const info = classifyBend(G, o, src, rawPts);
  const p = planPos(o), anchor = info.pts[0];
  const maxReach = (G.m?.freeBend || G.freeBend) ? 8.5 : 6.8;
  if (dist(p, { x: anchor[0], y: anchor[1] }) > maxReach) {
    if (!goFor(G, o, anchor[0], anchor[1], maxReach * .85, pace)) return false;
  }
  o.orders.push({ k: 'bend', el: info.el, sub: info.sub, barrier: !!info.barrier, tag: info.tag, pts: info.pts, real: !!src.real, power: src.power || 1, x: anchor[0], y: anchor[1] });
  return true;
}

function orderDualBend(G, o, rawPts, pace) {
  if (!orderBend(G, o, rawPts, pace)) return false;
  const last = o.orders[o.orders.length - 1];
  if (!last || last.k !== 'bend' || !last.pts?.length) return true;
  const tail = last.pts[last.pts.length - 1];
  const midPt = last.pts[Math.floor(last.pts.length / 2)] || tail;
  const mates = team(G).filter(m => m !== o && m.id !== o.id && m.id !== 'plain' && !m.cold && ((m.chi || 0) > 0 || G.m?.freeBend || G.freeBend));
  const prio = { fire: ['air', 'water', 'earth'], water: ['fire', 'air', 'earth'], earth: ['fire', 'air', 'water'], air: ['fire', 'water', 'earth'] }[last.el] || [];
  let partner = null;
  for (const id of prio) { partner = mates.find(m => m.id === id); if (partner) break; }
  if (!partner) return true;
  const mp = planPos(partner);
  const a = Math.atan2(tail[1] - mp.y, tail[0] - mp.x);
  const startPt = [clamp(mp.x + Math.cos(a) * .9, .3, G.w - .3), clamp(mp.y + Math.sin(a) * .9, .3, G.h - .3)];
  const partnerPts = resamplePath([startPt, [midPt[0], midPt[1]], [tail[0], tail[1]]], .5, 8.5);
  const sub = { air: 'wind_stream', fire: 'flame_whip', water: 'tidal_surge', earth: 'rock_wave' }[partner.id];
  const pMax = (G.m?.freeBend || G.freeBend) ? 8.5 : 6.8;
  if (dist(mp, { x: startPt[0], y: startPt[1] }) > pMax) goFor(G, partner, startPt[0], startPt[1], pMax * .85, pace);
  partner.orders.push({ k: 'bend', el: partner.id, sub, tag: `Combo with ${o.call}`, pts: partnerPts, real: !!(G.m?.freeBend || G.freeBend), power: 1.2, x: startPt[0], y: startPt[1] });
  addSynergy(G, 14);
  return true;
}

function orderDash(G, o, x, y) {
  if (!G || !o || !alive(o) || o.id === 'plain') return false;
  if ((o.dashCd || 0) > 0 || (o.stam ?? 100) < 18) return false;
  o.orders.push({ k: 'dash', x: clamp(x, .2, G.w - .2), y: clamp(y, .2, G.h - .2) });
  return true;
}

function execDash(G, o, tx, ty) {
  if (!G || !o || !alive(o) || (o.dashCd || 0) > 0 || (o.stam ?? 100) < 18) return false;
  const el = o.el || o.id;
  const a = Math.atan2(ty - o.y, tx - o.x);
  const maxD = clamp(Math.hypot(tx - o.x, ty - o.y), 1.4, el === 'air' ? 4.4 : 3.6);
  let lx = o.x, ly = o.y;
  const steps = Math.ceil(maxD / .25);
  for (let i = 1; i <= steps; i++) {
    const nx = clamp(o.x + Math.cos(a) * (maxD * i / steps), .2, G.w - .2);
    const ny = clamp(o.y + Math.sin(a) * (maxD * i / steps), .2, G.h - .2);
    const t = at(G, nx, ny);
    if (t.wall && t.wall !== 'glass') break;
    if (t.door && !t.open) break;
    if (t.floor === 'deep' && el !== 'air' && i === steps) break;
    if (!solid(t) && t.floor !== 'deep') { lx = nx; ly = ny; }
    else if (el === 'air' && (low(t) || t.floor === 'deep')) { continue; }
    else if (t.wall === 'glass') { smash(G, t, a, o); lx = nx; ly = ny; }
    else break;
  }
  const moved = Math.hypot(lx - o.x, ly - o.y);
  if (moved < .45) return false;
  const sx = o.x, sy = o.y;
  o.vault = { t: 0, d: clamp(moved / 13, .16, .36), x0: sx, y0: sy, x1: lx, y1: ly, fast: 1, tile: at(G, lx, ly) }; o.hd = o.face = o.go = a; o.dodge = .42; o.strike = .38;
  o.stam = Math.max(0, o.stam - 18); o.dashCd = 4.5; o.path = null;
  if (o.team === 0) G.log.bends = (G.log.bends || 0) + 1;
  if (el === 'fire') {
    for (let i = 0; i < 4; i++) {
      const rx = sx + (lx - sx) * (i / 4), ry = sy + (ly - sy) * (i / 4);
      const rt = at(G, rx, ry);
      if (!rt.wall && rt.floor !== 'deep') ignite(G, rt, 3.2);
      fxp(G, 'burst', rx, ry, { life: .35 });
    }
    for (const f of hostile(G)) if (dist(f, { x: lx, y: ly }) < 1.8) { heat(G, f, 1, o); shove(f, a, 1.4); hurt(G, f, 14, o, 'fire'); }
  } else if (el === 'water') {
    o.burn = 0;
    for (const t of reach(G, lx, ly, 1.5)) if (t.floor !== 'deep') { if (t.fire > 0) { t.fire = 0; t.steam = 1.2; } else t.water = Math.max(t.water, .8); }
    for (const f of hostile(G)) if (dist(f, { x: lx, y: ly }) < 1.9) { chill(G, f, 1, o); shove(f, a, 1.3); }
    fxp(G, 'wave', sx, sy, { life: .45, x2: lx, y2: ly });
  } else if (el === 'earth') {
    for (const f of hostile(G)) if (dist(f, { x: lx, y: ly }) < 2.1) { stun(f, 1.25); shove(f, Math.atan2(f.y - ly, f.x - lx), 1.6); hurt(G, f, 18, o, 'slam'); }
    fxp(G, 'spikes', lx, ly, { life: .65, a });
    decal(G, 'crack', lx, ly, a, 1.1);
  } else {
    bendRedirectShots(G, o, [[sx, sy], [lx, ly]], 1.8);
    for (const f of hostile(G)) if (dist(f, { x: lx, y: ly }) < 1.9) { shove(f, Math.atan2(f.y - ly, f.x - lx), 2.1); stun(f, .7); }
    fxp(G, 'wind', sx, sy, { a, life: .45, r: moved + .8 });
  }
  G.sfx?.(el === 'earth' ? 'bulwark' : el === 'fire' ? 'fireline' : el === 'water' ? 'flood' : 'blast');
  noise(G, lx, ly, 5);
  return true;
}

function fuseStreams(G, S1, S2, x, y, a) {
  if (!S1 || !S2 || S1 === S2 || S1.el === S2.el) return false;
  S1.fused ??= new Set(); S2.fused ??= new Set();
  if (S1.fused.has(S2) || S2.fused.has(S1)) return false;
  S1.fused.add(S2); S2.fused.add(S1);
  const pair = [S1.el, S2.el].sort().join('+');
  const src = S1.src || S2.src;
  const fac = S1.faction ?? 0;
  if (pair === 'air+fire') {
    vortex(G, 'fire', x, y, a, 2.8, 1.15);
    fxp(G, 'boom', x, y, { life: .6 });
  } else if (pair === 'air+water') {
    vortex(G, 'ice', x, y, a, 2.8, 1.15);
    fxp(G, 'crystal', x, y, { life: .9, r: 1.5 });
  } else if (pair === 'fire+water') {
    scald(G, x, y, src);
  } else if (pair === 'earth+fire') {
    const c = at(G, x, y);
    if (typeof magma === 'function' && !c.wall && c.floor !== 'deep') magma(G, c, src);
    burstFire(G, x, y, 1.7, 28, src);
    combo(G, 'Magma floor');
  } else if (pair === 'air+earth') {
    for (let i = 0; i < 6; i++) {
      const q = a + (i - 2.5) * .22;
      G.shots.push({
        x: x + Math.cos(q) * .25, y: y + Math.sin(q) * .25,
        vx: Math.cos(q) * 14, vy: Math.sin(q) * 14,
        d: 6.2, R: 6.2, id: G.rnd() * 99, dmg: 22, k: 'shrap',
        src, team: src?.team ?? 0, faction: fac, hitU: new Set(), a: q
      });
    }
    fxp(G, 'rock', x, y, { life: .65, a });
    combo(G, 'Stone shrapnel');
  } else if (pair === 'earth+water') {
    mudslide(G, x, y);
  }
  addSynergy(G, 18);
  G.hs = Math.max(G.hs || 0, .04);
  if (src?.team === 1 && typeof rivalBark === 'function') rivalBark(G, src, 'taunt', 5);
  return true;
}

function barrierIntercept(G, S) {
  if (!S.barrier || !S.pts?.length) return;
  if (S.el === 'air') {
    bendRedirectShots(G, S.src, S.pts, 1.25);
    return;
  }
  const fac = S.faction ?? 0;
  for (const s of G.shots || []) {
    if (s.dead || (s.faction ?? s.team) === fac) continue;
    const hit = S.pts.some(p => Math.hypot(s.x - p[0], s.y - p[1]) < .92);
    if (!hit) continue;
    if (S.el === 'water') {
      s.dead = 1;
      fxp(G, s.k === 'flame' ? 'steamy' : 'chips', s.x, s.y, { life: .35 });
    } else if (S.el === 'earth') {
      s.dead = 1;
      fxp(G, 'rock', s.x, s.y, { life: .35, a: s.a + Math.PI });
    } else if (S.el === 'fire' && (s.k === 'ice' || s.k === 'bullet' || s.k === 'gust')) {
      s.dead = 1;
      fxp(G, s.k === 'ice' ? 'steamy' : 'burst', s.x, s.y, { life: .35 });
    }
  }
}

function execBend(G, o, q) {
  const myEl = o.el || o.id;
  const pts = q.pts && q.pts.length >= 2 ? q.pts : [[q.x, q.y], [q.x + Math.cos(o.face) * 2, q.y + Math.sin(o.face) * 2]];
  const liveSrc = findBendSource(G, o, pts[0][0], pts[0][1]);
  const el = q.el || liveSrc?.el || myEl;
  const real = !!(liveSrc?.real || q.real);
  const free = !!G.m?.freeBend || !!G.freeBend || !!o.team;
  if (!real && !free) {
    if (el === 'earth') {
      if ((o.discs || 0) > 0) o.discs--;
      else { say(G, 'empty', o.id, 3); return false; }
    } else if ((o.chi || 0) > 0) {
      o.chi--; o.castLag = 1.6;
    } else {
      say(G, 'empty', o.id, 3); return false;
    }
  }
  o.stam = Math.max(0, (o.stam ?? 100) - (real ? 8 : 16));
  o.strike = .42;
  o.combo = (o.combo | 0) + 1;
  if (!o.team) G.log.bends = (G.log.bends || 0) + 1;

  const power = (liveSrc?.power || q.power || 1) * (myEl === el ? 1.15 : 1.0) * (o.team ? .88 : 1);
  const speed = { fire: 12.5, water: q.sub === 'whip_pull' ? 16 : 13, earth: 11, air: 17 }[el] || 13;

  // Immediate pull-off source manipulation at stroke start!
  let pulledFire = 0;
  const pulledTiles = new Set();
  if (el === 'fire' && real) {
    for (const t of reach(G, pts[0][0], pts[0][1], 1.25)) {
      if (t.fire > 0) { t.fire = 0; pulledFire++; pulledTiles.add(t.y * G.w + t.x); }
    }
    const friends = o.team ? hostile(G).filter(u => (u.faction ?? 1) === (o.faction ?? 1)) : team(G);
    for (const u of friends) if (u.burn > 0 && Math.hypot(u.x - pts[0][0], u.y - pts[0][1]) < 1.8) u.burn = 0;
    if (!o.team && pulledFire > 0) G.log.snuffs = (G.log.snuffs || 0) + pulledFire;
  }
  if (el === 'fire' && q.sub === 'pull_out') {
    fxp(G, 'vac', pts[0][0], pts[0][1], { life: .5 });
    G.sfx?.('vacuum');
    return true;
  }

  // Earth boulder rip at source -> break/chip source & launch heavy boulder shots along final direction
  if (el === 'earth' && q.sub === 'boulder') {
    const t0 = at(G, pts[0][0], pts[0][1]);
    if (t0.stone > 0) { t0.stone = 0; t0.hp = undefined; t0.rubble = 1; G.dirty = true; }
    else if (t0.obj === 'rock') { rollRock(G, t0, Math.atan2(pts[pts.length - 1][1] - pts[0][1], pts[pts.length - 1][0] - pts[0][0]), o); return true; }
    else if (t0.obj === 'crate' || t0.obj === 'bench' || t0.obj === 'planter') chipCover(G, t0, 2, Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]));
    else if (t0.rubble) t0.rubble = 0;
    const tail = pts[pts.length - 1], prev = pts[pts.length - 2];
    const dir = Math.atan2(tail[1] - prev[1], tail[0] - prev[0]);
    for (const off of [-.14, 0, .14]) {
      const a = dir + off;
      G.shots.push({
        x: pts[0][0], y: pts[0][1], vx: Math.cos(a) * 14.5, vy: Math.sin(a) * 14.5,
        d: 8.5, R: 8.5, id: G.rnd() * 99, dmg: off ? 26 : 44, k: off ? 'shrap' : 'disc',
        src: o, team: o.team, faction: o.faction ?? 0, hitU: new Set(), a
      });
    }
    fxp(G, 'rock', pts[0][0], pts[0][1], { life: .55, a: dir });
    G.sfx?.('breach');
    noise(G, pts[0][0], pts[0][1], 7);
    return true;
  }

  // Air instantaneous deflection around stroke start + active stream ribbon
  if (el === 'air') {
    bendRedirectShots(G, o, pts, 1.75);
  }

  const isBarrier = !!(q.barrier || q.sub === 'ice_wall' || q.sub === 'rock_wall' || q.sub === 'flame_wall' || q.sub === 'wind_barrier');
  const stream = {
    el, sub: q.sub, barrier: isBarrier, pts, idx: 0, segT: 0, speed, power: power + pulledFire * .15,
    src: o, team: o.team, faction: o.faction ?? 0,
    hitU: new Set(), tiles: pulledTiles, t: 0, life: isBarrier ? 2.8 : 1.75
  };
  (G.streams ??= []).push(stream);
  G.sfx?.({ fire: 'fireline', water: q.sub === 'ice_wall' ? 'freeze' : 'flood', earth: 'bulwark', air: 'blast' }[el]);
  noise(G, pts[0][0], pts[0][1], 5.5);
  return true;
}

function bendRedirectShots(G, o, pts, rad = 1.6) {
  let caught = 0;
  for (const s of G.shots || []) {
    if (s.bentBy === o && s.bentT && G.time - s.bentT < .35) continue;
    let bi = -1, bd = rad;
    for (let i = 0; i < pts.length; i++) {
      const d = Math.hypot(s.x - pts[i][0], s.y - pts[i][1]);
      if (d < bd) { bd = d; bi = i; }
    }
    if (bi < 0) continue;
    const p0 = pts[Math.min(bi, pts.length - 2)], p1 = pts[Math.min(bi + 1, pts.length - 1)];
    const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    const spd = Math.max(12, Math.hypot(s.vx, s.vy) * 1.15);
    s.a = a; s.vx = Math.cos(a) * spd; s.vy = Math.sin(a) * spd;
    s.team = o.team; s.faction = o.faction ?? 0; s.src = o;
    s.d = Math.max(s.d, 7.5); s.R = Math.max(s.R, s.d);
    s.hitU = new Set(); s.saved = null; s.miss = null;
    s.bentBy = o; s.bentT = G.time;
    caught++;
    fxp(G, 'whoosh', s.x, s.y, { life: .35, a });
  }
  if (caught) {
    if (!o.team) { G.log.deflects = (G.log.deflects || 0) + caught; combo(G, 'Wind deflection'); }
    else if (typeof rivalBark === 'function') rivalBark(G, o, 'wind_deflect', 4.5);
    G.sfx?.('whip');
  }
  return caught;
}

function streamPos(S) {
  const pts = S.pts;
  if (!pts.length) return { x: 0, y: 0, a: 0 };
  const i = Math.min(S.idx, pts.length - 2);
  const a = pts[i], b = pts[i + 1] || pts[i];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return { x: a[0] + (b[0] - a[0]) * S.segT, y: a[1] + (b[1] - a[1]) * S.segT, a: ang };
}

function stepStreams(G, dt) {
  if (!G.streams?.length) return;
  for (const S of G.streams) {
    S.t += dt;
    if (S.idx < S.pts.length - 1) {
      let stepDist = S.speed * dt;
      while (stepDist > 0 && S.idx < S.pts.length - 1) {
        const p0 = S.pts[S.idx], p1 = S.pts[S.idx + 1];
        const segLen = Math.max(.05, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
        const rem = (1 - S.segT) * segLen;
        if (stepDist >= rem) {
          stepDist -= rem;
          S.idx++; S.segT = 0;
        } else {
          S.segT += stepDist / segLen;
          stepDist = 0;
        }
        const pos = streamPos(S);
        if (S.show) showStreamHead(G, S, pos.x, pos.y, pos.a); else applyStreamHead(G, S, pos.x, pos.y, pos.a);
      }
    } else if (S.el === 'air' && !S.show) {
      bendRedirectShots(G, S.src, S.pts, S.barrier ? 1.6 : 1.45);
    }
    if (S.barrier) barrierIntercept(G, S);
  }
  G.streams = G.streams.filter(S => S.t < S.life && (S.barrier || S.idx < S.pts.length - 1 || S.t < .75));
}

// a line bent in a close fight. pit.js decides who it hits; out here it is what you see, and what it does to the floor
function showStreamHead(G, S, x, y, a) {
  if (!inb(G, x, y)) return; const t = at(G, x, y), id = t.y * G.w + t.x; if (S.tiles.has(id) || t.wall) return; S.tiles.add(id);
  if (S.el === 'fire') { decal(G, 'scorch', x, y, a, .55); if (!globalThis.ELEM?.on) fxp(G, 'burst', x, y, { life: .35 }); if (t.ice > 0) { t.ice = 0; t.water = .6; } }
  else if (S.el === 'water') { if (t.fire > 0) { t.fire = 0; t.steam = Math.max(t.steam, .8); } }
  else if (S.el === 'earth') { decal(G, 'crack', x, y, a); fxp(G, 'dust', x, y, { life: .4 }); }
  else { t.smoke *= .3; t.steam *= .3; if (!globalThis.ELEM?.on) fxp(G, 'whoosh', x, y, { life: .3, a }); }
}

function applyStreamHead(G, S, x, y, a) {
  if (!inb(G, x, y)) return;
  const o = S.src, fac = S.faction ?? 0;
  const t = at(G, x, y);
  const tid = t.y * G.w + t.x;
  const freshTile = !S.tiles.has(tid);
  if (freshTile) S.tiles.add(tid);

  // Live stream-crossing elemental fusion!
  for (const S2 of G.streams || []) {
    if (S2 === S || S2.show || S2.el === S.el) continue;
    const h2 = streamPos(S2);
    const nearHead = Math.hypot(h2.x - x, h2.y - y) < 1.35;
    const nearPt = S2.pts.some((p, i) => i <= S2.idx + 1 && Math.hypot(p[0] - x, p[1] - y) < 1.15);
    if (nearHead || nearPt) {
      if (fuseStreams(G, S, S2, x, y, a)) break;
    }
  }

  // Air continually bends any shot caught near head
  if (S.el === 'air') {
    for (const s of G.shots || []) {
      if (s.bentBy === o && s.bentT && G.time - s.bentT < .3) continue;
      if (Math.hypot(s.x - x, s.y - y) < 1.35) {
        const spd = Math.max(13, Math.hypot(s.vx, s.vy) * 1.15);
        s.a = a; s.vx = Math.cos(a) * spd; s.vy = Math.sin(a) * spd;
        s.team = o.team; s.faction = fac; s.src = o; s.d = Math.max(s.d, 7);
        s.hitU = new Set(); s.saved = null; s.miss = null; s.bentBy = o; s.bentT = G.time;
        fxp(G, 'whoosh', s.x, s.y, { life: .3, a });
        if (!o.team) { G.log.deflects = (G.log.deflects || 0) + 1; combo(G, 'Wind deflection'); }
        else if (typeof rivalBark === 'function') rivalBark(G, o, 'wind_deflect', 4.5);
      }
    }
  }

  if (freshTile && !t.wall) {
    if (S.el === 'fire') {
      if (typeof decal === 'function') decal(G, 'scorch', x, y, a, .55);
      if (t.water > .2 && t.floor !== 'deep') { t.water = 0; t.steam = Math.max(t.steam, 1.3); if (!o.team) combo(G, 'Steam screen'); }
      else if (t.ice > 0) { t.ice = 0; t.water = .8; t.steam = Math.max(t.steam, .9); }
      else if (S.idx > 0 || S.segT > .4) ignite(G, t, S.barrier ? 7.5 : 5.5);
      if (t.obj === 'drum') boom(G, t);
      if (t.stone > 0) { t.stone = 0; t.lava = 8; t.hp = undefined; G.dirty = true; if (!o.team) combo(G, 'Magma floor'); }
      fxp(G, 'burst', x, y, { life: .35 });
    } else if (S.el === 'water') {
      if (typeof decal === 'function' && S.sub === 'ice_wall') decal(G, 'frost', x, y, a, .55);
      if (S.sub === 'ice_wall') {
        if (!solid(t) && !t.door && t.floor !== 'deep' && ![...G.ops, ...G.foes].some(u => alive(u) && (u.x | 0) === t.x && (u.y | 0) === t.y)) {
          t.ice = 14; t.water = 0; t.fire = 0; t.stone = 11; t.tall = 0; t.frost = 1; t.hp = 3;
          G.dirty = true;
          fxp(G, 'crystal', x, y, { life: .85, r: .9 });
        } else if (t.door === 'steel' && !t.open) { t.brittle = 25; G.dirty = true; }
      } else {
        if (t.fire > 0) { t.fire = 0; t.steam = Math.max(t.steam, 1.4); if (!o.team) combo(G, 'Steam screen'); }
        else if (t.floor === 'deep') iceBridge(G, t, 16);
        else if (t.floor !== 'floe') { t.water = Math.max(t.water, 1); t.ice = 0; }
        fxp(G, 'splash', x, y, { life: .4 });
      }
    } else if (S.el === 'earth') {
      if (S.sub === 'rock_wall') {
        if (!solid(t) && !t.door && t.floor !== 'deep' && earthy(t) && ![...G.ops, ...G.foes].some(u => alive(u) && (u.x | 0) === t.x && (u.y | 0) === t.y)) {
          t.stone = 18; t.tall = 0; t.hp = 4; t.fire = 0; G.dirty = true;
          fxp(G, 'dust', x, y, { life: .5 });
        }
      } else if (!solid(t) && !t.door && t.floor !== 'deep') {
        if (t.water > .25) { t.mud = 12; t.water = 0; if (!o.team) combo(G, 'Mudslide'); }
        else if (earthy(t)) { t.crater = 1; G.dirty = true; }
        fxp(G, 'tooth', x, y, { life: .7, a, z: .95 * S.power });
        decal(G, 'crack', x, y, a);
      } else if (t.wall === 'glass' || (t.wall === 'drywall' && S.power > 1.15)) {
        smash(G, t, a, o);
      }
    } else if (S.el === 'air') {
      if (t.smoke > .15 || t.steam > .15 || t.fire > 0) {
        const nx = x + Math.cos(a) * 1.4, ny = y + Math.sin(a) * 1.4;
        if (inb(G, nx, ny) && !solid(at(G, nx, ny))) {
          const n = at(G, nx, ny);
          n.smoke = Math.min(1.5, n.smoke + t.smoke * .75);
          n.steam = Math.min(1.5, n.steam + t.steam * .75);
          if (t.fire > 0) { ignite(G, n, 4.5); if (!o.team) combo(G, 'Fanned flame'); }
        }
        t.smoke *= .25; t.steam *= .25;
      }
      if (t.wall === 'glass') smash(G, t, a, o);
      if (t.obj === 'crate') slide(G, t, a, o); else if (t.obj === 'tree') chipCover(G, t, 1.6 * (S.power || 1), a);
    }
  }

  // Hit people along the active wavefront
  const hitR = S.el === 'water' && S.sub === 'tidal_surge' ? 1.45 * Math.min(1.3, S.power) : S.el === 'air' ? 1.25 : 1.05;
  for (const u of [...G.ops, ...G.foes]) {
    if (!alive(u) || u === o || S.hitU.has(u)) continue;
    const hostileTo = G.ffa ? (u.faction ?? 1) !== fac : !!u.team !== !!o.team;
    if (Math.hypot(u.x - x, u.y - y) > hitR) continue;
    if (!hostileTo) {
      if (S.el === 'fire' && u.burn > 0) u.burn = 0;
      if (S.el === 'water') { u.burn = 0; u.stam = Math.min(100, u.stam + 12); }
      continue;
    }
    S.hitU.add(u);
    if (S.el === 'fire') {
      const dm = 28 * S.power * elem(u, 'fire');
      hurt(G, u, dm, o, 'fire');
      heat(G, u, .9 * S.power, o);
      shove(u, a, 1.35 * S.power);
      fxp(G, 'imp', u.x, u.y, { life: .45, a, el: 'fire', z: 1.1 });
    } else if (S.el === 'water') {
      if (S.sub === 'whip_pull') {
        const pullA = a + Math.PI;
        hurt(G, u, 22 * elem(u, 'water'), o, 'shot');
        shove(u, pullA, 2.5);
        stun(u, 1.15);
        fxp(G, 'lash', o.x, o.y, { life: .45, x2: u.x, y2: u.y });
      } else if (S.sub === 'ice_wall') {
        chill(G, u, 1.5, o);
        stun(u, .85);
        shove(u, a, .9);
      } else {
        hurt(G, u, 20 * S.power * elem(u, 'water'), o, 'shot');
        shove(u, a, 2.4 * S.power);
        stun(u, .85);
        fxp(G, 'imp', u.x, u.y, { life: .45, a, el: 'water', z: 1.15 });
      }
    } else if (S.el === 'earth') {
      hurt(G, u, 30 * S.power * elem(u, 'earth'), o, 'shot');
      shove(u, a, 1.45 * S.power);
      stun(u, 1.1);
      fxp(G, 'spikes', u.x, u.y, { life: .65, a });
    } else if (S.el === 'air') {
      hurt(G, u, 14 * elem(u, 'air'), o, 'gust');
      shove(u, a, 2.55 * S.power);
      stun(u, .9);
      u.spin = .55;
      fxp(G, 'whoosh', u.x, u.y, { life: .4, a });
    }
    G.hs = Math.max(G.hs || 0, .035);
    G.sfx?.('hit_' + S.el);
  }
}

function aiBendEval(G, f, tg, tgtPool) {
  if (!G || !f || !f.el || !alive(f) || f.stun > 0 || f.wind || f.melee || f.charge) return false;
  if ((f.bendCd || 0) > 0 || f.stam < 22) return false;
  const el = f.el, myFac = f.faction ?? 1;
  const bark = (cat, cd = 5.5) => { if (typeof rivalBark === 'function') rivalBark(G, f, cat, cd); };

  // 0. Enemy Cross-Element Combo Synergy: look for active teammate stream near target and fuse it!
  if (tg && (G.streams?.length || 0) > 0) {
    for (const S of G.streams) {
      if (S.el === el || (S.faction ?? 1) !== myFac || S.fused?.size) continue;
      const sh = streamPos(S);
      if (Math.hypot(sh.x - tg.x, sh.y - tg.y) < 5.5 && Math.hypot(sh.x - f.x, sh.y - f.y) < 7.5 && clearHard(G, f, sh)) {
        const sub = { fire: 'flame_whip', water: 'tidal_surge', air: 'wind_stream', earth: 'rock_wave' }[el];
        const pts = resamplePath([[f.x, f.y], [sh.x, sh.y], [tg.x, tg.y]], .5, 7);
        if (execBend(G, f, { el, sub, pts, real: true, power: 1.3 })) {
          f.bendCd = 4.2 + G.rnd() * 1.4;
          f.cool = Math.max(f.cool || 0, .85);
          f.face = Math.atan2(tg.y - f.y, tg.x - f.x);
          bark('taunt', 5);
          return true;
        }
      }
    }
  }

  // 1. Air: actively deflect incoming hostile shots flying toward this shaper, or fan fire/ice/smoke
  if (el === 'air') {
    for (const s of G.shots || []) {
      if ((s.faction ?? s.team) === myFac) continue;
      if (Math.hypot(s.x - f.x, s.y - f.y) > 3.1) continue;
      const toMeX = f.x - s.x, toMeY = f.y - s.y;
      if (s.vx * toMeX + s.vy * toMeY <= 0) continue;
      const target = tg || tgtPool?.[0];
      const retA = target ? Math.atan2(target.y - s.y, target.x - s.x) : Math.atan2(-s.vy, -s.vx);
      const pts = resamplePath([[s.x, s.y], [s.x + Math.cos(retA) * 2.2, s.y + Math.sin(retA) * 2.2], [s.x + Math.cos(retA) * 4.5, s.y + Math.sin(retA) * 4.5]], .5, 6);
      if (execBend(G, f, { el: 'air', sub: 'deflect', pts, real: true, power: 1.35 })) {
        f.bendCd = 3.8 + G.rnd() * 1.4;
        f.cool = Math.max(f.cool || 0, .6);
        f.face = retA;
        return true;
      }
    }
    if (tg && dist(f, tg) < 6.8) {
      let comboT = null, bd = 5.5;
      around(G, f.x, f.y, 4.8, t => {
        if ((t.fire > 0 || t.stone > 0 || t.smoke > .35 || t.steam > .35) && Math.hypot(t.x + .5 - f.x, t.y + .5 - f.y) < bd && clearHard(G, f, mid(t))) {
          bd = Math.hypot(t.x + .5 - f.x, t.y + .5 - f.y); comboT = t;
        }
      });
      if (comboT) {
        const pts = resamplePath([[comboT.x + .5, comboT.y + .5], [tg.x, tg.y]], .5, 6.5);
        if (execBend(G, f, { el: 'air', sub: comboT.smoke > .3 || comboT.steam > .3 ? 'pull_cloud' : 'wind_stream', pts, real: true, power: 1.3 })) {
          f.bendCd = 4.6 + G.rnd() * 1.5;
          f.cool = Math.max(f.cool || 0, .8);
          bark('taunt', 6);
          return true;
        }
      }
    }
  }

  if (!tg || !sees(G, f, tg, 3.4)) return false;
  const dTg = dist(f, tg);

  // 2. Fire: boil puddles under target (Steam!), melt stone near target, or whip live fire
  if (el === 'fire' && dTg < 7.5) {
    let best = null, bs = 0;
    around(G, f.x, f.y, 5.8, t => {
      if (t.fire <= 0 && t.obj !== 'drum' && t.lava <= 0) return;
      const mx = t.x + .5, my = t.y + .5;
      if (Math.hypot(mx - tg.x, my - tg.y) > 7.2 || !clearHard(G, { x: mx, y: my }, tg)) return;
      const tgTile = at(G, tg.x, tg.y);
      const comboBonus = (tgTile.water > .2 || tgTile.stone > 0) ? 1.4 : 0;
      const sc = (t.fire > 0 ? 3 : 2.3) + comboBonus - Math.hypot(mx - tg.x, my - tg.y) * .25;
      if (sc > bs) { bs = sc; best = { x: mx, y: my }; }
    });
    if (best) {
      const a = Math.atan2(tg.y - best.y, tg.x - best.x);
      const pts = resamplePath([[best.x, best.y], [(best.x + tg.x) / 2 - Math.sin(a) * .5, (best.y + tg.y) / 2 + Math.cos(a) * .5], [tg.x + Math.cos(a) * 1.2, tg.y + Math.sin(a) * 1.2]], .5, 7.2);
      if (execBend(G, f, { el: 'fire', sub: 'flame_whip', pts, real: true, power: 1.3 })) {
        f.bendCd = 4.6 + G.rnd() * 1.6;
        f.cool = Math.max(f.cool || 0, .9);
        f.face = Math.atan2(tg.y - f.y, tg.x - f.x);
        bark('fire_pull');
        return true;
      }
    }
  }

  // 3. Water: raise ice cover when wounded, extinguish burning teammates, or yank / surge
  if (el === 'water') {
    if ((f.hp < f.max * .65 || f.hitN > 1) && dTg < 6.8 && !covered(G, f, tg)) {
      const a = Math.atan2(tg.y - f.y, tg.x - f.x), nx = -Math.sin(a), ny = Math.cos(a);
      const cx = f.x + Math.cos(a) * 1.35, cy = f.y + Math.sin(a) * 1.35;
      const pts = resamplePath([[cx - nx * 1.1, cy - ny * 1.1], [cx, cy], [cx + nx * 1.1, cy + ny * 1.1]], .5, 3.2);
      if (execBend(G, f, { el: 'water', sub: 'ice_wall', pts, real: true, power: 1.15 })) {
        f.bendCd = 5.4 + G.rnd() * 1.8;
        f.cool = Math.max(f.cool || 0, .9);
        bark('ice_wall');
        return true;
      }
    }
    let best = null, bs = 0;
    around(G, f.x, f.y, 6, t => {
      if (t.floor !== 'deep' && t.water <= .2 && t.ice <= 0) return;
      const mx = t.x + .5, my = t.y + .5;
      const d = Math.hypot(mx - tg.x, my - tg.y);
      if (d > 7 || !clearHard(G, { x: mx, y: my }, tg)) return;
      const sc = (t.floor === 'deep' ? 3.2 : 2.3) - d * .25;
      if (sc > bs) { bs = sc; best = { x: mx, y: my, deep: t.floor === 'deep' }; }
    });
    if (best) {
      const pull = dTg > 3.2 && G.rnd() < .55;
      const pts = resamplePath(pull ? [[tg.x, tg.y], [f.x + (tg.x - f.x) * .25, f.y + (tg.y - f.y) * .25]] : [[best.x, best.y], [tg.x, tg.y]], .5, 6.8);
      if (execBend(G, f, { el: 'water', sub: pull ? 'whip_pull' : 'tidal_surge', pts, real: true, power: best.deep ? 1.55 : 1.2 })) {
        f.bendCd = 4.6 + G.rnd() * 1.6;
        f.cool = Math.max(f.cool || 0, .9);
        bark('water_whip');
        return true;
      }
    }
  }

  // 4. Earth: trigger mudslide on wet ground under target, rip stone into boulders, or raise tactical cover
  if (el === 'earth') {
    const tgTile = at(G, tg.x, tg.y);
    if (tgTile.water > .25 && dTg < 6.8 && clearHard(G, f, tg)) {
      const pts = resamplePath([[f.x, f.y], [tg.x, tg.y]], .5, 6.8);
      if (execBend(G, f, { el: 'earth', sub: 'rock_wave', pts, real: true, power: 1.3 })) {
        f.bendCd = 4.6 + G.rnd() * 1.6;
        f.cool = Math.max(f.cool || 0, .9);
        bark('taunt', 6);
        return true;
      }
    }
    let slabT = null, bs = 0;
    around(G, f.x, f.y, 4.2, t => {
      if (t.stone <= 0 && t.obj !== 'crate' && t.obj !== 'bench' && !t.rubble) return;
      const mx = t.x + .5, my = t.y + .5;
      if (!clearHard(G, { x: mx, y: my }, tg)) return;
      const sc = (t.stone > 0 ? 3 : 2.2) - dist(f, { x: mx, y: my }) * .3;
      if (sc > bs) { bs = sc; slabT = { x: mx, y: my }; }
    });
    if (slabT && dTg < 8.5) {
      const pts = resamplePath([[slabT.x, slabT.y], [tg.x, tg.y]], .5, 6.5);
      if (execBend(G, f, { el: 'earth', sub: 'boulder', pts, real: true, power: 1.35 })) {
        f.bendCd = 4.8 + G.rnd() * 1.8;
        f.cool = Math.max(f.cool || 0, 1.0);
        f.face = Math.atan2(tg.y - f.y, tg.x - f.x);
        bark('earth_rip');
        return true;
      }
    }
    if ((f.hp < f.max * .7 || !covered(G, f, tg)) && earthy(at(G, f.x, f.y)) && dTg < 7.5) {
      const a = Math.atan2(tg.y - f.y, tg.x - f.x), nx = -Math.sin(a), ny = Math.cos(a);
      const cx = f.x + Math.cos(a) * 1.3, cy = f.y + Math.sin(a) * 1.3;
      const pts = resamplePath([[cx - nx * 1.1, cy - ny * 1.1], [cx, cy], [cx + nx * 1.1, cy + ny * 1.1]], .5, 3.2);
      if (execBend(G, f, { el: 'earth', sub: 'rock_wall', pts, real: true, power: 1.2 })) {
        f.bendCd = 5.8 + G.rnd() * 1.8;
        f.cool = Math.max(f.cool || 0, .9);
        bark('rock_wall');
        return true;
      }
    }
  }
  return false;
}

if (typeof window !== 'undefined') Object.assign(window, { pitSetup, stepPit, spawnEndlessWave, advanceEndlessWave, tagRival, findBendSource, classifyBend, resamplePath, orderBend, orderDualBend, orderDash, execDash, execBend, stepStreams, bendRedirectShots, streamPos, fuseStreams, aiBendEval });
