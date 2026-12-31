/* ===== 3. TERRAIN =======================================================================
   A closed island. The ground is a pure function of (x, z), built up in layers:
     1. dunes        six regions of sand with their own shape, blended where they meet
     2. camps        nearly level ground for the sheds
     3. trails       smoothed ribbons that join the camps, cut into the dunes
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
// The whole island is sand. These regions only change its shape and what lies around on it.
const BIOMES = [
  { name: 'Scrub Flats',   x:  0.02, z:  0.00, low: '#f3cb8c', high: '#fae0ac', steep: '#d9a265' },
  { name: 'Great Dunes',   x: -0.62, z: -0.36, low: '#f1c381', high: '#fce5b4', steep: '#d49a58' },
  { name: 'Rust Valley',   x:  0.60, z: -0.34, low: '#ecba7c', high: '#f7d8a4', steep: '#cb8f52' },
  { name: 'Long Dunes',    x:  0.46, z:  0.52, low: '#f2c686', high: '#fbe2b0', steep: '#d69d5c' },
  { name: 'High Sands',    x: -0.44, z:  0.56, low: '#f0c17f', high: '#fde8bc', steep: '#cf9450' },
  { name: 'Bone Flats',    x: -0.02, z: -0.66, low: '#f5d9a8', high: '#fae4bc', steep: '#d9ad74' },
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
  const R = rng(909), want = 150 * CONFIG.world.camps; for (let i = 0, made = 0; i < 4000 && made < want; i++) {
    const x = (R() * 2 - 1) * HALF * .92, z = (R() * 2 - 1) * HALF * .92, sheds = 1 + Math.floor(R() * R() * 3.4), r = 13 + sheds * 6, yaw = R() * TAU, d = inland(x, z); if (d < 45 + r) continue;
    const rd = roadNear(x, z).dist; if (rd < r + 9 || (rd > 70 && R() < .4) || Math.hypot(x - BIOMES[BONE].X, z - BIOMES[BONE].Z) < 260 || CAMPS.some(c => Math.hypot(c.X - x, c.Z - z) < c.r + r + 95)) continue;
    const c = { X: x, Z: z, r, yaw, sheds }; CAMPS.push(c); addCamp(c); made++;
  }
}
function heightFn(x, z) {                      // the finished ground
  const d = inland(x, z); let h = campHeight(x, z, d);
  if (d > 0) { const r = roadNear(x, z); if (r.dist < 40) h = lerp(r.h, h, campAt(x, z, 4) ? 1 : smooth(ROAD + 2, 40, r.dist)); }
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
  // Scrap Arena: four kickers facing the middle and a big table
  const M = CAMPS[0], at = (c, lx, lz, yaw, ...a) => { const [x, z] = fromCamp(c, lx, lz); addRamp(a[0], x, z, yaw + c.yaw, a[1], a[2], a[3]); };
  at(M, 0, 0, 0, 'hump', 12, 26, 2.8);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; at(M, Math.sin(a) * 40, Math.cos(a) * 40, a + Math.PI, 'kick', 8, 10, 2.3); }
  // Bone Flats stunt park
  const sx = BIOMES[BONE].X, sz = BIOMES[BONE].Z;
  for (let i = 0; i < 5; i++) { addRamp('kick', sx - 120 + i * 60, sz - 60, 0, 10, 13 + i * 2.2, 2.4 + i * 0.8); addRamp('hump', sx - 120 + i * 60, sz + 70, 0, 12, 30, 2.4 + (i % 3) * 0.8); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; addRamp('kick', sx + Math.sin(a) * 210, sz + Math.cos(a) * 210, a + Math.PI, 12, 18, 4.2); }
  // and on open ground wherever it is level enough
  const R = rng(4242);
  for (let i = 0, made = 0; i < 2600 && made < 120 * CONFIG.world.ramps; i++) {
    const x = (R() * 2 - 1) * HALF * 0.9, z = (R() * 2 - 1) * HALF * 0.9, yaw = R() * TAU; if (inland(x, z) < 60 || campAt(x, z, 14)) continue;
    const l = 10 + R() * 8, sn = Math.sin(yaw) * l / 2, cs = Math.cos(yaw) * l / 2, a = heightFn(x - sn, z - cs), b = heightFn(x + sn, z + cs), c = heightFn(x + cs, z - sn), d = heightFn(x - cs, z + sn);
    const rd = roadNear(x, z).dist; if (rd < 12 || Math.abs(a - b) > 1.1 || Math.abs(c - d) > 1.4) continue; addRamp('kick', x, z, yaw, 8, l, l * 0.23); made++;
  }
}

// Height of the sea at the shore. The shaders use the same formula (see SWASH).
const K = TAU / 1024;
const shoreS = (x, z) => (x + z) * 0.7;
const swash = (x, z, t) => { const s = shoreS(x, z); return 0.12 * Math.sin(t * 0.62 + s * K * 7) + 0.05 * Math.sin(t * 1.03 - s * K * 19); };

/* ===== 4. GROUND AND OCEAN MATERIALS ================================================
   Cel shading: light falls in flat steps instead of a smooth gradient, shadows are solid,
   and everything standing on the sand gets an ink outline (see INK further down).      */
const uTime = { value: 0 };
const GLSL_NOISE = `
  float h21(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x), f.y); }`;
const SWASH = `float swash(float s,float t){ return .12*sin(t*.62+s*${(K * 7).toFixed(8)})+.05*sin(t*1.03-s*${(K * 19).toFixed(8)}); }`;
// Replaces the usual smooth light falloff with steps. soft = width of the blend between two steps
const cel = soft => `vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection){ float d = dot(normal, lightDirection);
  return vec3(.04 + .26*smoothstep(-${soft}, ${soft}, d-.06) + .31*smoothstep(-${soft}, ${soft}, d-.30) + .24*smoothstep(-${soft}, ${soft}, d-.62)); }`;

