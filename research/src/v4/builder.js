/* ===== 5. SCENERY =======================================================================
   Each kind of prop is one merged, vertex-coloured geometry drawn with one InstancedMesh.
   Instances live in a tightly packed pool, so only what is nearby is drawn and nothing is
   allocated while you drive.
     max    instances available        t     weight in tonnes at normal size
     r      solid radius (or box)      top   height, for jumping over it
     fly    knocked away in one piece  bits  colours of the pieces it breaks into            */
const M4 = THREE.Matrix4, V3 = THREE.Vector3;
class Builder {                                // collects primitives into one geometry
  constructor() { this.pos = []; this.col = []; this.ipos = []; this.iout = []; }
  add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], jitter = 0, seed = 1, ink = true, shade = 0 } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, a = g.attributes.position, v = new V3(), c = new THREE.Color(color);
    const m = new M4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V3(...s)), from = this.pos.length; let lo = 1e9, hi = -1e9; if (shade) { g.computeBoundingBox(); lo = g.boundingBox.min.y; hi = g.boundingBox.max.y; }
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i);
      if (jitter) { const q = k => hash(Math.round(v.x * 97) + k * 31 + seed * 7, Math.round(v.y * 89) * 57 + Math.round(v.z * 83)) - 0.5; const [a1, b1, c1] = [q(1), q(2), q(3)]; v.x += a1 * jitter; v.y += b1 * jitter; v.z += c1 * jitter; }
      const k = shade ? 1 - shade * (1 - (v.y - lo) / (hi - lo || 1)) : 1; v.applyMatrix4(m); this.pos.push(v.x, v.y, v.z); this.col.push(c.r * k, c.g * k, c.b * k);   // shade: darker toward the foot
    }
    if (ink) this.outline(from);
    return this;
  }
  outline(from) {                              // where the ink hull should grow: outward from each corner of this piece
    const P = this.pos, sum = new Map(), A = new V3(), B = new V3(), C = new V3(), key = i => Math.round(P[i] * 500) + ',' + Math.round(P[i + 1] * 500) + ',' + Math.round(P[i + 2] * 500);
    for (let i = from; i < P.length; i += 9) { A.set(P[i], P[i + 1], P[i + 2]); B.set(P[i + 3], P[i + 4], P[i + 5]).sub(A); C.set(P[i + 6], P[i + 7], P[i + 8]).sub(A); B.cross(C).normalize(); for (const j of [i, i + 3, i + 6]) { const k = key(j), s = sum.get(k) || sum.set(k, []).get(k); if (!s.some(q => q.dot(B) > .99)) s.push(B.clone()); } }
    for (const [k, s] of sum) sum.set(k, s.reduce((a, q) => a.add(q), new V3()).normalize()); for (let i = from; i < P.length; i += 3) { const n = sum.get(key(i)); this.ipos.push(P[i], P[i + 1], P[i + 2]); this.iout.push(n.x, n.y, n.z); }
  }
  hull() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.ipos, 3)); g.setAttribute('aOut', new THREE.Float32BufferAttribute(this.iout, 3)); return g; }
  tri(a, b, c, color, o) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); return this.add(g, color, { ink: false, ...o }); }
  // --- carpentry for the sheds ---
  // A wall of old vertical boards from (x0, z0) to (x1, z1). h0, h1: height at each end. holes: [from, to, bottom, top] along the wall
  boards(x0, z0, x1, z1, h0, h1, { y = 0, holes = [], gone = .06, seed = 1, wide = .3, cols = BOARD } = {}) {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / wide), yaw = Math.atan2(-(z1 - z0), x1 - x0), R = rng(seed * 131 + 7), w = len / n;
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t), h = lerp(h0, h1, t), a = R(), c = cols[Math.floor(R() * cols.length)], tilt = (R() - .5) * .035, off = (R() - .5) * .05; if (a < gone) continue;
      const put = (lo, hi) => { if (hi - lo > .15) this.box(w * (.86 + R() * .1), hi - lo, .06 + R() * .03, c, { p: [x + Math.sin(yaw) * off, y + (lo + hi) / 2, z + Math.cos(yaw) * off], r: [0, yaw, tilt], shade: .28 }); };
      const q = holes.find(o => t * len > o[0] && t * len < o[1]), foot = -.35 + (R() < .15 ? R() * .5 : 0), top = h - (a < gone * 2.5 ? R() * h * .45 : R() * .07); if (q) { put(foot, q[2]); put(q[3], top); } else put(foot, top);
    }
    for (const [a, b, lo, hi] of holes) { const F = '#a5825f', m = (a + b) / 2 / len, px = lerp(x0, x1, m), pz = lerp(z0, z1, m), nx = Math.sin(yaw) * .06, nz = Math.cos(yaw) * .06; for (const v of [lo, hi]) if (v > .2) this.box(b - a + .24, .1, .1, F, { p: [px + nx, y + v, pz + nz], r: [0, yaw, 0] }); for (const u of [a, b]) this.box(.1, hi - lo, .1, F, { p: [lerp(x0, x1, u / len) + nx, y + (lo + hi) / 2, lerp(z0, z1, u / len) + nz], r: [0, yaw, 0] }); }
    return this;
  }
  // A sheet of corrugated iron. Slopes from height ya at z = za to yb at z = zb; some sheets are rusty, bent or gone
  tin(xa, xb, za, ya, zb, yb, { seed = 1, gone = 0, cols = TIN, ink = true } = {}) {
    const R = rng(seed * 77 + 3), n = Math.round((xb - xa) / .155), L = Math.hypot(zb - za, yb - ya), r = Math.atan2(ya - yb, zb - za), sheets = Math.max(1, Math.round((xb - xa) / .95)); const S = Array.from({ length: sheets }, () => ({ c: Math.floor(R() * cols.length), out: (R() - .5) * .35, up: R() < .25 ? R() * .1 : 0, gone: R() < gone, cut: R() < gone * 2 ? .55 + R() * .3 : 1 }));
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, s = S[Math.min(sheets - 1, Math.floor(t * sheets))]; if (s.gone) continue; const l = (L + s.out) * s.cut, k = s.cut < 1 ? (1 - s.cut) / 2 : 0, u = .5 - k; this.box((xb - xa) / n * 1.02, .05, l, cols[s.c][i % 2], { p: [lerp(xa, xb, t), lerp(ya, yb, u) + (i % 2) * .055 + s.up, lerp(za, zb, u)], r: [r, 0, 0], ink: ink && (i % 6 === 0 || i === n - 1) }); }
    return this;
  }
  beam(a, b, w, color, o) { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), g = new THREE.BoxGeometry(w, d.length(), w); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); return this.add(g, color, { ...o, p: [m.x, m.y, m.z] }); }
  skull(x, y, z, s, r = [0, 0, 0]) { const B = '#f4ead2'; const g = new Builder(); g.taper(.34, .5, .2, 1.5, 1.2, B, { p: [0, 0, 0] }).box(.1, .1, .06, DARKW, { p: [.14, .1, .11] }).box(.1, .1, .06, DARKW, { p: [-.14, .1, .11] }); for (const k of [1, -1]) g.beam([.22 * k, .2, 0], [.6 * k, .3, 0], .09, B).beam([.6 * k, .3, 0], [.72 * k, .62, .05], .06, B); return this.merge(g, { p: [x, y, z], r, s: [s, s, s] }); }
  merge(o, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) { const m = new M4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V3(...s)), v = new V3(), move = (A, B) => { for (let i = 0; i < A.length; i += 3) { v.set(A[i], A[i + 1], A[i + 2]).applyMatrix4(m); B.push(v.x, v.y, v.z); } }; move(o.pos, this.pos); this.col.push(...o.col); move(o.ipos, this.ipos); for (let i = 0; i < o.iout.length; i += 3) { v.set(o.iout[i], o.iout[i + 1], o.iout[i + 2]).transformDirection(m); this.iout.push(v.x, v.y, v.z); } return this; }
  box(w, h, d, color, o) { return this.add(new THREE.BoxGeometry(w, h, d), color, o); }
  cyl(r1, r2, h, n, color, o) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), color, o); }
  taper(w, h, d, tx, tz, color, o, shift = 0) {   // box whose top is scaled by tx, tz and slid along z
    const g = new THREE.BoxGeometry(w, h, d), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { a.setX(i, a.getX(i) * tx); a.setZ(i, a.getZ(i) * tz + shift); }
    return this.add(g, color, o);
  }
  gable(w, h, d, color, o) {                      // triangular roof, ridge along z
    const g = new THREE.BufferGeometry(), x = w / 2, z = d / 2, A = [-x, 0, z], B = [x, 0, z], C = [0, h, z], D = [-x, 0, -z], E = [x, 0, -z], F = [0, h, -z];
    g.setAttribute('position', new THREE.Float32BufferAttribute([A, B, C, E, D, F, B, E, F, B, F, C, D, A, C, D, C, F, A, D, E, A, E, B].flat(), 3)); return this.add(g, color, o);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals(); return g;
  }
}
const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
const WOOD = '#8a6242', WOOD2 = '#6e4c35', GREY_WOOD = '#a08a72', DARKW = '#2c1f19';
const PLANK = ['#7d5c46', '#8b6850', '#6e5140'], BOARD = ['#7a5641', '#8a6249', '#6b4a38', '#94705a', '#805b44'];
const TIN = [['#d8c0a0', '#bfa382'], ['#cfb28f', '#b3936f'], ['#e0cdb0', '#c6ad8c'], ['#c08a5c', '#9f6b44']], RUSTY = [['#b06a3c', '#8d4f2b'], ['#a55f38', '#7f4628'], ['#c08a5c', '#9f6b44']];
const RUST_ = ['#a5552c', '#8a4526', '#b96a3a', '#6f3a24'], STEEL = '#6b635d', BLACK = '#2b2729', BONEC = '#efe2c6';
