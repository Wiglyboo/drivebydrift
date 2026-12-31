def feel(sub, cut):
    # ===== track: wider bends, lower jumps, fewer dead ends =====
    sub("  const K = .957, line","  const soft = P => { const C = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'); C.arcLengthDivisions = 2000; let Q = C.getSpacedPoints(400); Q.pop(); Q = Q.map(p => [p.x, p.z]); const n = Q.length; for (let i = 0; i < 90; i++) Q = Q.map((q, j) => [0, 1].map(k => (Q[(j + n - 1) % n][k] + 2 * q[k] + Q[(j + 1) % n][k]) / 4)); return Q.filter((q, i) => i % 5 === 0); };   // takes the sharpness out of the bends\n  const K = .998, line")
    sub("const [P, L] = line([[0, -150]","const [P, L] = line(soft([[0, -150]"); sub("[40, -404], [4, -290]], true, 8)","[40, -404], [4, -290]]), true, 8)")
    cut("    ramps: [[.0358, 14.5","    blocks: [[","    ramps: [[.0358, 14.5, 'hump', 12, 26, 2], [.0358, -14.5, 'hump', 12, 26, 2], [.078, 8, 'kick', 11, 13, 1.7], [.355, -10, 'kick', 11, 13, 1.7], [.572, 0, 'hump', 14, 24, 1.8], [.945, -13, 'kick', 11, 14, 2], [.945, 0, 'kick', 11, 14, 2], [.945, 13, 'kick', 11, 14, 2], [.885, 10, 'hump', 12, 24, 1.8], [.42, 0, 'kick', 11, 15, 2.2, 'canyon']],   // where (share of a lap), metres left of the middle, shape, width, length, height, shortcut\n")
    for a in ("[.128, 1, 'box'], ","[.148, -1, 'box'], ","[.396, -9, 'boxes'], ","[.445, -10, 'boxes'], ","[.862, -10, 'box'], ","[.907, -2, 'box'], "): sub(a,"")
    sub("    for (let r = 0; r < 3; r++) for (let i = 0; i < 36; i++)","    for (const [s, w, , solid] of LAP.things) if (solid) for (let i = 0; i < 8; i++) { const a = w - 4 + i, u = s - 20; quad(lapAt(u, a), lapAt(u, a + 1), lapAt(u + 1.6, a), lapAt(u + 1.6, a + 1), i % 2 ? '#33292a' : '#e0a21e'); }   // a striped bar ahead of anything that will not give way\n    for (let r = 0; r < 3; r++) for (let i = 0; i < 36; i++)")
    sub("LAP.things.push([u * L, side, r]);","LAP.things.push([u * L, side, r, /^(bus|box|boxes)$/.test(kind)]);")
    # ===== steering =====
    sub("    fastTurn: 1.02,         // turn rate at top speed, rad/s\n    response: 7, ","    sideForce: 34,          // hardest cornering, m/s2: the faster you go, the calmer the wheel\n    help: 1,                // steering help in a Death race: follows the bend a little and holds you in at the edges (0 = none). Players can switch it off\n    response: 11,")
    sub("T.steer += clamp(input.steer - T.steer, -h * (input.steer ? 5.5 : 8), h * (input.steer ? 5.5 : 8));","{ const back = input.steer * T.steer < 0 || !input.steer, k = h * (back ? 14 : Math.abs(T.steer) < .5 ? 8 : 3); T.steer += clamp(input.steer - T.steer, -k, k); }   // a tap is a small correction, holding the key is a full turn, letting go straightens at once")
    sub("turn = lerp(S.slowTurn, S.fastTurn, clamp(sp / (C.topSpeed / 3.6), 0, 1));","turn = Math.min(S.slowTurn, S.sideForce / Math.max(sp, 5));")
    sub("    T.yawRate += (rate - T.yawRate) * damp(S.response * lerp(1, 0.55, T.slide), h);","    if (Help.on && !input.hand && vF > 8) { rate += Help.rate; vL += Help.push * (Help.nx * cos - Help.nz * sin) * h; vF += Help.push * (Help.nx * sin + Help.nz * cos) * h; }\n    T.yawRate += (rate - T.yawRate) * damp(S.response * lerp(1, 0.55, T.slide), h);")
    sub("T.yawRate += ((trick ? 0 : input.steer * A.spin * car.air) - T.yawRate)","T.yawRate += ((trick ? 0 : input.steer * .7 + (vF > 5 ? clamp(Math.atan2(vL, vF), -1, 1) * 2.5 : 0)) - T.yawRate)")
    sub("const k = 1 - .72 * Math.min(1, Math.abs(input.steer) * 1.4);","const k = 1 - .86 * Math.min(1, Math.abs(input.steer) * 1.4);")
    sub("trail: { name: 'Packed trail',  grip: 5.6,","trail: { name: 'Packed trail',  grip: 7.4,")
    sub("let lastReset = -1e9;",r'''const Help = {                                 // worked out once per frame for your own car
  on: false, rate: 0, push: 0, nx: 0, nz: 0,
  update() {
    this.on = false; this.push = this.rate = 0; const T = truck; if (!CONFIG.steering.help || !Race.on || game.mode !== 'play' || Me.dead) return; const q = lapNear(T.x, T.z), C = q.cut, W = LAP.w, edge = C ? q.dist < W ? (q.dist / W - 1) * C.w : q.dist - W : q.dist - W; if (edge > 9) return;
    const s = q.s, side = q.side, w = Race.way(q), a = wrapPi(w - T.yaw); if (Math.abs(a) > 1) return; this.on = true; const v = T.speed, k = C ? clamp(wrapPi(cutAt(C, (s - C.from) / (C.to - C.from) * C.len + 14)[2] - w) / 14, -.02, .02) : lapAt(s + 8)[3];
    this.rate = k * v * .55 + (input.steer ? 0 : clamp(a, -.3, .3) * 1.1);
    const e = edge + (C ? 2 : 4), mouth = C ? 0 : lapCut(T.x, T.z), sg = Math.sign(side) || 1; this.nx = -Math.cos(w) * sg; this.nz = Math.sin(w) * sg; if (e > 0 && !(mouth && mouth.cut && mouth.dist < mouth.cut.w + 5)) { const f = Math.min(1, e / 5); if (T.vx * this.nx + T.vz * this.nz < 2) { this.push = 30 * f; this.rate -= sg * .5 * f; } }
  },
};
let lastReset = -1e9;''')
    sub("  if (input.boost && truck.boost > 0 && !input.hand","  Help.update();\n  if (input.boost && truck.boost > 0 && !input.hand")
    # ===== hitting things =====
    sub("  T.vx -= nx * vn * (1 + k.bounce); T.vz -= nz * vn * (1 + k.bounce);\n","""  const v0 = Math.hypot(T.vx, T.vz); T.vx -= nx * vn * (1 + k.bounce); T.vz -= nz * vn * (1 + k.bounce);
  if (v0 > 9) { let tx = -nz, tz = nx, d = T.vx * tx + T.vz * tz; if (Math.abs(d) < 1) d = Math.sin(T.yaw) * tx + Math.cos(T.yaw) * tz || .1; if (d < 0) { tx = -tx; tz = -tz; d = -d; } const v = Math.max(d, v0 * .62); T.vx = tx * v + nx * 2; T.vz = tz * v + nz * 2; T.yaw += clamp(wrapPi(Math.atan2(tx, tz) - T.yaw), -.6, .6) * .5; }   // glance off and carry on along it, instead of standing still in front of it
""")
    sub("const keep = M / (M + s.t * B.slow),","const keep = Math.max(.68, M / (M + s.t * B.slow)),")
    # ===== nitro that the bends can take =====
    sub("superSeconds: 3, superSpeed: 1.4, ","superSeconds: 3, superSpeed: 1.2, ")
    # ===== closer racing =====
    sub("maxSeconds: 580,","gunsAt: .25,            // guns go live when the first car has done this share of a lap\n    pace: [.12, .22, 260],  // computer drivers far ahead slow down this much, far behind they speed up this much; metres for the full effect\n    maxSeconds: 580,")
    sub("if (!M.u && L.some(F => F.prog >= LAP.len))","if (!M.u && L.some(F => F.prog >= LAP.len * R$.gunsAt))")
    sub("'Guns unlock after lap 1'","'Guns unlock in a moment'"); sub("`${R$.laps} laps. Guns unlock after the first`","`${R$.laps} laps. Guns unlock after 1 km`")
    sub("Guns unlock once the first car finishes lap 1.","Guns unlock once the first car has done 1 km.")
    sub("lerp(.78, .96, B$.botSkill) * slowed(T)","lerp(.78, .96, B$.botSkill) * (Race.on ? m.pace || 1 : 1) * slowed(T)")
    sub("m.t = Race.on ? .1 : .35 + Math.random() * .3;","m.t = Race.on ? .1 : .35 + Math.random() * .3; if (Race.on) { let d = 1e9; for (const F of Battle.fighters()) if (!(F.bot >= 0) && F.prog !== null && !F.wait && !M.r[F.id] && Math.abs(F.prog - b.prog) < Math.abs(d)) d = F.prog - b.prog; const [lo, hi, far] = R$.pace, want = d > 1e8 ? 1 : 1 + clamp((d + 20 - b.bot * 12) / far, -lo, hi); m.pace = (m.pace || 1) + (want - (m.pace || 1)) * .05; }")
    # ===== camera =====
    cut("      { name: 'Drone view',","    mouseTurn","""      { name: 'Race view',     back: 10.5, height: 4.7, lookAhead: 13, fov: 60, turn: 20, shift: 0, lag: 5.5, lead: .22, rise: .3 },   // turn, shift: how much the pointer moves it; lag: higher = follows quicker; lead: looks into the bend; rise: how much it climbs over buildings
      { name: 'Drone view',    back: 17, height: 25, lookAhead: 5 },
      { name: 'Top-down view', back: 6,  height: 44, lookAhead: 5 },
    ],
""")
    sub("mouseTurn: 75, ","mouseTurn: 35, "); sub("mouseShift: 9, ","mouseShift: 6, ")
    sub("let want = T.yaw; if (T.vF > 4) want += clamp(T.slip, -1, 1) * 0.75;","let want = T.yaw + (v.lead ? T.yawRate * v.lead : 0); if (T.vF > 4) want += clamp(T.slip, -1, 1) * 0.75;")
    sub("damp(C.turnLag, dt);","damp(v.lag || C.turnLag, dt);")
    sub("(-curve(mx) * C.mouseTurn *","(-curve(mx) * (v.turn ?? C.mouseTurn) *"); sub("(curve(mx) * C.mouseShift","(curve(mx) * (v.shift ?? C.mouseShift)"); sub("(curve(my) * C.mouseShift","(curve(my) * (v.shift ?? C.mouseShift)")
    sub("  cam.lift += (block - cam.lift)","  block *= v.rise ?? 1; cam.lift += (block - cam.lift)")
    sub("const want2 = C.fov +","const want2 = (v.fov || C.fov) +")
    sub("load('view', 0)","load('camera', 0)"); sub("store('view', cam.view)","store('camera', cam.view)")
    sub("if (d < 46 && d < bd)","if (d < (cam.view ? 46 : 80) && d < bd)")
    # ===== setting =====
    sub('  <div class="opt"><span>Full screen</span>','  <div class="opt"><span>Steering help</span><div id="oHelp"></div><small>Follows the bends a little and keeps you off the edge in a Death race.</small></div>\n  <div class="opt"><span>Full screen</span>')
    sub("this.pick('oFull', [","this.pick('oHelp', [['On', 1], ['Off', 0]], CONFIG.steering.help ? 1 : 0, v => { CONFIG.steering.help = v; store('help', v); }); this.pick('oFull', [")
    sub("cam.mouse = load('mousecam', 1);","cam.mouse = load('mousecam', 1); CONFIG.steering.help = load('help', 1);")
    sub("'Drive. In the air: spin'","'Drive'")
    sub("const PROTOCOL = 13","const PROTOCOL = 14")

    sub("[.562, 8, 'tyres']","[.54, 8, 'tyres']"); sub(", [.945, 8, 'wreck']",""); sub("[.935, -8]","[.77, 6]"); sub("[.895, -2, 'box']","[.905, -2, 'box']")
    # ===== rails on the outside of the bends =====
    sub("index(LAP.cutGrid, Q, 50);\n  }","""index(LAP.cutGrid, Q, 50);
  }
  { const raw = P.map(p => Math.abs(p.bend) > .0036 ? -Math.sign(p.bend) : 0); P.forEach((p, i) => { let r = 0; for (let k = 0; k < 4 && !r; k++) r = raw[(i + k) % n] || raw[(i + n - k) % n]; if (r) for (const e of [LAP.w, LAP.w + 6]) { const c = lapCut(p.x + Math.cos(p.yaw) * r * e, p.z - Math.sin(p.yaw) * r * e); if (c.cut && c.dist < c.cut.w + 9) r = 0; } p.rail = r; }); }   // which side has a rail there: 1 = left, -1 = right""")
    sub("o.dist = d; o.side = px * p.dz - pz * p.dx >= 0 ? d : -d; o.s = p.s + t * LAP.len / LAP.pts.length;","o.dist = d; o.p = p; o.side = px * p.dz - pz * p.dx >= 0 ? d : -d; o.s = p.s + t * LAP.len / LAP.pts.length;")
    sub("const rampSide = {};",r"""function rails(T, V) {                         // you scrape along a rail and keep most of your speed. A very hard hit or a jump takes you over it. From outside it lets you back in
  if (!Race.on) return; const q = lapMain(T.x, T.z), W = LAP.w + .7 - V.rad; if (q.dist < W || q.dist > LAP.w + 3 || !q.p.rail || q.p.rail !== Math.sign(q.side) || T.y > q.h + 1.4) return;
  const w = lapAt(q.s)[2], nx = Math.cos(w) * q.p.rail, nz = -Math.sin(w) * q.p.rail, vo = T.vx * nx + T.vz * nz; if (vo <= 0) return; const near = Math.hypot(T.x - truck.x, T.z - truck.z) < 90; if (vo > 21) { if (near) { Sound.crash(1.6, null, .8); for (let i = 0; i < 10; i++) Smash.piece(T.x + nx, T.y + .8, T.z + nz, T.vx * .5 + (Math.random() - .5) * 8, 4, T.vz * .5 + (Math.random() - .5) * 8, .4, i % 2 ? '#a35a34' : '#ecdcb8'); } T.vx *= .85; T.vz *= .85; T.x += nx * 2.6; T.z += nz * 2.6; return; }
  const k = clamp(vo * .012, 0, .16); T.vx = (T.vx - nx * vo * 1.12) * (1 - k); T.vz = (T.vz - nz * vo * 1.12) * (1 - k); const over = q.dist - W; T.x -= nx * over * .5; T.z -= nz * over * .5; const f = Math.sin(T.yaw) * Math.sin(w) + Math.cos(T.yaw) * Math.cos(w) < 0 ? w + Math.PI : w; T.yaw += clamp(wrapPi(f - T.yaw), -.5, .5) * .12;
  if (vo > 2 && !(T.railCool > now())) { T.railCool = now() + .3; if (T === truck) cam.shake = Math.max(cam.shake, Math.min(.3, vo * .025)); if (near) { Sound.crash(clamp(vo / 16, .2, .8), null, T === truck ? .8 : .3); for (let i = 0; i < 5; i++) Dust.emit(T.x + nx * V.rad, T.y + .8, T.z + nz * V.rad, T.vx * .6 + (Math.random() - .5) * 5, 2 + Math.random() * 4, T.vz * .6 + (Math.random() - .5) * 5, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); } }
}
const rampSide = {};""")
    sub("  collide(T); ram(Me); if (Me.dead) return;","  collide(T); rails(T, car); ram(Me); if (Me.dead) return;")
    sub("collide(T); car = c; cam.shake = k; } ram(b);","collide(T); car = c; cam.shake = k; } rails(T, V); ram(b);")
    sub("    const G = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat); ink.name = 'ink'; G.add",r"""    // rails of scrap metal round the outside of the bends, with boards that point the way
    this.rail = new THREE.Group(); scene.add(this.rail); { const n = LAP.pts.length; let b = null, o = null, c = 0, m = 0; const end = () => { if (!c) return; const g = new THREE.Group(), k = new THREE.Mesh(b.hull(), inkMat); k.name = 'ink'; g.add(new THREE.Mesh(b.build(), propMat), k); g.children[0].castShadow = true; g.position.set(o[0], o[1], o[2]); this.rail.add(g); c = 0; };
      LAP.pts.forEach((p, i) => { const q = p.next, r = p.rail; if (!r || q.rail !== r) { end(); m = 0; return; } if (!c) { b = new Builder(); o = [p.x, p.h, p.z]; } const at = (k, e, y) => { const s = lerp(p.s, p.s + LAP.len / n, k), [x, z] = lapAt(s, r * (LAP.w + 1.1 + e)); return [x - o[0], groundAt(x, z) + y - o[1], z - o[2]]; };
        for (const k of [0, .5]) { b.beam(at(k, .25, -.5), at(k, .25, 1.15), .2, '#5d4334'); b.beam(at(k, 0, .85), at(k + .5, 0, .85), .34, (i + k * 2) % 2 ? '#ecdcb8' : '#b8452b'); b.beam(at(k, 0, .35), at(k + .5, 0, .35), .3, ['#8f5030', '#a35a34', '#7d6a58'][(i * 2 + k * 2) % 3], { ink: false }); }
        if (m++ % 4 === 1) { const [, , w, bend] = lapAt(p.s), d = Math.sign(bend) || -r, sn = Math.sin(w), cs = Math.cos(w), B = at(0, 1.5, 0), put = (x, y, z, W, H, col, a = 0, ink = true) => b.box(W, H, .1, col, { p: [B[0] + cs * x + sn * z, B[1] + y, B[2] - sn * x + cs * z], r: [0, w, a, 'YXZ'], ink }); for (const x of [-1.2, 1.2]) put(x, 1, .1, .18, 2.6, '#5d4334'); put(0, 2.5, 0, 3.6, 1.7, '#33292a'); for (const x of [-.8, .7]) for (const e of [1, -1]) put(x * d + .05 * d, 2.5 + e * .3, -.09, .34, 1.05, '#ffc21f', e * d * 1.02, false); }
        if (++c >= 8) end(); }); end(); }
    const G = new THREE.Group(), ink = new THREE.Mesh(b.hull(), inkMat); ink.name = 'ink'; G.add""")
    sub("  scenery() {\n","  scenery() {\n    LapArt.rail.visible = Race.on || game.mode === 'title';\n")
    # the packed track is darker than the sand beside it
    sub("    const rd = roadNear(x, z); if (lapNear(x, z).dist > LAP.w + 2)","    const lq = lapNear(x, z).dist; if (lq < LAP.w + 5) { const k = 1 - smooth(LAP.w - 1, LAP.w + 5, lq); C[i * 3] *= 1 - .17 * k; C[i * 3 + 1] *= 1 - .24 * k; C[i * 3 + 2] *= 1 - .28 * k; }\n    const rd = roadNear(x, z); if (lq > LAP.w + 2)")
    sub("(LAP.w + .9)), lapAt(t, e * w), lapAt(t, e * (w + .9))","(LAP.w + .9)), lapAt(t, e * w), lapAt(t, e * (w + .9))") if False else None
    sub("lapAt(s, e * (w + .9)), lapAt(t, e * w), lapAt(t, e * (w + .9))","lapAt(s, e * (w - 1)), lapAt(t, e * w), lapAt(t, e * (w - 1))")
    sub("for (let s = 18; s < L; s += 40) for (const e of [1, -1]) put(0, 'flag'","for (let s = 18; s < L; s += 24) for (const e of [1, -1]) if (lapMain(...lapAt(s, e * W0)).p.rail !== e) put(0, 'flag'")
    # dust right in front of the camera is thin
    sub("#include <fog_vertex>\n        }`,\n      fragmentShader: `varying vec4 vC; varying float vSeed;","vC.a *= mix(.12, 1., smoothstep(5., 26., -mvPosition.z));\n          #include <fog_vertex>\n        }`,\n      fragmentShader: `varying vec4 vC; varying float vSeed;")
    sub("botDamage: 0.5, ","botDamage: 0.4, ")
    # a car between you and the camera turns see-through
    sub("g = F.me && on(F, 'invis') ||","g = F.me && on(F, 'invis') || !F.me && game.mode === 'play' && Math.hypot(T.x - camera.position.x, T.z - camera.position.z) < F.V.wb + 4.5 ||")
    sub("const back = cam.back * zoom * (1 - cam.lift * .82),","const back = cam.back * zoom * (1 - cam.lift * .82) + (rear ? T.speed * .2 : 0),")
