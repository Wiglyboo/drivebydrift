# final.html (live) -> doors.html: arena with a curved wall and six raised doorways
s=open('/tmp/w/v24/final.html').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
# ---- numbers ----
sub("seconds: 240, endSeconds: 15, cars: 8, ","seconds: 240, endSeconds: 15, cars: 6, ")
sub("    mound: 4.2, rim: 2.6,                                // height of the hill in the middle, and of the bank along the wall\n",
"""    curve: [16, 68],                                     // the floor bends up into the wall: radius of the bend in metres, how steep it ends in degrees
    doors: { n: 6, floor: 10.6, lip: 2, ramp: 11, half: 4.6, deep: 46, start: 35, wait: 4, speed: 24, pull: 15 },   // doorways: how many, height of their floor, height and length of the ramp at the edge, half their width, depth, where the car stands, seconds until you are pushed out, speed at the edge (m/s) and how quickly you get there
    offset: { from: 48, full: 16, side: .17, back: .16, turn: 9, quick: 2.2 },   // near the wall the car moves off centre: starts and is full this many metres from the wall, share of the screen sideways and up or down, extra turn toward the arena (degrees)
""")
sub("maxPlayers: 8, ","maxPlayers: 6, ")
sub("const PROTOCOL = 23,","const PROTOCOL = 924,")
sub("out: P$.radius + 27,","out: P$.radius + 50,")
sub("ring(4, 49, 0, (x, z, a) =>","ring(4, 49, .167, (x, z, a) =>")
# ---- the ground: flat, a curve up to the wall, floors in the doorways ----
i=s.index("const pitLift = "); j=s.index("\n",i)
s=s[:i]+"""const BOWL = { r: P$.curve[0], w: P$.curve[0] * Math.sin(P$.curve[1] * Math.PI / 180), h: P$.curve[0] * (1 - Math.cos(P$.curve[1] * Math.PI / 180)) };   // the curved wall: radius, width, height
const D$ = P$.doors, DA = TAU / D$.n;            // doorway i looks to the middle from the angle i * DA
const lane = (x, z) => { const a = Math.round(Math.atan2(x, z) / DA) * DA, q = Math.sin(a), c = Math.cos(a); return [x * q + z * c, x * c - z * q, (Math.round(a / DA) + D$.n) % D$.n]; };   // from the middle of the arena: metres out along the nearest doorway, metres beside its line, its number
function pitLift(x, z) {
  x -= PIT.X; z -= PIT.Z; const { w, h, r } = BOWL, d2 = x * x + z * z; if (d2 < (PIT.R - w) ** 2 || d2 > PIT.out * PIT.out) return 0; const d = Math.sqrt(d2);
  if (d < PIT.R) return r - Math.sqrt(r * r - (d - PIT.R + w) ** 2); const [a, b] = lane(x, z); return Math.abs(b) < D$.half + 1.5 ? D$.floor + kick(a - PIT.R) : h;
}
function kick(m) { return D$.lip * Math.max(0, 1 - Math.max(m, 0) / D$.ramp) ** 2; }   // the ramp at the end of the driveway, m metres before the edge"""+s[j:]
sub("  if (Math.abs(x - PIT.X) < PIT.R + 6 && Math.abs(z - PIT.Z) < PIT.R + 6) h += pitLift(x, z);\n","")
sub("function groundAt(x, z) {","function groundAt(x, z) { return Math.abs(x - PIT.X) < PIT.out && Math.abs(z - PIT.Z) < PIT.out ? landAt(x, z) + pitLift(x, z) : landAt(x, z); }\nfunction landAt(x, z) {")
# ---- layout: nothing solid in front of a doorway ----
sub("for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, q = a + Math.PI / 4; addRamp('kick', PIT.X","for (let i = 0; i < 4; i++) { const a = [15, 75, 195, 255][i] * Math.PI / 180, q = i * Math.PI / 2 + Math.PI / 4; addRamp('kick', PIT.X")
sub("ring(4, 86, .285, (x, z, a) => {","const spots = (r, L, fn) => L.forEach((g, i) => { const a = g * Math.PI / 180; fn(Math.sin(a) * r * PK, Math.cos(a) * r * PK, a, i); }); spots(86, [40.6, 100.6, 220.6, 280.6], (x, z, a) => {")
sub("ring(4, 76, .64, (x, z, a, i) => {","spots(76, [130, 150, 310, 330], (x, z, a, i) => {")
sub("[4, 98 * PK, 0, 0]]","[4, 98 * PK, .5, 0]]")
# ---- rules: where cars start and come back ----
sub("  slot(i) { const a = (i + .5) / P$.cars * TAU, r = PIT.R - 22; return [PIT.X + Math.sin(a) * r, PIT.Z + Math.cos(a) * r, a + Math.PI]; },\n",
"""  slot(i) { const a = i * DA, r = PIT.R + D$.start; return [PIT.X + Math.sin(a) * r, PIT.Z + Math.cos(a) * r, a + Math.PI]; },
  taken(i, F) { return Battle.fighters().some(o => { if (o === F || o.dead) return false; const [a, b, k] = lane(o.T.x - PIT.X, o.T.z - PIT.Z); return k === i && a > PIT.R - 6 && a < PIT.out && Math.abs(b) < 7; }); },
  pick(F, i = -1) { if (i >= 0 && !this.taken(i, F)) return i; const L = [...Array(D$.n).keys()].filter(k => !this.taken(k, F)); return L.length ? L[Math.floor(Math.random() * L.length)] : Math.floor(Math.random() * D$.n); },   // a random free doorway
  door(F, dt, t) {                             // in a doorway: nobody can hit you, you roll out when you accelerate, and after a few seconds in any case
    const T = F.T; if (!F.local || F.dead || !(T.door >= 0)) return; const w = T.door * DA, sn = Math.sin(w), cs = Math.cos(w), a = (T.x - PIT.X) * sn + (T.z - PIT.Z) * cs; if (F.mind) F.mind.back = 0;
    if (a < PIT.R - F.V.wb - 1.2) { T.door = -1; F.fx.safe = 0; return; } F.fx.safe = t + .3; F.mercy = 0; if (Battle.held()) { F.doorAt = t; F.goAt = t + Math.random() * .8; return; }
    const bot = F.bot >= 0, go = bot ? t > F.goAt : T.gas || t - F.doorAt > D$.wait; let v = -(T.vx * sn + T.vz * cs); T.yaw += wrapPi(w + Math.PI - T.yaw) * damp(4, dt);
    if (go && T.grounded && a > PIT.R - 1 && v < D$.speed) { v = Math.min(D$.speed, v + D$.pull * dt); T.vx = -sn * v; T.vz = -cs * v; } else if (!go && bot) T.vx = T.vz = 0;
  },
""")
sub("  back(F) {                                    // after a wreck: the same place, or the nearest free sand next to it. Nose toward the middle\n    if (!F.fell)","  back(F) { return this.slot(this.pick(F)); },   // after a wreck: a random doorway\n  near(F) {                                    // key R: the same place, or the nearest free sand next to it. Nose toward the middle\n    if (!F.fell)")
sub("Math.hypot(x - PIT.X, z - PIT.Z) > PIT.R - 7 ||","Math.hypot(x - PIT.X, z - PIT.Z) > PIT.R - 17 ||")
sub("setTruck(...Pit.back(Me)); Me.fell = null;","if (truck.door >= 0) return; setTruck(...Pit.near(Me)); Me.fell = null;")
sub("return Pit.slot(i % P$.cars); const [x, z, w] = M.d","return Pit.slot(Pit.pick(F, i % D$.n)); const [x, z, w] = M.d")
sub("F.fell = null; F.off = 0; F.lastBy = '';","F.fell = null; F.off = 0; F.lastBy = ''; T.door = -1; if (Pit.on) { const [a, , k] = lane(T.x - PIT.X, T.z - PIT.Z); if (a > PIT.R) T.door = k; F.doorAt = now(); F.goAt = now() + .3 + Math.random() * 1.2; F.mercy = 0; F.fx.safe = now() + .5; }")
sub("    if (Pit.on) { F.losing = false; return; }","    if (Pit.on) { F.losing = false; Pit.door(F, dt, t); return; }")
sub("on(F, 'invis') || !F.me && game.mode === 'play' && Math.hypot(T.x - camera.position.x, T.z - camera.position.z) < F.V.wb + 4.5 || left > 0 && M.ph !== 'start'","on(F, 'invis') || !F.me && game.mode === 'play' && Math.hypot(T.x - camera.position.x, T.z - camera.position.z) < F.V.wb + 4.5 || left > 0 && !Pit.on && M.ph !== 'start'")
sub("t < this.tipTo ? this.tip : M.ph !== 'start' && on(Me, 'safe')","truck.door >= 0 && Pit.on && M.ph === 'fight' ? `Drive! ${Math.max(1, Math.ceil(D$.wait - t + (Me.doorAt || t)))}` : t < this.tipTo ? this.tip : M.ph !== 'start' && !Pit.on && on(Me, 'safe')")
# walls: the doorway keeps you in line, everybody else stays inside the ring
sub("const mid = Math.hypot(dx, dz) || 1; if (mid < PIT.R - 7) return;","""const mid = Math.hypot(dx, dz) || 1; if (mid < PIT.R - 7) return;
    if (T.door >= 0) { const w = T.door * DA, sn = Math.sin(w), cs = Math.cos(w), a = dx * sn + dz * cs, b = dx * cs - dz * sn, lim = D$.half - V.hw - .1, end = PIT.R + D$.deep - V.hl - 1; let q = clamp(b, -lim, lim) - b, p = Math.min(0, end - a); if (q) { T.x += cs * q; T.z -= sn * q; const v = T.vx * cs - T.vz * sn; T.vx -= cs * v; T.vz += sn * v; } if (p) { T.x += sn * p; T.z += cs * p; const v = Math.max(0, T.vx * sn + T.vz * cs); T.vx -= sn * v; T.vz -= cs * v; } return; }""")
