// The whole island is sand. These regions only change its shape and what lies around on it.
const BIOMES = [
  { name: 'Scrub Flats',   x:  0.02, z:  0.00, low: '#ecbf7c', high: '#f6d79c', steep: '#d9a265' },
  { name: 'Great Dunes',   x: -0.62, z: -0.36, low: '#eab772', high: '#f9dea6', steep: '#d49a58' },
  { name: 'Rust Valley',   x:  0.60, z: -0.34, low: '#e3ad6c', high: '#f3cf94', steep: '#cb8f52' },
  { name: 'Long Dunes',    x:  0.46, z:  0.52, low: '#ebba76', high: '#f8daa0', steep: '#d69d5c' },
  { name: 'High Sands',    x: -0.44, z:  0.56, low: '#e9b56f', high: '#fbe2ae', steep: '#cf9450' },
  { name: 'Bone Flats',    x: -0.02, z: -0.66, low: '#f0d09a', high: '#f6dcae', steep: '#d9ad74' },
];
const [SCRUB, DUNES, RUST, LONG, HIGH, BONE] = [0, 1, 2, 3, 4, 5];
for (const b of BIOMES) { b.X = b.x * HALF; b.Z = b.z * HALF; for (const k of ['low', 'high', 'steep']) b[k] = new THREE.Color(b[k]); }

// Camps: a few leaning sheds behind wire. Named ones are on the island map; many smaller ones are added further down.
const CAMPS = [
  { name: 'Scrap Arena',   x:  0.00, z:  0.04, r: 78, yaw: 0.0, kind: 'arena' },
  { name: 'Gull Shack',    x:  0.78, z:  0.10, r: 40, yaw: 0.35, sheds: 5 },
  { name: 'Rust Hollow',   x:  0.40, z: -0.56, r: 46, yaw: -0.5, sheds: 6 },
  { name: 'Last Fuel',     x: -0.12, z:  0.70, r: 44, yaw: 0.2, sheds: 6 },
  { name: 'Dry Dock',      x: -0.74, z:  0.04, r: 40, yaw: -0.2, sheds: 5 },
  { name: 'Windbreak',     x: -0.36, z: -0.46, r: 38, yaw: 0.8, sheds: 5 },
  { name: 'Crow’s Rest',   x:  0.50, z:  0.42, r: 38, yaw: 1.2, sheds: 5 },
];
const campGrid = new Map(), GCELL = 160, gkey = (a, b) => (a + 512) * 1024 + b + 512;
function addCamp(c) {
  c.X ??= c.x * HALF; c.Z ??= c.z * HALF; c.cos = Math.cos(c.yaw); c.sin = Math.sin(c.yaw); c.H = Math.max(2.4, coastHeight(c.X, c.Z, inland(c.X, c.Z)));
  const R = c.r + 60; for (let i = Math.floor((c.X - R) / GCELL); i <= Math.floor((c.X + R) / GCELL); i++) for (let j = Math.floor((c.Z - R) / GCELL); j <= Math.floor((c.Z + R) / GCELL); j++) { const k = gkey(i, j); if (!campGrid.has(k)) campGrid.set(k, []); campGrid.get(k).push(c); }
}
const NONE = [], campsNear = (x, z) => campGrid.get(gkey(Math.floor(x / GCELL), Math.floor(z / GCELL))) || NONE;
const fromCamp = (c, lx, lz) => [c.X + lx * c.cos + lz * c.sin, c.Z - lx * c.sin + lz * c.cos];
function campAt(x, z, pad = 0) { for (const c of campsNear(x, z)) if (Math.hypot(x - c.X, z - c.Z) < c.r + pad) return c; return null; }

function inland(x, z) {                        // roughly metres from the waterline; negative is out at sea
  const r = Math.hypot(x, z) || 1, a = x / r, b = z / r;
  return HALF * 0.94 + (noise(a * 2.3 + 20, b * 2.3 + 20) - 0.5) * HALF * 0.16 + (noise(a * 9 + 50, b * 9 + 50) - 0.5) * 90 - r;
}
const W = new Float32Array(BIOMES.length);     // blend weights, filled by weigh()
function weigh(x, z) {
  const wx = x + (noise(x / 210, z / 210) - 0.5) * 300, wz = z + (noise(x / 210 + 9, z / 210 + 9) - 0.5) * 300; let sum = 0;
  for (let i = 0; i < W.length; i++) { const dx = (wx - BIOMES[i].X) / HALF, dz = (wz - BIOMES[i].Z) / HALF, q = dx * dx + dz * dz + 0.002; sum += W[i] = 1 / (q * q * q); }
  let best = 0; for (let i = 0; i < W.length; i++) { W[i] /= sum; if (W[i] > W[best]) best = i; } return best;
}
const ridge = (x, z) => 1 - Math.abs(2 * noise(x, z) - 1);
function landHeight(x, z) {                    // layer 1: dunes, taller or longer depending on the region
  weigh(x, z); const wx = x + (noise(x / 60, z / 60) - 0.5) * 40;
  const crest = W[SCRUB] * 2.2 + W[DUNES] * 9.5 + W[RUST] * 4.5 + W[LONG] * 6 + W[HIGH] * 9, mound = W[SCRUB] * 5 + W[DUNES] * 18 + W[RUST] * 12 + W[LONG] * 13 + W[HIGH] * 34 + W[BONE] * 0.8;
  const r = ridge(wx / 44 + 11, z / 66), m = noise(x / 125 + 5, z / 150); let h = r * r * crest + m * m * mound + noise(x / 26, z / 26) * 0.7;
  if (W[LONG] > 0.02) { const q = ridge((wx * 0.8 + z * 0.6) / 75, (z * 0.8 - x * 0.6) / 420); h += W[LONG] * q * q * q * 13; }
  return h * CONFIG.world.hills;
}
function coastHeight(x, z, d) {
  if (d < 0) return Math.max(-6, d * 0.05 - smooth(0, 60, -d) * 1.2);
  const beach = d < 26 ? d * 0.045 : 1.17 + (Math.min(d, 160) - 26) * 0.018;
  return beach + (d > 18 ? smooth(18, 130, d) * landHeight(x, z) : 0);
}
function campHeight(x, z, d) {                 // layer 2: camps stand on nearly level ground
  let h = coastHeight(x, z, d);
  for (const c of campsNear(x, z)) { const e = Math.hypot(x - c.X, z - c.Z) - c.r; if (e < 55) h = lerp(lerp(c.H, h, 0.06), h, smooth(0, 55, e)); }
  return h;
}
for (const c of CAMPS) addCamp(c);

