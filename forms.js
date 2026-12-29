// FORMS. How each element bends and how it moves in a close fight. Posed by hand from the martial art each one borrows from:
// water is Tai Chi, earth is Hung Gar, fire is Northern Shaolin, air is Baguazhang. Looks only: nothing here changes who gets hit or when.
// A form is a wind up from 0 to 1, then what the body does in the seconds after the element leaves.
// L and R are hands and fl and fr are feet, each forward, sideways, height. tw above 0 turns the right shoulder back.
// where: 'lab' shows them only in the Duel Lab until they are approved, 'all' turns them on in the pit and in missions too
const FORMS = { on: true, where: 'lab',
  water: { // roll back onto the rear leg, circle, then the whole weight goes into both palms. The back never leans
    wind: [[0, { L: [.38, -.08, .84], R: [.28, .14, .72], fl: [.2, -.13, 0], fr: [-.14, .15, 0], hip: .47, lean: .02, tw: .2, root: 0 }],
      [.4, { L: [.12, -.06, .56], R: [-.14, .3, .46], fl: [.28, -.13, 0], fr: [-.16, .16, 0], hip: .4, lean: -.03, tw: .65, root: -.17 }],
      [.72, { L: [.27, .0, .8], R: [-.1, .27, 1.04], fl: [.28, -.13, 0], fr: [-.16, .16, 0], hip: .41, lean: -.03, tw: .85, root: -.18 }],
      [1, { L: [.22, -.09, .84], R: [.17, .1, .86], fl: [.3, -.13, 0], fr: [-.18, .16, 0], hip: .42, lean: 0, tw: .2, root: -.07 }]],
    go: [[.11, { L: [.56, -.12, .9], R: [.56, .12, .92], fl: [.36, -.13, 0], fr: [-.34, .17, 0], hip: .39, lean: .05, tw: 0, root: .16 }],
      [.4, { L: [.52, -.16, .8], R: [.52, .16, .82], fl: [.36, -.13, 0], fr: [-.34, .17, 0], hip: .41, lean: .03, tw: 0, root: .12 }]] },
  earth: { // knee up, stamp down wide, sink, and the forearms bring the stone up and lock
    wind: [[0, { L: [.2, -.16, .6], R: [.2, .16, .6], fl: [.08, -.16, 0], fr: [-.04, .16, 0], hip: .49, lean: .04, tw: 0, root: 0 }],
      [.34, { L: [.24, -.05, .74], R: [.22, .06, .7], fl: [.16, -.2, .34], fr: [-.02, .15, 0], hip: .54, lean: -.05, tw: 0, root: 0 }],
      [.54, { L: [.2, -.15, .4], R: [.2, .15, .4], fl: [.05, -.37, 0], fr: [-.03, .37, 0], hip: .31, lean: .1, tw: 0, root: 0 }],
      [1, { L: [.24, -.11, .72], R: [.24, .11, .72], fl: [.05, -.37, 0], fr: [-.03, .37, 0], hip: .33, lean: .04, tw: 0, root: 0 }]],
    go: [[.08, { L: [.26, -.18, 1.24], R: [.26, .18, 1.24], fl: [.05, -.38, 0], fr: [-.03, .38, 0], hip: .27, lean: -.03, tw: 0, root: 0 }],
      [.4, { L: [.26, -.18, 1.2], R: [.26, .18, 1.2], fl: [.05, -.38, 0], fr: [-.03, .38, 0], hip: .28, lean: -.02, tw: 0, root: 0 }]] },
  fire: { // feet snap together, the fist loads at the hip, then one long lunge down a straight line
    wind: [[0, { L: [.32, -.1, .84], R: [.1, .16, .7], fl: [.12, -.09, 0], fr: [-.12, .12, 0], hip: .49, lean: .06, tw: .3, root: 0 }],
      [.42, { L: [.36, -.04, .94], R: [-.06, .23, .58], fl: [.05, -.07, 0], fr: [-.03, .09, 0], hip: .52, lean: -.02, tw: .6, root: -.06 }],
      [.8, { L: [.4, -.02, .96], R: [-.2, .25, .6], fl: [.18, -.08, .26], fr: [-.06, .1, 0], hip: .45, lean: -.05, tw: 1.0, root: -.09 }],
      [1, { L: [.4, -.03, .94], R: [-.18, .25, .64], fl: [.34, -.09, .1], fr: [-.18, .13, 0], hip: .42, lean: .06, tw: .9, root: 0 }]],
    go: [[.07, { L: [-.14, -.27, .62], R: [.7, .0, .92], fl: [.5, -.1, 0], fr: [-.46, .17, 0], hip: .34, lean: .2, tw: -.8, root: .22 }],
      [.4, { L: [-.12, -.26, .6], R: [.66, .0, .9], fl: [.5, -.1, 0], fr: [-.46, .17, 0], hip: .36, lean: .17, tw: -.7, root: .2 }]] },
  air: { // wrap the arms, turn once on the spot, and the open arm leaves as the body unwinds
    wind: [[0, { L: [.42, -.03, .96], R: [.26, .07, .72], fl: [.12, -.06, 0], fr: [-.1, .08, 0], hip: .5, lean: 0, tw: .3, root: 0 }],
      [.35, { L: [.14, .16, 1.04], R: [.18, -.17, .64], fl: [.05, -.04, 0], fr: [.1, .05, 0], hip: .44, lean: .04, tw: .95, root: 0, sp: 0 }],
      [.95, { L: [.05, .1, 1.06], R: [.1, .12, .6], fl: [.08, -.07, 0], fr: [-.06, .07, 0], hip: .45, lean: .02, tw: .95, root: 0, sp: 1 }],
      [1, { L: [.05, .02, 1.02], R: [.14, .1, .66], fl: [.18, -.09, 0], fr: [-.12, .1, 0], hip: .45, lean: .03, tw: .8, root: 0, sp: 1 }]],
    go: [[.1, { L: [-.3, -.34, .98], R: [.6, .03, 1.0], fl: [.4, -.1, 0], fr: [-.4, .12, 0], hip: .38, lean: .1, tw: -.75, root: .16 }],
      [.4, { L: [-.24, -.4, .9], R: [.58, .02, 1.04], fl: [.4, -.1, 0], fr: [-.4, .12, 0], hip: .4, lean: .06, tw: -.65, root: .13 }]] } };
