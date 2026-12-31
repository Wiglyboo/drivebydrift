def play2(sub, cut):
    sub("const PROTOCOL = 12","const PROTOCOL = 13")
    # ===== numbers =====
    sub("rate: 14, cooldown: 4,","rate: 14, cooldown: 6,")
    sub("    respawnSeconds: 10,     // wrecked cars come back after this","    respawnSeconds: 1.5, afterSeconds: 3,                 // wrecked cars come back after this, and are ghosts for this long: they drive, but cannot shoot, be shot or be rammed\n    lockSeconds: .8, lockRange: 200, carry: 2,           // homing missile: hold the button this long, metres, how many you can carry")
    sub("    respawnSeconds: 5,      // wrecked cars come back after this\n","")
    sub("maxSeconds: 480, lastSeconds: 45,","maxSeconds: 580, lastSeconds: 60,")
    sub("    cars: 8, boxEvery: 85,  // cars on the grid, metres between power-up boxes","    cars: 8, boxEvery: 330, // cars on the grid, metres between rows of power-ups")
    cut("    pickupSeconds: 8, dropSeconds","    fixShare","    pickupSeconds: 8, pickupGap: 62,                     // seconds until something new lies there, metres between them in the open\n")
    # ===== track use =====
    cut("  slot(i) { return lapAt(-9","  order()","  slot(i) { return lapAt(-10 - Math.floor(i / 4) * 12, [-15, -5, 5, 15][i % 4]); },   // grid: rows of four behind the line\n  way(q) { const C = q.cut; return C ? cutAt(C, (q.s - C.from) / (C.to - C.from) * C.len)[2] : lapAt(q.s)[2]; },   // which way the race goes here\n")
    cut("  back(F) {  ","  blocked(x, z)",r'''  back(F, stuck) {                             // after a wreck: the same place, or the nearest free bit of track next to it, also on a shortcut
    if (F.spot && !stuck) F.prog = F.spot[2]; const [ox, oz] = F.spot || lapAt(F.prog ?? -30, 0), q = { ...lapNear(ox, oz) }, w = this.way(q), sn = Math.sin(w), cs = Math.cos(w), L = Battle.fighters().filter(o => o !== F && !o.dead), flip = Math.random() < .5 ? 1 : -1;
    for (let i = stuck ? 5 : 0; i < 60; i++) { const b = -Math.floor(i / 5) * 5, e = [0, 4, -4, 8, -8][i % 5] * flip, x = ox + sn * b + cs * e, z = oz + cs * b - sn * e; if (lapNear(x, z).dist > LAP.w - 1 || RAMPS.some(r => Math.hypot(r.x - x, r.z - z) < r.R + 1) || L.some(o => Math.hypot(o.T.x - x, o.T.z - z) < 4) || this.blocked(x, z)) continue; return [x, z, w]; } return [...lapAt(F.prog ?? -30, 0).slice(0, 2), w];
  },
''')
    sub("s.down = this.on ? 1e9 : 0; }); Pick.t = 0;","s.down = this.on && !s.lap ? 1e9 : 0; }); Pick.t = 0;")
    sub("hide or show the boxes","lay out the power-ups")
    sub("F.lane = 0; F.wrong = 0; },","F.spot = null; F.wrong = 0; if (F.mind) F.mind.via = null; },")
    sub("F.prog += d; F.lane = q.side; if (F.me","F.prog += d; if (on_ && T.grounded) F.spot = [T.x, T.z, F.prog]; if (F.me")
    sub("else if (T.grounded) F.off += dt;","else if (T.grounded && !on(F, 'safe')) F.off += dt;")
    sub("const [, , w] = lapAt(F.prog); F.wrong","const w = this.way(q); F.wrong")
    cut("  unlock(late) {","  clock()","  unlock() { if (game.mode === 'play') { tip('Guns are live'); Hud.tipTo = now() + 3; Sound.chime(4); Sound.play('clank', .5, undefined, 0, { rate: .7 }); } },   // every browser: guns on\n")
    sub("Race.unlock(!sameRace)","Race.unlock()")
    sub("at = race ? lost ? lapAt(Me.prog + 12) : null : M.f","at = race ? lost ? Me.spot || lapAt(Me.prog + 12) : null : M.f")
    # ===== coming back as a ghost =====
    sub("F.dead = false; F.fx.safe = now() + 2.5; F.fell = null;","F.dead = false; F.fx.safe = now() + (M.ph === 'start' ? 2.5 : B$.afterSeconds); F.mercy = now() + B$.afterSeconds + 2; F.fell = null;")
    sub("(Race.on ? R$.respawnSeconds : B$.respawnSeconds)","B$.respawnSeconds")
    sub("this.watching = ''; keys.clear(); held.clear(); Guns.down = [false, false]; Guns.grab = false; truck.vx","this.watching = ''; Guns.stopLock(); truck.vx")
    sub("T = F.T, t = now(), sh = on(F, 'shield') || on(F, 'safe'); if (sh","T = F.T, t = now(), sh = on(F, 'shield'); if (F.local && on(F, 'safe') && F.fx.safe - t < .2 && t < F.mercy && this.fighters().some(o => o !== F && !o.dead && !on(o, 'safe') && Math.hypot(o.T.x - T.x, o.T.z - T.z) < o.V.wb + F.V.wb + 2)) F.fx.safe = t + .2; if (sh")
    sub("    if (F.me) { const g = on(F, 'invis'); if (g !== !!rig.faded) { rig.faded = g; rig.root.traverse(","    { const R = F.me ? rig : F.rig, left = F.fx.safe - t, g = F.me && on(F, 'invis') || left > 0 && M.ph !== 'start' && !(F.local && left < .9 && left * 8 % 1 < .5); if (R && g !== !!R.faded) { R.faded = g; R.root.traverse(")
    sub("color: '#cfc4ff', transparent: true, opacity: .26,","color: '#d6f1ff', transparent: true, opacity: .34,")
    sub("if (p === F || p.dead || p.paused) continue; const O = p.T, ax","if (p === F || p.dead || p.paused || on(p, 'safe') || on(F, 'safe')) { p.shave = 0; continue; } const O = p.T, ax")
    # ===== what lies on the ground =====
    sub("name: 'Fixing up', ","name: 'Repair', "); sub("name: 'Special delivery',","name: 'Homing missile',"); sub("name: 'Super nitro',","name: 'Extra nitro',")
    cut("  for (let i = 0, n = Math.floor(LAP.len / CONFIG.race.boxEvery)","  for (const R of ROADS) R.pts.forEach(p => put(","""  // the race track first: rows right across it, a different kind in every lane, and a few on the shortcuts
  const free = (x, z) => !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 1) && !OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < Math.min(o[2], 8) + 1), lay = (at, more) => { const q = lapNear(at[0], at[1]); SPOTS.push({ x: at[0], z: at[1], y: groundAt(at[0], at[1]), n: 0, down: 0, lap: true, s: q.s, side: q.side, cut: q.cut, ...more }); };
  for (let i = 0, n = Math.floor(LAP.len / CONFIG.race.boxEvery); i < n; i++) for (let k = 0; k < 5; k++) for (let j = 0; j < 12; j++) { const at = lapAt((i + .45) / n * LAP.len + j * 6, (k - 2) * 8); if (free(at[0], at[1])) { lay(at, { row: i, col: k }); break; } }
  LAP.cuts.forEach((C, i) => { for (const [u, e] of [[.22, -3], [.22, 3], [.8, 0]]) for (let j = 0; j < 8; j++) { const at = cutAt(C, u * C.len + j * 5, e); if (free(at[0], at[1])) { lay(at, { row: i * 2, col: e ? e + 3 : 1 }); break; } } });
""")
    cut("const LIE = [MISSILE, PUSH","/* ---- the match ---- */",r'''const LANES = [SUPER, MISSILE, FIX, SUPER, MISSILE], LIE = [SUPER, MISSILE, FIX, SUPER, MISSILE, FIX, SUPER], lying = i => { const s = SPOTS[i]; return s.lap ? LANES[(s.col + s.row * 2 + s.n) % 5] : LIE[Math.floor(hash(i * 7 + 3, s.n * 13 + 5) * LIE.length * .9999)]; };
const Pick = {                                 // what lies on the ground: a nitro bottle, a toolbox or a rocket on a round plate, with its picture above it
  pool: [], t: 0, down: [],
  init() {
    const made = b => [b.build(), b.hull()], S = [Math.PI / 2, 0, 0], plate = new Builder().cyl(1.75, 2, .22, 10, '#4a4048', { p: [0, .1, 0] }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; plate.box(.55, .1, .5, i % 2 ? '#e0a21e' : '#33292a', { p: [Math.sin(a) * 1.55, .22, Math.cos(a) * 1.55], r: [0, a, 0], ink: false }); } const P = made(plate), item = {};
    { const b = new Builder(); for (const e of [.42, -.42]) b.cyl(.4, .4, 1.25, 10, '#e0357a', { p: [e, 0, 0] }).add(new THREE.SphereGeometry(.4, 10, 6), '#e0357a', { p: [e, .62, 0] }).cyl(.13, .16, .4, 8, '#e6d9b8', { p: [e, 1.1, 0] }).cyl(.415, .415, .3, 10, '#fff5e1', { p: [e, .1, 0], ink: false }); b.box(1.5, .14, .5, '#3a3036', { p: [0, -.35, 0] }).beam([-.42, 1.25, 0], [.42, 1.25, 0], .13, '#5b6470'); item[SUPER] = made(b); }
    { const b = new Builder().box(1.7, .8, .9, '#3f9a58', { p: [0, -.05, 0] }).box(1.74, .14, .94, '#2f6f41', { p: [0, .32, 0] }).beam([-.5, .4, 0], [-.5, .85, 0], .11, '#3a3036').beam([.5, .4, 0], [.5, .85, 0], .11, '#3a3036').beam([-.55, .85, 0], [.55, .85, 0], .16, '#3a3036'); for (const z of [.47, -.47]) b.box(.75, .2, .05, '#fff5e1', { p: [.08, -.1, z], r: [0, 0, .5], ink: false }).box(.34, .38, .05, '#fff5e1', { p: [-.3, -.29, z], r: [0, 0, .5], ink: false }); item[FIX] = made(b); }
    { const r = [.5, 0, 0], b = new Builder().cyl(.32, .32, 1.5, 9, '#fff5e1', {}).cyl(.02, .32, .7, 9, '#d8412f', { p: [0, 1.1, 0] }).cyl(.335, .335, .2, 9, '#d8412f', { p: [0, .35, 0] }).box(1.35, .55, .08, '#d8412f', { p: [0, -.6, 0] }).box(.08, .55, 1.35, '#d8412f', { p: [0, -.6, 0] }).cyl(.2, .28, .2, 8, '#3a3036', { p: [0, -.85, 0] }); item[MISSILE] = made(b); } this.item = item;
    for (let i = 0; i < 20; i++) { const g = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true })), r = new THREE.Mesh(G_RING, flash('#fff1b8')), w = new THREE.Mesh(G_WALL, flash('#fff1b8', { opacity: .2, blending: THREE.AdditiveBlending })), k = new THREE.Group(), m = new THREE.Mesh(item[FIX][0], propMat), e = new THREE.Mesh(item[FIX][1], inkMat), b = new THREE.Mesh(P[0], propMat); e.name = 'ink'; m.castShadow = true; k.add(m, e); w.scale.set(1.3, 5, 1.3); w.position.y = 2.6; g.add(s, r, w, k, b); g.visible = false; scene.add(g); this.pool.push(g); }
  },
  waves(f) { SPOTS.forEach((s, i) => { if (Math.hypot(s.x - f[0], s.z - f[1]) > B$.zoneRadius) return; s.n = M.n * 97 + M.i * 13; s.down = 0; }); this.t = 0; },   // a new zone: everything in it is there from the start
  update(dt) {
    const t = now(); if ((this.t -= dt) < 0) { this.t = .25; this.down = SPOTS.map((s, i) => [Math.hypot(s.x - truck.x, s.z - truck.z), i]).filter(q => q[0] < 300 && SPOTS[q[1]].down <= t).sort((a, b) => a[0] - b[0]).slice(0, this.pool.length).map(q => q[1]); }
    this.pool.forEach((g, q) => {
      const i = this.down[q], s = SPOTS[i]; g.visible = !!s && s.down <= t; if (!g.visible) return; const k = lying(i), P = POWERS[k], [icon, ring, beam, item] = g.children, grow = smooth(0, .4, t - s.down); if (g.kind !== k) { g.kind = k; [item.children[0].geometry, item.children[1].geometry] = this.item[k]; ring.material.color.set(P.c); beam.material.color.set(P.c); icon.material.map = P.tex; icon.material.needsUpdate = true; }
      g.position.set(s.x, s.y, s.z); g.scale.setScalar(Math.max(.01, grow)); item.position.y = 1.55 + Math.sin(t * 2.4 + s.x) * .16; item.rotation.set(0, t * 1.7 + i, k === MISSILE ? .45 : .12); item.children[1].visible = INK; ring.scale.setScalar(2.3 + Math.sin(t * 3 + i) * .12); ring.position.y = .3; icon.position.y = 4.1 + Math.sin(t * 2.4 + s.x) * .16; icon.scale.setScalar(1.7);
    });
    if (!Battle.held() && M.ph !== 'end') for (const F of Battle.locals()) for (let i = 0; i < SPOTS.length; i++) {
      const s = SPOTS[i]; if (s.down > t || Math.abs(s.x - F.T.x) > 3.4 || Math.abs(s.z - F.T.z) > 3.4 || Math.abs(F.T.y - s.y) > 4) continue; const k = lying(i), free = F.slots.indexOf(0), no = m => { if (F.me && !(F.told > t)) { F.told = t + 4; tip(m); } };
      if (k === FIX && F.hp >= F.max) { no('Your health is full'); continue; } if (k === MISSILE && free < 0) { no('You already carry two homing missiles'); continue; }
      Net.cast('g', [i, s.n]); this.take(i); Fx.ring(s.x, s.y, s.z, 3.4, POWERS[k].c, .35); if (k === MISSILE) F.slots[free] = k; else Battle.cast(F, k, 1); if (F.me) { Sound.chime(2); if (k === MISSILE) { const e = $('slots').children[free]; e.classList.remove('got'); void e.offsetWidth; e.classList.add('got'); } Hud.t = 0; } break;
    }
  },
  take(i, n = SPOTS[i].n) { const s = SPOTS[i]; s.n = n + 1; s.down = now() + B$.pickupSeconds; this.t = 0; },
};

''')
    sub("const INSTANT = new Set([FIX, SUPER, SHIELD]);   // work the moment you drive over them; the others wait in a slot\n","")
    sub("Pick.waves(M.f, now() - (B$.raceSeconds - M.t))","Pick.waves(M.f)")
    sub("if (kind === 'd') { if (Array.isArray(d) && Number.isInteger(d[0]) && SPOTS[d[0]] && num(d[1], 0, 10)) Pick.damage(d[0], num(d[1], 0, 10)); return; } ","")
    sub("c.arc(X(p.x), Y(p.z), 3.4, 0, TAU); c.fillStyle = '#6a4fc4'; c.fill(); }","c.arc(X(p.x), Y(p.z), 3.2, 0, TAU); c.fillStyle = POWERS[lying(SPOTS.indexOf(p))].c; c.fill(); }")
    # ===== homing missile =====
    sub("if (Race.done(F)) return;\n    const k = F.slots[F.sel]","if (Race.done(F) || !Race.armed || on(F, 'safe')) return;\n    const k = F.slots[F.sel]")
    sub("O = k === MISSILE ? this.aim(F, dir, 260, 1.1)","O = k === MISSILE ? F.homeTo || this.aim(F, dir, B$.lockRange, 1.1)")
    cut("  power(i) { if (!Me.slots[i])","  // --- one car, every frame ---",r'''  // --- the homing missile: with one on board, hold the missile button to lock on and let go to fire. A short press still fires a normal missile ---
  hold: 0, lockK: 0, mark: null, tap: 0, pick: 0,
  stopLock() { this.hold = this.lockK = 0; this.mark = null; },
  home(dt, want, live) {                       // true when a normal missile should be fired
    const t = now(), i = Me.slots.indexOf(MISSILE); if (i < 0 || !live) { this.stopLock(); this.tap = 0; this.stale = want; return want && !(i >= 0); } if (this.stale) { this.stale = want; return false; }   // a press that began before the pickup does not count
    if (want) {
      const before = this.hold; this.hold += dt; if (this.hold < .18) return false; const ok = O => O && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe') && Battle.byId(O.id) === O && Math.hypot(O.T.x - truck.x, O.T.z - truck.z) < B$.lockRange, O = ok(this.lockOn) ? this.lockOn : ok(this.mark) ? this.mark : Battle.aim(Me, 1, B$.lockRange, .55); if (O !== this.mark) { this.mark = O; this.lockK = 0; this.beepAt = 0; }
      if (O) { const was = this.lockK; this.lockK = Math.min(1, was + dt / B$.lockSeconds); if (this.lockK >= 1 && was < 1) { Sound.blip('square', 1500, 1500, .09, .13); Sound.blip('square', 1900, 1900, .14, .13, .1); } else if (this.lockK < 1 && t > (this.beepAt || 0)) { this.beepAt = t + .16; Sound.blip('square', 700 + this.lockK * 600, 700 + this.lockK * 600, .045, .1); } } return false;
    }
    if (this.hold) { const O = this.mark, full = this.lockK >= 1, short = this.hold < .18; this.stopLock(); if (short) this.tap = t + .25; else if (full && O && !O.dead) { Me.sel = i; Me.homeTo = O; Battle.use(Me, Math.abs(wrapPi(Math.atan2(O.T.x - truck.x, O.T.z - truck.z) - truck.yaw)) > Math.PI / 2 ? -1 : 1); Me.homeTo = null; Me.sel = 0; Me.slots.sort((a, b) => b - a); store('homed', load('homed', 0) + 1); Hud.t = 0; } else if (O) Sound.blip('square', 300, 200, .08, .08); }
    if (this.tap > t) { if (Me.firedAt[1] >= this.tap - .25) this.tap = 0; else return true; } return false;
  },
''')
    sub("const live = !F.dead && !on(F, 'jam') &&","const live = !F.dead && !on(F, 'safe') && !on(F, 'jam') &&")
    sub("const g = G$[GUNS[i]], want = me ? (this.down[i] || held.has(i ? 'tBack' : 'tFire')) && !BigMap.open && game.mode === 'play' : F.trigger && F.gun === i;",
        "const g = G$[GUNS[i]], raw = me && (act(i ? 'missile' : 'gun') || held.has(i ? 'tBack' : 'tFire')) && !BigMap.open && game.mode === 'play', want = me ? i ? this.home(dt, raw, live) : raw : F.trigger && F.gun === i;")
    sub("F.fx.safe = 0; F.fx.invis = 0; i ?","i ?")
    # ghosts cannot be hit, and guns no longer care about boxes
    sub("O !== Me && !O.dead && !O.paused && !on(O, 'invis')); let O = null","O !== Me && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe')); let O = null")
    sub("if (O === F || O.dead || O.paused) continue; const dx = O.T.x - m[0]","if (O === F || O.dead || O.paused || on(O, 'safe')) continue; const dx = O.T.x - m[0]")
    sub("if (O !== r.F && !O.dead && !O.paused && Math.abs(O.T.y","if (O !== r.F && !O.dead && !O.paused && !on(O, 'safe') && Math.abs(O.T.y")
    sub("if (O && (O.dead || on(O, 'invis'))) m.to = '';","if (O && (O.dead || on(O, 'invis') || on(O, 'safe'))) m.to = '';")
    sub("this.lockOn = O; this.box = -1; const [x, z]","this.lockOn = O; const [x, z]")
    cut("this.lockOn = O; this.box = -1; if (!O) for (const i of Pick.down)","if (O) { this.point(Me, O.T.x","this.lockOn = O; ")
    cut("    let crate = -1; if (F.me) {","    const ex = m[0]","""    const ty = hit ? hit.T.y + 1 : null; for (let i = 1; i <= 8; i++) { const l = end * i / 9, y = groundAt(m[0] + sn * l, m[2] + cs * l), line = ty === null ? m[1] : lerp(m[1], ty, i / 9); if (y > line + .4) { end = l; hit = null; break; } }
    if (real) this.solids(m[0] + sn * end / 2, m[2] + cs * end / 2, s => { const dx = s.x - m[0], dz = s.z - m[2], l = dx * sn + dz * cs; if (l > 1.5 && l < end && Math.abs(dx * cs - dz * sn) < Math.min(s.r, 3) && s.top > m[1] - 1.8) { end = l; prop = s; hit = null; } });
""")
    sub("ey = crate >= 0 ? high : hit ?","ey = hit ?"); sub("if (hit || prop || crate >= 0) {","if (hit || prop) {")
    sub("G$.launcher.range)), F.me ? this.box : -1]","G$.launcher.range))]")
    sub("const [, x, y, z, w, d, box = -1] = e","const [, x, y, z, w, d] = e"); sub("left: d, g, tick: 0, box }","left: d, g, tick: 0 }")
    cut(", up = r.box >= 0 && Pick.at(SPOTS[r.box]);","      for (let i = 0; i < n && !hit; i++) { r.x","; let hit = r.left <= v + .01;\n")
    sub(" if (r.F.me) for (const q of Pick.down) { const s = SPOTS[q]; if (s.down <= now() && Math.hypot(s.x - r.x, s.z - r.z) < 1.6) hit = true; }","")
    sub("      if (r.F.me) for (const i of Pick.down) { const s = SPOTS[i]; if (s.down <= now() && Math.hypot(s.x - r.x, s.z - r.z) < 4.5) Pick.hits(i, B$.boxBullets / 2); } Battle.gone(r);","      Battle.gone(r);")
    sub("num(d[5], 1, 300), SPOTS[d[6]] ? d[6] : -1]","num(d[5], 1, 300)]")
    sub("mouse: [0, 0], seen: false, box: -1, down: [false, false], grab","mouse: [0, 0], seen: false, grab")
    sub("(Guns.lockOn || Guns.box >= 0 ? 'lock ' : '')","(Guns.lockOn ? 'lock ' : '')")
    sub("  labels() {   this.pointer(); ","  lock() {                                     // four brackets close in on the car the homing missile is locking on to\n    const e = $('lock'), O = Guns.mark, k = Guns.lockK; const show = !!O && game.mode === 'play' && !Me.dead; if (e.hidden === show) e.hidden = !show; if (!show) return; tmpP.set(O.T.x, O.T.y + 1, O.T.z); tmpS.copy(tmpP).applyMatrix4(camera.matrixWorldInverse); const back = tmpS.z > -1; tmpP.project(camera); if (back) { tmpP.x *= -9; tmpP.y = -Math.abs(tmpP.y) * 9 - 2; } const m = Math.max(1, Math.abs(tmpP.x) / (1 - 130 / innerWidth), Math.abs(tmpP.y) / (1 - 130 / innerHeight)); tmpP.x /= m; tmpP.y /= m;   // a car out of sight: at the edge of the screen, on its side\n    e.style.transform = `translate(${((tmpP.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - tmpP.y) / 2 * innerHeight).toFixed(1)}px) scale(${(2 - k).toFixed(2)}) rotate(${((1 - k) * 90).toFixed(0)}deg)`; e.classList.toggle('full', k >= 1);\n  },\n  labels() {   this.pointer(); this.lock(); ")
    sub('<div id="cross" hidden><i></i><b></b></div>','<div id="cross" hidden><i></i><b></b></div><div id="lock" hidden><i></i><i></i><i></i><i></i></div>')
    sub("t < this.tipTo ? this.tip : '');","t < this.tipTo ? this.tip : M.ph !== 'start' && on(Me, 'safe') && !Race.done(Me) ? `Ghost: ${Math.max(1, Math.ceil(Me.fx.safe - t))}` : Guns.mark ? Guns.lockK >= 1 ? `Locked on ${Guns.mark.name}, let go` : 'Locking on' : Me.slots[0] && Race.armed && !Race.done(Me) && load('homed', 0) < 3 ? `Hold ${keyName(BINDS.missile[0] || BINDS.missile[1]).toLowerCase()} to lock on` : '');")
    sub("$('guns').classList.toggle('locked', !Race.armed);","$('guns').classList.toggle('locked', !Race.armed || on(Me, 'safe') && !Me.dead && M.ph !== 'start');")
    # ===== computer drivers =====
    cut("  lapGoal(b) {","  goal(b) {\n",r'''  lapGoal(b) {                                 // along the track: look ahead, cut the bends, take a shortcut now and then, go for power-ups and for whoever is right in front
    const T = b.T, m = b.mind, p = b.prog ?? 0, q = { ...lapNear(T.x, T.z) }, L = LAP.len, W0 = LAP.w, ahead = s => ((s - p) % L + L) % L; if (Race.done(b)) { m.cap = 14; return lapAt(p + 25, (b.bot - 3) * 4); }
    const v = T.speed, look = 18 + v * .75; for (const C of LAP.cuts) if (!m.via && !q.cut && ahead(C.from) > 40 && ahead(C.from) < 110 && m.asked !== C.name + this_lap(b)) { m.asked = C.name + this_lap(b); if (Math.random() < .3 + B$.botSkill * .15) m.via = C; }
    const C = q.cut || m.via; if (C) {         // on a shortcut, or on the way to one
      const k = lapCut(T.x, T.z), in_ = k.cut === C && k.dist < C.w + 7, a = in_ ? k.along : 0, l = 10 + v * .55; m.via = C; if (a > C.len - 14 || !in_ && ahead(C.from) > 130 && ahead(C.from) < L - 60) m.via = null;
      else { let cap = 40; for (let d = 6; d < 12 + v; d += 7) { const e = Math.abs(wrapPi(cutAt(C, a + d + 7)[2] - cutAt(C, a + d)[2])) / 7; if (e > .006) cap = Math.min(cap, Math.sqrt(R$.botGrip * b.V.grip / e + d * 12)); } m.cap = cap; if (!in_ && ahead(C.from) < 130) { m.cap = 34; return cutAt(C, 5); } let side = (b.bot % 3 - 1) * 2.5; for (const o of C.things || []) if (o[0] - a > 2 && o[0] - a < l + 18 && Math.abs(o[1] - side) < 3.4) { side = o[1] > 0 ? o[1] - 5.5 : o[1] + 5.5; break; } return cutAt(C, a + l, clamp(side, -C.w + 2, C.w - 2)); }
    }
    if (b.cut || q.dist > W0 + 4) { m.cap = 24; return lapAt(p + 16, clamp(q.side, -W0 + 8, W0 - 8)); }
    let side = (b.bot % 7 - 3) * 5 + Math.sin(p / 260 + b.bot * 2) * 4, cap = 99;
    for (let d = 0; d < 20 + v * v / 22; d += 8) { const k = Math.abs(lapAt(p + d)[3]); if (k > .004) cap = Math.min(cap, Math.sqrt(R$.botGrip * lerp(.8, 1.12, B$.botSkill) * b.V.grip / k + d * 16)); } m.cap = cap;
    const bend = lapAt(p + look)[3]; if (Math.abs(bend) > .006) side = side * .5 + Math.sign(bend) * 9;
    let best = null, bd = 12; SPOTS.forEach((s, i) => { if (!s.lap || s.cut || s.down > now() || Math.abs(s.side - q.side) > bd) return; const d = ahead(s.s), k = lying(i); if (d < 9 || d > 75 || k === FIX && b.hp > b.max * .8 || k === MISSILE && !b.slots.includes(0)) return; best = s; bd = Math.abs(s.side - q.side); }); if (best) side = best.side; else for (const o of Track.pads) if (!o.cut && ahead(o.s) > 9 && ahead(o.s) < 75 && Math.abs(o.side - q.side) < 9) { best = o; side = o.side; break; }
    for (const [s, w, r] of LAP.things) { const d = ahead(s); if (d < look + 28 && (!best || d < ahead(best.s)) && Math.abs(side - w) < r + 3) { const e = Math.abs(w) > 10 ? -Math.sign(w) : Math.sign(q.side - w) || 1; side = w + e * (r + 4.5); best = null; break; } }
    if (best) return lapAt(p + Math.min(look, Math.max(8, ahead(best.s))), side);
    if (now() > (m.rest || 0) && !on(b, 'safe')) for (const F of Battle.fighters()) if (F !== b && !F.dead && !on(F, 'safe') && F.prog - p > 3 && F.prog - p < 22 && Math.hypot(F.T.x - T.x, F.T.z - T.z) < 26 && b.bot % 2) { m.charge ||= now() + 3; if (now() > m.charge) { m.charge = 0; m.rest = now() + 5 + Math.random() * 5; break; } if (T.boost > .3) m.push = now() + .4; return [F.T.x + F.T.vx * .3, F.T.z + F.T.vz * .3]; }
    return lapAt(p + look, clamp(side, -W0 + 3, W0 - 3));
  },
''')
    sub("/* ---- computer drivers ---- */\n","/* ---- computer drivers ---- */\nconst this_lap = b => Math.floor((b.prog ?? 0) / LAP.len);\n")
    sub("LAP.things.push([u * L, side, r]);","LAP.things.push([u * L, side, r]); if (C && r) (C.things ||= []).push([u * C.len, side]);")
    sub("this.pads.push({ x: at[0], z: at[1], w: at[2],","this.pads.push({ s: u * LAP.len, side, cut: C, x: at[0], z: at[1], w: at[2],")
    sub("Battle.place(b, Race.back(b)); }","Battle.place(b, Race.back(b, 1)); }")
    sub("|| on(b, 'jam') || b.cool > t) return; m.fire","|| on(b, 'jam') || on(b, 'safe') || !Race.armed || b.cool > t) return; m.fire")
    sub("if (b.slots.includes(0)) for (const s of SPOTS) if (s.down <= now() && d(s.x, s.z) < 45","if (b.slots.includes(0)) for (const s of SPOTS) if (s.down <= now() && !(b.hp >= b.max && lying(SPOTS.indexOf(s)) === FIX) && d(s.x, s.z) < 45")
    sub("for (const s of SPOTS) if (s.down <= now() && inside(s.x, s.z) && d(s.x, s.z) < qd","for (const s of SPOTS) if (s.down <= now() && inside(s.x, s.z) && !(b.hp >= b.max && lying(SPOTS.indexOf(s)) === FIX) && d(s.x, s.z) < qd")
    # ===== driving =====
    sub("else if (vF > -C.reverseSpeed / 3.6) vF -=","else if (vF > -C.reverseSpeed / 3.6 && !input.hand) vF -=")
    sub("    if (vF > top) vF += (top - vF)","    if (input.hand && vF > .6 && game.mode !== 'title') { const k = 1 - .72 * Math.min(1, Math.abs(input.steer) * 1.4); vF = Math.max(0, vF - (C.brake + C.engine * (input.throttle > 0 ? 1 : 0)) * k * h); T.braking = true; }   // the brake: straight on it stops you hard, with the wheel turned it makes the car slide\n    if (vF > top) vF += (top - vF)")
    # ===== keys =====
    cut("function readInput() {","canvas.addEventListener('mousedown', e => { if (e.button === 1)",r'''/* Everything you can do and the keys for it, two each. Players change them in the settings. Mouse buttons count as keys: Mouse0 = left, Mouse1 = middle, Mouse2 = right */
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), ACTIONS = [
  ['gas', 'Gas', 'KeyW', 'ArrowUp'], ['back', 'Slow down, reverse', 'KeyS', 'ArrowDown'], ['left', 'Steer left', 'KeyA', 'ArrowLeft'], ['right', 'Steer right', 'KeyD', 'ArrowRight'],
  ['brake', 'Brake and slide', 'ShiftLeft', ''], ['nitro', 'Nitro', 'Space', ''], ['gun', 'Machine gun', 'Mouse0', ''], ['missile', 'Missile, hold for homing', 'Mouse2', ''],
  ['look', 'Look back', ...(MAC ? ['MetaLeft', 'KeyF'] : ['KeyF', ''])], ['view', 'Change the view', 'KeyC', ''], ['reset', 'Put the car upright', 'KeyR', ''], ['map', 'Map, in Zone battle', 'Tab', ''], ['pause', 'Pause', 'KeyP', ''], ['mute', 'Sound on or off', 'KeyM', '']];
const BINDS = {}, standard = () => ACTIONS.forEach(([a, , x, y]) => { BINDS[a] = [x, y]; }); standard();
{ const s = load('keys', null); if (s && typeof s === 'object') for (const a in BINDS) if (Array.isArray(s[a])) BINDS[a] = [0, 1].map(i => typeof s[a][i] === 'string' && /^\w{0,20}$/.test(s[a][i]) ? s[a][i] : ''); }
const act = a => { const b = BINDS[a]; return !!b[0] && keys.has(b[0]) || !!b[1] && keys.has(b[1]); }, bound = (c, a) => a ? BINDS[a].includes(c) : Object.values(BINDS).some(b => b.includes(c));
const codeOf = e => e.code.replace(/^(Shift|Meta|Alt|Control)Right$/, '$1Left').replace(/^OS(Left|Right)$/, 'MetaLeft');   // left and right Shift, Cmd and Alt are the same key here
const KEYNAMES = { Space: 'Space', ShiftLeft: 'Shift', MetaLeft: MAC ? 'Cmd' : 'Windows', AltLeft: MAC ? 'Option' : 'Alt', ArrowUp: '\u2191', ArrowDown: '\u2193', ArrowLeft: '\u2190', ArrowRight: '\u2192', Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`', CapsLock: 'Caps' };
const keyName = c => !c ? '' : KEYNAMES[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ').replace(/([a-z])([A-Z])/g, '$1 $2');
// While Cmd is down a Mac does not report that other keys were let go. Keys pressed during that time count only as long as they repeat
const cmd = { keys: new Map(), at: -1e9, gas: false, clear() { for (const a of ['back', 'left', 'right', 'brake', 'nitro']) for (const c of BINDS[a]) if (!/^Mouse/.test(c)) keys.delete(c); for (const c of this.keys.keys()) keys.delete(c); this.keys.clear(); this.gas = act('gas'); } };
function readInput() {
  const h = n => held.has(n); if (cmd.keys.size) for (const [c, t] of cmd.keys) if (performance.now() - t > 700) { cmd.keys.delete(c); keys.delete(c); }
  input.throttle = act('gas') || h('tGas') ? 1 : 0; input.brake = act('back') || h('tBrake') ? 1 : 0;
  input.steer = (act('left') || h('tL') ? 1 : 0) - (act('right') || h('tR') ? 1 : 0);
  input.hand = act('brake') || h('tDrift'); input.boost = act('nitro') || h('tBoost'); input.look = act('look');
  if (input.boost && truck.boost > 0 && !input.hand || on(Me, 'super')) input.throttle = 1;
}
function press(c) {                            // things that happen once per press
  if (bound(c, 'mute')) Sound.mute(!Sound.muted);
  if (bound(c, 'pause')) { if (BigMap.open) BigMap.show(false); else pause(); return; }
  if (Me.dead) { if (bound(c, 'left')) Battle.follow(-1); if (bound(c, 'right')) Battle.follow(1); }
  if (bound(c, 'map')) BigMap.show(!BigMap.open);
  if (bound(c, 'reset') && !Me.dead) resetTruck();
  if (bound(c, 'view')) { cam.view = (cam.view + 1) % CONFIG.camera.views.length; toast(CONFIG.camera.views[cam.view].name); store('view', cam.view); }
  if (cmd.gas && (bound(c, 'back') || bound(c, 'brake'))) { cmd.gas = false; for (const g of BINDS.gas) keys.delete(g); }
}
addEventListener('keydown', e => {
  if (Controls.wait || e.target.tagName === 'INPUT' && e.target.type !== 'range') return; const c = codeOf(e), playing = game.mode === 'play', meta = e.metaKey && c !== 'MetaLeft'; if (e.metaKey || e.ctrlKey) cmd.at = performance.now();
  if (e.ctrlKey || e.metaKey && !(playing && bound('MetaLeft')) || e.altKey && !(playing && bound('AltLeft'))) return;
  if (playing && (bound(c) || meta || /^(Arrow|Space|Tab)/.test(c))) e.preventDefault();
  if (playing && meta) cmd.keys.set(c, performance.now()); if (playing && e.repeat && bound(c)) keys.add(c); if (e.repeat) return;
  if (c === 'Escape') { if (Menu.up) Menu.open(''); else if (BigMap.open) BigMap.show(false); else if (playing) pause(); else if (game.mode === 'pause') resume(); return; }
  if (!playing) { if (bound(c, 'mute')) Sound.mute(!Sound.muted); else if (game.mode === 'pause' && bound(c, 'pause') && !Menu.up) resume(); if (!Menu.up && game.mode === 'title') { if (e.code === 'ArrowLeft' || e.code === 'KeyA') Menu.step(-1); if (e.code === 'ArrowRight' || e.code === 'KeyD') Menu.step(1); if (e.code === 'Enter' && document.activeElement === document.body) { const b = $('start').querySelector('.nav:not([hidden]) .go:not([hidden])'); if (b) b.click(); } } return; }
  keys.add(c); if (cmd.gas && bound(c, 'gas')) cmd.gas = false; Sound.start(); press(c);
});
addEventListener('beforeunload', e => { if (game.mode === 'play' && performance.now() - cmd.at < 2500) e.preventDefault(); });   // Cmd or Ctrl with W closes the tab: ask first
const letGo = () => { for (let n = 0; n < 5; n++) keys.delete('Mouse' + n); Guns.grab = false; };
const trigger = e => { if (Guns.grab) [1, 4, 2, 8, 16].forEach((bit, n) => { let is = !!(e.buttons & bit); if (Guns.ctrl) is = n === 2 ? is || !!(e.buttons & 1) : n ? is : false; if (is) keys.add('Mouse' + n); else keys.delete('Mouse' + n); }); };   // several buttons can be held at once. Control + click counts as a right click
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; Guns.mouse = [e.clientX, e.clientY]; Guns.seen = true; if (game.mode === 'play') Guns.live = true; trigger(e); });
canvas.addEventListener('pointerdown', e => { if (game.mode !== 'play') return; if (Me.dead && Battle.watching) { Battle.follow(e.button === 2 ? -1 : 1); return; } if (e.pointerType === 'touch') return; if (e.button === 1) e.preventDefault(); Guns.mouse = [e.clientX, e.clientY]; Guns.seen = Guns.grab = true; Guns.ctrl = e.ctrlKey && e.button === 0; trigger(e); press('Mouse' + (Guns.ctrl ? 2 : e.button)); Sound.start(); try { canvas.setPointerCapture(e.pointerId); } catch {} });
''')
    cut("for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'touch') { Guns.down","document.addEventListener('visibilitychange'",r'''for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'touch') letGo(); });
addEventListener('keyup', e => { const c = codeOf(e); keys.delete(c); cmd.keys.delete(c); if (c === 'MetaLeft') cmd.clear(); if (cmd.gas && bound(c, 'gas')) cmd.gas = false; });
addEventListener('blur', () => { keys.clear(); held.clear(); cmd.keys.clear(); cmd.gas = false; Guns.grab = false; Guns.stopLock(); });
const Full = {                                 // full screen. There the browser hands Cmd or Ctrl + W to the game instead of closing the tab
  can: !!document.documentElement.requestFullscreen, on: 0,
  go() { if (!this.can || !this.on || document.fullscreenElement) return; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => navigator.keyboard?.lock?.(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyQ', 'MetaLeft', 'MetaRight', 'Tab', 'Space'])).catch(() => {}); },
  set(v) { this.on = v; store('full', v); if (v) this.go(); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); },
};
Full.on = load('full', MAC ? 1 : 0); document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && game.mode === 'play') pause(); });
''')
    # the stored settings are needed earlier now
    a = "const load = (k, d) => { try { const v = localStorage.getItem('dune-tide:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } };\nconst store = (k, v) => { try { localStorage.setItem('dune-tide:' + k, JSON.stringify(v)); } catch {} };\n"
    sub(a, ""); sub("/* ===== 12. INPUT ====","/*==*/\n" + a + "/* ===== 12. INPUT ===="); sub("/*==*/\n","")
    sub("saveBest(); game.mode = 'title'; Battle.clear();","saveBest(); game.mode = 'title'; Guns.stopLock(); Battle.clear();")
    sub("Guns.down = [false, false]; ","")
    sub("Guns.power(i); }; });","}; });")
    cut("[...$('slots').children].forEach((b, i) => {","[...$('guns')","")
    sub("s = Math.sin(cam.yaw + cam.turn), c = Math.cos(cam.yaw + cam.turn),","rear = input.look && game.mode === 'play' && !Me.dead ? Math.PI : 0, s = Math.sin(cam.yaw + cam.turn + rear), c = Math.cos(cam.yaw + cam.turn + rear),")
    # ===== controls sheet =====
    sub("function updateScore(dt) {",r'''const Controls = {                             // change the keys
  wait: null,
  note(s) { $('keyNote').textContent = s || 'Click a key to change it. Esc cancels, Backspace clears it.'; },
  start() {
    const L = $('keyRows'); for (const [a, name] of ACTIONS) { const r = document.createElement('div'), s = document.createElement('span'); s.textContent = name; r.append(s); for (let i = 0; i < 2; i++) { const b = document.createElement('button'); b.onclick = () => { this.stop(); this.wait = [a, i, b]; b.classList.add('wait'); b.textContent = 'Press a key'; b.blur(); }; b.dataset.key = a + i; r.append(b); } L.append(r); }
    addEventListener('keydown', e => { if (!this.wait) return; e.preventDefault(); e.stopImmediatePropagation(); const c = codeOf(e); if (c === 'Escape') { this.stop(); this.note(); } else this.set(c === 'Backspace' || c === 'Delete' ? '' : c); }, true);
    addEventListener('pointerdown', e => { if (!this.wait || e.pointerType === 'touch') return; e.preventDefault(); e.stopImmediatePropagation(); this.set('Mouse' + e.button); if (e.button === 0) { const eat = q => { q.stopImmediatePropagation(); q.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 400); } }, true);
    $('keyReset').onclick = () => { this.stop(); standard(); this.save('Standard keys are back.'); }; this.stop(); this.note(); this.draw();
  },
  stop() { if (this.wait) { this.wait[2].classList.remove('wait'); this.wait = null; this.draw(); } },
  set(c) {
    const [a, i] = this.wait; this.wait[2].classList.remove('wait'); this.wait = null; if (/^(Control|F\d+$|Unidentified$|$)/.test(c) && c) { this.note(`${keyName(c).replace(' Left', '')} belongs to the browser. Pick another key.`); this.draw(); return; }
    let lost = ''; if (c) for (const [o, name] of ACTIONS) for (let k = 0; k < 2; k++) if (BINDS[o][k] === c && !(o === a && k === i)) { BINDS[o][k] = ''; if (o !== a) lost = `${keyName(c)} was "${name}" before.` + (BINDS[o].some(Boolean) ? '' : ' That has no key now.'); }
    BINDS[a][i] = c; this.save(lost || (c === 'MetaLeft' && MAC ? 'Cmd + W closes the tab in a window. Play in full screen, or use another key.' : 'Saved.'));
  },
  save(s) { store('keys', BINDS); keys.clear(); this.note(s); this.draw(); },
  draw() {
    for (const [a] of ACTIONS) for (let i = 0; i < 2; i++) { const b = document.querySelector(`[data-key=${a}${i}]`); if (b) { b.textContent = keyName(BINDS[a][i]) || '\u2013'; b.classList.toggle('none', !BINDS[a][i]); } }
    const k = (...A) => A.map(a => BINDS[a].find(Boolean)).filter(Boolean).map(c => `<kbd>${keyName(c).replace(/[&<]/g, '')}</kbd>`).join('') || '<kbd>none</kbd>'; $('helpKeys').innerHTML = [[k('gas', 'left', 'back', 'right'), 'Drive. In the air: spin'], [k('gun'), 'Machine gun. The mouse aims'], [k('missile'), 'Missile. With a homing missile on board: hold to lock on, let go to fire'], [k('nitro'), 'Nitro'], [k('brake'), 'Brake. With the wheel turned: slide. In the air: flip or roll'], [k('look'), 'Look back, and shoot backwards'], [k('reset', 'view'), 'Put the car upright, change the view'], [k('map', 'pause'), 'Map in Zone battle, pause']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    const n = c => keyName(BINDS[c].find(Boolean)); setText($('nitro').lastChild, n('nitro') ? `Nitro (${n('nitro')})` : 'Nitro'); const G = $('guns').children; G[0].title = `Machine gun, ${n('gun')}`; G[1].title = `Missiles, ${n('missile')}`;
  },
};

function updateScore(dt) {''')
    sub("    this.ready = true; this.draw(); $('oVol')","    this.ready = true; Controls.start(); if (Full.can) { const go = () => { if (game.mode === 'play' || Lobby.kind) Full.go(); }; for (const id of ['bGo', 'bPublic', 'bWatch', 'bResume']) $(id).addEventListener('click', () => Full.go()); canvas.addEventListener('pointerdown', go); } else $('oFull').parentNode.hidden = true; this.draw(); $('oVol')")
    sub("this.pick('oCam', [","this.pick('oFull', [['On', 1], ['Off', 0]], Full.on ? 1 : 0, v => Full.set(v)); this.pick('oCam', [")
    sub("  open(id) { for (const e of document.querySelectorAll('.sheet'))","  open(id) { Controls.stop(); for (const e of document.querySelectorAll('.sheet'))")
    sub('<small>The view follows the pointer while you drive.</small></div>\n','<small>The view follows the pointer while you drive.</small></div>\n  <div class="opt"><span>Full screen</span><div id="oFull"></div><small>In full screen, Cmd or Ctrl with W reaches the game. In a window it closes the tab.</small></div>\n  <div class="opt"><span>Keys</span><div><button data-open="controls">Change the controls</button></div></div>\n')
    sub('<div class="sheet" id="help"','''<div class="sheet" id="controls" role="dialog" aria-label="Controls" hidden><div><h2>Controls</h2><section>
  <div id="keyRows"></div><p id="keyNote" role="status"></p>
  <div class="row"><button class="done" data-close>Done</button><button id="keyReset">Back to standard keys</button></div></section></div></div>

<div class="sheet" id="help"''')
    cut('  <dl class="keys">\n','  <dl class="keys fingers">','  <dl class="keys" id="helpKeys"></dl>\n')
    sub('<button data-open="help">How to play</button><button data-open="settings">Settings</button><button id="bQuit">','<button data-open="help">How to play</button><button data-open="controls">Controls</button><button data-open="settings">Settings</button><button id="bQuit">')
    sub('<dt><kbd>Tap</kbd></dt><dd>Use a power-up you are holding</dd>','<dt><kbd>Missile</kbd></dt><dd>Hold it to lock on when you carry a homing missile</dd>')
    cut('  <p class="rules"><b>Death race.</b>','<p class="rules"><b>Zone battle.</b>','  <p class="rules"><b>Death race.</b> Three laps of a 4 km track. Guns unlock once the first car finishes lap 1. Your finishing place and every wreck pay points, and the most points wins. Yellow and black edges mark the shortcuts: narrower, rougher, faster. Leave the track for more than 5 seconds and homing missiles come down on you until you are back on it.</p>')
    sub("carries a bounty. Drive over a power-up box to take it, or shoot it before someone else does.</p>","carries a bounty. Drive over a power-up to take it: <b>repair</b> and <b>extra nitro</b> work at once, <b>homing missiles</b> stay on board, two at most. After a wreck you are a ghost for 3 seconds: you can drive, but not shoot or be shot.</p>")
    sub("<button aria-label=\"Power 1\"><img alt=\"\"><s></s></button><button aria-label=\"Power 2\"><img alt=\"\"><s></s></button>","<div title=\"Homing missile\"><img alt=\"\"><s></s></div><div title=\"Homing missile\"><img alt=\"\"><s></s></div>")
    sub("#guns, #slots { display: flex; gap: 7px; } #slots { pointer-events: auto; }","#guns, #slots { display: flex; gap: 7px; }")
    cut("  #slots .has { background: var(--bone); } #slots button::after","\n","  #slots .has { background: var(--bone); } #slots div:not(.has) { opacity: .55; }")
    sub("#slots button { position: relative; width: 58px; height: 58px;","#slots div { position: relative; width: 58px; height: 58px;")
    sub("body.touch #slots button {","body.touch #slots div {")
    sub("  #slots .got {","""  #lock { position: fixed; left: 0; top: 0; width: 0; height: 0; z-index: 5; pointer-events: none; } #lock i { position: absolute; width: 20px; height: 20px; border: solid #ffb63a; border-width: 5px 0 0 5px; filter: drop-shadow(0 0 1px #1c1512); } #lock i:nth-child(1) { left: -44px; top: -44px; } #lock i:nth-child(2) { left: 24px; top: -44px; transform: rotate(90deg); } #lock i:nth-child(3) { left: 24px; top: 24px; transform: rotate(180deg); } #lock i:nth-child(4) { left: -44px; top: 24px; transform: rotate(270deg); } #lock.full i { border-color: #ff3d26; }
  #keyRows { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 26px; font-size: 20px; } #keyRows div { display: grid; grid-template-columns: 1fr 92px 92px; gap: 5px; align-items: center; } #keyRows button { padding: 6px 4px 5px; font-size: 18px; background: var(--bone); color: var(--soot); white-space: nowrap; } #keyRows button:hover { background: var(--hazard); } #keyRows .none { background: rgba(246,233,207,.12); color: inherit; } #keyRows .wait { background: var(--flame); color: var(--soot); font-size: 15px; } #keyNote { font-size: 18px; opacity: .85; min-height: 1.3em; } .sheet .row { display: flex; gap: 10px; } #keyReset { padding: 9px 22px; font-size: 20px; background: rgba(246,233,207,.12); } #keyReset:hover { background: rgba(246,233,207,.26); } #controls > div { width: min(900px, 100%); }
  #pName:not(:empty) { justify-self: center; width: fit-content; margin-inline: auto; padding: 2px 14px 3px; background: rgba(28,21,18,.78); }
  #slots .got {""")
    sub("window.GAME = {","window.GAME = { Controls, BINDS, Full, MAC, act, ACTIONS,")
