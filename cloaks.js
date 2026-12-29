// CLOAKS. The mission camera looks down at backs and shoulders, so the cloak is where a clan flies its colours: its own cut, its own pattern, its own mark.
{ const H = H3, tri = x => Math.abs(((x % 1) + 1) % 1 * 2 - 1), rect = (x, y, w, h) => [[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], dia = (x, y, w, h = w) => [[x, y - h], [x + w, y], [x, y + h], [x - w, y]];
// marks, drawn as flat shapes in a box from -1 to 1
const MARK = {
  gust: [[[-1, .1], [.3, .95], [1, .9], [.15, .5]], [[-.9, -.4], [.4, .4], [1, .3], [.2, -.05]], [[-.5, -.85], [.3, -.2], [.75, -.3], [.15, -.6]]],
  drop: [[[0, 1], [.42, .3], [.3, -.12], [0, -.28], [-.3, -.12], [-.42, .3]], [[-1, -.35], [-.5, -.62], [0, -.42], [.5, -.62], [1, -.35], [.5, -.86], [0, -.66], [-.5, -.86]]],
  wall: [rect(-.5, .66, .42, .24), rect(.5, .66, .42, .24), rect(0, .04, .46, .24), rect(-.78, .04, .18, .24), rect(.78, .04, .18, .24), rect(-.5, -.58, .42, .24), rect(.5, -.58, .42, .24)],
  pit: [[[-1, .9], [1, .9], [.82, .52], [-.82, .52]], [[-.7, .34], [.7, .34], [.52, -.04], [-.52, -.04]], [[-.4, -.22], [.4, -.22], [0, -.95]]],
  sun: [dia(0, 0, .4), ...[0, 1, 2, 3].map(i => { const a = i / 4 * T2 + T2 / 8, p = (b, q) => [Math.sin(b) * q, Math.cos(b) * q]; return [p(a - .42, .55), p(a, 1.05), p(a + .42, .55)]; })],
  cone: [[[-1, -.8], [-.3, .5], [-.08, .2], [-.3, -.8]], [[1, -.8], [.3, .5], [.08, .2], [.3, -.8]], dia(0, .74, .2, .3)],
  bow: [[[0, 1], [.85, .1], [.85, -.3], [0, .5], [-.85, -.3], [-.85, .1]], [[0, .2], [.62, -.4], [.62, -.72], [0, -.2], [-.62, -.72], [-.62, -.4]]],
  eye: [[[-1, 0], [0, .7], [0, .4], [-.55, 0]], [[1, 0], [0, .7], [0, .4], [.55, 0]], [[-1, -.12], [-.55, -.12], [0, -.5], [0, -.8]], [[1, -.12], [.55, -.12], [0, -.5], [0, -.8]], dia(0, -.04, .22, .28)],
  hook: [[[-.8, .8], [.8, .8], [.8, .5], [-.8, .5]], [[.5, .5], [.8, .5], [.8, -.8], [.5, -.8]], [[-.5, -.5], [.5, -.5], [.5, -.8], [-.8, -.8]], [[-.8, -.5], [-.5, -.5], [-.5, .15], [-.8, .15]], [[-.5, .15], [.2, .15], [.2, -.12], [-.5, -.12]]],
  coin: [...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * T2 + .06, b = a + T2 / 6 - .12, p = (t, r) => [Math.sin(t) * r, Math.cos(t) * r]; return [p(a, .68), p(a, 1), p(b, 1), p(b, .68)]; }), rect(0, 0, .12, .46)],
  peaks: [[[-1, -.6], [-1, .6], [-.42, -.1]], [[1, -.6], [1, .6], [.42, -.1]], [[-.5, -.6], [0, 1], [.5, -.6]], rect(0, -.84, 1, .12)] };
// patterns. warp bends the bands, paint picks the band's colour
const PAT = {
  chev: { warp: u => .26 * (1 - Math.abs(u)), paint: (r, i, n, c) => r < 3 ? c[0] : [c[1], c[0], c[2] || c[1], c[0], c[1]][(r - 3) % 5] },
  wave: { warp: u => .1 * tri(u * 2 + .5), paint: (r, i, n, c) => r < 4 ? c[0] : r === 4 ? c[2] : r < 7 ? c[1] : r === 7 ? c[2] : tint3(c[1], -.2) },
  brick: { warp: () => 0, paint: (r, i, n, c) => { const m = Math.abs((i + .5) / n * 2 - 1); return r < 2 ? c[0] : m < .42 ? c[1] : r === 9 ? c[2] : c[0]; } },
  strata: { warp: u => .05 * u + .05 * tri(u * 1.5), paint: (r, i, n, c) => [c[0], c[0], c[0], c[0], c[1], c[1], c[2], c[0], c[1], c[2]][r] },
  flame: { warp: u => .24 * tri(u * 2.5), paint: (r, i, n, c) => r < 4 ? c[0] : r < 5 ? c[2] : r < 8 ? c[1] : tint3(c[1], -.16) },
  panel: { warp: () => 0, paint: (r, i, n, c) => { const m = Math.abs((i + .5) / n * 2 - 1); return m < .2 ? c[1] : m < .42 && m > .3 ? c[2] : r < 2 ? c[1] : c[0]; } },
  yoke: { warp: u => .2 * (1 - Math.abs(u)), paint: (r, i, n, c) => r < 4 ? c[1] : r === 4 ? c[2] : c[0] } };
