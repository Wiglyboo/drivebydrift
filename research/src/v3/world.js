/* ===== 3. TERRAIN =======================================================================
   A closed island. The ground is a pure function of (x, z), built up in layers:
     1. landscapes   five regions with their own shape and colour, blended where they meet
     2. cities       level ground with a street grid
     3. highways     smoothed ribbons that join the cities, cut into the hills
     4. coast        beach and sea bed all the way round
   It is drawn as square chunks around the truck. groundAt() reads the same triangles you see. */
const UNIT = 5;                                // one car length in metres
const HALF = CONFIG.world.size * UNIT / 2;     // the island reaches about this far from the middle
const SEED = CONFIG.world.seed;
function hash(ix, iz) {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(SEED, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function noise(x, z) {                         // smooth value noise, 0..1
  const ix = Math.floor(x), iz = Math.floor(z); let fx = x - ix, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hash(ix, iz), hash(ix + 1, iz), fx), lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), fx), fz);
}
function rng(seed) {                           // small seeded random generator
  let a = Math.imul(seed ^ SEED, 2654435761) >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Landscapes. x and z are fractions of the island's half-width; colours are low, high and steep ground.
const BIOMES = [
  { name: 'Palm Plains',    x:  0.02, z:  0.00, low: '#d9bf82', high: '#e6cf98', steep: '#b98f5e', sand: 0.6 },
  { name: 'Golden Dunes',   x: -0.62, z: -0.36, low: '#e6b26c', high: '#f8dda6', steep: '#d2a062', sand: 1.0 },
  { name: 'Red Canyon',     x:  0.60, z: -0.34, low: '#d08a58', high: '#c9744a', steep: '#a9512f', sand: 0.3 },
  { name: 'Green Hills',    x:  0.46, z:  0.52, low: '#9db25f', high: '#86a052', steep: '#8f8258', sand: 0.0 },
  { name: 'Snowy Highlands', x: -0.44, z: 0.56, low: '#cfe0f2', high: '#eaf4ff', steep: '#8f93a0', sand: 0.0 },
  { name: 'Salt Flats',     x: -0.02, z: -0.66, low: '#efe6d8', high: '#f6efe4', steep: '#d9c3a4', sand: 0.0 },
];
const [PLAINS, DUNES, CANYON, GREEN, SNOW, SALT] = [0, 1, 2, 3, 4, 5];
for (const b of BIOMES) { b.X = b.x * HALF; b.Z = b.z * HALF; for (const k of ['low', 'high', 'steep']) b[k] = new THREE.Color(b[k]); }

// Cities. n = blocks per side. style picks the buildings.
const BLOCK = 56, ROAD_W = 6, WALK_W = 8.6;    // block pitch, half road width, half width including pavement
const CITIES = [
  { name: 'Midtown',    x:  0.00, z:  0.04, yaw: 0.0,  n: 8, style: 'towers' },
  { name: 'Port Coral', x:  0.79, z:  0.10, yaw: 0.35, n: 6, style: 'pastel' },
  { name: 'Rust Creek', x:  0.40, z: -0.56, yaw: -0.5, n: 4, style: 'shacks' },
  { name: 'Pinewood',   x: -0.12, z:  0.70, yaw: 0.2,  n: 5, style: 'cabins' },
  { name: 'Dune End',   x: -0.72, z:  0.04, yaw: -0.2, n: 5, style: 'adobe' },
];
for (const c of CITIES) { c.X = c.x * HALF; c.Z = c.z * HALF; c.S = c.n * BLOCK / 2 + ROAD_W + 2; c.cos = Math.cos(c.yaw); c.sin = Math.sin(c.yaw); }
const toCity = (c, x, z) => { const dx = x - c.X, dz = z - c.Z; return [dx * c.cos - dz * c.sin, dx * c.sin + dz * c.cos]; };
const fromCity = (c, lx, lz) => [c.X + lx * c.cos + lz * c.sin, c.Z - lx * c.sin + lz * c.cos];
function cityAt(x, z, pad = 0) { for (const c of CITIES) { const [lx, lz] = toCity(c, x, z); if (Math.max(Math.abs(lx), Math.abs(lz)) < c.S + pad) return c; } return null; }

function inland(x, z) {                        // roughly metres from the waterline; negative is out at sea
  const r = Math.hypot(x, z) || 1, a = x / r, b = z / r;
  return HALF * 0.94 + (noise(a * 2.3 + 20, b * 2.3 + 20) - 0.5) * HALF * 0.16 + (noise(a * 9 + 50, b * 9 + 50) - 0.5) * 90 - r;
}
const W = new Float32Array(BIOMES.length);     // blend weights, filled by weigh()
function weigh(x, z) {
  const wx = x + (noise(x / 210, z / 210) - 0.5) * 300, wz = z + (noise(x / 210 + 9, z / 210 + 9) - 0.5) * 300; let sum = 0;
  for (let i = 0; i < W.length; i++) { const dx = (wx - BIOMES[i].X) / HALF, dz = (wz - BIOMES[i].Z) / HALF, q = dx * dx + dz * dz + 0.002; sum += W[i] = 1 / (q * q * q * q); }
  let best = 0; for (let i = 0; i < W.length; i++) { W[i] /= sum; if (W[i] > W[best]) best = i; } return best;
}
const ridge = (x, z) => 1 - Math.abs(2 * noise(x, z) - 1);
function landHeight(x, z) {                    // layer 1, before cities and roads
  weigh(x, z); let h = noise(x / 95, z / 95) * 4 * W[PLAINS] + noise(x / 60, z / 60) * 0.5 * W[SALT];
  if (W[DUNES] > 0.01) { const wx = x + (noise(x / 60, z / 60) - 0.5) * 40, r = ridge(wx / 44 + 11, z / 66), m = noise(x / 125 + 5, z / 150); h += W[DUNES] * (r * r * 8.5 + m * m * 17) * CONFIG.world.hills; }
  if (W[CANYON] > 0.01) { const t = noise(x / 165 + 3, z / 165) * 0.72 + noise(x / 52, z / 52) * 0.28; h += W[CANYON] * (smooth(0.50, 0.57, t) * 15 + smooth(0.63, 0.69, t) * 13 + noise(x / 40, z / 40) * 1.5) * CONFIG.world.hills; }
  if (W[GREEN] > 0.01) h += W[GREEN] * (noise(x / 150, z / 150) * 24 + noise(x / 46, z / 46) * 4) * CONFIG.world.hills;
  if (W[SNOW] > 0.01) { const r = ridge(x / 230 + 7, z / 230); h += W[SNOW] * (r * r * 58 + noise(x / 60, z / 60) * 8) * CONFIG.world.hills; }
  return h;
}
function coastHeight(x, z, d) {
  if (d < 0) return Math.max(-6, d * 0.05 - smooth(0, 60, -d) * 1.2);
  const beach = d < 26 ? d * 0.045 : 1.17 + (Math.min(d, 160) - 26) * 0.02;
  return beach + (d > 18 ? smooth(18, 150, d) * landHeight(x, z) : 0);
}
function cityHeight(x, z, d) {                 // layer 2
  let h = coastHeight(x, z, d);
  for (const c of CITIES) { const [lx, lz] = toCity(c, x, z), e = Math.max(Math.abs(lx), Math.abs(lz)) - c.S; if (e < 110) h = lerp(c.H, h, smooth(0, 110, e)); }
  return h;
}
for (const c of CITIES) c.H = Math.max(3, coastHeight(c.X, c.Z, inland(c.X, c.Z)));

/* Highways: a ring road plus links between cities. Points are about 24 m apart. */
const ROAD = 5, ROADS = [], roadGrid = new Map(), RCELL = 96, rkey = (a, b) => (a + 512) * 1024 + b + 512;
{
  const curve = (pts, closed) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'centripetal');
    const n = Math.max(4, Math.round(c.getLength() / 24)), out = c.getSpacedPoints(n).map(p => ({ x: p.x, z: p.z, h: 0 })); if (closed) out.pop();
    for (const p of out) p.h = cityHeight(p.x, p.z, inland(p.x, p.z));
    for (let pass = 0; pass < 14; pass++) { const h = out.map(p => p.h); out.forEach((p, i) => { const a = closed ? (i + n - 1) % n : Math.max(i - 1, 0), b = closed ? (i + 1) % n : Math.min(i + 1, out.length - 1); if (!cityAt(p.x, p.z, 8)) p.h = Math.max(1.6, (h[a] + h[b] + h[i]) / 3); }); }
    ROADS.push({ pts: out, closed });
  };
  const ring = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = HALF * (0.60 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5)); ring.push([Math.cos(a) * r, Math.sin(a) * r]); }
  curve(ring, true);
  const link = (A, B, bend) => { const a = CITIES[A], b = CITIES[B], mx = (a.X + b.X) / 2 - (b.Z - a.Z) * bend, mz = (a.Z + b.Z) / 2 + (b.X - a.X) * bend; curve([[a.X, a.Z], [mx, mz], [b.X, b.Z]], false); };
  link(0, 1, 0.12); link(0, 2, -0.14); link(0, 3, 0.10); link(0, 4, -0.10);
  curve([[CITIES[0].X, CITIES[0].Z], [-0.08 * HALF, -0.3 * HALF], [BIOMES[SALT].X, BIOMES[SALT].Z]], false);
  ROADS.forEach((R, ri) => { const n = R.pts.length; for (let i = 0; i < (R.closed ? n : n - 1); i++) {
    const a = R.pts[i], b = R.pts[(i + 1) % n], s = { a, b, ri, i, dx: b.x - a.x, dz: b.z - a.z }; s.len2 = s.dx * s.dx + s.dz * s.dz; s.len = Math.sqrt(s.len2);
    for (let gx = Math.floor((Math.min(a.x, b.x) - 60) / RCELL); gx <= Math.floor((Math.max(a.x, b.x) + 60) / RCELL); gx++) for (let gz = Math.floor((Math.min(a.z, b.z) - 60) / RCELL); gz <= Math.floor((Math.max(a.z, b.z) + 60) / RCELL); gz++) { const k = rkey(gx, gz); if (!roadGrid.has(k)) roadGrid.set(k, []); roadGrid.get(k).push(s); }
  } });
}
const near = { dist: 999, side: 999, h: 0, yaw: 0, seg: null };
function roadNear(x, z) {                      // nearest highway: distance, signed side, height
  near.dist = near.side = 999; near.seg = null; const L = roadGrid.get(rkey(Math.floor(x / RCELL), Math.floor(z / RCELL)));
  if (L) for (const s of L) {
    const px = x - s.a.x, pz = z - s.a.z, t = clamp((px * s.dx + pz * s.dz) / s.len2, 0, 1), ex = px - s.dx * t, ez = pz - s.dz * t, d = Math.hypot(ex, ez);
    if (d < near.dist) { near.dist = d; near.side = (px * s.dz - pz * s.dx) >= 0 ? d : -d; near.h = lerp(s.a.h, s.b.h, t); near.seg = s; }
  }
  return near;
}
function heightFn(x, z) {                      // the finished ground
  const d = inland(x, z); let h = cityHeight(x, z, d);
  if (d > 0) { const r = roadNear(x, z); if (r.dist < 46) { const e = cityAt(x, z, 4) ? 1 : smooth(ROAD + 3, 46, r.dist); h = lerp(r.h, h, e); } }
  return h;
}