const sandMat = new THREE.MeshToonMaterial({ vertexColors: true });
sandMat.onBeforeCompile = sh => {
  sh.uniforms.uTime = uTime;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
    attribute vec4 aInfo; varying vec4 vInfo; varying vec3 vWp;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    vInfo = aInfo; vWp = (modelMatrix*vec4(position,1.)).xyz;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.028')).replace('#include <common>', `#include <common>
    uniform float uTime; varying vec4 vInfo; varying vec3 vWp; ${GLSL_NOISE} ${SWASH}
    float line(float x, float w){ float f = fwidth(x); return (1.-smoothstep(w-f, w+f, abs(x)))*(1.-smoothstep(.5, 1.6, f/w*.5)); }
    // a bundle of old, broken, parallel wheel marks running in direction a
    float marks(vec2 p, float a, float s){
      vec2 d = vec2(sin(a), cos(a)); float l = dot(p, d), u = dot(p, vec2(d.y, -d.x)) + 11.*sin(l*.014 + s) + s*31.;
      float here = smoothstep(.62, .70, vn(vec2(u*.05, l*.011) + s*17.)), id = floor(u/1.55), q = fract(u/1.55) - .5;
      float broken = smoothstep(.36, .50, vn(vec2(l*.055 + id*7.3, id*3.1 + s)));
      return here*broken*line(q*1.55, .028 + .03*h21(vec2(id, s)));
    }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    { // vInfo = (distance inland, signed and plain distance to the trail, sand ripples)
      vec2 P = vWp.xz; float n = vn(P*.5), dry = smoothstep(.5, 1., vWp.y);
      vec3 c = diffuseColor.rgb; c *= .97 + .06*vn(P*.09);
      float w = (P.x*1.2 + P.y*1.5)*1.7 + n*5. + vn(P*.05)*30., fw = fwidth(w), rip = smoothstep(.55, .85, sin(w)*.5+.5);
      c *= 1. - .055*rip*(1.-smoothstep(.5,2.2,fw))*dry*vInfo.w*smoothstep(.35,.6,vn(P*.021));       // patches of wind ripples
      vec3 ink = vec3(.62,.47,.33);
      float m = max(max(marks(P, .62, 1.), marks(P, 2.05, 2.)), marks(P, 1.35, 3.))*dry;
      c *= mix(vec3(1.), ink*1.12, m*.62);
      // the trail: packed, slightly darker sand with ruts worn into it
      float e = vInfo.z + (n-.5)*2.2, hw = 1.-smoothstep(3.4, 5.6, e), y = vInfo.y + (vn(vec2(P.x+P.y, P.x-P.y)*.05)-.5)*1.6;
      c *= mix(vec3(1.), vec3(.90,.84,.76), hw*.75);
      float rut = max(max(line(y-.95, .16), line(y+.95, .16)), max(line(y-2.3, .09), line(y+.35, .07))*.7), wear = smoothstep(.22,.5,vn(P*.12+4.));
      rut = max(rut, max(line(y+2.75, .08), line(y-3.6,.07))*.7); c *= mix(vec3(1.), ink, rut*wear*(1.-smoothstep(4.,6.5,vInfo.z))*.6);
      // grit
      vec2 gp = P*1.3, gi = floor(gp); float gh = h21(gi+3.7), gr = length(fract(gp)-.5-(vec2(h21(gi+1.),h21(gi+2.))-.5)*.6);
      c *= 1. - .30*step(.93, gh)*(1.-smoothstep(.05,.09, gr))*(1.-smoothstep(.05,.14,fwidth(gp.x)))*dry;
      float lvl = swash((P.x+P.y)*.7, uTime), sea = 1. - smoothstep(60., 90., vInfo.x);
      float damp = (1. - smoothstep(.24, .34, vWp.y + (n-.5)*.10))*sea, soaked = (1. - smoothstep(.02, .09, vWp.y - lvl))*sea;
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

const PROPS = {
  // ---- nature ----
  rock: { max: 700, t: 1.3, r: .95, top: 1, bits: ['#b0895f', '#9c7753', '#c39a72'], tint: 1, make: b => b.add(ico(1, 1), '#e8dccb', { s: [1, .72, .9], p: [0, .3, 0], jitter: .32 }) },
  crag: { max: 260, t: 1.8, r: 1.15, top: 1.5, bits: ['#9c7753', '#b0895f'], tint: 1, make: b => b.add(ico(1, 1), '#e2d5c4', { s: [1.1, 1.05, .8], p: [0, .45, 0], jitter: .4, seed: 4 }).add(ico(.55, 1), '#f2e8da', { s: [1, .7, 1], p: [1.15, .15, .3], jitter: .25, seed: 9 }).add(ico(.38, 0), '#e0d2c0', { p: [-.9, .1, .75] }) },
  bush: { max: 900, t: .02, r: .8, top: 1.1, soft: 1, leaf: 1, bits: ['#c39d66', '#a07c4e'], make: b => {        // feathery dry scrub: tufts of thin blades that arch over and droop
    const cs = ['#c8a26b', '#a98253', '#dcbb84', '#8f6b45', '#b98f5c'], R = rng(77);
    for (let k = 0; k < 11; k++) { const ta = R() * TAU, tr = Math.sqrt(R()) * .75, ox = Math.cos(ta) * tr, oz = Math.sin(ta) * tr, th = .75 + R() * .75;
      for (let i = 0; i < 15; i++) { const a = R() * TAU, out = .15 + R() * .75, h = th * (.6 + R() * .5), w = .035 + R() * .03, c = cs[Math.floor(R() * 5)], dx = Math.cos(a), dz = Math.sin(a), px = -dz * w, pz = dx * w, m = [ox + dx * out * .45, h, oz + dz * out * .45], e = [ox + dx * out * 1.25, h * (.45 + R() * .4), oz + dz * out * 1.25];
        b.tri([ox - px, -.05, oz - pz], [ox + px, -.05, oz + pz], m, cs[3]).tri([m[0] - px, m[1], m[2] - pz], [m[0] + px, m[1], m[2] + pz], e, c).tri([ox + dx * out * .2 - px * 1.4, h * .5, oz + dz * out * .2 - pz * 1.4], [ox + dx * out * .2 + px * 1.4, h * .5, oz + dz * out * .2 + pz * 1.4], m, c); } } } },
  tumble: { max: 200, t: .015, r: .5, top: 1, fly: 1, leaf: 1, bits: ['#a98253'], make: b => { const R = rng(5), cs = ['#a98253', '#8f6b45', '#c39d66']; for (let i = 0; i < 90; i++) { const p = () => { const a = R() * TAU, u = R() * 2 - 1, s = Math.sqrt(1 - u * u); return new V3(Math.cos(a) * s, u, Math.sin(a) * s).multiplyScalar(.42 + R() * .1); }, A = p(), B = p().lerp(A, .45), w = .022; b.tri([A.x, A.y + .45, A.z], [B.x, B.y + .45, B.z], [B.x + w, B.y + .45 + w, B.z + w], cs[i % 3]); } } },
  deadtree: { max: 260, t: .5, r: .35, top: 5, fly: 1, bits: ['#6b4a38', '#8a6a52'], make: b => { const R = rng(31), grow = (a, d, l, w, k) => { const e = [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l]; b.beam(a, e, w, k ? '#6f5140' : '#5d4334', { ink: w > .05 }); if (w < .045) return; const n = k ? 2 : 3; for (let i = 0; i < n; i++) { const v = new V3(d[0] + (R() - .5) * 1.5, d[1] + (R() - .35) * .9, d[2] + (R() - .5) * 1.5).normalize(); grow(e, [v.x, v.y, v.z], l * (.62 + R() * .2), w * .6, k + 1); } }; grow([0, -.3, 0], [.08, 1, .05], 2, .26, 0); } },
  cactus: { max: 200, t: .35, r: .42, top: 3.3, fly: 1, bits: ['#6d7f52', '#7d8d5e'], make: b => { const g = '#7f8a55', g2 = '#8f9a63'; b.cyl(.27, .32, 3.2, 8, g, { p: [0, 1.6, 0], shade: .3 }).add(ico(.27, 0), g2, { p: [0, 3.2, 0] })
    .cyl(.17, .17, .8, 6, g2, { p: [.5, 1.6, 0], r: [0, 0, Math.PI / 2] }).cyl(.17, .19, 1.1, 6, g2, { p: [.85, 2.1, 0] }).add(ico(.17, 0), g, { p: [.85, 2.65, 0] })
    .cyl(.15, .15, .7, 6, g2, { p: [-.45, 1.15, 0], r: [0, 0, Math.PI / 2] }).cyl(.15, .17, .8, 6, g2, { p: [-.75, 1.5, 0] }).add(ico(.15, 0), g, { p: [-.75, 1.9, 0] }); } },
  driftwood: { max: 140, t: .15, r: .8, top: .6, fly: 1, bits: [GREY_WOOD], make: b => b.cyl(.12, .2, 3, 6, '#b7a388', { p: [0, .12, 0], r: [0, 0, Math.PI / 2 - .05] }).cyl(.05, .1, 1.2, 5, '#a8957b', { p: [.5, .4, .2], r: [.6, 0, .7] }) },
  ribs: { max: 60, t: .6, r: 1.8, top: 2.4, bits: [BONEC, '#d9c8a4'], make: b => { for (let i = 0; i < 6; i++) { const z = -2.2 + i * .85, s = 1 - Math.abs(i - 2.2) * .13; for (const k of [1, -1]) if (i !== 4 || k > 0) b.beam([.15 * k, 2.1 * s, z], [1.15 * s * k, 1.75 * s, z + .1], .15, BONEC).beam([1.15 * s * k, 1.75 * s, z + .1], [1.35 * s * k, .75 * s, z + .15], .13, BONEC).beam([1.35 * s * k, .75 * s, z + .15], [1 * s * k, -.3, z + .2], .1, '#dccba8'); b.box(.32, .28, .5, '#e4d5b2', { p: [0, 2.1 * s, z] }); } b.skull(0, .55, 3.4, 1.9, [.5, 0, .15]); } },
  // ---- fences and poles ----
  post: { max: 1100, t: .05, r: .2, top: 1.6, fly: 1, bits: PLANK, make: b => b.taper(.17, 2.1, .16, .7, .8, '#5d4334', { p: [0, .6, 0], r: [.06, 0, .05], shade: .25 }) },
  pole: { max: 160, t: .45, r: .3, top: 7.4, fly: 1, bits: PLANK, make: b => { b.cyl(.12, .19, 8, 7, '#5f4433', { p: [0, 3.6, 0], shade: .3 }).box(2.6, .17, .17, '#5f4433', { p: [0, 7.1, 0], r: [0, 0, .05] }).beam([.75, 7.05, 0], [0, 6.35, 0], .08, WOOD2).beam([-.75, 7.05, 0], [0, 6.35, 0], .08, WOOD2); for (const x of [-1.1, 0, 1.1]) b.cyl(.06, .08, .22, 6, '#cfd6c8', { p: [x, 7.27 + x * .05, 0] }); } },
  spikes: { max: 160, t: .2, r: .9, top: 1.4, bits: [...PLANK, ...RUST_], make: b => { b.beam([-1.5, .55, 0], [1.5, .6, 0], .16, '#6b4a38'); for (let i = 0; i < 5; i++) { const x = -1.2 + i * .6; b.beam([x, -.1, -.6], [x + .1, 1.35, .65], .1, '#7a5641').beam([x + .1, -.1, .6], [x, 1.3, -.6], .1, '#8a6249').add(new THREE.ConeGeometry(.09, .4, 5), STEEL, { p: [x + .11, 1.5, .78], r: [.7, 0, 0] }); } } },
  flag: { max: 90, t: .06, r: .2, top: 4.5, fly: 1, bits: ['#a33a24', '#5d4334'], make: b => { b.cyl(.04, .07, 5, 6, '#5d4334', { p: [0, 2.3, 0] }); for (let i = 0; i < 6; i++) { const a = i / 6, w = .3, y = 4.4 - a * .25 + Math.sin(i * 1.7) * .06, h = 1.05 - a * .55; b.box(w, h, .035, i % 2 ? '#a33a24' : '#b8452b', { p: [.18 + i * w, y, Math.sin(i * 1.3) * .13], r: [0, Math.sin(i * 1.9) * .4, 0], ink: false }); } b.skull(0, 4.95, 0, .55); } },
  // ---- junk ----
  barrel: { max: 420, t: .1, r: .42, top: 1, fly: 1, bits: RUST_, tint: 1, make: b => { b.cyl(.38, .38, 1.1, 11, '#f0dccb', { p: [0, .5, 0], shade: .25 }).cyl(.34, .34, .02, 11, '#5a4238', { p: [0, 1.06, 0], ink: false }); for (const y of [.02, .36, .7, 1.03]) b.cyl(.41, .41, .05, 11, '#d5b9a4', { p: [0, y, 0], ink: false }); b.cyl(.06, .06, .05, 6, BLACK, { p: [.18, 1.08, 0] }); } },
  crate: { max: 260, t: .14, r: .75, top: 1, bits: ['#b08455', WOOD, '#a57a4c'], make: b => { b.box(1.08, 1.08, 1.08, DARKW, { p: [0, .55, 0] }); for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const u = -.42 + i * .28, c = BOARD[(i + (s > 0 ? 2 : 0)) % 5]; b.box(1.2, .25, .07, c, { p: [0, .13 + i * .28, s * .57] }).box(.07, .25, 1.12, c, { p: [s * .57, .13 + i * .28, 0] }); if (s > 0) b.box(.25, .06, 1.2, c, { p: [u, 1.12, 0] }); } b.beam([-.5, .1, .63], [.5, 1, .63], .1, '#a5825f').beam([-.5, .1, -.63], [.5, 1, -.63], .1, '#a5825f'); } },
  tyres: { max: 320, t: .16, r: .6, top: 1.1, fly: 1, bits: ['#38343a'], make: b => { for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(.42, .17, 6, 12), i === 1 ? '#4a4446' : '#353135', { p: [i * .07, .16 + i * .32, i === 2 ? .06 : 0], r: [Math.PI / 2 + (i - 1) * .05, 0, 0] }); } },
  scrap: { max: 220, t: .8, r: 1.3, top: 1.3, bits: [...RUST_, STEEL], make: b => { const R = rng(12); b.add(ico(1.35, 1), '#7a5236', { p: [0, -.25, 0], s: [1.1, .7, 1], jitter: .4 }); for (let i = 0; i < 26; i++) { const a = R() * TAU, r = R() * 1.3, y = .75 - r * .5 + R() * .2, c = R() < .3 ? STEEL : RUST_[i % 4], o = { p: [Math.cos(a) * r, y, Math.sin(a) * r], r: [R() * 3, R() * 3, R() * 3] }; i % 4 === 0 ? b.cyl(.05, .05, 1.4 + R(), 5, c, o) : i % 4 === 1 ? b.box(.9 + R() * .5, .05, .6, c, o) : i % 4 === 2 ? b.add(new THREE.TorusGeometry(.34, .13, 5, 9), BLACK, o) : b.box(.4, .3, .35, c, o); } } },
  sheet: { max: 200, t: .06, r: .6, top: .9, fly: 1, bits: RUST_, make: b => { const g = new Builder(); g.tin(-.9, .9, -.8, 0, .8, 0, { seed: 9, cols: RUSTY }); b.merge(g, { p: [0, .35, 0], r: [.5, .3, .12] }); } },
  sign: { max: 90, t: .08, r: .25, top: 2.2, fly: 1, bits: PLANK, make: b => b.cyl(.06, .09, 2.8, 5, WOOD2, { p: [0, 1, 0], r: [.04, 0, .05] }).box(1.6, .42, .08, '#c9a578', { p: [.15, 1.95, 0], r: [0, 0, .09] }).box(1.25, .34, .08, '#a5825f', { p: [-.15, 1.42, .02], r: [0, 0, -.12] }).box(.9, .07, .1, '#8e2f1e', { p: [.1, 1.98, .02], r: [0, 0, .09], ink: false }).box(.7, .07, .1, '#8e2f1e', { p: [-.15, 1.43, .04], r: [0, 0, -.12], ink: false }) },
  boat: { max: 60, t: .5, r: 1.6, top: 1, fly: 1, bits: ['#b7a388', '#7a5641'], make: b => { for (let i = 0; i < 4; i++) for (const k of [1, -1]) b.beam([k * (.45 + i * .13), .1 + i * .2, -1.7], [k * (.5 + i * .16), .1 + i * .2, .5], .19, BOARD[i], {}).beam([k * (.5 + i * .16), .1 + i * .2, .5], [k * .06, .25 + i * .22, 2.2], .18, BOARD[i + 1]); b.box(1.1, .1, 3.2, DARKW, { p: [0, .12, -.2] }).box(1.8, .08, .3, WOOD, { p: [0, .72, -.6] }).box(1.1, .85, .12, BOARD[1], { p: [0, .4, -1.72] }); } },
  // ---- wrecks ----
  wreck: { max: 240, t: 1.1, box: [1, 2.1], top: 1.4, fly: 1, bits: [...RUST_, BLACK], tint: 1, make: b => { b.taper(1.8, .55, 4.2, .96, .98, '#ffffff', { p: [0, .5, 0], shade: .4 }).box(1.5, .1, 1.9, DARKW, { p: [0, .8, -.15], ink: false }).box(1.5, .5, .9, DARKW, { p: [0, .62, 1.42] }).box(.7, .38, .7, STEEL, { p: [.05, .72, 1.4] }).box(1.62, .06, 1.15, '#f0d8c8', { p: [.12, 1.12, 1.62], r: [-.5, .06, .04] }).box(1.35, .07, 1.45, '#ffffff', { p: [0, 1.42, -.2], r: [.03, 0, .02] });
    for (const x of [.72, -.72]) b.beam([x * 1.1, .75, .85], [x * .88, 1.4, .45], .09, '#e8c8b4').beam([x * 1.1, .75, -1.25], [x * .88, 1.4, -.85], .1, '#e8c8b4').beam([x * 1.12, .75, -.2], [x * .9, 1.4, -.2], .08, '#e8c8b4'); b.box(1.9, .16, .14, '#c9a08a', { p: [0, .45, 2.12], r: [0, 0, .06] }).box(1.85, .16, .14, '#c9a08a', { p: [0, .5, -2.12] }).box(.5, .5, .5, '#7a5a48', { p: [.4, .95, -.6] });
    for (const [x, z] of [[.86, 1.3], [-.86, -1.3]]) b.cyl(.3, .3, .2, 10, '#4a3a34', { p: [x, .25, z], r: [0, 0, Math.PI / 2] }); b.add(new THREE.TorusGeometry(.33, .13, 6, 11), BLACK, { p: [-.98, .12, 1.5], r: [Math.PI / 2 - .2, 0, 0] }); } },
  bus: { max: 40, t: 5, box: [1.35, 4.9], top: 3, bits: [...RUST_, '#c9953a', DARKW], tint: 1, make: b => { b.box(2.4, .95, 9.4, '#ffffff', { p: [0, .75, 0], shade: .4 }).box(2.2, 1, 9.1, DARKW, { p: [0, 1.6, 0], ink: false }).taper(2.45, .32, 9.4, .82, .98, '#ffffff', { p: [0, 2.35, 0] }); for (let i = 0; i < 9; i++) for (const x of [1.18, -1.18]) if (i !== 5) b.box(.09, 1.05, .16, '#f0dcc8', { p: [x, 1.7, -4.5 + i * 1.12] }); for (let i = 0; i < 4; i++) b.box(.08, .75, .95, RUST_[i], { p: [i % 2 ? 1.22 : -1.22, 1.68, -3.3 + i * 2.2], r: [.06 * (i - 1), 0, 0] }); b.box(1.9, .6, .8, '#e8cdb8', { p: [0, .75, 4.95] }).box(2.3, .16, .2, STEEL, { p: [0, .4, 5.35], r: [0, 0, .07] }); for (const z of [-3, 3]) for (const x of [1.1, -1.1]) if (x > 0 || z > 0) b.cyl(.48, .48, .3, 12, BLACK, { p: [x, .25, z], r: [0, 0, Math.PI / 2 + .1] }); b.box(1.5, .5, 1.6, '#8a6249', { p: [.1, 2.75, -1.5] }).cyl(.3, .3, 1.3, 9, '#a5552c', { p: [-.3, 2.8, 1], r: [Math.PI / 2, 0, .2] }); } },
  tanker: { max: 30, t: 7, box: [1.5, 4], top: 3.2, bits: [...RUST_, STEEL], make: b => { b.cyl(1.4, 1.4, 7.4, 14, '#b06a3c', { p: [0, 1.7, 0], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 6; i++) b.cyl(1.45, 1.45, .12, 14, i % 2 ? '#8a4526' : '#96603c', { p: [0, 1.7, -3.5 + i * 1.4], r: [Math.PI / 2, 0, 0], ink: false }); b.cyl(.4, .45, .4, 10, '#8a4526', { p: [0, 3.15, .5] }).box(.8, .12, 6.6, '#7f4628', { p: [0, 3.05, 0] }).box(1.8, .3, 7.4, '#4a3a34', { p: [0, .35, 0] }); for (const z of [-2.6, -1.6]) for (const x of [1.1, -1.1]) b.cyl(.48, .48, .34, 12, BLACK, { p: [x, .3, z], r: [0, 0, Math.PI / 2] }); for (let i = 0; i < 6; i++) b.box(.07, .07, .6, STEEL, { p: [1.42, .8 + i * .4, 3], ink: false }); } },
  // ---- buildings ----
  tank: { max: 60, t: 3, r: 1.7, top: 9.5, bits: PLANK, make: b => { for (const x of [-1.25, 1.25]) for (const z of [-1.25, 1.25]) b.beam([x * 1.15, -.4, z * 1.15], [x, 6.1, z], .24, '#5f4433'); for (let i = 0; i < 2; i++) for (const s of [1, -1]) { const y = .6 + i * 2.7; b.beam([-1.35, y, 1.35 * s], [1.3, y + 2.5, 1.3 * s], .1, WOOD2).beam([1.35 * s, y, 1.35], [1.3 * s, y + 2.5, -1.3], .1, WOOD2); } for (let i = 0; i < 9; i++) b.box(.36, .1, 3.4, BOARD[i % 5], { p: [-1.52 + i * .38, 6.15, 0] });
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; b.box(.5, 2.6 + (i % 3) * .06, .1, BOARD[(i * 2) % 5], { p: [Math.sin(a) * 1.5, 7.5, Math.cos(a) * 1.5], r: [0, a, 0], shade: .2 }); } for (const y of [6.7, 7.5, 8.3]) b.cyl(1.6, 1.6, .08, 18, '#6f3a24', { p: [0, y, 0], ink: false }); b.add(new THREE.ConeGeometry(1.85, 1, 10), '#b3936f', { p: [0, 9.35, 0] }); for (let i = 0; i < 12; i++) b.box(.5, .06, .06, WOOD, { p: [0, .3 + i * .5, 1.45 - i * .012], ink: false }); b.beam([.27, 0, 1.47], [.27, 6.1, 1.32], .06, WOOD).beam([-.27, 0, 1.47], [-.27, 6.1, 1.32], .06, WOOD); } },
  windpump: { max: 50, t: .9, r: 1, top: 9, fly: 1, bits: [STEEL, ...RUST_], make: b => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.beam([x, -.3, z], [x * .14, 8, z * .14], .12, '#7a5641'); for (let i = 0; i < 4; i++) { const y = i * 1.9, a = 1 - y / 9.2, c = 1 - (y + 1.9) / 9.2; for (const s of [1, -1]) b.beam([-a, y, a * s], [c, y + 1.9, c * s], .06, WOOD2).beam([a * s, y, a], [c * s, y + 1.9, -c], .06, WOOD2); } b.cyl(.16, .16, .8, 8, STEEL, { p: [0, 8.2, .2], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 12; i++) if (i !== 3 && i !== 8) { const a = i / 12 * TAU; b.taper(.24, 1.45, .04, 2, 1, i % 3 ? '#c9b496' : '#a5552c', { p: [Math.sin(a) * 1.02, 8.2 + Math.cos(a) * 1.02, .62], r: [0, .35, -a] }); } b.box(.05, .1, 1.7, STEEL, { p: [0, 8.2, -1] }).box(.05, .9, 1.1, '#b06a3c', { p: [0, 8.25, -2.1] }); } },
  watch: { max: 50, t: 2.2, r: 1.6, top: 6.8, bits: [...PLANK, '#b06a3c'], make: b => { for (const x of [-1.3, 1.3]) for (const z of [-1.3, 1.3]) b.beam([x * 1.2, -.4, z * 1.2], [x, 6.4, z], .2, '#5f4433'); b.beam([-1.5, .4, 1.5], [1.4, 3.6, 1.4], .1, WOOD2).beam([1.5, .4, -1.5], [-1.4, 3.6, -1.4], .1, WOOD2).beam([1.5, .4, 1.5], [1.4, 3.6, -1.4], .1, WOOD2); for (let i = 0; i < 9; i++) b.box(.33, .1, 3.2, BOARD[i % 5], { p: [-1.42 + i * .355, 3.9, 0] }); b.boards(-1.4, 1.4, 1.4, 1.4, 1.1, 1.1, { y: 4.1, seed: 3 }).boards(-1.4, -1.4, 1.4, -1.4, 1.1, 1, { y: 4.1, seed: 4 }).boards(1.4, 1.4, 1.4, -1.4, 1, 1.1, { y: 4.1, seed: 5 }).tin(-1.9, 1.9, -1.9, 6.3, 1.9, 6.9, { seed: 3, cols: RUSTY }).skull(0, 4.9, 1.55, 1.1); for (let i = 0; i < 8; i++) b.box(.07, .06, .6, WOOD, { p: [-1.62 + i * .03, .3 + i * .5, 0], ink: false }); } },
  // The shed from the reference picture: lean-to roof of corrugated iron, board walls, broken porch
  shed: { max: 170, t: 2.6, box: [2.9, 2.6], top: 3.7, bits: [...PLANK, '#cdb594', '#94705a'], make: b => shedOn(b, 5.4, 4.8, 3.7, 2.55, 11, 0) },
  shedB: { max: 170, t: 3.4, box: [2.4, 3.7], top: 3.5, bits: [...PLANK, '#b06a3c', '#94705a'], make: b => shedOn(b, 4.4, 7, 3.3, 2.4, 23, 1) },
  barn: { max: 90, t: 5.5, box: [3.4, 4.3], top: 6, bits: [...PLANK, '#cdb594', '#6b4a38'], make: b => {       // a gabled barn with half its roof gone
    b.box(6.2, 3, 7.8, DARKW, { p: [0, 1.3, 0], ink: false }); const D = [[2.3, 4.3, 0, 2.6]];
    b.boards(-3.3, 4.1, 3.3, 4.1, 3.2, 3.2, { seed: 41, holes: D, gone: .05 }).boards(3.3, -4.1, -3.3, -4.1, 3.2, 3.2, { seed: 42, gone: .12 }).boards(3.3, 4.1, 3.3, -4.1, 3.2, 3.2, { seed: 43, holes: [[2, 3.1, 1.2, 2.2], [5.2, 6.3, 1.2, 2.2]] }).boards(-3.3, -4.1, -3.3, 4.1, 3.2, 3.2, { seed: 44, gone: .14 });
    for (const z of [4.1, -4.1]) for (let i = 0; i < 20; i++) { const x = -3.1 + i * .33, h = 2.2 * (1 - Math.abs(x) / 3.5); if (h > .15 && (i * 7) % 11 !== 3) b.box(.29, h, .07, BOARD[(i * 3) % 5], { p: [x, 3.15 + h / 2, z] }); }
    for (let i = 0; i < 8; i++) { const z = -4 + i * 1.14; for (const s of [1, -1]) b.beam([3.6 * s, 3, z], [0, 5.5, z], .12, '#6b4a38'); } b.beam([0, 5.5, -4.3], [0, 5.5, 4.3], .16, '#6b4a38');
    const roof = (s, seed, gone) => { const g = new Builder(); g.tin(-4.4, 4.4, 0, 2.62, 3.75, 0, { seed, gone, cols: s > 0 ? TIN : RUSTY }); b.merge(g, { p: [0, 3.0, 0], r: [0, s * Math.PI / 2, 0] }); }; roof(1, 5, .12); roof(-1, 8, .34);
    b.box(1, 2.5, .09, '#94705a', { p: [-1.7, 1.2, 4.6], r: [0, -.7, .04] }).beam([-1.2, 3.9, 4.2], [-1.2, 3.9, 5.2], .12, WOOD2).skull(0, 3.7, 4.3, 1.3); } },
  ruin: { max: 90, t: 1.6, box: [2.6, 2.6], top: 2.6, bits: PLANK, make: b => {                            // a shed that has already half fallen down
    b.boards(-2.5, 2.4, 2.5, 2.4, 2.9, 1.5, { seed: 61, gone: .22, holes: [[2.8, 3.8, .9, 1.7]] }).boards(-2.5, -2.4, -2.5, 2.4, 1.2, 2.9, { seed: 62, gone: .25 }).boards(2.5, -2.4, -2.5, -2.4, .9, 1.4, { seed: 63, gone: .35 });
    for (const [x, z, h] of [[-2.5, 2.4, 3.3], [2.5, 2.4, 2.4], [-2.5, -2.4, 2.7], [2.5, -2.4, 1.6]]) b.beam([x, -.3, z], [x * 1.04, h, z], .18, '#5f4433'); b.beam([-2.5, 3.1, 2.4], [1.6, .2, -1.6], .16, '#6b4a38').beam([-2.6, 2.5, -2.4], [2.2, .2, 1.2], .14, '#6b4a38');
    const g = new Builder(); g.tin(-2, 2, -1.8, 0, 1.8, 0, { seed: 66, gone: .2, cols: RUSTY }); b.merge(g, { p: [.6, .95, -.3], r: [.34, .25, -.38] }); const R = rng(9); for (let i = 0; i < 14; i++) b.box(.26, .07, 1.2 + R() * 1.4, BOARD[i % 5], { p: [(R() - .3) * 5.4, .06 + R() * .12, (R() - .5) * 6], r: [R() * .15, R() * 3, R() * .15] }); } },
  outhouse: { max: 90, t: .5, box: [.8, .8], top: 2.6, fly: 1, bits: PLANK, make: b => { b.box(1.2, 2, 1.2, DARKW, { p: [0, 1, 0], ink: false }).boards(-.7, .7, .7, .7, 2.5, 2.5, { seed: 71, holes: [[.35, 1.05, .15, 1.95]] }).boards(.7, .7, .7, -.7, 2.5, 2.1, { seed: 72 }).boards(-.7, -.7, -.7, .7, 2.1, 2.5, { seed: 73 }).boards(.7, -.7, -.7, -.7, 2.1, 2.1, { seed: 74 }).tin(-.95, .95, -.95, 2.15, 1, 2.65, { seed: 7 }).box(.68, 1.85, .07, '#94705a', { p: [.52, 1.05, .98], r: [0, 1.1, .03] }); } },
  // ---- ramps, knocked together from planks and sheet iron ----
  kick: { max: 90, t: 1e9, make: b => { const f = t => Math.pow(t, 1.5), n = 9; for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, ya = f(a), yc = f(c), q = (x, t, y) => [x, y, t - .5], quad = (A, B, C, D, col) => b.tri(A, B, C, col).tri(A, C, D, col); for (let k = 0; k < 5; k++) { const x0 = -.5 + k * .2, x1 = x0 + .192, edge = k === 0 || k === 4; quad(q(x0, a, ya), q(x0, c, yc), q(x1, c, yc), q(x1, a, ya), edge ? (i % 2 ? '#e8b23c' : '#3a2f2a') : (i + k) % 3 ? '#a87a55' : '#8f6347'); } quad(q(-.5, a, ya - .012), q(-.5, c, yc - .012), q(.5, c, yc - .012), q(.5, a, ya - .012), '#3a2a20');
      quad(q(.5, a, -.6), q(.5, a, ya), q(.5, c, yc), q(.5, c, -.6), i % 2 ? '#7a5641' : '#6b4a38'); quad(q(-.5, c, -.6), q(-.5, c, yc), q(-.5, a, ya), q(-.5, a, -.6), i % 2 ? '#7a5641' : '#6b4a38'); } for (let k = 0; k < 6; k++) { const x0 = -.5 + k / 6, x1 = x0 + 1 / 6; b.tri([x0, -.6, .5], [x1, -.6, .5], [x1, 1, .5], k % 2 ? '#8a4526' : '#a5552c').tri([x0, -.6, .5], [x1, 1, .5], [x0, 1, .5], k % 2 ? '#8a4526' : '#a5552c'); } } },
  hump: { max: 30, t: 1e9, make: b => { const n = 16, f = t => smooth(0, .36, t) * (1 - smooth(.64, 1, t)); for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, q = (x, t, y) => [x, y, t - .5], quad = (A, B, C, D, col) => b.tri(A, B, C, col).tri(A, C, D, col); for (let k = 0; k < 6; k++) { const x0 = -.5 + k / 6, x1 = x0 + 1 / 6; quad(q(x0, a, f(a)), q(x0, c, f(c)), q(x1, c, f(c)), q(x1, a, f(a)), k === 0 || k === 5 ? (i % 2 ? '#e8b23c' : '#3a2f2a') : (i + k) % 3 ? '#b06a3c' : '#96583a'); } quad(q(.5, a, -.4), q(.5, a, f(a)), q(.5, c, f(c)), q(.5, c, -.4), '#7a5641'); quad(q(-.5, c, -.4), q(-.5, c, f(c)), q(-.5, a, f(a)), q(-.5, a, -.4), '#7a5641'); } } },
};
function shedOn(b, w, d, hi, lo, seed, kind) {   // w along x, d along z; the roof falls from hi (front, +z) to lo (back)
  const x = w / 2, z = d / 2, H = t => lerp(lo, hi, t);
  b.taper(w - .3, lo - .1, d - .3, 1, 1, DARKW, { p: [0, lo / 2 - .1, 0], ink: false });
  b.boards(-x, z, x, z, hi, hi, { seed, holes: kind ? [[.6, 2.6, 0, 2.3]] : [[.5, 1.6, 0, 2.1], [2.9, 4.2, 1.1, 2.1]] }).boards(x, -z, -x, -z, lo, lo, { seed: seed + 1, gone: .1 }).boards(x, z, x, -z, hi, lo, { seed: seed + 2, gone: .08, holes: [[d * .45, d * .45 + 1.1, 1, 1.9]] }).boards(-x, -z, -x, z, lo, hi, { seed: seed + 3, gone: .1, holes: kind ? [[1, 2, 1, 1.8]] : [] });
  for (const [px, pz, h] of [[-x, z, hi], [x, z, hi], [-x, -z, lo], [x, -z, lo]]) b.beam([px * 1.01, -.4, pz * 1.01], [px * 1.01, h + .05, pz * 1.01], .17, '#5f4433');
  const g = .35, sl = (hi - lo) / d; b.tin(-x - g, x + g, -z - g, lo + .16 - sl * g, z + .55, hi + .16 + sl * .55, { seed: seed + 4, gone: kind ? .1 : .03, cols: kind ? RUSTY : TIN });
  for (const k of [-1, 1]) b.beam([k * (x + g), lo + .06 - sl * g, -z - g], [k * (x + g), hi + .06 + sl * .55, z + .55], .13, '#6b4a38');
  const R = rng(seed);                                                                                       // the porch, with boards missing and sprung
  for (let i = 0; i < 9; i++) if (R() > .2) b.box(.3, .07, 1.7 + R() * .5, BOARD[i % 5], { p: [-x + .4 + i * .37, .22 + R() * .05, z + 1], r: [(R() - .5) * .12, (R() - .5) * .14, (R() - .5) * .1] });
  b.beam([-x + .2, .12, z + 1.7], [-x + 3.5, .1, z + 1.75], .14, '#5f4433').beam([-x + .25, -.3, z + 1.75], [-x + .2, 1.9, z + 1.75], .13, '#5f4433').beam([-x + 3.4, -.3, z + 1.7], [-x + 3.55, 1.2, z + 1.8], .13, '#5f4433').box(1, 2, .08, '#94705a', { p: [-x + .75, 1.05, z + .5], r: [0, -.95, .05] });
  b.skull(kind ? 1.2 : .1, 2.75, z + .13, 1).beam([x + .1, 0, -z * .2], [x + .7, 0.1, z * .8], .09, WOOD).box(.9, 1.3, .06, '#b06a3c', { p: [x + .16, .7, -z * .55], r: [0, Math.PI / 2, .12] });
  if (kind) b.cyl(.13, .13, 1.6, 7, STEEL, { p: [x * .5, hi - .1, -z * .4] }).add(new THREE.ConeGeometry(.26, .22, 7), RUST_[0], { p: [x * .5, hi + .75, -z * .4] }); else b.box(1.4, .1, .5, '#a5825f', { p: [.85, 1.02, z + .25] });
}

