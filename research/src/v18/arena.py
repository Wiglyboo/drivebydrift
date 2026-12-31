def arena(sub, cut):
    # ===== numbers =====
    sub("  race: {                   // Death race: laps", """  arena: {                  // Arena: everyone against everyone in a colosseum, most wrecks wins
    at: [-690, 400], radius: 115,                        // where it stands, metres from the middle to the wall
    seconds: 240, endSeconds: 16, cars: 8,               // length of a match, final standings, cars on the sand
    mound: 4.2, rim: 2.6,                                // height of the hill in the middle, and of the bank along the wall
    pillars: 8, lateSeconds: 20,                         // broken columns to hide behind; nobody can join in the last seconds
  },
  race: {                   // Death race: laps""")
    sub("    place: [100, 75, 60, 50, 40, 30, 20, 10],            // points for the finishing place. Wrecks pay battle.killZone on top\n", "")
    sub("PROTOCOL = 14", "PROTOCOL = 15")
    # ===== ground =====
    sub("const SITES = CAMPS.slice();", """const SITES = CAMPS.slice();
const P$ = CONFIG.arena, PIT = { X: P$.at[0], Z: P$.at[1], R: P$.radius, out: P$.radius + 27, H: 0, things: [] };   // the colosseum: a flat floor, a hill in the middle, a bank that rises to the wall
{ const c = { name: 'The Colosseum', X: PIT.X, Z: PIT.Z, r: PIT.out + 10, yaw: 0, kind: 'pit' }; CAMPS.push(c); PIT.camp = c; }
const pitLift = (x, z) => { const d = Math.hypot(x - PIT.X, z - PIT.Z); return d > PIT.R + 6 ? 0 : P$.mound * (1 - smooth(9, 27, d)) + P$.rim * smooth(PIT.R - 17, PIT.R - 1, d) * (1 - smooth(PIT.R + 1, PIT.R + 6, d)); };""")
    sub("c.site ? (c.kind ? .14 : .3) : .06)", "c.kind === 'pit' ? 0 : c.site ? (c.kind ? .14 : .3) : .06)")
    sub("smooth(LAP.w - 5, LAP.w + 16, far)); }\n  return h;", "smooth(LAP.w - 5, LAP.w + 16, far)); }\n  if (Math.abs(x - PIT.X) < PIT.R + 6 && Math.abs(z - PIT.Z) < PIT.R + 6) h += pitLift(x, z);\n  return h;")
    sub("for (const c of CAMPS) addCamp(c);", "for (const c of CAMPS) addCamp(c); PIT.H = PIT.camp.H;")
    sub("  // Scrap Arena: four kickers facing the middle and a big table\n", """  // the colosseum: kickers along the wall that throw you over the containers, and tables between the hill and the columns
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, q = a + Math.PI / 4; addRamp('kick', PIT.X + Math.sin(a) * 86, PIT.Z + Math.cos(a) * 86, a + Math.PI / 2, 10, 13, 2.4); addRamp('hump', PIT.X + Math.sin(q) * 40, PIT.Z + Math.cos(q) * 40, q + Math.PI / 2, 10, 20, 1.8); }
  // Scrap Arena: four kickers facing the middle and a big table
""")
    # ===== things on the sand =====
    sub("  spikes: { max: 160,", """  pillar: { max: 24, t: 5000, r: 1.75, top: 9, bits: ['#d8b680', '#bd9460'], make: b => {   // a broken column. Nothing knocks it down
    b.box(4, .7, 4, '#b98f5c', { p: [0, .2, 0] }).cyl(1.75, 1.85, .6, 14, '#d8b680', { p: [0, .8, 0] }); for (let i = 0; i < 4; i++) b.cyl(1.38 - i * .02, 1.42 - i * .02, 1.95, 12, i % 2 ? '#d2ae78' : '#c9a26b', { p: [Math.sin(i * 4) * .07, 2.05 + i * 1.96, Math.cos(i * 4) * .07], r: [0, i * .3, 0], shade: .16 }); b.add(new THREE.IcosahedronGeometry(1.35, 1), '#b98f5c', { p: [.1, 9, 0], s: [1, .45, 1], jitter: .5 });
    b.cyl(1.5, 1.5, .5, 12, '#a33a26', { p: [0, 3, 0], ink: false }); for (let i = 0; i < 3; i++) b.add(new THREE.IcosahedronGeometry(.55, 0), '#c9a26b', { p: [Math.sin(i * 2.3) * 2.3, .2, Math.cos(i * 2.3) * 2.3], jitter: .3, seed: i }); } },
  spikes: { max: 160,""")
    sub("  const n = c.sheds, big = n >= 5,", """  if (c.kind === 'pit') {
    const N = P$.pillars, ring = (n, r, off, fn) => { for (let i = 0; i < n; i++) { const a = (i + off) / n * TAU; fn(Math.sin(a) * r, Math.cos(a) * r, a, i); } }, thing = (x, z, r) => PIT.things.push([c.X + x, c.Z + z, r]), rust = () => ({ tint: pick(TINTS.box, R()), sink: .05 });
    ring(N, 61, .5, (x, z, a, i) => { put(1, 'pillar', x, z, a, 0, { sy: [1, .62, .85, .5][i % 4] }); thing(x, z, 2.6); });
    ring(4, 86, .285, (x, z, a) => { put(1, 'container', x, z, a, 0, rust()); thing(x, z, 5.4); });   // where the kickers throw you
    ring(4, 76, .64, (x, z, a, i) => { put(1, i % 2 ? 'bus' : 'wreck', x, z, a + .9, 0, { tint: pick(i % 2 ? TINTS.bus : TINTS.rust, R()), sink: .2 }); thing(x, z, i % 2 ? 5.4 : 3); });
    ring(8, 98, .5, (x, z, a, i) => { if (i % 2) for (const e of [-1.4, 0, 1.4]) put(0, 'tyres', x + Math.cos(a) * e, z - Math.sin(a) * e, 0, 0); else for (let k = 0; k < 6; k++) put(0, 'barrel', x + (k % 3 - 1) * 1.1, z + (k > 2 ? 1.1 : 0), 0, 0, { tint: pick(TINTS.barrel, R()) }); });
    ring(4, 49, 0, (x, z, a) => { for (const e of [-1.3, 0, 1.3]) put(0, 'crate', x + Math.cos(a) * e, z - Math.sin(a) * e, a, 0); }); ring(6, 71, .3, (x, z, a) => put(0, 'scrap', x, z, a, 0)); return;
  }
  const n = c.sheds, big = n >= 5,""")
    sub("const LANES = [SUPER,", """// the colosseum has its own: a homing missile on top of the hill, one ring near the hill and one near the wall
for (const [n, r, off, first] of [[1, 0, 0, 1], [4, 34, 0, 0], [8, 74, 0, 0], [4, 103, .5, 2]]) for (let i = 0; i < n; i++) { const a = (i + off) / n * TAU, x = PIT.X + Math.sin(a) * r, z = PIT.Z + Math.cos(a) * r; SPOTS.push({ x, z, y: groundAt(x, z), n: 0, down: 0, pit: true, col: first + i, row: 0 }); }
const LANES = [SUPER,""")
    sub("return s.lap ? LANES[(s.col + s.row * 2 + s.n) % 5]", "return s.lap || s.pit ? LANES[(s.col + s.row * 2 + s.n) % 5]")
    sub("s.down = this.on && !s.lap ? 1e9 : 0;", "s.down = this.on && !s.lap || Pit.on && !s.pit ? 1e9 : 0;")
    # ===== the mode =====
    sub("const Race = {                                 // Death race: progress", r"""const MODES = ['lap', 'zone', 'pit'], MODE = m => MODES.includes(m) ? m : 'lap';
const Pit = {                                  // Arena: the colosseum, its rules and its walls
  get on() { return M.g === 'pit' && M.ph !== 'lobby'; },
  slot(i) { const a = (i + .5) / P$.cars * TAU, r = PIT.R - 22; return [PIT.X + Math.sin(a) * r, PIT.Z + Math.cos(a) * r, a + Math.PI]; },
  back(F) {                                    // after a wreck: the same place, or the nearest free sand next to it. Nose toward the middle
    if (!F.fell) return this.slot(Math.floor(Math.random() * P$.cars)); const [ox, oz] = F.fell, L = Battle.fighters().filter(o => o !== F && !o.dead); let x = ox, z = oz;
    for (let i = 0; i < 70; i++) { const a = i * 2.4, r = i ? 3 + i * .9 : 0; x = ox + Math.sin(a) * r; z = oz + Math.cos(a) * r; if (Math.hypot(x - PIT.X, z - PIT.Z) > PIT.R - 7 || L.some(o => Math.hypot(o.T.x - x, o.T.z - z) < 8) || RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 1) || PIT.things.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 3)) continue; return [x, z, Math.atan2(PIT.X - x, PIT.Z - z)]; } return this.slot(Math.floor(Math.random() * P$.cars));
  },
  begin() { Object.assign(M, { f: null, d: [PIT.X, PIT.Z, 0], k: {}, q: {}, x: {}, h: '', i: 0, s: {}, r: {}, w: '', u: 1, a: Battle.shuffled() }); M.n++; Battle.phase('start', B$.startSeconds); },
  run(dt) {                                    // host only
    M.t -= dt; if (M.t <= 0) {
      if (M.ph === 'start') Battle.phase('fight', P$.seconds); else if (M.ph === 'fight') { const w = Battle.table()[0]; M.w = w && Battle.kills(w.id) ? w.id : ''; Battle.phase('end', P$.endSeconds); }
      else { M.d = null; M.b = []; Battle.phase('lobby', 0); return; }
    }
    if (M.ph !== 'end') Battle.crew(); if (M.h && !Battle.byId(M.h)?.live) Battle.hunt(); if (performance.now() - Battle.sent > 1000) Battle.tell();
  },
  wall(T, V) {                                 // the inner wall keeps everyone in, at any height. You scrape along it and keep most of your speed. From outside the building is solid too
    const dx = T.x - PIT.X, dz = T.z - PIT.Z; if (Math.abs(dx) > PIT.out + 6 || Math.abs(dz) > PIT.out + 6) return; const mid = Math.hypot(dx, dz) || 1; if (mid < PIT.R - 7) return; const inside = mid < PIT.R + 12, sg = inside ? 1 : -1; let deep = 0, nx = 0, nz = 0;
    for (const o of V.hull) { const x = dx + Math.sin(T.yaw) * o, z = dz + Math.cos(T.yaw) * o, d = Math.hypot(x, z) || 1, p = inside ? d - (PIT.R - V.rad) : PIT.out + V.rad - d; if (p > deep) { deep = p; nx = x / d * sg; nz = z / d * sg; } } if (!deep) return;
    T.x -= nx * deep; T.z -= nz * deep; const vo = T.vx * nx + T.vz * nz; if (vo <= 0) return; const k = clamp(vo * .008, 0, .14); T.vx = (T.vx - nx * vo * 1.15) * (1 - k); T.vz = (T.vz - nz * vo * 1.15) * (1 - k);
    let tx = -nz, tz = nx; if (T.vx * tx + T.vz * tz < 0) { tx = -tx; tz = -tz; } if (vo < 30 && Math.sin(T.yaw) * nx + Math.cos(T.yaw) * nz > 0) T.yaw += clamp(wrapPi(Math.atan2(tx, tz) - T.yaw), -.6, .6) * .14;
    if (vo > 2.5 && !(T.railCool > now())) { T.railCool = now() + .3; const near = Math.hypot(T.x - truck.x, T.z - truck.z) < 90; if (T === truck) cam.shake = Math.max(cam.shake, Math.min(.35, vo * .025)); if (near) { Sound.crash(clamp(vo / 16, .2, .9), null, T === truck ? .8 : .3); for (let i = 0; i < 6; i++) Dust.emit(T.x + nx * V.rad, T.y + .8, T.z + nz * V.rad, T.vx * .6 + (Math.random() - .5) * 5, 2 + Math.random() * 4, T.vz * .6 + (Math.random() - .5) * 5, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); } }
  },
  hits(x, y, z) { const d = Math.hypot(x - PIT.X, z - PIT.Z); return d > PIT.R && d < PIT.out && y < PIT.H + 24; },   // has a missile hit the building?
  column(x, y, z) { return Math.abs(x - PIT.X) < PIT.R && Math.abs(z - PIT.Z) < PIT.R && PIT.things.some(o => o[2] === 2.6 && y < PIT.H + 6 && Math.hypot(o[0] - x, o[1] - z) < 2.2); },
  goal(b) {                                    // computer drivers: hurt = find a toolbox, else charge someone, then collect and circle, then charge again. Around whatever stands in the way
    const T = b.T, m = b.mind, t = now(), d = (x, z) => Math.hypot(x - T.x, z - T.z), inside = (x, z) => Math.hypot(x - PIT.X, z - PIT.Z) < PIT.R - 6; m.cap = 99; let g = null;
    const find = (ok, far) => { let q = null, qd = far; SPOTS.forEach((s, i) => { if (!s.pit || s.down > t) return; const e = d(s.x, s.z); if (e < qd && e > 5 && ok(lying(i))) { qd = e; q = s; } }); return q && [q.x, q.z]; };
    if (b.hp < b.max * .45) g = find(k => k === FIX, 140);
    if (!g) { const foes = Battle.fighters().filter(F => F !== b && !F.dead && !F.paused && !on(F, 'safe')).map(F => [d(F.T.x, F.T.z) * (F.id === m.last ? 1.4 : 1) * (F.id === M.h ? .75 : 1) * (.8 + hash(b.bot * 31 + F.id.length, Math.floor(t / 9) + F.id.charCodeAt(F.id.length - 1)) * .7), F]).sort((p, q) => p[0] - q[0])[0];
      if (foes && t > (m.rest || 0)) { m.charge ||= t + 5 + Math.random() * 2; if (t < m.charge) { const O = foes[1].T, e = d(O.x, O.z), l = Math.min(1.1, e / 36); if (e < 45 && e > 9) m.push = t + .4; g = [O.x + O.vx * l, O.z + O.vz * l]; if (!inside(...g)) g = [O.x, O.z]; } else { m.last = foes[1].id; m.charge = 0; m.rest = t + 3 + Math.random() * 4; m.roam = null; } } }
    if (!g) g = find(k => k === MISSILE ? b.slots.includes(0) : k === FIX ? b.hp < b.max * .85 : T.boost < .7, 70);
    if (!g) { if (!m.roam || t > m.roamTo || d(...m.roam) < 14) { const a = Math.atan2(T.x - PIT.X, T.z - PIT.Z) + (b.bot % 2 ? 1 : -1) * (.6 + Math.random() * .8), r = 30 + Math.random() * 68; m.roam = [PIT.X + Math.sin(a) * r, PIT.Z + Math.cos(a) * r]; m.roamTo = t + 5; } g = m.roam; }
    const gx = g[0] - T.x, gz = g[1] - T.z, far = Math.hypot(gx, gz) || 1, ux = gx / far, uz = gz / far, reach = Math.min(far, 12 + T.speed * .9); let near = reach, turn = 0; for (const o of PIT.things) { const x = o[0] - T.x, z = o[1] - T.z, a = x * ux + z * uz, s = x * uz - z * ux, w = o[2] + b.V.rad + 1.2; if (a > 0 && a < near + o[2] && Math.abs(s) < w) { near = a; turn = (s > 0 ? -1 : 1) * (w + 1.5 - Math.abs(s)); } }
    if (turn) { const a = Math.max(near, 6); return [T.x + ux * a + uz * turn, T.z + uz * a - ux * turn]; } return g;
  },
  chart(c, X, Y, k) { c.beginPath(); c.arc(X(PIT.X), Y(PIT.Z), PIT.R * k, 0, TAU); c.lineWidth = 9; c.strokeStyle = '#8e3a22'; c.stroke(); c.fillStyle = 'rgba(243,220,174,.45)'; c.fill(); for (const o of PIT.things) { c.beginPath(); c.arc(X(o[0]), Y(o[1]), o[2] * k * 1.3, 0, TAU); c.fillStyle = '#6b4a38'; c.fill(); } },
  view(p) {                                    // the camera stays inside the wall and climbs instead
    const dx = p.x - PIT.X, dz = p.z - PIT.Z, d = Math.hypot(dx, dz), lim = PIT.R - 1.4; if (d < lim || Math.hypot(truck.x - PIT.X, truck.z - PIT.Z) > PIT.R + 1) return 0; const k = lim / d; p.x = PIT.X + dx * k; p.z = PIT.Z + dz * k; p.y += Math.min(9, (d - lim) * .8); return clamp((d - lim) / 9, 0, 1);
  },
  cheer: 0, crowd: [], parts: null, fires: [],
  init() {                                     // the building, in twelve pieces so that only what you look at is drawn
    const N = 48, R = PIT.R, dA = TAU / N, G = this.parts = new THREE.Group(); scene.add(G); G.position.set(PIT.X, PIT.H, PIT.Z); const wide = r => 2 * r * Math.tan(dA / 2) + .06, stone = ['#d8b680', '#c9a26b', '#d2ae78', '#bd9460'], rust = ['#8f5030', '#a35a34', '#b06a3c', '#7d6a58'], J = 9, step = 2.2, rise = 1.45, top = 5.2 + J * rise, r1 = R + 1.4 + J * step, base = r => heightFn(PIT.X + r, PIT.Z) - PIT.H;
    const upper = i => { const q = ((i - 5) % N + N) % N; return q < 21 ? 2 : q === 21 || q === N - 1 ? 1.5 : q > 38 || q < 26 ? 1 : hash(i, 71) > .45 ? 1 : .5; };   // how much of the arcade still stands there
    for (let s = 0; s < 12; s++) {
      const b = new Builder(); for (let i = s * 4; i < s * 4 + 4; i++) {
        const a = (i + .5) * dA, sn = Math.sin(a), cs = Math.cos(a), box = (w, h, d, col, r, y, x = 0, o = {}, tilt = 0, pitch = 0) => b.box(w, h, d, col, { p: [sn * r + cs * x, y, cs * r - sn * x], r: [pitch, a, tilt, 'YXZ'], ...o }), gate = i % 12 === 0, c = stone[i % 4];
        const lo = P$.rim - .2; if (gate) { const w = wide(R); for (const e of [1, -1]) box(w / 2 - 3.4, 6, 1.2, '#b98f5c', R + .6, 2.8, e * (w / 4 + 1.7)); box(w, 1.5, 1.8, '#8e3a22', R + .4, 7.2); box(7, 6, .3, '#241c20', R + 1.1, 3.4, 0, { ink: false }); for (let k = -3; k <= 3; k++) box(.22, 5.6, .22, '#5b6470', R + .3, 3.6, k * .95); for (const y of [3.6, 5.2]) box(6.8, .2, .2, '#5b6470', R + .22, y); const S = a + Math.PI; b.skull(sn * (R - .7), 7.3, cs * (R - .7), 3, [0, S, 0]); }
        else { box(wide(R), 6, 1.2, c, R + .6, 2.4, 0, { shade: .22 }); for (let k = -1; k <= 1; k++) if (hash(i * 3 + k, 12) > .25) box(4.3, 1.7 + hash(i, k + 5) * .5, .14, rust[(i * 3 + k + 8) % 4], R - .05, lo + 1.15, k * 4.9, {}, (hash(i, k + 9) - .5) * .07); for (let k = 0; k < 4; k++) box(wide(R) / 4, .55, 1.5, (i * 4 + k) % 2 ? '#ecdcb8' : '#b8452b', R + .5, 5.35, (k - 1.5) * wide(R) / 4, { ink: false }); if (i % 4 === 2) box(1.7, .5, 1.7, '#5d4334', R + 1, 5.8); }
        for (let j = 0; j < J; j++) { const r = R + 1.5 + (j + .5) * step, y = 5.2 + (j + 1) * rise - rise, aisle = i % 4 === 3; box(wide(r + step / 2), rise + .5, step, stone[(i + j * (j % 3 === 0 ? 1 : 0)) % 4], r, y - .25, 0, { ink: j % 3 === 0, shade: .3 }); if (aisle) for (const h of [0, .72]) box(2, .72, step / 2, '#a57b4c', r + (h ? step / 4 : -step / 4), y + rise / 2 - .1 + h - .25, 0, { ink: false }); }
        // the outer wall with its arches
        const W = wide(r1 + 2), U = upper(i), arch = (y, h, r, dark) => { for (const e of [1, -1]) { const x = e * W / 4; if (dark) box(W / 2 - 2.6, h - 2, .3, '#4a3428', r + 1.25, y + h / 2 - 1, x, { ink: false }); else { box(1.7, h, 1.8, c, r, y + h / 2, x - W / 4 + .85 - (e > 0 ? .85 : 0)); if (e > 0) box(.9, h, 1.8, c, r, y + h / 2, W / 2 - .45); for (const f of [1, -1]) box(1.9, .8, 1.6, c, r, y + h - 1, x + f * (W / 4 - 1.6), { ink: false }, f * -.75); } } };
        box(W, top + 3, 2.2, c, r1 + 1, top / 2 - 1.5, 0, { shade: .25 }); arch(.5, 7, r1 + 1, 1); arch(9.2, 7, r1 + 1, 1); box(W, .7, 3, '#b98f5c', r1 + 1, 8.6); box(W, .9, 3.2, '#b98f5c', r1 + 1, top + .3);
        if (U >= 1) { arch(top + .7, 6.6, r1 + 1); box(W, 1.2, 2.6, '#b98f5c', r1 + 1, top + 7.9); } else { box(1.7, 3 + hash(i, 3) * 3, 1.8, c, r1 + 1, top + 2, -W / 4); box(1.5, 1.6 + hash(i, 4) * 3, 1.8, stone[(i + 1) % 4], r1 + 1, top + 1.3, W / 5); }
        if (U >= 2) { arch(top + 8.4, 5.6, r1 + 1); box(W, 1.4, 2.8, '#b98f5c', r1 + 1, top + 14.6); } else if (U > 1) { box(1.7, 5, 1.8, c, r1 + 1, top + 11, W / 4 * (i % N === 26 ? -1 : 1)); box(W / 2, 2, 2, c, r1 + 1, top + 9.3, W / 4 * (i % N === 26 ? -1 : 1)); }
        if (i % 6 === 3 && U >= 1) { box(4.4, 9.5, .14, '#a33a26', r1 - .4, top + 2.6); box(4.6, .3, .3, '#5d4334', r1 - .45, top + 7.4); box(4.4, .7, .1, '#ecdcb8', r1 - .5, top - .9, 0, { ink: false }); b.skull(sn * (r1 - .7), top + 3.4, cs * (r1 - .7), 4, [0, a + Math.PI, 0]); }
      }
      const g = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat), m = new THREE.Mesh(b.build(), propMat); ink.name = 'ink'; m.castShadow = m.receiveShadow = true; g.add(m, ink); G.add(g);
    }
    for (let i = 0; i < N; i++) if (i % 4 === 2) { const a = (i + .5) * dA; this.fires.push([PIT.X + Math.sin(a) * (R + 1), PIT.H + 6.3, PIT.Z + Math.cos(a) * (R + 1)]); }
    // the crowd: sixteen blocks that jump one after the other
    const p = new Builder().taper(.62, 1, .42, .75, .8, '#ffffff', { p: [0, .5, 0] }).add(new THREE.IcosahedronGeometry(.24, 0), '#c98f62', { p: [0, 1.22, 0] }).box(.13, .62, .13, '#c98f62', { p: [.36, 1, 0], r: [0, 0, -.4] }).box(.13, .62, .13, '#c98f62', { p: [-.36, 1, 0], r: [0, 0, .4] }), geo = p.build(), cols = ['#b8452b', '#3f7672', '#c08a35', '#6b5a4c', '#8d3b2a', '#d8c6a0', '#566b4c', '#4a4048'].map(q => new THREE.Color(q)), Q = rng(4242), up = new THREE.Quaternion(), yaw = new THREE.Euler();
    for (let k = 0; k < 16; k++) { const L = []; for (let j = 0; j < J; j++) { const r = R + 1.3 + (j + .5) * step, n = Math.floor(r * TAU / 16 / 1.25); for (let i = 0; i < n; i++) { const w = (k + (i + .5) / n) * TAU / 16, seg = Math.floor(w / dA) % N, off = Math.abs(((w / dA) % 1 + 1) % 1 - .5) * dA * r; if (Q() < (j < 2 ? .42 : .56) || seg % 4 === 3 && off < 1.5) continue; L.push([w + (Q() - .5) * .004, r, 5.2 + j * rise + .42, .9 + Q() * .3, cols[Math.floor(Q() * 8)]]); } }
      const m = new THREE.InstancedMesh(geo, propMat, L.length); L.forEach(([w, r, y, s, col], i) => { m.setMatrixAt(i, new M4().compose(new V3(Math.sin(w) * r, y, Math.cos(w) * r), up.setFromEuler(yaw.set(0, w + Math.PI, 0)), new V3(s, s, s)).clone()); m.setColorAt(i, col); }); m.computeBoundingSphere(); G.add(m); this.crowd.push(m); }
  },
  update(dt, t) {
    const d = Math.hypot(camera.position.x - PIT.X, camera.position.z - PIT.Z), show = d < PIT.out + scene.fog.far; if (this.parts.visible !== show) this.parts.visible = show; if (!show) return; this.cheer = Math.max(0, this.cheer - dt * .35);
    const e = .1 + this.cheer * .75; this.crowd.forEach((m, k) => { m.position.y = Math.abs(Math.sin(t * (3 + this.cheer * 3) + k * 2.1)) * e; }); if (d < PIT.R + 90) for (const [x, y, z] of this.fires) if (Math.random() < dt * 16 && Math.hypot(x - camera.position.x, z - camera.position.z) < 170) Dust.emit(x + (Math.random() - .5) * .8, y, z + (Math.random() - .5) * .8, 0, 3 + Math.random() * 2, 0, { life: .6, size: 1.5, grow: -1.6, alpha: 1, gravity: 0, drag: .5, color: Math.random() < .5 ? [1, .55, .15] : [1, .82, .35] });
  },
};
const Race = {                                 // Death race: progress""")
    sub("Track.init(); LapArt.init();", "Track.init(); LapArt.init(); Pit.init();")
    sub("Track.update(dt, uTime.value); Smash", "Track.update(dt, uTime.value); Pit.update(dt, uTime.value); Smash")
    sub("  if (!Race.on) return; const q = lapMain(T.x, T.z), W = LAP.w + .7", "  Pit.wall(T, V); if (!Race.on) return; const q = lapMain(T.x, T.z), W = LAP.w + .7")
    sub("  cam.shake *= Math.exp(-6 * dt);\n", "  const close = Pit.view(cam.pos); cam.shake *= Math.exp(-6 * dt);\n")
    sub("  if (Race.on && Me.prog !== null) { setTruck(", "  if (Pit.on) { Me.fell = [truck.x, truck.z]; setTruck(...Pit.back(Me)); Me.fell = null; cam.init = false; updateChunks(true); return; }\n  if (Race.on && Me.prog !== null) { setTruck(")
    # missiles against columns and walls
    sub("Math.min(s.r, 4) + .3) hit = true; });", "Math.min(s.r, 4) + .3) hit = true; }); if (!hit && Pit.hits(r.x, r.y, r.z)) hit = true;")
    sub("      if (m.life <= 0) { this.gone(m); this.blast(m.x,", "      if (m.life <= 0 || Pit.column(m.x, m.y, m.z)) { this.gone(m); this.blast(m.x,")
    # match plumbing
    sub("mode: load('mode', 'lap') === 'zone' ? 'zone' : 'lap', game: 'lap'", "mode: load('mode', 'lap'), game: 'lap'")
    sub("this.game = kind === 'public' ? 'lap' : this.mode;", "this.game = kind === 'public' ? 'lap' : MODE(this.mode);")
    sub("(this.game === 'lap' ? R$.cars : B$.fillTo) - 1", "(this.game === 'lap' ? R$.cars : this.game === 'pit' ? P$.cars : B$.fillTo) - 1")
    sub("this.game = o[2] === 'zone' ? 'zone' : 'lap';", "this.game = MODE(o[2]);")
    sub("soon() { return M.ph === 'start' ||", "soon() { if (Pit.on) return M.ph === 'start' || M.ph === 'fight' && M.t > P$.lateSeconds; return M.ph === 'start' ||")
    sub("when() { return Race.on ? 'in the next race' :", "when() { return Pit.on ? 'after this match' : Race.on ? 'in the next race' :")
    sub("small = 'A Death race is on. You join the next one.'; }", "small = 'A Death race is on. You join the next one.'; } if (Pit.on) { big = mmss(Math.max(0, M.t) + .99); small = 'An Arena match is about to end. You join the next one.'; }")
    sub("[['Death race', 'lap'], ['Zone battle', 'zone']]", "[['Race', 'lap'], ['Arena', 'pit'], ['Zones', 'zone']]")
    sub("joins ${Race.on ? 'the next race' : 'at the next zone'}", "joins ${Race.on ? 'the next race' : Pit.on ? 'soon' : 'at the next zone'}")
    sub("    M.g = Lobby.game; M.u = 0; if (M.g === 'lap')", "    M.g = Lobby.game; M.u = 0; if (M.g === 'pit') { Pit.begin(); return; } if (M.g === 'lap')")
    sub("    if (Race.on) return F.fell || F.prog > 0", "    if (Pit.on) return Pit.back(F); if (Race.on) return F.fell || F.prog > 0")
    sub("if (Race.on) return Race.slot(i); const [x, z, w] = M.d,", "if (Race.on) return Race.slot(i); if (Pit.on) return Pit.slot(i % P$.cars); const [x, z, w] = M.d,")
    sub("M.ph === 'start' || Race.on ? 'Get ready'", "M.ph === 'start' || Race.on || Pit.on ? 'Get ready'")
    sub("    if (Race.on) { Race.run(dt); return; }", "    if (Race.on) { Race.run(dt); return; } if (Pit.on) { Pit.run(dt); return; }")
    sub("  track(F, t, dt) {                            // is this car losing points right now? Every browser works it out, the host takes the points\n", "  track(F, t, dt) {                            // is this car losing points right now? Every browser works it out, the host takes the points\n    if (Pit.on) { F.losing = false; return; }\n")
    sub("toast(Race.on ? `${R$.laps} laps. Guns unlock after 1 km` : 'Get ready to race')", "toast(Race.on ? `${R$.laps} laps. Guns unlock after 1 km` : Pit.on ? 'Most wrecks wins' : 'Get ready to race')")
    sub("    if (M.ph === 'fight') { Sound.chime(2); }", "    if (M.ph === 'fight') { if (Pit.on) { if (playing) toast('Go!', 1); Sound.chime(5); } else Sound.chime(2); }")
    sub("g: d.g === 'zone' ? 'zone' : 'lap', u:", "g: MODE(d.g), u:")
    sub("(!f && d.ph !== 'lobby' && d.g !== 'lap')", "(!f && d.ph !== 'lobby' && d.g === 'zone')")
    sub("    if (Race.on) return this.lapGoal(b); b.mind.cap = 99;", "    if (Race.on) return this.lapGoal(b); if (Pit.on) return Pit.goal(b); b.mind.cap = 99;")
    sub("{ m.t = Race.on ? .1 :", "{ m.t = Race.on || Pit.on ? .1 :")
    sub("show(on) { if (Race.on) on = false;", "show(on) { if (Race.on || Pit.on) on = false;")
    sub("if (Race.on) Race.chart(c, X, Y, k); if (!big)", "if (Race.on) Race.chart(c, X, Y, k); if (Pit.on) Pit.chart(c, X, Y, k); if (!big)")
    sub("    if (Race.on) { const H = M.h && this.byId(M.h);", "    if (Race.on || Pit.on) { const H = M.h && this.byId(M.h);")
    # ===== who wins: the finishing place in a race, wrecks in the arena, points only in a Zone battle =====
    sub("  table() { return this.fighters().sort(", "  table() { if (Race.on) return Race.order(); if (Pit.on) return this.fighters().sort((a, b) => this.kills(b.id) - this.kills(a.id) || (M.x[a.id] || 0) - (M.x[b.id] || 0)); return this.fighters().sort(")
    sub("rank(id) { if (Race.on) { const i = Race.order().findIndex(", "rank(id) { if (Race.on || Pit.on) { const i = this.table().findIndex(")
    sub("  prize(n) { return R$.place[Math.min(n, R$.place.length) - 1]; },\n", "")
    sub("M.r[F.id] = n; Battle.add(F, this.prize(n)); Battle.arrived(F.id, n);", "M.r[F.id] = n; Battle.arrived(F.id, n);")
    sub("M.w = Battle.table()[0]?.id || ''; Battle.phase('end', R$.endSeconds);", "M.w = Object.keys(M.r).find(id => M.r[id] === 1) || ''; Battle.phase('end', R$.endSeconds);")
    sub("if (n < LATE) gain(Race.on ? Race.prize(n) : this.prize(n));", "if (n < LATE && !Race.on) gain(this.prize(n));")
    sub("  hunt() {\n", "  hunt() {                                     // in the arena it only marks the leader, in a race there is none\n    if (Race.on) { M.h = ''; return; }\n")
    sub("if (pay) { this.add(A, pay + prize);", "if (pay) { if (!Race.on && !Pit.on) this.add(A, pay + prize);")
    sub("if (pay) gain(pay + prize);", "if (pay && !Race.on && !Pit.on) gain(pay + prize);")
    sub("    Fx.boom(V.T.x, V.T.y, V.T.z, 7); if", "    if (Pit.on) Pit.cheer = 1; Fx.boom(V.T.x, V.T.y, V.T.z, 7); if")
    sub("(Race.on && M.ph !== 'end' ? (ro.indexOf(a) + 1 || 99) - (ro.indexOf(b) + 1 || 99) : 0)", "(Race.on || Pit.on ? (ro.indexOf(a) + 1 || 99) - (ro.indexOf(b) + 1 || 99) : 0)")
    sub("const ro = Race.on ? Race.order() : [],", "const ro = Race.on || Pit.on ? Battle.table() : [],")
    sub("a = Race.on ? 'The race starts in' :", "a = Pit.on ? 'The arena opens in' : Race.on ? 'The race starts in' :")
    sub("; } else a = Me.dead ? z :", "; } else if (Pit.on) { const L = Battle.table()[0]; hot = M.t < 30; a = !L || !Battle.kills(L.id) ? 'Wreck everyone' : L === Me ? 'You lead' : `${L.name} leads with ${Battle.kills(L.id)}`; } else a = Me.dead ? z :")
    sub("e.hidden = !H; if (H) { setText(e.firstChild, H === Me ?", "e.hidden = !H || Pit.on; if (H && !Pit.on) { setText(e.firstChild, H === Me ?")
    sub("setText($('best'), Race.on ? Race.tally(Me)", "setText($('best'), Race.on || Pit.on ? Race.tally(Me)")
    sub("classList.toggle('lap', Race.on); const steps = Race.on ? R$.laps : B$.zones", "classList.toggle('lap', Race.on || Pit.on); const steps = Pit.on ? 0 : Race.on ? R$.laps : B$.zones")
    sub("setText(kl, Race.on ? (innerWidth > 520 ? `Finished ${ord(M.r[F.id])}, ` : '') + Race.tally(F) :", "setText(kl, Race.on || Pit.on ? Race.tally(F) :")
    sub("setText(p, String(Battle.points(F.id))); r.className", "setText(p, Race.on || Pit.on ? '' : String(Battle.points(F.id))); r.className")
    # ===== side list and words =====
    sub(" 42px 52px 50px; } .lap #listHead { column-gap", " 42px 52px; } .lap #score { display: none; } .lap #listHead { column-gap")
    sub(".lap #list span { order: 3; text-align: right; font-weight: 700; }", ".lap #list span { display: none; }")
    sub("<span>Deaths</span><span>Points</span>", "<span>Deaths</span>")
    sub("Your finishing place and every wreck pay points, and the most points wins.", "First across the line wins. Wrecks only get rivals out of your way and fill your nitro.")
    sub('<p class="rules"><b>Death race.</b>', '<p class="rules"><b>Arena.</b> Everyone against everyone in a colosseum for 4 minutes. The most wrecks wins, and the gold ring marks the leader.</p>\n  <p class="rules"><b>Death race.</b>')
    sub("The driver with the most wrecks carries a bounty.","In a Zone battle the driver with the most wrecks carries a bounty.")
    sub("const a = (cam.ahead + T.speed * .13) * (1 - cam.lift * .75);","const a = (cam.ahead + T.speed * .13) * (1 - Math.max(cam.lift * .75, close * .9));")
    sub("const c = mapCtx, S = 312, view = 760,","const c = mapCtx, S = 312, view = Pit.on ? 330 : 760,")