const CHUNK = 80, CELLS = 16, DC = CHUNK / CELLS, NV = CELLS + 1;
const ckey = (cx, cz) => (cx + 256) * 512 + cz + 256;
const loaded = new Map();                      // chunk key -> chunk, for fast lookups
function groundAt(x, z) {
  const gx = x / DC, gz = z / DC, ix = Math.floor(gx), iz = Math.floor(gz), s = gx - ix, t = gz - iz, cx = Math.floor(ix / CELLS), cz = Math.floor(iz / CELLS), c = loaded.get(ckey(cx, cz));
  let h00, h10, h01, h11;
  if (c) { const o = (iz - cz * CELLS) * NV + ix - cx * CELLS, H = c.H; h00 = H[o]; h10 = H[o + 1]; h01 = H[o + NV]; h11 = H[o + NV + 1]; }
  else { h00 = heightFn(ix * DC, iz * DC); h10 = heightFn(ix * DC + DC, iz * DC); h01 = heightFn(ix * DC, iz * DC + DC); h11 = heightFn(ix * DC + DC, iz * DC + DC); }
  return s + t <= 1 ? h00 + s * (h10 - h00) + t * (h01 - h00) : h11 + (1 - s) * (h01 - h11) + (1 - t) * (h10 - h11);
}

/* Ramps: part of the drivable surface. kick = curved launch ramp, hump = rounded table you can take both ways. */
const RAMPS = [];
function rampY(r, x, z) {                      // height above the ramp's base, or -1 when off it
  const dx = x - r.x, dz = z - r.z, lx = dx * r.cos - dz * r.sin, lz = dx * r.sin + dz * r.cos;
  if (Math.abs(lx) > r.w / 2 || Math.abs(lz) > r.l / 2) return -1; const t = lz / r.l + 0.5;
  return r.type === 'kick' ? r.h * Math.pow(t, 1.5) : r.h * smooth(0, 0.36, t) * (1 - smooth(0.64, 1, t));
}
function supportAt(x, z, y) {                  // ground, or a ramp if the truck is high enough to be on it
  let h = groundAt(x, z);
  for (const r of nearRamps) { const q = rampY(r, x, z); if (q >= 0) { const top = r.y + q; if (top > h && top < y + 0.95) h = top; } }
  return h;
}
let nearRamps = [];
const addRamp = (type, x, z, yaw, w, l, h) => {
  const r = { type, x, z, yaw, w, l, h, cos: Math.cos(yaw), sin: Math.sin(yaw), R: Math.hypot(w, l) / 2 };
  r.y = type === 'kick' ? heightFn(x - r.sin * l / 2, z - r.cos * l / 2) : heightFn(x, z); r.y -= 0.03; RAMPS.push(r);
};
{
  // Midtown arena: four kickers facing the middle, a big table, and two mega ramps along the avenues
  const M = CITIES[0], at = (c, lx, lz, yaw, ...a) => { const [x, z] = fromCity(c, lx, lz); addRamp(a[0], x, z, yaw + c.yaw, a[1], a[2], a[3]); };
  at(M, 0, 0, 0, 'hump', 12, 26, 2.8);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; at(M, Math.sin(a) * 40, Math.cos(a) * 40, a + Math.PI, 'kick', 8, 10, 2.3); }
  // Salt Flats stunt park
  const sx = BIOMES[SALT].X, sz = BIOMES[SALT].Z;
  for (let i = 0; i < 5; i++) { addRamp('kick', sx - 120 + i * 60, sz - 60, 0, 10, 13 + i * 2.2, 2.4 + i * 0.8); addRamp('hump', sx - 120 + i * 60, sz + 70, 0, 12, 30, 2.4 + (i % 3) * 0.8); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; addRamp('kick', sx + Math.sin(a) * 210, sz + Math.cos(a) * 210, a + Math.PI, 12, 18, 4.2); }
  // kickers on some city streets, and on open ground wherever it is level enough
  const R = rng(4242);
  CITIES.forEach((c, ci) => { for (let i = 0; i < c.n * 1.6; i++) { const k = Math.floor(R() * (c.n + 1)) - c.n / 2, v = (Math.floor(R() * c.n) - c.n / 2 + 0.5) * BLOCK, across = R() < 0.5; if (ci === 0 && Math.abs(k) < 2 && Math.abs(v) < BLOCK) continue; at(c, across ? v : k * BLOCK, across ? k * BLOCK : v, (across ? Math.PI / 2 : 0) + (R() < 0.5 ? Math.PI : 0), 'kick', 6, 9, 1.7 + R() * 0.8); } });
  for (let i = 0, made = 0; i < 1500 && made < 130 * CONFIG.world.ramps; i++) {
    const x = (R() * 2 - 1) * HALF * 0.9, z = (R() * 2 - 1) * HALF * 0.9, yaw = R() * TAU; if (inland(x, z) < 60 || cityAt(x, z, 30)) continue;
    const l = 10 + R() * 8, sn = Math.sin(yaw) * l / 2, cs = Math.cos(yaw) * l / 2, a = heightFn(x - sn, z - cs), b = heightFn(x + sn, z + cs), c = heightFn(x + cs, z - sn), d = heightFn(x - cs, z + sn);
    const rd = roadNear(x, z).dist; if (rd < 14 || Math.abs(a - b) > 1 || Math.abs(c - d) > 1.4) continue; addRamp('kick', x, z, yaw, 8, l, l * 0.23); made++;
  }
}

// Height of the sea at the shore. The shaders use the same formula (see SWASH).
const K = TAU / 1024;
const shoreS = (x, z) => (x + z) * 0.7;
const swash = (x, z, t) => { const s = shoreS(x, z); return 0.12 * Math.sin(t * 0.62 + s * K * 7) + 0.05 * Math.sin(t * 1.03 - s * K * 19); };

/* ===== 4. GROUND AND OCEAN MATERIALS ================================================ */
const uTime = { value: 0 };
const GLSL_NOISE = `
  float h21(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x), f.y); }`;
const SWASH = `float swash(float s,float t){ return .12*sin(t*.62+s*${(K * 7).toFixed(8)})+.05*sin(t*1.03-s*${(K * 19).toFixed(8)}); }`;

const sandMat = new THREE.MeshLambertMaterial({ vertexColors: true });
sandMat.onBeforeCompile = sh => {
  sh.uniforms.uTime = uTime;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
    attribute vec4 aInfo, aCity; varying vec4 vInfo, vCity; varying vec3 vWp;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    vInfo = aInfo; vCity = aCity; vWp = (modelMatrix*vec4(position,1.)).xyz;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    uniform float uTime; varying vec4 vInfo, vCity; varying vec3 vWp; ${GLSL_NOISE} ${SWASH}
    float line(float x, float w){ float f = fwidth(x); return 1.-smoothstep(w-f, w+f, abs(x)); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    { // vInfo = (distance inland, signed and plain distance to the highway, sandiness)   vCity = (street x, street z, inside, canyon)
      float n = vn(vWp.xz*.5), dry = smoothstep(.5, 1., vWp.y), town = step(0., vCity.z);
      vec3 c = diffuseColor.rgb;
      c *= .95 + .10*vn(vWp.xz*.11);
      float w = (vWp.x*1.2 + vWp.z*1.5)*1.7 + n*5. + vn(vWp.xz*.05)*30., fw = fwidth(w);
      c *= 1. + .055*sin(w)*(1.-smoothstep(.5,2.2,fw))*dry*vInfo.w*(1.-town);                       // wind ripples
      c = mix(c, c*(.82+.30*vn(vec2(vWp.y*1.5, 3.) + vWp.xz*.008)), vCity.w);                        // canyon strata
      // highway: asphalt, dashed centre line, edge lines
      float hw = (1.-smoothstep(4.6, 5.2 + n*.5, vInfo.z))*(1.-town);
      vec3 tar = vec3(.235,.215,.215)*(.92+.14*n);
      float along = vWp.x*.7071 + vWp.z*.7071, dash = step(.5, fract((abs(dFdx(vInfo.y))+abs(dFdy(vInfo.y)) > 0. ? length(vWp.xz) : along)*.125));
      tar = mix(tar, vec3(.80,.62,.25), line(vInfo.y, .12)*dash*step(vInfo.z, 3.));
      tar = mix(tar, vec3(.72,.68,.60), line(vInfo.z-4.2, .09)*.8);
      c = mix(c, mix(tar, c, .16), hw);
      // city: streets, crossings, pavement, blocks
      if (vCity.z > 0.) {
        vec2 g = abs(mod(vCity.xy + ${(BLOCK / 2).toFixed(1)}, ${BLOCK.toFixed(1)}) - ${(BLOCK / 2).toFixed(1)}), l = vCity.xy;
        float e = min(g.x, g.y), o = max(g.x, g.y), fe = fwidth(e) + .02;
        vec3 road = vec3(.235,.215,.215)*(.92+.14*n), walk = vec3(.56,.51,.44)*(.95+.08*n)*(1.-.12*max(line(fract(l.x*.4)-.5,.03),line(fract(l.y*.4)-.5,.03)));
        float s = g.x < g.y ? l.y : l.x;
        road = mix(road, vec3(.80,.62,.25), line(e, .12)*step(.45, fract(s*.16))*step(10., o));
        road = mix(road, vec3(.76,.72,.65), step(.5, fract((g.x < g.y ? l.x : l.y)*.7))*step(7., o)*step(o, 9.4)*step(e, 5.4)*.85);
        vec3 lot = mix(c, vec3(.50,.45,.38), .35);
        vec3 k = mix(road, walk, smoothstep(${ROAD_W.toFixed(1)}-fe, ${ROAD_W.toFixed(1)}+fe, e)); k = mix(k, lot, smoothstep(${WALK_W.toFixed(1)}-fe, ${WALK_W.toFixed(1)}+fe, e));
        c = mix(c, k, smoothstep(0., .6, vCity.z));
      }
      float lvl = swash((vWp.x+vWp.z)*.7, uTime), sea = 1. - smoothstep(60., 90., vInfo.x);
      float damp = (1. - smoothstep(.20, .44, vWp.y + (n-.5)*.10))*sea, soaked = (1. - smoothstep(.0, .13, vWp.y - lvl))*sea;
      c *= mix(vec3(1.), vec3(.76,.69,.63), damp); c = mix(c, c*.72 + vec3(.05,.08,.09), soaked*.8);
      diffuseColor.rgb = c;
    }`);
};

// Ocean: colour from depth, foam where it is thin, breakers rolling in, sun glitter
const waterMat = new THREE.ShaderMaterial({
  transparent: true, fog: true, depthWrite: false,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { sunDir: { value: SUN.clone() } }]),
  vertexShader: `
    attribute vec2 aInfo; uniform float uTime; varying vec3 vInfo; varying float vDepth; varying vec3 vW;
    #include <fog_pars_vertex>
    ${SWASH}
    void main(){
      vec4 w = modelMatrix * vec4(position, 1.); float d = aInfo.x, s = (w.x+w.z)*.7, sea = smoothstep(5., 45., -d);
      vInfo = vec3(d, s, (w.x-w.z)*.7); float lvl = swash(s, uTime);
      w.y = mix(lvl, 0., sea) + sea*(.30*sin(d*.20 - uTime*1.0 + s*.08) + .20*sin(s*.23 - uTime*.8 + d*.11));
      vDepth = w.y - aInfo.y; vW = w.xyz;
      vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `
    uniform float uTime; uniform vec3 sunDir; varying vec3 vInfo; varying float vDepth; varying vec3 vW;
    #include <fog_pars_fragment>
    ${GLSL_NOISE}
    void main(){
      float d = vInfo.x, t = uTime; vec2 P = vW.xz;
      float n1 = vn(P*.25 + t*.12), n2 = .62*vn(P*.55 + vec2(t*.2,0.)) + .38*vn(P*1.4 + 9. - t*.2);
      float web = abs(.6*vn(P*.52 + 31. + t*.15) + .4*vn(P*1.15 + 5. - t*.1) - .5);
      vec3 c = mix(vec3(.80,.80,.62), vec3(.64,.78,.62), smoothstep(.05, .8, vDepth));
      c = mix(c, vec3(.43,.68,.60), smoothstep(.7, 2.6, vDepth));
      c = mix(c, vec3(.29,.46,.54), smoothstep(28., 85., -d + (vn(P*.03)-.5)*50.));
      c *= .93 + .14*vn(P*.06 - t*.02);
      vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); if (N.y < 0.) N = -N;
      c *= 1. + .55*(dot(N, sunDir) - sunDir.y);
      vec3 V = normalize(cameraPosition - vW), H = normalize(V + sunDir);
      c += vec3(1.,.88,.66)*pow(max(dot(N,H),0.), 60.)*.10;
      vec2 gp = P*2.4, gi = floor(gp); float gh = h21(gi);
      vec2 gf = abs(fract(gp) - .5 - (vec2(h21(gi+7.), h21(gi+13.))-.5)*.5);
      float fleck = step(.68, gh)*smoothstep(.2,.7, sin(t*(1.5+gh*3.) + gh*90.))*(1.-smoothstep(.10,.20, gf.x + gf.y*.55));
      c = mix(c, vec3(1.,.99,.93), fleck*smoothstep(.50,.80, vn(P*.065 + t*.04))*smoothstep(3.,14.,-d)*(1.-smoothstep(90.,170.,distance(cameraPosition,vW))));
      c = mix(c, vec3(.74,.88,.90), .30*pow(1.-max(V.y,0.), 4.));
      float edge = 1. - smoothstep(.02, .06 + .11*n1, vDepth), lace = (1. - smoothstep(.015,.055, web))*(1. - smoothstep(.08,.5, vDepth));
      float p = fract(d/21. - t*.085 + (n1-.5)*.10 + .30*sin(vInfo.y*.031)), band = smoothstep(.70, .96, p)*(1. - smoothstep(.96, 1., p));
      float brk = smoothstep(.30,.70, band + (n2-.62)*1.3)*smoothstep(3., 9., -d)*(1.-smoothstep(38., 62., -d));
      float foam = clamp(edge + lace*.7 + brk, 0., 1.);
      c = mix(c, vec3(1.,.985,.94), foam*.93);
      float a = mix(.42, .96, smoothstep(.0, 1.3, vDepth)); a = max(a, foam*.92);
      gl_FragColor = vec4(c, a);
      #include <fog_fragment>
    }`,
});
waterMat.uniforms.uTime = uTime;

/* ===== 5. SCENERY =======================================================================
   Each kind of prop is one merged, vertex-coloured geometry drawn with one InstancedMesh.
   Instances live in a tightly packed pool, so only what is nearby is drawn and nothing is
   allocated while you drive.
     max    instances available        t     weight in tonnes at normal size
     r      solid radius (or box)      top   height, for jumping over it
     fly    knocked away in one piece  bits  colours of the pieces it breaks into            */
const M4 = THREE.Matrix4, V3 = THREE.Vector3;
class Builder {                                // collects primitives into one geometry
  constructor() { this.pos = []; this.col = []; }
  add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], jitter = 0, seed = 1 } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, a = g.attributes.position, v = new V3(), c = new THREE.Color(color);
    const m = new M4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V3(...s));
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i);
      if (jitter) { const q = k => hash(Math.round(v.x * 97) + k * 31 + seed * 7, Math.round(v.y * 89) * 57 + Math.round(v.z * 83)) - 0.5; const [a1, b1, c1] = [q(1), q(2), q(3)]; v.x += a1 * jitter; v.y += b1 * jitter; v.z += c1 * jitter; }
      v.applyMatrix4(m); this.pos.push(v.x, v.y, v.z); this.col.push(c.r, c.g, c.b);
    }
    return this;
  }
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
  windows(w, h, d, y0, dy, n, color, o = {}) {    // rows of windows on all four sides of a w x d box
    for (let y = y0; y + 1.2 < h; y += dy) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5; for (const s of [1, -1]) { this.box(w / n * .56, dy * .5, .12, color, { p: [t * w * .94, y, s * d / 2] }); this.box(.12, dy * .5, d / n * .56, color, { p: [s * w / 2, y, t * d * .94] }); } }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals(); return g;
  }
}
const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
const WOOD = '#8a6242', WOOD2 = '#6e4c35', GREY_WOOD = '#a08a72', DARKW = '#33261f', GLASSY = '#5f7f8c', WALL = '#ffffff', TRIMW = '#e9e2d4';
const PLANK = ['#7d5c46', '#8b6850', '#6e5140'], BRICKS = ['#e8dcc6', '#cdbfa8', '#b7a78f', '#8d8176'];

