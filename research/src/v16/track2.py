def track2(sub, cut):
    # ---------- shape ----------
    cut("/* The race track: one closed loop","function roadNear(x, z) {", r'''/* The race track: one closed loop of about four kilometres that runs through the Scrap Arena, with three narrow shortcuts.
   s = metres along it from the start line, side = metres to the left of its middle. A shortcut has its own shape; places on it
   count as the s they lead to, so the race order stays right whichever way a car goes. */
const LAP = { w: CONFIG.race.width / 2, pts: [], len: 0, grid: new Map(), cutGrid: new Map(), cuts: [], things: [] };
{
  const K = .957, line = (P, closed, step) => {
    const C = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x * K, 0, z * K)), closed, 'centripetal'); C.arcLengthDivisions = 2000; const L = C.getLength(), n = Math.round(L / step), Q = C.getSpacedPoints(n); if (closed) Q.pop();
    const O = Q.map((p, i) => ({ x: p.x, z: p.z, h: campHeight(p.x, p.z, inland(p.x, p.z)), s: i / n * L })), m = O.length; O.forEach((p, i) => { const q = O[closed ? (i + 1) % m : Math.min(i + 1, m - 1)], o = O[closed ? (i + m - 1) % m : Math.max(i - 1, 0)]; p.next = q; p.dx = q.x - p.x; p.dz = q.z - p.z; p.len2 = p.dx * p.dx + p.dz * p.dz || 1; p.yaw = Math.atan2(q.x - o.x, q.z - o.z); }); return [O, L];
  }, index = (grid, P, m) => { for (const p of P) for (let a = Math.floor((p.x - m) / 48); a <= Math.floor((p.x + m) / 48); a++) for (let b = Math.floor((p.z - m) / 48); b <= Math.floor((p.z + m) / 48); b++) { const k = gkey(a, b); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); } };
  const [P, L] = line([[0, -150], [0, 0], [0, 150], [0, 268], [44, 366], [150, 404], [270, 396], [340, 336], [352, 246], [372, 150], [440, 84], [540, 74], [628, 104], [676, 190], [686, 310], [736, 432], [846, 468], [944, 424], [972, 330], [944, 236], [884, 168], [880, 70], [950, -10], [972, -120], [944, -250], [838, -330], [712, -292], [622, -206], [520, -146], [424, -176], [392, -268], [388, -372], [338, -462], [236, -486], [120, -470], [40, -404], [4, -290]], true, 8), n = P.length;
  for (let pass = 0; pass < 40; pass++) { const h = P.map(p => p.h); P.forEach((p, i) => { p.h = Math.max(1.8, (h[(i + n - 1) % n] + h[(i + 1) % n] + h[i]) / 3); }); }
  for (const [u, w, a] of CONFIG.race.hills) for (const p of P) { const d = Math.abs(p.s / L - u) / w; if (d < 1) p.h += a * (.5 + .5 * Math.cos(d * Math.PI)); }
  P.forEach((p, i) => { p.bend = wrapPi(P[(i + 3) % n].yaw - P[(i + n - 3) % n].yaw) / (6 * L / n); }); P.forEach((p, i) => { let b = 0; for (let k = -4; k <= 4; k++) b += P[(i + n + k) % n].bend; p.bank = clamp(-b, -.11, .11); });   // bend = 1 / radius, positive = turning left; the outside of a bend is higher
  Object.assign(LAP, { pts: P, len: L }); index(LAP.grid, P, 92);
  for (const c of [{ name: 'barn', w: 7, p: [[0, 206], [40, 254], [112, 268], [190, 240], [266, 240], [326, 246], [362, 196]] }, { name: 'canyon', w: 7.5, p: [[684, 292], [738, 330], [812, 334], [884, 316], [966, 300]] }, { name: 'bones', w: 7, p: [[720, -296], [650, -318], [570, -324], [480, -318], [420, -330], [390, -360]] }]) {
    const [Q, l] = line(c.p, false, 7), A = lapMain(Q[0].x, Q[0].z), from = A.s, ha = A.h, B = lapMain(Q[Q.length - 1].x, Q[Q.length - 1].z), to = B.s, hb = B.h; for (let pass = 0; pass < 25; pass++) { const h = Q.map(p => p.h); Q.forEach((p, i) => { const o = Math.min(i, Q.length - 1 - i); p.h = o < 4 ? i < 4 ? ha : hb : Math.max(1.8, (h[i - 1] + h[i + 1] + h[i]) / 3); }); }
    const C = { name: c.name, w: c.w, pts: Q, len: l, from, to }; Q.pop(); for (const p of Q) p.cut = C; LAP.cuts.push(C); index(LAP.cutGrid, Q, 50);
  }
}
function lapMain(x, z) {                       // nearest bit of the main track, up to about 80 m away
  const o = lapm; o.dist = 999; const G = LAP.grid.get(gkey(Math.floor(x / 48), Math.floor(z / 48))); if (G) for (const p of G) { const px = x - p.x, pz = z - p.z, t = clamp((px * p.dx + pz * p.dz) / p.len2, 0, 1), d = Math.hypot(px - p.dx * t, pz - p.dz * t); if (d < o.dist) { o.dist = d; o.side = px * p.dz - pz * p.dx >= 0 ? d : -d; o.s = p.s + t * LAP.len / LAP.pts.length; o.h = lerp(p.h, p.next.h, t) + clamp(o.side, -LAP.w - 3, LAP.w + 3) * lerp(p.bank, p.next.bank, t); } }
  return o;
}
function lapCut(x, z) {                        // nearest bit of a shortcut, up to about 40 m away
  const o = lapc; o.dist = 999; o.cut = null; const G = LAP.cutGrid.get(gkey(Math.floor(x / 48), Math.floor(z / 48))); if (G) for (const p of G) { const px = x - p.x, pz = z - p.z, t = clamp((px * p.dx + pz * p.dz) / p.len2, 0, 1), d = Math.hypot(px - p.dx * t, pz - p.dz * t); if (d < o.dist) { const C = p.cut; o.dist = d; o.cut = C; o.side = px * p.dz - pz * p.dx >= 0 ? d : -d; o.along = p.s + t * Math.sqrt(p.len2); o.s = lerp(C.from, C.to, o.along / C.len); o.h = lerp(p.h, p.next.h, t); } }
  return o;
}
function lapNear(x, z) {                       // nearest bit of either. dist is LAP.w at the edge, also on the narrow shortcuts
  const m = lapMain(x, z), q = lapq; q.dist = m.dist; q.side = m.side; q.s = m.s; q.cut = null; if (m.dist > LAP.w) { const c = lapCut(x, z); if (c.cut) { const w = c.cut.w, d = c.dist < w ? c.dist / w * LAP.w : c.dist - w + LAP.w; if (d < m.dist) { q.dist = d; q.side = c.side; q.s = c.s; q.cut = c.cut; } } } return q;
}
function lapAt(s, side = 0) {                  // the point s metres along: [x, z, heading, bend]
  const n = LAP.pts.length, u = ((s / LAP.len % 1) + 1) % 1 * n, i = Math.floor(u) % n, t = u - Math.floor(u), p = LAP.pts[i], q = p.next, w = p.yaw + wrapPi(q.yaw - p.yaw) * t; return [lerp(p.x, q.x, t) + Math.cos(w) * side, lerp(p.z, q.z, t) - Math.sin(w) * side, w, lerp(p.bend, q.bend, t)];
}
function cutAt(C, a, side = 0) {               // the same for a shortcut, a = metres from where it leaves the track
  const u = clamp(a / C.len, 0, .9999) * C.pts.length, i = Math.floor(u), t = u - i, p = C.pts[i], q = p.next, w = p.yaw + wrapPi(q.yaw - p.yaw) * t; return [lerp(p.x, q.x, t) + Math.cos(w) * side, lerp(p.z, q.z, t) - Math.sin(w) * side, w, 0];
}
''')
    sub("const NONE = [], campsNear","const lapm = { dist: 999, side: 0, s: 0, h: 0 }, lapc = { dist: 999, side: 0, s: 0, h: 0, along: 0, cut: null }, lapq = { dist: 999, side: 0, s: 0, cut: null };\nconst NONE = [], campsNear")
    sub("const q = lapNear(x, z); if (q.dist < LAP.w + 40) h = lerp(q.h, h, smooth(LAP.w + 3, LAP.w + 40, q.dist)); }",
        "const q = lapMain(x, z), far = q.dist; if (far < LAP.w + 55) h = lerp(q.h, h, smooth(LAP.w + 3, LAP.w + 55, far)); const c = lapCut(x, z); if (c.dist < 34) h = lerp(h, c.h, (1 - smooth(c.cut.w + 2, 34, c.dist)) * smooth(LAP.w - 5, LAP.w + 16, far)); }")
    # ---------- ramps, things on and beside it ----------
    sub("const [x, z] = fromCamp(c, lx, lz); addRamp(a[0],","const [x, z] = fromCamp(c, lx, lz), d = lapNear(x, z).dist; if (d > 2 && d < LAP.w + a[2] / 2 + 3) return; addRamp(a[0],")   # an arena ramp must not stick into the track
    cut("  for (const [s, side, type, w, l, h] of CONFIG.race.ramps)","  // Bone Flats stunt park\n",r'''  for (const [s, side, type, w, l, h, name] of CONFIG.race.ramps) { const C = name && LAP.cuts.find(c => c.name === name), [x, z, yaw] = C ? cutAt(C, s * C.len, side) : lapAt(s * LAP.len, side); addRamp(type, x, z, yaw, w, l, h); }
''')
    cut("{\n  const R = rng(777), W0 = LAP.w","CAMPS.forEach((c, ci) => {",r'''{
  const R = rng(777), W0 = LAP.w, L = LAP.len, clear = (x, z, r) => lapNear(x, z).dist > W0 + r && !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + r) && !OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r) && !(Math.hypot(x, z) < 86);
  const add = (big, type, [x, z, w], turn, o, k = 1) => laid(x, z)[big ? 'big' : 'small'].push([type, x, z, k, w + turn, o || {}]), rust = () => ({ tint: pick(TINTS.box, R()), sink: .05 });
  const put = (big, type, s, side, turn, o = {}, k = 1, r = 0) => { const at = lapAt(s, side), [x, z] = at; if (r) { if (!clear(x, z, r)) return false; OBST.push([x, z, r]); } add(big, type, at, turn, o, k); return true; };
  // on the track. Everything here can be dodged, smashed or driven through
  for (const [u, side, kind, name] of CONFIG.race.blocks) {
    const C = name && LAP.cuts.find(c => c.name === name), at = (ds, dw) => C ? cutAt(C, u * C.len + ds, side + dw) : lapAt(u * L + ds, side + dw), [x, z] = at(0, 0), r = kind === 'box' ? 3 : kind === 'boxes' ? 2.6 : kind === 'wall' ? 0 : 3.4; if (r) OBST.push([x, z, r + 2]); if (!C && r) LAP.things.push([u * L, side, r]);
    if (kind === 'wreck') add(1, 'wreck', at(0, 0), R() * TAU, { tint: pick(TINTS.rust, R()), sink: .1 });
    else if (kind === 'bus') add(1, 'bus', at(0, 0), (R() - .5) * .3, { tint: pick(TINTS.bus, R()), sink: .2 });
    else if (kind === 'box') add(1, 'container', at(0, 0), 0, rust());
    else if (kind === 'boxes') { add(1, 'container', at(0, 0), Math.PI / 2, rust()); }
    else if (kind === 'barrels') for (let i = 0; i < 10; i++) add(0, 'barrel', at((i % 2) * 1.2, (Math.floor(i / 2) - 2) * 1.2), 0, { tint: pick(TINTS.barrel, R()) });
    else if (kind === 'wall') { const w = C ? C.w : W0, n = Math.floor(w * 2 / 3.7); for (let i = 0; i < n; i++) if (C || (i + 1) % 4) add(0, 'planks', at(0, (i - (n - 1) / 2) * 3.7), 0); }   // boards right across: drive through them
    else { const k = kind === 'crates' ? 'crate' : 'tyres', y = heightFn(x, z); for (let q = 0; q < 2; q++) for (let i = 0; i < 5 - q; i++) add(0, k, at(0, (i + q / 2 - 2) * 1.35), 0, { y: y + q * 1.18 }); }
  }
  // beside it
  const yard = ['shed', 'shedB', 'container', 'shed', 'barn', 'shedB', 'ruin', 'container', 'shed', 'bus', 'shedB', 'watch', 'shed', 'tank', 'container', 'tanker', 'shed', 'windpump'], size = { barn: 6.5, bus: 5, tanker: 5, container: 5, watch: 3, tank: 3, windpump: 3 }; let q = 0;
  for (let s = 22; s < L; s += 22) for (const e of [1, -1]) { if (R() < .25) continue; const t = yard[q++ % yard.length], r = size[t] || 4.8, side = e * (W0 + r + 2 + R() * R() * 12), long = t === 'bus' || t === 'tanker' || t === 'container'; put(1, t, s + R() * 6, side, long ? (R() - .5) * .4 : (e > 0 ? -1 : 1) * Math.PI / 2 + (R() - .5) * .5, { sink: t === 'bus' ? .25 : t === 'tanker' ? .3 : .05, tilt: (R() - .5) * .04, ...(t === 'bus' ? { tint: pick(TINTS.bus, R()) } : t === 'container' ? { tint: pick(TINTS.box, R()) } : {}) }, 1, r); }
  for (let s = 0; s < L; s += 3.8) { const b = lapAt(s)[3], e = b > 0 ? -1 : 1; if (Math.abs(b) > .0105) put(0, 'tyres', s, e * (W0 + 1.7), R() * TAU, {}, 1.1, .1); }   // tyre walls on the outside of the bends
  for (let s = 18; s < L; s += 40) for (const e of [1, -1]) put(0, 'flag', s, e * (W0 + 1.2), 0, {}, 1, .1);
  for (const C of LAP.cuts) for (let a = 14; a < C.len - 10; a += 13) for (const e of [1, -1]) { const at = cutAt(C, a, e * (C.w + 1.7)); if (lapMain(at[0], at[1]).dist < W0 + 3) continue; const k = C.name === 'bones' ? 'spikes' : C.name === 'barn' ? (a / 13 | 0) % 2 ? 'crate' : 'barrel' : (a / 13 | 0) % 3 ? 'spikes' : 'tyres'; OBST.push([at[0], at[1], 2]); add(0, k, at, Math.PI / 2, k === 'barrel' ? { tint: pick(TINTS.barrel, R()) } : {}); }
}
''')
    sub("const TINTS = { rock:","const TINTS = { box: ['#b0532f', '#3f7672', '#c08a35', '#7f8a86', '#8d3b2a', '#566b4c'], rock:")
    sub("  // ---- buildings ----\n",r'''  container: { max: 90, t: 9, box: [1.3, 4.5], top: 2.7, bits: [...RUST_, '#7f8a86'], tint: 1, make: b => {   // a rusty cargo box
    b.box(2.5, 2.5, 9, '#ffffff', { p: [0, 1.3, 0], shade: .35 }); for (let i = 0; i < 17; i++) for (const e of [1, -1]) b.box(.09, 2.2, .24, '#d9d2ca', { p: [e * 1.28, 1.3, -4.2 + i * .525], ink: false }); for (const z of [4.53, -4.53]) b.box(2.2, 2.2, .06, '#c9bdb2', { p: [0, 1.3, z], ink: false }).box(.07, 2.2, .1, '#4a3a34', { p: [0, 1.3, z * 1.005], ink: false }); for (const x of [1.2, -1.2]) for (const y of [.1, 2.5]) b.box(.2, .2, 9.1, '#8a7466', { p: [x, y, 0], ink: false }); for (let i = 0; i < 8; i++) b.box(2.3, .05, .2, '#e2dbd2', { p: [0, 2.57, -3.9 + i * 1.1], ink: false }); b.box(1.1, .03, 1.7, '#9a6a4c', { p: [.4, 2.62, 1.4], r: [0, .4, 0], ink: false }); } },
  planks: { max: 90, t: .05, box: [1.8, .16], top: 2.7, bits: [...PLANK, '#d9b98a'], make: b => {   // a loose board wall that bursts when a car hits it
    b.boards(-1.8, 0, 1.8, 0, 2.7, 2.5, { seed: 91, gone: .04 }).beam([-1.8, .7, .14], [1.8, .8, .14], .12, '#6b4a38').beam([-1.8, 2, .14], [1.8, 1.9, .14], .12, '#6b4a38'); for (let i = 0; i < 4; i++) b.box(.42, .42, .05, i % 2 ? '#ecdcb8' : '#c43a22', { p: [-1.2 + i * .8, 1.38, .22], r: [0, 0, Math.PI / 4], ink: false }); } },
  // ---- buildings ----
''')
    sub("sign: 'Sign', driftwood:","sign: 'Sign', container: 'Cargo box', planks: 'Board wall', driftwood:")
    # ---------- painted on the ground, arches, wrecking balls ----------
    sub("const LapArt = {                               // the edges and the start line, painted on the sand, and the arch over it\n",r'''const Track = {                                // the parts of the track that do something: boost pads and wrecking balls
  pads: [], balls: [],
  init() {
    for (const [u, side, name] of CONFIG.race.pads) { const C = name && LAP.cuts.find(c => c.name === name), at = C ? cutAt(C, u * C.len, side) : lapAt(u * LAP.len, side); this.pads.push({ x: at[0], z: at[1], w: at[2], sn: Math.sin(at[2]), cs: Math.cos(at[2]) }); }
    const ball = new Builder().add(new THREE.IcosahedronGeometry(2.2, 1), '#5a5350', { shade: .5 }), G = [ball.build(), ball.hull()], N = R$.ball, rope = new THREE.CylinderGeometry(.09, .09, N.rope, 5).translate(0, -N.rope / 2, 0), dark = new THREE.MeshBasicMaterial({ color: '#33292a' }); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - i / 4; ball.add(new THREE.ConeGeometry(.32, .8, 5), '#8f5030', { p: [Math.sin(a) * Math.sqrt(1 - y * y) * 2.3, y * 2.3, Math.cos(a) * Math.sqrt(1 - y * y) * 2.3], r: [Math.acos(clamp(y, -1, 1)), a, 0, 'YXZ'] }); } G[0] = ball.build(); G[1] = ball.hull();
    for (const u of N.at) {
      const [x, z, w] = lapAt(u * LAP.len), y = groundAt(x, z), W0 = LAP.w + 4, H = N.high, b = new Builder(); for (const e of [1, -1]) { const gx = x + Math.cos(w) * e * W0, gz = z - Math.sin(w) * e * W0, lo = groundAt(gx, gz) - y - 1; for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.beam([e * W0 + p, lo, q * 1.3], [e * W0 + p * .5, H + .6, q * .6], .24, '#6b4a38'); for (let k = 0; k < 4; k++) b.beam([e * W0 - .9, lo + k * 3.4, 1.1], [e * W0 + .9, lo + k * 3.4 + 3.4, 1], .13, '#8f5030').beam([e * W0 + .9, lo + k * 3.4, -1.1], [e * W0 - .9, lo + k * 3.4 + 3.4, -1], .13, '#8f5030'); } b.beam([-W0, H + .4, 0], [W0, H + .4, 0], .42, '#8d3b2a'); for (let i = 0; i < 14; i++) if (i % 2) b.box(W0 / 7, .46, .46, '#e0a21e', { p: [-W0 + (i + .5) * W0 / 7, H + .4, 0], ink: false });
      const g = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat); ink.name = 'ink'; g.add(new THREE.Mesh(b.build(), propMat), ink); g.children[0].castShadow = true; g.position.set(x, y, z); g.rotation.y = w; scene.add(g);
      N.side.forEach((side, i) => { const p = new THREE.Group(), m = new THREE.Mesh(G[0], propMat), k = new THREE.Mesh(G[1], inkMat); k.name = 'ink'; m.castShadow = true; m.position.y = k.position.y = -N.rope; p.add(new THREE.Mesh(rope, dark), m, k); p.position.set(side, H, 0); g.add(p); this.balls.push({ p, x: x + Math.cos(w) * side, z: z - Math.sin(w) * side, y: y + H, sn: Math.sin(w), cs: Math.cos(w), phase: u * 40 + i * 2.1, a: 0, v: 0, bx: 0, by: 0, bz: 0 }); });
    }
  },
  update(dt, t) {
    const N = R$.ball, clock = M.g === 'lap' && M.ph === 'race' ? R$.maxSeconds - M.t : 0;   // the shared race clock keeps them the same in every browser. After the first car is home it only has to look right
    this.time = M.r && Object.keys(M.r).length || !clock ? (this.time || 0) + dt : clock; for (const b of this.balls) { const f = this.time * TAU / N.seconds + b.phase; b.a = Math.sin(f) * N.swing; b.v = Math.cos(f) * N.swing * TAU / N.seconds * N.rope; b.p.rotation.z = b.a; const o = Math.sin(b.a) * N.rope; b.bx = b.x + b.cs * o; b.bz = b.z - b.sn * o; b.by = b.y - Math.cos(b.a) * N.rope; }
    if (game.mode !== 'play' || Battle.held()) return;
    for (const F of Battle.locals()) {
      const T = F.T; if (T.grounded && !(F.padded > t)) for (const p of this.pads) { const dx = T.x - p.x, dz = T.z - p.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9 || Math.abs(dx * p.cs - dz * p.sn) > 4 || Math.abs(dx * p.sn + dz * p.cs) > 5) continue; F.padded = t + 1.5; F.fx.super = Math.max(F.fx.super, t + R$.padSeconds); T.boostAt = t; T.vx += p.sn * 9; T.vz += p.cs * 9; Sound.blip('sawtooth', 90, 460, .5, F.me ? .3 : .3 * clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 150, 0, 1)); if (F.me) cam.shake = Math.max(cam.shake, .2); break; }
      if (on(F, 'safe') || F.struck > t) continue; for (const b of this.balls) { const dx = T.x - b.bx, dz = T.z - b.bz, d = Math.hypot(dx, dz); if (d > 2.3 + F.V.rad + .5 || Math.abs(T.y + 1 - b.by) > 3.3) continue; F.struck = t + 1.2; const e = Math.sign(b.v) || 1; Battle.fling(F, b.cs * e, -b.sn * e, N.push, 6); Battle.hurt(F, N.damage, '', 'ball'); if (Math.hypot(b.bx - truck.x, b.bz - truck.z) < 150) Sound.crash(1.8, null, F.me ? 1 : .5); break; }
    }
  },
};
const LapArt = {                               // the edges, start line, pads and arrows, painted on the sand, and the arches
''')
    sub("const pos = [], col = [], c = new THREE.Color(), quad","const pos = [], col = [], G0 = new THREE.Group(), c = new THREE.Color(), quad")
    sub("w = LAP.w; quad(lapAt(s, e * w), lapAt(s, e * (w + .75)), lapAt(t, e * w), lapAt(t, e * (w + .75)), i % 4 < 2 ? '#b8452b' : '#ecdcb8'); }",
        "w = LAP.w, a = lapAt((s + t) / 2, e * w), k = lapCut(a[0], a[1]); if (k.cut && k.dist < k.cut.w + .5) continue; quad(lapAt(s, e * w), lapAt(s, e * (w + .9)), lapAt(t, e * w), lapAt(t, e * (w + .9)), i % 4 < 2 ? '#b8452b' : '#ecdcb8'); }\n    for (const C of LAP.cuts) { const m = Math.round(C.len / 2.5); for (let i = 0; i < m; i++) for (const e of [1, -1]) { const a = i / m * C.len, d = (i + 1) / m * C.len, q = cutAt(C, a, e * C.w); if (lapMain(q[0], q[1]).dist < LAP.w + .8) continue; quad(cutAt(C, a, e * C.w), cutAt(C, a, e * (C.w + .6)), cutAt(C, d, e * C.w), cutAt(C, d, e * (C.w + .6)), i % 4 < 2 ? '#33292a' : '#e0a21e'); } }\n    const arrow = (at, k, col) => { for (const e of [1, -1]) { const p = (f, r) => [at[0] + Math.sin(at[2]) * f + Math.cos(at[2]) * r, at[1] + Math.cos(at[2]) * f - Math.sin(at[2]) * r]; for (let q = 0; q < 3; q++) { const u = q / 3, v = (q + 1) / 3; quad(p((1 - u) * 2.2 * k, e * u * 3 * k), p((1 - u) * 2.2 * k - 1.3 * k, e * u * 3 * k), p((1 - v) * 2.2 * k, e * v * 3 * k), p((1 - v) * 2.2 * k - 1.3 * k, e * v * 3 * k), col); } } };\n    for (const p of Track.pads) for (let i = -1; i < 2; i++) arrow([p.x + p.sn * (i * 3 - 1), p.z + p.cs * (i * 3 - 1), p.w], 1.2, i ? '#ff7a1e' : '#ffd23a'); for (const C of LAP.cuts) for (let i = 0; i < 3; i++) arrow(cutAt(C, 4 + i * 5), 1, '#e0a21e');")
    sub("for (let r = 0; r < 3; r++) for (let i = 0; i < 20; i++) { const a = -LAP.w + i * LAP.w / 10, b = a + LAP.w / 10,","for (let r = 0; r < 3; r++) for (let i = 0; i < 36; i++) { const a = -LAP.w + i * LAP.w / 18, b = a + LAP.w / 18,")
    sub("for (let i = 0; i < 12; i++) { const x = -W0 + (i + .5) * W0 / 6; b.box(W0 / 6 - .1,","for (let i = 0; i < 24; i++) { const x = -W0 + (i + .5) * W0 / 12; b.box(W0 / 12 - .1,")
    sub("H = 8.6;","H = 10.5;")
    sub("for (let y = 0; y < 4; y++) { const o = y * 2.3; b.beam(","for (let y = 0; y < 5; y++) { const o = y * 2.3; b.beam(")
    sub("const G = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat); ink.name = 'ink'; G.add",r'''
    { // over the shortcuts: bare barn trusses, and the ribs of something very large
      const put = (B, [x, z, w]) => { const g = new THREE.Group(), ink = new THREE.Mesh(B[1], inkMat); ink.name = 'ink'; g.add(new THREE.Mesh(B[0], propMat), ink); g.children[0].castShadow = true; g.position.set(x, groundAt(x, z), z); g.rotation.y = w; scene.add(g); }, made = q => [q.build(), q.hull()];
      const [barn, , bones] = LAP.cuts, t = new Builder(), r = new Builder(), w = barn.w + 1.6, v = bones.w + 1.3; for (const e of [1, -1]) t.beam([e * w, -1, 0], [e * w, 5.2, 0], .36, '#6b4a38').beam([e * w, 5, 0], [0, 8.4, 0], .3, '#5d4334').beam([e * w, 3, 0], [e * (w - 2.6), 6, 0], .2, '#7a5641').box(2.4, 3.6, .14, '#94705a', { p: [e * (w + 1.2), 1.7, .1], r: [0, 0, .04 * e] }); t.beam([-w, 5.2, 0], [w, 5.2, 0], .26, '#5d4334'); const T = made(t); for (let i = 0; i < 9; i++) put(T, cutAt(barn, barn.len * .36 + i * 6));
      for (const e of [1, -1]) { let p = [e * v, -1, 0]; for (let i = 1; i <= 7; i++) { const a = i / 7 * 1.28, q = [e * v * Math.cos(a) * (1 + .22 * Math.sin(a * 2)), -1 + Math.sin(a) * 10.5, .5 * Math.sin(a * 2)]; r.beam(p, q, .85 - i * .085, i % 2 ? BONEC : '#e6d9b8'); p = q; } } const B = made(r); for (let i = 0; i < 11; i++) put(B, cutAt(bones, bones.len * .3 + i * 11));
    }
    const G = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat); ink.name = 'ink'; G.add''')
    sub("Battle.init(); LapArt.init();","Battle.init(); Track.init(); LapArt.init();")
    sub("Smash.update(dt); Dust.update(dt); if","Track.update(dt, uTime.value); Smash.update(dt); Dust.update(dt); if")
    sub("function lapPath(c, at, L) { c.lineJoin = 'round';","function lapPath(c, at, L) { c.lineJoin = c.lineCap = 'round'; const [w0, s0] = L[0]; for (const C of LAP.cuts) for (const [w, s] of [[w0 * .42, s0], [w0 * .22, '#ffb63a']]) { c.beginPath(); for (const p of C.pts) c.lineTo(...at(p)); c.lineTo(...at(C.pts[C.pts.length - 1].next)); c.lineWidth = w; c.strokeStyle = s; c.stroke(); }")
    # ---------- numbers ----------
    cut("    laps: 3, width: 22,","    offSeconds: 5,","    laps: 3, width: 44,     // metres from edge to edge\n")
    cut("    ramps: [[.13,","  },\n",r'''    hills: [[.30, .035, 6], [.455, .03, 5], [.63, .035, 7], [.77, .03, 5], [.90, .045, 6]],   // where, half length (shares of a lap), metres high
    pads: [[.066, 0], [.232, -9], [.345, 8], [.505, -8], [.61, 0], [.84, 9], [.935, -8], [.30, 0, 'canyon'], [.72, 0, 'barn'], [.12, 0, 'bones']],   // boost pads: where, metres left of the middle, on which shortcut
    padSeconds: 1.1,
    ball: { at: [.272, .318], side: [-13, 0, 13], high: 14, rope: 11.6, swing: 1.05, seconds: 3.6, damage: 14, push: 17 },   // wrecking balls: where they hang, height, length and time of a swing
    ramps: [[.0358, 14.5, 'hump', 12, 26, 2.8], [.0358, -14.5, 'hump', 12, 26, 2.8], [.155, 8, 'kick', 11, 13, 2.6], [.355, -10, 'kick', 11, 13, 2.6], [.425, 0, 'hump', 14, 24, 2.4], [.595, 11, 'kick', 11, 13, 2.6], [.665, -11, 'kick', 11, 13, 2.6], [.755, -13, 'kick', 11, 14, 3], [.755, 0, 'kick', 11, 14, 3], [.755, 13, 'kick', 11, 14, 3], [.88, 10, 'hump', 12, 24, 2.4], [.965, 0, 'kick', 13, 15, 3], [.42, 0, 'kick', 11, 15, 2.9, 'canyon']],   // where (share of a lap), metres left of the middle, shape, width, length, height, shortcut
    blocks: [[.095, 12, 'tyres'], [.118, 0, 'bus'], [.128, 1, 'box'], [.138, 0, 'bus'], [.148, -1, 'box'], [.172, -11, 'wreck'], [.186, 9, 'barrels'], [.2, -4, 'crates'], [.256, 12, 'wreck'], [.295, -14, 'barrels'], [.295, 6, 'tyres'],
      [.382, 9, 'box'], [.396, -9, 'boxes'], [.41, 9, 'boxes'], [.445, -10, 'boxes'], [.46, 10, 'box'], [.475, -4, 'barrels'], [.525, 7, 'tyres'], [.543, -8, 'crates'], [.562, 8, 'tyres'], [.58, -6, 'barrels'], [.625, 0, 'wall'], [.645, 0, 'wall'], [.685, 8, 'wreck'],
      [.722, 9, 'wreck'], [.735, -9, 'crates'], [.785, 0, 'bus'], [.8, 11, 'barrels'], [.815, -9, 'tyres'], [.862, -10, 'box'], [.895, -2, 'box'], [.907, -2, 'box'], [.919, -2, 'box'], [.945, 8, 'wreck'],
      [.3, 0, 'wall', 'barn'], [.36, 0, 'wall', 'barn'], [.5, 3, 'crates', 'barn'], [.62, 0, 'wall', 'barn'], [.53, -2.5, 'wreck', 'canyon'], [.53, 3, 'wreck', 'canyon'], [.57, 0, 'barrels', 'canyon'], [.42, 3.5, 'spikes', 'bones'], [.56, -3.5, 'crates', 'bones'], [.7, 3.5, 'barrels', 'bones']],
''')