// Old wood and rusty iron: streaks and blotches drawn in each object's own space, plus stepped light
const grime = m => { m.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.02')).replace('#include <common>', `#include <common>
    varying vec3 vOb; ${GLSL_NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
    { float far = smoothstep(.02, .12, fwidth(vOb.y)), g = vn(vec2(dot(vOb.xz, vec2(9.,11.)), vOb.y*.9)), k = vn(vec2(dot(vOb.xz, vec2(1.1,-.9)), vOb.y*1.3)+7.);
      diffuseColor.rgb *= mix(.90 + .16*g - .16*smoothstep(.70,.76,g), .97, far); diffuseColor.rgb *= 1. - .13*smoothstep(.60,.64,k); }`);
}; return m; };
const propMat = grime(new THREE.MeshToonMaterial({ vertexColors: true })), leafMat = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide }); leafMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.02')); };
/* INK: outlines are a second copy of each model, pushed outward and drawn inside out, so only its rim shows */
const inkMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { width: { value: CONFIG.effects.ink } }]),
  vertexShader: `attribute vec3 aOut; uniform float width;
    #include <fog_pars_vertex>
    void main(){ mat4 m = modelViewMatrix;
      #ifdef USE_INSTANCING
        m = m*instanceMatrix;
      #endif
      vec4 mvPosition = m*vec4(position, 1.); mvPosition.xyz += normalize(mat3(m)*aOut)*clamp(-mvPosition.z*.0018, .016, .12)*width; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `
    #include <fog_pars_fragment>
    void main(){ gl_FragColor = vec4(.16,.10,.08, 1.);
      #include <fog_fragment>
    }`,
});
const WHITE = new THREE.Color(1, 1, 1), tmpC = new THREE.Color();
for (const [name, p] of Object.entries(PROPS)) {
  const b = new Builder(); p.make(b); p.name = name; p.items = [];
  p.mesh = new THREE.InstancedMesh(b.build(), p.leaf ? leafMat : propMat, p.max); p.mesh.count = 0; p.mesh.castShadow = p.mesh.receiveShadow = true; p.mesh.frustumCulled = false;
  if (p.tint) for (let i = 0; i < p.max; i++) p.mesh.setColorAt(i, WHITE);
  scene.add(p.mesh); if (b.ipos.length) { p.ink = new THREE.InstancedMesh(b.hull(), inkMat, 1); p.ink.instanceMatrix = p.mesh.instanceMatrix; p.ink.count = 0; p.ink.frustumCulled = false; scene.add(p.ink); }
}
function addItem(type, matrix, tint) {         // returns a handle; its slot can move as others are removed
  const p = PROPS[type], i = p.items.length; if (i >= p.max) return null;
  const it = { p, i, tint }; p.items.push(it); p.mesh.setMatrixAt(i, matrix); if (p.tint) { p.mesh.setColorAt(i, tint || WHITE); p.mesh.instanceColor.needsUpdate = true; }
  p.mesh.count = i + 1; if (p.ink) p.ink.count = i + 1; p.mesh.instanceMatrix.needsUpdate = true; return it;
}
function removeItem(it) {
  const p = it.p, last = p.items.pop(); if (last !== it) { p.items[it.i] = last; const A = p.mesh.instanceMatrix.array; A.copyWithin(it.i * 16, last.i * 16, last.i * 16 + 16); if (p.tint) { const C = p.mesh.instanceColor.array; C.copyWithin(it.i * 3, last.i * 3, last.i * 3 + 3); p.mesh.instanceColor.needsUpdate = true; } last.i = it.i; }
  p.mesh.count = p.items.length; if (p.ink) p.ink.count = p.items.length; p.mesh.instanceMatrix.needsUpdate = true; it.i = -1;
}

/* ===== 6. CHUNKS ========================================================================
   A disc of chunks follows the truck. Buffers are reused as chunks move from one side to the
   other. Big things (sheds, wrecks) appear at full range, small things only nearby.        */
const buf = (n, k) => new THREE.BufferAttribute(new Float32Array(n * k), k);
const gridIx = []; for (let r = 0; r < CELLS; r++) for (let c = 0; c < CELLS; c++) { const a = r * NV + c, b = a + NV; gridIx.push(a, b, a + 1, a + 1, b, b + 1); }
const gridIndex = new THREE.BufferAttribute(new Uint16Array(gridIx), 1);
const wireMat = new THREE.LineBasicMaterial({ color: '#4a3a35' });
const WIRE_MAX = 620, DETAIL = 2;               // wire segments per chunk; chunks around the truck with small props
const SAND = Object.fromEntries(Object.entries({ beach: '#ecc98e', bed: '#d6bd86' }).map(([k, v]) => [k, new THREE.Color(v)]));
const RESPAWN = () => CONFIG.breakables.respawnSeconds * 1000;
const broken = new Map();                      // id -> time it was smashed

function makeSlot() {
  const g = new THREE.BufferGeometry(); g.setIndex(gridIndex);
  for (const [n, k] of [['position', 3], ['color', 3], ['normal', 3], ['aInfo', 4]]) g.setAttribute(n, buf(NV * NV, k));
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
  const P = G.position.array, C = G.color.array, N = G.normal.array, I = G.aInfo.array, WI = c.water.geometry.attributes.aInfo.array; let low = 1e9;
  for (let r = 0, i = 0; r < NV; r++) for (let q = 0; q < NV; q++, i++) {
    const x = x0 + q * DC, z = z0 + r * DC, o = (r + 1) * E + q + 1, h = EH[o], hx = (EH[o + 1] - EH[o - 1]) / (2 * DC), hz = (EH[o + E] - EH[o - E]) / (2 * DC), nl = 1 / Math.hypot(hx, 1, hz), d = inland(x, z);
    c.H[i] = P[i * 3 + 1] = h; low = Math.min(low, h); N[i * 3] = -hx * nl; N[i * 3 + 1] = nl; N[i * 3 + 2] = -hz * nl;
    weigh(x, z); const steep = smooth(0.35, 0.75, Math.hypot(hx, hz)), n = noise(x / 23 + 40, z / 23), k = smooth(24, 120, d), hi = clamp((h - 6) / 22 + (n - .5) * .5, 0, 1); let R = 0, Gr = 0, B = 0;
    for (let b = 0; b < W.length; b++) { const w = W[b]; if (w < .01) continue; const Q = BIOMES[b], H1 = hi; R += w * lerp(lerp(Q.low.r, Q.high.r, H1), Q.steep.r, steep); Gr += w * lerp(lerp(Q.low.g, Q.high.g, H1), Q.steep.g, steep); B += w * lerp(lerp(Q.low.b, Q.high.b, H1), Q.steep.b, steep);  }
    const S = SAND.beach, D = SAND.bed, u = smooth(0, 20, -d);
    C[i * 3] = lerp(lerp(S.r, D.r, u), R, k); C[i * 3 + 1] = lerp(lerp(S.g, D.g, u), Gr, k); C[i * 3 + 2] = lerp(lerp(S.b, D.b, u), B, k);
    const rd = roadNear(x, z); for (const t of campsNear(x, z)) rd.dist += 9 * (1 - smooth(-26, 6, Math.hypot(x - t.X, z - t.Z) - t.r)); I[i * 4] = d; I[i * 4 + 1] = rd.side; I[i * 4 + 2] = rd.dist; I[i * 4 + 3] = 1 - steep;
    WI[i * 2] = d; WI[i * 2 + 1] = h;
  }
  for (const a of Object.values(G)) a.needsUpdate = true; c.water.geometry.attributes.aInfo.needsUpdate = true; c.water.visible = low < 0.35 && inland(x0 + CHUNK / 2, z0 + CHUNK / 2) < 200;
  c.sand.geometry.boundingSphere.center.y = c.H[NV * 8 + 8]; c.wire.geometry.boundingSphere.center.y = c.H[NV * 8 + 8];
  loaded.set(c.key, c); fillBig(c);
}
const TINTS = { rock: ['#b0895f', '#a57b52', '#c39a72', '#94704e'], rust: ['#b06a3c', '#8f5030', '#c4804e', '#a35a34', '#7d6a58', '#8b8f86', '#c9a05a'], bus: ['#c9953a', '#b9572f', '#8f8a78'], barrel: ['#b5532c', '#8f4a2c', '#a39a86', '#4f6a68', '#c08a3a'] };
for (const [k, v] of Object.entries(TINTS)) TINTS[k] = v.map(c => new THREE.Color(c));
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
const clearAt = (x, z, pad) => { if (inland(x, z) < 14 || campAt(x, z, pad) || roadNear(x, z).dist < ROAD + pad) return false; for (const r of RAMPS) if (Math.abs(r.x - x) < r.R + pad + 9 && Math.abs(r.z - z) < r.R + pad + 9) return false; return true; };

/* Camps are laid out once, at start-up, and handed to the chunks that contain them */
const LAID = new Map(), laid = (x, z) => { const k = ckey(Math.floor(x / CHUNK), Math.floor(z / CHUNK)); if (!LAID.has(k)) LAID.set(k, { big: [], small: [], fence: [] }); return LAID.get(k); };
CAMPS.forEach((c, ci) => {
  const R = rng(5000 + ci), taken = [], sheds = ['shed', 'shed', 'shedB', 'shedB', 'barn', 'ruin'];
  const free = (x, z, r) => roadNear(x, z).dist > ROAD + r * .8 && inland(x, z) > 10 && !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + r + 3) && !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + r);
  const put = (big, type, lx, lz, yaw, r, o = {}, s = 1) => { const [x, z] = fromCamp(c, lx, lz); if (r && !free(x, z, r)) return false; if (r) taken.push([x, z, r]); laid(x, z)[big ? 'big' : 'small'].push([type, x, z, s, yaw + c.yaw, o]); return true; };
  const junk = (n, r0, r1) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = lerp(r0, r1, R()), x = Math.sin(a) * r, z = Math.cos(a) * r, q = R(), yaw = R() * TAU; if (q < .2) { const k = 1 + Math.floor(R() * 3); for (let j = 0; j < k; j++) put(0, 'barrel', x + (j % 2) * .95, z + Math.floor(j / 2) * .95 + j * .2, yaw, .4, { tint: pick(TINTS.barrel, R()) }); } else if (q < .34) put(0, 'tyres', x, z, yaw, .7); else if (q < .46) put(0, 'crate', x, z, yaw, .8); else if (q < .58) put(0, 'scrap', x, z, yaw, 1.4, {}, .7 + R() * .6); else if (q < .7) put(0, 'sheet', x, z, yaw, .7); else if (q < .9) put(0, 'bush', x, z, yaw, .7, {}, .7 + R() * .8); else put(0, 'spikes', x, z, yaw, 1.3); } };
  const fence = (pts, gap) => { let prev = null; pts.forEach(([lx, lz]) => { const [x, z] = fromCamp(c, lx, lz); if (R() < gap || !free(x, z, .4)) { prev = null; return; } const p = { x, z, yaw: R() * TAU, to: null }; laid(x, z).fence.push(p); if (prev) prev.to = p; prev = p; }); };
  if (c.kind === 'arena') {
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, r = 61; if (k % 10 === 0 || k % 10 === 1 || k % 10 === 9) continue; const t = k % 5; put(t === 0, t === 0 ? 'wreck' : t === 2 ? 'spikes' : t === 3 ? 'scrap' : 'tyres', Math.sin(a) * r, Math.cos(a) * r, a + (t === 0 ? Math.PI / 2 : 0), 1.2, t === 0 ? { tint: pick(TINTS.rust, R()) } : {}); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; put(1, k % 2 ? 'bus' : 'watch', Math.sin(a) * 72, Math.cos(a) * 72, a + Math.PI / 2 * (k % 2), 4, k % 2 ? { tint: pick(TINTS.bus, R()) } : {}); for (const s of [-.2, .2]) put(0, 'flag', Math.sin(a + s) * 66, Math.cos(a + s) * 66, a, .4); for (const [u, v] of [[0, 0], [1.4, 0], [.7, 1.25]]) put(0, 'crate', Math.sin(a + .75) * 24 + u, Math.cos(a + .75) * 24 + v, 0, 0); }
    put(1, 'shed', -92, 26, Math.PI / 2, 4); put(1, 'shedB', 90, -30, -Math.PI / 2, 4); put(1, 'tank', 86, 34, 0, 3); put(1, 'windpump', -86, -38, .4, 2); junk(26, 50, 98); return;
  }
  const n = c.sheds, big = n >= 5, ring = big ? c.r * .55 : n > 1 ? c.r * .42 : 0; let a0 = R() * TAU;
  for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU + (R() - .5) * .5, r = ring * (.85 + R() * .4), kind = big && i === 0 ? 'barn' : n === 1 ? pick(['shed', 'shed', 'shedB', 'barn', 'ruin'], R()) : pick(sheds, R()), size = kind === 'barn' ? 6 : 4.4;
    const lx = Math.sin(a) * r, lz = Math.cos(a) * r, face = a + Math.PI + (R() - .5) * .6; if (!put(1, kind, lx, lz, face, size, { sink: .05, tilt: (R() - .5) * .035 }, .95 + R() * .2)) continue;
    for (let k = 0; k < 4; k++) { const w = R() * TAU, q = size + .4 + R() * 1.5; put(0, k < 2 ? 'bush' : k === 2 ? 'barrel' : 'crate', lx + Math.sin(w) * q, lz + Math.cos(w) * q, w, .6, k === 2 ? { tint: pick(TINTS.barrel, R()) } : {}, k < 2 ? .8 + R() * .7 : 1); } }
  const extra = (type, r, o) => { for (let t = 0; t < 6; t++) { const a = R() * TAU, q = lerp(c.r * .35, c.r * .95, R()); if (put(1, type, Math.sin(a) * q, Math.cos(a) * q, R() * TAU, r, o)) return; } };
  if (big || R() < .4) extra(R() < .5 ? 'tank' : 'windpump', 2.4); if (big || R() < .3) extra('outhouse', 1.3); if (big) { extra('watch', 2.4); extra('bus', 5, { tint: pick(TINTS.bus, R()), sink: .25, tilt: .04 }); } if (R() < (big ? .8 : .25)) extra('tanker', 4.4, { sink: .3, tilt: .05 });
  for (let i = 0; i < (big ? 4 : 1 + R() * 1.6); i++) extra('wreck', 2.4, { tint: pick(TINTS.rust, R()), sink: R() * .25, tilt: (R() - .5) * .1 });
  junk(big ? 24 : 4 + n * 3, 3, c.r); if (big) for (let i = 0; i < 3; i++) put(0, 'flag', (R() - .5) * c.r * 1.6, (R() - .5) * c.r * 1.6, 0, .4);
  const m = Math.floor(c.r * .92 * TAU / 4.2), skew = R() * TAU, pts = Array.from({ length: m }, (_, i) => { const a = skew + i / m * TAU, sq = c.r * .92 * (1 + .12 * Math.cos(4 * (a - skew)) + (R() - .5) * .03); return [Math.sin(a) * sq, Math.cos(a) * sq]; }); fence(big ? pts : pts.slice(0, Math.floor(m * (.4 + R() * .4))), .05);
  if (R() < .6) put(0, 'sign', Math.sin(skew) * c.r, Math.cos(skew) * c.r, skew, .4);
});