const PROPS = {
  // ---- nature ----
  rock: { max: 900, t: 1.3, r: .95, top: 1, bits: ['#b0895f', '#9c7753', '#c39a72'], tint: 1, make: b => b.add(ico(1, 1), '#e8dccb', { s: [1, .72, .9], p: [0, .3, 0], jitter: .32 }) },
  crag: { max: 420, t: 1.8, r: 1.15, top: 1.5, bits: ['#9c7753', '#b0895f'], tint: 1, make: b => b.add(ico(1, 1), '#e2d5c4', { s: [1.1, 1.05, .8], p: [0, .45, 0], jitter: .4, seed: 4 }).add(ico(.55, 1), '#f2e8da', { s: [1, .7, 1], p: [1.15, .15, .3], jitter: .25, seed: 9 }).add(ico(.38, 0), '#e0d2c0', { p: [-.9, .1, .75] }) },
  bush: { max: 900, t: .02, r: .7, top: 1, soft: 1, bits: ['#a98a5c', '#8a6d48'], make: b => {        // feathery dry scrub
    const cs = ['#a98a5c', '#8a6d48', '#c2a274', '#7d6344', '#b5966a'];
    for (let i = 0; i < 46; i++) { const a = i * 2.399, r = .08 + Math.sqrt(i / 46) * .72, lean = .15 + r * 1.15, h = 1.55 - r * .75 + (i % 5) * .11;
      b.add(new THREE.ConeGeometry(.042, h, 3, 1, true), cs[i % 5], { p: [Math.cos(a) * (r + lean * .22), h * .38, Math.sin(a) * (r + lean * .22)], r: [Math.sin(a) * lean, a, -Math.cos(a) * lean] }); }
    b.add(ico(.55, 0), '#8a6d48', { p: [0, .02, 0], s: [1.2, .22, 1.2] }); } },
  shrub: { max: 500, t: .04, r: .7, top: 1, soft: 1, tint: 1, bits: ['#7d9a4c', '#6a8742'], make: b => b.add(ico(.7, 1), '#f4f8e6', { p: [0, .4, 0], s: [1.1, .8, 1], jitter: .25 }).add(ico(.45, 1), '#ffffff', { p: [.6, .3, .3], jitter: .2, seed: 5 }) },
  cactus: { max: 260, t: .35, r: .42, top: 3.3, fly: 1, bits: ['#6d7f52', '#7d8d5e'], make: b => { const g = '#6d7f52', g2 = '#7d8d5e'; b.cyl(.27, .32, 3.2, 7, g, { p: [0, 1.6, 0] }).add(ico(.27, 0), g2, { p: [0, 3.2, 0] })
    .cyl(.17, .17, .8, 6, g2, { p: [.5, 1.6, 0], r: [0, 0, Math.PI / 2] }).cyl(.17, .19, 1.1, 6, g2, { p: [.85, 2.1, 0] }).add(ico(.17, 0), g, { p: [.85, 2.65, 0] })
    .cyl(.15, .15, .7, 6, g2, { p: [-.45, 1.15, 0], r: [0, 0, Math.PI / 2] }).cyl(.15, .17, .8, 6, g2, { p: [-.75, 1.5, 0] }).add(ico(.15, 0), g, { p: [-.75, 1.9, 0] }); } },
  pine: { max: 900, t: .9, r: .45, top: 6, fly: 1, bits: ['#4d6b45', '#6e4c35', '#5b7a50'], tint: 1, make: b => b.cyl(.16, .26, 1.6, 6, '#8a6a52', { p: [0, .7, 0] }).add(new THREE.ConeGeometry(1.7, 2.6, 7), '#dfe9d2', { p: [0, 2.3, 0] }).add(new THREE.ConeGeometry(1.3, 2.3, 7), '#eef5e4', { p: [0, 3.7, 0], r: [0, .4, 0] }).add(new THREE.ConeGeometry(.85, 2, 7), '#ffffff', { p: [0, 5.1, 0], r: [0, .9, 0] }) },
  tree: { max: 420, t: 1.1, r: .5, top: 5, fly: 1, bits: ['#86a052', '#6e4c35', '#9db25f'], tint: 1, make: b => b.cyl(.2, .32, 2.2, 6, '#8a6a52', { p: [0, 1, 0] }).add(ico(1.6, 1), '#f2f7e4', { p: [0, 3.2, 0], s: [1.1, .9, 1.1], jitter: .35 }).add(ico(1.05, 1), '#ffffff', { p: [.9, 3.9, .4], jitter: .25, seed: 3 }).add(ico(.9, 1), '#e4ecd2', { p: [-1, 2.9, -.5], jitter: .25, seed: 6 }) },
  palm: { max: 420, t: .7, r: .35, top: 6, fly: 1, bits: ['#7f9a55', '#a08a72'], make: b => { for (let i = 0; i < 5; i++) b.cyl(.15 - i * .01, .18 - i * .01, 1.3, 6, i % 2 ? '#a58d6c' : '#94795a', { p: [i * i * .06, .6 + i * 1.22, 0], r: [0, 0, -.05 - i * .05] });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; for (const [k, r, y, t] of [[0, .85, 6.45, .15], [1, 2, 6.1, .6]]) b.taper(k ? .5 : .55, .06, 1.35, 1, 1, i % 2 ? '#7f9a55' : '#8fa962', { p: [1 + Math.sin(a) * r, y, Math.cos(a) * r], r: [t, a, 0], s: [1, 1, 1] }); } b.add(ico(.22, 0), '#8a6242', { p: [1, 6.2, .2] }).add(ico(.2, 0), '#8a6242', { p: [1.2, 6.2, -.15] }); } },
  driftwood: { max: 140, t: .15, r: .8, top: .6, fly: 1, bits: [GREY_WOOD], make: b => b.cyl(.12, .2, 3, 6, '#b7a388', { p: [0, .12, 0], r: [0, 0, Math.PI / 2 - .05] }).cyl(.05, .1, 1.2, 5, '#a8957b', { p: [.5, .4, .2], r: [.6, 0, .7] }) },
  // ---- roadside and yard ----
  post: { max: 500, t: .05, r: .2, top: 1.6, fly: 1, bits: PLANK, make: b => b.cyl(.07, .1, 2, 5, '#5d4334', { p: [0, .6, 0], r: [.05, 0, .04] }) },
  pole: { max: 160, t: .45, r: .3, top: 7.4, fly: 1, bits: PLANK, make: b => b.cyl(.11, .17, 8, 6, WOOD2, { p: [0, 3.6, 0] }).box(2.5, .15, .15, WOOD2, { p: [0, 7.1, 0] }).box(.08, .9, .08, WOOD2, { p: [.55, 6.75, 0], r: [0, 0, -.85] }).box(.08, .9, .08, WOOD2, { p: [-.55, 6.75, 0], r: [0, 0, .85] }).cyl(.06, .08, .2, 5, '#dfe6df', { p: [-1.1, 7.27, 0] }).cyl(.06, .08, .2, 5, '#dfe6df', { p: [1.1, 7.27, 0] }) },
  lamp: { max: 420, t: .2, r: .22, top: 5, fly: 1, bits: ['#4a4650', '#ffe9b8'], make: b => b.cyl(.07, .12, 5, 6, '#4a4650', { p: [0, 2.5, 0] }).box(1.3, .1, .14, '#4a4650', { p: [.55, 4.95, 0] }).box(.6, .12, .26, '#ffe9b8', { p: [1, 4.87, 0] }) },
  barrel: { max: 260, t: .1, r: .42, top: 1, fly: 1, bits: ['#b4532f', '#8c4127'], make: b => b.cyl(.38, .38, 1.1, 9, '#c85b34', { p: [0, .5, 0] }).cyl(.41, .41, .07, 9, '#f2e6cf', { p: [0, .3, 0] }).cyl(.41, .41, .07, 9, '#f2e6cf', { p: [0, .75, 0] }) },
  crate: { max: 260, t: .14, r: .75, top: 1, bits: ['#b08455', WOOD, '#a57a4c'], make: b => b.box(1.2, 1.2, 1.2, '#b08455', { p: [0, .55, 0] }).box(1.27, .15, 1.27, WOOD, { p: [0, 1.08, 0] }).box(1.27, .15, 1.27, WOOD, { p: [0, .05, 0] }) },
  tyres: { max: 200, t: .16, r: .55, top: 1.1, fly: 1, bits: ['#38343a'], make: b => { for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(.42, .17, 5, 10), i % 2 ? '#e8e0d0' : '#38343a', { p: [i * .04, .16 + i * .32, 0], r: [Math.PI / 2, 0, 0] }); } },
  cone: { max: 260, t: .02, r: .3, top: .8, fly: 1, bits: ['#f0653a'], make: b => b.add(new THREE.ConeGeometry(.27, .85, 7), '#f0653a', { p: [0, .45, 0] }).cyl(.17, .21, .16, 7, '#fff5e1', { p: [0, .45, 0] }).box(.6, .06, .6, '#d9552d', { p: [0, .03, 0] }) },
  sign: { max: 120, t: .08, r: .25, top: 2.2, fly: 1, bits: PLANK, make: b => b.cyl(.06, .08, 2.4, 5, WOOD2, { p: [0, 1, 0] }).box(1.5, .45, .08, '#e8d5ae', { p: [.15, 1.95, 0], r: [0, 0, .06] }).box(1.2, .38, .08, '#4f9490', { p: [-.1, 1.42, .02], r: [0, 0, -.08] }) },
  hydrant: { max: 160, t: .12, r: .28, top: .8, fly: 1, bits: ['#d2452f'], make: b => b.cyl(.17, .2, .75, 7, '#d2452f', { p: [0, .37, 0] }).add(ico(.18, 0), '#e2593f', { p: [0, .78, 0] }).cyl(.08, .08, .55, 6, '#e8c86a', { p: [0, .5, 0], r: [0, 0, Math.PI / 2] }) },
  bench: { max: 160, t: .09, r: .7, top: .8, fly: 1, bits: PLANK, make: b => b.box(1.8, .08, .5, '#a57a4c', { p: [0, .45, 0] }).box(1.8, .4, .07, '#8b6850', { p: [0, .78, -.25] }).box(.08, .45, .45, '#4a4650', { p: [.75, .22, 0] }).box(.08, .45, .45, '#4a4650', { p: [-.75, .22, 0] }) },
  stall: { max: 100, t: .4, box: [1.4, 1], top: 2.3, bits: [...PLANK, '#f0653a', '#fff5e1'], make: b => { b.box(2.6, .9, 1.4, '#a57a4c', { p: [0, .45, 0] }); for (const x of [-1.3, 1.3]) for (const z of [-.8, .8]) b.cyl(.04, .04, 2.3, 4, WOOD2, { p: [x, 1.15, z] }); for (let i = 0; i < 6; i++) b.box(.5, .08, 2.2, i % 2 ? '#f0653a' : '#fff5e1', { p: [-1.25 + i * .5, 2.35, 0], r: [.12, 0, 0] }); for (let i = 0; i < 5; i++) b.add(ico(.17, 0), i % 2 ? '#e8a23a' : '#c2452f', { p: [-1 + i * .5, 1, .2] }); } },
  car: { max: 260, t: 1.2, box: [.95, 2.1], top: 1.4, fly: 1, bits: ['#3b3234', '#5f7f8c', '#cfc8ba'], tint: 1, make: b => { b.box(1.8, .55, 4.2, '#ffffff', { p: [0, .62, 0] }).taper(1.64, .62, 2.3, .82, .72, '#2f3a42', { p: [0, 1.2, -.15] }).box(1.35, .07, 1.5, '#ffffff', { p: [0, 1.53, -.15] }).box(1.7, .14, .1, '#fff1c8', { p: [0, .72, 2.1] }).box(1.7, .14, .1, '#c23a2c', { p: [0, .72, -2.1] }); for (const x of [.85, -.85]) for (const z of [1.3, -1.3]) b.cyl(.34, .34, .25, 9, '#2b282d', { p: [x, .34, z], r: [0, 0, Math.PI / 2] }); } },
  boat: { max: 60, t: .5, r: 1.6, top: 1, fly: 1, bits: ['#e9e2cf', '#c5563a'], make: b => { b.taper(1.5, .7, 3.6, 1.25, 1.1, '#e9e2cf', { p: [0, .3, 0] }).taper(1.55, .2, 3.7, 1.03, 1.02, '#c5563a', { p: [0, .62, 0], s: [1.2, 1, 1.07] }).box(1.45, .06, 3.3, '#5b4636', { p: [0, .74, 0] }).box(1.7, .08, .35, WOOD, { p: [0, .82, .5] }).box(1.7, .08, .35, WOOD, { p: [0, .82, -.8] }); } },
  hay: { max: 160, t: .25, r: .75, top: 1.3, bits: ['#d9b65c', '#c9a246'], make: b => b.cyl(.7, .7, 1.2, 10, '#d9b65c', { p: [0, .68, 0], r: [0, 0, Math.PI / 2] }).cyl(.45, .45, 1.23, 10, '#c9a246', { p: [0, .68, 0], r: [0, 0, Math.PI / 2] }) },
  silo: { max: 40, t: 5, r: 2.1, top: 9, bits: ['#cfd3d0', '#b7bcb9'], make: b => { b.cyl(2, 2, 8, 12, '#d6d9d4', { p: [0, 3.6, 0] }).add(new THREE.SphereGeometry(2, 12, 5, 0, TAU, 0, Math.PI / 2), '#b9574a', { p: [0, 7.6, 0] }); for (let i = 0; i < 4; i++) b.cyl(2.05, 2.05, .14, 12, '#b7bcb9', { p: [0, 1 + i * 2, 0] }); } },
  tank: { max: 60, t: 3, r: 1.7, top: 9.5, bits: PLANK, make: b => { for (const x of [-1.2, 1.2]) for (const z of [-1.2, 1.2]) b.cyl(.13, .16, 6.4, 5, WOOD2, { p: [x, 3, z], r: [z * .04, 0, -x * .04] }); b.box(3, .15, 3, WOOD, { p: [0, 6.1, 0] }).cyl(1.6, 1.7, 2.6, 10, '#a57a4c', { p: [0, 7.5, 0] }).add(new THREE.ConeGeometry(1.9, 1.1, 10), '#8d8176', { p: [0, 9.3, 0] }).box(2.8, .1, .1, WOOD2, { p: [0, 3, 1.25], r: [0, 0, .6] }).box(2.8, .1, .1, WOOD2, { p: [0, 3, -1.25], r: [0, 0, -.6] }); } },
  // ---- buildings (tint colours the white parts) ----
  shack: { max: 200, t: 2.6, box: [2.8, 2.7], top: 3.4, bits: [...PLANK, '#cdb594'], make: b => {
    b.box(5, 4, 5, '#6b4d3b', { p: [0, .5, 0] }).box(4.96, .9, 5, '#6b4d3b', { p: [0, 2.7, 0] });
    for (let i = 0; i < 13; i++) { const t = -2.4 + i * .4, c = PLANK[i % 3], h = 2.9 + ((i * 7) % 3) * .05; b.box(.34, h, .07, c, { p: [t, h / 2 - .3, 2.53] }).box(.34, h, .07, c, { p: [t, h / 2 - .3, -2.53] }).box(.07, h + .5, .34, c, { p: [-2.53, h / 2 - .1, t] }).box(.07, h, .34, c, { p: [2.53, h / 2 - .3, t] }); }
    for (let i = 0; i < 24; i++) b.box(5.9, .09, .25, i % 2 ? '#cdb594' : '#b89c7c', { p: [0, 3.2 + (i % 2) * .05, -2.88 + i * .25], r: [0, 0, -.11] });
    b.box(.1, 2, 1.05, DARKW, { p: [-2.6, .9, .7] }).box(.1, .9, 1, DARKW, { p: [-2.6, 1.5, -1.3] }).box(1, .9, .1, DARKW, { p: [.6, 1.4, 2.6] }).box(1.2, .08, .06, '#a08366', { p: [.6, 1.4, 2.66] });
    for (let i = 0; i < 7; i++) b.box(1.6, .08, .42, i % 2 ? '#8b6850' : '#9d7a5e', { p: [-3.4, .12, -1.5 + i * .5] }); } },
  cabin: { max: 260, t: 6, box: [3.7, 4.2], top: 6, tint: 1, bits: [...PLANK, '#b9574a'], make: b => { for (let i = 0; i < 8; i++) b.box(7 + (i % 2) * .25, .42, 8 + (i % 2) * .25, i % 2 ? '#8b6850' : '#7d5c46', { p: [0, .1 + i * .42, 0] });
    b.gable(8.8, 3, 9.2, WALL, { p: [0, 3.25, 0] }).gable(6.9, 2.4, 9.25, '#8b6850', { p: [0, 3.25, 0] }).box(.9, 3, .9, '#8d8176', { p: [2, 5.2, -2.2] }).box(1.3, 2.2, .16, '#4a3428', { p: [0, 1.2, 4.15] }); for (const x of [-2.2, 2.2]) b.box(1.3, 1.1, .16, '#ffe2a0', { p: [x, 1.8, 4.15] }); for (const s of [-1, 1]) for (const z of [-2, 1.6]) b.box(.16, 1.1, 1.3, '#ffe2a0', { p: [s * 3.62, 1.8, z] }); } },
  house: { max: 420, t: 8, box: [4.6, 5.1], top: 7.5, tint: 1, bits: BRICKS, make: b => { b.box(9, 6.6, 10, WALL, { p: [0, 2.7, 0] }).gable(10.2, 2.6, 11, '#b9684a', { p: [0, 6, 0] }).box(1.5, 2.4, .16, '#5b4636', { p: [0, 1.2, 5] }).box(2.6, .14, 1.4, TRIMW, { p: [0, 2.7, 5.5] });
    for (const y of [1.6, 4.4]) { for (const x of [-2.8, 2.8]) b.box(1.5, 1.3, .14, GLASSY, { p: [x, y, 5] }).box(1.5, 1.3, .14, GLASSY, { p: [x, y, -5] }); for (const z of [-3, 0, 3]) b.box(.14, 1.3, 1.5, GLASSY, { p: [4.5, y, z] }).box(.14, 1.3, 1.5, GLASSY, { p: [-4.5, y, z] }); } } },
  adobe: { max: 260, t: 7, box: [4.6, 4.6], top: 5, tint: 1, bits: ['#e0c094', '#cfa978', '#b98f5e'], make: b => { b.taper(9, 5, 9, .95, .95, WALL, { p: [0, 1.9, 0] }).taper(5, 2.8, 5, .94, .94, WALL, { p: [-1.4, 5.6, -1.4] }).box(9.1, .3, 9.1, TRIMW, { p: [0, 4.4, 0], s: [.97, 1, .97] }); for (let i = 0; i < 6; i++) b.cyl(.1, .1, .8, 5, WOOD2, { p: [-3.4 + i * 1.35, 3.7, 4.5], r: [Math.PI / 2, 0, 0] }); b.box(1.4, 2.3, .3, '#4f9490', { p: [1.6, 1.1, 4.35] }); for (const x of [-2.4]) b.box(1.1, 1.1, .3, DARKW, { p: [x, 2, 4.35] }); for (const s of [-1, 1]) for (const z of [-2.4, 1.6]) b.box(.3, 1.1, 1.1, DARKW, { p: [s * 4.35, 2, z] }); } },
  shop: { max: 260, t: 12, box: [6.1, 5.6], top: 6.2, tint: 1, bits: BRICKS, make: b => { b.box(12, 6.8, 11, WALL, { p: [0, 2.6, 0] }).box(12.5, .5, 11.5, TRIMW, { p: [0, 6, 0] }).box(9.8, 2.5, .16, GLASSY, { p: [0, 1.6, 5.5] }).box(9, 1.1, .3, '#3f3a45', { p: [0, 4.6, 5.55] }); for (let i = 0; i < 9; i++) b.box(1.2, .1, 1.7, i % 2 ? '#fff5e1' : '#f0653a', { p: [-4.8 + i * 1.2, 3.25, 6.2], r: [.3, 0, 0] }); b.box(2.4, 1.2, 2, '#a9a49b', { p: [-2.5, 6.8, -2] }); } },
  flats: { max: 300, t: 26, box: [7.1, 7.1], top: 15.5, tint: 1, bits: BRICKS, make: b => { b.box(14, 16.5, 14, WALL, { p: [0, 7.2, 0] }).box(14.6, .6, 14.6, TRIMW, { p: [0, 15.5, 0] }).windows(14, 15, 14, 4.6, 3.1, 4, GLASSY).box(14.2, .3, 14.2, TRIMW, { p: [0, 3, 0] }).box(3, 2.5, .2, '#3f3a45', { p: [0, 1.2, 7] }).box(3, 1.8, 3, '#a9a49b', { p: [3, 16.6, -3] }); for (const y of [4, 7.1, 10.2]) b.box(2.6, .9, 1.1, TRIMW, { p: [-3.5, y, 7.4] }).box(2.6, .9, 1.1, TRIMW, { p: [3.5, y, 7.4] }); } },
  tower: { max: 220, t: 60, box: [7.7, 7.7], top: 30, tint: 1, bits: BRICKS, make: b => { b.box(15.2, 5.4, 15.2, TRIMW, { p: [0, 1.6, 0] }).box(13, 30, 13, WALL, { p: [0, 14.8, 0] }).windows(13, 28.5, 13, 6.4, 3.3, 4, GLASSY).box(13.4, .6, 13.4, TRIMW, { p: [0, 30, 0] }).box(7, 3.2, 7, WALL, { p: [0, 31.7, 0] }).cyl(.08, .14, 6, 5, '#4a4650', { p: [1.5, 36, 1.5] }).box(5, 3, .3, '#3f3a45', { p: [0, 1.6, 7.6] }); } },
  // ---- fixed ----
  kick: { max: 90, t: 1e9, make: b => { const n = 7; for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, ya = Math.pow(a, 1.5), yc = Math.pow(c, 1.5), g = new THREE.BufferGeometry(), q = (x, t, y) => [x, y, t - .5], v = [];
      const quad = (A, B, C, D) => v.push(...A, ...B, ...C, ...A, ...C, ...D); quad(q(-.5, a, ya), q(-.5, c, yc), q(.5, c, yc), q(.5, a, ya)); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.add(g, i % 2 ? '#fff5e1' : '#f0653a');
      const g2 = new THREE.BufferGeometry(); v.length = 0; quad(q(.5, a, -.6), q(.5, a, ya), q(.5, c, yc), q(.5, c, -.6)); quad(q(-.5, c, -.6), q(-.5, c, yc), q(-.5, a, ya), q(-.5, a, -.6)); if (i === n - 1) quad(q(-.5, 1, -.6), q(.5, 1, -.6), q(.5, 1, 1), q(-.5, 1, 1)); g2.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.add(g2, '#8b6850'); } } },
  hump: { max: 30, t: 1e9, make: b => { const n = 16, f = t => smooth(0, .36, t) * (1 - smooth(.64, 1, t)); for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, q = (x, t, y) => [x, y, t - .5], v = [], quad = (A, B, C, D) => v.push(...A, ...B, ...C, ...A, ...C, ...D); quad(q(-.5, a, f(a)), q(-.5, c, f(c)), q(.5, c, f(c)), q(.5, a, f(a))); let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.add(g, i % 2 ? '#fff5e1' : '#14868c');
      v.length = 0; quad(q(.5, a, -.4), q(.5, a, f(a)), q(.5, c, f(c)), q(.5, c, -.4)); quad(q(-.5, c, -.4), q(-.5, c, f(c)), q(-.5, a, f(a)), q(-.5, a, -.4)); g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.add(g, '#8b6850'); } } },
};

const propMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const WHITE = new THREE.Color(1, 1, 1), tmpC = new THREE.Color();
for (const [name, p] of Object.entries(PROPS)) {
  const b = new Builder(); p.make(b); p.name = name; p.items = [];
  p.mesh = new THREE.InstancedMesh(b.build(), propMat, p.max); p.mesh.count = 0; p.mesh.castShadow = p.mesh.receiveShadow = true; p.mesh.frustumCulled = false;
  if (p.tint) for (let i = 0; i < p.max; i++) p.mesh.setColorAt(i, WHITE);
  scene.add(p.mesh);
}
function addItem(type, matrix, tint) {         // returns a handle; its slot can move as others are removed
  const p = PROPS[type], i = p.items.length; if (i >= p.max) return null;
  const it = { p, i, tint }; p.items.push(it); p.mesh.setMatrixAt(i, matrix); if (p.tint) { p.mesh.setColorAt(i, tint || WHITE); p.mesh.instanceColor.needsUpdate = true; }
  p.mesh.count = i + 1; p.mesh.instanceMatrix.needsUpdate = true; return it;
}
function removeItem(it) {
  const p = it.p, last = p.items.pop(); if (last !== it) { p.items[it.i] = last; const A = p.mesh.instanceMatrix.array; A.copyWithin(it.i * 16, last.i * 16, last.i * 16 + 16); if (p.tint) { const C = p.mesh.instanceColor.array; C.copyWithin(it.i * 3, last.i * 3, last.i * 3 + 3); p.mesh.instanceColor.needsUpdate = true; } last.i = it.i; }
  p.mesh.count = p.items.length; p.mesh.instanceMatrix.needsUpdate = true; it.i = -1;
}