// steps in a close fight. Water rolls, earth stamps, fire drives, air skims the floor heel to toe
const FIGHTGAIT = { water: { len: .84, lift: .5, bob: .15, wide: 1.25 }, earth: { len: .72, lift: 1.35, bob: .3, wide: 1.85 }, fire: { len: 1.18, lift: .95, bob: .5, wide: 1 }, air: { len: .86, lift: .42, bob: .1, wide: .42 } };
{ const mixv = (a, b, k) => Array.isArray(a) ? a.map((q, i) => q + (b[i] - q) * k) : a + (b - a) * k;
  const put = (P, a, b, k) => { for (const n in b) P[n] = mixv(a[n] ?? (n === 'sp' ? 0 : b[n]), b[n], k); };
  const at = (P, K, x) => { let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++; put(P, K[i][1], K[i + 1][1], ease(clamp((x - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1))); };
  const elOf = u => { const s = styleOf(u); return FORMS[s]?.wind ? s : FORMS[u.el]?.wind ? u.el : null; }, off = u => u.down || u.cuffed || u.stun > 0 || u.dodge > 0 || u.vault || u.frozen > 0 || (u.kind === 'gun' && !u.unarmed && !u.bout) || u.toss > 0;
  const live = G => FORMS.on && !!G && (G.lab || FORMS.where === 'all');
  const casting = u => !!u.charge && (u.act ? u.act.k === 'bend' && !u.act.ph : u.charge.a === 'bend');
  // in a close fight: the pit with someone near, or a mission fighter who is engaged
  const fighting = (G, u) => !!G && (G.pit ? !!u.tg && !u.tg.down && Math.hypot(u.tg.x - u.x, u.tg.y - u.y) < 6.5 : !!u.bout && u.vel < 3.4);
  const pose0 = View.prototype.pose, rig0 = View.prototype.rig, stride0 = View.prototype.stride;
  View.prototype.rig = function (G, u, t0) { this.fG = G; return rig0.call(this, G, u, t0); };
  View.prototype.pose = function (u, t0) { const P = pose0.call(this, u, t0), e = elOf(u); if (!live(this.fG) || !e || off(u)) return P; const F = FORMS[e];
    if (casting(u)) { const quick = u.act && u.act.d < .3, k = u.charge.k; at(P, F.wind, quick ? .6 + .4 * k : k); P.sp = quick ? 0 : (P.sp || 0) * T2; P.side = 0; P.up = 0; P.pitch = 0; P.k = quick ? 700 : 420; P.z = .9; return P; }
    if (u.strike > 0 && u.big === 'bend') { const t = .4 - u.strike; if (t < F.go[0][0]) put(P, F.go[0][1], F.go[0][1], 1); else at(P, F.go, t); P.sp = 0; P.side = 0; P.up = 0; P.k = t < .16 ? { fire: 1100, earth: 1000, air: 700, water: 420 }[e] : 260; P.z = e === 'water' ? .95 : .72; return P; }
    const v = u.vel || 0; if (v <= .25 || u.wind || u.charge || u.melee || u.guarding || u.guardT > 0 || u.strike > 0 || u.bash > 0 || u.tele || u.dash || u.duck || u.slide > 0 || !fighting(this.fG, u)) return P;
    // on the move. Everything runs off the step, so hands and feet belong to each other
    const S = this.rigs.get(u), ph = (S?.ph || 0) * T2, d = angd(u.face, u.go ?? u.face), fw = Math.cos(d), sd = Math.sin(d), s = S?.sw || 0; P.k = 200; P.z = .9; P.root = 0;
    if (e === 'water') { const a = ph, c = Math.cos(a), n = Math.sin(a); P.L = [.31 + .07 * n, -.1 - .11 * c, .76 + .25 * n]; P.R = [.31 - .07 * n, .1 - .11 * c, .76 - .25 * n]; P.tw = .38 * c; P.hip = .475; P.lean = .02; P.side += .03 * c; }
    else if (e === 'earth') { P.L = [.33, -.17, .88]; P.R = [.05, .24, .57]; P.tw = .3 + s * .06; P.hip = .415 - .035 * Math.max(0, Math.cos(ph * 2)); P.lean = .06; P.side += .05 * Math.sin(ph); P.k = 300; }
    else if (e === 'fire') { P.L = [.4 + s * .05, -.05, .9]; P.R = [.06 - s * .05, .21, .62]; P.tw = .55 + s * .1; P.hip = .465; P.lean = .08 + .17 * Math.max(0, fw); }
    else { const q = Math.abs(sd) > .35 ? Math.sign(sd) : u.fmS || -1; u.fmS = q; const A = [.45, .02 * q, 1.0], B = [.25, .04 * q, .74]; if (q > 0) { P.R = A; P.L = [B[0], -B[1], B[2]]; } else { P.L = A; P.R = [B[0], -B[1], B[2]]; } P.tw = -.5 * q; P.hip = .5; P.lean = -.01; P.side += sd * .07; }
    return P; };
  View.prototype.stride = function (G, u, S, P, full, v) { const st = u.team === 0 ? u.id : u.el, g = live(G) && fighting(G, u) && FIGHTGAIT[st]; if (!g) return stride0.call(this, G, u, S, P, full, v); const keep = GAIT[st]; GAIT[st] = g; const was = S.feet.map(f => f.st); let r; try { r = stride0.call(this, G, u, S, P, full, v); } finally { GAIT[st] = keep; }
    if (r && st === 'earth') S.feet.forEach((f, i) => { if (f.st && was[i] === false) for (let j = 0; j < 3; j++) this.add('dust', f.wx, f.wy, (Math.random() - .5) * 1.8, (Math.random() - .5) * 1.8, .32, .12, { drag: 4 }); }); return r; }; }
