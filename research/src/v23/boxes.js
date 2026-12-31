/* ----- hit boxes: every car has its own set, fitted to the model. Each box: [back, front, half width, bottom, top] in metres, x = 0 is the middle of the car.
   body = the car with its wheels, gun = the gun on the roof, which turns with the turret. rect = the outline for ramming. Aerial, rags and spike tips do not count */
const BOX = /*BOXES*/, FLY = 1;             // FLY: height above the ground at which shots level out. Every car has a body there
for (const k in BOX) Object.assign(VEH[k], { box: BOX[k], hw: BOX[k].rect[2], hl: (BOX[k].rect[1] - BOX[k].rect[0]) / 2, hm: (BOX[k].rect[1] + BOX[k].rect[0]) / 2 });
let gunTurn = O => (O.rig || rig).turret.rotation.y;
const boxM = new THREE.Matrix4(), boxE = new THREE.Euler(0, 0, 0, 'YXZ'), boxV = new V3();
function inCar(T, x, y, z) {                   // a point in the world, seen from the car: [left, up, forward]. Follows rolls and slopes like the model does
  const a = -(T.pitch || 0) + (T.flip || 0), b = (T.roll || 0) + (T.barrel || 0); x -= T.x; y -= T.y; z -= T.z;
  if (Math.abs(a) + Math.abs(b) < .01) { const s = Math.sin(T.yaw), c = Math.cos(T.yaw); return [x * c - z * s, y, x * s + z * c]; }
  const p = T.flip || T.barrel ? .95 : 0; boxV.set(x, y - p, z).applyMatrix4(boxM.makeRotationFromEuler(boxE.set(a, T.yaw, b)).transpose()); return [boxV.x, boxV.y + p, boxV.z];
}
function slab(B, a, b, r, flat) {              // where the line a to b enters the box (0 to 1), or 2 for a miss
  let lo = 0, hi = 1; for (let i = 0; i < 3; i++) { if (flat && i === 1) continue; const n = (i === 0 ? -B[2] : i === 1 ? B[3] : B[0]) - r, f = (i === 0 ? B[2] : i === 1 ? B[4] : B[1]) + r, d = b[i] - a[i]; if (Math.abs(d) < 1e-9) { if (a[i] < n || a[i] > f) return 2; continue; } let p = (n - a[i]) / d, q = (f - a[i]) / d; if (p > q) [p, q] = [q, p]; if (p > lo) lo = p; if (q < hi) hi = q; if (lo > hi) return 2; } return lo;
}
const spinGun = (H, w, p) => { const s = Math.sin(w), c = Math.cos(w), z = p[2] - H.tz; return [p[0] * c - z * s, p[1] - H.ty, p[0] * s + z * c]; };
function hitCar(O, A, B, r, flat) {            // a shot from A to B with half size r. flat: height does not matter (point blank)
  const T = O.T, reach = O.V.hl + 3 + r; if (Math.min(A[0], B[0]) > T.x + reach || Math.max(A[0], B[0]) < T.x - reach || Math.min(A[2], B[2]) > T.z + reach || Math.max(A[2], B[2]) < T.z - reach) return 2;
  const H = O.V.box, a = inCar(T, ...A), b = inCar(T, ...B); if (flat) return Math.abs(A[1] - T.y) > 6 ? 2 : slab([H.rect[0], H.rect[1], H.rect[2], 0, 1], a, b, r, true); let k = 2; for (const q of H.body) k = Math.min(k, slab(q, a, b, r)); if (k < 2 && k <= 0) return k;
  const w = gunTurn(O), c = spinGun(H, w, a), d = spinGun(H, w, b); for (const q of H.gun) k = Math.min(k, slab(q, c, d, r)); return k;
}
function farFrom(O, x, y, z) { const p = inCar(O.T, x, y, z); let m = 1e9; for (const q of O.V.box.body) m = Math.min(m, Math.hypot(Math.max(0, Math.abs(p[0]) - q[2]), Math.max(0, q[3] - p[1], p[1] - q[4]), Math.max(0, q[0] - p[2], p[2] - q[1]))); return m; }   // metres from a point to the car
function overCar(O, x, z) { const T = O.T, s = Math.sin(T.yaw), c = Math.cos(T.yaw), dx = x - T.x, dz = z - T.z, R = O.V.box.rect, l = dx * c - dz * s, f = dx * s + dz * c; return Math.hypot(Math.max(0, Math.abs(l) - R[2]), Math.max(0, R[0] - f, f - R[1])); }   // the same on the ground only
function touchCars(A, T, B, O) {               // two outlines on the ground: [] or [[nx, nz, depth]], the shortest way apart, from A to B
  const cx = O.x + Math.sin(O.yaw) * B.hm - T.x - Math.sin(T.yaw) * A.hm, cz = O.z + Math.cos(O.yaw) * B.hm - T.z - Math.cos(T.yaw) * A.hm; let deep = 1e9, nx = 0, nz = 0;
  for (const w of [T.yaw, T.yaw + Math.PI / 2, O.yaw, O.yaw + Math.PI / 2]) { const x = Math.sin(w), z = Math.cos(w), ext = (V, y) => V.hl * Math.abs(Math.sin(y) * x + Math.cos(y) * z) + V.hw * Math.abs(Math.cos(y) * x - Math.sin(y) * z), d = cx * x + cz * z, p = ext(A, T.yaw) + ext(B, O.yaw) - Math.abs(d); if (p <= 0) return []; if (p < deep) { deep = p; const s = d < 0 ? -1 : 1; nx = x * s; nz = z * s; } }
  return [[nx, nz, deep]];
}

/* Key H shows them */
const HB = { on: false, sets: new Map(), fill: new THREE.MeshBasicMaterial({ color: '#19c3ff', transparent: true, opacity: .16, depthWrite: false }), gun: new THREE.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, opacity: .2, depthWrite: false }), line: new THREE.LineBasicMaterial({ color: '#0077c8' }), gline: new THREE.LineBasicMaterial({ color: '#c8321f' }), geo: new THREE.BoxGeometry(1, 1, 1), edge: new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)) };
addEventListener('keydown', e => { if (e.code === 'KeyH' && !e.repeat && !e.metaKey && !e.ctrlKey) HB.on = !HB.on; });
function hitBoxes() {
  for (const [R, V] of [[rig, car], ...DUMMIES.map(D => [D.rig, D.V])]) {
    let S = HB.sets.get(R); if (!HB.on) { if (S) S.a.visible = false; continue; }
    if (!S) { const a = new THREE.Group(), g = new THREE.Group(), H = V.box, put = (to, q, m, l) => { for (const o of [new THREE.Mesh(HB.geo, m), new THREE.LineSegments(HB.edge, l)]) { o.position.set(0, (q[3] + q[4]) / 2, (q[0] + q[1]) / 2); o.scale.set(q[2] * 2, q[4] - q[3], q[1] - q[0]); to.add(o); } }; for (const q of H.body) put(a, q, HB.fill, HB.line); for (const q of H.gun) put(g, q, HB.gun, HB.gline); g.position.set(0, H.ty, H.tz); a.add(g); R.root.add(a); HB.sets.set(R, S = { a, g }); }
    S.a.visible = true; S.g.rotation.y = R.turret.rotation.y;
  }
}