const tint3 = (c, k) => k > 0 ? mix(c, '#ffffff', k) : mix(c, '#0b0a16', -k);
const CUT = { point: u => -.05 * (1 - Math.abs(u)), tails: u => .24 * Math.max(0, 1 - Math.abs(u) * 2.4) - .05 * Math.abs(u), ragged: (u, i) => (i % 2 ? -.045 : .03) - H(i, 7) * .05, square: () => 0, side: u => -.2 * u, corners: u => -.13 * Math.abs(u) ** 2 };
window.CLOAK = (G, L, o) => { const { S, W, R } = o, K = L.cloak, n = 12, rows = 10, len = K.len || .56, pt = PAT[K.pat] || PAT.yoke, cut = CUT[K.cut] || CUT.square, hv = L.heavy ? 1.1 : 1, c = K.c, lin = K.lin || tint3(c[0], -.4);
  const key = [[0, 1.062, R * 1.12, R * 1.12, 1.9], [.1, 1.03, S * .92, W * 1.42 * hv, 1.75], [.2, .965, S * 1.14, W * 1.68 * hv, 1.3], [1, .965 - len, S * 1.34 * (K.w || 1), W * 2.05 * hv * (K.w || 1), 1.06]];
  const at = (u, v, d) => { let k = 0; while (k < 2 && v > key[k + 1][0]) k++; const a = key[k], b = key[k + 1], t = (v - a[0]) / (b[0] - a[0]), q = [0, 1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * t), th = u * q[4], f = v > .3 ? (v - .3) * .02 * Math.cos(u * 14) : 0; return [Math.sin(th) * (q[2] + d), q[1], -Math.cos(th) * (q[3] + d + f)]; };
  // the cloak hangs on its own little bones: three columns, two joints each. cloth.js moves them
  const yh = .935, seg = (yh - (.965 - len)) / 2, ym = yh - seg, cx = S * .8, hz = y => -W * hv * (1.68 + (2.05 - 1.68) * (.965 - y) / len);
  G.cloth = { seg, A: [-1, 0, 1].map(s => [s * cx, yh, hz(yh) * (s ? .8 : 1)]), M: [-1, 0, 1].map(s => [s * cx * 1.08, ym, hz(ym) * (s ? .8 : 1)]), E: [-1, 0, 1].map(s => [s * cx * 1.16, yh - seg * 2, hz(yh - seg * 2) * (s ? .8 : 1)]) };
  const wt = (x, y) => { if (y > yh + .02) return [['chest', 1], ['hip', 0]]; const t = clamp(x / cx, -1, 1) + 1, a = Math.min(1, t | 0), f = t - a, up = S13(yh + .02, yh - .07, y), lo = S13(ym + .05, ym - .05, y); if (up < 1) return [['chest', 1 - up], ['cU' + a, up * (1 - f)], ['cU' + (a + 1), up * f]]; return [['cU' + a, (1 - lo) * (1 - f)], ['cU' + (a + 1), (1 - lo) * f], ['cL' + a, lo * (1 - f)], ['cL' + (a + 1), lo * f]]; };
  const P = (i, r, d) => { const u = i / n * 2 - 1, v0 = r / rows, m = S13(.2, .5, v0), v = v0 * .82 + pt.warp(u) * m * .75, q = at(u, v, d); if (r === rows) q[1] += cut(u, i); else if (r === rows - 1) q[1] += cut(u, i) * .6; return q; }, T = [];
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const a = P(i, r, .014), b = P(i + 1, r, .012), e = P(i + 1, r + 1, .012), g = P(i, r + 1, .012), a1 = P(i, r, 0), b1 = P(i + 1, r, 0), e1 = P(i + 1, r + 1, 0), g1 = P(i, r + 1, 0), k = r === rows - 1 && K.hem ? K.hem : pt.paint(r, i, n, c);
    i < n / 2 ? T.push([a, e, b, k], [a, g, e, k]) : T.push([a, g, b, k], [b, g, e, k]); T.push([a1, b1, e1, lin], [a1, e1, g1, lin]); if (r === 0) T.push([a, b, b1, k], [a, b1, a1, k]); if (r === rows - 1) T.push([g, e1, e, k], [g, g1, e1, k]); if (i === 0) T.push([a, a1, g1, k], [a, g1, g, k]); if (i === n - 1) T.push([b, e1, b1, k], [b, e, e1, k]); }
  G.piece(T, wt, .16);
  if (K.mark && MARK[K.mark]) { const q = (K.size || .085) * 1.18, v0 = K.at || .33, ink = K.ink || '#f4ead6'; for (const s of MARK[K.mark]) { const F = THREE.ShapeUtils.triangulateShape(s.map(p => new THREE.Vector2(...p)), []), pp = (p, d) => at(p[0] * q / (S * 1.18), v0 - p[1] * q / len * .8, d), T = []; for (const [a, b, e] of F) T.push([pp(s[a], .048), pp(s[b], .048), pp(s[e], .048), ink], [pp(s[a], .008), pp(s[e], .008), pp(s[b], .008), ink]); for (let i = 0; i < s.length; i++) { const j = (i + 1) % s.length; T.push([pp(s[i], .048), pp(s[i], .008), pp(s[j], .008), ink], [pp(s[i], .048), pp(s[j], .008), pp(s[j], .048), ink]); }
    // the shapes may be drawn either way round, so make every one agree with its own front
    const fix = (T0) => { let v = 0; for (const [a, b, e] of T0.slice(0, F.length * 2)) v += (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]); return T0; }; G.piece(fix(T), wt, .06); } }
  // two clasps at the collar
  for (const s of [-1, 1]) G.block([s * S * .5, 1.0, W * 1.32 * hv], [.03, .016], [.034, .016], .034, K.clasp || o.metal, o.one('chest'), [-.3, s * .3, .78]); };
