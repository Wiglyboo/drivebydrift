def track(sub):
    sub("function heightFn(x, z) {                      // the finished ground", r'''/* The race track: one closed loop of about two kilometres that runs straight through the Scrap Arena and out through the camps beside it.
   s = metres along it from the start line, side = metres to the left of its middle. */
const LAP = { w: CONFIG.race.width / 2, pts: [], len: 0, grid: new Map() };
{
  const C = new THREE.CatmullRomCurve3([[0, -150], [0, -70], [0, 0], [0, 70], [0, 150], [12, 235], [72, 312], [170, 322], [232, 262], [226, 176], [258, 104], [338, 72], [388, 4], [352, -74], [262, -88], [214, -150], [262, -226], [330, -292], [292, -372], [196, -384], [112, -340], [34, -300], [2, -232]].map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'); C.arcLengthDivisions = 1200;
  const L = LAP.len = C.getLength(), n = Math.round(L / 8), P = LAP.pts = C.getSpacedPoints(n).slice(0, n).map((p, i) => ({ x: p.x, z: p.z, h: campHeight(p.x, p.z, inland(p.x, p.z)), s: i / n * L }));
  for (let pass = 0; pass < 60; pass++) { const h = P.map(p => p.h); P.forEach((p, i) => { p.h = Math.max(1.6, (h[(i + n - 1) % n] + h[(i + 1) % n] + h[i]) / 3); }); }
  P.forEach((p, i) => { const q = P[(i + 1) % n], o = P[(i + n - 1) % n]; p.dx = q.x - p.x; p.dz = q.z - p.z; p.len2 = p.dx * p.dx + p.dz * p.dz; p.yaw = Math.atan2(q.x - o.x, q.z - o.z); p.next = q; const m = 64; for (let a = Math.floor((p.x - m) / 48); a <= Math.floor((p.x + m) / 48); a++) for (let b = Math.floor((p.z - m) / 48); b <= Math.floor((p.z + m) / 48); b++) { const k = gkey(a, b); if (!LAP.grid.has(k)) LAP.grid.set(k, []); LAP.grid.get(k).push(p); } });
  P.forEach((p, i) => { p.bend = wrapPi(P[(i + 2) % n].yaw - P[(i + n - 2) % n].yaw) / (4 * L / n); });   // 1 / radius, positive = turning left
}
const lapq = { dist: 999, side: 0, s: 0, h: 0 };
function lapNear(x, z) {                       // nearest bit of the race track, up to about 60 m away
  lapq.dist = 999; const G = LAP.grid.get(gkey(Math.floor(x / 48), Math.floor(z / 48))); if (G) for (const p of G) { const px = x - p.x, pz = z - p.z, t = clamp((px * p.dx + pz * p.dz) / p.len2, 0, 1), d = Math.hypot(px - p.dx * t, pz - p.dz * t); if (d < lapq.dist) { lapq.dist = d; lapq.side = px * p.dz - pz * p.dx >= 0 ? d : -d; lapq.s = p.s + t * LAP.len / LAP.pts.length; lapq.h = lerp(p.h, p.next.h, t); } }
  return lapq;
}
function lapAt(s, side = 0) {                  // the point s metres along: [x, z, heading, bend]
  const n = LAP.pts.length, u = ((s / LAP.len % 1) + 1) % 1 * n, i = Math.floor(u) % n, t = u - Math.floor(u), p = LAP.pts[i], q = p.next, w = p.yaw + wrapPi(q.yaw - p.yaw) * t; return [lerp(p.x, q.x, t) + Math.cos(w) * side, lerp(p.z, q.z, t) - Math.sin(w) * side, w, lerp(p.bend, q.bend, t)];
}
function roadNear(x, z) {                      // nearest trail or race track. The track counts as close as far out as its edge
  const r = trailNear(x, z), q = lapNear(x, z), d = Math.max(0, q.dist - LAP.w + ROAD); if (q.dist < 900 && d < r.dist) { r.dist = d; r.side = q.side; } return r;
}
function heightFn(x, z) {                      // the finished ground''')
    sub("function roadNear(x, z) {                      // nearest trail: distance, signed side, height","function trailNear(x, z) {                     // nearest trail: distance, signed side, height")
    # camps come before the track is known to roadNear? hoisted function, but LAP is a const: move the small camps after it
    s_a="{                                              // small nameless camps: some beside the trails, some out in the dunes"
    sub(s_a,"const smallCamps = () => {                     // small nameless camps: some beside the trails, some out in the dunes")
    sub("CAMPS.push(c); addCamp(c); made++;\n  }\n}","CAMPS.push(c); addCamp(c); made++;\n  }\n};")
    sub("function heightFn(x, z) {                      // the finished ground","smallCamps();\nfunction heightFn(x, z) {                      // the finished ground")
    sub("  if (d > 0) { const r = roadNear(x, z); if (r.dist < 40) h = lerp(r.h, h, campAt(x, z, 4) ? 1 : smooth(ROAD + 2, 40, r.dist)); }",
        "  if (d > 0) { const r = trailNear(x, z); if (r.dist < 40) h = lerp(r.h, h, campAt(x, z, 4) ? 1 : smooth(ROAD + 2, 40, r.dist)); const q = lapNear(x, z); if (q.dist < LAP.w + 40) h = lerp(q.h, h, smooth(LAP.w + 3, LAP.w + 40, q.dist)); }")
    sub("const rd = roadNear(x, z); for (const t of campsNear(x, z)) rd.dist","const rd = roadNear(x, z); if (lapNear(x, z).dist > LAP.w + 2) for (const t of campsNear(x, z)) rd.dist")
    sub("return campAt(x, z, 2) || inland(x, z) < 12 ? null","return campAt(x, z, 2) || lapNear(x, z).dist < LAP.w + 3 || inland(x, z) < 12 ? null")
    # ramps across the track
    sub("  // Bone Flats stunt park\n",r'''  for (const [s, side, type, w, l, h] of CONFIG.race.ramps) { const [x, z, yaw] = lapAt(s * LAP.len, side); addRamp(type, x, z, yaw, w, l, h); }
  // Bone Flats stunt park
''')
    # what stands beside and on the track
    sub("const OBST = [];                               // what stands in the battlegrounds: x, z, radius",r'''const OBST = [];                               // what stands in the battlegrounds and along the race track: x, z, radius
{
  const R = rng(777), W0 = LAP.w, L = LAP.len, clear = (x, z, r) => lapNear(x, z).dist > W0 + r && !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + r) && !OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r) && !(Math.hypot(x, z) < 86);
  const put = (big, type, s, side, turn, o = {}, k = 1, r = 0) => { const [x, z, w] = lapAt(s, side); if (r) { if (!clear(x, z, r)) return false; OBST.push([x, z, r]); } laid(x, z)[big ? 'big' : 'small'].push([type, x, z, k, w + turn, o]); return true; };
  for (const [u, side, kind] of CONFIG.race.blocks) { const s = u * L, [x, z, w] = lapAt(s, side); OBST.push([x, z, 5]);   // on the track: things to dodge or to smash through
    if (kind === 'wreck') put(1, 'wreck', s, side, R() * TAU, { tint: pick(TINTS.rust, R()), sink: .1 }); else if (kind === 'barrels') for (let i = 0; i < 6; i++) put(0, 'barrel', s + (i % 2) * 1.1, side + (Math.floor(i / 2) - 1) * 1.1, 0, { tint: pick(TINTS.barrel, R()) }); else { const y = heightFn(x, z), k = kind === 'crates' ? 'crate' : 'tyres'; for (let r = 0; r < 2; r++) for (let i = 0; i < 4 - r; i++) put(0, k, s, side + (i + r / 2 - 1.5) * 1.35, 0, { y: y + r * 1.18 }); } }
  const yard = ['shed', 'shedB', 'shed', 'barn', 'shedB', 'ruin', 'shed', 'bus', 'shedB', 'watch', 'shed', 'tank', 'shedB', 'tanker', 'shed', 'windpump'], size = { barn: 6.5, bus: 5, tanker: 5, watch: 3, tank: 3, windpump: 3 }; let q = 0;
  for (let s = 22; s < L; s += 19) for (const e of [1, -1]) { if (R() < .2) continue; const t = yard[q++ % yard.length], r = size[t] || 4.8, side = e * (W0 + r + 1.5 + R() * R() * 9); put(1, t, s + R() * 5, side, t === 'bus' || t === 'tanker' ? (R() - .5) * .4 : (e > 0 ? -1 : 1) * Math.PI / 2 + Math.PI * (e > 0 ? 0 : 0) + (R() - .5) * .5, { sink: t === 'bus' ? .25 : t === 'tanker' ? .3 : .05, tilt: (R() - .5) * .04, ...(t === 'bus' ? { tint: pick(TINTS.bus, R()) } : {}) }, 1, r); }
  for (let s = 0; s < L; s += 3.4) { const b = lapAt(s)[3], e = b > 0 ? -1 : 1; if (Math.abs(b) > .0145) put(0, 'tyres', s, e * (W0 + 1.6), R() * TAU, {}, 1.05, .1); }   // tyre walls on the outside of the bends
  for (let s = 18; s < L; s += 36) for (const e of [1, -1]) put(0, 'flag', s, e * (W0 + 1.1), 0, {}, 1, .1);
}''')
    sub("  flag: { max: 90,","  flag: { max: 170,"); sub("  tyres: { max: 320,","  tyres: { max: 520,")
    # painted on the ground: edges, start line and arch
    sub("function drape(R, seg, rings) {",r'''const LapArt = {                               // the edges and the start line, painted on the sand, and the arch over it
  init() {
    const pos = [], col = [], c = new THREE.Color(), quad = (a, b, d, e, k) => { c.set(k); for (const p of [a, b, d, d, b, e]) { pos.push(p[0], groundAt(p[0], p[1]) + .13, p[1]); col.push(c.r, c.g, c.b); } }, L = LAP.len, n = Math.round(L / 2.5 / 4) * 4;
    for (let i = 0; i < n; i++) for (const e of [1, -1]) { const s = i / n * L, t = (i + 1) / n * L, w = LAP.w; quad(lapAt(s, e * w), lapAt(s, e * (w + .75)), lapAt(t, e * w), lapAt(t, e * (w + .75)), i % 4 < 2 ? '#b8452b' : '#ecdcb8'); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 20; i++) { const a = -LAP.w + i * LAP.w / 10, b = a + LAP.w / 10, s = -1.6 + r * 1.1; quad(lapAt(s, a), lapAt(s, b), lapAt(s + 1.1, a), lapAt(s + 1.1, b), (i + r) % 2 ? '#33292a' : '#ecdcb8'); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); { const N = g.attributes.normal.array; for (let i = 0; i < N.length; i += 3) { N[i] = N[i + 2] = 0; N[i + 1] = 1; } }
    const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; scene.add(m);
    const b = new Builder(), W0 = LAP.w + 2.6, H = 8.6; for (const e of [1, -1]) { const x = e * W0; for (const [p, q] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) b.beam([x + p, -1, q], [x + p * .8, H + 1.4, q * .8], .2, '#5d4334'); for (let y = 0; y < 4; y++) { const o = y * 2.3; b.beam([x - .8, o, .8], [x + .8, o + 2.3, .8], .11, '#8f5030').beam([x + .8, o, -.8], [x - .8, o + 2.3, -.8], .11, '#8f5030'); } b.box(2.6, .22, 2.6, '#7d5c46', { p: [x, H + 1.2, 0] }).box(1.5, 1.1, .12, '#a35a34', { p: [x, 3.4, .95], r: [0, 0, .06 * e] }); for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(.55, .22, 6, 12), '#353135', { p: [x - e * 1.6, .2 + i * .42, 0], r: [Math.PI / 2, 0, 0] }); }
    b.beam([-W0, H + .9, .5], [W0, H + .9, .5], .2, '#5b6470').beam([-W0, H - 1.5, .5], [W0, H - 1.5, .5], .2, '#5b6470'); for (let i = 0; i < 12; i++) { const x = -W0 + (i + .5) * W0 / 6; b.box(W0 / 6 - .1, 2.1 + hash(i, 5) * .35, .1, ['#b06a3c', '#a35a34', '#c4804e'][i % 3], { p: [x, H - .3, .32], r: [0, 0, (hash(i, 9) - .5) * .05] }); } for (let i = 0; i < 20; i++) for (let r = 0; r < 2; r++) if ((i + r) % 2) b.box(1.05, .55, .06, '#ecdcb8', { p: [(i - 9.5) * 1.05, H - .02 - r * .55, .22], ink: false }); else b.box(1.05, .55, .06, '#33292a', { p: [(i - 9.5) * 1.05, H - .02 - r * .55, .22], ink: false });
    const G = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat); ink.name = 'ink'; G.add(new THREE.Mesh(b.build(), propMat), ink); G.children[0].castShadow = true; const [x, z, w] = lapAt(0); G.position.set(x, groundAt(x, z), z); G.rotation.y = w; scene.add(G); this.arch = G;
  },
};
function drape(R, seg, rings) {''')
    sub("Smash.init(); Battle.init();","Smash.init(); Battle.init(); LapArt.init();")
    # maps
    sub("lineWidth = w; c.strokeStyle = s; c.stroke(); }\n  for (const t of CAMPS)","lineWidth = w; c.strokeStyle = s; c.stroke(); }\n  lapPath(c, p => mapPos(p.x, p.z, MAPN), [[LAP.w * 2 / SPAN * MAPN + 3, 'rgba(94,52,34,.9)'], [LAP.w * 2 / SPAN * MAPN, '#e9cf9c']]);\n  for (const t of CAMPS)")
    sub("function marker(c, x, y, yaw,","function lapPath(c, at, L) { c.lineJoin = 'round'; for (const [w, s] of L) { c.beginPath(); for (const p of LAP.pts) c.lineTo(...at(p)); c.closePath(); c.lineWidth = w; c.strokeStyle = s; c.stroke(); } }\nfunction marker(c, x, y, yaw,")
    sub("  lobby: {\n",r'''  race: {                   // Death race: laps of the track round the Scrap Arena
    laps: 3, width: 22,     // metres from edge to edge
    offSeconds: 5,          // seconds off the track before homing missiles come down on you
    skyEvery: 2.5, skyDamage: 0.35,                      // seconds between them, share of your full health each one takes
    respawnSeconds: 5,      // wrecked cars come back after this
    place: [100, 75, 60, 50, 40, 30, 20, 10],            // points for the finishing place. Wrecks pay battle.killZone on top
    maxSeconds: 480, lastSeconds: 45, endSeconds: 16,    // longest race, time the others get after the first car is home, final standings
    cars: 8, boxEvery: 85,  // cars on the grid, metres between power-up boxes
    ramps: [[.13, -5, 'kick', 9, 12, 2.4], [.36, 5, 'kick', 9, 12, 2.4], [.50, -5.5, 'kick', 8.5, 11, 2.2], [.625, 0, 'hump', 9, 22, 2.2], [.80, 5.5, 'kick', 8.5, 12, 2.4], [.90, -5.5, 'kick', 8.5, 12, 2.4]],   // where (share of a lap), metres left of the middle, shape, width, length, height
    blocks: [[.105, 7, 'tyres'], [.18, 0, 'barrels'], [.255, -7, 'wreck'], [.31, 6, 'crates'], [.42, 0, 'barrels'], [.46, 7, 'tyres'], [.56, -7, 'wreck'], [.68, 6, 'crates'], [.735, -5, 'barrels'], [.85, 0, 'wreck'], [.95, 7, 'crates']],
  },
  lobby: {
''')