function fillBig(c) {                          // sheds, wrecks, large rocks, poles, ramps
  const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, R = rng(c.key * 7 + 1), dens = CONFIG.world.scenery, midx = x0 + CHUNK / 2, midz = z0 + CHUNK / 2; c.nBig = 0;
  const inChunk = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK;
  for (const r of RAMPS) if (inChunk(r.x, r.z)) { tmpM.compose(tmpP.set(r.x, r.y, r.z), tmpQ.setFromEuler(tmpE.set(0, r.yaw, 0)), tmpS.set(r.w, r.h, r.l)); const it = addItem(r.type, tmpM); if (it) c.big.push(it); }
  const A = c.wire.geometry.attributes.position; A.array.fill(0); c.q = 0; A.needsUpdate = true; if (Math.hypot(midx, midz) > HALF * 1.12) return;
  for (const [type, x, z, s, yaw, o] of LAID.get(c.key)?.big || NONE) place(c, R, true, type, x, z, s, yaw, o);
  // open desert
  const bio = weigh(midx, midz), n = k => Math.floor(k * dens + R()), of = (...v) => v[bio];                 // scrub, dunes, rust, long, high, bone
  const scatter = (count, type, pad, f) => { for (let i = n(count); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = R(), a = R() * TAU; if (clearAt(x, z, pad)) f(x, z, q, a); } };
  scatter(of(.5, .15, .7, .2, .25, .1), 'crag', 4, (x, z, q, a) => place(c, R, true, 'crag', x, z, .8 + q * q * 1.8, a, { sink: .25, tint: pick(TINTS.rock, a / TAU) }));
  scatter(of(.5, .15, .4, .3, .15, .15), 'cactus', 4, (x, z, q, a) => place(c, R, true, 'cactus', x, z, .8 + q * .7, a, { sink: .15 }));
  scatter(of(.45, .15, .4, .4, .15, .1), 'deadtree', 4, (x, z, q, a) => place(c, R, true, 'deadtree', x, z, .75 + q * .7, a));
  scatter(of(.35, .12, 1.5, .2, .1, .25), 'wreck', 4, (x, z, q, a) => place(c, R, true, 'wreck', x, z, 1, a, { sink: q * .5, tilt: (q - .5) * .35, tint: pick(TINTS.rust, a / TAU) }));
  scatter(of(.03, .02, .16, .03, .02, .03), 'bus', 8, (x, z, q, a) => place(c, R, true, q < .7 ? 'bus' : 'tanker', x, z, 1, a, { sink: .3 + q * .8, tilt: (q - .35) * .25, tint: pick(TINTS.bus, a / TAU) }));
  scatter(of(.05, .06, .08, .04, .05, .35), 'ribs', 5, (x, z, q, a) => place(c, R, true, 'ribs', x, z, .8 + q * .9, a, { sink: .2 }));
  scatter(of(.12, .03, .12, .08, .03, .02), 'ruin', 7, (x, z, q, a) => place(c, R, true, q < .55 ? 'ruin' : 'shed', x, z, 1, a, { sink: .1, tilt: (q - .3) * .06 }));
  // utility poles along the trails, with sagging wires to the next pole
  const segs = new Set(); for (const [ox, oz] of [[0, 0], [CHUNK, 0], [0, CHUNK], [CHUNK, CHUNK], [CHUNK / 2, CHUNK / 2]]) for (const s of roadGrid.get(rkey(Math.floor((x0 + ox) / RCELL), Math.floor((z0 + oz) / RCELL))) || []) segs.add(s);
  const poleAt = (ri, i) => { const road = ROADS[ri], P = road.pts, m = P.length; if (road.closed) i = (i + m) % m; if (i < 0 || i >= m || hash(ri * 50 + Math.floor(i / 14), 77) > .62) return null; const p = P[i], q = P[road.closed ? (i + 1) % m : Math.min(i + 1, m - 1)], o = P[road.closed ? (i + m - 1) % m : Math.max(i - 1, 0)], yaw = Math.atan2(q.x - o.x, q.z - o.z), x = p.x + Math.cos(yaw) * 9.5, z = p.z - Math.sin(yaw) * 9.5; return campAt(x, z, 2) || inland(x, z) < 12 ? null : { x, z, yaw, y: groundAt(x, z) + 7.25 }; };
  for (const s of [...segs].sort((a, b) => a.ri - b.ri || a.i - b.i)) if (s.i % 2 === 0) { const a = poleAt(s.ri, s.i); if (!a || !inChunk(a.x, a.z)) continue; if (!place(c, R, true, 'pole', a.x, a.z, 1, a.yaw, { tilt: (hash(s.i, s.ri) - .5) * .09 })) continue; const b = poleAt(s.ri, s.i + 2); if (b) for (const o of [-1.1, 0, 1.1]) addWire(c, a.x + Math.cos(a.yaw) * o, a.y, a.z - Math.sin(a.yaw) * o, b.x + Math.cos(b.yaw) * o, b.y, b.z - Math.sin(b.yaw) * o, 1.5, 10); }
}
function addWire(c, ax, ay, az, bx, by, bz, sag, seg) {
  const A = c.wire.geometry.attributes.position.array, x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, from = c.q; if (from + seg * 6 > A.length) return;
  for (let s = 0; s < seg; s++) for (const e of [s, s + 1]) { const t = e / seg; A[c.q++] = lerp(ax, bx, t) - x0; A[c.q++] = lerp(ay, by, t) - sag * 4 * t * (1 - t); A[c.q++] = lerp(az, bz, t) - z0; }
  c.wires.push({ ax, az, bx, bz, from, to: c.q });
}
function cutWires(x, z) { for (const c of loaded.values()) for (const w of c.wires) if (w.to && (Math.hypot(w.ax - x, w.az - z) < 1.6 || Math.hypot(w.bx - x, w.bz - z) < 1.6)) { c.wire.geometry.attributes.position.array.fill(0, w.from, w.to); c.wire.geometry.attributes.position.needsUpdate = true; w.to = 0; } }