sub("y < PIT.H + 24; },   // has","y < PIT.H + 40; },   // has")
sub("idle = !input.throttle && !input.brake && Math.abs(vF) < 0.7;","idle = !input.throttle && !input.brake && Math.abs(vF) < 0.7 && !(Pit.on && Math.abs(gF) + Math.abs(gL) > .3);")
# the curve throws you up a little, not over the seats
sub("const groundV = clamp((gy - T.groundY) / h, -30, Math.min(19, 1 + T.speed * .75));","const groundV = clamp((gy - T.groundY) / h, -30, Math.min(Pit.bank(T) ? T.riding ? 4 : 12 : 19, 1 + T.speed * .75));")
sub("gv = clamp((gy - (T.groundY ?? gy)) / h, -30, Math.min(19, 1 + T.speed * .75));","gv = clamp((gy - (T.groundY ?? gy)) / h, -30, Math.min(Pit.bank(T) ? T.riding ? 4 : 12 : 19, 1 + T.speed * .75));")
sub("  door(F, dt, t) {","  bank(T) { return this.on && !(T.door >= 0) && Math.hypot(T.x - PIT.X, T.z - PIT.Z) > PIT.R - BOWL.w - 1; },\n  door(F, dt, t) {")
sub("vL -= 9.8 * gL * 0.32 * h; }","vL -= 9.8 * gL * (Pit.bank(T) ? lerp(2.6, .1, smooth(5, 14, Math.abs(vF))) / Math.hypot(1, gL) : 0.32) * h; }   // you slide down the curved wall when you are slow, at speed you stay up")
sub("  T.yaw += T.yawRate * h;\n  T.vx = vF * sin + vL * cos; T.vz = vF * cos - vL * sin;","  T.yaw += T.yawRate * h;\n  T.vx = vF * sin + vL * cos; T.vz = vF * cos - vL * sin; if (Pit.on) Pit.ride(T, h);")
sub("  door(F, dt, t) {","  ride(T, h) {                                 // along the curved wall: at speed the car follows the wall by itself. Steer away from it to come down, toward it to climb\n    T.riding = 0; const x = T.x - PIT.X, z = T.z - PIT.Z, d = Math.hypot(x, z) || 1; if (!T.grounded && T.fly - T.groundY > 5 || T.door >= 0 || d < PIT.R - BOWL.w + .5 || T.speed < 9) return; const nx = x / d, nz = z / d, sg = T.vx * nz - T.vz * nx > 0 ? 1 : -1, e = wrapPi(Math.atan2(nz * sg, -nx * sg) - T.yaw); if (Math.abs(e) > 1.05) return; T.riding = sg;\n    if (input.steer * sg > .15) return; const lim = .02 + .3 * (1 - smooth(PIT.R - 3.5, PIT.R - .8, d)), f = q => clamp(q, -.5, .5) * damp(input.steer ? .8 : 5, h) + Math.sign(q) * Math.max(0, Math.abs(q) - lim) * damp(14, h), y = f(wrapPi(Math.atan2(nz * sg, -nx * sg) - Math.atan2(T.vx, T.vz))), c = Math.cos(y), s = Math.sin(y), vx = T.vx; T.yaw += f(e); T.vx = vx * c + T.vz * s; T.vz = T.vz * c - vx * s;\n  },\n  door(F, dt, t) {")
# on the curve: speed counts along the surface, the car leans with it and so fits closer to the edge, outside wheels never touch a doorway floor
sub("  T.x += T.vx * h; T.z += T.vz * h;\n  collide(T);","  T.x += T.vx * h; T.z += T.vz * h; if (Pit.on) Pit.climb(T, h);\n  collide(T);")
sub("T.x += T.vx * h; T.z += T.vz * h;\n    { const c = car","T.x += T.vx * h; T.z += T.vz * h; if (Pit.on) Pit.climb(T, h);\n    { const c = car")
sub("  door(F, dt, t) {","  climb(T, h) { PIT.via = T.door >= 0; T.fit = 1; if (!this.bank(T)) return; const x = T.x - PIT.X, z = T.z - PIT.Z, d = Math.hypot(x, z), u = clamp((d - PIT.R + BOWL.w) / BOWL.r, 0, 1), c = Math.sqrt(1 - u * u), gap = T.fly - (T.groundY ?? T.fly), on_ = 1 - smooth(.8, 3, gap), v = (T.vx * x + T.vz * z) / d * (1 - c) * on_; T.x -= x / d * v * h; T.z -= z / d * v * h; T.fit = lerp(1, c, on_); },\n  door(F, dt, t) {")
sub("for (const o of V.hull) { const x = dx + Math.sin(T.yaw) * o, z = dz + Math.cos(T.yaw) * o, d = Math.hypot(x, z) || 1, p = inside ? d - (PIT.R - V.rad)","const fit = inside ? T.fit ?? 1 : 1; for (const e of V.hull) { const o = e * fit, x = dx + Math.sin(T.yaw) * o, z = dz + Math.cos(T.yaw) * o, d = Math.hypot(x, z) || 1, p = inside ? d - (PIT.R - V.rad * fit)")
sub("  let h = groundAt(x, z);\n  for (const r of nearRamps)","  let h = Pit.on && !PIT.via && y < 900 && Math.hypot(x - PIT.X, z - PIT.Z) >= PIT.R ? PIT.H + BOWL.h : groundAt(x, z);\n  for (const r of nearRamps)")
sub("  const wh = T.wheelH;\n","  const wh = T.wheelH; PIT.via = T.door >= 0;\n")
sub("      let g = 0; for (let w = 0; w < 4; w++) { const q = p.rig.wheels[w];","      PIT.via = y > PIT.H + D$.floor - 1; let g = 0; for (let w = 0; w < 4; w++) { const q = p.rig.wheels[w];")
sub("vF -= 9.8 * gF * (gF > 0.35 ? 1.2 : 0.6) * h;","vF -= 9.8 * gF * (Pit.bank(T) ? 1.9 / Math.hypot(1, gF) : gF > 0.35 ? 1.2 : 0.6) * h;")
# the pointer on the curved wall: follow the line of sight until it meets the ground or the wall
sub("const c = camera.position; let s = 200; if (V.y < -.015) {","const c = camera.position; let s = 200; if (Pit.on && Math.hypot(c.x - PIT.X, c.z - PIT.Z) < PIT.R) { const low = q => { const x = c.x + V.x * q, z = c.z + V.z * q; return Math.hypot(x - PIT.X, z - PIT.Z) > PIT.R - .3 || c.y + V.y * q < groundAt(x, z); }; let a = 0, b = 3; while (b < 300 && !low(b)) { a = b; b += 3; } for (let i = 0; i < 8; i++) { const m = (a + b) / 2; if (low(m)) b = m; else a = m; } s = b; } else if (V.y < -.015) {")
# computer drivers
sub("m.cap = 99; let g = null;","m.cap = 99; let g = null; if (T.door >= 0) return [PIT.X + Math.sin(T.door * DA) * 60, PIT.Z + Math.cos(T.door * DA) * 60];")
sub("< PIT.R - 6; m.cap","< PIT.R - 16; m.cap")
sub("Lobby.ai ? Lobby.count :","Lobby.ai ? Math.min(Lobby.count, P$.cars - 1) :"); sub("[1, 3, 5, 7].map(v","[1, 3, 5].map(v")
# ---- camera: behind the car inside the doorway, then out with it, then the view you chose ----
sub("  const close = Pit.view(cam.pos); cam.shake *=","""  const close = Pit.view(cam.pos); let gate = 0, gw = 0; if (Pit.on && !title && !Me.dead) { const [a, , k] = lane(T.x - PIT.X, T.z - PIT.Z); if (T.door >= 0) { cam.gate = 1; cam.gateAt = k; } else if (a < PIT.R - 12 || k !== cam.gateAt) cam.gate = Math.max(0, (cam.gate || 0) - dt * 1.3); } else cam.gate = 0;
  if (cam.gate > 0) { gate = smooth(0, 1, cam.gate); gw = cam.gateAt * DA; const a = (T.x - PIT.X) * Math.sin(gw) + (T.z - PIT.Z) * Math.cos(gw), r = Math.min(a + 10.5, PIT.R + D$.deep - .8), q = T.door >= 0 || a > PIT.R - 12 ? 1 : gate, y = Math.max(T.y + 3.6, PIT.H + (r > PIT.R ? D$.floor + 3.6 : 5)); cam.pos.x = lerp(cam.pos.x, PIT.X + Math.sin(gw) * r, q); cam.pos.y = lerp(cam.pos.y, Math.min(y, r > PIT.R - 1 ? PIT.H + 18.2 : 99), q); cam.pos.z = lerp(cam.pos.z, PIT.Z + Math.cos(gw) * r, q); gate = q; } cam.shake *=""")