/* ===== 6. CHUNKS ========================================================================
   A disc of chunks follows the truck. Buffers are reused as chunks move from one side to the
   other. Big things (trees, buildings) appear at full range, small things only nearby.        */
const buf = (n, k) => new THREE.BufferAttribute(new Float32Array(n * k), k);
const gridIx = []; for (let r = 0; r < CELLS; r++) for (let c = 0; c < CELLS; c++) { const a = r * NV + c, b = a + NV; gridIx.push(a, b, a + 1, a + 1, b, b + 1); }
const gridIndex = new THREE.BufferAttribute(new Uint16Array(gridIx), 1);
const wireMat = new THREE.LineBasicMaterial({ color: '#4a3a35' });
const WIRE_MAX = 220, DETAIL = 2;               // wire segments per chunk; chunks around the truck with small props
const SAND = Object.fromEntries(Object.entries({ beach: '#e3bf88', bed: '#d6bd86' }).map(([k, v]) => [k, new THREE.Color(v)]));
const RESPAWN = () => CONFIG.breakables.respawnSeconds * 1000;
const broken = new Map();                      // id -> time it was smashed

function makeSlot() {
  const g = new THREE.BufferGeometry(); g.setIndex(gridIndex);
  for (const [n, k] of [['position', 3], ['color', 3], ['normal', 3], ['aInfo', 4], ['aCity', 4]]) g.setAttribute(n, buf(NV * NV, k));
  const w = new THREE.BufferGeometry(); w.setIndex(gridIndex); w.setAttribute('position', g.attributes.position.clone()); w.setAttribute('aInfo', buf(NV * NV, 2));
  const P = g.attributes.position, Q = w.attributes.position; for (let r = 0, i = 0; r < NV; r++) for (let c = 0; c < NV; c++, i++) { P.setXYZ(i, c * DC, 0, r * DC); Q.setXYZ(i, c * DC, 0, r * DC); }
  w.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 62); g.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 90);
  const l = new THREE.BufferGeometry(); l.setAttribute('position', buf(WIRE_MAX * 2, 3)); l.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 110);
  const c = { key: null, cx: 0, cz: 0, H: new Float32Array(NV * NV), sand: new THREE.Mesh(g, sandMat), water: new THREE.Mesh(w, waterMat), wire: new THREE.LineSegments(l, wireMat), big: [], small: [], solids: [], wires: [], detail: false, seen: 0 };
  c.sand.receiveShadow = c.sand.castShadow = true; c.water.renderOrder = 1; c.wire.castShadow = true;
  for (const m of [c.sand, c.water, c.wire]) { m.visible = false; scene.add(m); } return c;
}