/* Trails: a ring round the island plus tracks between the named camps. Points are about 24 m apart. */
const ROAD = 5, ROADS = [], roadGrid = new Map(), RCELL = 96, rkey = gkey;
{
  const curve = (pts, closed) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'centripetal');
    const n = Math.max(4, Math.round(c.getLength() / 24)), out = c.getSpacedPoints(n).map(p => ({ x: p.x, z: p.z, h: 0 })); if (closed) out.pop();
    for (const p of out) p.h = campHeight(p.x, p.z, inland(p.x, p.z));
    for (let pass = 0; pass < 5; pass++) { const h = out.map(p => p.h); out.forEach((p, i) => { const a = closed ? (i + n - 1) % n : Math.max(i - 1, 0), b = closed ? (i + 1) % n : Math.min(i + 1, out.length - 1); if (!campAt(p.x, p.z, 8)) p.h = Math.max(1.6, (h[a] + h[b] + h[i]) / 3); }); }
    ROADS.push({ pts: out, closed });
  };
  const ring = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = HALF * (0.60 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5)); ring.push([Math.cos(a) * r, Math.sin(a) * r]); }
  curve(ring, true);
  const link = (A, B, bend) => { const a = CAMPS[A], b = CAMPS[B], mx = (a.X + b.X) / 2 - (b.Z - a.Z) * bend, mz = (a.Z + b.Z) / 2 + (b.X - a.X) * bend; curve([[a.X, a.Z], [mx, mz], [b.X, b.Z]], false); };
  link(0, 1, 0.12); link(0, 2, -0.14); link(0, 3, 0.10); link(0, 4, -0.10); link(0, 5, 0.08); link(0, 6, 0.1);
  curve([[CAMPS[0].X, CAMPS[0].Z], [-0.08 * HALF, -0.3 * HALF], [BIOMES[BONE].X, BIOMES[BONE].Z]], false);
  ROADS.forEach((R, ri) => { const n = R.pts.length; for (let i = 0; i < (R.closed ? n : n - 1); i++) {
    const a = R.pts[i], b = R.pts[(i + 1) % n], s = { a, b, ri, i, dx: b.x - a.x, dz: b.z - a.z }; s.len2 = s.dx * s.dx + s.dz * s.dz; s.len = Math.sqrt(s.len2);
    for (let gx = Math.floor((Math.min(a.x, b.x) - 60) / RCELL); gx <= Math.floor((Math.max(a.x, b.x) + 60) / RCELL); gx++) for (let gz = Math.floor((Math.min(a.z, b.z) - 60) / RCELL); gz <= Math.floor((Math.max(a.z, b.z) + 60) / RCELL); gz++) { const k = rkey(gx, gz); if (!roadGrid.has(k)) roadGrid.set(k, []); roadGrid.get(k).push(s); }
  } });
}
const near = { dist: 999, side: 999, h: 0, yaw: 0, seg: null };
function roadNear(x, z) {                      // nearest trail: distance, signed side, height
  near.dist = near.side = 999; near.seg = null; const L = roadGrid.get(rkey(Math.floor(x / RCELL), Math.floor(z / RCELL)));
  if (L) for (const s of L) {
    const px = x - s.a.x, pz = z - s.a.z, t = clamp((px * s.dx + pz * s.dz) / s.len2, 0, 1), ex = px - s.dx * t, ez = pz - s.dz * t, d = Math.hypot(ex, ez);
    if (d < near.dist) { near.dist = d; near.side = (px * s.dz - pz * s.dx) >= 0 ? d : -d; near.h = lerp(s.a.h, s.b.h, t); near.seg = s; }
  }
  return near;
}
{                                              // small nameless camps: some beside the trails, some out in the dunes
  const R = rng(909), want = 95 * CONFIG.world.camps; for (let i = 0, made = 0; i < 4000 && made < want; i++) {
    const x = (R() * 2 - 1) * HALF * .92, z = (R() * 2 - 1) * HALF * .92, sheds = 1 + Math.floor(R() * R() * 3.4), r = 13 + sheds * 6, yaw = R() * TAU, d = inland(x, z); if (d < 45 + r) continue;
    const rd = roadNear(x, z).dist; if (rd < r + 9 || (rd > 70 && R() < .55) || Math.hypot(x - BIOMES[BONE].X, z - BIOMES[BONE].Z) < 260 || CAMPS.some(c => Math.hypot(c.X - x, c.Z - z) < c.r + r + 95)) continue;
    const c = { X: x, Z: z, r, yaw, sheds }; CAMPS.push(c); addCamp(c); made++;
  }
}
function heightFn(x, z) {                      // the finished ground
  const d = inland(x, z); let h = campHeight(x, z, d);
  if (d > 0) { const r = roadNear(x, z); if (r.dist < 40) h = lerp(r.h, h, campAt(x, z, 4) ? 1 : smooth(ROAD + 2, 40, r.dist)); }
  return h;
}