// techwear: thigh pockets with flaps, long loose straps, a cuff at the shin
window.TECH = (G, L, o) => { const { W, one, tint, strapC, metal } = o, T = o.T || W * .7, c = L.tech; for (const s of [-1, 1]) { const b = s > 0 ? 'thL' : 'thR', x = s * (W * 1.12); G.block([x, .44, .0], [.034, .1], [.04, .11], .12, tint(L.pants, .1), one(b), [0, 0, s * .04]); G.block([x + s * .006, .492, .0], [.046, .116], [.036, .1], .035, tint(L.pants, .24), one(b), [0, 0, s * .04]); G.block([x + s * .024, .478, .02], [.008, .016], [.008, .016], .03, metal, one(b)); }
  for (const [x, z, l, r] of [[.86, .75, .34, .1], [-1.0, .5, .27, -.12], [.7, -.95, .3, .08]]) { let y = .63; for (let i = 0; i < 4; i++) { const h = l / 4; G.block([W * x + r * i * .1, y - h / 2, W * z * (1.12 + i * .05)], [.02, .008], [.02, .008], h * 1.05, i === 3 ? tint(c, .3) : c, i < 2 ? one('hip') : [['hip', .6], [x > 0 ? 'thL' : 'thR', .4]], [z > 0 ? -.08 : .08, 0, r]); y -= h; } } };
// ---- who flies what
window.CLOAKS = { // squad by clan, then by person
  wair: { pat: 'chev', cut: 'tails', mark: 'gust', c: ['#1f6f5c', '#e8e2cc', '#7de0c0'], len: .56 }, courier: { pat: 'chev', cut: 'ragged', mark: 'gust', c: ['#3d4a24', '#a6e86a', '#e9f7c8'], len: .4 }, breaker: { pat: 'wave', cut: 'square', mark: 'drop', c: ['#2a2f63', '#7f9bff', '#e3e8ff'], len: .42 }, stide: { pat: 'wave', cut: 'ragged', mark: 'drop', c: ['#26406f', '#3f78b4', '#bfe8ff'], len: .6 },
  basing: { pat: 'brick', cut: 'square', mark: 'wall', c: ['#7a5a26', '#3a2c1c', '#e0b04a'], len: .5 }, quarry: { pat: 'strata', cut: 'side', mark: 'pit', c: ['#5a5434', '#b8923f', '#3a3524'], len: .5 },
  sunfire: { pat: 'flame', cut: 'ragged', mark: 'sun', c: ['#8f2018', '#e8862a', '#ffd25a'], len: .54 }, caldera: { pat: 'yoke', cut: 'corners', mark: 'cone', c: ['#2c2226', '#a8321f', '#ff9a3a'], len: .52 }, guard: { pat: 'panel', cut: 'point', mark: 'bow', c: ['#4d5a48', '#2f382e', '#c9b46a'], len: .54 } };
}