const tmpM = new M4(), tmpQ = new THREE.Quaternion(), tmpP = new V3(), tmpS = new V3(), tmpE = new THREE.Euler();
const EH = new Float32Array((NV + 2) * (NV + 2));
function freeProps(c, which) { for (const it of c[which]) if (it.i >= 0 && !it.flying) removeItem(it); c[which].length = 0; c.solids = c.solids.filter(s => s.big !== (which === 'big')); }
function buildChunk(c, cx, cz) {
  if (c.key !== null) { loaded.delete(c.key); freeProps(c, 'big'); freeProps(c, 'small'); }
  c.key = ckey(cx, cz); c.cx = cx; c.cz = cz; c.detail = false; c.solids = []; c.wires = [];
  const x0 = cx * CHUNK, z0 = cz * CHUNK, G = c.sand.geometry.attributes, E = NV + 2;
  for (const m of [c.sand, c.water, c.wire]) { m.position.set(x0, 0, z0); m.visible = true; }
  for (let r = 0, i = 0; r < E; r++) for (let q = 0; q < E; q++) EH[i++] = heightFn(x0 + (q - 1) * DC, z0 + (r - 1) * DC);
  const P = G.position.array, C = G.color.array, N = G.normal.array, I = G.aInfo.array, T = G.aCity.array, WI = c.water.geometry.attributes.aInfo.array; let low = 1e9;
  for (let r = 0, i = 0; r < NV; r++) for (let q = 0; q < NV; q++, i++) {
    const x = x0 + q * DC, z = z0 + r * DC, o = (r + 1) * E + q + 1, h = EH[o], hx = (EH[o + 1] - EH[o - 1]) / (2 * DC), hz = (EH[o + E] - EH[o - E]) / (2 * DC), nl = 1 / Math.hypot(hx, 1, hz), d = inland(x, z);
    c.H[i] = P[i * 3 + 1] = h; low = Math.min(low, h); N[i * 3] = -hx * nl; N[i * 3 + 1] = nl; N[i * 3 + 2] = -hz * nl;
    weigh(x, z); const steep = smooth(0.35, 0.75, Math.hypot(hx, hz)), n = noise(x / 23 + 40, z / 23), k = smooth(24, 120, d), hi = clamp((h - 6) / 22 + (n - .5) * .5, 0, 1); let R = 0, Gr = 0, B = 0, sand = 0;
    for (let b = 0; b < W.length; b++) { const w = W[b]; if (w < .01) continue; const Q = BIOMES[b], H1 = b === SNOW ? smooth(4, 14, h + (n - .5) * 10) : hi; R += w * lerp(lerp(Q.low.r, Q.high.r, H1), Q.steep.r, steep); Gr += w * lerp(lerp(Q.low.g, Q.high.g, H1), Q.steep.g, steep); B += w * lerp(lerp(Q.low.b, Q.high.b, H1), Q.steep.b, steep); sand += w * Q.sand; }
    const S = SAND.beach, D = SAND.bed, u = smooth(0, 20, -d);
    C[i * 3] = lerp(lerp(S.r, D.r, u), R, k); C[i * 3 + 1] = lerp(lerp(S.g, D.g, u), Gr, k); C[i * 3 + 2] = lerp(lerp(S.b, D.b, u), B, k);
    const rd = roadNear(x, z); I[i * 4] = d; I[i * 4 + 1] = rd.side; I[i * 4 + 2] = rd.dist; I[i * 4 + 3] = lerp(1, sand, k) * (1 - steep);
    let lx = 0, lz = 0, inn = -99; for (const t of CITIES) { const [a, b] = toCity(t, x, z), e = t.S - Math.max(Math.abs(a), Math.abs(b)); if (e > -60) { lx = a; lz = b; inn = e; break; } }
    T[i * 4] = lx; T[i * 4 + 1] = lz; T[i * 4 + 2] = inn; T[i * 4 + 3] = W[CANYON] * k; WI[i * 2] = d; WI[i * 2 + 1] = h;
  }
  for (const a of Object.values(G)) a.needsUpdate = true; c.water.geometry.attributes.aInfo.needsUpdate = true; c.water.visible = low < 0.35 && inland(x0 + CHUNK / 2, z0 + CHUNK / 2) < 200;
  c.sand.geometry.boundingSphere.center.y = c.H[NV * 8 + 8]; c.wire.geometry.boundingSphere.center.y = c.H[NV * 8 + 8];
  loaded.set(c.key, c); fillBig(c);
}

const TINTS = {
  towers: ['#d9d3c8', '#c7b8a4', '#b9c0c2', '#e3cfb4', '#a8a3a0', '#cfa58a'], pastel: ['#f3c9b4', '#bfe0d6', '#f6e2a8', '#c9d6ee', '#f2b8b0', '#fdf3e0'], shacks: ['#c9a27c', '#b5896a'],
  cabins: ['#b9574a', '#6f8a73', '#8d7a6a', '#4f7a86'], adobe: ['#eacb9c', '#deb584', '#f0d9b4', '#d9a878'], cars: ['#ef6a45', '#2f9a9c', '#f0b63a', '#4b7fc4', '#f2ede2', '#6a6570', '#c23a2c'],
  rock: { [CANYON]: ['#c26a42', '#a9512f', '#cf8258'], [SNOW]: ['#a39e9b', '#8b8684', '#cfccc8'], [GREEN]: ['#a39a86', '#8f8a78'], [SALT]: ['#e0d2c0', '#cdbda8'] }, rockD: ['#b0895f', '#9c7753', '#c39a72'],
  pine: ['#5b7a50', '#4d6b45', '#6d8a58'], pineSnow: ['#a9c4b8', '#cfe2dc', '#86a596'], tree: ['#8fae55', '#7d9a4c', '#a9b85c', '#c79a4a'], shrub: ['#8aa353', '#74904a'],
};
for (const [k, v] of Object.entries(TINTS)) TINTS[k] = Array.isArray(v) ? v.map(c => new THREE.Color(c)) : Object.fromEntries(Object.entries(v).map(([a, b]) => [a, b.map(c => new THREE.Color(c))]));
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];

// Places one prop and, if it is solid, registers it for collisions. Ids are the same for every player.
function place(c, R, big, type, x, z, s = 1, yaw = 0, { sink = 0, tilt = 0, tint = null, sy = s, y = null } = {}) {
  const id = c.key * 512 + (big ? 0 : 256) + (big ? c.nBig++ : c.nSmall++), p = PROPS[type];
  const t = broken.get(id); if (t !== undefined) { if (performance.now() - t < RESPAWN()) return null; broken.delete(id); }
  const gy = y ?? groundAt(x, z) - sink; tmpM.compose(tmpP.set(x, gy, z), tmpQ.setFromEuler(tmpE.set(tilt, yaw, tilt * .6)), tmpS.set(s, sy, s));
  const it = addItem(type, tmpM, tint); if (!it) return null; it.id = id; c[big ? 'big' : 'small'].push(it);
  if (p.r || p.box) { const o = { id, it, x, z, y: gy, top: gy + p.top * sy, yaw, big, t: p.t * s * s * sy, hurt: 0, s }; if (p.box) { o.hx = p.box[0] * s; o.hz = p.box[1] * s; o.r = Math.hypot(o.hx, o.hz); } else o.r = p.r * s; c.solids.push(o); }
  return it;
}
const clearAt = (x, z, pad) => { if (inland(x, z) < 14 || cityAt(x, z, pad) || roadNear(x, z).dist < ROAD + pad) return false; for (const r of RAMPS) if (Math.abs(r.x - x) < r.R + pad + 9 && Math.abs(r.z - z) < r.R + pad + 9) return false; return true; };

function fillBig(c) {                          // trees, large rocks, buildings, poles, ramps
  const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, R = rng(c.key * 7 + 1), dens = CONFIG.world.scenery, midx = x0 + CHUNK / 2, midz = z0 + CHUNK / 2; c.nBig = 0;
  const inChunk = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK;
  for (const r of RAMPS) if (inChunk(r.x, r.z)) { tmpM.compose(tmpP.set(r.x, r.y, r.z), tmpQ.setFromEuler(tmpE.set(0, r.yaw, 0)), tmpS.set(r.w, r.h, r.l)); const it = addItem(r.type, tmpM); if (it) c.big.push(it);
  }
  if (Math.hypot(midx, midz) > HALF * 1.12) return;
  // city lots: four per block
  for (const t of CITIES) {
    const [mx, mz] = toCity(t, midx, midz); if (Math.max(Math.abs(mx), Math.abs(mz)) > t.S + 60) continue; const h = t.n / 2;
    for (let bx = Math.floor((mx - 58) / BLOCK); bx <= Math.floor((mx + 58) / BLOCK); bx++) for (let bz = Math.floor((mz - 58) / BLOCK); bz <= Math.floor((mz + 58) / BLOCK); bz++) {
      if (bx < -h || bx >= h || bz < -h || bz >= h) continue; const arena = t.style === 'towers' && bx >= -1 && bx < 1 && bz >= -1 && bz < 1; if (arena) continue;
      const park = hash(bx * 31 + bz, 600 + t.n) < .12, centre = Math.max(Math.abs(bx + .5), Math.abs(bz + .5)) / h;
      for (let k = 0; k < 4; k++) {
        const lx = (bx + .5) * BLOCK + (k & 1 ? 9.6 : -9.6), lz = (bz + .5) * BLOCK + (k & 2 ? 9.6 : -9.6), [x, z] = fromCity(t, lx, lz); if (!inChunk(x, z)) continue;
        const a = hash(bx * 97 + k, bz * 89 + t.n * 7), b = hash(bx * 53 + k * 11, bz * 61 + 5), face = t.yaw + (a < .5 ? (k & 2 ? 0 : Math.PI) : (k & 1 ? Math.PI / 2 : -Math.PI / 2)), tint = pick(TINTS[t.style], b);
        if (park) { place(c, R, true, t.style === 'adobe' || t.style === 'pastel' ? 'palm' : t.style === 'cabins' ? 'pine' : 'tree', x, z, 1 + b * .4, a * TAU, { tint: t.style === 'cabins' ? pick(TINTS.pine, b) : pick(TINTS.tree, b) }); continue; }
        if (a > .9) continue;                                                  // an empty yard
        if (t.style === 'towers') { const f = centre < .55 ? (b < .6 ? 'tower' : 'flats') : centre < .8 ? (b < .55 ? 'flats' : 'shop') : (b < .5 ? 'shop' : 'house'); place(c, R, true, f, x, z, 1, face, { tint, sy: f === 'tower' ? .75 + b * .7 : 1 }); }
        else if (t.style === 'pastel') place(c, R, true, b < .18 ? 'flats' : b < .45 ? 'shop' : 'house', x, z, 1, face, { tint, sy: b < .18 ? .7 : 1 });
        else if (t.style === 'shacks') place(c, R, true, b < .16 ? 'tank' : b < .8 ? 'shack' : 'adobe', x, z, b < .8 && b >= .16 ? 1.25 : 1, face - Math.PI / 2 * (b < .8 ? 1 : 0), { tint });
        else if (t.style === 'cabins') place(c, R, true, b < .1 ? 'tank' : 'cabin', x, z, 1, face, { tint });
        else place(c, R, true, b < .12 ? 'tank' : 'adobe', x, z, .9 + b * .25, face, { tint });
      }
    }
  }
  // countryside
  const bio = weigh(midx, midz), n = k => Math.floor(k * dens + R());
  const scatter = (count, type, pad, f) => { for (let i = n(count); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = R(), a = R() * TAU; if (clearAt(x, z, pad)) f(x, z, q, a); } };
  const rockTint = q => pick(TINTS.rock[bio] || TINTS.rockD, q);
  scatter([1.2, .8, 3, .8, 2.4, .15][bio], 'crag', 4, (x, z, q, a) => place(c, R, true, 'crag', x, z, .8 + q * q * 2, a, { sink: .2, tint: rockTint(a / TAU) }));
  if (bio === GREEN) { const wood = noise(midx / 190, midz / 190); scatter(wood > .52 ? 9 : 2, 'pine', 4, (x, z, q, a) => q < .35 ? place(c, R, true, 'tree', x, z, .9 + q, a, { tint: pick(TINTS.tree, a / TAU) }) : place(c, R, true, 'pine', x, z, .8 + q * .6, a, { tint: pick(TINTS.pine, a / TAU) })); }
  if (bio === SNOW) scatter(noise(midx / 170, midz / 170) > .45 ? 7 : 2, 'pine', 4, (x, z, q, a) => place(c, R, true, 'pine', x, z, .8 + q * .7, a, { tint: pick(TINTS.pineSnow, a / TAU) }));
  if (bio === PLAINS) scatter(2.6, 'palm', 4, (x, z, q, a) => place(c, R, true, 'palm', x, z, .85 + q * .5, a));
  if (bio === DUNES || bio === CANYON || bio === PLAINS) scatter(bio === CANYON ? 2.2 : 1.3, 'cactus', 4, (x, z, q, a) => place(c, R, true, 'cactus', x, z, .8 + q * .8, a, { sink: .15 }));
  const d = inland(midx, midz);
  if (d > 14 && d < 90) for (let i = n(2.5); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z), s = R(); if (q > 16 && q < 60 && clearAt(x, z, 4)) place(c, R, true, 'palm', x, z, .85 + s * .45, s * TAU * 3); }
  if (d > 90 && R() < .10 * dens) { const x = midx + (R() - .5) * 40, z = midz + (R() - .5) * 40, a = R() * TAU; if (clearAt(x, z, 12)) { if (bio === GREEN) { place(c, R, true, 'cabin', x, z, 1.1, a, { tint: TINTS.cabins[0] }); if (clearAt(x + 11, z, 5)) place(c, R, true, 'silo', x + 11, z, 1, a); } else if (bio === SNOW) place(c, R, true, 'cabin', x, z, 1, a, { tint: pick(TINTS.cabins, R()) }); else if (bio !== SALT) place(c, R, true, 'shack', x, z, 1, a); } }
  // utility poles along the highways, with sagging wires to the next pole
  const A = c.wire.geometry.attributes.position; A.array.fill(0); c.q = 0;
  const L = roadGrid.get(rkey(Math.floor(midx / RCELL), Math.floor(midz / RCELL))), segs = new Set(); for (const [ox, oz] of [[0, 0], [CHUNK, 0], [0, CHUNK], [CHUNK, CHUNK]]) for (const s of roadGrid.get(rkey(Math.floor((x0 + ox) / RCELL), Math.floor((z0 + oz) / RCELL))) || []) segs.add(s); for (const s of L || []) segs.add(s);
  const poleAt = (ri, i) => { const road = ROADS[ri], P = road.pts, m = P.length; if (road.closed) i = (i + m) % m; if (i < 0 || i >= m || hash(ri * 50 + Math.floor(i / 14), 77) > .68) return null; const p = P[i], q = P[road.closed ? (i + 1) % m : Math.min(i + 1, m - 1)], o = P[road.closed ? (i + m - 1) % m : Math.max(i - 1, 0)], yaw = Math.atan2(q.x - o.x, q.z - o.z), x = p.x + Math.cos(yaw) * 10.5, z = p.z - Math.sin(yaw) * 10.5; return cityAt(x, z, 6) || inland(x, z) < 12 ? null : { x, z, yaw, y: groundAt(x, z) + 7.25 }; };
  for (const s of [...segs].sort((a, b) => a.ri - b.ri || a.i - b.i)) if (s.i % 2 === 0) { const a = poleAt(s.ri, s.i); if (!a || !inChunk(a.x, a.z)) continue; if (!place(c, R, true, 'pole', a.x, a.z, 1, a.yaw)) continue; const b = poleAt(s.ri, s.i + 2); if (b) for (const o of [-1.1, 1.1]) addWire(c, a.x + Math.cos(a.yaw) * o, a.y, a.z - Math.sin(a.yaw) * o, b.x + Math.cos(b.yaw) * o, b.y, b.z - Math.sin(b.yaw) * o, 1.3, 8); }
  A.needsUpdate = true;
}
function addWire(c, ax, ay, az, bx, by, bz, sag, seg) {
  const A = c.wire.geometry.attributes.position.array, x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, from = c.q; if (from + seg * 6 > A.length) return;
  for (let s = 0; s < seg; s++) for (const e of [s, s + 1]) { const t = e / seg; A[c.q++] = lerp(ax, bx, t) - x0; A[c.q++] = lerp(ay, by, t) - sag * 4 * t * (1 - t); A[c.q++] = lerp(az, bz, t) - z0; }
  c.wires.push({ ax, az, bx, bz, from, to: c.q });
}
function cutWires(x, z) { for (const c of loaded.values()) for (const w of c.wires) if (w.to && (Math.hypot(w.ax - x, w.az - z) < 1.6 || Math.hypot(w.bx - x, w.bz - z) < 1.6)) { c.wire.geometry.attributes.position.array.fill(0, w.from, w.to); c.wire.geometry.attributes.position.needsUpdate = true; w.to = 0; } }