sub("  camera.lookAt(T.x * .5 + cam.look.x * .5 + s * a + sx, cam.look.y + 1, T.z * .5 + cam.look.z * .5 + c * a + sz);",
"""  { const n = Math.sin(gw), m = Math.cos(gw); const e = cam.ox * a * Math.tan(P$.offset.turn * Math.PI / 180); camera.lookAt(lerp(T.x * .5 + cam.look.x * .5 + s * a + sx - c * e, T.x - n * 12, gate), lerp(cam.look.y + 1, T.y + .6, gate), lerp(T.z * .5 + cam.look.z * .5 + c * a + sz + s * e, T.z - m * 12, gate)); }""")
# ---- near the wall the car moves off centre, so that you see more of the arena and less of the wall ----
sub("  camera.position.copy(cam.pos); camera.position.x +=","  { const x = T.x - PIT.X, z = T.z - PIT.Z, d = Math.hypot(x, z) || 1, O = P$.offset, k = Pit.on && !title && !Me.dead && !(gate > 0) && d < PIT.R ? smooth(PIT.R - O.from, PIT.R - O.full, d) * (Lab.off ?? 1) : 0, n = Math.sin(cam.yaw), m = Math.cos(cam.yaw), soft2 = damp(O.quick, dt); cam.ox = lerp(cam.ox || 0, k * (x * m - z * n) / d, soft2); cam.oy = lerp(cam.oy || 0, cam.view ? k * (x * n + z * m) / d : 0, soft2); }   // ox: how much the arena lies to the right of the car (-1 to 1), oy: how much it lies behind it\n  camera.position.copy(cam.pos); camera.position.x +=")
sub("  } else if (cam.titled) { cam.titled = false; camera.clearViewOffset(); camera.fov = cam.fov; camera.updateProjectionMatrix(); }","""  } else {
    if (cam.titled) { cam.titled = false; cam.lens = ''; camera.clearViewOffset(); camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    const w = innerWidth, h = innerHeight, x = Math.round(cam.ox * P$.offset.side * (cam.view ? .6 : 1) * w), y = Math.round(cam.oy * P$.offset.back * h), key = [w, h, x, y].join(); if (cam.lens !== key) { cam.lens = key; if (x || y) camera.setViewOffset(w, h, x, y, w, h); else camera.clearViewOffset(); }
  }""")
