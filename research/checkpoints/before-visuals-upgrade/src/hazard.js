/* ---- canisters that stick, burning oil on the ground and cars on fire ----
   The browser of whoever shoots says where a canister sticks and where oil lands. What it does to a car is worked out by the browser that owns the car,
   so a canister you shook off in time never hurts you */
const G_CAN = new THREE.CylinderGeometry(.5, .5, 1.7, 10), M_EDGE = flash('#e2301c', { opacity: .85 }), M_FIRE = flash('#ff7a1c', { opacity: .9 }), M_OIL = flash('#2a1a12', { opacity: .75, polygonOffset: true, polygonOffsetFactor: -3 });
const G_ROCKET = (() => { const b = new Builder(); b.cyl(1, 1, 5, 10, '#efe2c6', { r: FWD, ink: false }).cyl(.05, 1, 2, 10, '#c8321f', { p: [0, 0, 3.5], r: FWD, ink: false }).cyl(1.05, 1.05, .6, 10, '#c8321f', { p: [0, 0, 1], r: FWD, ink: false }); for (const r of [.78, .78 + Math.PI / 2]) b.box(4.4, .25, 1.4, '#8f2a18', { p: [0, 0, -2], r: [0, 0, r], ink: false }); return b.build(); })(), M_ROCKET = new THREE.MeshBasicMaterial({ vertexColors: true });
function hoop(seg) {                           // a thin ring that follows the ground; shape(x, z, R) places it
  const n = seg + 1, pos = new Float32Array(n * 6), ix = [], g = new THREE.BufferGeometry(); for (let i = 0; i < seg; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix);
  g.shape = (x, z, R) => { for (let i = 0; i < n; i++) { const a = i / seg * TAU, s = Math.sin(a) * R, c = Math.cos(a) * R, y = groundAt(x + s, z + c) + .18; pos.set([s, y, c, s * .96, y, c * .96], i * 6); } g.attributes.position.needsUpdate = true; }; return g;
}
const spark = (x, y, z, s) => { const c = Math.random(); Dust.emit(x, y, z, (Math.random() - .5) * 1.5, 2 + Math.random() * 3, (Math.random() - .5) * 1.5, { life: .3 + Math.random() * .25, size: s, grow: -.6, alpha: .95, gravity: -2, drag: 1, color: c < .3 ? [1, .9, .45] : c < .7 ? [1, .6, .15] : [.95, .3, .08] }); };   // one small flame
const Hazard = {
  cans: [], fires: [], spare: { hoop: [], oil: [] },
  part(n) { const m = this.spare[n].pop() || new THREE.Mesh(n === 'oil' ? drape(1, 18, 2) : hoop(48), M_FIRE); m.frustumCulled = false; m.visible = true; m.renderOrder = 1; scene.add(m); return m; },
  free(n, m) { scene.remove(m); this.spare[n].push(m); },
  wipe() { for (const c of this.cans) this.lose(c); for (const f of this.fires) this.out(f); this.cans.length = this.fires.length = 0; },
  lose(c) { scene.remove(c.m); this.free('hoop', c.ring); }, out(f) { this.free('oil', f.oil); this.free('hoop', f.edge); },
  share(F) { return F.bot >= 0 ? G$.botDamage : 1; },
  // --- canisters: on a car they ride along, on the ground they wait. O: the car it sticks to, a, b, c: the place on the car, or in the world ---
  stick(F, O, a, b, c) {
    if (this.cans.length > 60) return; const G = F.V.gun, m = new THREE.Mesh(G_CAN, shotMat(G.color)), q = { F, G, O, free: !O, l: a, up: b, f: c, x: O ? O.T.x : a, y: O ? O.T.y : b, z: O ? O.T.z : c, vx: 0, vy: 0, vz: 0, at: now() + (O ? G.fuseCar : G.fuse), beep: 0, m, ring: this.part('hoop'), rx: 1e9, rz: 0 }; q.ring.material = M_EDGE; m.scale.setScalar(G.size); scene.add(m); this.cans.push(q); Sound.play('clank', .5, q.x, q.z, { rate: .8, reach: 200 });
  },
  land(q, D, x, y, z) {                        // your canister, or one of a computer driver, has come down
    const r = v => Math.round(v * 100) / 100, e = D ? (() => { const p = inCar(D.T, x, y, z), R = D.V.box.rect; return [clamp(p[0], -R[2], R[2]), clamp(p[1], .6, D.V.box.top + .1), clamp(p[2], R[0], R[1])]; })() : [x, y, z]; Net.cast('c', [q.F.id, D ? D.id : '', ...e.map(r)]); this.stick(q.F, D, ...e);
  },
  onStick(p, d) { if (!Array.isArray(d)) return; const F = this.who(p, d[0]), R = HALF * 2, e = [num(d[2], -R, R), num(d[3], -50, 200), num(d[4], -R, R)], O = typeof d[1] === 'string' && d[1] ? Battle.byId(d[1]) : null; if (F && F.V.gun.kind === 'can' && !e.includes(null) && !(d[1] && !O)) this.stick(F, O, ...e); },
  who(p, id) { const F = typeof id === 'string' && Battle.byId(id); return F && !F.local && F.V && game.mode === 'play' && (F === p || isBot(id) && p.id === Battle.host) ? F : null; },
  shake(O, side) {                             // a roll or a shove throws every canister off, to the other side. It still bursts, just not on you
    let n = 0; for (const c of this.cans) if (c.O === O) { const sn = Math.sin(O.T.yaw), cs = Math.cos(O.T.yaw); c.O = null; c.free = true; c.vx = O.T.vx * .3 - cs * side * 13; c.vz = O.T.vz * .3 + sn * side * 13; c.vy = 6; c.at = Math.max(c.at, now() + .45); n++; } return n;
  },
  onShake(p, d) { const O = Array.isArray(d) && this.who(p, d[0]); if (O) this.shake(O, d[1] === -1 ? -1 : 1); },
  burst(c) {
    const G = c.G, R = G.radius; Battle.blast(c.x, c.z, R, 0, c.F.id, '', Math.max(groundAt(c.x, c.z), c.y - 1));
    for (const O of Battle.locals()) { if (O === c.F || on(O, 'safe')) continue; const d = farFrom(O, c.x, c.y, c.z) / R; if (d >= 1) continue; const x = O.T.x - c.x, z = O.T.z - c.z, l = Math.hypot(x, z) || 1, k = 1 - .6 * d; Guns.take(O, c.F, G.damage * k * this.share(c.F), x / l * G.push * k * Math.min(1.5, 3 / O.V.weight), z / l * G.push * k * Math.min(1.5, 3 / O.V.weight)); }
  },
  // --- burning oil. New oil on an old puddle only keeps it burning ---
  pour(F, x, z, tell) {
    const G = F.V.gun, t = now(); let f = this.fires.find(f => f.F === F && Math.hypot(f.x - x, f.z - z) < G.pool * .7); if (f) f.to = t + G.poolFor; else { if (this.fires.length > 70) this.out(this.fires.shift()); f = { F, G, x, z, to: t + G.poolFor, tick: 0, told: -9, oil: this.part('oil'), edge: this.part('hoop') }; f.oil.material = M_OIL; f.edge.material = M_FIRE; f.oil.geometry.shape(x, z, .15, G.pool); f.oil.position.set(x, 0, z); f.edge.geometry.shape(x, z, G.pool); f.edge.position.set(x, 0, z); this.fires.push(f); }
    if (tell && t - f.told > 1.5) { f.told = t; Net.cast('o', [F.id, Math.round(x * 100) / 100, Math.round(z * 100) / 100]); }
  },
  onPour(p, d) { if (!Array.isArray(d)) return; const F = this.who(p, d[0]), x = num(d[1], -HALF * 2, HALF * 2), z = num(d[2], -HALF * 2, HALF * 2); if (F && F.V.gun.kind === 'oil' && x !== null && z !== null) this.pour(F, x, z); },
  ignite(O, F, sec) { const to = now() + sec; if (O.fx.burn > to) return; O.fx.burn = to; O.burnBy = F; if (!O.burnNext) O.burnNext = now() + .5; },
  update(dt) {
    const t = now(), L = Battle.locals();
    this.cans = this.cans.filter(c => {
      if (c.O && (c.O.dead || !c.O.live)) { c.O = null; c.free = true; }
      if (c.O) { const T = c.O.T, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); c.x = T.x + sn * c.f + cs * c.l; c.z = T.z + cs * c.f - sn * c.l; c.y = T.y + c.up; }
      else { c.vy -= 26 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; if (Pit.on) { const a = c.x - PIT.X, b = c.z - PIT.Z, d = Math.hypot(a, b); if (d > PIT.R - 1 && d < PIT.R + 12) { c.x = PIT.X + a / d * (PIT.R - 1); c.z = PIT.Z + b / d * (PIT.R - 1); } } const g = groundAt(c.x, c.z) + .35; if (c.y < g) { c.y = g; c.vx = c.vy = c.vz = 0; } }
      const left = c.at - t, blink = Math.sin(t * (left < .7 ? 45 : 20)) > 0; if (left <= 0) { this.lose(c); this.burst(c); return false; }
      const far = Math.hypot(c.x - truck.x, c.z - truck.z), show = far < 280; c.m.visible = show; c.ring.visible = show && (left < 1.2 || blink); if (!show) return true; c.m.position.set(c.x, c.y, c.z); c.m.material = shotMat(blink ? '#fff3c4' : c.G.color); if (Math.hypot(c.x - c.rx, c.z - c.rz) > .15) { c.rx = c.x; c.rz = c.z; c.ring.geometry.shape(c.x, c.z, c.G.radius); c.ring.position.set(c.x, 0, c.z); }
      if (t > c.beep) { c.beep = t + (left < .7 ? .1 : .28); const near = c.O === Me ? 1 : clamp(1 - far / 70, 0, 1); if (near) Sound.blip('square', 1150, 1150, .04, .12 * near); } return true;
    });
    this.fires = this.fires.filter(f => {
      if (t > f.to) { this.out(f); return false; } const r = f.G.pool, show = Math.hypot(f.x - truck.x, f.z - truck.z) < 220; f.oil.visible = f.edge.visible = show; if (show && (f.tick += dt * 34) > 1) { f.tick = 0; const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r * .85, x = f.x + Math.sin(a) * d, z = f.z + Math.cos(a) * d; spark(x, groundAt(x, z) + .3, z, 1.5 + Math.random()); }
      for (const O of L) if (O !== f.F && !O.dead && !on(O, 'safe') && Math.abs(O.T.x - f.x) < 12 && Math.abs(O.T.z - f.z) < 12 && O.T.y < groundAt(O.T.x, O.T.z) + 1 && overCar(O, f.x, f.z) < r - .3) this.ignite(O, f.F, 1); return true;
    });
    for (const O of L) { if (!on(O, 'burn')) { O.burnNext = 0; continue; } const G = O.burnBy?.V?.gun; if (G?.burn && t >= O.burnNext) { O.burnNext += .5; Battle.hurt(O, G.burn * .5 * this.share(O.burnBy), O.burnBy.id, 'gun'); } }
    for (const O of Battle.fighters()) if (!O.dead && on(O, 'burn') && Math.random() < dt * 22 && Math.hypot(O.T.x - truck.x, O.T.z - truck.z) < 220) spark(O.T.x + (Math.random() - .5) * 2, O.T.y + 1.2 + Math.random(), O.T.z + (Math.random() - .5) * 2, 1.1);
  },
};
/* ---- what your shots did, also when the car is out of sight: a cross and the damage at the pointer. The arrow at the edge of the screen is the car's own label ---- */
const Mark = {
  sum: 0, at: -9, dead: false, shield: false, beep: 0,
  hit(F, d, dead, shield) {
    const t = now(); if (F && !dead) { F.lost = t - (F.lostAt ?? -9) < 1.2 ? F.lost + d : d; } if (F) F.lostAt = t; if (this.dead && !dead && t - this.at < .9) return; this.sum = t - this.at < .8 && !this.dead ? this.sum + d : d; this.at = t; this.dead = dead; this.shield = shield; if (t < this.beep && !dead) return; this.beep = t + .09;
    if (dead) { Sound.blip('square', 520, 520, .09, .16); Sound.blip('square', 780, 780, .16, .16, .09); } else { const k = clamp(d / 40, 0, 1); Sound.blip('square', 1500 - k * 700, 1100 - k * 600, .045 + k * .05, .07 + k * .09); }
  },
  draw() {
    const e = $('mark'), age = now() - this.at, life = this.dead ? 1.3 : .8, show = age < life && game.mode === 'play' && !BigMap.open; if (e.hidden === show) e.hidden = !show; if (!show) return; const [x, y] = Guns.seen ? Guns.mouse : [innerWidth / 2, innerHeight * .4], big = (this.dead ? 1.5 : 1) * (1 + .45 * Math.max(0, 1 - age / .12));
    e.className = this.dead ? 'dead' : this.shield ? 'shield' : ''; e.style.opacity = clamp((life - age) / .3, 0, 1); e.style.transform = `translate(${x}px, ${y}px)`; e.firstChild.style.transform = `translate(-50%, -50%) scale(${big.toFixed(2)})`; setText(e.lastChild, this.dead ? 'Wrecked' : '-' + Math.max(1, Math.round(this.sum)));
  },
};

