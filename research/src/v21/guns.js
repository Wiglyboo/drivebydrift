const Guns = {
  mouse: [0, 0], seen: false, grab: false, ctrl: false, lockOn: null, shots: [], hitAt: -9, V: new V3(),
/*AIM*/
  lead(F, O) { const g = F.V.gun, d = Math.hypot(O.T.x - F.T.x, O.T.z - F.T.z), t = g.kind === 'lob' ? .7 + d / 75 : d / g.speed; return [O.T.x + O.T.vx * t, O.T.z + O.T.vz * t]; },   // where to aim at a moving car
  auto(g) { return g.rate >= 6; },             // guns that keep firing are only announced as "firing", the slow ones send every shot
/*HOME*/
  // --- one car, every frame ---
  step(F, dt) {
    const t = now(), me = F.me, T = F.T, G = F.V?.gun; if (!G) return; const auto = this.auto(G), R = me ? rig : F.rig; F.shot[0] *= Math.exp(-(G.damage > 20 ? 5 : 16) * dt);
    // the turret turns toward the aim, big guns slowly
    { const z = R?.turretZ || 0, bx = T.x + Math.sin(T.yaw) * z, bz = T.z + Math.cos(T.yaw) * z, w = F.aimYaw ?? T.yaw, D = Math.max(F.aimD || 60, 6), [x, y] = me && this.lockOn ? this.lead(F, this.lockOn) : [T.x + Math.sin(w) * D, T.z + Math.cos(w) * D]; F.gd = Math.hypot(x - bx, y - bz); const goal = F.gd > 3 ? Math.atan2(x - bx, y - bz) : w; F.gy = wrapPi((F.gy ?? goal) + clamp(wrapPi(goal - (F.gy ?? goal)), -G.swing * dt, G.swing * dt)); }
    if (F.local) {
      const live = !F.dead && !on(F, 'safe') && !on(F, 'jam') && M.ph !== 'end' && !Battle.held() && Race.armed && !Race.done(F), free = me && !BigMap.open && game.mode === 'play';
      if (me && this.home(dt, free && (act('missile') || held.has('tBack')), live) && live && !(t < Hud.tipTo)) tip(Me.slots.includes(MISSILE) ? 'Hold to lock on' : 'No homing missile on board');
      const want = me ? free && (act('gun') || held.has('tFire')) : !!F.trigger, fire = want && live && !F.lock[0];
      if (F.lock[0]) { if (F.lock[0] <= t) { F.lock[0] = 0; F.heat[0] = 0; if (me) { Sound.play('clank', .4, undefined, 0, { rate: .7 }); Sound.play('clank', .3, undefined, 0, { rate: .95, delay: .11 }); Hud.t = 0; } } } else if (t - (F.firedAt[0] ?? -9) > Math.max(.8, 1.3 / G.rate)) F.heat[0] = Math.max(0, F.heat[0] - dt / G.cool);
      if (me && want && !Race.armed && M.ph === 'race' && !(t < Hud.tipTo)) tip('Guns unlock in a moment'); F.firing = fire && auto;
      if (fire) {
        if (F.next[0] < t - dt * 2) F.next[0] = t;
        for (let n = 0; n < 4 && F.next[0] <= t && !F.lock[0]; n++) { F.next[0] += 1 / G.rate; this.fire(F, true); for (let b = 1; b < G.burst; b++) F.queue.push(t + b * .06); if ((F.heat[0] += 1 / G.shots) > .9999) { F.heat[0] = 1; F.lock[0] = t + G.cool; F.firing = false; if (me) Sound.play('hiss', .45); } }
      } else if (me && want && F.lock[0] && !(this.clicked > t)) { this.clicked = t + .3; Sound.blip('square', 170, 120, .05, .08); }
      if (!live) F.queue.length = 0; if (F.hits && t > (F.flushAt || 0)) { F.flushAt = t + (auto ? .28 : .1); for (const id in F.hits) this.damage(F, Battle.byId(id), F.hits[id]); F.hits = null; }
    } else if (F.firing && !F.dead) { F.next[0] = Math.max(F.next[0], t - .1); while (F.next[0] <= t) { F.next[0] += 1 / G.rate; this.fire(F, false); } }
    while (F.queue.length && F.queue[0] <= t) { F.queue.shift(); this.fire(F, F.local, true); }
    if (!R || !R.turret) return; R.turret.rotation.y = wrapPi(F.gy - T.yaw); R.gun3.position.z = -F.shot[0] * (G.kind === 'shell' ? .55 : G.kick ? .3 : .08);
    F.turn = lerp(F.turn || 0, F.firing ? 34 : R.saw ? 5 : 0, damp(F.firing ? 9 : 2.5, dt)); F.spin = R.saw || G.kind === 'flame' ? 0 : F.turn; if (R.saw) R.barrels.rotation.y += F.turn * dt; else R.barrels.rotation.z += F.turn * dt;
    if (F.heat[0] > .75 && Math.random() < dt * 30 || F.lock[0] && Math.random() < dt * 20) { const m = this.muzzle(F); Dust.puff(m[0], m[1], m[2], 0, 2.4, 0, .45, [.85, .83, .8]); }
  },
  muzzle(F) { const R = F.me ? rig : F.rig, k = R?.gunScale || 1, l = (R?.gunLen || 1.5) * k, a = F.gy || 0, s = Math.sin(a), c = Math.cos(a), z = R?.turretZ || 0, side = (F.V.gun.twin || 0) * (F.side || 1) * k; return [F.T.x + Math.sin(F.T.yaw) * z + s * l + c * side, F.T.y + (R?.turretY || 2) + (R?.gunY || .6) * k, F.T.z + Math.cos(F.T.yaw) * z + c * l - s * side]; },
  solids(x, z, r, fn) { for (let i = Math.floor((x - r) / CHUNK); i <= Math.floor((x + r) / CHUNK); i++) for (let j = Math.floor((z - r) / CHUNK); j <= Math.floor((z + r) / CHUNK); j++) { const c = loaded.get(ckey(i, j)); if (c) for (const s of c.solids) fn(s); } },
  // --- pull the trigger once. real: this browser decides what is hit. The slow guns tell the others about every shot, so everyone sees the same shells ---
  fire(F, real, burst) {
    const G = F.V.gun; if (G.twin) F.side = -(F.side || 1); const [x, y, z] = this.muzzle(F), R = F.me ? rig : F.rig, d = clamp((F.gd || 60) - (R?.gunLen || 1.5) * (R?.gunScale || 1), 6, 400), O = F.me ? this.lockOn : F.trigger, w = F.gy + (F.bot >= 0 && real ? (Math.random() + Math.random() - 1) * .045 * (1.4 - B$.botSkill) : 0);
    const e = [x, y, z, w, d, O ? O.T.y + 1 : groundAt(x + Math.sin(w) * d, z + Math.cos(w) * d) + .9].map(v => Math.round(v * 1000) / 1000), seed = Math.floor(Math.random() * 1e6); if (real && !burst && !this.auto(G)) Net.cast('q', [F.id, ...e, seed]); this.shoot(F, e, seed, real);
  },
  shoot(F, [x, y, z, w, d, ty], seed, real) {
    const G = F.V.gun, me = F.me, far = Math.hypot(x - truck.x, z - truck.z), sn = Math.sin(w), cs = Math.cos(w); F.shot[0] = 1; F.firedAt[0] = now(); if (F.local && G.kick) { F.T.vx -= sn * G.kick; F.T.vz -= cs * G.kick; } if (!real && far > 280) return;
    const r = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }; seed = seed * 2 + 1; r(); for (let i = 0; i < G.count; i++) this.shot(F, G, x, y, z, w + (G.fan || 0) * (i - (G.count - 1) / 2) + (r() + r() - 1) * G.spread, d, ty, i, r() * TAU, real);
    if (far > 280) return; if (me && G.kick) cam.shake = Math.max(cam.shake, Math.min(.45, G.kick * .08)); const [name, vol, rate] = G.sound; if (G.kind !== 'flame') Sound.play(name, me ? vol : vol * .85, x, z, { rate, reach: 240 }); else if (now() > (F.hissAt || 0)) { F.hissAt = now() + .18; Sound.play(name, vol, x, z, { rate, reach: 160 }); }
    if (G.kind === 'flame') return; const big = G.kind === 'shell' ? 1.3 : G.count > 1 ? .7 : G.damage > 20 ? .7 : .2 + G.size; Fx.add(new THREE.Mesh(G_BALL, flash('#ffe08a')), .05 + big * .04, m => { m.position.set(...this.muzzle(F)); m.scale.setScalar(big * (.8 + Math.random() * .4)); }); if (big > .6) for (let i = 0; i < 8; i++) Dust.puff(x, y, z, sn * 7 + (Math.random() - .5) * 5, 1.5, cs * 7 + (Math.random() - .5) * 5, .5 + big * .4, [.8, .76, .72]);
  },
  shot(F, G, x, y, z, w, d, ty, i, ph, real) {
    const q = { F, G, real, w, w0: w, x, y, z, v: G.speed, vy: (ty - y) / (d / G.speed), aim: d, age: 0, left: G.range, bounce: G.bounce || 0, ph, hit: null, mesh: null, tick: 0, ex: 0, ez: 0 };
    if (G.kind === 'lob') { const l = clamp(d, 14, G.range) + (i - 1) * 3.5, time = .7 + l / 75; q.v = l / time; q.vy = (ty - .7 - y + 13 * time * time) / time; q.left = 1e9; }
    if (G.kind === 'flame') { q.ex = F.T.vx; q.ez = F.T.vz; q.vy *= .5; q.hit = new Set(); }
    else { const c = G.kind === 'rocket' ? FIREWORK[i % 5] : G.color, m = q.mesh = new THREE.Mesh(G.kind === 'bullet' || G.kind === 'rocket' ? SHOT_BOX : G.kind === 'blade' ? SHOT_DISC : SHOT_BALL, SHOT_MAT[c] ??= new THREE.MeshBasicMaterial({ color: c })), s = G.size; q.color = tmpC.set(c).toArray(); m.scale.set(s, s, G.kind === 'bullet' ? 2 + G.speed * .012 : G.kind === 'rocket' ? 1.1 : s); m.position.set(x, y, z); m.rotation.y = w; scene.add(m); }
    this.shots.push(q);
  },
  wipe() { for (const q of this.shots) if (q.mesh) scene.remove(q.mesh); this.shots.length = 0; },
  sparks(x, y, z, n) { for (let i = 0; i < n; i++) Dust.emit(x, y, z, (Math.random() - .5) * 10, 2 + Math.random() * 5, (Math.random() - .5) * 10, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); },
  update(dt) {
    if (Me.live && !Me.dead) this.aimMe(); for (const F of Battle.fighters()) this.step(F, dt); if (!this.shots.length) return;
    const L = Battle.fighters().filter(O => !O.dead && !O.paused && !on(O, 'safe') && O.V); this.shots = this.shots.filter(q => { if (this.fly(q, dt, L)) return true; if (q.mesh) scene.remove(q.mesh); return false; });
  },
  fly(q, dt, L) {                              // moves one shot; false when it is over
    const G = q.G, lob = G.kind === 'lob', flame = G.kind === 'flame'; q.age += dt; if (G.kind === 'rocket') q.w = q.w0 + Math.sin(q.age * 10 + q.ph) * .12; const vx = Math.sin(q.w) * q.v + q.ex, vz = Math.cos(q.w) * q.v + q.ez; let nx = q.x + vx * dt, nz = q.z + vz * dt, end = false, D = null, S = null, u = 1, wall = false;
    if (lob) q.vy -= 26 * dt; q.y += q.vy * dt; q.aim -= q.v * dt; const floor = groundAt(nx, nz), run = Math.hypot(vx, vz) * dt;
    if (lob) { if (q.y < floor + .2) { q.y = floor + .2; end = true; } } else { const rise = floor + .8 - q.y; if (rise > 0) { if (rise > .4 + run * .7) end = true; q.y = floor + .8; q.vy = 0; } else if (q.aim < 0) q.y = Math.max(floor + .8, q.y - 9 * dt); }   // it follows the dunes, but not up a steep slope
    const lx = nx - q.x, lz = nz - q.z, l2 = lx * lx + lz * lz || 1e-6, at = (x, z, r) => { const cx = x - q.x, cz = z - q.z, k = clamp((cx * lx + cz * lz) / l2, 0, 1); return k < u && Math.hypot(cx - lx * k, cz - lz * k) < r ? k : -1; };
    for (const O of L) { if (O === q.F || q.hit?.has(O) || Math.abs(q.y - O.T.y - 1.2) > 3 || Math.abs(O.T.x - q.x) > run + 8 || Math.abs(O.T.z - q.z) > run + 8) continue; for (const o of O.V.hull) { const k = at(O.T.x + Math.sin(O.T.yaw) * o, O.T.z + Math.cos(O.T.yaw) * o, O.V.rad + (flame ? .8 : G.size * .5)); if (k >= 0) { D = O; u = k; } } }
    if (!lob || q.vy < 0) this.solids((q.x + nx) / 2, (q.z + nz) / 2, run / 2 + 6, s => { if (s.top < q.y - .4 || s.t < .25 && G.radius) return; const k = at(s.x, s.z, Math.min(s.r, 4) + G.size * .5); if (k >= 0 && !(q.age < .06 && k === 0)) { S = s; D = null; u = k; } });
    if (/*PIT*/) { wall = true; }
    if (D || S) { nx = q.x + lx * u; nz = q.z + lz * u; } if ((S || wall) && !D) {
      const sn = Math.sin(q.w), cs = Math.cos(q.w); if (S && q.real && !G.radius && S.t < (G.damage > 10 ? 2 : 1) && (G.damage > 10 || Math.random() < .35)) { Smash.burst(S, sn, cs, 9); Net.broke(S.id, sn, cs, 9); }
      let a = S ? nx - S.x : /*PX*/ - nx, b = S ? nz - S.z : /*PZ*/ - nz; const l = Math.hypot(a, b) || 1, n = (sn * a + cs * b) / l; if (q.bounce > 0 && n < -.05) { q.bounce--; a /= l; b /= l; q.w = q.w0 = Math.atan2(sn - 2 * n * a, cs - 2 * n * b); nx = q.x; nz = q.z; this.sparks(nx, q.y, nz, 5); Sound.play('clank', .4, nx, nz, { rate: 1.5, reach: 120 }); } else end = true;   // saw blades bounce off
    }
    q.x = nx; q.z = nz; if ((q.left -= q.v * dt) <= 0) end = true; const near = Math.hypot(nx - truck.x, nz - truck.z) < 260, out = q.left <= 0;
    if (flame) { const k = 1 - q.left / G.range, c = Math.random(); if (near) Dust.emit(nx, q.y, nz, vx * .5, 1 + Math.random() * 2, vz * .5, { life: .16 + k * .22, size: .5 + k * 1.6, grow: 2.2, alpha: .95 - k * .4, gravity: 0, drag: 1, color: c < .3 ? [1, .9, .45] : c < .7 ? [1, .6, .15] : [.95, .3, .08] }); if (D) { q.hit.add(D); this.score(q, D, G.damage, 0, 0); } return !end; }
    q.mesh.position.set(nx, q.y, nz); q.mesh.rotation.y = G.kind === 'blade' ? q.age * 30 : q.w; if (near && (q.tick += dt * 45) > 1 && (G.radius || G.kind === 'shell')) { q.tick = 0; if (G.kind === 'rocket') Dust.emit(nx, q.y, nz, 0, .5, 0, { life: .45, size: .45, grow: -.5, alpha: 1, gravity: 2, drag: 1, color: q.color }); else Dust.puff(nx, q.y, nz, 0, .4, 0, .5, [.8, .76, .72]); }
    if (!D && !end) return true;
    if (G.radius) {                            // it blows up: most damage in the middle
      Battle.blast(nx, nz, G.radius, 0, q.F.id, '', Math.max(groundAt(nx, nz), q.y - 1)); if (q.real) for (const O of L) { if (O === q.F || O.dead || Math.abs(O.T.y - q.y) > G.radius + 2) continue; let d = 1e9; for (const o of O.V.hull) d = Math.min(d, Math.hypot(O.T.x + Math.sin(O.T.yaw) * o - nx, O.T.z + Math.cos(O.T.yaw) * o - nz) - O.V.rad); d = Math.max(0, d) / G.radius; if (d >= 1) continue; const x = O.T.x - nx, z = O.T.z - nz, l = Math.hypot(x, z) || 1; this.score(q, O, G.damage * (1 - .6 * d), x / l * (1 - .6 * d), z / l * (1 - .6 * d)); }
    } else if (D) { this.sparks(nx, q.y, nz, G.damage > 10 ? 9 : 2); this.score(q, D, G.damage, Math.sin(q.w), Math.cos(q.w)); if (q.F.me) Sound.play('clank', G.damage > 10 ? .5 : .14, undefined, 0, { rate: 1.25 }); }
    else if (near && (!out || Math.random() < .5)) Dust.puff(nx, q.y, nz, 0, 2, 0, .45); return false;
  },
  // --- hits are collected for a moment and then sent to whoever owns the car that was hit ---
  score(q, O, d, x, z) { if (!q.real) return; const F = q.F, p = q.G.push * Math.min(1.5, 3 / O.V.weight), h = (F.hits ??= {})[O.id] ??= [0, 0, 0]; h[0] += d * (F.bot >= 0 ? G$.botDamage : 1); h[1] += x * p; h[2] += z * p; if (F.me) this.hitAt = now(); },
  damage(F, O, h) { if (!O || O.dead) return; if (O.local) this.take(O, F, ...h); else Net.cast('f', [O.id, F.id, ...h.map(v => Math.round(v * 10) / 10)]); },
  take(O, F, d, x, z) { if (!on(O, 'safe') && !on(O, 'shield')) { O.T.vx += x; O.T.vz += z; const p = Math.hypot(x, z); if (p > 1) O.T.yawRate += (Math.random() - .5) * Math.min(p, 6) * .5; } Battle.hurt(O, d, F.id, d > 10 ? 'rocket' : 'gun'); },
  onHit(p, d) { if (!Array.isArray(d)) return; const O = Battle.byId(d[0]), F = Battle.byId(d[1]), G = F?.V?.gun, n = num(d[2], 0, 999), x = num(d[3], -40, 40), z = num(d[4], -40, 40); if (O && O.local && G && n && x !== null && z !== null && (F === p || (isBot(d[1]) && !F.local && p.id === Battle.host)) && Math.hypot(O.T.x - F.T.x, O.T.z - F.T.z) < 280) this.take(O, F, Math.min(n, 1.4 * G.damage * Math.max(G.count * G.burst, G.rate * .4)), x, z); },
  onShot(p, d) { if (!Array.isArray(d) || d.length < 8) return; const F = Battle.byId(d[0]), R = HALF * 2, e = [num(d[1], -R, R), num(d[2], -50, 200), num(d[3], -R, R), num(d[4], -7, 7), num(d[5], 1, 400), num(d[6], -50, 200)], s = num(d[7], 0, 1e6), G = F?.V?.gun; if (!G || F.local || s === null || e.includes(null) || !(F === p || (isBot(d[0]) && p.id === Battle.host)) || game.mode !== 'play' || this.shots.length > 400) return; F.gy = e[3]; this.shoot(F, e, Math.floor(s), false); for (let b = 1; b < G.burst; b++) F.queue.push(now() + b * .06); },
  // --- computer drivers: they aim ahead, and only shoot at what their gun can reach ---
  bot(b, dt) {
    const m = b.mind, T = b.T, G = b.V.gun, reach = Math.min(G.range * .92, 110); b.trigger = null; if ((m.look = (m.look || 0) - dt) < 0) { m.look = .4 + Math.random() * .4; const L = Battle.fighters().filter(O => O !== b && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe')).map(O => [Math.hypot(O.T.x - T.x, O.T.z - T.z), O]).filter(q => q[0] < Math.max(reach, 50)).sort((p, q) => p[0] - q[0]); m.foe = L[0]?.[1] || null; }
    const O = m.foe; if (!O || O.dead || b.blind) { b.aimYaw = (b.aimYaw ?? T.yaw) + wrapPi(T.yaw - (b.aimYaw ?? T.yaw)) * damp(3, dt); return; }
    const [x, z] = this.lead(b, O), w = Math.atan2(x - T.x, z - T.z), e = wrapPi(w - (b.aimYaw ?? T.yaw)); b.aimYaw = wrapPi((b.aimYaw ?? T.yaw) + clamp(e, -2.6 * dt, 2.6 * dt)); b.aimD = Math.hypot(x - T.x, z - T.z);
    if ((m.burst = (m.burst ?? 1) - dt) < -1.1) m.burst = .7 + Math.random() * 1.1 * B$.botSkill; if ((m.burst > 0 || !this.auto(G)) && Math.abs(e) < .14 && Math.abs(wrapPi(b.aimYaw - (b.gy ?? 9))) < .12 && b.aimD < reach && !(G.kind === 'lob' && b.aimD < 13)) b.trigger = O;
  },
};
const SHOT_MAT = {}, SHOT_BOX = new THREE.BoxGeometry(1, 1, 1), SHOT_BALL = new THREE.IcosahedronGeometry(1, 1), SHOT_DISC = new THREE.CylinderGeometry(1, 1, .14, 9), FIREWORK = ['#ff5a3c', '#ffc23e', '#4fd0c4', '#fff3d6', '#6ea8ff'];