function fillSmall(c) {                        // bushes, small rocks, street furniture, yard junk
  c.detail = true; const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, R = rng(c.key * 13 + 5), dens = CONFIG.world.scenery, midx = x0 + CHUNK / 2, midz = z0 + CHUNK / 2; c.nSmall = 0; const qBefore = c.q;
  if (Math.hypot(midx, midz) > HALF * 1.12) return;
  const inChunk = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK, bio = weigh(midx, midz), rockTint = q => pick(TINTS.rock[bio] || TINTS.rockD, q);
  for (const t of CITIES) {
    const [mx, mz] = toCity(t, midx, midz); if (Math.max(Math.abs(mx), Math.abs(mz)) > t.S + 60) continue; const h = t.n / 2, put = (type, lx, lz, yaw, o) => { const [x, z] = fromCity(t, lx, lz); if (inChunk(x, z)) place(c, R, false, type, x, z, 1, yaw + t.yaw, o); };
    const onRamp = (lx, lz) => { const [x, z] = fromCity(t, lx, lz); return RAMPS.some(r => Math.hypot(r.x - x, r.z - z) < r.R + 3); };
    for (let i = Math.floor((mx - 58) / BLOCK); i <= Math.ceil((mx + 58) / BLOCK); i++) for (let j = Math.floor((mz - 58) / BLOCK); j <= Math.ceil((mz + 58) / BLOCK); j++) {
      if (i < -h || i > h || j < -h || j > h) continue; const gx = i * BLOCK, gz = j * BLOCK, q = k => hash(i * 71 + k * 13, j * 67 + t.n * 3 + k), arena = t.style === 'towers' && Math.abs(i) < 2 && Math.abs(j) < 2;
      put('lamp', gx + 7.3, gz + 7.3, Math.PI * .75); if (q(1) < .5) put('lamp', gx - 7.3, gz + BLOCK / 2, 0);
      if (q(2) < .5) put('hydrant', gx - 7.2, gz + 12, 0); if (q(3) < .45) put('bench', gx + 7.6, gz + 20, -Math.PI / 2); if (q(4) < .3) put('stall', gx + 20 + q(5) * 14, gz + 7.6, 0); if (q(12) < .5) put('barrel', gx - 7.5, gz - 14, 0);
      if (!arena) for (let k = 0; k < 2; k++) if (q(6 + k) < .55) { const along = 12 + q(8 + k) * 30, side = k ? 4.6 : -4.6; if (q(10 + k) < .5) { if (!onRamp(gx + side, gz + along) && j < h) put('car', gx + side, gz + along, k ? 0 : Math.PI, { tint: pick(TINTS.cars, q(14 + k)) }); } else if (!onRamp(gx + along, gz + side) && i < h) put('car', gx + along, gz + side, k ? -Math.PI / 2 : Math.PI / 2, { tint: pick(TINTS.cars, q(14 + k)) }); }
    }
    if (t.style === 'towers') for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, r = 48; put(k % 7 === 3 ? 'tyres' : k % 4 ? 'cone' : 'barrel', Math.sin(a) * r, Math.cos(a) * r, a); if (k % 7 === 0) for (const [u, v] of [[0, 0], [1.4, 0], [.7, 1.25]]) put('crate', Math.sin(a + .1) * 24 + u, Math.cos(a + .1) * 24 + v, 0); }
  }
  const scatter = (count, type, pad, f) => { for (let i = Math.floor(count * dens + R()); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = R(), a = R() * TAU; if (clearAt(x, z, pad)) f(x, z, q, a); } };
  const count = (...v) => v[bio];                                              // plains, dunes, canyon, green, snow, salt
  scatter(count(3, 2.5, 5, 2, 3, .4), 'rock', 2, (x, z, q, a) => place(c, R, false, 'rock', x, z, .4 + q * q * 1.3, a, { sink: .08, tint: rockTint(a / TAU) }));
  for (let i = Math.floor(count(1.1, 1.1, .7, 0, 0, .15) * dens + R()); i--;) {  // long thickets of dry scrub
    const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, a = R() * TAU, len = 5 + Math.floor(R() * 7); for (let k = 0; k < len; k++) { const px = x + Math.sin(a) * k * 1.3 + (R() - .5) * 2.2, pz = z + Math.cos(a) * k * 1.3 + (R() - .5) * 2.2, s = .8 + R() * .9, w = R() * TAU; if (inChunk(px, pz) && clearAt(px, pz, 2)) place(c, R, false, 'bush', px, pz, s, w); }
  }
  scatter(count(4, 3, 3, 1, .5, .4), 'bush', 2, (x, z, q, a) => place(c, R, false, 'bush', x, z, .6 + q, a));
  scatter(count(2, 0, 0, 8, 1.5, 0), 'shrub', 2, (x, z, q, a) => place(c, R, false, 'shrub', x, z, .6 + q * .9, a, { tint: pick(bio === SNOW ? TINTS.pineSnow : TINTS.shrub, a / TAU) }));
  scatter(count(.3, .2, .5, .1, 0, .7), 'barrel', 3, (x, z, q, a) => place(c, R, false, 'barrel', x, z, 1, a));
  scatter(count(.2, .1, .1, 1, .2, 0), 'hay', 3, (x, z, q, a) => { for (let k = 0; k < 1 + q * 3; k++) place(c, R, false, 'hay', x + k * 1.7, z + k * .4, 1, a); });
  if (bio === SALT) scatter(1.1, 'crate', 4, (x, z, q, a) => { const m = 2 + Math.floor(q * 4); for (let r = 0; r < 2; r++) for (let k = 0; k < m - r; k++) place(c, R, false, q < .5 ? 'crate' : 'tyres', x + Math.cos(a) * (k + r / 2) * 1.35, z - Math.sin(a) * (k + r / 2) * 1.35, 1, a, { y: groundAt(x, z) + r * 1.18 }); });
  const d = inland(midx, midz);
  if (d > -30 && d < 70) { for (let i = Math.floor(1.2 * dens + R()); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z), s = R(); if (q > 6 && q < 16) place(c, R, false, 'driftwood', x, z, .7 + s * .7, s * TAU * 3); }
    if (R() < .3) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z); if (q > 7 && q < 18) place(c, R, false, 'boat', x, z, 1, R() * TAU, { sink: .1, tilt: .13 }); } }
  if (R() < .32 * dens && bio !== SALT) {                                      // a run of fence with three wires
    let x = midx + (R() - .5) * 40, z = midz + (R() - .5) * 40, prev = null; const a = R() * TAU, m = 6 + Math.floor(R() * 7), bend = (R() - .5) * .12;
    for (let k = 0; k < m; k++) { const w = a + k * bend; x += Math.sin(w) * 4.2; z += Math.cos(w) * 4.2; if (!inChunk(x, z) || !clearAt(x, z, 3)) break; if (!place(c, R, false, 'post', x, z, 1, R() * TAU)) { prev = null; continue; } const y = groundAt(x, z); if (prev) for (const h of [.65, 1, 1.35]) addWire(c, prev[0], prev[1] + h, prev[2], x, y + h, z, .13, 3); prev = [x, y, z]; }
  }
  c.qSmall = qBefore; c.wire.geometry.attributes.position.needsUpdate = true;
  for (let i = 0; i < 6; i++) { const x = x0 + hash(c.key, i) * CHUNK, z = z0 + hash(c.key, i + 9) * CHUNK, q = inland(x, z); if (q > 2 && q < 9) { if (hash(c.key, 50) < .7) Birds.settle(x, z, c.key & 0xffff); break; } }
}
function dropSmall(c) { freeProps(c, 'small'); c.detail = false; if (c.qSmall !== undefined) { c.wire.geometry.attributes.position.array.fill(0, c.qSmall, c.q); c.q = c.qSmall; c.wires = c.wires.filter(w => w.from < c.qSmall); c.wire.geometry.attributes.position.needsUpdate = true; } }