# ---- the building ----
a=s.index("        // the wall round the floor: old planks"); b=s.index("        // two stands with railings"); 
s=s[:a]+r"""        // the floor bends up into the wall: packed earth, then planks, then sheet iron
        { const cw = BOWL.w, rows = 10, cols = 6; for (let q = 0; q < rows; q++) { const e0 = q / rows * P$.curve[1] * Math.PI / 180, e1 = (q + 1) / rows * P$.curve[1] * Math.PI / 180, y0 = BOWL.r * (1 - Math.cos(e0)) + .03, y1 = BOWL.r * (1 - Math.cos(e1)) + .03, R0 = R - cw + BOWL.r * Math.sin(e0), R1 = R - cw + BOWL.r * Math.sin(e1); for (let k = 0; k < cols; k++) { const t0 = (k / cols - .5) * dA, t1 = ((k + 1) / cols - .5) * dA, P = (r, y, t) => [Math.sin(a + t) * r, y, Math.cos(a + t) * r], A = P(R0, y0, t0), B = P(R0, y0, t1), C = P(R1, y1, t1), D = P(R1, y1, t0), plate = h(500 + (k >> 1) + (q >> 1) * 7) > .62, col = q < 3 ? ['#7d5238', '#77492f', '#704a36'][q] : plate ? tin[Math.floor(h(520 + (k >> 1) + (q >> 1) * 7) * 6)] : wood[(k * 3 + i + (q >> 1)) % 5]; b.tri(A, C, B, col).tri(A, D, C, col); } } }
        // above it the upright wall, open where the doorways are
        const side = (w, f) => { if (gate) { const g = (W - D$.half * 2 - .4) / 2; for (const e of [-1, 1]) f(g, e * (D$.half + .2 + g / 2)); } else f(w, 0); }; side(W, (w, x) => box(w, 11, .3, '#2c1f19', R + 1.15, 15, x));
        for (let k = 0; k < 12; k++) { const x = (k - 5.5) * W / 12; if (gate && Math.abs(x) < D$.half + .7) continue; box(W / 12 * (.9 + h(k) * .08), 10.8 + h(k + 20) * .35, .16, wood[Math.floor(h(k + 40) * 5)], R + .7 + h(k + 60) * .12, 15, x, { shade: .35 }, (h(k + 80) - .5) * .02); }
        if (!gate) { for (let k = -1; k <= 1; k++) if (h(k + 101) > .18) box(4.1 + h(k + 5) * .7, 1.9 + h(k + 7) * .9, .1, tin[Math.floor(h(k + 9) * 8)], R + .1 - h(k) * .05, 12 + h(k + 3) * .5, k * 4.9, { shade: .3 }, (h(k + 9) - .5) * .06); brace(R + .42, e0 + .3, 14.6, 0, 20); brace(R + .36, e0 + .3, 20, 0, 14.6); brace(R + .42, .2, 14.6, -e0 - .3, 20); brace(R + .36, .2, 20, -e0 - .3, 14.6); box(.42, 10.8, .42, '#5f4433', R + .4, 15.4); box(W, .26, .3, '#7a5641', R + .3, 14.4);  }
        box(.62, 12, .62, '#5d4334', R + .3, 15.6, e0); box(W, .5, .6, '#6b4a38', R + .3, 20.6); box(W, .4, .5, '#5d4334', R + .25, BOWL.h + .1);
        if (gate) {                            // a doorway: a timber tunnel under the seats
          const H = D$.half, F0 = D$.floor, L = D$.deep, top = 19.3, mid = R + L / 2; for (const e of [-1, 1]) { box(.8, 11.2, .9, '#5d4334', R + .35, 15.4, e * (H + .4)); box(.12, 1.8, .5, '#e0a52e', R - .13, 14, e * (H + .4)); for (let k = 0; k < 16; k++) { box(.18, top - F0 + .2, L / 16 * .96, wood[(k * 2 + (e > 0)) % 5], R + (k + .5) * L / 16, (top + F0) / 2, e * (H + .12), { shade: .3 }); if (k % 2) box(.3, top - F0, .3, '#5d4334', R + k * L / 16, (top + F0) / 2, e * (H - .02)); } }
          box(H * 2 + 2.2, .9, 1, '#5d4334', R + .3, 19.7); for (let k = 0; k < 9; k++) box(H * 2, .3, .36, '#5d4334', R + 2 + k * 5.2, top - .1); box(H * 2 + .4, .2, L, '#3a2a22', mid, top + .15); box(H * 2 + .4, top - F0 + .4, .3, '#3a2a22', R + L, (top + F0) / 2); for (let k = 0; k < 6; k++) box(1.35, 7.4, .2, wood[k % 5], R + L - .25, F0 + 3.7, (k - 2.5) * 1.5, {}, (h(k + 600) - .5) * .02);
          for (let k = 0; k < 34; k++) { const r0 = R + k * L / 34, r1 = r0 + L / 34 - .05, y = r => F0 + kick(r - R) + .02, p = (r, x) => at(r, y(r), x), c = k < 8 ? k % 2 ? '#2d2a2c' : '#c4902c' : wood[(k * 3) % 5]; b.tri(p(r0, -H), p(r0, H), p(r1, H), c).tri(p(r0, -H), p(r1, H), p(r1, -H), c).tri(p(r0, -H), p(r1, H), p(r0, H), c).tri(p(r0, -H), p(r1, -H), p(r1, H), c); }
          for (let k = 0; k < 8; k++) box(H * 2 / 8, 2.7, .3, k % 2 ? '#2d2a2c' : '#d99a2b', R + .12, F0 + D$.lip - 1.37, (k - 3.5) * H * 2 / 8); b.skull(...at(R - .35, 20.7, 0), 2.8, [0, a + Math.PI, 0]);
          for (const e of [-1, 1]) for (const q of [9, 22, 35]) this.lamps.push([PIT.X + sn * (R + q) + cs * e * (H - .5), PIT.H + 16.4, PIT.Z + cs * (R + q) - sn * e * (H - .5)]);
        }
"""+s[b:]
sub("lights: [],\n  init() {","lights: [], lamps: [], gates: [],\n  init() {")
sub("tier = j => j < 5 ? 5.2 + j * 1.05 : 13.4 + (j - 5) * 1.05;","UP = 15.5, tier = j => UP + (j < 5 ? 5.2 + j * 1.05 : 13.4 + (j - 5) * 1.05);")
sub("const a = (i + .5) * dA, sn = Math.sin(a), cs = Math.cos(a), h = k =>","const a = i * dA, sn = Math.sin(a), cs = Math.cos(a), h = k =>")
sub("lo = P$.rim - .2, gate = i % 12 === 0,","gate = i % (N / D$.n) === 0,")
sub("rail(R + 1.2, 5.3);","rail(R + 1.2, UP + 5.3);")
sub("top = 22 + h(200) * 2.2, tb = 24.5 + h(201) * 2;","top = UP + 22 + h(200) * 2.2, tb = UP + 24.5 + h(201) * 2;")
sub("r2 + .2, 12.4); box(w1, .5, .5, '#5d4334', r1, 15.6); }","r2 + .2, UP + 12.4); box(w1, .5, .5, '#5d4334', r1, UP + 15.6); }")
sub("box(.42, open(i) ? 9 + h(9) * 6 : 12, .42, '#6e4c35', r2 + .2, open(i) ? 5 : 6.2);","if (!gate) box(.42, open(i) ? UP + 9 + h(9) * 6 : UP + 12, .42, '#6e4c35', r2 + .2, open(i) ? 12.2 : 13.75);")
sub("brace(r2 + .2, -w2 / 2, 9.6, -w2 / 2 + 3, 12.3, .3); brace(r2 + .2, w2 / 2, 9.6, w2 / 2 - 3, 12.3, .3); if (i % 3) { brace(r1, -w1 / 2, 6, w1 / 2, 15, .3); brace(r1 + .2, -w1 / 2, 15, w1 / 2, 6, .3); }",
"brace(r2 + .2, -w2 / 2, UP + 9.6, -w2 / 2 + 3, UP + 12.3, .3); brace(r2 + .2, w2 / 2, UP + 9.6, w2 / 2 - 3, UP + 12.3, .3); if (i % 3 && !gate) { brace(r1, -w1 / 2, UP + 6, w1 / 2, UP + 15, .3); brace(r1 + .2, -w1 / 2, UP + 15, w1 / 2, UP + 6, .3); }")
sub("if (i % 4 === 2) { for (let k = 0; k < 3; k++) box(.72, 3.4 + h(k + 400) * 1.1, .05, cloth[(i + k) % 3], R - .02, 3.6 - h(k + 400) * .4,","if (i % 4 === 2) { for (let k = 0; k < 3; k++) box(.72, 3.4 + h(k + 400) * 1.1, .05, cloth[(i + k) % 3], R - .02, 18.4 - h(k + 400) * .4,")
sub("'#5d4334', R, 5.5, 1.2); }","'#5d4334', R, 20.4, 1.2); }")
sub("R - .55, 4.75, 0, {}, 0, .5); b.cyl(.3, .16, .4, 8, '#2d2a2c', { p: at(R - .78, 5.2, 0) }); this.fires.push([PIT.X + sn * (R - .78), PIT.H + 5.5,","R - .2, 16.2, 0, {}, 0, .5); b.cyl(.3, .16, .4, 8, '#2d2a2c', { p: at(R - .5, 16.65, 0) }); this.fires.push([PIT.X + sn * (R - .5), PIT.H + 16.95,")
sub("r = R - 1.6 - Q() * Q() * 16,","r = R - 15.5 - Q() * Q() * 16,"); sub("if (i % 12 && Math.abs(wrapPi(a * 4 - dA * 2)) < .2) continue;","if (Math.abs(wrapPi(a * D$.n)) < .45) continue;")
sub("seg = Math.floor(w / dA) % N, off = Math.abs(((w / dA) % 1 + 1) % 1 - .5) * dA * r;","seg = Math.floor(w / dA + .5) % N;")
sub("    { // dry grass, stones and broken wood","""    { // the six gates, their numbers and lamps. A gate sinks into the floor when a car wants to come out
      for (let i = 0; i < D$.n; i++) { const b = new Builder(), H = D$.half, hh = 8.3; for (let k = 0; k < 9; k++) b.box(H * 2 / 9 - .06, hh, .16, wood[(k * 2 + i) % 5], { p: [(k - 4) * H * 2 / 9, hh / 2, 0], shade: .3 }); for (const y of [2, 4.6, 7.4]) b.box(H * 2, .34, .3, '#4a3f3a', { p: [0, y, 0] }); for (const e of [-1, 1]) b.box(H * 2.1, .26, .26, '#7a5641', { p: [0, 4.9, 0], r: [0, 0, e * .5] }); const m = new THREE.Mesh(b.build(), propMat), a = i * DA; m.castShadow = m.receiveShadow = true; m.position.set(Math.sin(a) * (R + .75), D$.floor, Math.cos(a) * (R + .75)); m.rotation.y = a; G.add(m); this.gates.push({ m, open: 0 });
        const c = document.createElement('canvas'); c.width = 128; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#d99a2b'; x.fillRect(0, 0, 128, 96); x.strokeStyle = '#241a16'; x.lineWidth = 8; x.strokeRect(6, 6, 116, 84); x.fillStyle = '#241a16'; x.font = '800 78px Saira, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 64, 52); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; for (const e of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.9), new THREE.MeshLambertMaterial({ map: tx })); const r = R - .2, o = e * (H + 2.3); q.position.set(Math.sin(a) * r + Math.cos(a) * o, 16.4, Math.cos(a) * r - Math.sin(a) * o); q.rotation.y = a + Math.PI; G.add(q); } }
      for (const [x, y, z] of this.lamps) { const q = glow('#ffb45c', .5); q.position.set(x, y, z); q.scale.setScalar(3.2); scene.add(q); } }
    { // dry grass, stones and broken wood""")
