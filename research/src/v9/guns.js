/* ---- guns: a minigun and a missile launcher on every roof. Whoever shoots decides what was hit ---- */
const GUNS = ['minigun', 'launcher'], G$ = CONFIG.guns, GUN_ICON = ['M2 9h11v2h9v1.500h-9v1h9V15h-9v2H9l-1 4H4l1-4H2z', 'M2 7h13v9H2zM17 7.500l5 1.700-5 1.700zM17 12l5 1.700-5 1.700zM5 17h4l1 4H6z'].map(d => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 30 30"><circle cx="12" cy="12" r="15" fill="#4a4048"/><path fill="#fff5e1" d="${d}"/></svg>`));
const Guns = {
  mouse: [0, 0], seen: false, down: false, lockOn: null, rockets: [], hitAt: -9, V: new V3(),
  get spec() { return G$[GUNS[Me.gun]]; },
  // --- where the player points: the ground under the mouse, or the car close to it ---
  aimMe() {
    const T = truck, touch = document.body.classList.contains('touch') && !this.seen, foes = Battle.fighters().filter(O => O !== Me && !O.dead && !O.paused && !on(O, 'invis')); let O = null, bd = 1e9;
    if (touch || !this.seen) { for (const F of foes) { const d = Math.hypot(F.T.x - T.x, F.T.z - T.z); if (touch && d < 85 && d < bd) { bd = d; O = F; } } this.lockOn = O; const [x, z] = O ? this.lead(Me, O) : [T.x + Math.sin(T.yaw) * 60, T.z + Math.cos(T.yaw) * 60]; this.point(Me, x, z); return; }
    const w = innerWidth, h = innerHeight, [mx, my] = this.mouse, V = this.V; for (const F of foes) { V.set(F.T.x, F.T.y + 1, F.T.z).project(camera); if (V.z > 1) continue; const d = Math.hypot((V.x + 1) / 2 * w - mx, (1 - V.y) / 2 * h - my); if (d < 46 && d < bd) { bd = d; O = F; } } this.lockOn = O; if (O) { this.point(Me, ...this.lead(Me, O)); return; }
    V.set(mx / w * 2 - 1, 1 - my / h * 2, .5).unproject(camera).sub(camera.position).normalize(); const c = camera.position; let s = 200; if (V.y < -.015) { let y = T.y; for (let i = 0; i < 7; i++) { s = clamp((y - c.y) / V.y, 1, 320); y = groundAt(c.x + V.x * s, c.z + V.z * s); } } this.point(Me, c.x + V.x * s, c.z + V.z * s);
  },
  lead(F, O) { const g = G$[GUNS[F.gun]]; if (!F.gun) return [O.T.x, O.T.z]; const t = Math.hypot(O.T.x - F.T.x, O.T.z - F.T.z) / g.speed; return [O.T.x + O.T.vx * t, O.T.z + O.T.vz * t]; },
  point(F, x, z) { F.aimYaw = Math.atan2(x - F.T.x, z - F.T.z); F.aimD = Math.hypot(x - F.T.x, z - F.T.z); },
  behind() { return Math.abs(wrapPi((Me.aimYaw || 0) - truck.yaw)) > Math.PI / 2 ? -1 : 1; },
  swap(i) { if (Me.dead || i === Me.gun) return; Me.gun = i ?? 1 - Me.gun; Me.nextShot = Math.max(Me.nextShot || 0, now() + .15); toast(Me.gun ? 'Missile launcher' : 'Minigun'); Sound.blip('square', 300, 620, .07, .12); Hud.t = 0; },
  power(i) { if (!Me.slots[i]) { toast('Nothing in slot ' + (i + 1)); return; } Me.sel = i; const k = Me.slots[i], touch = document.body.classList.contains('touch') && !this.seen; Battle.use(Me, touch ? (k === DRUM || k === CLOUD || k === MUSH ? -1 : 1) : this.behind()); },
  // --- one car, every frame ---
  step(F, dt) {
    const t = now(), g = G$[GUNS[F.gun]], me = F.me; F.shot = (F.shot || 0) * Math.exp(-14 * dt);
    if (F.local) {
      for (let i = 0; i < 2; i++) { const q = G$[GUNS[i]]; if (F.lock[i]) { if (F.lock[i] <= t) { F.lock[i] = 0; F.heat[i] = 0; if (me) { Sound.blip('triangle', 500, 900, .12, .15); Hud.t = 0; } } } else if (t - (F.firedAt[i] ?? -9) > G$.coolDelay) F.heat[i] = Math.max(0, F.heat[i] - dt / G$.coolSeconds); }
      const want = me ? (this.down || held.has('tFire')) && !BigMap.open && game.mode === 'play' : F.trigger; F.firing = !!want && !F.dead && !F.lock[F.gun] && !on(F, 'jam') && M.ph !== 'end';
      if (F.firing) { if ((F.nextShot || 0) < t - dt * 2) F.nextShot = t; for (let n = 0; n < 4 && F.nextShot <= t && !F.lock[F.gun]; n++) { F.nextShot += 1 / g.rate; F.firedAt[F.gun] = t; F.fx.safe = 0; F.fx.invis = 0; F.gun ? this.launch(F) : this.bullet(F, true); if ((F.heat[F.gun] += 1 / g.shots) > .9999) { F.heat[F.gun] = 1; F.lock[F.gun] = t + g.cooldown; F.firing = false; if (me) { toast(F.gun ? 'Reloading missiles' : 'Minigun overheated'); Sound.blip('sawtooth', 420, 90, .5, .14); } } } }
      else if (me && (this.down || held.has('tFire')) && F.lock[F.gun] && !(this.clicked > t)) { this.clicked = t + .3; Sound.blip('square', 170, 120, .05, .08); }
      if (F.hits && t > (F.flushAt || 0)) { F.flushAt = t + .28; for (const id in F.hits) this.damage(F, this_(id), F.hits[id], 0); F.hits = null; }
    } else if (F.firing && !F.gun && !F.dead) { F.nextShot = Math.max(F.nextShot || 0, t - .1); while (F.nextShot <= t) { F.nextShot += 1 / g.rate; this.bullet(F, false); } }
    const R = me ? rig : F.rig; if (!R || !R.turret) return; const want = F.aimYaw === undefined ? 0 : wrapPi(F.aimYaw - F.T.yaw); F.turn = (F.turn || 0) + wrapPi(want - (F.turn || 0)) * damp(me ? 40 : 16, dt); R.turret.rotation.y = F.turn;
    F.spin = lerp(F.spin || 0, F.firing && !F.gun ? 34 : 0, damp(F.firing ? 9 : 2.5, dt)); R.barrels.rotation.z += F.spin * dt; R.turret.position.z = R.turretZ; R.arms[0].position.z = -.12 * (F.gun ? 0 : F.shot); R.arms[1].position.z = -.45 * (F.gun ? F.shot : 0);
    if (!F.gun && F.heat[0] > .75 && Math.random() < dt * 30 || F.lock[0] && Math.random() < dt * 20) { const m = this.muzzle(F, 0); Dust.puff(m[0], m[1], m[2], 0, 2.4, 0, .45, [.85, .83, .8]); }
  },
  muzzle(F, i) { const R = F.me ? rig : F.rig, y = F.T.y + (R?.turretY || 2) + .5, a = F.aimYaw || 0, s = Math.sin(a), c = Math.cos(a), side = i ? -.5 : .46, z = R?.turretZ || 0; return [F.T.x + Math.sin(F.T.yaw) * z + s * 1.7 + c * side, y, F.T.z + Math.cos(F.T.yaw) * z + c * 1.7 - s * side]; },
  solids(x, z, fn) { const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = loaded.get(ckey(cx + i, cz + j)); if (c) for (const s of c.solids) fn(s); } },
  bullet(F, real) {
    const g = G$.minigun, m = this.muzzle(F, 0), near = clamp(1 - Math.hypot(m[0] - truck.x, m[2] - truck.z) / 170, 0, 1); if (!real && !near) return; F.shot = 1;
    const lock = F.me ? this.lockOn : F.trigger, a = Math.atan2(F.T.x + Math.sin(F.aimYaw) * Math.max(F.aimD || 60, 14) - m[0], F.T.z + Math.cos(F.aimYaw) * Math.max(F.aimD || 60, 14) - m[2]) + (Math.random() + Math.random() - 1) * (F.bot >= 0 ? g.spread * 3 : lock ? g.spread * .7 : g.spread), sn = Math.sin(a), cs = Math.cos(a); let end = g.range, hit = null, prop = null;
    for (const O of Battle.fighters()) { if (O === F || O.dead || O.paused) continue; const dx = O.T.x - m[0], dz = O.T.z - m[2]; if (dx * sn + dz * cs < -4 || Math.hypot(dx, dz) > end + 5) continue; for (const o of O.V.hull) { const x = dx + Math.sin(O.T.yaw) * o, z = dz + Math.cos(O.T.yaw) * o, l = x * sn + z * cs; if (l > 0 && l < end && Math.abs(x * cs - z * sn) < O.V.rad + .3) { end = l; hit = O; } } }
    const ty = hit ? hit.T.y + 1 : null; for (let i = 1; i <= 8; i++) { const l = end * i / 9, y = groundAt(m[0] + sn * l, m[2] + cs * l), line = ty === null ? m[1] : lerp(m[1], ty, i / 9); if (y > line + .4) { end = l; hit = null; break; } }
    if (real) this.solids(m[0] + sn * end / 2, m[2] + cs * end / 2, s => { const dx = s.x - m[0], dz = s.z - m[2], l = dx * sn + dz * cs; if (l > 1.5 && l < end && Math.abs(dx * cs - dz * sn) < Math.min(s.r, 3) && s.top > m[1] - 1.8) { end = l; prop = s; hit = null; } });
    const ex = m[0] + sn * end, ez = m[2] + cs * end, ey = hit ? hit.T.y + 1 : Math.max(groundAt(ex, ez) + .1, prop ? m[1] - .6 : end < g.range ? 0 : m[1] - 1);
    if (real) { if (hit) { (F.hits ??= {})[hit.id] = (F.hits?.[hit.id] || 0) + g.damage * (F.bot >= 0 ? G$.botDamage : 1); if (F.me) this.hitAt = now(); } else if (prop && prop.t < g.breaks) { if (Math.random() < .35) { Smash.burst(prop, sn, cs, 9); Net.broke(prop.id, sn, cs, 9); } } }
    if (!near) return; const L = Math.hypot(ex - m[0], ez - m[2]), len = Math.min(12, L * .6); Fx.add(new THREE.Mesh(G_LINE, flash(F.me ? '#fff0a8' : '#ffc46b')), .05 + L / 520, (q, k) => { const p = clamp(k * (L - len) / L, 0, 1); q.position.set(lerp(m[0], ex, p), lerp(m[1], ey, p), lerp(m[2], ez, p)); q.lookAt(ex, ey, ez); q.scale.set(1.5, 1.5, len); });
    Fx.add(new THREE.Mesh(G_BALL, flash('#ffe08a')), .045, q => { q.position.set(...this.muzzle(F, 0)); q.scale.setScalar(.28 + Math.random() * .2); }); if (hit || prop) { for (let i = 0; i < 2; i++) Dust.emit(ex, ey, ez, (Math.random() - .5) * 9 - sn * 4, 3 + Math.random() * 4, (Math.random() - .5) * 9 - cs * 4, { life: .28, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); } else if (Math.random() < .5) Dust.puff(ex, ey, ez, 0, 3, 0, .5, DUST);
    if (t_(this, near)) Sound.blip('square', 190 + Math.random() * 40, 60, .045, (F.me ? .09 : .06) * near);
  },
  launch(F) { const m = this.muzzle(F, 1), q = v => Math.round(v * 100) / 100, e = [F.id, ...m.map(q), q(F.aimYaw), Math.round(clamp((F.me && !this.lockOn ? Math.max(F.aimD, 14) : G$.launcher.range), 10, G$.launcher.range))]; Net.cast('q', e); this.rocket(F, e); },
  rocket(F, e) { const [, x, y, z, w, d] = e, g = Battle.model('rocket'), near = clamp(1 - Math.hypot(x - truck.x, z - truck.z) / 190, 0, 1); g.scale.setScalar(.8); F.shot = 1; this.rockets.push({ F, x, y, z, w, left: d, g, tick: 0 }); for (let i = 0; i < 5; i++) Dust.puff(x - Math.sin(w) * 2.4, y, z - Math.cos(w) * 2.4, -Math.sin(w) * 6 + (Math.random() - .5) * 3, 1, -Math.cos(w) * 6 + (Math.random() - .5) * 3, .9, [.8, .76, .72]); if (F.me) cam.shake = Math.max(cam.shake, .16); Sound.blip('sawtooth', 620, 90, .32, .2 * near); },
  update(dt) {
    if (Me.live && !Me.dead) this.aimMe(); for (const F of Battle.fighters()) this.step(F, dt); const g = G$.launcher;
    this.rockets = this.rockets.filter(r => {
      const v = Math.min(g.speed * dt, r.left), sn = Math.sin(r.w), cs = Math.cos(r.w), n = Math.max(1, Math.ceil(v / 1.5)); let hit = r.left <= v + .01;
      for (let i = 0; i < n && !hit; i++) { r.x += sn * v / n; r.z += cs * v / n; r.left -= v / n; const y = groundAt(r.x, r.z) + 1.1; r.y = r.y > y ? Math.max(y, r.y - 9 * dt / n) : y; for (const O of Battle.fighters()) if (O !== r.F && !O.dead && !O.paused && Math.abs(O.T.y + 1 - r.y) < 3.5) for (const o of O.V.hull) if (Math.hypot(O.T.x + Math.sin(O.T.yaw) * o - r.x, O.T.z + Math.cos(O.T.yaw) * o - r.z) < O.V.rad + .7) hit = true; }
      if (!hit) this.solids(r.x, r.z, s => { if (s.t > .25 && s.top > r.y - .4 && Math.hypot(s.x - r.x, s.z - r.z) < Math.min(s.r, 4) + .3) hit = true; });
      r.g.position.set(r.x, r.y, r.z); r.g.rotation.y = r.w; if ((r.tick += dt * 50) > 1) { r.tick = 0; Dust.puff(r.x, r.y, r.z, 0, .5, 0, .6, [.8, .76, .72]); } if (!hit) return true;
      Battle.gone(r); Battle.blast(r.x, r.z, g.radius, 0, r.F.id, '', r.y - 1); const F = r.F; if (F.local) for (const O of Battle.fighters()) { if (O === F || O.dead) continue; const d = Math.max(0, Math.hypot(O.T.x - r.x, O.T.z - r.z) - O.V.rad - Math.abs(O.V.hull[0]) * .5); if (d < g.radius) { if (F.me) this.hitAt = now(); this.damage(F, O, g.damage * (1 - .6 * d / g.radius) * (F.bot >= 0 ? G$.botDamage : 1), 1); } } return false;
    });
  },
  damage(F, O, d, i) { if (!O || O.dead) return; if (O.local) this.take(O, F, d, i); else Net.cast('f', [O.id, F.id, Math.round(d * 10) / 10, i]); },
  take(O, F, d, i) { if (i && !on(O, 'safe') && !on(O, 'shield')) { const x = O.T.x - F.T.x, z = O.T.z - F.T.z, l = Math.hypot(x, z) || 1; O.T.vx += x / l * 3; O.T.vz += z / l * 3; O.T.yawRate += (Math.random() - .5) * 1.6; } Battle.hurt(O, d, F.id, i ? 'rocket' : 'gun'); },
  onHit(p, d) { if (!Array.isArray(d)) return; const O = Battle.byId(d[0]), F = Battle.byId(d[1]), i = d[3] ? 1 : 0, n = num(d[2], 0, i ? G$.launcher.damage : G$.minigun.damage * G$.minigun.rate * .7); if (O && O.local && F && n && (F === p || (isBot(d[1]) && !F.local && p.id === Battle.host)) && Math.hypot(O.T.x - F.T.x, O.T.z - F.T.z) < 200) this.take(O, F, n, i); },
  onRocket(p, d) { if (!Array.isArray(d) || d.length < 6) return; const F = Battle.byId(d[0]), R = HALF * 2, e = [d[0], num(d[1], -R, R), num(d[2], -50, 200), num(d[3], -R, R), num(d[4], -7, 7), num(d[5], 1, 300)]; if (!F || F.local || e.includes(null) || !(F === p || (isBot(d[0]) && p.id === Battle.host)) || game.mode !== 'play') return; this.rocket(F, e); },
  // --- computer drivers: short bursts at whoever is near, the flag carrier first ---
  bot(b, dt) {
    const m = b.mind, T = b.T; b.trigger = null; if ((m.look = (m.look || 0) - dt) < 0) { m.look = .4 + Math.random() * .4; const L = Battle.fighters().filter(O => O !== b && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe')).map(O => [Math.hypot(O.T.x - T.x, O.T.z - T.z) * (O.id === M.c ? .5 : 1), O]).filter(q => q[0] < 72).sort((p, q) => p[0] - q[0]); m.foe = L[0]?.[1] || null; }
    const O = m.foe; if (!O || O.dead || b.blind) { b.aimYaw = (b.aimYaw ?? T.yaw) + wrapPi(T.yaw - (b.aimYaw ?? T.yaw)) * damp(3, dt); return; }
    const [x, z] = this.lead(b, O), w = Math.atan2(x - T.x, z - T.z), e = wrapPi(w - (b.aimYaw ?? T.yaw)); b.aimYaw = wrapPi((b.aimYaw ?? T.yaw) + clamp(e, -2.6 * dt, 2.6 * dt)); b.aimD = Math.hypot(x - T.x, z - T.z);
    if ((m.burst = (m.burst ?? 1) - dt) < -1.1) { m.burst = .7 + Math.random() * 1.1 * B$.botSkill; b.gun = Math.random() < .3 && b.aimD > 16 && !b.lock[1] ? 1 : 0; } if (m.burst > 0 && Math.abs(e) < .14) b.trigger = O;
  },
};
const this_ = id => Battle.byId(id), t_ = (o, near) => { const t = performance.now(); if (near < .1 || t - (o.beep || 0) < 38) return false; o.beep = t; return true; };