const chunks = []; let RANGE = 5, offsets = [], healAt = 0;
function setRange(n) {                         // how many chunks to draw in each direction
  RANGE = n; offsets = []; for (let x = -n; x <= n; x++) for (let z = -n; z <= n; z++) if (Math.hypot(x, z) <= n + .3) offsets.push([x, z]); offsets.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  while (chunks.length < offsets.length + 12) chunks.push(makeSlot());
  scene.fog.near = n * CHUNK * .34; scene.fog.far = (n - .35) * CHUNK;
}
function updateChunks(all) {
  const hx = Math.floor(truck.x / CHUNK), hz = Math.floor(truck.z / CHUNK); let budget = all ? 1e9 : 1;
  for (const c of chunks) if (c.key !== null) { const far = Math.hypot(c.cx - hx, c.cz - hz); if (far > RANGE + 1.6) { loaded.delete(c.key); freeProps(c, 'big'); dropSmall(c); c.key = null; c.qSmall = undefined; for (const m of [c.sand, c.water, c.wire]) m.visible = false; } else if (c.detail && far > DETAIL + 1.5) dropSmall(c); }
  for (const [ox, oz] of offsets) {            // nearest first, one job per frame so there are no hitches
    const k = ckey(hx + ox, hz + oz); let c = loaded.get(k);
    if (!c) { c = chunks.find(q => q.key === null); if (!c) return; c.qSmall = undefined; buildChunk(c, hx + ox, hz + oz); if (--budget <= 0) break; }
    if (!c.detail && Math.hypot(ox, oz) <= DETAIL + .3) { fillSmall(c); if (--budget <= 0) break; }
  }
  nearRamps = RAMPS.filter(r => Math.abs(r.x - truck.x) < 170 && Math.abs(r.z - truck.z) < 170);
  const now = performance.now(); if (now > healAt) {                            // rebuild smashed things once nobody is close
    healAt = now + 5000; for (const c of loaded.values()) { if (!c.hit || now - c.hit < RESPAWN()) continue; const x = (c.cx + .5) * CHUNK, z = (c.cz + .5) * CHUNK; if ([truck, ...Net.trucks()].some(T => Math.hypot(T.x - x, T.z - z) < 110)) continue; const d = c.detail; c.hit = 0; buildChunk(c, c.cx, c.cz); if (d) fillSmall(c); break; }
  }
}
function placeName(x, z) { const c = cityAt(x, z, 10); if (c) return c.name; const d = inland(x, z); return d < 0 ? 'The sea' : d < 45 ? 'The beach' : BIOMES[weigh(x, z)].name; }

/* ===== 7. SMASHING THINGS, AND BIRDS ====================================================
   Every solid prop has a weight. How hard you must hit it, and how much speed it costs you,
   both come from that weight (see CONFIG.breakables). Light things fly off whole, heavy things
   burst into pieces, and big buildings need several hits.                                    */
const breakSpeed = t => CONFIG.breakables.easy + CONFIG.breakables.tough * Math.sqrt(t);   // m/s needed to break it in one go
const Smash = {
  MAX: 420, mesh: null, p: [], head: 0, flying: [], falling: [],
  init() {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), this.MAX); this.mesh.castShadow = true; this.mesh.frustumCulled = false; for (let i = 0; i < this.MAX; i++) { this.mesh.setMatrixAt(i, ZERO); this.mesh.setColorAt(i, WHITE); this.p.push({ life: 0 }); } scene.add(this.mesh);
  },
  piece(x, y, z, vx, vy, vz, size, color) {
    const i = this.head; this.head = (i + 1) % this.MAX; const q = this.p[i], r = () => Math.random();
    Object.assign(q, { x, y, z, vx, vy, vz, a: r() * 6, b: r() * 6, wa: (r() - .5) * 14, wb: (r() - .5) * 14, sx: size * (.5 + r()), sy: size * (.25 + r() * .5), sz: size * (.4 + r() * 1.2), life: 3.5 + r() * 2, age: 0, rest: false }); this.mesh.setColorAt(i, tmpC.set(color)); this.mesh.instanceColor.needsUpdate = true;
  },
  // break one thing. (dx, dz) is the direction of the hit and v its speed
  burst(s, dx, dz, v) {
    if (s.gone) return; s.gone = true; broken.set(s.id, performance.now()); const p = s.it.p, c = loaded.get(Math.floor(s.id / 512)); if (c) { c.hit = performance.now(); const i = c.solids.indexOf(s); if (i >= 0) c.solids.splice(i, 1); }
    const h = s.top - s.y, big = Math.sqrt(s.t), near = Math.hypot(s.x - truck.x, s.z - truck.z) < 160; if (p.name === 'pole' || p.name === 'post') cutWires(s.x, s.z);
    if (p.fly && near) { s.it.flying = true; const k = clamp(1.15 - s.t * .3, .45, 1.1) * CONFIG.breakables.fling; this.flying.push({ it: s.it, x: s.x, y: s.y + .1, z: s.z, vx: dx * v * k + (Math.random() - .5) * 2, vy: 2.5 + v * .22 * k, vz: dz * v * k + (Math.random() - .5) * 2, yaw: s.yaw || 0, tilt: 0, w: (2 + v * .16) * k, ax: dz, az: -dx, s: s.s, h, age: 0, spin: (Math.random() - .5) * 5 * k }); }
    else if (p.box && p.box[0] > 2 && near) { s.it.flying = true; this.falling.push({ it: s.it, s, age: 0 }); }
    else if (s.it.i >= 0) removeItem(s.it);
    if (!near) return; const n = Math.round(clamp((p.fly ? 3 : 7) + big * 8, 3, 60) * (Dust.limit / Dust.MAX * .7 + .3));
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random() * Math.min(s.r, 7), up = Math.random(); this.piece(s.x + Math.sin(a) * r, s.y + .3 + up * h * .8, s.z + Math.cos(a) * r, dx * v * (.2 + Math.random() * .6) + Math.sin(a) * (2 + big), 2 + Math.random() * (4 + big), dz * v * (.2 + Math.random() * .6) + Math.cos(a) * (2 + big), clamp(.22 + big * .16, .2, 1.1) * (p.fly ? .7 : 1), pick(p.bits, Math.random())); }
    if (s.t > .3) for (let i = 0; i < 4 + big * 5; i++) { const a = Math.random() * TAU, r = Math.random() * s.r; Dust.puff(s.x + Math.sin(a) * r, s.y + Math.random() * Math.min(h, 6), s.z + Math.cos(a) * r, Math.sin(a) * 4 + dx * v * .2, 1 + Math.random() * 2, Math.cos(a) * 4 + dz * v * .2, 1.2 + big * .25); }
    Sound.crash(s.t, p, clamp(1 - Math.hypot(s.x - truck.x, s.z - truck.z) / 160, 0, 1));
  },
  remote(id, dx, dz, v) { broken.set(id, performance.now()); const c = loaded.get(Math.floor(id / 512)); const s = c && c.solids.find(q => q.id === id); if (s) this.burst(s, dx, dz, v); else if (c) c.hit = performance.now(); },
  update(dt) {
    this.flying = this.flying.filter(f => {
      f.age += dt; if (f.age > 4 || f.it.i < 0) { if (f.it.i >= 0) removeItem(f.it); return false; }
      f.vy -= 16 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.tilt += f.w * dt; f.yaw += f.spin * dt; const g = groundAt(f.x, f.z) + .15; if (f.y < g) { f.y = g; f.vy = Math.abs(f.vy) * .35; const k = Math.exp(-3 * dt - .1); f.vx *= k; f.vz *= k; f.w *= .8; f.spin *= .8; if (Math.abs(f.vy) < .8) { const rest = Math.round(f.tilt / Math.PI - .5) * Math.PI + Math.PI / 2; f.tilt += (rest - f.tilt) * damp(6, dt); f.w = 0; } }
      const k = f.s * (1 - smooth(3.2, 4, f.age)); tmpQ.setFromAxisAngle(tmpP.set(f.ax, 0, f.az), f.tilt).multiply(flyQ.setFromAxisAngle(UP, f.yaw)); tmpM.compose(tmpP.set(f.x, f.y, f.z), tmpQ, tmpS.setScalar(Math.max(k, .001))); f.it.p.mesh.setMatrixAt(f.it.i, tmpM); f.it.p.mesh.instanceMatrix.needsUpdate = true; return true;
    });
    this.falling = this.falling.filter(f => {   // buildings drop into their own dust
      f.age += dt; const h = f.s.top - f.s.y, k = f.age / clamp(.35 + h * .05, .4, 1.8); if (k >= 1 || f.it.i < 0) { if (f.it.i >= 0) removeItem(f.it); return false; }
      const s = f.s, sh = .25; tmpQ.setFromEuler(tmpE.set((Math.random() - .5) * .04, s.yaw, k * .12)); tmpM.compose(tmpP.set(s.x + (Math.random() - .5) * sh, s.y - k * k * h * 1.05, s.z + (Math.random() - .5) * sh), tmpQ, tmpS.set(s.s, (s.top - s.y) / f.it.p.top, s.s)); f.it.p.mesh.setMatrixAt(f.it.i, tmpM); f.it.p.mesh.instanceMatrix.needsUpdate = true;
      if (Math.random() < dt * 40) { const a = Math.random() * TAU; Dust.puff(s.x + Math.sin(a) * s.r * .8, s.y + .5, s.z + Math.cos(a) * s.r * .8, Math.sin(a) * 6, 1, Math.cos(a) * 6, 2.4); } return true;
    });
    for (let i = 0; i < this.MAX; i++) {
      const q = this.p[i]; if (!q.life) continue; q.age += dt; if (q.age > q.life) { q.life = 0; this.mesh.setMatrixAt(i, ZERO); continue; }
      if (!q.rest) { q.vy -= 18 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.wa * dt; q.b += q.wb * dt; const g = groundAt(q.x, q.z) + q.sy * .5; if (q.y < g) { q.y = g; q.vy = -q.vy * .35; q.vx *= .6; q.vz *= .6; q.wa *= .5; q.wb *= .5; if (Math.abs(q.vy) < .7) q.rest = true; } }
      const k = 1 - smooth(q.life - .8, q.life, q.age); tmpM.compose(tmpP.set(q.x, q.y, q.z), tmpQ.setFromEuler(tmpE.set(q.a, q.b, 0)), tmpS.set(q.sx * k + .001, q.sy * k + .001, q.sz * k + .001)); this.mesh.setMatrixAt(i, tmpM);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  },
};
const ZERO = new M4().makeScale(0, 0, 0), UP = new V3(0, 1, 0), flyQ = new THREE.Quaternion();