sub("    this.lights.forEach((q, i) => {","""    this.gates.forEach((g, i) => { const want = this.on && M.ph !== 'start' && this.taken(i) ? 1 : 0; if (g.open === want) return; g.open = clamp(g.open + (want ? dt / .35 : -dt / .8), 0, 1); g.m.position.y = D$.floor - 8.4 * smooth(0, 1, g.open); g.m.visible = g.open < 1; });
    this.lights.forEach((q, i) => {""")
sub("c.fillStyle = '#6b4a38'; c.fill(); } },","c.fillStyle = '#6b4a38'; c.fill(); } for (let i = 0; i < D$.n; i++) { const a = i * DA, r = PIT.R + 5; c.save(); c.translate(X(PIT.X + Math.sin(a) * r), Y(PIT.Z + Math.cos(a) * r)); c.rotate(-a); c.fillStyle = '#ffe9c2'; c.fillRect(-7, -7, 14, 14); c.restore(); } },")
# ---- tall grass ----
sub("    pillars: 8, lateSeconds: 20,","    grass: { rings: [[4, 14, 38], [9, 55, 112]], size: [8, 11.5], gap: 8, step: .95, near: 16, shown: 1.6 },   // patches of tall grass: how many between which distances from the middle, half length, room between them, metres between tufts; seen from this close, or this many seconds after a shot or a hit\n    pillars: 8, lateSeconds: 20,")
sub("const Pit = {     ",open('grass.js').read()+"const Pit = {     ")
sub("  update(dt, t) {\n    const d = Math.hypot(camera.position.x - PIT.X, camera.position.z - PIT.Z), show","  update(dt, t) {\n    Grass.update(dt); const d = Math.hypot(camera.position.x - PIT.X, camera.position.z - PIT.Z), show")
sub("    { // the six gates, their numbers and lamps.","    Grass.init();\n    { // the six gates, their numbers and lamps.")
sub("!on(p, 'invis') && (d < 190","!on(p, 'invis') && !Grass.hides(p, truck) && (d < 190")
sub("foes = Battle.fighters().filter(O => O !== Me && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe'));","foes = Battle.fighters().filter(O => O !== Me && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe') && !Grass.hides(O, T));")
sub("const L = Battle.fighters().filter(O => O !== b && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe')).map(","const L = Battle.fighters().filter(O => O !== b && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe') && !Grass.hides(O, T)).map(")
sub("const foes = Battle.fighters().filter(F => F !== b && !F.dead && !F.paused && !on(F, 'safe')).map(","const foes = Battle.fighters().filter(F => F !== b && !F.dead && !F.paused && !on(F, 'safe') && !Grass.hides(F, T)).map(")
sub("  for (const p of Net.seen()) {             // friends","  for (const p of Net.seen()) { if (Grass.hides(p, truck)) continue;   // friends")
sub("if (H && !H.dead && !on(H, 'invis')) {","if (H && !H.dead && !on(H, 'invis') && (H === Me || !Grass.hides(H, truck))) {")
sub("  chart(c, X, Y, k) { c.beginPath(); c.arc(X(PIT.X)","  chart(c, X, Y, k) { Grass.chart(c, X, Y, k); c.beginPath(); c.arc(X(PIT.X)")
# ---- test page: starts at once against five computer drivers ----
css=open('/tmp/w/lab2/lab.css').read().split('  #labRead')[0].replace('width: 306px','width: 250px')
i=s.index('</style>'); s=s[:i]+css+"  body #players, #bInvite2 { display: none !important; }\n"+s[i:]
sub('<section class="menu" id="pause" hidden>','<aside id="lab"></aside>\n<section class="menu" id="pause" hidden>')
sub("$('bPublic').disabled = false; Menu.start(); Lobby.bind();","$('bPublic').disabled = false; Menu.start(); Lobby.bind(); setTimeout(() => Lab.init());")
sub("window.GAME = { Sparks,",open('panel.js').read()+"window.GAME = { Grass, Lab, gy: groundAt, lane, D$, DA, landAt, Sparks,")
sub("Pit.on ? 'cameraArena' : 'camera', Pit.on ? 1 : 0)","Pit.on ? 'cameraArena' : 'camera', 0)"); assert "load('cameraArena', 1)" in s; s=s.replace("load('cameraArena', 1)","load('cameraArena', 0)")
import re
s=re.sub(r'<title>.*?</title>','<title>Rust in Pieces: doorway test</title>',s,count=1); s=s.replace("'dune-tide:'","'rust-doors:'")
open('doors-test.html','w').write(s); print(len(s))
