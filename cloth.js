// CLOTH. The cloak is six points on a string: it lags when they run, snaps out on a dash, swings round on a turn, lifts when they gather an element, and settles when they stop.
BN.push('cU0', 'cU1', 'cU2', 'cL0', 'cL1', 'cL2');
{ const G0 = 8.5, AIR = 2.3, V = THREE.Vector3, a = new V(), b = new V(), fw = new V(), sd = new V(), up0 = new V(), H = 1 / 60;
const F0 = Fighter.prototype.update; Fighter.prototype.update = function (view, G, u, t0) { const r = F0.call(this, view, G, u, t0), C = this.mesh.geometry.cloth; if (!C) return r;
  const K = this.K, J = this.mesh.geometry.J, ch = this.bones[1], at = (p, o) => o.set((p[0] - J.chest[0]) * K, (p[1] - J.chest[1]) * K, (p[2] - J.chest[2]) * K).applyQuaternion(ch.quaternion).add(ch.position), seg = C.seg * K;
  fw.set(0, 0, 1).applyQuaternion(ch.quaternion); sd.set(1, 0, 0).applyQuaternion(ch.quaternion);
  let c = this.cl; const A = C.A.map(p => at(p, new V())), far = c && c.A[1].distanceTo(A[1]) > 1.6; if (!c || far) c = this.cl = { t: t0, left: 0, A, P: [...C.M, ...C.E].map(p => at(p, new V())), Q: [...C.M, ...C.E].map(p => at(p, new V())) };
  const dt = clamp(t0 - c.t, 0, .06), n = Math.floor((c.left + dt) / H), was = c.A; c.left = c.left + dt - n * H; c.t = t0;
  const hot = (u.wind || u.charge || u.strike > 0) && !u.down ? 1 : 0, back = [...C.M, ...C.E].map(p => (p[2] - J.chest[2]) * K * .94), S = this.seed || 0;
  for (let q = 1; q <= n; q++) { const T = t0 - (n - q) * H, k = q / n;
    for (let i = 0; i < 6; i++) { const p = c.P[i], o = c.Q[i], vx = (p.x - o.x), vy = (p.y - o.y), vz = (p.z - o.z), d = 1 - AIR * H, sp = Math.min(1, Math.hypot(vx, vz) / H / 3), w = (.35 + sp * 2.6) * H * H, ph = T * (5 + sp * 9) + S * 3 + i * 1.9; o.copy(p); p.x += vx * d + (Math.sin(ph) * sd.x + Math.sin(ph * .7) * fw.x * .6) * w; p.y += vy * d - G0 * H * H * (hot ? .35 : 1) + hot * (i > 2 ? 3.4 : 1.2) * H * H * (1 + Math.sin(T * 21 + i)); p.z += vz * d + (Math.sin(ph) * sd.z + Math.sin(ph * .7) * fw.z * .6) * w; if (hot) p.addScaledVector(fw, -5 * H * H); }
    for (let z = 0; z < 3; z++) for (let i = 0; i < 3; i++) { const m = c.P[i], e = c.P[i + 3]; a.lerpVectors(was[i], A[i], k); const X = [C.M, C.E].map(q => q[i][0] * K); [m, e].forEach((p, j) => { b.subVectors(p, ch.position); p.addScaledVector(sd, (X[j] - b.dot(sd)) * .14); }); m.y = Math.min(m.y, a.y - seg * .42); e.y = Math.min(e.y, m.y - seg * .16 + Math.sin(T * 17 + i * 1.3) * seg * .12); b.subVectors(m, a); m.copy(a).addScaledVector(b, seg / (b.length() || 1)); b.subVectors(e, m); e.copy(m).addScaledVector(b, seg / (b.length() || 1));
      if (i < 2) for (const o of [0, 3]) { const p = c.P[i + o], s = c.P[i + 1 + o], rest = (o ? C.E : C.M)[1][0] - (o ? C.E : C.M)[0][0], L = rest * K * 1.05; b.subVectors(s, p); const l = b.length() || 1, f = (l - L) / l * .25; p.addScaledVector(b, f); s.addScaledVector(b, -f); }
      // never through the body, never through the floor
      for (const j of [i, i + 3]) { const p = c.P[j], y = b.subVectors(p, ch.position).dot(fw) - back[j]; if (y > 0) p.addScaledVector(fw, -y); if (p.y < .04) p.y = .04; } } }
  c.A = A;
  // hang the bones along the points, minus the slant the cloth was drawn with
  for (let i = 0; i < 3; i++) for (const [bi, p, q, p0, q0] of [[16 + i, A[i], c.P[i], C.A[i], C.M[i]], [19 + i, c.P[i], c.P[i + 3], C.M[i], C.E[i]]]) { a.subVectors(p, q).normalize(); up0.set(p0[0] - q0[0], p0[1] - q0[1], p0[2] - q0[2]).normalize(); b.crossVectors(sd, a).normalize(); const y = a.clone().multiplyScalar(up0.y).addScaledVector(b, -up0.z).addScaledVector(sd, -up0.x), z = new V().crossVectors(sd, y); this.set(bi, [p.x, p.y, p.z], [y.x, y.y, y.z], [z.x, z.y, z.z]); }
  return r; }; }
