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
  return vec3(.03 + .23*smoothstep(-${soft}, ${soft}, d-.06) + .25*smoothstep(-${soft}, ${soft}, d-.30) + .30*smoothstep(-${soft}, ${soft}, d-.62)); }`;

const sandMat = new THREE.MeshToonMaterial({ vertexColors: true });
sandMat.onBeforeCompile = sh => {
  sh.uniforms.uTime = uTime;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
    attribute vec4 aInfo; varying vec4 vInfo; varying vec3 vWp;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    vInfo = aInfo; vWp = (modelMatrix*vec4(position,1.)).xyz;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.045')).replace('#include <common>', `#include <common>
    uniform float uTime; varying vec4 vInfo; varying vec3 vWp; ${GLSL_NOISE} ${SWASH}
    float line(float x, float w){ float f = fwidth(x); return (1.-smoothstep(w-f, w+f, abs(x)))*(1.-smoothstep(.5, 1.6, f/w*.5)); }
    // a bundle of old, broken, parallel wheel marks running in direction a
    float marks(vec2 p, float a, float s){
      vec2 d = vec2(sin(a), cos(a)); float l = dot(p, d), u = dot(p, vec2(d.y, -d.x)) + 7.*sin(l*.011 + s) + s*31.;
      float here = smoothstep(.60, .70, vn(vec2(u*.045, l*.008) + s*17.)), id = floor(u/1.55), q = fract(u/1.55) - .5;
      float broken = smoothstep(.36, .50, vn(vec2(l*.055 + id*7.3, id*3.1 + s)));
      return here*broken*line(q*1.55, .05 + .05*h21(vec2(id, s)));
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
      rut = max(rut, max(line(y+2.75, .08), line(y-3.6,.07))*.7); c *= mix(vec3(1.), ink, rut*wear*(1.-smoothstep(4.,7.,vInfo.z))*.75);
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

