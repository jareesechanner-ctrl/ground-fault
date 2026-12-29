// night palettes: [what the dark looks like, [two lamp colours], [two neon colours]]
// four weathers from the look-dev sheets: neon, solar, cryo, blood moon. sky, ground, moon
const MOOD = { neon: ['#d9d9ff', '#8a5f6c', '#eef0ff'], solar: ['#ffe2c2', '#7a4a3a', '#ffd9a8'], cryo: ['#d6f4ff', '#486a8a', '#f0faff'], blood: ['#ffd0da', '#5c2a3e', '#ffc4ce'] }, WEATHER = { yard: 'solar', repo: 'solar', canal: 'solar', lab: 'cryo', meter: 'cryo', pier: 'cryo', top: 'blood', pit: 'blood', convoy: 'blood' };
const NEON = { pitcmd: ['#59628c', ['#d09a72', '#5f94b8'], ['#ff8a5a', '#5fe0ff']], dock: ['#56648f', ['#ffa06a', '#4fb0b8'], ['#ff5a4a', '#5fe8ff']], lab: ['#4d6f86', ['#7fe0e0', '#8a7ae0'], ['#5ff0e0', '#ff5fa8']], ring: ['#5c4f92', ['#ff7ab0', '#5a86ff'], ['#ff5fa8', '#6fd0ff']], shop: ['#5a5a84', ['#ff9a62', '#5fc0a0'], ['#ff4a5a', '#8aff9a']], bank: ['#4f6088', ['#ffc07a', '#5f9aff'], ['#ffd84a', '#6fd0ff']], top: ['#6a3f66', ['#ff6a7a', '#8a2be2'], ['#ff1e56', '#ffd84a']], lights: ['#4a5a80', ['#ffb35a', '#4a90b8'], ['#ffb04a', '#ff4a5a']], hero: ['#2a3560', ['#a85a38', '#2c7480'], ['#ff5a4a', '#5fe8ff']], yard: ['#7d6a72', ['#ffb060', '#4cc9f0'], ['#ff7b29', '#4cc9f0']], repo: ['#756a72', ['#ffb060', '#4c9ac0'], ['#ff9a3a', '#4cc9f0']], pit: ['#6a3a48', ['#ff5a4a', '#8a3ae2'], ['#ff1e56', '#ffb04a']], meter: ['#4a6f80', ['#6fe8ff', '#7b61ff'], ['#00e5ff', '#7b61ff']], flat: ['#5c587e', ['#ffb27a', '#6f8fd0'], ['#ff8a5a', '#8fb0ff']], clerk: ['#52688a', ['#9affc0', '#ff8ab0'], ['#8aff9a', '#ff5fa8']], canal: ['#7a6870', ['#ffb26b', '#4cc9f0'], ['#ff8f3a', '#4cc9f0']], market: ['#584d82', ['#ff8a5a', '#63e8c0'], ['#ff4f8b', '#5fe8ff']], convoy: ['#693c52', ['#ff6e5a', '#ffb36b'], ['#ff3864', '#ffd166']], pier: ['#436478', ['#78e6ff', '#5c8dff'], ['#48f0ff', '#6cf0a8']], any: ['#50618c', ['#ff9c6a', '#4fa6b8'], ['#ff5a6a', '#5fe8ff']] };
// RENDERING. Reads G, never changes the simulation (except clearing dirty flags).
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const hash = (x, y, k = 0) => { let n = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); };
const GLOW = {}; function glow(col) { if (GLOW[col]) return GLOW[col]; const c = mk(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, col + 'cc'); r.addColorStop(.35, col + '55'); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return GLOW[col] = c; }
const puffs = {}; function puff(col) { if (puffs[col]) return puffs[col]; const c = mk(96, 96), g = c.getContext('2d'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 20 : 0, x = 48 + Math.cos(a) * r, y = 48 + Math.sin(a) * r, q = g.createRadialGradient(x, y, 0, x, y, 27); q.addColorStop(0, col + '66'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 96, 96); } return puffs[col] = c; }
// ---- drawn effects: flat colour bands from dark edge to hot core, animated on twos like hand-drawn film ----
const INK = { fire: ['#7a1a0a', '#ff5a22', '#ff9f1a', '#ffe07a', '#fffbe8'], water: ['#0d2e6b', '#1e74e8', '#38a6ff', '#b8ecff', '#ffffff'], earth: ['#452708', '#a86416', '#f0a830', '#ffe49a', '#fff8df'], air: ['#146652', '#35b894', '#5fe0b8', '#c8fff0', '#ffffff'], shock: ['#2d1466', '#6b38d9', '#9b6bff', '#e2d1ff', '#ffffff'], dust: ['#80602f', '#d9b678', '#fae5b6'], mist: ['#79b4cf', '#d3f0fb', '#ffffff'], steel: ['#2a3040', '#8a94ac', '#c9d2e4', '#eef2fb', '#ffffff'], soot: ['#0d0a0f', '#2b2228', '#4a383f'] };
const P2D = new Map();
const TWOS = 14, beat = t => Math.floor(t * TWOS); // frame number
// flame tongues standing on a base: w wide, h tall, drawn for one band
function tongue(g, x, y, w, h, n, k) { const a = (hash(n, k) - .5) * w * .9, b = (hash(n, k, 3) - .5) * w * .5; g.moveTo(x - w * .5, y); g.bezierCurveTo(x - w * .75, y - h * .4, x - w * .1 + b, y - h * .5, x + a, y - h); g.bezierCurveTo(x + a * .3 + w * .1, y - h * .62, x + w * .8 + b, y - h * .42, x + w * .5, y); g.quadraticCurveTo(x, y + w * .3, x - w * .5, y); }
const tear = (g, x, y, r, a, l) => { g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); g.arc(x, y, r, a - 1.75, a + 1.75); g.closePath(); };
function star(g, x, y, r, n, seed, rot = 0) { for (let i = 0; i < n * 2; i++) { const a = rot + i / n * Math.PI, q = i % 2 ? r * .2 : r * (.5 + hash(i, seed) * .6); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }

const WALLC = { concrete: ['#383a44', '#b3aea2'], drywall: ['#5d4b32', '#e2cb9e'], polymer: ['#40535f', '#eef6fa'], steel: ['#8793a1', '#4e5966'] };

class View {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.s = 0; this.ox = this.oy = 0; }
  fit(G, w, h, cover) { const d = Math.min(2.5, devicePixelRatio || 1); this.dpr = d; this.W = w * d; this.H = h * d; this.cv.width = this.W; this.cv.height = this.H; this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.base = (cover ? Math.max : Math.min)(this.W / G.w, this.H / G.h); if (this.gm !== G) { this.z = 1; this.cx = G.w / 2; this.cy = G.h / 2; this.to = null; }
    const ss = Math.min(104, this.base * 1.7), fs = Math.min(40, this.base / 2); if (this.gm !== G || this.ss !== ss) { this.gm = G; this.ss = ss; this.fs = fs; this.st = mk(G.w * ss, G.h * ss); this.bp = mk(G.w * ss, G.h * ss); this.fog = mk(G.w * fs, G.h * fs); G.dirty = G.bpDirty = true; } this.place(G); }
  place(G) { const s = this.s = this.base * this.z, c = (v, half, n) => n * s <= half * 2 ? n / 2 : clamp(v, half / s, n - half / s); this.cx = c(this.cx, this.W / 2, G.w); this.cy = c(this.cy, this.H / 2, G.h); this.ox = this.W / 2 - this.cx * s; this.oy = this.H / 2 - this.cy * s; }
  glide(G, now) { const e = Math.min(1, (now - (this.gt || now)) / 1000 * 6.5); this.gt = now; const t = this.to; if (t) { this.z += (t.z - this.z) * e; this.cx += (t.x - this.cx) * e; this.cy += (t.y - this.cy) * e; } this.place(G); }
  world(px, py) { const r = this.cv.getBoundingClientRect(); return { x: ((px - r.left) * this.dpr - this.ox) / this.s, y: ((py - r.top) * this.dpr - this.oy) / this.s }; }

  statics(G) { const g = this.st.getContext('2d'), s = this.ss; g.setTransform(s, 0, 0, s, 0, 0); G.dirty = false;
    const F = { concrete: '#77736e', road: '#454854', lab: '#b9c9d1', timber: '#8d5c39', grate: '#44565e', deep: '#0c4c6b' };
    for (const t of G.t) { const { x, y } = t, h = hash(x, y); g.fillStyle = F[t.floor]; g.fillRect(x, y, 1.02, 1.02);
      g.fillStyle = h > .5 ? `rgba(255,255,255,${(h - .5) * .09})` : `rgba(0,0,0,${(.5 - h) * .14})`; g.fillRect(x, y, 1.02, 1.02);
      if (t.floor === 'timber') { for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(${hash(x, y, i) > .5 ? '255,200,140' : '30,10,0'},${.05 + hash(x, y, i + 9) * .1})`; g.fillRect(x, y + i * .25, 1, .235); g.fillStyle = 'rgba(25,10,0,.5)'; g.fillRect(x, y + i * .25 + .235, 1, .02); g.fillRect(x + hash(i, y, x) * .9, y + i * .25, .02, .24); } }
      else if (t.floor === 'lab') { g.fillStyle = 'rgba(40,80,100,.28)'; g.fillRect(x, y, 1, .025); g.fillRect(x, y, .025, 1); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(x + .1, y + .5); g.lineTo(x + .5, y + .1); g.lineTo(x + .62, y + .1); g.lineTo(x + .1, y + .62); g.fill(); }
      else if (t.floor === 'grate') { g.fillStyle = '#16272e'; for (let i = 0; i < 5; i++) g.fillRect(x + .08, y + .1 + i * .18, .84, .09); g.strokeStyle = '#7f979f'; g.lineWidth = .03; g.strokeRect(x + .04, y + .04, .92, .92); }
      else if (t.floor === 'concrete' || t.floor === 'road') { for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${i % 2 ? '0,0,0' : '255,255,255'},.1)`; g.fillRect(x + hash(x, y, i) * .95, y + hash(y, x, i + 3) * .95, .035, .035); } if (h > .86) { g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .02; g.beginPath(); g.moveTo(x + .1, y + h * .6); g.lineTo(x + .45, y + .4); g.lineTo(x + .6, y + .7); g.lineTo(x + .95, y + .6); g.stroke(); } if (t.floor === 'concrete' && (x % 4 === 0)) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, y, .025, 1); } if (t.floor === 'road' && y === G.h - 1 && x % 3 < 2) { g.fillStyle = 'rgba(240,220,150,.55)'; g.fillRect(x, y + .45, 1, .09); } } }
    // ring platform markings (three zones)
    if (G.m.id === 'ring') { g.fillStyle = 'rgba(224,59,80,.75)'; g.fillRect(3, 2, 10, .14); g.fillRect(3, 5.860, 10, .14); g.fillStyle = 'rgba(224,59,80,.16)'; g.fillRect(3, 2, 3.300, 4); g.fillStyle = 'rgba(60,150,220,.18)'; g.fillRect(9.700, 2, 3.300, 4); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = .06; g.beginPath(); g.moveTo(6.300, 2); g.lineTo(6.300, 6); g.moveTo(9.700, 2); g.lineTo(9.700, 6); g.stroke(); g.beginPath(); g.arc(8, 4, .9, 0, T2); g.stroke(); }
    // contact shadows
    for (const t of G.t) if (t.wall || t.obj || t.stone > 0 || (t.door && !t.open)) { const L = t.wall ? .5 : .28; const q = g.createLinearGradient(t.x, t.y + 1, t.x, t.y + 1 + L); q.addColorStop(0, 'rgba(0,0,10,.5)'); q.addColorStop(1, 'rgba(0,0,10,0)'); g.fillStyle = q; g.fillRect(t.x, t.y + 1, 1, L); g.fillStyle = 'rgba(0,0,10,.22)'; g.fillRect(t.x + 1, t.y + .1, L * .45, 1); }
    for (const t of G.t) { const { x, y } = t; const below = y + 1 < G.h ? at(G, x, y + 1) : null, face = below && !below.wall;
      if (t.crater) { g.fillStyle = 'rgba(20,14,8,.75)'; g.beginPath(); for (let i = 0; i < 9; i++) g.lineTo(x + .5 + Math.cos(i * .7) * (.28 + hash(x, y, i) * .14), y + .5 + Math.sin(i * .7) * (.24 + hash(y, x, i) * .14)); g.fill(); g.strokeStyle = 'rgba(200,180,140,.35)'; g.lineWidth = .035; g.stroke(); }
      if (t.wall === 'glass') { g.fillStyle = 'rgba(160,225,240,.4)'; g.fillRect(x + .32, y, .36, 1); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x + .32, y, .05, 1); g.fillRect(x + .63, y, .05, 1); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + .37, y + .6); g.lineTo(x + .63, y + .3); g.lineTo(x + .63, y + .45); g.lineTo(x + .37, y + .75); g.fill(); }
      else if (t.wall) { const c = WALLC[t.wall]; g.fillStyle = c[0]; g.fillRect(x, y, 1.01, 1.01); g.fillStyle = `rgba(0,0,0,${hash(x, y, 2) * .1})`; g.fillRect(x, y, 1.01, 1.01); const N = (dx, dy) => { const n = inb(G, x + dx, y + dy) && at(G, x + dx, y + dy); return n && !n.wall; }; g.fillStyle = 'rgba(255,255,255,.3)'; if (N(-1, 0)) g.fillRect(x, y, .05, 1); if (N(1, 0)) g.fillRect(x + .95, y, .05, 1); if (N(0, -1)) g.fillRect(x, y, 1, .05);
        if (face) { const q = g.createLinearGradient(0, y + .42, 0, y + 1); q.addColorStop(0, c[1]); q.addColorStop(1, c[0]); g.fillStyle = q; g.fillRect(x, y + .42, 1.01, .59); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y + .4, 1.01, .035); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + .92, 1.01, .08); }
        if (t.wall === 'drywall') { g.strokeStyle = 'rgba(110,80,40,.55)'; g.lineWidth = .03; g.beginPath(); g.moveTo(x + .5, y); g.lineTo(x + .5, y + 1); g.moveTo(x + .2, y + .2); g.lineTo(x + .35, y + .32); g.stroke(); }
        if (t.wall === 'polymer') { g.fillStyle = '#2aa5c4'; if (face) g.fillRect(x, y + .62, 1.01, .07); } if (t.wall === 'concrete' && face && hash(x, y, 5) > .6) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + hash(x, y, 6) * .7, y + .46, .08, .46); } if (face && hash(x, y, 8) > .8) { g.fillStyle = '#1c2027'; g.fillRect(x + .2, y + .5, .6, .26); g.fillStyle = '#0c0f14'; for (let i = 0; i < 4; i++) g.fillRect(x + .24, y + .54 + i * .055, .52, .02); } if (t.jolt > 0 || t.hp === 1) { g.strokeStyle = 'rgba(20,10,0,.85)'; g.lineWidth = .04; g.beginPath(); g.moveTo(x + .5, y + .45); g.lineTo(x + .35, y + .7); g.lineTo(x + .55, y + .8); g.moveTo(x + .4, y + .66); g.lineTo(x + .1, y + .58); g.stroke(); } }
      else if (t.stone > 13.6) { this.risers = 1; } else if (t.stone > 0) { const E = t.frost ? INK.water : INK.earth; g.lineJoin = 'round'; g.fillStyle = E[1]; g.strokeStyle = E[0]; g.lineWidth = .07; g.beginPath(); g.moveTo(x + .03, y + 1); g.lineTo(x + .05, y + .3); g.lineTo(x + .95, y + .34); g.lineTo(x + .97, y + 1); g.closePath(); g.stroke(); g.fill(); g.fillStyle = E[3]; g.beginPath(); g.moveTo(x + .05, y + .42); g.lineTo(x + .12, y - .12); g.lineTo(x + .42, y - .2); g.lineTo(x + .55, y - .06); g.lineTo(x + .9, y - .14); g.lineTo(x + .95, y + .4); g.closePath(); g.stroke(); g.fill(); g.fillStyle = E[2]; g.fillRect(x + .06, y + .44, .5, .54); g.strokeStyle = E[0]; g.lineWidth = .03; g.beginPath(); for (const k of [.22, .4, .56, .76]) { g.moveTo(x + k, y + .46); g.lineTo(x + k + .03, y + .78 + hash(x, k) * .2); } g.stroke(); }
      else if (t.door) { const vert = at(G, x, Math.max(0, y - 1)).wall && at(G, x, Math.min(G.h - 1, y + 1)).wall, st = t.door === 'steel'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, 1, 1); g.fillStyle = st ? '#8c99a8' : '#b4703c'; const e = st ? '#dbe6ef' : '#e4a56b';
        if (t.open) { if (vert) g.fillRect(x + .1, y, .85, .12); else g.fillRect(x, y + .05, .12, .85); } else if (vert) { g.fillRect(x + .33, y, .34, 1); g.fillStyle = e; g.fillRect(x + .33, y, .06, 1); g.fillStyle = '#222'; g.fillRect(x + .44, y + .74, .12, .1); } else { g.fillRect(x, y + .33, 1, .4); g.fillStyle = e; g.fillRect(x, y + .33, 1, .06); g.fillStyle = '#222'; g.fillRect(x + .76, y + .48, .1, .12); }
        if (st && !t.open) { g.fillStyle = t.brittle ? '#c9f6ff' : '#ffce3a'; g.fillRect(x + (vert ? .46 : .2), y + (vert ? .2 : .5), .12, .12); } if (t.brittle) { g.fillStyle = 'rgba(190,240,255,.65)'; g.fillRect(x, y, 1, 1); g.strokeStyle = '#fff'; g.lineWidth = .035; g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(x + .5, y + .5); g.lineTo(x + hash(i, x), y + hash(y, i)); } g.stroke(); } }
      else if (t.obj === 'crate') { const x = t.x + (t.slid ? t.slid.x * t.slid.t : 0), y = t.y + (t.slid ? t.slid.y * t.slid.t : 0) - .12; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + .1, y + .9, .95, .22); g.fillStyle = '#7a4d26'; g.fillRect(x + .06, y + .1, .88, .88); g.fillStyle = '#c28748'; g.fillRect(x + .06, y + .04, .88, .74); g.strokeStyle = '#6a3f1c'; g.lineWidth = .05; g.strokeRect(x + .12, y + .1, .76, .62); g.beginPath(); g.moveTo(x + .12, y + .72); g.lineTo(x + .88, y + .1); g.stroke(); g.fillStyle = 'rgba(255,230,180,.35)'; g.fillRect(x + .06, y + .04, .88, .05); }
      else if (t.obj === 'bench') { g.fillStyle = '#5d7683'; g.fillRect(x, y + .2, 1, .7); g.fillStyle = '#eef4f7'; g.fillRect(x, y + .1, 1, .62); g.fillStyle = '#35c1a5'; g.beginPath(); g.arc(x + .3, y + .36, .1, 0, T2); g.fill(); g.fillStyle = '#20313b'; g.fillRect(x + .5, y + .22, .34, .24); g.fillStyle = '#7de3ff'; g.fillRect(x + .53, y + .25, .28, .18); }
      else if (t.obj === 'drum') { g.fillStyle = '#7c1420'; g.beginPath(); g.arc(x + .5, y + .56, .36, 0, T2); g.fill(); g.fillStyle = '#e03b3f'; g.beginPath(); g.arc(x + .5, y + .48, .35, 0, T2); g.fill(); g.strokeStyle = '#ff9a8a'; g.lineWidth = .04; g.beginPath(); g.arc(x + .5, y + .48, .25, 0, T2); g.stroke(); g.fillStyle = '#ffd75a'; g.beginPath(); g.moveTo(x + .5, y + .3); g.lineTo(x + .64, y + .58); g.lineTo(x + .36, y + .58); g.fill(); } }
    this.lamps(G, g); g.setTransform(1, 0, 0, 1, 0, 0);
  }
  lamps(G, g) { if (!G.lamps) { G.lamps = []; for (const t of [...G.t].sort((a, b) => hash(a.x, a.y, 3) - hash(b.x, b.y, 3))) if (!t.wall && !t.door && !t.obj && t.floor !== 'road' && t.floor !== 'deep' && !G.lamps.some(l => Math.hypot(l.x - t.x, l.y - t.y) < 5.2)) G.lamps.push({ x: t.x + .5, y: t.y + .5 }); for (let x = 2; x < G.w; x += 6) G.lamps.push({ x: x + .5, y: G.h - 1.5, st: 1 }); if (G.zones) for (const [x, y] of [...G.zones.map(z => [z.x, z.y]), [4, 4], [18, 4], [11, 13.5], [4, 19], [18, 19], [11, 2.5]]) G.lamps.push({ x, y }); }
    const M = NEON[G.m.id] || NEON[G.m.look] || NEON.any; const f = 14, c = this.lc ??= mk(1, 1); c.width = G.w * f; c.height = G.h * f; const q = c.getContext('2d'); q.fillStyle = M[0]; q.fillRect(0, 0, c.width, c.height); q.setTransform(f, 0, 0, f, 0, 0); q.globalCompositeOperation = 'lighter'; G.lamps.forEach((l, i) => { const w = q.createRadialGradient(l.x, l.y, 0, l.x, l.y, 5.6); const k = l.c || (l.st ? M[1][(i + 1) % 2] : M[1][i % 2]); w.addColorStop(0, k); w.addColorStop(.4, k + 'a0'); w.addColorStop(1, k + '00'); q.fillStyle = w; q.beginPath(); for (let j = 0; j < 72; j++) { const a = j / 72 * T2, d = ray(G, l.x, l.y, a, 5.6) + .5; q.lineTo(l.x + Math.cos(a) * d, l.y + Math.sin(a) * d); } q.fill(); });
    g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, G.w, G.h); g.globalCompositeOperation = 'source-over'; }
  blueprint(G) { const g = this.bp.getContext('2d'), s = this.ss; g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, G.w, G.h); G.bpDirty = false; const un = G.t.filter(t => !t.seen); g.fillStyle = '#143f9c'; for (const t of un) g.fillRect(t.x, t.y, 1.02, 1.02);
    g.lineWidth = .025; g.strokeStyle = 'rgba(200,222,255,.14)'; for (const t of un) g.strokeRect(t.x, t.y, 1, 1);
    for (const t of un) { const { x, y } = t; if (!t.known) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, y, 1, 1); g.strokeStyle = 'rgba(200,222,255,.22)'; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + 1, y); g.stroke(); continue; }
      if (t.wall) { const n = { concrete: .5, drywall: .22, polymer: .85, glass: .1 }[t.wall]; g.fillStyle = `rgba(214,230,255,${n})`; g.fillRect(x, y, 1.02, 1.02); if (t.wall === 'drywall') { g.strokeStyle = '#dfeaff'; g.lineWidth = .04; g.setLineDash([.14, .1]); g.strokeRect(x + .06, y + .06, .88, .88); g.setLineDash([]); g.lineWidth = .025; } }
      else if (t.door) { g.strokeStyle = t.door === 'steel' ? '#ffd23f' : '#fff'; g.lineWidth = .1; g.strokeRect(x + .15, y + .15, .7, .7); if (t.door === 'steel') { g.beginPath(); g.moveTo(x + .15, y + .15); g.lineTo(x + .85, y + .85); g.stroke(); } g.lineWidth = .025; }
      else if (t.obj) { g.strokeStyle = 'rgba(225,236,255,.8)'; g.lineWidth = .05; g.strokeRect(x + .15, y + .15, .7, .7); g.lineWidth = .025; } else if (t.floor === 'deep') { g.strokeStyle = 'rgba(190,225,255,.5)'; g.lineWidth = .05; g.beginPath(); g.moveTo(x, y + .5); g.quadraticCurveTo(x + .25, y + .3, x + .5, y + .5); g.quadraticCurveTo(x + .75, y + .7, x + 1, y + .5); g.stroke(); } else if (t.floor === 'timber') { g.fillStyle = 'rgba(255,150,90,.2)'; g.fillRect(x, y, 1, 1); } }
    g.font = '600 .62px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lab = (r, txt, dy = 0) => { const n = un.filter(t => inR(t, r)).length, a = (r[2] - r[0] + 1) * (r[3] - r[1] + 1); if (n < a * .5) return; const x = (r[0] + r[2] + 1) / 2, y = (r[1] + r[3] + 1) / 2 + dy; const w = g.measureText(txt).width + .3; g.fillStyle = '#0c2c73'; g.fillRect(x - w / 2, y - .38, w, .76); g.fillStyle = '#fff'; g.fillText(txt, x, y + .03); };
    const seen = {}; const names = { dry: 'Dry air', halon: 'Halon', damped: 'Foam' }; const hid = r => G.m.unknown.some(u => r[0] >= u[0] && r[1] >= u[1] && r[2] <= u[2] && r[3] <= u[3]); for (const [k, ...r] of G.m.tags) { if (hid(r)) continue; const i = r.join(); seen[i] = (seen[i] ?? -1) + 1; lab(r, names[k], seen[i] * .8); } for (const u of G.m.unknown) lab(u, 'Not surveyed');
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  draw(G, now, ui = {}) { this.glide(G, now); const { g, s } = this, t0 = now / 1000; if (G.dirty) this.statics(G); if (G.bpDirty) this.blueprint(G);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#143f9c'; g.fillRect(0, 0, this.cv.width, this.cv.height); let kx = 0, ky = 0; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (const f of G.fx) if (f.k === 'boom' || f.k === 'rubble' || (f.k === 'spikes' && f.t < .25)) { const k = (1 - f.t / f.life) * .1; kx += (Math.random() - .5) * k * s; ky += (Math.random() - .5) * k * s; }
    for (const f of G.fx) if (f.k === 'imp' && f.z > 1 && f.t < .16) { const q = (1 - f.t / .16) * .09 * s; kx += Math.cos(f.a) * q; ky += Math.sin(f.a) * q; }
    g.setTransform(s, 0, 0, s, this.ox + kx, this.oy + ky); g.drawImage(this.st, 0, 0, G.w, G.h);
    this.tick(G); this.sheet(G, t0, 'water'); this.sheet(G, t0, 'ice'); this.decals(G);
    // floor states
    for (const t of G.t) { const { x, y } = t; if (t.floor === 'deep') { g.strokeStyle = 'rgba(140,225,255,.35)'; g.lineWidth = .045; g.beginPath(); const o = Math.sin(t0 * 1.3 + x * 1.7 + y) * .12; g.moveTo(x, y + .35 + o); g.quadraticCurveTo(x + .5, y + .1 + o, x + 1, y + .35 - o); g.moveTo(x + .2, y + .8 - o); g.quadraticCurveTo(x + .5, y + .65, x + .9, y + .8 + o); g.stroke(); continue; }
      if (t.scorch && !t.wall) { g.fillStyle = 'rgba(12,6,4,.5)'; g.beginPath(); g.ellipse(x + .5, y + .5, .48, .42, hash(x, y) * 3, 0, T2); g.fill(); }
      if (t.rubble) for (let i = 0; i < 7; i++) { const rx = x + .12 + hash(x, y, i) * .72, ry = y + .12 + hash(y, x, i) * .72, r = .06 + hash(i, x, y) * .1; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(rx + .03, ry + .05, r, 0, T2); g.fill(); g.fillStyle = ['#a39a88', '#867c6a', '#c2b69c'][i % 3]; g.beginPath(); g.moveTo(rx - r, ry); g.lineTo(rx - r * .2, ry - r); g.lineTo(rx + r, ry - r * .3); g.lineTo(rx + r * .5, ry + r * .8); g.fill(); }
      if (t.live > 0) { g.strokeStyle = Math.random() < .5 ? '#fff' : '#c7a3ff'; g.lineWidth = .05; g.beginPath(); let px = x + Math.random(), py = y + Math.random(); g.moveTo(px, py); for (let i = 0; i < 3; i++) g.lineTo(px += (Math.random() - .5) * .7, py += (Math.random() - .5) * .7); g.stroke(); } }
    for (const t of G.t) if (t.stone > 13.55) { const k = Math.min(1, (14 - t.stone) / .35); g.fillStyle = '#6b5637'; g.fillRect(t.x + .04, t.y + 1 - k * .95, .92, k * .95); g.fillStyle = '#c29c5e'; g.fillRect(t.x + .04, t.y + 1 - k, .92, k * .6); G.dirty = true; }
    this.exfil(G, t0);
    for (const it of G.items) { if (!at(G, it.x, it.y).seen) continue; if (it.k === 'evidence') { if (it.got) continue; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(it.x - .24, it.y - .13, .56, .42); g.fillStyle = '#f3e3b1'; g.fillRect(it.x - .28, it.y - .2, .56, .42); g.fillStyle = '#c23b3b'; g.fillRect(it.x - .28, it.y - .2, .56, .1); g.strokeStyle = '#fff'; g.lineWidth = .05; g.beginPath(); g.arc(it.x, it.y, .5 + Math.sin(t0 * 4) * .06, 0, T2); g.stroke(); } else { (it.escort || (it.face = 1.2, it.wt = 0), it.kind = 'host', it.down = it.hp <= 0, this.unit(G, it, t0)); g.strokeStyle = it.got ? '#6ff0a8' : it.follow ? '#ffd84a' : '#fff'; g.lineWidth = .06; g.beginPath(); g.arc(it.x, it.y, .54, 0, T2); g.stroke(); } }
    for (const f of G.foes) { if (!alive(f)) { if (at(G, f.x, f.y).seen && !f.sunk) this.unit(G, f, t0); } }
    for (const o of G.ops) if (o.down) this.unit(G, o, t0);
    this.parts(G, 0);
    // orders sit under people
    if (ui.orders) { this.sources(G, ui, t0); this.orders(G, ui, t0); }
    const crowd = []; for (const f of hostile(G)) if (f.seen > .05 || ui.reveal) { crowd.push(f); if (G.pitCmd || G.ffa) { const fc = f.col || '#ff5a79'; g.strokeStyle = fc; g.fillStyle = fc + '33'; g.lineWidth = .055; g.beginPath(); g.ellipse(f.x, f.y, .38, .28, 0, 0, T2); g.fill(); g.stroke(); } } else if (f.ghost && G.time - f.ghost.t < 12) { g.strokeStyle = 'rgba(255,70,130,.85)'; g.lineWidth = .06; g.setLineDash([.14, .12]); g.beginPath(); g.ellipse(f.ghost.x, f.ghost.y, .36, .26, 0, 0, T2); g.stroke(); g.setLineDash([]); }
    for (const o of team(G)) { crowd.push(o); const on = ui.sel === o; g.strokeStyle = o.col; g.fillStyle = o.col + (on ? '55' : '22'); g.lineWidth = on ? .07 : .045; g.beginPath(); g.ellipse(o.x, o.y, on ? .44 : .34, on ? .34 : .25, 0, 0, T2); g.fill(); g.stroke(); if (on) { const c = Math.cos(o.face), n = Math.sin(o.face); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(o.x + c * .68, o.y + n * .56); g.lineTo(o.x + c * .5 - n * .1, o.y + n * .4 + c * .1); g.lineTo(o.x + c * .5 + n * .1, o.y + n * .4 - c * .1); g.fill(); } }
    crowd.sort((a, b) => a.y - b.y); for (const u of crowd) { g.globalAlpha = u.team && !ui.reveal ? Math.min(1, u.seen * 2) : 1; this.unit(G, u, t0); g.globalAlpha = 1; }
    this.shots(G, t0); this.streams(G, t0); this.fxs(G, t0); this.parts(G, 1);
    g.globalCompositeOperation = 'lighter'; for (const t of G.t) if (t.fire > 0) { g.globalAlpha = .33 + .07 * Math.sin(t0 * 13 + t.x * 3); g.drawImage(glow('#ff5a14'), t.x - 1.4, t.y - 1.4, 3.8, 3.8); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    this.clouds(G, t0, 'smoke', INK.soot, .8); this.clouds(G, t0, 'steam', INK.mist, .86);
    // fog of war
    const fg = this.fog.getContext('2d'), h = this.fs; fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'copy'; fg.fillStyle = 'rgba(6,14,48,.5)'; fg.fillRect(0, 0, this.fog.width, this.fog.height); fg.globalCompositeOperation = 'destination-out'; fg.setTransform(h, 0, 0, h, 0, 0);
    for (const o of G.ops) if (o.poly) { const q = fg.createRadialGradient(o.x, o.y, 0, o.x, o.y, 11); q.addColorStop(0, '#000'); q.addColorStop(.7, 'rgba(0,0,0,.95)'); q.addColorStop(1, 'rgba(0,0,0,.35)'); fg.fillStyle = q; fg.beginPath(); fg.moveTo(o.x, o.y); for (let i = 0; i < o.poly.length; i += 2) fg.lineTo(o.poly[i], o.poly[i + 1]); fg.fill(); const c = fg.createRadialGradient(o.x, o.y, .5, o.x, o.y, 1.6); c.addColorStop(0, 'rgba(0,0,0,.9)'); c.addColorStop(1, 'rgba(0,0,0,0)'); fg.fillStyle = c; fg.beginPath(); fg.arc(o.x, o.y, 1.6, 0, T2); fg.fill(); }
    if (!ui.nofog) { g.drawImage(this.fog, 0, 0, G.w, G.h); g.drawImage(this.bp, 0, 0, G.w, G.h); }
    for (const f of G.fx) if (f.k === 'ping') { const k = f.t / f.life; g.strokeStyle = `rgba(224,176,74,${1 - k})`; g.lineWidth = .08; g.beginPath(); g.arc(f.x, f.y, .2 + k * .7, 0, T2); g.stroke(); }
    const vg = g.createRadialGradient(this.cx, this.cy, this.W * .3 / s, this.cx, this.cy, Math.hypot(this.W, this.H) * .56 / s); vg.addColorStop(0, 'rgba(4,8,34,0)'); vg.addColorStop(1, 'rgba(4,8,34,.5)'); if (this.z > 1.05) { g.fillStyle = vg; g.fillRect(-9, -9, G.w + 18, G.h + 18); }
    if (ui.orders) { this.marks(G, ui, t0); if (ui.aim) this.aim(G, ui); }
    if (!ui.orders) return; for (const u of [...team(G), ...hostile(G).filter(f => f.seen > .5)]) { const pitFoe = u.team === 1 && (G.pitCmd || G.ffa); if (u.hp < u.max || u.stun > 0 || pitFoe) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(u.x - .4, u.y - 1.62, .8, .1); g.fillStyle = u.team ? (u.col || '#ff4d8d') : '#7af0ac'; g.fillRect(u.x - .4, u.y - 1.62, .8 * Math.max(0, u.hp) / u.max, .11); if (pitFoe) { g.font = '700 .23px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = u.col || '#ff5a79'; g.fillText((u.call || u.name).toUpperCase(), u.x, u.y - 1.82); } } if (u.stun > .2) { g.strokeStyle = '#ffe36b'; g.lineWidth = .06; for (let i = 0; i < 3; i++) { const a = t0 * 5 + i * 2.1; g.beginPath(); g.arc(u.x + Math.cos(a) * .3, u.y - 1.4 + Math.sin(a) * .1, .05, 0, T2); g.stroke(); } } }
    this.barks(G, t0);
  }
  // ---- people: a jointed 3D skeleton (forward, side, up) posed in code and projected into the scene ----
  rigs = new WeakMap();
  // the element answers the body while it winds up (clean additive arcs & streaks)
  gather(u, S, t0) { const el = { burner: 'fire', ember: 'fire', gale: 'air', mason: 'earth', rime: 'water', shock: 'shock' }[u.kind] || u.id, k = u.charge ? u.charge.k : u.wind ? 1 - u.wind.t / u.wind.d : 0; if (!k || !INK[el]) return;
    if (el === 'shock') { for (const h of S.hands) this.arc(u.x + h[0], u.y + h[1], u.x + h[0] + (Math.random() - .5) * .55, u.y + h[1] - .28); return; }
    const g = this.g, C = INK[el], z = u.charge ? 1.4 : 1; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (el === 'fire') for (const h of S.hands) { g.globalAlpha = .7 * k; g.drawImage(glow(C[1]), u.x + h[0] - .55 * z, u.y + h[1] - .55 * z, 1.1 * z, 1.1 * z); g.globalAlpha = .92; g.strokeStyle = C[3]; g.lineWidth = .07 * k * z + .02; g.beginPath(); g.moveTo(u.x + h[0], u.y + h[1]); g.lineTo(u.x + h[0] + Math.sin(t0 * 24) * .06, u.y + h[1] - .38 * k * z); g.stroke(); }
    else if (el === 'water') { const a = t0 * 8.5; for (const [c, w, al] of [[2, .085, .65], [4, .03, .9]]) { g.strokeStyle = C[c]; g.globalAlpha = al * (.4 + k * .6); g.lineWidth = w * (.5 + k * .5) * z; g.beginPath(); g.ellipse(u.x, u.y - .5, .52 * z, .2 * z, -.2, a, a + 1.4 + k * 2.8); g.stroke(); } }
    else if (el === 'earth') { g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 3; i++) { const a = i * 2.1 + t0 * 3, y = u.y + Math.sin(a) * .25 - k * (.3 + hash(i, 3) * .45) * z; this.rock(u.x + Math.cos(a) * .5, y, (.07 + hash(i, 5) * .05) * z, i + 1); } }
    else for (let i = 0; i < 2; i++) { const a = t0 * 11 + i * 3.1; for (const [c, w, al] of [[2, .065, .65], [4, .025, .9]]) { g.strokeStyle = C[c]; g.globalAlpha = al * (.45 + k * .55); g.lineWidth = w; g.beginPath(); g.ellipse(u.x, u.y - .22 - i * .32, (.5 - i * .06) * z * (.55 + k * .45), .15 * z, 0, a, a + 2.2 + k * 1.4); g.stroke(); } }
    g.restore(); }
  ward(u, t0) { const g = this.g, C = INK[u.team ? 'fire' : u.id], a = u.face, x = u.x + Math.cos(a) * .5, y = u.y + Math.sin(a) * .42, p = u.guardT > 0 ? 1.15 : .92, nx = -Math.sin(a), ny = Math.cos(a); if (!C) return;
    if (u.id === 'earth') { for (const i of ny > 0 ? [-1, 0, 1] : [1, 0, -1]) this.tooth(x + nx * i * .26, y + ny * i * .22 + .1, (i ? .68 : .85) * p, .17, 0); return; }
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const rx = (.18 + Math.abs(nx) * .26) * p, ry = .46 * p, q0 = t0 * 9;
    for (const [c, w, al] of [[2, .12, .55], [4, .035, .9]]) { g.strokeStyle = C[c]; g.globalAlpha = al; g.lineWidth = w; g.beginPath(); g.ellipse(x, y - .48, rx, ry, 0, q0, q0 + 4.4); g.stroke(); }
    g.globalAlpha = .35; g.drawImage(glow(C[2]), x - .65 * p, y - .48 - .65 * p, 1.3 * p, 1.3 * p);
    g.restore(); }
  clouds(G, t0, key, ink, al) { const g = this.g, T = G.t.filter(t => t[key] > .14 && t.seen); if (!T.length) return; g.globalAlpha = al; ink.forEach((c, i) => { g.fillStyle = c; g.beginPath(); for (const t of T) for (let j = 0; j < 3; j++) { const o = beat(t0 * .5) * .35 + hash(t.x, t.y, j) * 9, x = t.x + .5 + Math.sin(o) * .1 + (hash(t.x, j, 1) - .5) * .7, y = t.y + .5 + Math.cos(o) * .08 + (hash(j, t.y, 2) - .5) * .7, q = Math.min(1, t[key] * 1.3) * (.42 + hash(t.y, t.x, j) * .22) * [1, .86, .42][i]; const dx = i === 2 ? -.12 : 0; g.moveTo(x + dx + q, y + dx); g.arc(x + dx, y + dx, q, 0, T2); } g.fill(); }); g.globalAlpha = 1; }
  // sleek 60fps additive anime velocity streaks & glowing cores (paired with 3D WebGL projectiles in View3)
  comet(el, n, len, z, id) { const g = this.g, C = INK[el]; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const L = 1.15 * len * z, w = .2 * z;
    g.fillStyle = C[2]; g.globalAlpha = .58; g.beginPath(); g.moveTo(.45 * z, 0); g.lineTo(-L * .2, -w); g.lineTo(-L, 0); g.lineTo(-L * .2, w); g.closePath(); g.fill();
    g.fillStyle = C[4]; g.globalAlpha = .92; g.beginPath(); g.moveTo(.42 * z, 0); g.lineTo(-L * .1, -w * .42); g.lineTo(-L * .72, 0); g.lineTo(-L * .1, w * .42); g.closePath(); g.fill();
    g.restore(); }
  shots(G, t0) { const g = this.g, is3 = typeof View3 !== 'undefined' && this instanceof View3; for (const s of G.shots) { if (s.k === 'spike') continue; if (s.k === 'bolt') { this.arc(s.src.x, s.src.y, s.x, s.y); continue; }
      g.fillStyle = 'rgba(0,0,10,.22)'; g.beginPath(); g.ellipse(s.x, s.y, .24, .09, 0, 0, T2); g.fill();
      g.save(); g.translate(0, -.5); const run = s.R - s.d, len = Math.min(1.2, .35 + run * .3);
      const lc = { flame: INK.fire[1], ice: INK.water[2], gust: INK.air[2], disc: INK.earth[2], shrap: INK.earth[2], bullet: '#ffe29a' }[s.k];
      if (lc) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = s.k === 'bullet' ? .28 : .46; const gr = s.k === 'bullet' ? .9 : 1.35; g.drawImage(glow(lc), s.x - gr, s.y - gr, gr * 2, gr * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      if (s.k === 'bullet') {
        g.strokeStyle = '#ffe29a'; g.globalAlpha = .72; g.lineWidth = .055; g.beginPath(); g.moveTo(-.72 * len, 0); g.lineTo(.2, 0); g.stroke();
        g.strokeStyle = '#fff8e0'; g.globalAlpha = .96; g.lineWidth = .024; g.beginPath(); g.moveTo(-.42 * len, 0); g.lineTo(.22, 0); g.stroke();
      } else if (s.k === 'flame') {
        const wv = Math.sin(t0 * 28 + (s.id || 0)) * .16;
        if (!is3) this.comet('fire', 0, len, .95, s.id | 0);
        g.strokeStyle = INK.fire[2]; g.globalAlpha = .78; g.lineWidth = .11; g.beginPath(); g.moveTo(-1.25 * len, wv * .9); g.quadraticCurveTo(-.55 * len, -wv, .22, 0); g.stroke();
        g.strokeStyle = INK.fire[4]; g.globalAlpha = .95; g.lineWidth = .04; g.beginPath(); g.moveTo(-.78 * len, -wv * .4); g.quadraticCurveTo(-.32 * len, wv * .6, .28, 0); g.stroke();
        for (const y of [-1, 1]) { g.strokeStyle = INK.fire[3]; g.globalAlpha = .6; g.lineWidth = .028; g.beginPath(); g.moveTo(-1.0 * len, y * .22 + wv * .3); g.lineTo(-.1, y * .06); g.stroke(); }
      } else if (s.k === 'ice') {
        if (!is3) this.comet('water', 0, len, .88, s.id | 0);
        g.strokeStyle = INK.water[2]; g.globalAlpha = .72; g.lineWidth = .07; g.beginPath(); g.moveTo(-1.05 * len, 0); g.lineTo(.36, 0); g.stroke();
        g.strokeStyle = '#ffffff'; g.globalAlpha = .95; g.lineWidth = .028; g.beginPath(); g.moveTo(-.6 * len, 0); g.lineTo(.42, 0); g.stroke();
        for (const y of [-1, 1]) { g.strokeStyle = INK.water[3]; g.globalAlpha = .55; g.lineWidth = .022; g.beginPath(); g.moveTo(-.8 * len, y * .16); g.lineTo(.02, y * .04); g.stroke(); }
      } else if (s.k === 'shrap') {
        g.strokeStyle = INK.earth[3]; g.globalAlpha = .8; g.lineWidth = .045; g.beginPath(); g.moveTo(-.62 * len, 0); g.lineTo(.06, 0); g.stroke();
        if (!is3) { g.globalCompositeOperation = 'source-over'; this.rock(0, 0, .15, 1 + (s.id | 0) % 3); }
      } else if (s.k === 'disc') {
        if (!is3) { g.globalCompositeOperation = 'source-over'; this.rock(0, 0, .42, 1 + (s.id | 0) % 3); g.globalCompositeOperation = 'lighter'; }
        g.strokeStyle = INK.earth[3]; g.globalAlpha = .7; g.lineWidth = .05; for (let j = 0; j < 2; j++) { g.beginPath(); g.ellipse(-.38 - j * .28, 0, .09, .36 - j * .07, 0, -.9, .9); g.stroke(); }
      } else if (s.proj === 'arrow') {
        g.strokeStyle = INK.air[2]; g.globalAlpha = .72; g.lineWidth = .065; g.beginPath(); g.moveTo(-1.05 * len, 0); g.lineTo(.28, 0); g.stroke();
        g.strokeStyle = '#ffffff'; g.globalAlpha = .96; g.lineWidth = .028; g.beginPath(); g.moveTo(-.72 * len, 0); g.lineTo(.42, 0); g.stroke();
        g.fillStyle = '#e8fff8'; g.beginPath(); g.moveTo(.5, 0); g.lineTo(.24, -.09); g.lineTo(.24, .09); g.closePath(); g.fill();
        for (const y of [-1, 1]) { g.strokeStyle = INK.air[3]; g.globalAlpha = .8; g.lineWidth = .024; g.beginPath(); g.moveTo(-.88 * len, y * .14); g.lineTo(-.64 * len, y * .03); g.stroke(); }
      } else if (s.k === 'gust') {
        for (const [c, w, a, dx, r] of [[1, .095, .48, -.24, .52], [2, .085, .7, 0, .48], [4, .035, .96, .1, .42]]) { g.strokeStyle = INK.air[c]; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.arc(dx, 0, r, -1.08, 1.08); g.stroke(); }
        for (const y of [-1, 1]) { g.strokeStyle = INK.air[3]; g.globalAlpha = .56; g.lineWidth = .026; g.beginPath(); g.moveTo(-1.05 * len, y * .28); g.quadraticCurveTo(-.55 * len, y * .14, -.05, y * .18); g.stroke(); }
      }
      g.restore(); g.restore(); } }
  rock(x, y, r, seed) { const g = this.g, P = []; for (let i = 0; i < 8; i++) { const a = i / 8 * T2, q = r * (.8 + hash(i, seed | 0) * .32); P.push([x + Math.cos(a) * q * 1.1, y + Math.sin(a) * q * .86]); } const E = INK.earth; g.lineJoin = 'round'; g.beginPath(); for (const p of P) g.lineTo(...p); g.closePath(); g.fillStyle = E[2]; g.fill(); g.strokeStyle = E[0]; g.lineWidth = r * .13; g.stroke(); const c = [x - r * .12, y - r * .1]; g.fillStyle = E[1]; g.beginPath(); g.moveTo(...c); for (const i of [0, 1, 2, 3]) g.lineTo(...P[i]); g.fill(); g.fillStyle = E[3]; g.beginPath(); g.moveTo(...c); for (const i of [5, 6, 7]) g.lineTo(...P[i]); g.fill(); g.strokeStyle = E[0]; g.lineWidth = r * .06; g.beginPath(); for (const i of [0, 3, 5]) { g.moveTo(...c); g.lineTo(c[0] + (P[i][0] - c[0]) * .8, c[1] + (P[i][1] - c[1]) * .8); } g.stroke(); }
  // a slab of ground forced upward: lit face, shadow face, broken top, strata lines
  tooth(x, y, h, w, lean) { if (h < .03) return; const g = this.g, E = INK.earth, tx = x + lean, ty = y - h, s = hash(x * 3 | 0, w * 40 | 0); g.lineJoin = 'round'; const A = [x - w, y], B = [x + w * .25, y + w * .32], C = [x + w, y - w * .1], tl = [tx - w * .5, ty + h * .13], tm = [tx + w * (.1 + s * .15), ty], tr = [tx + w * .55, ty + h * (.2 + s * .1)], bm = [tx + w * .18, ty + h * .2]; const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (const q of p) g.lineTo(...q); g.closePath(); g.fill(); }; g.beginPath(); for (const q of [A, B, C, tr, tm, tl]) g.lineTo(...q); g.closePath(); g.strokeStyle = E[0]; g.lineWidth = .075; g.stroke(); poly(E[2], A, B, bm, tl); poly(E[1], B, C, tr, bm); poly(E[3], tl, bm, tr, tm); g.strokeStyle = E[0]; g.lineWidth = .025; g.beginPath(); for (const k of [.3, .62]) { g.moveTo(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k - h * .08); g.lineTo(tl[0] + (bm[0] - tl[0]) * k, tl[1] + (bm[1] - tl[1]) * k + h * .22); } g.stroke(); g.strokeStyle = E[4]; g.beginPath(); g.moveTo(A[0] + .02, A[1] - h * .1); g.lineTo(tl[0] + .02, tl[1] + .02); g.stroke(); }
  crystal(x, y, h, w, lean) { const g = this.g, W = INK.water, tx = x + lean, ty = y - h; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - w, y - h * .15); g.lineTo(x, y + w * .3); g.lineTo(x + w, y - h * .15); g.lineTo(tx, ty); g.closePath(); g.strokeStyle = W[0]; g.lineWidth = .05; g.stroke(); g.fillStyle = W[2]; g.fill(); g.fillStyle = W[3]; g.beginPath(); g.moveTo(x - w, y - h * .15); g.lineTo(x, y + w * .3); g.lineTo(tx, ty); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - w * .8, y - h * .2); g.lineTo(x - w * .35, y - h * .1); g.lineTo(tx, ty); g.fill(); }
  // sleek additive impact: bright flash core, expanding double shockwave ring, sharp directional spark needles
  impact(f, k) { const g = this.g, C = INK[f.el] || INK.air, z = f.z, id = (f.x * 31 + f.y * 17) | 0, e = 1 - (1 - k) * (1 - k), q = 1 - k;
    g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    g.globalAlpha = q * .82; g.drawImage(glow(C[1]), -z * 1.75, -z * 1.75, z * 3.5, z * 3.5);
    if (k < .32) {
      const f0 = 1 - k / .32;
      g.fillStyle = '#ffffff'; g.globalAlpha = f0; g.beginPath(); g.arc(0, 0, z * (.34 + k * .6), 0, T2); g.fill();
      g.strokeStyle = C[3]; g.lineWidth = .06 * f0 + .015;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .2; g.beginPath(); g.moveTo(Math.cos(a) * -z * 1.15 * f0, Math.sin(a) * -z * 1.15 * f0); g.lineTo(Math.cos(a) * z * 1.15 * f0, Math.sin(a) * z * 1.15 * f0); g.stroke(); }
    }
    const r = z * (.25 + e * 1.05);
    g.strokeStyle = C[2]; g.globalAlpha = q * .88; g.lineWidth = .085 * q + .012; g.beginPath(); g.arc(0, 0, r, 0, T2); g.stroke();
    g.strokeStyle = '#ffffff'; g.globalAlpha = q * .75; g.lineWidth = .03 * q + .008; g.beginPath(); g.arc(0, 0, r * .78, 0, T2); g.stroke();
    const nRay = f.round ? 8 : 6;
    for (let i = 0; i < nRay; i++) {
      const sp = f.round ? (i / nRay * T2 + hash(i, id) * .25) : ((i / (nRay - 1) - .5) * 1.65 + (hash(i, id) - .5) * .2);
      const r0 = z * (.18 + e * .52), r1 = r0 + z * (.55 * q + .08) * (.7 + hash(i, id, 3) * .5);
      g.strokeStyle = i % 2 ? '#ffffff' : C[3]; g.globalAlpha = q * .92; g.lineWidth = .038 * q + .01;
      g.beginPath(); g.moveTo(Math.cos(sp) * r0, Math.sin(sp) * r0); g.lineTo(Math.cos(sp) * r1, Math.sin(sp) * r1); g.stroke();
    }
    g.restore(); }
  // a twister of stacked rings
  twister(x, y, h, w, n, fade, el = 'air') { const g = this.g; g.lineCap = 'round'; for (const [c, lw] of [[0, .13], [2, .085], [4, .035]]) { g.strokeStyle = INK[el][c]; for (let i = 0; i < 8; i++) { if (hash(i, 7) < fade) continue; const k = i / 7, sway = Math.sin(n * .9 + i * .7) * .12 * k, st = n * 1.3 + i * 1.1; g.lineWidth = lw * (1 - fade * .6); g.beginPath(); g.ellipse(x + sway, y - k * h, w * (.35 + k * .75), w * (.12 + k * .2), -.1, st, st + 4.4); g.stroke(); } } }
  pillar(f, k, n) { const g = this.g, C = INK.fire, up = k < .22 ? k / .22 : 1, die = k > .55 ? (k - .55) / .45 : 0, h = f.h * up, w = .46 * (1 - die * .75); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - die; g.drawImage(glow('#ff5a14'), f.x - 1.7, f.y - h * .5 - 1.9, 3.4, 3.8); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    [[0, 1.12], [1, .95], [2, .66], [3, .4], [4, .2]].forEach(([c, s]) => { if (die > .75 && c > 2) return; g.fillStyle = C[c]; g.beginPath(); const W = w * s, H = h * (.62 + s * .38); g.moveTo(f.x - W * 1.35, f.y); for (let i = 1; i < 5; i++) g.lineTo(f.x - W * (.95 - i * .11) + (hash(i, n, c) - .5) * .14, f.y - H * i * .2 ); g.lineTo(f.x + (hash(n, c) - .5) * .22, f.y - H); for (let i = 4; i > 0; i--) g.lineTo(f.x + W * (.95 - i * .11) + (hash(n, i, c) - .5) * .14, f.y - H * i * .2 + .06); g.lineTo(f.x + W * 1.35, f.y); g.quadraticCurveTo(f.x, f.y + W * .6, f.x - W * 1.35, f.y); g.fill(); });
    g.lineCap = 'round'; for (const [y, r, c, o] of [[.32, .85, '#e0260c', 0], [.7, .58, '#ffe24d', 2]]) { g.strokeStyle = c; g.lineWidth = .08 * (1 - die) + .01; g.beginPath(); g.ellipse(f.x, f.y - h * y, r * (.7 + k * .6), r * .28, .12, n * .8 + o, n * .8 + o + 4.3); g.stroke(); } }
  iceBlock(u) { const g = this.g; g.fillStyle = 'rgba(150,225,250,.5)'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = .045; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * T2 + .3, r = .46 + hash(i, u.id || 0) * .14; g.lineTo(u.x + Math.cos(a) * r, u.y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(u.x - .3, u.y - .1); g.lineTo(u.x - .05, u.y - .38); g.lineTo(u.x + .06, u.y - .34); g.lineTo(u.x - .24, u.y + .04); g.fill(); for (let i = 0; i < 5; i++) { const a = i / 5 * T2 + .6; this.crystal(u.x + Math.cos(a) * .44, u.y + Math.sin(a) * .36 + .1, .24 + hash(i, 4) * .16, .08, Math.cos(a) * .1); } }
  arc(x, y, x2, y2) { const g = this.g, d = Math.hypot(x2 - x, y2 - y), n = Math.max(3, d * 3 | 0), a = Math.atan2(y2 - y, x2 - x); const P = [[x, y]]; for (let i = 1; i < n; i++) { const o = (Math.random() - .5) * .5; P.push([x + (x2 - x) * i / n - Math.sin(a) * o, y + (y2 - y) * i / n + Math.cos(a) * o]); } P.push([x2, y2]); g.lineJoin = 'round'; for (const [w, c] of [[.24, 'rgba(150,90,255,.35)'], [.1, '#c7a3ff'], [.04, '#fff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const p of P) g.lineTo(...p); g.stroke(); } g.strokeStyle = '#d9c0ff'; g.lineWidth = .035; for (let i = 1; i < P.length - 1; i += 2) { g.beginPath(); g.moveTo(...P[i]); g.lineTo(P[i][0] + (Math.random() - .5) * .8, P[i][1] + (Math.random() - .5) * .8); g.stroke(); } }
  // joined sheets of water or ice, drawn once to a half-size layer
  sheet(G, t0, k) { const T = G.t.filter(t => k === 'ice' ? t.ice > 0 : t.water > .1 && !t.ice && t.floor !== 'grate' && t.floor !== 'deep' && !t.wall).filter(t => !t.obj && !(t.stone > 0)); if (!T.length) return; const { g, s } = this, c = this['l' + k] ??= mk(1, 1), h = this.fs; if (c.width !== (G.w * h | 0)) { c.width = G.w * h | 0; c.height = G.h * h | 0; } const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(h, 0, 0, h, 0, 0); const key = new Set(T);
    const lay = (col, r) => { q.fillStyle = col; for (const t of T) { const w = r * (k === 'ice' ? 1 : .75 + Math.min(1, t.water) * .25); blob(q, t.x, t.y, w); for (const [dx, dy] of [[1, 0], [0, 1]]) { const n = inb(G, t.x + dx, t.y + dy) && at(G, t.x + dx, t.y + dy); if (key.has(n)) q.fillRect(t.x + .5 - (dx ? 0 : w * .8), t.y + .5 - (dy ? 0 : w * .8), dx ? 1 : w * 1.6, dy ? 1 : w * 1.6); } } };
    if (k === 'ice') { lay('#4f9fc0', .58); lay('#d3f3fd', .53); } else { lay('#12384e', .56); lay('#2f8fb8', .5); lay('#3ba3cc', .4); }
    q.globalCompositeOperation = 'source-atop'; if (k === 'ice') { q.strokeStyle = 'rgba(70,150,185,.8)'; q.lineWidth = .03; for (const t of T) { q.beginPath(); for (let i = 0; i < 3; i++) { q.moveTo(t.x + .5, t.y + .5); q.lineTo(t.x + hash(t.x, t.y, i) * 1.2 - .1, t.y + hash(t.y, t.x, i) * 1.2 - .1); } q.stroke(); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.moveTo(t.x + .1, t.y + .5); q.lineTo(t.x + .5, t.y + .1); q.lineTo(t.x + .62, t.y + .1); q.lineTo(t.x + .1, t.y + .62); q.fill(); } } else { q.strokeStyle = 'rgba(205,246,255,.6)'; q.lineWidth = .045; q.lineCap = 'round'; for (const t of T) for (let i = 0; i < 2; i++) { const o = Math.sin(t0 * 1.6 + t.x * 2 + t.y + i * 2) * .12, y = t.y + .28 + i * .45; q.beginPath(); q.moveTo(t.x + .1 + o, y); q.quadraticCurveTo(t.x + .35, y - .12, t.x + .55 + o, y); q.quadraticCurveTo(t.x + .72, y + .1, t.x + .88 + o, y); q.stroke(); } } q.globalCompositeOperation = 'source-over';
    g.globalAlpha = k === 'ice' ? .92 : .72; g.drawImage(c, 0, 0, G.w, G.h); g.globalAlpha = 1; }
  decals(G) { const g = this.g; for (const d of G.decals || []) { if (d.k === 'crack') { g.strokeStyle = 'rgba(15,10,5,.75)'; g.lineWidth = .07; const c = Math.cos(d.a), n = Math.sin(d.a), j = i => (hash(d.x * 9, d.y * 7, i) - .5) * .4; g.beginPath(); g.moveTo(d.x - c * .2, d.y - n * .2); g.lineTo(d.x - n * j(1), d.y + c * j(1)); g.lineTo(d.x + c * .2, d.y + n * .2); g.moveTo(d.x, d.y); g.lineTo(d.x - n * j(2) * 1.8, d.y + c * j(2) * 1.8); g.stroke(); } else if (d.k === 'scorch') { g.fillStyle = 'rgba(14,7,5,.62)'; g.beginPath(); g.ellipse(d.x, d.y, .32 * (d.z || 1), .24 * (d.z || 1), d.a, 0, T2); g.fill(); } else { g.strokeStyle = 'rgba(215,247,255,.6)'; g.lineWidth = .035; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * T2 + d.a, r = .24 + hash(d.x, d.y, i) * .22; g.moveTo(d.x, d.y); g.lineTo(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r); g.moveTo(d.x + Math.cos(a) * r * .6, d.y + Math.sin(a) * r * .6); g.lineTo(d.x + Math.cos(a + .5) * r * .85, d.y + Math.sin(a + .5) * r * .85); } g.stroke(); } } }
  // ---- particles: matter with weight. They run on game time, so pausing freezes them mid-air. ----
  add(k, x, y, vx, vy, life, z, o) { if (this.P.length < 650) this.P.push({ k, x, y, vx, vy, t: 0, life, z, r: Math.random() * 6.3, vr: (Math.random() - .5) * 9, drag: 1, up: 0, ...o }); }
  tick(G) { if (this.pg !== G) { this.pg = G; this.P = []; this.lt = G.time; this.fseen = new WeakSet(); } const dt = clamp(G.time - this.lt, 0, .1); this.lt = G.time; this.dt = dt; const R = Math.random, J = n => (R() - .5) * 2 * n; const many = (n, fn) => { let c = n * dt; while (c > R()) { fn(); c--; } };
    if (dt > 0) { for (const t of G.t) if (t.fire > 0 && t.seen) { const k = Math.min(1, t.fire / 1.2); many(7 * k, () => this.add('fire', t.x + .08 + R() * .84, t.y + .45 + R() * .5, J(.3), -1.7 - R() * 1.4, .4 + R() * .3, .15 + R() * .1 * k, { a: .5 })); many(2.5, () => this.add('ember', t.x + R(), t.y + R() * .8, J(.6), -1.8 - R(), .7 + R() * .6, .05)); }
      for (const u of [...G.ops, ...G.foes]) { if (!alive(u)) continue; 
        if (u.burn > 0) many(30, () => this.add('fire', u.x + J(.28), u.y + J(.24), J(.4), -1.9 - R(), .35 + R() * .25, .17));
        const el = { burner: 'fire' }[u.kind] || u.id; if ((u.charge || u.wind) && INK[el]) { const h = this.rigs.get(u)?.hands?.[0] || [0, -.5], hx = u.x + h[0], hy = u.y + h[1]; many(u.charge ? 46 : 22, () => { const a = R() * T2, d = .9; this.add({ fire: 'fire', water: 'drop', earth: 'stone', air: 'wisp' }[el], hx + Math.cos(a) * d, hy + Math.sin(a) * d, -Math.cos(a) * 3.4, -Math.sin(a) * 3.4, .25, el === 'fire' ? .1 : el === 'air' ? .35 : .09); }); } }
      for (const s of G.shots) { if (s.k === 'ice') many(45, () => this.add('drop', s.x, s.y, J(.9) + s.vx * .1, J(.9) + s.vy * .1, .35, .05)); if (s.k === 'gust') many(40, () => this.add('wisp', s.x + J(.5), s.y - .5 + J(.5), s.vx * .5, s.vy * .5, .3, .5)); if (s.k === 'disc') many(50, () => this.add('stone', s.x, s.y, J(1), J(1), .4, .06)); if (s.k === 'spike') many(70, () => this.add('dust', s.x + J(.2), s.y + J(.2), J(1.6), J(1.6) - .4, .5, .26)); }
      for (const S of G.streams || []) { if (typeof streamPos !== 'function') continue; const pos = streamPos(S), k = { fire: 'fire', water: S.sub === 'ice_wall' ? 'shard' : 'drop', earth: 'stone', air: 'wisp' }[S.el] || 'wisp'; many(S.idx < S.pts.length - 1 ? 75 : 22, () => this.add(k, pos.x + J(.3), pos.y - (S.el === 'air' ? .4 : .15) + J(.25), Math.cos(pos.a) * 2.2 + J(1.4), Math.sin(pos.a) * 2.2 + J(1.4) - (S.el === 'fire' ? 1.1 : 0), .35 + R() * .2, .12 + R() * .1)); }
      const mod = G.mod || 'none';
      if (mod === 'tide' || (G.m?.outdoor && mod === 'none')) many(mod === 'tide' ? 18 : 6, () => { const rx = this.cx + J(9), ry = this.cy + J(7); this.add('drop', rx, ry - 1.5, -1.2, 7.5, .28, .06, { drag: 0 }); });
      else if (mod === 'surge') many(14, () => this.add('ember', this.cx + J(9), this.cy + J(7), J(1.1), -1.8 - R(), .8 + R() * .5, .055, { drag: .4 }));
      else if (mod === 'squall') many(16, () => this.add('wisp', this.cx + J(9), this.cy + J(7), 7 + R() * 4, 1.5 + J(1), .38, .35, { drag: 0 }));
      else if (mod === 'blackout') many(5, () => this.add('shard', this.cx + J(8), this.cy + J(6), J(1.5), -1 - R(), .32, .05, { drag: 1 })); }
    const ex = (k, f, n, v, life, z, o) => { for (let i = 0; i < n; i++) { const a = f.a !== undefined && o?.cone ? f.a + J(o.cone) : R() * T2, q = v * (.35 + R() * .8); this.add(k, f.x + J(.12), f.y + J(.12), Math.cos(a) * q, Math.sin(a) * q, life * (.6 + R() * .6), z * (.5 + R() * .8), o); } };
    for (const f of G.fx) { if (this.fseen.has(f)) continue; this.fseen.add(f); switch (f.k) {
      case 'rock': case 'spikes': ex('stone', f, 16, 5, .55, .13, { drag: 4, cone: 1.3 }); ex('dust', f, 14, 3.4, .75, .34, { drag: 4 }); break; case 'chips': ex('shard', f, 13, 5, .4, .13, { drag: 4, cone: 1.2 }); break;
      case 'rubble': ex('stone', f, 34, 7, .8, .2, { drag: 4, cone: .9 }); ex('dust', f, 34, 5, 1.1, .5, { drag: 4, cone: 1.3 }); break; case 'glass': ex('shard', f, 34, 6, .6, .14, { drag: 4, cone: .9 }); break;
      case 'crystal': ex('shard', f, f.r * 22, 4, .5, .1, { drag: 4 }); ex('mist', f, f.r * 6, 2, .7, .22, { drag: 3 }); break; case 'steamy': ex('mist', f, 9, 1.6, .7, .24, { drag: 2 }); break; case 'splash': ex('drop', f, 26, 5, .6, .13, { drag: 3 }); break;
      case 'dust': ex('dust', f, 12, 3, .7, .3, { drag: 4 }); break; case 'halon': ex('mist', f, 40, 6, 1, .5, { drag: 3 }); break; case 'imp': { const k = { fire: 'fire', water: 'drop', earth: 'stone', air: 'wisp' }[f.el]; ex(k, f, 9 * f.z + 3, 6.5, .45, { fire: .16, water: .12, earth: .2, air: .5 }[f.el], { drag: 4, cone: f.round ? 3.2 : 1 }); if (f.el === 'fire') ex('soot', f, 5 * f.z, 2.6, .7, .2, { drag: 3 }); if (f.el === 'earth') ex('dust', f, 9, 3, .7, .3, { drag: 4 }); break; }
      case 'planks': ex('plank', f, 13, 6, .8, .3, { drag: 4, cone: 1 }); ex('dust', f, 10, 3, .7, .3, { drag: 4 }); break; case 'block': ex({ fire: 'fire', water: 'drop', earth: 'stone', air: 'wisp' }[f.el], f, 9, 4, .4, f.el === 'air' ? .5 : .13, { drag: 4, cone: 1.4 }); break;
      case 'whoosh': ex('dust', f, 8, 6, .4, .2, { drag: 4, cone: .5 }); break; case 'burst': ex('fire', f, 14, 4, .5, .2, { drag: 4 }); ex('ember', f, 12, 4, .8, .05, { drag: 2 }); break; case 'boom': ex('fire', f, 40, 8, .7, .34, { drag: 4 }); ex('ember', f, 30, 9, 1, .07, { drag: 2 }); ex('soot', f, 22, 4, 1.3, .55, { drag: 3 }); ex('stone', f, 14, 8, .7, .15, { drag: 4 }); break;
      case 'wave': { const a = Math.atan2(f.y2 - f.y, f.x2 - f.x), d = Math.hypot(f.x2 - f.x, f.y2 - f.y); for (let i = 0; i < 30; i++) { const o = J(.8), v = d / .5 * (.6 + R() * .5); this.add('drop', f.x - Math.sin(a) * o, f.y + Math.cos(a) * o, Math.cos(a) * v, Math.sin(a) * v, .45 + R() * .25, .07 + R() * .07, { hard: 1, drag: .6 }); } break; }
      case 'sweep': { const n = 34; for (let i = 0; i < n; i++) { const o = (i / n - .5) * 3, tx = f.x2 - Math.sin(f.a) * o, ty = f.y2 + Math.cos(f.a) * o, q = R() * .25 + .22; this.add('fire', f.x, f.y, (tx - f.x) / q, (ty - f.y) / q, q + .12, .2, { hard: 1, drag: 0 }); } break; }
      case 'wind': for (let i = 0; i < 48; i++) { const a = f.a + J(.52), v = 9 + R() * 8, d = R() * .8; this.add(i % 6 ? 'wisp' : 'dust', f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, Math.cos(a) * v, Math.sin(a) * v, .3 + R() * .3, i % 6 ? .9 : .26, { hard: 1, drag: 1.5 }); } break;
      case 'vac': for (let i = 0; i < 40; i++) { const a = R() * T2, d = 2 + R() * .4; this.add('wisp', f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, -Math.cos(a) * 5 - Math.sin(a) * 2.5, -Math.sin(a) * 5 + Math.cos(a) * 2.5, .42, .6, { drag: 0 }); } break; } }
    for (const p of this.P) { p.t += dt; const q = Math.exp(-p.drag * dt); p.vx *= q; p.vy *= q; const x = p.x + p.vx * dt, y = p.y + p.vy * dt; if (p.hard && inb(G, x, y) && opaque(at(G, x, y))) { p.vx *= -.15; p.vy *= -.15; p.vx += J(1.5); p.vy += J(1.5); p.hard = 0; p.drag = 5; } else { p.x = x; p.y = y; } p.r += p.vr * dt; } if (dt > 0) this.P = this.P.filter(p => p.t < p.life); }
  parts(G, top) { const g = this.g, by = {}; for (const p of this.P) (by[p.k] ??= []).push(p); const n = beat(G.time);
    const mass = (L, ink, size, off = 0) => { if (!L) return; ink.forEach((c, i) => { g.fillStyle = c; g.beginPath(); for (const p of L) { const k = p.t / p.life, r = p.z * (k < .15 ? .5 + k * 3.3 : 1 - ((k - .15) / .85) ** 2) * size[i]; if (r < .012) continue; const o = off && i === ink.length - 1 ? -p.z * off : 0; if (i === ink.length - 1 && p.z < .2) continue; for (let j = 0; j < 3; j++) { const a = p.r + j * 2.1, d = r * .72, q = r * (.62 + (j ? 0 : .16)), x = p.x + o + Math.cos(a) * d, y = p.y + o + Math.sin(a) * d * .6; g.moveTo(x + q, y); g.arc(x, y, q, 0, T2); } } g.fill(); }); };
    const tears = (L, ink, size, st) => { if (!L) return; ink.forEach((c, i) => { g.fillStyle = c; g.beginPath(); for (const p of L) { const k = p.t / p.life, r = p.z * Math.sqrt(1 - k) * size[i] - (i > 1 ? k * .03 * i : 0); if (r < .012) continue; tear(g, p.x, p.y, r, Math.atan2(p.vy, p.vx), r * (1.7 + Math.min(2.4, Math.hypot(p.vx, p.vy) * st))); } g.fill(); }); };
    if (!top) { mass(by.dust, INK.dust, [1.14, .96, .52], .22); mass(by.soot, INK.soot, [1.1, .92, .45], .22); mass(by.mist, INK.mist, [1.12, .96, .55], .18); return; }
    // standing fire: tongues fused across every burning tile
    const T = G.t.filter(t => t.fire > 0 && t.seen); if (T.length) INK.fire.slice(0, 4).forEach((c, i) => { const s = [1.1, .93, .64, .36][i]; g.fillStyle = c; g.beginPath(); for (const t of T) { const k = Math.min(1, t.fire / 1.4); for (let j = 0; j < 3; j++) { const q = hash(t.x, t.y, j), f = n + j * 5 + t.x * 3 + t.y * 7, x = t.x + .2 + j * .3 + (q - .5) * .12, y = t.y + .72 + (j % 2) * .22; tongue(g, x, y, .44 * s * (.7 + k * .3), (.62 + hash(f >> 1, j) * .6) * s * k + .05, f >> 1, j); } } g.fill(); });
    tears(by.fire, INK.fire.slice(0, 4), [1.15, .95, .62, .32], .22); tears(by.drop, INK.water.slice(0, 4), [1.2, .95, .6, .3], .25);
    for (const p of by.ember || []) { g.fillStyle = '#ffe24d'; g.fillRect(p.x, p.y, p.z * (1 - p.t / p.life) + .015, p.z); }
    for (const [c, w] of [[0, .085], [2, .055], [4, .022]]) { g.strokeStyle = INK.air[c]; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (const p of by.wisp || []) { const a = Math.atan2(p.vy, p.vx), l = p.z * (1 - p.t / p.life); g.moveTo(p.x, p.y); g.quadraticCurveTo(p.x - Math.cos(a - .45) * l * .5, p.y - Math.sin(a - .45) * l * .5, p.x - Math.cos(a) * l, p.y - Math.sin(a) * l); } g.stroke(); }
    for (const p of [...(by.stone || []), ...(by.shard || []), ...(by.plank || [])]) { const E = p.k === 'plank' ? ['#3a1f0c', 0, '#b4703c', '#e4a56b'] : p.k === 'stone' ? INK.earth : INK.water, k = p.t / p.life, z = p.z * (1 - k * k * .8), h = Math.sin(Math.min(1, k * 1.4) * Math.PI) * .25; if (p.k === 'stone') { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(p.x, p.y + .05, z * .5, z * .25, 0, 0, T2); g.fill(); } g.save(); g.translate(p.x, p.y - h); g.rotate(p.r); g.lineJoin = 'round'; if (p.k === 'plank') g.scale(1.3, .4); g.beginPath(); g.moveTo(-z * .7, -z * .1); g.lineTo(z * .1, -z * .5); g.lineTo(z * .7, z * .05); g.lineTo(-z * .1, z * .45); g.closePath(); g.strokeStyle = E[0]; g.lineWidth = .045; g.stroke(); g.fillStyle = E[2]; g.fill(); g.fillStyle = E[3]; g.beginPath(); g.moveTo(-z * .7, -z * .1); g.lineTo(z * .1, -z * .5); g.lineTo(z * .7, z * .05); g.fill(); g.restore(); } }
  fxs(G, t0) { const g = this.g; for (const f of G.fx) { const k = f.t / f.life, q = 1 - k; const bits = (n, sp, cols, size, grav = 0) => { for (let i = 0; i < n; i++) { const a = f.a !== undefined ? f.a + (hash(i, f.x) - .5) * 1.7 : i / n * T2 + hash(i, f.y), r = (.2 + hash(i, f.x, 2)) * sp * (1 - q * q), z = size * (.5 + hash(i, 3)) * (.4 + q * .6); g.fillStyle = cols[i % cols.length]; g.globalAlpha = Math.min(1, q * 2); g.save(); g.translate(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r + grav * k); g.rotate(i + k * 6); g.fillRect(-z / 2, -z / 2, z, z * .7); g.restore(); } g.globalAlpha = 1; };
      const ring = (r, c, w = .1) => { g.strokeStyle = c; g.globalAlpha = q; g.lineWidth = w * q + .01; g.beginPath(); g.arc(f.x, f.y, r * (1 - q * q), 0, T2); g.stroke(); g.globalAlpha = 1; }; const lit = (c, r, a = 1) => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = q * a; g.drawImage(glow(c), f.x - r, f.y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
      const dust = (c, r, n = 6) => { for (let i = 0; i < n; i++) { const a = i / n * T2 + f.x, d = r * (1 - q * q); g.globalAlpha = q * .7; const z = r * (.6 + k * .8); g.drawImage(puff(c), f.x + Math.cos(a) * d - z / 2, f.y + Math.sin(a) * d - z / 2, z, z); } g.globalAlpha = 1; };
      const kk = Math.min(1, f.t / f.life), n = beat(f.t) + ((f.x * 7) | 0); switch (f.k) { case 'imp': g.save(); if (!f.round) g.translate(0, -.45); this.impact(f, kk, n); g.restore(); break; case 'pillar': this.pillar(f, kk, n); break;
        case 'boom': lit('#ff7a22', 4.5); this.impact({ ...f, el: 'fire', z: 2.5, a: 0, round: 1 }, kk, n); break; case 'flash': lit('#ffffff', 5); lit('#ffe7b0', 4); break; case 'burst': this.impact({ ...f, y: f.y - .4, el: 'fire', z: .9, a: 0, round: 1 }, kk, n); break;
        case 'smear': { const C = INK[f.el] || INK.air, sw = Math.min(1, k * 2.8), A = f.a - 1.45, R = .88 * f.z, e = A + 2.9 * sw, st = A + 2.9 * Math.max(0, k * 1.65 - .65); g.save(); g.translate(f.x, f.y - .42); g.scale(1, .72); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [c, w, r, al] of [[C[2], .22, R, .82], ['#ffffff', .075, R - .04, .95]]) { g.strokeStyle = c; g.globalAlpha = al * (1 - k * .65); for (let i = 0; i < 6; i++) { const a0 = st + (e - st) * i / 6, a1 = st + (e - st) * (i + 1) / 6; g.lineWidth = w * (i + 1) / 6 * (1 - k * .5); g.beginPath(); g.arc(0, 0, r, a0, a1 + .02); g.stroke(); } } g.restore(); break; }
        case 'block': { const C = INK[f.el] || INK.steel; g.save(); g.translate(0, -.5); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = C[2]; g.globalAlpha = q * .85; g.lineWidth = .11 * q + .02; g.beginPath(); g.arc(f.x, f.y, .34 + k * .55, f.a - 1.15, f.a + 1.15); g.stroke(); g.strokeStyle = '#ffffff'; g.globalAlpha = q; g.lineWidth = .04 * q + .01; g.beginPath(); g.arc(f.x, f.y, .34 + k * .55, f.a - 1.05, f.a + 1.05); g.stroke(); g.restore(); break; }
        case 'tooth': { const r = k < .15 ? k / .15 : k > .65 ? (1 - k) / .35 : 1; for (const i of [-1, 1]) this.tooth(f.x - Math.sin(f.a) * .15 * i, f.y + Math.cos(f.a) * .15 * i + .08, .62 * r * f.z * (i > 0 ? 1 : .72), .17 * f.z, Math.cos(f.a) * .22 * r); break; }
        case 'spikes': { const r = k < .1 ? k / .1 * 1.1 : k > .7 ? (1 - k) / .3 : 1, T = []; for (let i = 0; i < 7; i++) { const a = i / 7 * T2, d = i % 2 ? .5 : .22; T.push([f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * .75 + .2, .8 + hash(i, 2) * .7, Math.cos(a) * .2 + Math.cos(f.a) * .25]); } T.sort((a, b) => a[1] - b[1]); for (const t of T) this.tooth(t[0], t[1], t[2] * r, .23, t[3] * r); break; }
        case 'spire': { const g = k < .14 ? k / .14 : k > .6 ? (1 - k) / .4 : 1; this.crystal(f.x, f.y, 1.9 * g, .3, 0); break; }
        case 'crystal': { const T = [], m = f.r > 1 ? 22 : 7; for (let i = 0; i < m; i++) { const a = i * 2.4, d = Math.sqrt((i + .5) / m) * f.r, q0 = clamp(k * 3.5 - d / f.r * .8, 0, 1), r = k > .7 ? (1 - k) / .3 : q0, x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d; if (!inb(G, x, y) || opaque(at(G, x, y))) continue; T.push([x, y, (.22 + hash(i, 5) * .3) * r, Math.cos(a) * .18 * r]); } T.sort((a, b) => a[1] - b[1]); for (const t of T) if (t[2] > .04) this.crystal(t[0], t[1], t[2], .13, t[3]); break; }
        case 'wave': { const a = Math.atan2(f.y2 - f.y, f.x2 - f.x), e = Math.min(1, kk * 1.5), d = Math.hypot(f.x2 - f.x, f.y2 - f.y) * e, w = .55 + e * 1.15, die = clamp((kk - .66) * 3, 0, 1); g.save(); g.translate(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [c, lw, al, off] of [[2, .22, .75, -.15], [3, .12, .85, 0], [4, .05, .95, .08]]) { g.strokeStyle = INK.water[c]; g.globalAlpha = al * (1 - die); g.lineWidth = lw; g.beginPath(); g.arc(off - .5, 0, w * .9, -.95, .95); g.stroke(); } g.restore(); break; }
        case 'wind': { const e = Math.min(1, kk * 1.25), d = f.r * (.2 + e * .75); g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 3; j++) { const v = clamp(kk * 1.6 - j * .2, 0, 1), r = f.r * v; if (!v || v >= 1) continue; for (const [c, w, al] of [[2, .16, .7], [4, .05, .95]]) { g.strokeStyle = INK.air[c]; g.globalAlpha = al * (1 - v); g.lineCap = 'round'; g.lineWidth = w * (1 - v) + .02; g.beginPath(); g.arc(f.x, f.y, r, f.a - .52 + v * .12, f.a + .52 - v * .12); g.stroke(); } } g.restore(); this.twister(f.x + Math.cos(f.a) * d, f.y + Math.sin(f.a) * d + .4, 1.9, .8, n, clamp(kk * 1.6 - .8, 0, .9)); break; }
        case 'vac': this.impact({ ...f, el: 'air', z: 2 * (1 - kk) + .3, a: -kk * 5 }, .3 + kk * .3, n); break; case 'arc': this.arc(f.x, f.y - .5, f.x2, f.y2 - .5); break; case 'splash': case 'ice': this.impact({ ...f, el: 'water', z: 1.2, a: 0, round: 1 }, kk, n); break;
        case 'muz': { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; if (f.c === 'bullet') { const mx = f.x + Math.cos(f.a) * .32, my = f.y - .8 + Math.sin(f.a) * .32; g.globalAlpha = q * .85; g.drawImage(glow('#ffe29a'), mx - .55, my - .55, 1.1, 1.1); g.strokeStyle = '#fff8e0'; g.lineWidth = .055 * q; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(f.a) * .52 * q, my + Math.sin(f.a) * .52 * q); g.stroke(); for (const s of [-.8, .8]) { g.lineWidth = .03 * q; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(f.a + s) * .28 * q, my + Math.sin(f.a + s) * .28 * q); g.stroke(); } } else if (IMP[f.c]) { const C = INK[IMP[f.c]]; g.strokeStyle = C[3]; g.globalAlpha = q; g.lineWidth = .05; g.beginPath(); g.ellipse(f.x, f.y - .5, .12 + k * .22, .32 + k * .14, f.a, 0, T2); g.stroke(); } g.restore(); break; }
        case 'arcf': { const e = Math.min(1, kk * 1.5), R0 = 2.6, sw = 1.32, al = 1 - clamp((kk - .55) * 2.2, 0, 1); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const a1 = f.a - sw + sw * 2 * e, a0 = Math.max(f.a - sw, a1 - 1.65); for (const [c, w, a] of [[1, .42, .62], [2, .22, .85], [4, .08, .98]]) { g.strokeStyle = INK.fire[c]; g.globalAlpha = a * al; g.lineWidth = w * (1 - kk * .5); g.beginPath(); g.arc(f.x, f.y - .2, R0 * .78 + c * .04, a0, a1); g.stroke(); } g.restore(); break; }
        case 'lash': { const e = kk < .4 ? kk / .4 : 1 - (kk - .4) / .6 * .85, dx = f.x2 - f.x, dy = f.y2 - f.y, l = Math.hypot(dx, dy) || 1, X = f.x + dx * e, Y = f.y + dy * e, nx = -dy / l, ny = dx / l, b = Math.sin(kk * 9) * .65; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [c, w, a] of [[2, .18, .72], [4, .055, .96]]) { g.strokeStyle = INK.water[c]; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(f.x, f.y - .55); g.bezierCurveTo(f.x + dx * e * .3 + nx * b, f.y - .55 + dy * e * .3 + ny * b, f.x + dx * e * .7 - nx * b, f.y - .45 + dy * e * .7 - ny * b, X, Y - .4); g.stroke(); } g.restore(); break; }
        case 'zap': lit('#9b6bff', 3); break; case 'cuff': ring(.9, '#6ff0a8', .12); break; case 'down': ring(1, '#ff4d6d', .15); break; case 'spark': bits(5, .5, ['#ffe29a', '#fff'], .07); break; case 'hit': g.save(); g.translate(0, -.5); bits(6, .7, ['#ff4d6d', '#ffd0d8'], .08); g.restore(); break; case 'slip': bits(8, .8, ['#bfefff'], .08); break; } } }
  streams(G, t0) {
    if (!G.streams?.length || typeof streamPos !== 'function') return;
    const g = this.g;
    for (const S of G.streams) {
      const pts = S.pts; if (pts.length < 2) continue;
      const head = streamPos(S), C = INK[S.el] || INK.air;
      const dur = S.life || .7;
      const fade = S.barrier ? clamp(1 - (S.t - (dur - .55)) / .55, 0, 1) : (S.idx >= pts.length - 1 ? clamp(1 - (S.t - .15) / .55, 0, 1) : 1);
      if (fade <= .02) continue;
      const trail = [];
      for (let i = 0; i <= Math.min(S.idx, pts.length - 2); i++) trail.push(pts[i]);
      trail.push([head.x, head.y]);
      g.save(); g.lineCap = g.lineJoin = 'round';
      if (S.barrier && trail.length > 1) {
        g.strokeStyle = C[3];
        g.globalAlpha = (.24 + .12 * Math.sin(t0 * 8)) * fade;
        g.lineWidth = .72;
        g.beginPath();
        trail.forEach((pt, i) => g[i ? 'lineTo' : 'moveTo'](pt[0], pt[1] - .28));
        g.stroke();
      }
      if (S.el === 'fire') {
        g.globalCompositeOperation = 'lighter';
        for (const [ci, w, al] of [[1, .52, .45], [2, .28, .82], [4, .1, .96]]) {
          g.strokeStyle = C[ci]; g.globalAlpha = al * fade; g.lineWidth = w;
          g.beginPath();
          for (let i = 0; i < trail.length; i++) {
            const p = trail[i], nx = i ? -(p[1] - trail[i - 1][1]) : 0, ny = i ? (p[0] - trail[i - 1][0]) : 0, nl = Math.hypot(nx, ny) || 1;
            const sway = Math.sin(t0 * 18 + i * 1.4) * .12 * (ci === 4 ? .5 : 1);
            g[i ? 'lineTo' : 'moveTo'](p[0] + nx / nl * sway, p[1] - .28 + ny / nl * sway);
          }
          g.stroke();
        }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade;
        const n = beat(t0);
        for (let i = 0; i < trail.length; i++) if (i % 2 === 0 || i === trail.length - 1) {
          g.fillStyle = C[2 + (i % 2)]; g.beginPath(); tongue(g, trail[i][0], trail[i][1] + .05, .36 * fade, (.55 + hash(i, n) * .35) * fade, n + i, 2); g.fill();
        }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7 * fade;
        g.drawImage(glow('#ff5a22'), head.x - 1.2, head.y - 1.5, 2.4, 2.4);
      } else if (S.el === 'water') {
        const ice = S.sub === 'ice_wall';
        g.globalCompositeOperation = ice ? 'source-over' : 'lighter';
        for (const [ci, w, al] of [[1, .58, .48], [2, .34, .82], [4, .1, .95]]) {
          g.strokeStyle = C[ci]; g.globalAlpha = al * fade; g.lineWidth = w;
          g.beginPath();
          for (let i = 0; i < trail.length; i++) {
            const p = trail[i], sway = ice ? 0 : Math.sin(t0 * 12 + i * 1.2) * .1;
            g[i ? 'lineTo' : 'moveTo'](p[0], p[1] - .24 + sway);
          }
          g.stroke();
        }
        if (ice) {
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade;
          for (let i = 0; i < trail.length; i++) this.crystal(trail[i][0], trail[i][1] + .08, .48 * fade, .15, Math.sin(i) * .08);
        } else {
          g.save(); g.translate(head.x, head.y - .25); g.rotate(head.a);
          for (const [ci, w, al, off] of [[2, .22, .85, -.1], [4, .06, .98, .08]]) {
            g.strokeStyle = C[ci]; g.globalAlpha = al * fade; g.lineWidth = w;
            g.beginPath(); g.arc(off - .25, 0, .72, -1.05, 1.05); g.stroke();
          }
          g.restore();
        }
      } else if (S.el === 'earth') {
        g.strokeStyle = '#181008'; g.globalAlpha = .72 * fade; g.lineWidth = .34;
        g.beginPath(); trail.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke();
        g.strokeStyle = C[2]; g.globalAlpha = .85 * fade; g.lineWidth = .14;
        g.beginPath(); trail.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke();
        g.globalAlpha = fade;
        for (let i = 0; i < trail.length; i++) this.tooth(trail[i][0], trail[i][1] + .1, .52 * fade, .19, Math.cos(head.a) * .12);
      } else {
        g.globalCompositeOperation = 'lighter';
        for (const sign of [-1, 1]) {
          for (const [ci, w, al] of [[2, .14, .65], [4, .045, .92]]) {
            g.strokeStyle = C[ci]; g.globalAlpha = al * fade; g.lineWidth = w;
            g.beginPath();
            for (let i = 0; i < trail.length; i++) {
              const p = trail[i], nx = i ? -(p[1] - trail[i - 1][1]) : -Math.sin(head.a), ny = i ? (p[0] - trail[i - 1][0]) : Math.cos(head.a), nl = Math.hypot(nx, ny) || 1;
              const off = Math.sin(t0 * 16 + i * 1.1) * .22 * sign;
              g[i ? 'lineTo' : 'moveTo'](p[0] + nx / nl * off, p[1] - .42 + ny / nl * off);
            }
            g.stroke();
          }
        }
        g.save(); g.translate(head.x, head.y - .42); g.rotate(t0 * 9);
        g.strokeStyle = C[4]; g.globalAlpha = .88 * fade; g.lineWidth = .06;
        g.beginPath(); g.arc(0, 0, .44, 0, 4.2); g.stroke();
        g.restore();
      }
      g.restore();
    }
  }
  // things in the air: a can on an arc, and a ring on the floor where it will land
  lobs(G, t0) { const g = this.g; for (const q of G.thrown || []) { const k = Math.min(1, q.t / q.T), D = DATA.abil[q.k], fl = Math.min(1, q.t / Math.min(q.T, .75)), x = q.x0 + (q.x - q.x0) * fl, y = q.y0 + (q.y - q.y0) * fl, h = Math.sin(fl * Math.PI) * 1.5 + .12, c = { frost: '#8fd8ff', burn: '#ff7a2b', gale: '#a9f5d6', wall: '#efc877', smoke: '#c9d2e4', volt: '#c7a3ff' }[q.k]; g.strokeStyle = q.team ? '#ff3d5e' : c; g.lineWidth = .08; g.globalAlpha = .5 + (q.team ? Math.abs(Math.sin(q.t * 11)) * .5 : .2); g.setLineDash([.24, .16]); g.beginPath(); g.arc(q.x, q.y, D.r, 0, T2); g.stroke(); g.setLineDash([]); if (q.team) { g.fillStyle = '#ff3d5e'; g.globalAlpha = .16; g.beginPath(); g.arc(q.x, q.y, D.r * k, 0, T2); g.fill(); } g.globalAlpha = .35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, .16, .07, 0, 0, T2); g.fill(); g.globalAlpha = 1; g.save(); g.translate(x, y - h); g.rotate(q.t * 11); g.fillStyle = '#0d0f1a'; g.fillRect(-.15, -.23, .3, .46); g.fillStyle = c; g.fillRect(-.11, -.13, .22, .3); g.fillStyle = '#fff'; g.fillRect(-.06, -.21, .12, .07); g.restore(); } }
  traps(G, t0) { const g = this.g; for (const p of G.traps || []) { const k = .5 + Math.sin(t0 * 5 + p.x) * .3; g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * .6; g.drawImage(glow('#ff5a14'), p.x - .8, p.y - .8, 1.6, 1.6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.strokeStyle = '#ff9f1a'; g.lineWidth = .06; g.setLineDash([.12, .12]); g.beginPath(); g.arc(p.x, p.y, .9, 0, T2); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffe24d'; g.beginPath(); g.arc(p.x, p.y, .1, 0, T2); g.fill(); } g.globalAlpha = 1; }
  // routes bend like someone running them
  bend(p, path) { const g = this.g; g.beginPath(); g.moveTo(...p); for (let i = 0; i < path.length; i++) { const a = path[i], b = path[i + 1], z = i ? path[i - 1] : p; if (!b) { g.lineTo(...a); break; } g.arcTo(a[0], a[1], b[0], b[1], Math.min(.8, Math.hypot(a[0] - z[0], a[1] - z[1]) * .5, Math.hypot(b[0] - a[0], b[1] - a[1]) * .5)); } }
  leadRing(G, ui) { if (!calls(G)) return; const L = chiefOf(G); if (!L || !alive(L) || (ui.sel !== L && !(window.CALLHOT > performance.now()))) return; const g = this.g, hot = window.CALLHOT > performance.now(); g.save(); g.strokeStyle = hot ? 'rgba(125,240,204,.95)' : 'rgba(125,240,204,.45)'; g.lineWidth = hot ? .09 : .055; g.setLineDash([.35, .25]); g.beginPath(); g.arc(L.x, L.y, EARSHOT, 0, T2); g.stroke(); g.fillStyle = 'rgba(125,240,204,.04)'; g.fill(); g.restore(); }
  orders(G, ui) { this.leadRing(G, ui); const g = this.g; for (const o of team(G)) { if (o.npc) continue; const on = ui.sel === o; g.globalAlpha = on ? 1 : .55; let p = [o.x, o.y]; for (const q of o.orders) if (q.k === 'move') { g.lineCap = g.lineJoin = 'round'; for (const [w, c, d] of [[.2, 'rgba(4,10,40,.55)', []], [q.sprint === 'guard' ? .15 : q.sprint ? .11 : .08, o.col, q.sprint === 'guard' ? [.08, .13] : []], ...(q.sprint === true ? [[.04, '#ffffff', [.18, .22]]] : [])]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d); this.bend(p, q.path); g.stroke(); } g.setLineDash([]); p = q.path[q.path.length - 1]; } g.globalAlpha = 1; } }
  // where a hit will send them. Red when something solid, wet or burning is waiting
  throwLine(G, f, a, d) { const g = this.g, F = flight(G, f.x, f.y, a, d, f.mag), c = F.hit ? '#ff4d5e' : '#ffffff', l = Math.hypot(F.x - f.x, F.y - f.y); if (l < .3 && !F.hit) return; g.strokeStyle = g.fillStyle = c; g.lineWidth = .09; g.setLineDash([.1, .14]); g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(F.x, F.y); g.stroke(); g.setLineDash([]); g.beginPath(); for (const q of [0, 2.5, -2.5]) g.lineTo(F.x + Math.cos(a + q) * .24, F.y + Math.sin(a + q) * .24); g.fill(); }
  marks(G, ui) { const g = this.g; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const f of hostile(G)) { if (!(f.seen > .4)) continue; if (f.el) { const I = INK[f.el]; g.fillStyle = '#0a1230'; g.beginPath(); g.arc(f.x - .42, f.y - 1.02, .27, 0, T2); g.fill(); g.strokeStyle = I[2]; g.lineWidth = .06; g.stroke(); this.icon({ fire: 'M12 3c1 4 6 7 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 2 2 3 3 1-3 1-5 0-8z', water: 'M12 3c4 6 6 8 6 12a6 6 0 0 1-12 0c0-4 2-6 6-12z', earth: 'M4 18l5-11 5 5 3-4 4 10z', air: 'M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3' }[f.el], f.x - .42, f.y - 1.02, .5, I[2]); if (f.charge) { const c = f.charge, k = c.k; g.globalAlpha = .35 + .3 * k; g.strokeStyle = g.fillStyle = I[2]; g.lineWidth = .1; g.beginPath(); if (f.kind === 'gale') { g.moveTo(f.x, f.y); g.arc(f.x, f.y, 5.2, c.dir - .6, c.dir + .6); g.closePath(); } else if (f.kind === 'mason') g.arc(f.x + Math.cos(c.dir) * 1.05, f.y + Math.sin(c.dir) * 1.05, .8, 0, T2); else g.arc(c.x, c.y, f.kind === 'rime' ? 1.6 : 1.5, 0, T2); g.globalAlpha *= .5; g.fill(); g.globalAlpha = .8; g.stroke(); g.globalAlpha = 1; } } if (f.mag) { g.strokeStyle = '#ffd23f'; g.lineWidth = .07; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(f.x, f.y, .5, i * Math.PI / 2 + .3, i * Math.PI / 2 + 1.27); g.stroke(); } } if (f.tele) { const q = f.tele, k = .5 + Math.sin(q.t * 18) * .25; g.globalAlpha = k; g.strokeStyle = '#ff2f45'; g.lineWidth = .9; g.lineCap = 'butt'; g.beginPath(); g.moveTo(q.x0, q.y0); g.lineTo(q.x, q.y); g.stroke(); g.fillStyle = '#ff2f45'; g.beginPath(); g.arc(q.x, q.y, .95, 0, T2); g.fill(); g.globalAlpha = 1; } } // routes stay readable over the blueprint
    for (const o of team(G)) { if (o.plan && !o.npc) { let p = [o.x, o.y]; g.globalAlpha = .38; g.strokeStyle = o.col; g.lineWidth = .07; g.setLineDash([.12, .18]); g.beginPath(); g.moveTo(...p); for (const q of o.plan) if (q.k === 'move') for (const w of q.path) g.lineTo(...w); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } if (o.ask) { g.fillStyle = '#ffb31f'; g.beginPath(); g.arc(o.x + .5, o.y - 1.5, .3, 0, T2); g.fill(); g.fillStyle = '#1c0f00'; g.font = '700 .5px "Barlow Condensed",sans-serif'; g.fillText('?', o.x + .5, o.y - 1.47); } }
    g.save(); this.orders(G, ui); g.restore(); for (const o of team(G)) { if (o.npc) continue; let p = [o.x, o.y], k = 0; g.globalAlpha = ui.sel === o ? 1 : .7; for (const q of o.orders) { if (q.k === 'move') { if (q.lookPts?.length) for (const lp of q.lookPts) { const pt = q.path[Math.min(lp.i, q.path.length - 1)] || p; g.fillStyle = o.col + '4a'; g.strokeStyle = o.col; g.lineWidth = .04; g.beginPath(); g.moveTo(pt[0], pt[1]); g.arc(pt[0], pt[1], 1.15, lp.a - .42, lp.a + .42); g.closePath(); g.fill(); g.stroke(); } if (ui.sel === o && q.path.length > 1) { g.fillStyle = '#fff8d0'; for (let wi = 0; wi < q.path.length - 1; wi++) { if (q.path[wi][2]) continue; g.beginPath(); g.arc(q.path[wi][0], q.path[wi][1], .09, 0, T2); g.fill(); } } p = q.path[q.path.length - 1]; k = 0; g.fillStyle = o.col; g.beginPath(); g.arc(p[0], p[1], ui.sel === o ? .17 : .12, 0, T2); g.fill(); g.strokeStyle = '#0a1a50'; g.lineWidth = .05; g.stroke(); }
        if (q.k === 'hold') { const x = p[0] + .62 + .7 * k, y = p[1]; k++; g.fillStyle = '#ff5638'; g.beginPath(); g.arc(x, y, .33, 0, T2); g.fill(); g.fillStyle = '#fff'; g.font = '700 .46px "Barlow Condensed",sans-serif'; g.fillText(q.c, x, y + .03); }
        if (q.k === 'look') { const a = Math.atan2(q.y - p[1], q.x - p[0]); g.fillStyle = o.col + '55'; g.beginPath(); g.moveTo(...p); g.arc(p[0], p[1], 1.3, a - .5, a + .5); g.fill(); }
        if (q.k === 'suppress') { const a = Math.atan2(q.y - p[1], q.x - p[0]); g.fillStyle = 'rgba(255,178,74,.22)'; g.strokeStyle = '#ffb24a'; g.lineWidth = .05; g.setLineDash([.12, .1]); g.beginPath(); g.moveTo(...p); g.lineTo(q.x, q.y); g.stroke(); g.beginPath(); g.moveTo(...p); g.arc(p[0], p[1], Math.min(o.atk.range, dist({ x: p[0], y: p[1] }, q)), a - .2, a + .2); g.closePath(); g.fill(); g.setLineDash([]); this.icon('M4 12h16M14 6l6 6-6 6M9 8l4 4-4 4', q.x, q.y, .74, '#ffb24a'); }
        if (q.k === 'atk') { const T = q.f != null ? G.foes[q.f] : null, e = T && T.ghost ? T.ghost : q; g.strokeStyle = o.col; g.lineWidth = .05; g.setLineDash([.1, .1]); g.beginPath(); g.moveTo(...p); g.lineTo(e.x, e.y); g.stroke(); g.setLineDash([]); if (q.m && T) this.throwLine(G, { x: e.x, y: e.y, mag: T.mag }, Math.atan2(e.y - p[1], e.x - p[0]), ART[o.id].push + .8); this.icon('M12 3v5M12 16v5M3 12h5M16 12h5M12 12m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0', e.x, e.y, .74, o.col); }
        if (q.k === 'move' && (w => w && (w.seen || w.known))(nextLow(G, p[0], p[1]))) this.icon('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', p[0], p[1] + .55, .56, o.col);
        if (q.k === 'shield') this.icon('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', p[0] + .1, p[1] - .1, .8, o.col);
        if (q.k === 'peek') { const S = peekSpot(q), V = ui.sel === o ? peekView(G, q) : null; if (V) { g.fillStyle = o.col + '3a'; g.strokeStyle = o.col; g.lineWidth = .05; g.beginPath(); for (const w of V) g.lineTo(...w); g.closePath(); g.fill(); g.stroke(); } this.icon('M2 12c5-8 15-8 20 0-5 8-15 8-20 0M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0', ...S.lean, .7, o.col); p = S.lean; }
        if (q.k === 'watch' && !q.off) { g.strokeStyle = o.col; g.lineWidth = .05; g.setLineDash([.1, .1]); g.beginPath(); g.moveTo(...p); g.lineTo(q.x, q.y); g.stroke(); g.setLineDash([]); this.icon('M2 12c5-8 15-8 20 0-5 8-15 8-20 0M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0', q.x, q.y, .74, o.col); }
        if (q.k === 'cover') { const X = mate(G, q); if (X) { const e = G.time ? X : planPos(X); g.strokeStyle = o.col; g.lineWidth = .09; g.setLineDash([.05, .16]); g.beginPath(); g.moveTo(...p); g.lineTo(e.x, e.y); g.stroke(); g.setLineDash([]); this.icon('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', (p[0] + e.x) / 2, (p[1] + e.y) / 2, .74, o.col); } }
        if (q.k === 'unlock') this.icon('M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0', q.x, q.y, .8, o.col); if (q.k === 'listen') this.icon('M5 9v6M9 6v12M13 9v6M17 4v16', q.x, q.y, .8, o.col);
        if (q.k === 'kick' || q.k === 'open') this.icon(q.k === 'kick' ? 'M5 3v18M5 3h9v18H5M19 12h-6M16 8l-4 4 4 4' : 'M5 3v18M5 3l9 3v15l-9-3M18 12h3', q.x, q.y, .8, o.col);
        if (q.k === 'bend') { const C = INK[q.el] || INK.air, pts = q.pts || [p, [q.x, q.y]], pt0 = pts[0], ptN = pts[pts.length - 1]; if (Math.hypot(pt0[0] - p[0], pt0[1] - p[1]) > .5) { g.strokeStyle = o.col; g.lineWidth = .045; g.setLineDash([.09, .1]); g.beginPath(); g.moveTo(...p); g.lineTo(pt0[0], pt0[1]); g.stroke(); g.setLineDash([]); } g.strokeStyle = C[2]; g.lineWidth = .13; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((pt, j) => g[j ? 'lineTo' : 'moveTo'](pt[0], pt[1])); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = .04; g.setLineDash([.14, .12]); g.stroke(); g.setLineDash([]); this.icon('M4 17c4-8 8 4 12-4c2-4 4-3 5-2', pt0[0], pt0[1], .68, C[2]); g.fillStyle = C[3]; g.beginPath(); g.arc(ptN[0], ptN[1], .13, 0, T2); g.fill(); }
        if (q.k === 'dash') { const C = INK[o.id] || INK.air, a = Math.atan2(q.y - p[1], q.x - p[0]); g.strokeStyle = C[2]; g.lineWidth = .12; g.setLineDash([.16, .1]); g.beginPath(); g.moveTo(...p); g.lineTo(q.x, q.y); g.stroke(); g.setLineDash([]); g.fillStyle = C[3]; g.beginPath(); g.moveTo(q.x + Math.cos(a) * .24, q.y + Math.sin(a) * .24); g.lineTo(q.x + Math.cos(a - 2.3) * .22, q.y + Math.sin(a - 2.3) * .22); g.lineTo(q.x + Math.cos(a + 2.3) * .22, q.y + Math.sin(a + 2.3) * .22); g.closePath(); g.fill(); p = [q.x, q.y]; }
        if (q.k === 'cast') { g.strokeStyle = o.col; g.lineWidth = .05; g.setLineDash([.1, .1]); g.beginPath(); g.moveTo(...p); g.lineTo(q.x, q.y); g.stroke(); g.setLineDash([]); this.icon(DATA.abil[q.a].ic, q.x, q.y, .74, o.col); } } g.globalAlpha = 1; } }
  // numbered steps for the selected operator, and locks on doors
  fields(G) { const g = this.g; for (const o of team(G)) { const f = o.field; if (!f) continue; const F = FIELD[o.id], C = INK[o.id] || INK.steel, k = f.hp / f.max, on = Math.min(1, (F.t - f.t) * 6, f.t * 3), r = F.r * on, n = beat(performance.now() / 1000), y = o.y - .3; g.lineCap = 'round';
      if (o.id === 'water' || o.id === 'plain') { g.save(); g.translate(o.x, y); for (const [w, c, al] of [[.42, C[1], .3], [.2, C[2], .75], [.07, C[4], .95]]) { g.globalAlpha = al * (.45 + k * .55); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = o.face - 1.25 + i / 6 * 2.5, q = r * (i % 2 ? .93 : 1.05); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); } g.restore(); }
      else { const hot = o.id === 'fire'; g.globalAlpha = .16 + (f.hit > 0 ? .2 : 0); g.fillStyle = C[2]; g.beginPath(); g.arc(o.x, y, r, 0, T2); g.fill(); for (let i = 0; i < 3; i++) { g.globalAlpha = .85 * (.35 + k * .65); g.strokeStyle = C[i + 1]; g.lineWidth = [.16, .1, .05][i]; const s = n * .55 + i * 2.1; g.beginPath(); g.arc(o.x, y, r * (1 - i * .05), s, s + 3.4 + k * 1.6); g.stroke(); } if (hot) for (let i = 0; i < 9; i++) { const a = i / 9 * T2 + n * .3; g.globalAlpha = .9; g.fillStyle = C[1 + (i + n) % 3]; g.beginPath(); tongue(g, o.x + Math.cos(a) * r, y + Math.sin(a) * r + .1, .22, .42 + hash(i, n) * .3, n + i, 2); g.fill(); } } g.globalAlpha = 1; } }
  ring(G) { const A = G.arena; if (!A) return; const g = this.g, L = line(G), n = performance.now() / 1000, half = (y0, y1, c) => { g.fillStyle = c; for (let y = Math.max(4, y0 | 0); y < Math.min(21, y1); y++) { const x0 = deckL(y), a = Math.max(y, y0), b = Math.min(y + 1, y1); if (b > a) g.fillRect(x0, a, 22 - x0 * 2, b - a); } }, seam = (y, c, w, k = 1, dash) => { const x0 = deckL(clamp(y, 4, 20)); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(x0 + .1, y); g.lineTo(x0 + .1 + (21.8 - x0 * 2) * k, y); g.stroke(); g.setLineDash([]); };
    half(L, 21, 'rgba(56,242,209,.13)'); half(4, L, 'rgba(255,90,121,.14)'); for (let i = -2; i <= 2; i++) seam(MID - i * BAND, i ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.7)', .05, 1, [.3, .25]); seam(L, A.gold ? '#ffd84a' : '#ffffff', A.gold ? .2 + Math.sin(n * 9) * .06 : .15);
    for (const [e, x, y] of PORTS) { const c = { air: '#5fe0b8', earth: '#ffc04a', water: '#59b7ff', fire: '#ff5a3a' }[e], o = team(G).find(q => q.id === e); if (o?.port > 0) { g.strokeStyle = c; g.lineWidth = .14; g.beginPath(); g.arc(x, y, .85, -Math.PI / 2, -Math.PI / 2 + T2 * Math.min(1, o.port / 4)); g.stroke(); } }
    for (const [k, y, c] of [[A.push, L - BAND, '#38f2d1'], [A.back, L + BAND, '#ff3d6e']]) if (k > 0) seam(y, c, .22, Math.min(1, k / .5));
    if (A.pause > 0) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 2.2px "Barlow Condensed",sans-serif'; g.lineWidth = .3; g.strokeStyle = '#0a1230'; g.fillStyle = A.last === 1 ? '#5cf0c0' : '#ff6d8f'; const s = A.ko ? (A.last === 1 ? 'KNOCKOUT' : 'KNOCKED OUT') : A.last === 1 ? 'ROUND WON' : 'ROUND LOST'; g.strokeText(s, 11, MID); g.fillText(s, 11, MID); } }
  core(G) { const C = G.core; if (!C) return; const g = this.g, c = C.hp > 50 ? '#ffd23f' : '#ff5a4d'; g.fillStyle = 'rgba(8,6,24,.8)'; g.fillRect(C.x - 1.1, C.y - 1.75, 2.2, .26); g.fillStyle = c; g.fillRect(C.x - 1.05, C.y - 1.7, 2.1 * Math.max(0, C.hp) / 100, .16); g.strokeStyle = C.hit > 0 ? '#ff3d6e' : c; g.lineWidth = C.hit > 0 ? .16 : .06; g.setLineDash([.2, .2]); g.beginPath(); g.arc(C.x, C.y, 2.4, 0, T2); g.stroke(); g.setLineDash([]); }
  zones(G) { if (!G.zones || G.core) return; const g = this.g; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const z of G.zones) { const c = z.side === 1 ? '#5cf0c0' : z.side === -1 ? '#ff3d6e' : '#ffffff'; g.fillStyle = c + (z.side ? '30' : '18'); g.strokeStyle = c; g.lineWidth = .08; g.setLineDash(z.hot ? [.25, .2] : []); g.beginPath(); g.arc(z.x, z.y, z.r, 0, T2); g.fill(); g.stroke(); g.setLineDash([]); if (Math.abs(z.own) < 1 && z.own) { g.strokeStyle = z.own > 0 ? '#5cf0c0' : '#ff3d6e'; g.lineWidth = .2; g.beginPath(); g.arc(z.x, z.y, z.r - .16, -Math.PI / 2, -Math.PI / 2 + T2 * Math.abs(z.own)); g.stroke(); } g.fillStyle = c; g.globalAlpha = .75; g.font = '700 1.5px "Barlow Condensed",sans-serif'; g.fillText(z.n, z.x, z.y + .05); g.globalAlpha = 1; } }
  exfil(G, t0 = 0) {
    if (G.m.id === 'dock' && !G.m.camp && !G.auto && G.items.some(i => i.k === 'evidence' && i.got)) {
      const ctx = this.g, y = G.h - 3;
      ctx.save();
      ctx.fillStyle = 'rgba(53,244,195,.16)';
      ctx.fillRect(0,y,G.w,3);
      ctx.strokeStyle = '#65ffcf'; ctx.lineWidth = .09; ctx.setLineDash([.36,.22]);
      ctx.strokeRect(.12,y+.1,G.w-.24,2.78);
      ctx.font = 'bold .67px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#091626'; ctx.fillRect(G.w/2-3.5,y+1,7,1.13);
      ctx.fillStyle = '#7cffd6'; ctx.fillText('EXTRACT',G.w/2,y+1.8);
      ctx.restore();
    }
    const ex = G.m.ex; if (!ex) return; const [x, y, r = 2.2] = ex, g = this.g, vip = G.items.find(i => i.escort), hot = !!(vip?.follow && !vip.got), p = Math.sin(t0 * 3.8) * .12, c = hot ? '#6cf0a8' : '#ffd84a';
    g.save(); g.fillStyle = hot ? 'rgba(108,240,168,.18)' : 'rgba(255,216,74,.14)'; g.beginPath(); g.arc(x, y, r, 0, T2); g.fill();
    g.strokeStyle = c; g.lineWidth = .09; g.setLineDash([.32, .22]); g.beginPath(); g.arc(x, y, r + p * .5, t0 * .4, t0 * .4 + T2); g.stroke(); g.setLineDash([]);
    g.lineWidth = .06; g.globalAlpha = .7; g.beginPath(); g.arc(x, y, r * .62, 0, T2); g.stroke(); g.globalAlpha = 1;
    g.font = '700 .78px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = .16; g.strokeStyle = '#081024'; g.strokeText('EXFIL', x, y + .04); g.fillStyle = c; g.fillText('EXFIL', x, y + .04);
    if (hot && vip) { g.strokeStyle = 'rgba(108,240,168,.45)'; g.lineWidth = .05; g.setLineDash([.22, .22]); g.beginPath(); g.moveTo(vip.x, vip.y); g.lineTo(x, y); g.stroke(); g.setLineDash([]); }
    g.restore(); }
  steps(G, ui) { const g = this.g, o = ui.sel, m = this.num = clamp(1.6 - (this.z - 1) * .6, 1, 1.45); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const t of G.t) { const L = t.lock && (t.known || t.seen) && locked(t); if (!L) continue; const x = t.x + .5, y = t.y + .2; g.fillStyle = '#0a1230'; g.save(); g.translate(x, y); g.scale(ui.playing ? .55 : .8, ui.playing ? .55 : .8); g.translate(-x, -y); g.beginPath(); g.arc(x, y, .46, 0, T2); g.fill(); g.strokeStyle = L.col; g.lineWidth = .09; g.stroke(); g.fillStyle = L.col; g.fillRect(x - .2, y - .04, .4, .27); g.lineWidth = .08; g.beginPath(); g.arc(x, y - .05, .13, Math.PI, 0); g.stroke(); g.restore(); if (t.lockP > 0) { g.strokeStyle = '#fff'; g.lineWidth = .13; g.beginPath(); g.arc(x, y, .6, -Math.PI / 2, -Math.PI / 2 + T2 * t.lockP); g.stroke(); } }
    for (const u of team(G)) if (u.stuck && locked(u.stuck)) { const L = locked(u.stuck); g.fillStyle = L.col; g.font = '700 .42px "Barlow Condensed",sans-serif'; g.lineWidth = .12; g.strokeStyle = '#0a1230'; const s = 'Waiting for ' + G.ops.find(p => p.id === L.who)?.call || 'force it'; g.strokeText(s, u.x, u.y + .75); g.fillText(s, u.x, u.y + .75); }
    this.nums = []; if (!o || o.down) return; let p = [o.x, o.y], used = []; o.orders.forEach((q, i) => { if (q.k === 'move') p = q.path[q.path.length - 1]; if (q.auto) return; let [x, y] = q.x !== undefined ? [q.x, q.y] : p; if (q.k !== 'move') { x += .42; y -= .42; } while (used.some(e => Math.hypot(e[0] - x, e[1] - y) < .55 * m)) x += .56 * m; used.push([x, y]); this.nums.push([x, y, i]); const on = ui.cur === i; g.fillStyle = on ? '#ffffff' : o.col; g.strokeStyle = '#0a1230'; g.lineWidth = .07; g.beginPath(); g.arc(x, y, (on ? .37 : .29) * m, 0, T2); g.fill(); g.stroke(); g.fillStyle = '#0a1230'; g.font = `700 ${(on ? .52 : .44) * m}px "Barlow Condensed",sans-serif`; g.fillText(i + 1, x, y + .02); }); }
  icon(d, x, y, z, col) { const g = this.g; let p = P2D.get(d); if (!p) { p = new Path2D(d); P2D.set(d, p); } g.fillStyle = '#0a1a50e6'; g.beginPath(); g.arc(x, y, z * .52, 0, T2); g.fill(); g.strokeStyle = col; g.lineWidth = .04; g.stroke(); g.save(); g.translate(x - z * .33, y - z * .33); g.scale(z * .66 / 24, z * .66 / 24); g.lineWidth = 2.2; g.lineJoin = g.lineCap = 'round'; g.stroke(p); g.restore(); }
  aim(G, ui) { const g = this.g, { a, x, y, ok, tx, ty } = ui.aim, p = planPos(ui.sel), an = Math.atan2(y - p.y, x - p.x), c = ok ? '#fff' : '#ff4d6d'; g.strokeStyle = c; g.fillStyle = ok ? 'rgba(255,255,255,.16)' : 'rgba(255,77,109,.2)'; g.lineWidth = .05;
    if (tx !== undefined && ty !== undefined && ui.aim.live) { g.save(); g.strokeStyle = 'rgba(255,226,122,.7)'; g.lineWidth = .04; g.setLineDash([.08, .08]); g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(tx, ty, .12, 0, T2); g.stroke(); g.restore(); }
    if (a === 'bend') {
      const src = ui.aim.src, el = ui.aim.el || src?.el || ui.sel.id, C = INK[el] || INK.air, col = ok ? C[2] : '#ff4d6d', ax = src?.sx ?? x, ay = src?.sy ?? y;
      g.save(); g.lineCap = g.lineJoin = 'round';
      g.strokeStyle = col; g.fillStyle = col + '2e'; g.lineWidth = .07;
      g.beginPath(); g.arc(ax, ay, .58, 0, T2); g.fill(); g.stroke();
      const pts = ui.aim.pts;
      if (pts?.length > 1) {
        g.strokeStyle = col; g.lineWidth = .22; g.globalAlpha = .48; g.beginPath(); pts.forEach((pt, i) => g[i ? 'lineTo' : 'moveTo'](pt[0], pt[1])); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = .06; g.globalAlpha = .95; g.setLineDash([.16, .12]); g.stroke(); g.setLineDash([]);
        const p1 = pts[pts.length - 1], p0 = pts[pts.length - 2], ha = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
        g.fillStyle = col; g.globalAlpha = 1; g.beginPath(); g.moveTo(p1[0] + Math.cos(ha) * .28, p1[1] + Math.sin(ha) * .28); g.lineTo(p1[0] + Math.cos(ha - 2.3) * .24, p1[1] + Math.sin(ha - 2.3) * .24); g.lineTo(p1[0] + Math.cos(ha + 2.3) * .24, p1[1] + Math.sin(ha + 2.3) * .24); g.closePath(); g.fill();
      }
      const lbl = (ui.aim.tag || src?.label || 'Bend').toUpperCase();
      g.font = '700 .34px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const lw = g.measureText(lbl).width + .42;
      g.globalAlpha = .92; g.fillStyle = '#081024'; g.fillRect(x - lw / 2, y - 1.06, lw, .42);
      g.strokeStyle = col; g.lineWidth = .035; g.strokeRect(x - lw / 2, y - 1.06, lw, .42);
      g.fillStyle = ok ? '#fff' : '#ff99a8'; g.fillText(lbl, x, y - .84);
      g.restore(); return;
    }
    if (a === 'dash') { const C = INK[ui.sel.id] || INK.air, rMax = ui.sel.id === 'air' ? 4.4 : 3.6, d = Math.hypot(x - p.x, y - p.y), dd = Math.min(d, rMax), dx = p.x + Math.cos(an) * dd, dy = p.y + Math.sin(an) * dd; g.save(); g.strokeStyle = C[2]; g.lineWidth = .045; g.setLineDash([.14, .12]); g.beginPath(); g.arc(p.x, p.y, rMax, 0, T2); g.stroke(); if (ui.aim.live && dd > .4) { g.lineWidth = .11; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(dx, dy); g.stroke(); g.setLineDash([]); g.fillStyle = ok ? C[3] : '#ff4d6d'; g.beginPath(); g.arc(dx, dy, .3, 0, T2); g.fill(); } g.setLineDash([]); g.restore(); return; }
    if (a === 'hit') { if (!ui.aim.live) return; g.save(); g.setLineDash([.14, .12]); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x, y); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(x, y, .46, 0, T2); g.stroke(); g.beginPath(); g.moveTo(x - .64, y); g.lineTo(x - .22, y); g.moveTo(x + .22, y); g.lineTo(x + .64, y); g.moveTo(x, y - .64); g.lineTo(x, y - .22); g.moveTo(x, y + .22); g.lineTo(x, y + .64); g.stroke(); g.restore(); return; }
    if (a === 'blast') for (const f of hostile(G)) if (f.seen > .4 && dist(f, p) < 4.6 && Math.abs(angd(an, Math.atan2(f.y - p.y, f.x - p.x))) < .55) { g.save(); this.throwLine(G, f, an, 3); g.restore(); }
    if (a === 'suppress') { const r = Math.min(ui.sel.atk.range, dist(p, ui.aim)); g.strokeStyle = '#ffb24a'; g.fillStyle = 'rgba(255,178,74,.22)'; g.beginPath(); g.moveTo(p.x, p.y); g.arc(p.x, p.y, r, an - .22, an + .22); g.closePath(); g.fill(); g.stroke(); return; }
    if (a === 'wlook') { const ox = ui.aim.wx ?? p.x, oy = ui.aim.wy ?? p.y, wa = Math.atan2(y - oy, x - ox); g.strokeStyle = ui.sel.col; g.fillStyle = ui.sel.col + '40'; g.beginPath(); g.moveTo(ox, oy); g.arc(ox, oy, 1.8, wa - .45, wa + .45); g.closePath(); g.fill(); g.stroke(); return; }
    if (a === 'look' || a === 'blast') { const r = a === 'blast' ? 4.6 : 3, w = a === 'blast' ? .55 : .8; g.beginPath(); g.moveTo(p.x, p.y); g.arc(p.x, p.y, r, an - w, an + w); g.closePath(); g.fill(); g.stroke(); return; } const D = DATA.abil[a]; if (!D) return; g.setLineDash([.15, .12]); g.beginPath(); g.arc(p.x, p.y, D.range, 0, T2); g.stroke(); g.setLineDash([]); if (!ui.aim.live) return; if (D.line) { g.lineWidth = .16; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(an) * D.range, p.y + Math.sin(an) * D.range); g.stroke(); } else if (D.r) { g.beginPath(); g.arc(D.self ? p.x : x, D.self ? p.y : y, D.r, 0, T2); g.fill(); g.stroke(); } else if (D.tile) { g.fillRect(x | 0, y | 0, 1, 1); g.strokeRect(x | 0, y | 0, 1, 1); } else for (const i of a === 'bulwark' && !earthy(at(G, x, y)) ? [0] : [-1, 0, 1]) { const tx = (x - Math.sin(an) * i) | 0, ty = (y + Math.cos(an) * i) | 0; g.fillRect(tx, ty, 1, 1); g.strokeRect(tx, ty, 1, 1); } }
  sources(G, ui, t0) {
    if (!G || !ui.orders) return;
    const g = this.g, sq = team(G), free = !!G.m?.freeBend, hot = ui.aim?.a === 'bend';
    const els = new Set(free ? ['fire', 'water', 'earth', 'air'] : sq.map(o => o.id));
    if (!els.size) return;
    if (ui.playing && !hot) return;
    const ref = ui.sel && !ui.sel.down ? ui.sel : sq[0];
    const pulse = .5 + .5 * Math.sin(t0 * 4.5);
    g.save();
    for (const t of G.t) {
      if (!t.seen && !t.known && !G.pitCmd) continue;
      if (t.floor === 'deep' && !(t.ice > 0) && !(t.fire > 0) && (!hot || t.x % 3 !== 1 || t.y % 3 !== 1)) continue; // open water is plainly water. A marker on every tile only hides it
      let el = null;
      if ((t.fire > 0 || t.lava > 0 || t.obj === 'drum') && els.has('fire')) el = 'fire';
      else if ((t.floor === 'deep' || t.water > .25 || t.ice > 0) && els.has('water')) el = 'water';
      else if ((t.stone > 0 || t.obj === 'crate' || t.rubble) && els.has('earth')) el = 'earth';
      else if ((t.smoke > .35 || t.steam > .35) && els.has('air')) el = 'air';
      if (!el) continue;
      if (ref && !hot && !G.pitCmd && Math.hypot(t.x + .5 - ref.x, t.y + .5 - ref.y) > 9) continue;
      const C = INK[el] || INK.air;
      g.strokeStyle = C[2];
      g.globalAlpha = (hot ? .52 : .24) + pulse * (hot ? .22 : .1);
      g.lineWidth = hot ? .06 : .04;
      g.setLineDash([.12, .1]);
      g.beginPath();
      g.arc(t.x + .5, t.y + .5, .42 + pulse * .05, 0, T2);
      g.stroke();
    }
    g.setLineDash([]);
    if (els.has('air')) {
      for (const s of G.shots || []) {
        const nearAir = free ? (ref && Math.hypot(s.x - ref.x, s.y - ref.y) < 6) : sq.some(o => o.id === 'air' && Math.hypot(s.x - o.x, s.y - o.y) < 5.5);
        if (!nearAir) continue;
        g.strokeStyle = INK.air[3];
        g.globalAlpha = (hot ? .82 : .48) + pulse * .16;
        g.lineWidth = .055;
        g.beginPath();
        g.arc(s.x, s.y - .35, .36 + pulse * .08, 0, T2);
        g.stroke();
      }
    }
    g.restore();
  }
  barks(G, t0) {
    if (!G) return;
    const g = this.g;
    g.save();
    for (const u of [...(G.foes || []), ...(G.ops || [])]) {
      if (!u.bark || !alive(u)) continue;
      if (u.team && !(u.seen > .35) && !G.pitCmd) continue;
      const age = G.time - u.bark.t;
      if (age < 0 || age > 1.8) continue;
      const al = Math.min(1, age * 8, (1.8 - age) * 2.6) * .58;
      const col = u.bark.col || u.col || '#ff5a79';
      const who = (u.call || u.name || 'RIVAL').toUpperCase();
      const txt = u.bark.s || '';
      const words = txt.split(' ');
      const lines = [];
      let cur = '';
      for (const w of words) {
        if ((cur + ' ' + w).trim().length > 26 && cur) { lines.push(cur); cur = w; }
        else cur = (cur ? cur + ' ' : '') + w;
      }
      if (cur) lines.push(cur);
      g.font = '700 .26px "Barlow Condensed",sans-serif';
      let maxW = g.measureText(who).width + .22;
      for (const l of lines) maxW = Math.max(maxW, g.measureText(l).width);
      const pw = Math.max(1.6, maxW + .36), ph = .34 + lines.length * .29;
      const bx = clamp(u.x, pw / 2 + .2, G.w - pw / 2 - .2);
      const by = clamp(u.y - 1.72 - ph, .25, G.h - ph - .4);
      g.globalAlpha = al;
      g.fillStyle = 'rgba(8,10,20,.42)';
      g.fillRect(bx - pw / 2 + .05, by + .05, pw, ph);
      g.fillStyle = '#fdf4e3';
      g.fillRect(bx - pw / 2, by, pw, ph);
      g.strokeStyle = '#14131c';
      g.lineWidth = .045;
      g.strokeRect(bx - pw / 2, by, pw, ph);
      g.fillStyle = col;
      g.fillRect(bx - pw / 2, by, .11, ph);
      g.beginPath();
      g.moveTo(u.x - .12, by + ph);
      g.lineTo(u.x + .12, by + ph);
      g.lineTo(u.x, Math.min(u.y - 1.28, by + ph + .24));
      g.closePath();
      g.fillStyle = '#fdf4e3';
      g.fill();
      g.strokeStyle = '#14131c';
      g.lineWidth = .035;
      g.stroke();
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.font = '800 .21px "Barlow Condensed",sans-serif';
      g.fillStyle = col;
      g.fillText(who, bx - pw / 2 + .2, by + .18);
      g.font = '700 .25px "Barlow Condensed",sans-serif';
      g.fillStyle = '#14131c';
      lines.forEach((l, li) => g.fillText(l, bx - pw / 2 + .2, by + .42 + li * .28));
    }
    g.restore();
  }
}
function blob(g, x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * T2, q = r * (.9 + hash(x, y, i) * .22), b = (i + .5) / 8 * T2; g.quadraticCurveTo(x + .5 + Math.cos(a) * r * 1.08, y + .5 + Math.sin(a) * r * 1.08, x + .5 + Math.cos(b) * q, y + .5 + Math.sin(b) * q); } g.fill(); }