function fillSmall(c) {                        // scrub, small rocks, fences, junk
  c.detail = true; const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, R = rng(c.key * 13 + 5), dens = CONFIG.world.scenery, midx = x0 + CHUNK / 2, midz = z0 + CHUNK / 2; c.nSmall = 0; const qBefore = c.q;
  if (Math.hypot(midx, midz) > HALF * 1.12) return;
  const inChunk = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK, bio = weigh(midx, midz), of = (...v) => v[bio];
  const strand = (a, b) => { for (const h of [.6, .95, 1.3]) addWire(c, a.x, groundAt(a.x, a.z) + h, a.z, b.x, groundAt(b.x, b.z) + h, b.z, .16 + (h * 7 % 1) * .1, 5); };
  const L = LAID.get(c.key); if (L) { for (const [type, x, z, s, yaw, o] of L.small) place(c, R, false, type, x, z, s, yaw, o); for (const p of L.fence) { const it = place(c, R, false, 'post', p.x, p.z, 1, p.yaw, { tilt: (hash(p.x | 0, p.z | 0) - .5) * .2 }); if (it && p.to) strand(p, p.to); } }
  const scatter = (count, type, pad, f) => { for (let i = Math.floor(count * dens + R()); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = R(), a = R() * TAU; if (clearAt(x, z, pad)) f(x, z, q, a); } };
  scatter(of(2.6, 1.2, 3.4, 1.6, 1.4, .5), 'rock', 2, (x, z, q, a) => place(c, R, false, 'rock', x, z, .3 + q * q * 1.2, a, { sink: .08, tint: pick(TINTS.rock, a / TAU) }));
  for (let i = Math.floor(of(1.6, .9, 1.1, 1.4, .8, .15) * dens + R()); i--;) {        // long thickets of dry scrub
    const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, a = R() * TAU, len = 5 + Math.floor(R() * 7); for (let k = 0; k < len; k++) { const px = x + Math.sin(a) * k * 1.3 + (R() - .5) * 2.2, pz = z + Math.cos(a) * k * 1.3 + (R() - .5) * 2.2, s = .8 + R() * .9, w = R() * TAU; if (inChunk(px, pz) && clearAt(px, pz, 2)) place(c, R, false, 'bush', px, pz, s, w); }
  }
  scatter(of(3.6, 2, 3, 3, 1.8, .5), 'bush', 2, (x, z, q, a) => place(c, R, false, 'bush', x, z, .5 + q * .9, a));
  scatter(of(.6, .5, .5, .6, .4, .8), 'tumble', 2, (x, z, q, a) => place(c, R, false, 'tumble', x, z, .7 + q * .7, a));
  scatter(of(.3, .1, 1.4, .15, .1, .6), 'junk', 3, (x, z, q, a) => place(c, R, false, q < .3 ? 'barrel' : q < .55 ? 'tyres' : q < .75 ? 'sheet' : 'scrap', x, z, 1, a, q < .3 ? { tint: pick(TINTS.barrel, a / TAU) } : {}));
  if (bio === BONE) scatter(.9, 'stack', 4, (x, z, q, a) => { const m = 2 + Math.floor(q * 4); for (let r = 0; r < 2; r++) for (let k = 0; k < m - r; k++) place(c, R, false, q < .5 ? 'crate' : 'tyres', x + Math.cos(a) * (k + r / 2) * 1.35, z - Math.sin(a) * (k + r / 2) * 1.35, 1, a, { y: groundAt(x, z) + r * 1.18 }); });
  const d = inland(midx, midz);
  if (d > -30 && d < 70) { for (let i = Math.floor(1.2 * dens + R()); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z), s = R(); if (q > 6 && q < 16) place(c, R, false, 'driftwood', x, z, .7 + s * .7, s * TAU * 3); }
    if (R() < .3) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z); if (q > 7 && q < 18) place(c, R, false, 'boat', x, z, 1, R() * TAU, { sink: .1, tilt: .13 }); } }
  if (R() < of(.6, .42, .5, .6, .38, .15) * dens) {                            // a run of fence crossing the sand
    let x = midx + (R() - .5) * 40, z = midz + (R() - .5) * 40, prev = null; const a = R() * TAU, m = 7 + Math.floor(R() * 9), bend = (R() - .5) * .16;
    for (let k = 0; k < m; k++) { const w = a + k * bend; x += Math.sin(w) * 4.2; z += Math.cos(w) * 4.2; if (!inChunk(x, z) || !clearAt(x, z, 3)) break; if (!place(c, R, false, 'post', x, z, 1, R() * TAU, { tilt: (R() - .5) * .22 })) { prev = null; continue; } const p = { x, z }; if (prev) strand(prev, p); prev = p; }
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
function placeName(x, z) { const c = campAt(x, z, 14); if (c) return c.name || 'A lonely camp'; const d = inland(x, z); return d < 0 ? 'The sea' : d < 45 ? 'The beach' : BIOMES[weigh(x, z)].name; }

/* ===== 7. SMASHING THINGS, AND BIRDS ====================================================
   Every solid prop has a weight. How hard you must hit it, and how much speed it costs you,
   both come from that weight (see CONFIG.breakables). Light things fly off whole, heavy things
   burst into pieces, and big buildings need several hits.                                    */
const breakSpeed = t => CONFIG.breakables.easy + CONFIG.breakables.tough * Math.sqrt(t);   // m/s needed to break it in one go
const Smash = {
  MAX: 420, mesh: null, p: [], head: 0, flying: [], falling: [],
  init() {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshToonMaterial(), this.MAX); this.mesh.castShadow = true; this.mesh.frustumCulled = false; for (let i = 0; i < this.MAX; i++) { this.mesh.setMatrixAt(i, ZERO); this.mesh.setColorAt(i, WHITE); this.p.push({ life: 0 }); } scene.add(this.mesh);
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

