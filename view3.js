// VIEW3. The same interface as View, with the world and fighters in 3D and the hand-drawn effects laid on top.
// The camera has no perspective, so the drawing layer and the 3D layer always line up.
let PIT = 1.24, SP = Math.sin(PIT), CP = Math.cos(PIT), RISE = CP / SP; const setPitch = p => { PIT = p; SP = Math.sin(p); CP = Math.cos(p); RISE = CP / SP; };
const WH = .92;
let BIG = 1.1; // RISE: how far one unit of height moves up the drawing layer
const GL = { init() { if (this.r) return; const c = this.c = document.createElement('canvas'); c.className = 'gl'; c.style.cssText = 'position:absolute;left:0;top:0;display:block'; this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.shadowMap.autoUpdate = false; this.r.autoClear = false; this.qs = new THREE.Scene(); this.qm = new THREE.ShaderMaterial({ uniforms: { c: { value: null }, d: { value: null } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D c, d; void main(){ gl_FragColor = texture2D(c, u); gl_FragDepthEXT = texture2D(d, u).r; }', depthTest: false, depthWrite: true }); this.qm.depthTest = true; this.qm.depthFunc = THREE.AlwaysDepth; const qd = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.qm); qd.frustumCulled = false; this.qs.add(qd); this.blobM = new THREE.MeshBasicMaterial({ color: '#0a0620', transparent: true, opacity: .42, depthWrite: false }); this.blobG = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2); this.r.setClearColor('#12204f'); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 90); this.mat = paintMat({ vertexColors: true }, .4); this.kits = {}; for (const k of ['crate', 'drum', 'bench', 'shelf', 'table', 'car']) this.kits[k] = propGeo(k).mesh(this.mat); this.ice = paintMat({ color: '#bfeeff' }, .3); this.glass = new THREE.MeshBasicMaterial({ color: '#9fe3f5', transparent: true, opacity: .42, depthWrite: false }); } };
const FL = { concrete: ['#a3928f', '#b3a19a', '#938286'], road: ['#5f586b', '#6b6375', '#544c61'], lab: ['#a9bccb', '#b7c9d6', '#9aafc0'], timber: ['#a86f45', '#b87d50', '#95603a'], grate: ['#4d606e', '#566b7a', '#445562'], deep: ['#1d3f6b', '#1d3f6b', '#1d3f6b'] };

function paintFloor(G) { const s = 64, rn = Math.random; return canvasTex(G.w * s, G.h * s, g => { g.scale(s, s); const shop = (G.m.look || G.m.id) === 'shop', LAB = FL.lab; if (shop) FL.lab = ['#b8946c', '#c4a27a', '#a8845d']; for (const t of G.t) { g.fillStyle = shop && t.floor === 'lab' && (t.x + t.y) % 2 ? '#a5815c' : FL[t.floor][0]; g.fillRect(t.x, t.y, 1.02, 1.02); }
    for (const t of G.t) { if (t.floor === 'deep') continue; const { x, y } = t; g.save(); g.beginPath(); g.rect(x, y, 1, 1); g.clip(); for (let i = 0; i < 5; i++) { g.globalAlpha = .4; g.fillStyle = FL[t.floor][1 + i % 2]; g.beginPath(); g.ellipse(x + rn(), y + rn(), .2 + rn() * .5, .07 + rn() * .16, -.3 + rn() * .5, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore();
      if (t.floor === 'timber') { for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(${hash(x, y, i) > .5 ? '255,205,150' : '50,15,20'},${.06 + hash(x, y, i + 9) * .12})`; g.fillRect(x, y + i * .25, 1, .24); g.fillStyle = 'rgba(50,22,30,.6)'; g.fillRect(x, y + i * .25 + .23, 1, .025); g.fillRect(x + hash(i, y, x) * .9, y + i * .25, .025, .24); } }
      else if (t.floor === 'lab') { g.fillStyle = 'rgba(70,95,130,.4)'; g.fillRect(x, y, 1, .03); g.fillRect(x, y, .03, 1); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(x + .1, y + .5); g.lineTo(x + .5, y + .1); g.lineTo(x + .62, y + .1); g.lineTo(x + .1, y + .62); g.fill(); }
      else if (t.floor === 'grate') { g.fillStyle = '#1b2a3a'; for (let i = 0; i < 5; i++) g.fillRect(x + .07, y + .1 + i * .18, .86, .09); g.strokeStyle = '#8fa6b4'; g.lineWidth = .035; g.strokeRect(x + .04, y + .04, .92, .92); }
      else if (window.SOFT?.[t.floor]) { if (t.floor === 'dirt' || t.floor === 'sand' || t.floor === 'grass' || t.floor === 'dry') SOFTF(g, t, G); }
      else { if (hash(x, y) > .8) { g.strokeStyle = 'rgba(45,28,62,.6)'; g.lineWidth = .035; g.beginPath(); let a = x + .1, b = y + hash(y, x), q = -.4; g.moveTo(a, b); for (let i = 0; i < 5; i++) { q += (hash(x, i, y) - .5) * 1.4; a += Math.cos(q) * .3; b += Math.sin(q) * .3; g.lineTo(a, b); } g.stroke(); } if (t.floor === 'concrete' && x % 4 === 0) { g.fillStyle = 'rgba(50,34,68,.38)'; g.fillRect(x, y, .035, 1); } if (t.floor === 'road' && y === G.h - 1 && x % 3 < 2) { g.fillStyle = 'rgba(255,214,120,.75)'; g.fillRect(x, y + .42, 1, .1); }
        if (hash(y, x, 4) > .86) { g.save(); g.translate(x + .5, y + .5); g.rotate(hash(x, y, 5) * 6); g.fillStyle = 'rgba(245,238,228,.8)'; g.fillRect(-.12, -.16, .24, .32); g.fillStyle = 'rgba(90,70,110,.5)'; for (let i = 0; i < 3; i++) g.fillRect(-.08, -.1 + i * .08, .16, .02); g.restore(); } } }
    FL.lab = LAB; if (G.m.id === 'dock' || G.m.id === 'hero') { const [x, y] = G.m.id === 'dock' ? [9.6, 11] : [8, 6.5]; g.strokeStyle = g.fillStyle = 'rgba(255,205,96,.55)'; g.lineWidth = .09; if (G.m.id === 'dock') { g.strokeRect(x - 1.3, y - 1.15, 2.6, 2.3); g.font = '800 2px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('9', x, y + .1); } }
    if (G.m.arena) { // slate hexagon plates, two team colours, four ports a side
      for (let y = 4; y < 21; y++) { const x0 = deckL(y), W = 22 - x0 * 2; g.fillStyle = y < 12.5 ? '#5b4256' : '#3f5a68'; g.fillRect(x0, y, W, 1); if (y === 12) { g.fillStyle = '#3f5a68'; g.fillRect(x0, 12.5, W, .5); } }
      g.save(); g.beginPath(); for (let y = 4; y < 21; y++) g.rect(deckL(y), y, 22 - deckL(y) * 2, 1); g.clip(); g.lineWidth = .05; const R = .82; for (let r = 0; r < 16; r++) for (let q = 0; q < 12; q++) { const X = 3 + q * R * 1.732 + (r % 2) * R * .866, Y = 3.6 + r * R * 1.5; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(X + Math.cos(i * T2 / 6 + .5236) * R * .96, Y + Math.sin(i * T2 / 6 + .5236) * R * .96); g.closePath(); g.fillStyle = `rgba(255,255,255,${(hash(r, q) * .09).toFixed(3)})`; g.fill(); g.strokeStyle = 'rgba(10,14,30,.42)'; g.stroke(); } g.restore();
      const C = { air: '#5fe0b8', earth: '#ffc04a', water: '#59b7ff', fire: '#ff5a3a' }; for (const s of [0, 1]) for (const [e, x, y0] of PORTS) { const y = s ? 25 - y0 : y0; g.fillStyle = '#121a2c'; g.beginPath(); g.arc(x, y, .72, 0, T2); g.fill(); g.strokeStyle = g.fillStyle = C[e]; g.lineWidth = .09; g.beginPath(); g.arc(x, y, .62, 0, T2); g.stroke(); if (e === 'air') for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x, y, .4, i * T2 / 5, i * T2 / 5 + .7); g.stroke(); } else if (e === 'earth') for (const [a, b] of [[-.22, -.22], [.06, -.22], [-.22, .06], [.06, .06]]) g.fillRect(x + a, y + b, .18, .18); else for (let i = -1; i < 2; i++) e === 'water' ? g.fillRect(x - .38, y + i * .2 - .04, .76, .09) : g.fillRect(x + i * .2 - .05, y - .36, .1, .72); } }
    if (G.m.id === 'ring') { const X = 4, Y = 2, W = 14, H = 6, a = X + W / 3, b = X + W * 2 / 3; g.fillStyle = 'rgba(224,59,80,.85)'; g.fillRect(X, Y, W, .14); g.fillRect(X, Y + H - .14, W, .14); g.fillStyle = 'rgba(224,59,80,.25)'; g.fillRect(X, Y, W / 3, H); g.fillStyle = 'rgba(60,150,220,.28)'; g.fillRect(b, Y, W / 3, H); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .06; g.beginPath(); g.moveTo(a, Y); g.lineTo(a, Y + H); g.moveTo(b, Y); g.lineTo(b, Y + H); g.stroke(); g.beginPath(); g.arc(X + W / 2, Y + H / 2, 1.3, 0, T2); g.stroke(); } }); }

GL.size = function (W, H, k) { const w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k)); if (this.rt && this.rt.width === w && this.rt.height === h) return false; this.rt?.depthTexture?.dispose(); this.rt?.dispose(); const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, depthTexture: dt, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.qm.uniforms.c.value = this.rt.texture; this.qm.uniforms.d.value = dt; return true; };
// the same cover, dressed for the place
const SKIN = { league: { crate: 'pylon' }, flat: { bench: 'washer' }, pit: { bench: 'beer' }, top: { bench: 'desk' }, repo: {}, lights: {} };
class Set3 { // everything built for one mission
  constructor(G, view) { this.G = G; this.view = view; const S = this.s = new THREE.Scene(); const D = MOOD[WEATHER[G.m.look || G.m.id] || 'neon']; const bo = G.mod === 'blackout'; this.hemi = new THREE.HemisphereLight(D[0], D[1], bo ? .42 : .74); S.add(this.hemi); const m = this.moon = new THREE.DirectionalLight(D[2], bo ? .26 : .6); m.position.set(G.w / 2 - 11, 15, G.h / 2 - 7); m.target.position.set(G.w / 2, 0, G.h / 2); m.castShadow = true; m.shadow.mapSize.set(1024, 1024); const q = Math.max(G.w, G.h) * .72; Object.assign(m.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 50 }); m.shadow.bias = -.001; m.shadow.normalBias = .04; m.layers.enableAll(); this.hemi.layers.enableAll(); S.add(m, m.target); this.lights = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ff6a1f', 0, 6.2, 1.7); l.layers.enableAll(); S.add(l); return l; });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(G.w, G.h).rotateX(-Math.PI / 2), paintMat({ map: paintFloor(G) }, .28)); f.position.set(G.w / 2, 0, G.h / 2); f.receiveShadow = true; S.add(f);
    this.uc = document.createElement('canvas'); this.uc.width = G.w * 24; this.uc.height = G.h * 24; this.ut = new THREE.CanvasTexture(this.uc); const u = this.um = new THREE.Mesh(new THREE.PlaneGeometry(G.w, G.h).rotateX(-Math.PI / 2), paintMat({ map: this.ut, transparent: true, depthWrite: false }, 0)); u.position.set(G.w / 2, .015, G.h / 2); u.renderOrder = 1; S.add(u);
    this.fc = document.createElement('canvas'); this.fc.width = G.w * 12; this.fc.height = G.h * 12; this.ft = new THREE.CanvasTexture(this.fc); this.ft.flipY = false; this.ft.generateMipmaps = false; this.ft.minFilter = THREE.LinearFilter; this.men = new Map(); this.props = new Map(); this.doors = new Map(); this.stones = new Map(); this.rings = new Map(); this.envAnim = []; this.projPool = []; this.sig = ''; this.fogSig = ''; this.gSig = ''; this.fn = 0; this.outside(); }
  // the league hall. terraces of light round a black basin, screens on masts, a deck on one pillar
  hall() { const G = this.G, k = new Kit(), nk = this.nk = new Kit(), cx = 11, cz = 12.5, lit = (x, y, z, w, H, d, c, ry = 0) => nk.box(w, H, d, c, x, y, z, ry, 0, 0, { edge: 0, glow: 1 }), SIDE = [[0, -1], [.75, -.75], [1, 0], [.75, .75], [0, 1], [-.75, .75], [-1, 0], [-.75, -.75]], CR = ['#38f2d1', '#ff5a79', '#ffb04a', '#7b61ff', '#eafcff'];
    const land = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), paintMat({ color: '#0d1a30' }, .4)); land.position.set(cx, -.05, cz); this.s.add(land);
    for (let t = 0; t < 4; t++) for (let i = 0; i < 8; i++) { const a = i / 8 * T2, cr = i % 2, R = 14.6 + t * 1.9 + (cr ? 3.5 : 0), L = R * (cr ? .6 : .83), x = cx + Math.sin(a) * R, z = cz - Math.cos(a) * R * 1.06, H = .5 + t * .75, ry = -a; if (i === 4 && t > 1) continue; k.box(L, H, 1.9, ['#222c48', '#28324f', '#2e3856', '#353f60'][t], x, 0, z, ry); const ux = Math.cos(a), uz = Math.sin(a), nx = Math.sin(a), nz = -Math.cos(a); lit(x - nx * .96, H - .12, z - nz * .96, L * .96, .07, .05, i % 2 ? '#38f2d1' : '#ff5a79', ry); for (let q = 0; q < L * 1.5; q++) { if (hash(q, i, t) < .3) continue; const o = (q / (L * 1.5) - .5) * L * .94; nk.box(.2, .26, .2, hash(i, q, t + 3) > .82 ? CR[(q + i + t) % 5] : ['#4a5478', '#5d5270', '#3f5570'][(q + t) % 3], x + ux * o, H, z + uz * o, ry, 0, 0, { edge: 0, glow: 1 }); } }
    for (const s of [-1, 1]) for (const q of [-1, 1]) { const x = cx + s * 9.3, z = cz + q * 7.6; k.box(.7, .3, .7, '#39466a', x, 0, z).cyl(.13, .2, 3.2, '#4a5880', x, .3, z, 8).box(2.1, 1.05, .16, '#0c1224', x, 2.5, z, -s * q * .5); lit(x, 2.58, z + (q > 0 ? -.1 : .1), 1.9, .88, .05, q > 0 ? '#1f8a78' : '#8a2f48', -s * q * .5); lit(x, 2.7, z + (q > 0 ? -.13 : .13), .9, .5, .05, '#eafcff', -s * q * .5); }
    for (let y = 4; y < 21; y++) { const x0 = deckL(y); for (const s of [0, 1]) { const X = s ? 22 - x0 : x0; k.box(.16, .16, 1.02, '#8fa0c4', X, -.02, y + .5); if (y >= 8 && y <= 16) lit(X, .16, y + .5, .07, .06, 1, y < 12.5 ? '#ff5a79' : '#38f2d1'); } } for (const [z, c] of [[4, '#ff5a79'], [21, '#38f2d1']]) lit(11, .02, z, 6, .06, .08, c);
    for (const z of [1.5, 23.5]) { k.box(16.4, .14, 1.06, '#39466a', cx, 0, z); lit(cx, .15, z + (z < 9 ? .5 : -.5), 16, .04, .06, z < 9 ? '#ff5a79' : '#38f2d1'); } const m = k.mesh(GL.mat); this.s.add(m); const nm = nk.mesh(GL.neon ??= new THREE.MeshBasicMaterial({ vertexColors: true }), false); nm.castShadow = nm.receiveShadow = false; this.s.add(nm); }
  // landmarks that belong to one place in the story
  marks(k) { const G = this.G, id = G.m.id === 'pitcmd' ? 'pitcmd' : G.m.look || G.m.id, P = { pit: [['ringpost', 1.7, 1.7, 0], ['ringpost', 12.3, 1.7, -Math.PI / 2], ['ringpost', 12.3, 12.3, Math.PI], ['ringpost', 1.7, 12.3, Math.PI / 2]], pitcmd: [['ringpost', 1.7, 1.7, 0], ['ringpost', 20.3, 1.7, -Math.PI / 2], ['ringpost', 20.3, 22.3, Math.PI], ['ringpost', 1.7, 22.3, Math.PI / 2]], top: [['teatable', 10.9, 5.55, 0]], lights: [['transformer', 9.2, 9.7, 0], ['transformer', 12.8, 9.7, 0]] }[id] || []; for (const [n, x, z, a] of P) { const q = propGeo(n).mesh(GL.mat); q.position.set(x, 0, z); q.rotation.y = a; if (id === 'pitcmd') q.scale.x = (Math.abs(Math.cos(a)) > .5 ? 18.6 : 20.6) / 10.6; this.s.add(q); } }
  outside() { if (this.G.m.arena) return this.hall(); this.marks(); const G = this.G, k = new Kit(), w = G.w, h = G.h; const land = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), paintMat({ color: '#39405e' }, .5)); land.position.set(w / 2, -.04, h / 2); land.receiveShadow = true; this.s.add(land); const N = NEON[G.m.look || G.m.id] || NEON.any, [n1, n2] = N[2], nk = this.nk = new Kit(), B = ['#2e3654', '#38425f', '#27304c', '#41405e'], lit = (x, y, z, w, H, d, c) => nk.box(w, H, d, c, x, y, z, 0, 0, 0, { edge: 0, glow: 1 });
    // the block around the job: dark buildings, lit shopfronts, machines on the pavement
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const X = s < 0 ? -3.3 : w + 3.3, Z = 2.4 + i * 5.1, H = 1.3 + hash(i, s + 3) * 1.1, c = B[(i + (s > 0 ? 2 : 0)) % 4], D = 4.5; k.box(3.4, H, D, c, X, 0, Z).box(3.5, .12, D + .1, mix(c, '#8fa0d0', .3), X, H, Z).box(.9, .4, .9, '#4a5068', X + s * .5, H + .1, Z - 1).box(.5, .3, 1.4, '#565c78', X, H + .1, Z + 1); const F = X - s * 1.73; if (i % 2 === (s > 0 ? 0 : 1)) { for (let q = 0; q < 3; q++) lit(F, .16, Z - 1.4 + q * 1.4, .05, .78, 1.05, q === 1 ? '#eafcff' : mix(n2, '#ffffff', .55)); k.box(.3, .1, 4.3, '#1b2036', F - s * .1, 1.0, Z); lit(F - s * .24, 1.12, Z, .06, .12, 3.2, n1); } else { k.cyl(.3, .3, .9, '#4d556f', F - s * .3, 0, Z + 1.2, 10).box(.4, .8, .8, i % 2 ? '#b8433a' : '#2f8f8a', F - s * .3, 0, Z - .8); lit(F - s * .52, .3, Z - .8, .03, .36, .55, i % 2 ? '#ffd0a0' : '#c8fff4'); } }
    for (let i = 0; i < 5; i++) { const X = 2.2 + i * 4.7, H = 1.2 + hash(i, 9) * .9, c = B[i % 4]; k.box(4.3, H, 3, c, X, 0, -2.2).box(4.4, .12, 3.1, mix(c, '#8fa0d0', .3), X, H, -2.2); for (let q = 0; q < 4; q++) if (hash(i, q, 4) > .35) lit(X - 1.4 + q * .95, H * .45, -.68, .6, .3, .04, hash(q, i) > .5 ? '#ffd9a0' : mix(n2, '#ffffff', .4)); k.box(.7, .35, .7, '#565c78', X + .8, H + .1, -2.4); }
    // street lamps with long arms, cars with their lights on
    for (const [x, z, a] of [[1.2, h - 1.1, 1], [w - 1.2, h - 1.1, -1]]) { k.cyl(.05, .07, 2.6, '#20263c', x, 0, z, 8).box(1.3, .07, .1, '#20263c', x + a * .6, 2.6, z); lit(x + a * 1.1, 2.55, z, .55, .06, .16, '#ffe2b0'); }
    const car = (x, z, ry, c) => { k.truck(x, z, ry, c); const s = Math.sin(ry), q = Math.cos(ry); for (const e of [-.5, .5]) { nk.box(.26, .1, .05, '#ff3a3a', x + s * 1.92 + q * e, .6, z + q * 1.92 - s * e, ry, 0, 0, { edge: 0, glow: 1 }); nk.box(.05, .012, 1.5, '#ff2a3a', x + s * 2.7 + q * e, .02, z + q * 2.7 - s * e, ry, 0, 0, { edge: 0, glow: 1 }); } }; car(3, h + 1.9, -1.5, '#4a5f86'); car(w - 3.4, h + 2.1, 1.62, '#a8553a');
    if (G.m.id !== 'hero') { const sg = (s, x, z, c, W, vert) => { const t = canvasTex(256, 64, g => { const K = 9, L = s.length * 5 * K - K, X = (256 - L) / 2; g.shadowColor = c; g.shadowBlur = 14; g.fillStyle = c; [...s].forEach((ch, i) => { const f = FONT[ch] || FONT[' ']; for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) if (parseInt(f[r], 16) >> (3 - q) & 1) g.fillRect(X + (i * 5 + q) * K, 10 + r * K, K, K); }); g.shadowBlur = 0; g.globalAlpha = .55; g.fillStyle = '#fff'; [...s].forEach((ch, i) => { const f = FONT[ch] || FONT[' ']; for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) if (parseInt(f[r], 16) >> (3 - q) & 1) g.fillRect(X + (i * 5 + q) * K, 10 + r * K, K, 2); }); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(W, W / 4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, 1.95, z); m.rotation.set(-.5, 0, 0); this.s.add(m); }; const T = { dock: ['DOCK 9', 'CARGO'], lab: ['HELIX', 'CLEAN'], ring: ['RING', 'FIGHT'], shop: ['SHOP', '24 HR'], pit: ['FISH', 'MARKET'], pitcmd: ['BASIN', 'PIT'], clerk: ['PHARMA', '24 HR'], repo: ['LOCKUP', 'PARK'], flat: ['CABLE ST', 'FLATS'], meter: ['HELIX', 'POWER'], press: ['PRESS', '24 HR'], wash: ['WASH', 'OPEN'], bank: ['MUTUAL', 'BANK'], top: ['LEAGUE', 'OFFICE'], yard: ['PORT', 'YARD'], lights: ['POWER', 'FERRY'], league: ['RING', 'FINALS'], canal: ['LOCK 4', 'CANAL'], market: ['NIGHT', 'MARKET'], convoy: ['EXIT 14', 'NORTH'], pier: ['JETTY 6', 'BASIN'] }[G.m.id === 'pitcmd' ? 'pitcmd' : G.m.look || G.m.id] || ['FERRY', 'PARK']; sg(T[0], w * .3, -.55, n1, 6); sg(T[1], w * .76, -.55, n2, 5); }
    if (G.m.core) { const [x, z] = G.m.core; k.box(1.5, .3, 1.5, '#5b5668', x, 0, z).cyl(.5, .55, .75, '#d9a72e', x, .3, z, 14).cyl(.3, .3, .2, '#fff3b0', x, 1.05, z, 12, 0, 0, 0, { glow: 1 }); for (const q of [-.6, .6]) k.box(.16, .8, .16, '#8f97a8', x + q, .3, z - .55).box(.16, .8, .16, '#8f97a8', x + q, .3, z + .55); } for (const [x, z, a, c] of G.m.cars || []) k.truck(x, z, a, mix(c, '#2a3050', .3)); const m = k.mesh(GL.mat); this.s.add(m); const nm = nk.mesh(GL.neon ??= new THREE.MeshBasicMaterial({ vertexColors: true }), false); nm.castShadow = nm.receiveShadow = false; this.s.add(nm); this.outdoorAnim(); }
  outdoorAnim() { const G = this.G, S = this.s, id = G.m.look || G.m.id, addL1 = o => { o.traverse(q => q.layers.set(1)); S.add(o); return o; };
    if (id === 'pier' || id === 'canal') {
      const picks = [];
      for (const t of G.t) {
        if (t.floor !== 'deep' || t.wall) continue;
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => inb(G, t.x + i, t.y + j) && at(G, t.x + i, t.y + j).floor !== 'deep');
        if (near && hash(t.x, t.y, 17) > .82 && !picks.some(p => Math.hypot(p.x - t.x, p.y - t.y) < 3.5)) picks.push(t);
      }
      for (let i = 0; i < Math.min(6, picks.length); i++) {
        const t = picks[i], g = new THREE.Group();
        const base = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, .22, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#e8463c' : '#f4b942' })); base.position.y = .08;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff6b7a' : '#7ff8d4' })); cap.position.y = .32;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .22, 6), new THREE.MeshBasicMaterial({ color: '#1b2436' })); pole.position.y = .22;
        g.add(base, pole, cap); g.position.set(t.x + .5, .02, t.y + .5); addL1(g);
        this.envAnim.push({ k: 'buoy', o: g, cap, y0: .02, p: i * 1.37 });
      }
    }
    if (id === 'market') {
      const cols = ['#ffcf5a', '#ff5a79', '#38f2d1', '#ff9a2e'];
      const rows = [Math.round(G.h * .28), Math.round(G.h * .52), Math.round(G.h * .76)];
      rows.forEach((z, ri) => {
        const wire = new THREE.Mesh(new THREE.BoxGeometry(G.w - 2, .025, .025), new THREE.MeshBasicMaterial({ color: '#181426' }));
        wire.position.set(G.w / 2, 1.85, z); addL1(wire);
        for (let i = 0; i < 7; i++) {
          const x = 2 + i * ((G.w - 4) / 6), sag = Math.sin((i / 6) * Math.PI) * .22;
          const piv = new THREE.Group(); piv.position.set(x, 1.85 - sag, z);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 8), new THREE.MeshBasicMaterial({ color: cols[(i + ri) % cols.length] }));
          orb.scale.set(1, 1.25, 1); orb.position.y = -.16;
          const cord = new THREE.Mesh(new THREE.BoxGeometry(.02, .12, .02), new THREE.MeshBasicMaterial({ color: '#1c1828' })); cord.position.y = -.06;
          piv.add(cord, orb); addL1(piv);
          this.envAnim.push({ k: 'lantern', o: piv, p: i * .9 + ri * 2.1 });
        }
      });
    }
    if (G.m.ex) {
      const [ex, ez, er = 2.0] = G.m.ex, g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.RingGeometry(er * .68, er * .78, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#6cf0a8', transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false }));
      ring.position.y = .06;
      const inner = new THREE.Mesh(new THREE.RingGeometry(er * .38, er * .45, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: .68, side: THREE.DoubleSide, depthWrite: false }));
      inner.position.y = .08;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(er * .52, er * .66, 2.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#6cf0a8', transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false }));
      beam.position.y = 1.1;
      g.add(ring, inner, beam); g.position.set(ex, 0, ez); addL1(g);
      this.envAnim.push({ k: 'exfil', o: g, inner, beam, p: 0 });
    }
  }
  // walls, rebuilt only when one changes or a hidden room is drawn in
  walls() { const G = this.G; if (this.wm) { this.s.remove(this.wm); this.wm.geometry.dispose(); this.wm.children[0]?.geometry.dispose(); } const k = new Kit(), done = new Set(), W = t => t && t.wall && t.wall !== 'glass' && (t.known || t.seen) ? t.wall : null, g = (x, y) => inb(G, x, y) ? at(G, x, y) : null; const C = { concrete: ['#7f88a6', '#272c44'], drywall: ['#b98a62', '#4b3530'], polymer: ['#a9c3d4', '#2c4458'] };
    const slabBox = (x0, y0, x1, y1, w) => { const c = C[w], L = x1 - x0, D = y1 - y0, X = (x0 + x1) / 2, Z = (y0 + y1) / 2; k.box(L, WH, D, c[0], X, 0, Z).box(L + .05, .05, D + .05, '#8f9bb8', X, WH, Z).box(L + .03, .1, D + .03, mix(c[0], '#2a1840', .45), X, 0, Z, 0, 0, 0, { edge: 0 }); if (w === 'polymer') k.box(L + .02, .08, D + .02, '#2aa5c4', X, .5, Z, 0, 0, 0, { edge: 0 }); }, topBox = (x0, y0, x1, y1, w) => { if (x1 - x0 > .12 && y1 - y0 > .12) k.box(x1 - x0 - .1, .02, y1 - y0 - .1, C[w][1], (x0 + x1) / 2, WH + .05, (y0 + y1) / 2, 0, 0, 0, { edge: 0 }); };
    const J = (x, y) => joins(G, x, y), tops = [], put = (a, b, c, d, w) => { slabBox(a, b, c, d, w); tops.push([a, b, c, d, w]); };
    for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) { const w = W(g(x, y)); if (!w || !(J(x - 1, y) || J(x + 1, y)) || (x && W(g(x - 1, y)) === w)) continue; let e = x; while (e + 1 < G.w && W(g(e + 1, y)) === w) e++; put(J(x - 1, y) ? x : x + .5 - TW, y + .5 - TW, J(e + 1, y) ? e + 1 : e + .5 + TW, y + .5 + TW, w); }
    for (let x = 0; x < G.w; x++) for (let y = 0; y < G.h; y++) { const w = W(g(x, y)); if (!w || !(J(x, y - 1) || J(x, y + 1)) || (y && W(g(x, y - 1)) === w)) continue; let e = y; while (e + 1 < G.h && W(g(x, e + 1)) === w) e++; put(x + .5 - TW, J(x, y - 1) ? y : y + .5 - TW, x + .5 + TW, J(x, e + 1) ? e + 1 : e + .5 + TW, w); }
    for (const t of G.t) { const w = W(t), { x, y } = t; if (!w) continue; if (!J(x - 1, y) && !J(x + 1, y) && !J(x, y - 1) && !J(x, y + 1)) put(x + .5 - TW, y + .5 - TW, x + .5 + TW, y + .5 + TW, w); if (W(g(x + 1, y)) && W(g(x, y + 1)) && W(g(x + 1, y + 1))) put(x + .5 - TW, y + .5 - TW, x + 1.5 + TW, y + 1.5 + TW, w); }
    for (const q of tops) topBox(...q); if (this.sm) { this.s.remove(this.sm); this.sm.geometry.dispose(); } const sk = new Kit(), NN = (NEON[G.m.look || G.m.id] || NEON.any)[2]; tops.forEach(([a, b, c, d], i) => { const L = Math.max(c - a, d - b); if (L < 2.4 || hash(a * 7 | 0, b * 5 | 0) < .38) return; const c0 = NN[(a * 3 + b | 0) % 2], hz = c - a > d - b; sk.box(hz ? L - .7 : .07, .05, hz ? .07 : L - .7, c0, (a + c) / 2, WH + .06, (b + d) / 2, 0, 0, 0, { edge: 0, glow: 1 }); }); this.sm = sk.p.length ? sk.mesh(GL.neon, false) : null; if (this.sm) this.s.add(this.sm);
    for (const t of G.t) { if (!W(t)) continue; const b = g(t.x, t.y + 1); if (!b || b.wall || b.door || !joins(G, t.x - 1, t.y) || !joins(G, t.x + 1, t.y)) continue; const h = hash(t.x, t.y, 8), x = t.x + .5, z = t.y + .5 + TW; if (h > .84) k.box(.6, .3, .05, '#2a2740', x, .42, z + .02).box(.5, .03, .06, '#4d4870', x, .5, z + .02).box(.5, .03, .06, '#4d4870', x, .6, z + .02); else if (h > .7) k.cyl(.045, .045, WH, '#c0603a', x - .2, 0, z + .06, 7).cyl(.045, .045, WH, '#8a86a8', x - .06, 0, z + .06, 7); else if (h > .6) k.box(.42, .5, .03, ['#e8d9b0', '#e2502a', '#2f9c95'][t.x % 3], x, .28, z + .02).box(.3, .06, .04, '#2a1838', x, .6, z + .02, 0, 0, 0, { edge: 0 }); }
    this.wm = k.mesh(GL.mat); this.s.add(this.wm); if (this.gm) { this.s.remove(this.gm); this.gm.geometry.dispose(); } const gl = new Kit(); for (const t of G.t) if (t.wall === 'glass' && (t.known || t.seen)) { const V = joins(G, t.x, t.y - 1) && joins(G, t.x, t.y + 1), a = V ? .1 : 1, b = V ? 1 : .1; gl.box(a, WH * .9, b, '#ffffff', t.x + .5, 0, t.y + .5).box(a + .1, .08, b + .1, '#e6f7ff', t.x + .5, WH * .9, t.y + .5); } this.gm = gl.p.length ? new THREE.Mesh(gl.geo(), GL.glass) : null; if (this.gm) this.s.add(this.gm);
    G.lamps = null; const tmp = document.createElement('canvas').getContext('2d'); this.view.lamps(G, tmp); const lc = this.view.lc; if (!this.lt) { this.lt = new THREE.CanvasTexture(lc); this.lt.flipY = false; this.lt.generateMipmaps = false; this.lt.minFilter = THREE.LinearFilter; } this.lt.needsUpdate = true; }
  door(t) { const G = this.G, v = at(G, t.x, Math.max(0, t.y - 1)).wall && at(G, t.x, Math.min(G.h - 1, t.y + 1)).wall, st = t.door === 'steel', c = st ? '#8c9cb0' : '#c47a42', r = new THREE.Group(), leaf = new Kit(), fr = new Kit(); leaf.box(.92, .8, .1, c, .46, .02, 0).box(.7, .26, .13, mix(c, '#2a1030', .22), .46, .1, 0).box(.7, .26, .13, mix(c, '#2a1030', .22), .46, .46, 0).box(.06, .1, .2, '#ffe08a', .82, .38, 0); if (st) leaf.box(.92, .09, .12, '#ffce3a', .46, .38, 0); for (const x of [-.48, .48]) fr.box(.1, WH + .06, .44, '#efe6d6', x, 0, 0); const L = leaf.mesh(GL.mat), F = fr.mesh(GL.mat); L.position.x = -.46; r.add(L, F); r.position.set(t.x + .5, 0, t.y + .5); r.rotation.y = v ? Math.PI / 2 : 0; this.s.add(r); return { r, L, F, a: 0 }; }
  sync(dt, ui, now) { const G = this.G, S = this.s; this.fn = (this.fn || 0) + 1; if (!this.wm || this.fn % 8 === 1 || ui.dirty) { let sig = ''; for (const t of G.t) sig += (t.wall ? t.wall[0] : '-') + (t.known || t.seen ? 1 : 0); if (sig !== this.sig && (!this.wm || now - (this.wt || 0) > 140)) { this.sig = sig; this.wt = now; this.walls(); } }
    for (const t of G.t) { if (t.door && (t.known || t.seen)) { let d = this.doors.get(t); if (!d) this.doors.set(t, d = this.door(t)); d.a += ((t.open ? 1.75 : 0) - d.a) * Math.min(1, dt * 9); d.L.rotation.y = -d.a; d.L.material = t.brittle > 0 ? GL.ice : GL.mat; } else if (this.doors.has(t)) { const d = this.doors.get(t); if (d.L.visible) d.L.visible = false; }
      let p = this.props.get(t); if (t.obj && (t.seen || t.known)) { if (p && p.k !== t.obj) { S.remove(p); p = null; } const SK = SKIN[G.m.arena ? 'league' : G.m.look || G.m.id]?.[t.obj]; if (!p) { p = SK ? (GL.kits[SK] ??= propGeo(SK).mesh(GL.mat)).clone() : (GL.kits[t.obj] ??= propGeo(t.obj).mesh(GL.mat)).clone(); if (window.DRESSUP) DRESSUP(G, t, p); p.k = t.obj; p.rotation.y = t.obj === 'shelf' ? ([1, -1].some(q => inb(G, t.x, t.y + q) && at(G, t.x, t.y + q).obj === 'shelf') ? Math.PI / 2 : 0) : t.obj === 'table' ? (hash(t.x, t.y) * 4 | 0) * Math.PI / 2 : (hash(t.x, t.y) - .5) * .3; this.props.set(t, p); S.add(p); } const j = t.jolt > 0 ? t.jolt * .25 : 0; p.position.set(t.x + .5 + (t.slid ? t.slid.x * t.slid.t : 0) + (Math.random() - .5) * j, 0, t.y + .5 + (t.slid ? t.slid.y * t.slid.t : 0) + (Math.random() - .5) * j); } else if (p) { S.remove(p); this.props.delete(t); }
      let c = this.stones.get(t); if (t.stone > 0) { if (c && !!c.frost !== !!t.frost) { S.remove(c); c = null; } if (!c) { const k = new Kit(); for (let i = 0; i < 4; i++) k.box(.46, .5 + hash(t.x, i) * .2, .46, t.frost ? (i % 2 ? '#8ce0ff' : '#4fa8e8') : (i % 2 ? '#8f6f58' : '#75563f'), (i % 2 - .5) * .46, 0, ((i >> 1) - .5) * .46, hash(i, t.y) * .4, 0, (hash(i, t.x) - .5) * .12); c = k.mesh(t.frost ? GL.ice : GL.mat); c.frost = !!t.frost; c.position.set(t.x + .5, 0, t.y + .5); this.stones.set(t, c); S.add(c); } c.scale.y = Math.min(1, (25 - t.stone) / .22) * Math.min(1, t.stone / .5) * (t.tall ? 2 : 1) + .01; } else if (c) { S.remove(c); this.stones.delete(t); } }
    for (const it of G.items) if (it.k === 'evidence') { const show = !it.got && at(G, it.x, it.y).seen; if (!this.ev) { const k = new Kit(); k.box(.5, .07, .36, '#f3e3b1', 0, .02, 0, .3).box(.44, .05, .3, '#fff8e2', .02, .09, 0, .45).box(.5, .02, .1, '#e03b3b', 0, .14, -.1, .3); this.ev = k.mesh(GL.mat); S.add(this.ev); } this.ev.visible = show; this.ev.position.set(it.x, .04 + Math.sin(now / 300) * .03, it.y); } else { if (!it.escort) { it.face = 1.2; it.wt = 0; } it.kind = 'host'; it.down = it.hp <= 0; }
    const folk = [...G.ops, ...G.foes, ...G.items.filter(i => i.k === 'hostage')], V = this.view; for (const [u, m] of this.men) if (!folk.includes(u) && (u.team === 0 || u.team === 1)) { S.remove(m.root, m.blob); m.mesh?.geometry.dispose(); m.mesh?.skeleton.dispose(); this.men.delete(u); const q = this.rings.get(u); if (q) { S.remove(q); this.rings.delete(u); } } for (const u of folk) { let m = this.men.get(u); if (!m) { this.men.set(u, m = new Fighter(S, u)); m.root.traverse(o => o.layers.set(1)); const b = m.blob = new THREE.Mesh(GL.blobG, GL.blobM); b.layers.set(1); b.renderOrder = -1; S.add(b); } const vis = u.team === 0 ? !u.sunk : u.team === 1 ? !u.sunk && (alive(u) ? ui.reveal || u.seen > .25 : at(G, u.x, u.y).seen) : (u.escort && u.follow) || at(G, u.x, u.y).seen; m.root.visible = m.blob.visible = !!vis; { const lie = u.down || u.cuffed, up = Math.max(0, m.S?.x?.up || 0), k = (lie ? .5 : .36) * (1 - up * .5); m.blob.position.set(u.x + .06, .025, u.y + .05); m.blob.scale.set(k * 1.1, 1, k); } m.update(V, G, u, now / 1000); m.root.scale.setScalar(BIG); m.root.position.set(u.x * (1 - BIG), 0, u.y * (1 - BIG)); m.S.hands = m.hands.map(h => [(h[0] - u.x) * BIG, (h[2] - u.y - h[1] * RISE) * BIG]); const r = this.rings.get(u); if (u.team === 0 || u.team === 1) { const q = r || (() => { const a = new THREE.Mesh(new THREE.RingGeometry(.36, .45, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: u.col || '#ff5a79', transparent: true, depthWrite: false })); a.renderOrder = -1; a.layers.set(1); S.add(a); this.rings.set(u, a); return a; })(); const rc = u.team === 1 && !G.arena && !G.pitCmd && !G.ffa ? (u.snipe ? '#ff8a3a' : '#ff2f5e') : u.col || '#ff5a79'; if (q.lastCol !== rc) { q.material.color.set(rc); q.lastCol = rc; } q.position.set(u.x, .03, u.y); q.visible = alive(u) && !u.sunk && (u.team === 0 || !!vis); const on = ui.sel === u; q.scale.setScalar(on ? 1.22 : 1); q.material.opacity = on ? 1 : u.team ? .74 : .6; } else if (r) { r.visible = false; } }
    const bo = G.mod === 'blackout'; this.moon.intensity = bo ? .26 : .6; if (this.hemi) this.hemi.intensity = bo ? .42 : .74;
    for (const l of this.lights) l.intensity *= Math.exp(-8 * dt);
    const LCOL = { fire: '#ff6a1f', water: '#38b8ff', air: '#5fe0b8', earth: '#f0a830', shock: '#9b6bff' };
    const glow = (x, y, z, I, col = '#ff6a1f') => {
      let l = this.lights[0];
      for (const c of this.lights) if (c.intensity < l.intensity) l = c;
      I *= .4; if (I > l.intensity) { l.position.set(x, y, z); l.intensity = I; l.color.set(col); }
    };
    for (const f of G.fx) if (f.t < .12) { if (f.k === 'boom' || f.k === 'flash') glow(f.x, 1.3, f.y, 2.5, '#ff8833'); else if (f.k === 'zap') glow(f.x, 1.1, f.y, 1.7, LCOL.shock); else if (f.k === 'pillar') glow(f.x, 1.2, f.y, 1.25, LCOL.fire); else if (f.k === 'imp' && f.el !== 'earth') glow(f.x, 1, f.y, 1.05, LCOL[f.el] || LCOL.fire); else if (f.k === 'muz') glow(f.x, 1, f.y, .55, LCOL[f.c] || '#ffd88a'); }
    for (const t of G.t) if (t.fire > 0 && t.seen && hash(t.x, t.y, G.time * 9 | 0) > .6) glow(t.x + .5, 1, t.y + .5, .8, LCOL.fire);
    for (const t of G.t) if (t.live > 0 && t.seen && hash(t.x, t.y, G.time * 11 | 0) > .55) glow(t.x + .5, .7, t.y + .5, .9, LCOL.shock);
    for (const v of G.vort || []) glow(v.x, 1.4, v.y, 1.9, v.kind === 'fire' ? LCOL.fire : LCOL.water);
    for (const t of G.t) if (t.lava > 0 && t.seen && hash(t.x, G.time * 4 | 0) > .7) glow(t.x + .5, .6, t.y + .5, .85, '#ff4818');
    for (const s of G.shots) if (s.k === 'flame' || s.k === 'ice' || s.k === 'bolt' || s.inf) glow(s.x, 1, s.y, .75, LCOL[s.inf || (s.k === 'ice' ? 'water' : s.k === 'bolt' ? 'shock' : 'fire')] || LCOL.fire);
    for (const S2 of G.streams || []) if (typeof streamPos === 'function') { if (S2.el === 'earth') continue; const p = streamPos(S2); glow(p.x, 1.1, p.y, S2.barrier ? 1.35 : 1.15, LCOL[S2.el] || LCOL.air); }
    this.syncProj(now / 1000);
    if (this.envAnim.length) { const tt = now / 1000; for (const e of this.envAnim) { if (e.k === 'buoy') { e.o.position.y = e.y0 + Math.sin(tt * 2.1 + e.p) * .06; e.o.rotation.z = Math.sin(tt * 1.4 + e.p) * .12; e.o.rotation.x = Math.cos(tt * 1.1 + e.p) * .09; e.cap.visible = Math.sin(tt * 3.2 + e.p) > -.35; } else if (e.k === 'lantern') { e.o.rotation.z = Math.sin(tt * 1.6 + e.p) * .14; e.o.rotation.x = Math.cos(tt * 1.2 + e.p) * .06; } else if (e.k === 'exfil') { e.inner.rotation.z = tt * 1.1; e.beam.material.opacity = .09 + Math.sin(tt * 2.6) * .05; } } } }
  // lightweight pooled 3D glowing WebGL projectiles (zero allocations per shot)
  syncProj(t0) {
    const G = this.G, S = this.s, P = GL.proj ??= (() => {
      const m = (col, op = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const C = typeof EL_COL !== 'undefined' ? EL_COL : { air: '#5fe0b8', earth: '#f0a830', fire: '#ff5a22', water: '#38a6ff', shock: '#9b6bff' };
      return {
        gCore: new THREE.SphereGeometry(.12, 8, 8),
        gTail: new THREE.ConeGeometry(.09, .85, 8).rotateZ(Math.PI / 2),
        gNeedle: new THREE.BoxGeometry(.52, .04, .04),
        gLance: new THREE.ConeGeometry(.09, .62, 5).rotateZ(-Math.PI / 2),
        gArrowHead: new THREE.ConeGeometry(.075, .36, 4).rotateZ(-Math.PI / 2),
        gArrowShaft: new THREE.BoxGeometry(.85, .028, .028),
        gArc: new THREE.TorusGeometry(.32, .035, 6, 16, Math.PI * .95).rotateX(Math.PI / 2),
        gDisc: new THREE.CylinderGeometry(.32, .32, .07, 8),
        mFireC: m('#fff4c4', .95), mFireT: m(C.fire, .78),
        mIceC: m('#e6fbff', .95), mIceT: m(C.water, .78),
        mAirC: m('#e6fff8', .9), mAirT: m(C.air, .75),
        mEarthC: m('#ffe49a', .95), mEarthT: m(C.earth, .85),
        mShockC: m('#fff', .95), mShockT: m(C.shock, .82),
        mBulC: m('#fff8e0', .95), mBulT: m('#ffe29a', .55),
      };
    })();
    let n = 0;
    for (const s of G.shots) {
      if (s.k === 'spike') continue;
      let p = this.projPool[n++];
      if (!p) {
        const g = new THREE.Group(), c = new THREE.Mesh(P.gCore, P.mFireC), t = new THREE.Mesh(P.gTail, P.mFireT);
        c.layers.set(1); t.layers.set(1); t.position.x = -.42; g.add(c, t); S.add(g);
        p = { g, c, t }; this.projPool.push(p);
      }
      const { g, c, t } = p;
      g.visible = true; g.position.set(s.x, .52, s.y); g.rotation.set(0, -s.a, 0);
      const run = s.R - s.d, len = Math.min(1.25, .4 + run * .35);
      if (s.k === 'bullet') {
        c.geometry = P.gNeedle; c.material = P.mBulC; c.scale.set(1, 1, 1); c.position.set(0, 0, 0);
        t.geometry = P.gTail; t.material = P.mBulT; t.scale.set(len * 1.1, .35, .35); t.position.set(-.34, 0, 0); t.rotation.set(0, 0, 0); t.visible = true;
      } else if (s.k === 'flame') {
        const w = .92 + Math.sin(t0 * 28 + (s.id || 0)) * .12;
        c.geometry = P.gCore; c.material = P.mFireC; c.scale.set(1.35 * w, .85 * w, .85 * w); c.position.set(.08, 0, 0);
        t.geometry = P.gTail; t.material = P.mFireT; t.scale.set(len * 1.35, 1.45 * w, 1.45 * w); t.position.set(-.45 * len, 0, 0); t.rotation.set(0, 0, 0); t.visible = true;
      } else if (s.k === 'ice') {
        c.geometry = P.gLance; c.material = P.mIceC; c.scale.set(1.15, 1, 1); c.position.set(.12, 0, 0);
        t.geometry = P.gTail; t.material = P.mIceT; t.scale.set(len * 1.2, .85, .85); t.position.set(-.38 * len, 0, 0); t.rotation.set(0, 0, 0); t.visible = true;
      } else if (s.proj === 'arrow') {
        c.geometry = P.gArrowHead; c.material = P.mAirC; c.scale.set(1.1, 1, 1); c.position.set(.24, 0, 0);
        t.geometry = P.gArrowShaft; t.material = P.mAirT; t.scale.set(len * 1.1, 1, 1); t.position.set(-.22 * len, 0, 0); t.rotation.set(0, 0, 0); t.visible = true;
      } else if (s.k === 'gust') {
        c.geometry = P.gArc; c.material = P.mAirC; c.scale.set(1.1, 1, 1.35); c.position.set(.04, 0, 0);
        t.geometry = P.gArc; t.material = P.mAirT; t.scale.set(1.25, 1, 1.55); t.position.set(-.22, 0, 0); t.rotation.set(0, 0, 0); t.visible = true;
      } else if (s.k === 'disc' || s.k === 'shrap') {
        const big = s.k === 'disc' ? 1.1 : .42;
        c.geometry = P.gDisc; c.material = P.mEarthT; c.scale.set(big, big, big); c.position.set(0, 0, 0); c.rotation.set(0, t0 * 16 + (s.id || 0), 0);
        t.geometry = P.gTail; t.material = P.mEarthC; t.scale.set(len * (s.k === 'disc' ? 1.1 : .65), big * .9, big * .9); t.position.set(-.3 * len, 0, 0); t.rotation.set(0, 0, 0); t.visible = true;
      } else if (s.k === 'bolt') {
        c.geometry = P.gCore; c.material = P.mShockC; c.scale.set(1.1, 1.1, 1.1); c.position.set(0, 0, 0);
        t.visible = false;
      }
      if (s.k !== 'disc' && s.k !== 'shrap') c.rotation.set(0, 0, 0);
    }
    for (let i = n; i < this.projPool.length; i++) this.projPool[i].g.visible = false;
  }
  fog(ui) { const G = this.G; let sig = (ui.reveal ? 'R' : 'N') + ':'; for (const o of G.ops) sig += o.poly ? (o.x * 4 | 0) + ',' + (o.y * 4 | 0) + ',' + o.poly.length + ';' : '0;'; let sn = 0, kn = 0; for (const t of G.t) { if (t.seen) sn++; if (t.known) kn++; } sig += sn + ':' + kn; if (sig === this.fogSig) return; this.fogSig = sig;
    const g = this.fc.getContext('2d'), s = 12; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, this.fc.width, this.fc.height); g.setTransform(s, 0, 0, s, 0, 0); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#00ff00'; for (const t of G.t) if (t.seen) g.fillRect(t.x, t.y, 1, 1); g.fillStyle = '#0000ff'; for (const t of G.t) if (t.known || t.seen) g.fillRect(t.x, t.y, 1, 1);
    for (const o of G.ops) if (o.poly) { const q = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, 11); q.addColorStop(0, '#ff0000'); q.addColorStop(.75, '#ff0000'); q.addColorStop(1, '#600000'); g.fillStyle = q; g.beginPath(); g.moveTo(o.x, o.y); for (let i = 0; i < o.poly.length; i += 2) g.lineTo(o.poly[i], o.poly[i + 1]); g.fill(); g.beginPath(); g.arc(o.x, o.y, 1.1, 0, T2); g.fill(); } if (ui.reveal) { g.fillStyle = '#ff0000'; g.fillRect(0, 0, G.w, G.h); } this.ft.needsUpdate = true; UNI.fow.value = this.ft; UNI.day.value = G.m.day ? 1 : G.m.lit || 0; UNI.lamp.value = this.lt; UNI.dim.value.set(G.w, G.h); }
  ground(t0) { const G = this.G, V = this.view; let anim = 0, sig = (G.decals?.length || 0) + ':'; for (const t of G.t) { if (!t.seen) continue; if (t.floor === 'deep' || t.lava > 0 || t.live > 0 || t.water > .1) anim = 1; if (t.scorch || t.crater || t.mud > 0 || t.ice > 0 || t.rubble || t.water > .1) sig += t.x + ',' + t.y + (t.scorch ? 's' : '') + (t.crater ? 'c' : '') + (t.mud > 0 ? 'm' : '') + (t.ice > 0 ? 'i' : '') + (t.rubble ? 'r' : '') + (t.water > .1 ? 'w' : ''); }
    if (!anim && sig === this.gSig) return; this.gSig = sig;
    const g = this.uc.getContext('2d'), keep = V.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.uc.width, this.uc.height); g.setTransform(24, 0, 0, 24, 0, 0); V.g = g; V.fs = 18; for (const t of G.t) { if (!t.seen) continue; const { x, y } = t; if (t.floor === 'deep') { g.strokeStyle = 'rgba(150,215,255,.55)'; g.lineWidth = .05; const o = Math.sin(t0 * 1.3 + x * 1.7 + y) * .12; g.beginPath(); g.moveTo(x, y + .35 + o); g.quadraticCurveTo(x + .5, y + .1 + o, x + 1, y + .35 - o); g.moveTo(x + .2, y + .8 - o); g.quadraticCurveTo(x + .5, y + .65, x + .9, y + .8 + o); g.stroke(); continue; } if (t.crater) { g.fillStyle = 'rgba(38,22,30,.8)'; g.beginPath(); for (let i = 0; i < 9; i++) g.lineTo(x + .5 + Math.cos(i * .7) * (.28 + hash(x, y, i) * .14), y + .5 + Math.sin(i * .7) * (.24 + hash(y, x, i) * .14)); g.fill(); g.strokeStyle = 'rgba(230,200,160,.4)'; g.lineWidth = .04; g.stroke(); } }
    { g.fillStyle = G.arena ? 'rgba(22,10,24,.3)' : 'rgba(26,18,14,.5)'; g.beginPath(); for (const t of G.t) if (t.scorch && !t.wall && t.floor !== 'deep') { const r = .56 + hash(t.x, t.y) * .2, cx = t.x + .5 + (hash(t.y, t.x) - .5) * .24, cy = t.y + .5 + (hash(t.x, t.y, 3) - .5) * .24; g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, T2); } g.fill(); }
    const pool = (T, C, r) => { for (const [c, k] of C) { g.fillStyle = c; for (const t of T) { blob(g, t.x, t.y, r * k); } } }; const mud = G.t.filter(t => t.mud > 0 && t.seen), lav = G.t.filter(t => t.lava > 0 && t.seen); pool(mud, [['#3b2415', 1], ['#6b452a', .88], ['#83593a', .5]], .68); pool(lav, [['#3a0f12', 1.06], ['#c2260a', .94], ['#ff7a1c', .74]], .66); for (const t of lav) { g.strokeStyle = '#ffe26a'; g.lineWidth = .07; g.lineCap = 'round'; const n = beat(t0 * .35); g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(t.x + hash(t.x, i, n), t.y + hash(t.y, i, n)); g.lineTo(t.x + hash(i, t.x, n + 1), t.y + hash(i, t.y, n + 1)); } g.stroke(); }
    V.sheet(G, t0, 'water'); V.sheet(G, t0, 'ice'); V.decals(G); for (const t of G.t) { if (!t.seen) continue; const { x, y } = t; if (t.rubble) for (let i = 0; i < 7; i++) V.rock(x + .15 + hash(x, y, i) * .7, y + .15 + hash(y, x, i) * .7, .07 + hash(i, x, y) * .1, i); if (t.live > 0) V.arc(x + Math.random(), y + Math.random(), x + Math.random(), y + Math.random()); } V.g = keep; this.ut.needsUpdate = true; }
  drop() { this.s.traverse(o => { if (o.geometry && !Object.values(GEOS).includes(o.geometry) && !o.isSkinnedMesh) { let shared = false; for (const k in GL.kits) if (GL.kits[k].geometry === o.geometry || GL.kits[k].children[0]?.geometry === o.geometry) shared = true; if (GL.proj) for (const k in GL.proj) if (GL.proj[k] === o.geometry) shared = true; if (!shared) o.geometry.dispose(); } if (o.material?.map) o.material.map.dispose(); if (o.isSkinnedMesh) o.skeleton.dispose(); }); this.moon.shadow.map?.dispose(); this.ft.dispose(); this.lt?.dispose(); }
}

const TIER = [[3, 2, 1], [3, 1.5, 2], [2.5, 1.1, 2], [2, 1, 3]]; // sharpness of people, sharpness of the world, world redraw every n frames
class View3 extends View {
  static ok() { try { if (!window.THREE) return false; GL.init(); return true; } catch { return false; } }
  fit(G, w, h, cover) { this.sz = [w, h, cover]; const [D, E] = TIER[View3.tier], d = Math.min(D, devicePixelRatio || 1); this.ek = Math.min(1, E / d); this.dpr = d; this.W = w * d; this.H = h * d; this.cv.width = this.W; this.cv.height = this.H; this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; const a = this.W / G.w, b = this.H / ((G.m.span || G.h) * SP + WH * CP); this.base = cover ? Math.max(a, b) : Math.min(a, b); if (this.gm !== G) { this.gm = G; this.z = 1; this.cx = G.w / 2; this.cy = G.h / 2 - .25; this.to = null; this.set?.drop(); this.set = new Set3(G, this); } this.place(G); }
  place(G) { const s = this.s = this.base * this.z, y = this.sy = s * SP, up = WH * RISE, c = (v, half, lo, hi) => hi - lo <= half * 2 ? (lo + hi) / 2 : clamp(v, lo + half, hi - half); this.cx = c(this.cx, this.W / 2 / s, 0, G.w); this.cy = c(this.cy, this.H / 2 / y, -up, G.h); this.ox = this.W / 2 - this.cx * s; this.oy = this.H / 2 - this.cy * y; }
  scr(x, y) { return [(this.ox + x * this.s) / this.dpr, (this.oy + y * this.sy) / this.dpr]; }
  world(px, py) { const r = this.cv.getBoundingClientRect(); return { x: ((px - r.left) * this.dpr - this.ox) / this.s, y: ((py - r.top) * this.dpr - this.oy) / this.sy }; }
  // slower phone: the world gets softer and redraws less often. People, rings and orders stay at full sharpness until the last step
  pace(G, now) { const f = now - (this.pn || now); this.pn = now; if (f <= 0 || f > 300) return; this.fa = (this.fa || 16) * .97 + f * .03; if (this.fa > 27 && View3.tier < TIER.length - 1) { if ((this.sl = (this.sl || 0) + f) > 1800) { this.sl = 0; this.fa = 16; View3.tier++; const p = [this.z, this.cx, this.cy]; this.fit(G, ...this.sz);[this.z, this.cx, this.cy] = p; } } else this.sl = 0; if (View3.tier && this.fa < 18 && !this.upped) { if ((this.fast = (this.fast || 0) + f) > 9000) { this.fast = 0; this.upped = 1; View3.tier--; const p = [this.z, this.cx, this.cy]; this.fit(G, ...this.sz);[this.z, this.cx, this.cy] = p; } } else this.fast = 0; }
  draw(G, now, ui = {}) { BIG = clamp(1 - (this.z - 1) * .16, .78, 1); /* people stay smaller than the rooms. do not raise this again */ this.pace(G, now); const { g } = this, t0 = now / 1000; if (GL.c.parentNode !== this.cv.parentNode) this.cv.parentNode.insertBefore(GL.c, this.cv); this.glide(G, now); this.tick(G); const dt = this.dt, S = this.set, s = this.s, wasDirty = !!(G.dirty || G.bpDirty); G.dirty = G.bpDirty = false; S.sync(dt || (G.time ? 0 : .016), { ...ui, dirty: wasDirty }, now); S.fog(ui); if (!(this.ug > now)) { this.ug = now + 120; S.ground(t0); }
    let kx = 0, ky = 0; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (const f of G.fx) { if (f.k === 'boom' || f.k === 'planks' || f.k === 'rubble') { const k = Math.max(0, .3 - f.t) * .3; kx += (Math.random() - .5) * k; ky += (Math.random() - .5) * k; } if (f.k === 'imp' && f.z > 1 && f.t < .16) { const q = (1 - f.t / .16) * .08; kx += Math.cos(f.a) * q; ky += Math.sin(f.a) * q; } }
    const r = GL.r, c = GL.cam; if (GL.w !== this.W || GL.h !== this.H) { GL.w = this.W; GL.h = this.H; r.setPixelRatio(1); r.setSize(this.W, this.H, false); GL.c.style.width = this.W / this.dpr + 'px'; GL.c.style.height = this.H / this.dpr + 'px'; } c.left = -this.W / 2 / s; c.right = -c.left; c.top = this.H / 2 / s; c.bottom = -c.top; c.updateProjectionMatrix(); const X = this.cx - kx, Z = this.cy - ky; c.position.set(X, SP * 40, Z + CP * 40); c.up.set(0, 1, 0); c.lookAt(X, 0, Z);
    if (G.mod !== this.lastMod) { this.lastMod = G.mod; this.vk = ''; }
    const fresh = GL.size(this.W, this.H, this.ek), pq = (Math.round(PIT * 40) / 40).toFixed(3), view = [X, Z, s, pq, this.set.sig, G.mod].join(), still = G.time === this.lastGT, every = Math.max(still ? 3 : 1, TIER[View3.tier][2]); this.lastGT = G.time; this.fn = (this.fn || 0) + 1; if (this.fn % 4 === 1 || wasDirty || this.set !== GL.last || this.set.sig !== this.sg) { let ps = ''; for (const t of G.t) if (t.obj || t.stone > 0 || t.door) ps += t.x + (t.obj || (t.stone > 0 ? 's' : t.open ? 'o' : 'd')) + (t.slid ? this.fn : ''); if (ps !== this.ps || this.set !== GL.last || this.set.sig !== this.sg) { this.ps = ps; this.sg = this.set.sig; GL.last = this.set; r.shadowMap.needsUpdate = true; this.vk = ''; } } if (S.lights.some(l => l.intensity > .28)) this.vk = this.fn % 3 ? this.vk : '';
    c.layers.set(0); if (fresh || view !== this.vk || this.fn % every === 0) { this.vk = view; c.layers.set(0); r.setRenderTarget(GL.rt); r.clear(); r.render(S.s, c); r.setRenderTarget(null); } r.clear(); r.render(GL.qs, c); c.layers.set(1); r.render(S.s, c);
    // ---- hand-drawn layer ----
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.W, this.H); g.setTransform(s, 0, 0, this.sy, this.ox + kx * s, this.oy + ky * this.sy);
    if (ui.orders) for (const o of team(G)) if (o.poly && ui.sel === o) { g.fillStyle = o.col + '12'; g.strokeStyle = o.col + '55'; g.lineWidth = .03; g.beginPath(); g.moveTo(o.x, o.y); for (let i = 0; i < o.poly.length; i += 2) g.lineTo(o.poly[i], o.poly[i + 1]); g.closePath(); g.fill(); g.stroke(); }
    this.ring(G); this.zones(G); this.core(G); this.exfil(G, t0); this.parts(G, 0); if (!SHARP.on) for (const f of hostile(G)) if (!(f.seen > .05) && f.ghost && G.time - f.ghost.t < 12) { g.strokeStyle = 'rgba(255,90,150,.95)'; g.lineWidth = .06; g.setLineDash([.14, .12]); g.beginPath(); g.arc(f.ghost.x, f.ghost.y, .36, 0, T2); g.stroke(); g.setLineDash([]); }
    for (const it of G.items) if (!it.got && (it.follow || at(G, it.x, it.y).seen)) { const vipHit = it.escort && G.time - (it.hitT ?? -9) < .5; g.strokeStyle = vipHit ? '#ff4d6d' : it.follow ? '#6cf0a8' : '#ffd84a'; g.lineWidth = .065; g.beginPath(); g.arc(it.x, it.y, .5 + Math.sin(t0 * 4) * .06, 0, T2); g.stroke(); if (it.escort) { const mx = it.max || 70; g.fillStyle = 'rgba(8,6,24,.84)'; g.fillRect(it.x - .44, it.y - 1.12, .88, .14); g.fillStyle = vipHit ? '#ff4d6d' : it.follow ? '#6cf0a8' : '#ffd84a'; g.fillRect(it.x - .41, it.y - 1.095, .82 * clamp(it.hp / mx, 0, 1), .09); g.font = '700 .26px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(8,6,24,.86)'; g.fillRect(it.x - .58, it.y - 1.4, 1.16, .25); g.fillStyle = it.follow ? '#6cf0a8' : '#ffd84a'; g.fillText((G.m.who || 'ESCORT').toUpperCase(), it.x, it.y - 1.27); } }
    for (const u of [...G.ops, ...G.foes]) { if (u.down || u.sunk || (u.team && !(u.seen > .25) && !ui.reveal && alive(u))) continue; const m = S.men.get(u), Q = m?.S; if (!Q) continue; if (u.cuffed) { if (at(G, u.x, u.y).seen) for (const [w, q] of [[.15, '#0b2a18'], [.08, '#6ff0a8']]) { g.strokeStyle = q; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(u.x - .12, u.y - .82); g.lineTo(u.x - .02, u.y - .72); g.lineTo(u.x + .18, u.y - .98); g.stroke(); } continue; }
      this.ribbon(G, u, m, Q); g.save(); g.translate(u.x * (1 - BODY), u.y * (1 - BODY)); g.scale(BODY, BODY); this.gather(u, { hands: Q.hands.map(h => [h[0] / BODY, h[1] / BODY]) }, t0); if (u.guarding || u.guardT > 0) this.ward(u, t0); if (u.frozen > 0) this.iceBlock({ x: u.x, y: u.y - .3, id: u.id }); g.restore(); if (u.team === 1 && u.state === 'alert' && u.aware >= 1) { g.fillStyle = '#ff3d81'; g.fillRect(u.x + .3, u.y - 1.4, .09, .2); g.fillRect(u.x + .3, u.y - 1.17, .09, .07); } }
    for (const s of G.shots) if (s.inf === 'fire' && dt) for (let i = 0; i < 3; i++) this.add('fire', s.x + (Math.random() - .5) * .3, s.y - .4, -s.vx * .1, -s.vy * .1 - .6, .35, .26);
    for (const v of G.vort || []) { const f = v.kind === 'fire', k = Math.min(1, v.t * 4), out = clamp((v.t - v.life + .4) / .4, 0, .95); if (dt) for (let i = 0; i < 4; i++) { const a = Math.random() * T2, r = (.3 + Math.random() * .7) * v.size; this.add(f ? 'fire' : 'shard', v.x + Math.cos(a) * r, v.y - Math.random() * 1.6 * v.size + Math.sin(a) * r * .5, -Math.sin(a) * 5, Math.cos(a) * 2 - 1.2, .32, f ? .24 : .15, { drag: 1 }); } const n = beat(t0); this.twister(v.x, v.y + .3, 2.5 * v.size * k, 1.15 * v.size, n, out, f ? 'fire' : 'water'); this.twister(v.x, v.y + .2, 2.3 * v.size * k, .75 * v.size, n + 3, out, f ? 'fire' : 'air'); }
    this.traps(G, t0); this.fields(G); this.shots(G, t0); this.streams(G, t0); this.lobs(G, t0); this.fxs(G, t0); this.parts(G, 1); for (const o of G.ops) if (o.down && !o.lost) { g.strokeStyle = '#ffffff'; g.lineWidth = .1; g.beginPath(); g.arc(o.x, o.y, .6, -Math.PI / 2, -Math.PI / 2 + T2 * (o.bleed ?? 30) / 30); g.stroke(); if (o.rev > 0) { g.strokeStyle = '#7af0ac'; g.beginPath(); g.arc(o.x, o.y, .78, -Math.PI / 2, -Math.PI / 2 + T2 * o.rev / 2); g.stroke(); } } this.clouds(G, t0, 'smoke', INK.soot, .5); this.clouds(G, t0, 'steam', INK.mist, .4); this.punch(G, ui);
    for (const f of G.fx) if (f.k === 'ping') { const k = f.t / f.life; g.strokeStyle = `rgba(255,205,96,${1 - k})`; g.lineWidth = .09; g.beginPath(); g.arc(f.x, f.y, .2 + k * .7, 0, T2); g.stroke(); }
    for (const o of team(G)) { const a = o.face, r = ui.sel === o ? .62 : .52; g.fillStyle = o.col; g.strokeStyle = '#0a1230'; g.lineWidth = .04; g.beginPath(); g.moveTo(o.x + Math.cos(a) * (r + .16), o.y + Math.sin(a) * (r + .16)); g.lineTo(o.x + Math.cos(a - .28) * r, o.y + Math.sin(a - .28) * r); g.lineTo(o.x + Math.cos(a + .28) * r, o.y + Math.sin(a + .28) * r); g.closePath(); g.stroke(); g.fill(); }
    if (!ui.orders) return; this.sources(G, ui, t0); this.marks(G, ui, t0); this.steps(G, ui); if (ui.aim) this.aim(G, ui);
    const ops = team(G), bars = [];
    for (const u of [...ops, ...hostile(G).filter(f => f.seen > .5)]) {
      const hitAgo = u.hitT != null ? G.time - u.hitT : 99, gotHit = hitAgo >= 0 && hitAgo < .75;
      if (!u.team && gotHit) {
        const k = 1 - hitAgo / .75, r = .48 + (1 - k) * .38;
        g.save(); g.strokeStyle = `rgba(255,77,109,${(k * .95).toFixed(2)})`; g.lineWidth = .09 * k + .04;
        if (u.hitA !== undefined) {
          const from = u.hitA + Math.PI;
          g.strokeStyle = `rgba(255,232,122,${k.toFixed(2)})`; g.lineWidth = .11; g.beginPath(); g.arc(u.x, u.y, .62, from - .55, from + .55); g.stroke();
          g.fillStyle = `rgba(255,77,109,${k.toFixed(2)})`; g.beginPath(); g.moveTo(u.x + Math.cos(from) * .88, u.y + Math.sin(from) * .88); g.lineTo(u.x + Math.cos(from - .25) * .62, u.y + Math.sin(from - .25) * .62); g.lineTo(u.x + Math.cos(from + .25) * .62, u.y + Math.sin(from + .25) * .62); g.closePath(); g.fill();
        }
        if (0 && u.lastBy && alive(u.lastBy) && u.lastBy.seen > .25) {
          g.strokeStyle = `rgba(255,77,109,${((1 - hitAgo / .45) * .75).toFixed(2)})`; g.lineWidth = .045; g.setLineDash([.16, .12]);
          g.beginPath(); g.moveTo(u.lastBy.x, u.lastBy.y - .3); g.lineTo(u.x, u.y - .3); g.stroke(); g.setLineDash([]);
        }
        g.restore();
      }
      const crowded = !u.team && ops.some(o => o !== u && dist(o, u) < 1.25);
      const flanked = !u.team && hostile(G).some(f => f.seen > .35 && sees(G, f, u) && Math.abs(angd(u.face, Math.atan2(f.y - u.y, f.x - u.x))) > 1.25);
      const pitFoe = u.team === 1 && (G.pitCmd || G.ffa);
      const showBar = u.hp < u.max * .995 || gotHit || pitFoe || (!u.team && ui.sel === u);
      if (showBar) bars.push({ u, x: u.x, y: u.y - 1.5, dy: 0, gotHit, hitAgo, crowded, pitFoe, flanked });
      if (u.stun > .2) { g.strokeStyle = '#ffe36b'; g.lineWidth = .06; for (let i = 0; i < 3; i++) { const a = t0 * 5 + i * 2.1; g.beginPath(); g.arc(u.x + Math.cos(a) * .3, u.y - .92 + Math.sin(a) * .1, .05, 0, T2); g.stroke(); } }
    }
    bars.sort((a, b) => (a.u === ui.sel) - (b.u === ui.sel) || a.y - b.y);
    for (let i = 0; i < bars.length; i++) {
      const b = bars[i]; let bump = 0;
      for (let j = 0; j < i; j++) { const o = bars[j]; if (Math.abs(o.x - b.x) < 1.05 && Math.abs((o.y + o.dy) - (b.y + b.dy)) < .34) { b.dy = Math.min(b.dy, o.dy + o.y - b.y - .34); bump = 1; } }
      if (bump && b.dy < -.1) { g.strokeStyle = (b.u.col || '#ff4d8d') + '99'; g.lineWidth = .025; g.beginPath(); g.moveTo(b.u.x, b.u.y - .92); g.lineTo(b.x, b.y + b.dy + .08); g.stroke(); }
    }
    for (const { u, x, y, dy, gotHit, hitAgo, crowded, pitFoe, flanked } of bars) {
      const by = y + dy, hot = gotHit && hitAgo < .35, selOn = ui.sel === u;
      {
        g.fillStyle = hot ? 'rgba(255,77,109,.92)' : 'rgba(8,6,24,.82)';
        g.fillRect(x - .44, by - .01, .88, .15);
        if (selOn && !hot) { g.strokeStyle = '#ffffff'; g.lineWidth = .03; g.strokeRect(x - .44, by - .01, .88, .15); }
        const hpCol = u.team ? (u.col || '#ff4d8d') : hot ? '#fff6d6' : u.hp < u.max * .35 ? '#ff6b5a' : '#7af0ac';
        const hv = u._hv = Math.max(u.hp, (u._hv ?? u.hp) - (hitAgo > .35 ? u.max * (this.dt || 0) * .9 : 0)); g.fillStyle = '#fff3d0'; g.fillRect(x - .41, by + .015, .82 * clamp(hv / u.max, 0, 1), .1); g.fillStyle = hpCol; g.fillRect(x - .41, by + .015, .82 * Math.max(0, u.hp) / u.max, .1);
        if (!u.team || pitFoe) { g.fillStyle = u.col || '#ff5a79'; g.fillRect(x - .55, by - .01, .09, .15); }
        if (selOn && u.id !== 'plain') {
          const dReady = !(powerT(G, u, 'dash') > 0);
          g.fillStyle = dReady ? '#5fe0b8' : '#3a4668';
          g.beginPath(); g.arc(x + .54, by + .065, .055, 0, T2); g.fill();
        }
      }
      if (selOn && (u.stam < 94 || u.winded > 0)) {
        const w = u.winded > 0; g.fillStyle = 'rgba(8,6,24,.78)'; g.fillRect(x - .44, by + .15, .88, .07);
        g.fillStyle = w ? (Math.sin(t0 * 14) > 0 ? '#ff8d4a' : '#ff5522') : '#ffd23f'; g.fillRect(x - .41, by + .165, .82 * clamp(u.stam / 100, 0, 1), .04);
      }
      if (0) {
        g.font = '800 .24px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = '#c9233c'; g.fillRect(x - .44, by - .3, .88, .25); g.fillStyle = '#ffe27a'; g.fillText('FLANKED!', x, by - .17);
      } else if (0) {
        g.font = '700 .25px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = 'rgba(8,6,24,.86)'; g.fillRect(x - .6, by - .32, 1.2, .28); g.fillStyle = '#ffe27a'; g.fillText('RETREATING', x, by - .17);
      } else if (0) {
        g.font = '700 .22px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = 'rgba(14,32,64,.88)'; g.fillRect(x - .36, by - .26, .72, .22); g.fillStyle = '#8ce0ff'; g.fillText('COVER', x, by - .145);
      } else if (pitFoe || (!u.team && (selOn && ops.some(o => o !== u && dist(o, u) < 1.6)))) {
        g.font = '700 .24px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const nm = (u.call || u.name).toUpperCase(), w = Math.max(.72, nm.length * .14 + .2);
        g.fillStyle = hot ? '#c9233c' : 'rgba(8,6,24,.84)'; g.fillRect(x - w / 2, by - .28, w, .24);
        g.fillStyle = hot ? '#fff' : (u.col || '#ff5a79'); g.fillText(nm, x, by - .155);
      }
    }
    this.barks(G, t0);
    if (G.artCam && G.artCam.t > 0) this.artFx(G.artCam);
  }
  artFx(A) {
    const g = this.g, W = this.W, H = this.H, p = 1 - A.t / A.max, al = Math.min(1, p * 7, A.t * 4.5);
    const C = (typeof EL_COL !== 'undefined' && EL_COL[A.el]) || '#ffe27a';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    // crisp diagonal anime speed lines around the outer rim
    const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) * .56;
    g.globalAlpha = al * (A.big ? .45 : .28); g.strokeStyle = C; g.lineWidth = Math.max(2, this.dpr * 2);
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * T2 + .18, r0 = R * (.58 + hash(i, 3) * .16), r1 = R * 1.04;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
    }
    // slanted move-name highlight ribbon near top-left
    const slide = Math.min(1, p * 5), x0 = -40 + slide * (58 * this.dpr), y0 = H * .18;
    const fs = Math.round((A.big ? 30 : 24) * this.dpr), label = A.name.toUpperCase();
    g.font = `800 ${fs}px "Barlow Condensed","Arial Narrow",sans-serif`;
    const tw = g.measureText(label).width + 44 * this.dpr, th = fs * 1.38;
    g.globalAlpha = al; g.translate(x0, y0); g.transform(1, 0, -.22, 1, 0, 0);
    g.fillStyle = 'rgba(8,12,28,.86)'; g.fillRect(0, 0, tw, th);
    g.fillStyle = C; g.fillRect(0, 0, 7 * this.dpr, th); g.fillRect(0, th - 3 * this.dpr, tw, 3 * this.dpr);
    g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(label, 20 * this.dpr, th * .54);
    g.restore();
  }
  ribbon(G, u, m, S) {
    const g = this.g, st = styleOf(u), hot = u.strike > HIT * .35 || u.bash > .12;
    if (this.dt) { S.tr = S.tr.filter(q => G.time - q.t < .15); if (hot) { const kick = S.feet[1].z > .3, h = m.hands[0], p = kick ? m.foot : h; S.tr.push({ x: u.x + (p[0] - u.x) * BIG, y: u.y + (p[2] - u.y - p[1] * RISE) * BIG, t: G.time }); } }
    if (S.tr.length < 2) return;
    const col = (typeof EL_COL !== 'undefined' && EL_COL[st]) || '#ffe29a';
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [c, w, a] of [[col, .24, .7], ['#ffffff', .08, .92]]) {
      g.strokeStyle = c; g.globalAlpha = a;
      for (let j = 1; j < S.tr.length; j++) {
        g.lineWidth = w * (j / S.tr.length);
        g.beginPath(); g.moveTo(S.tr[j - 1].x, S.tr[j - 1].y); g.lineTo(S.tr[j].x, S.tr[j].y); g.stroke();
      }
    }
    g.restore();
  }
}
View3.tier = 0; Object.defineProperty(View3, 'q', { get: () => TIER[View3.tier][0] }); window.View3 = View3;
