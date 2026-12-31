const Pick = {                                 // every power-up is a box. It comes down on a parachute, and can be shot to pieces on the way or on the ground
  pool: [], t: 0, down: [],
  init() {
    const b = new Builder().box(1.7, 1.5, 1.7, '#b08455', { p: [0, .8, 0] }); for (const y of [.12, 1.48]) for (const k of [1, -1]) b.box(1.86, .2, .2, '#5d4334', { p: [0, y, .84 * k] }).box(.2, .2, 1.86, '#5d4334', { p: [.84 * k, y, 0] }); for (const x of [1, -1]) for (const z of [1, -1]) b.box(.2, 1.5, .2, '#5d4334', { p: [.84 * x, .8, .84 * z] }); const crate = [b.build(), b.hull()];
    const c = new Builder(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, w = (i + 1) / 10 * TAU, col = i % 2 ? '#fff5e1' : '#d8412f'; for (const [r0, y0, r1, y1] of [[2.7, 5, 2.2, 6.1], [2.2, 6.1, 1.2, 6.8], [1.2, 6.8, .05, 7]]) { const m = (a + w) / 2, rm = (r0 + r1) / 2, len = Math.hypot(r0 - r1, y1 - y0); c.box(rm * .66, .09, len * 1.04, col, { p: [Math.sin(m) * rm, (y0 + y1) / 2, Math.cos(m) * rm], r: [Math.atan2(y1 - y0, r0 - r1), m, 0, 'YXZ'], ink: false }); } if (i % 2) c.beam([Math.sin(a) * 2.6, 5, Math.cos(a) * 2.6], [Math.sin(a) * .5, 1.6, Math.cos(a) * .5], .05, '#4a3a35', { ink: false }); } const chute = c.build();
    for (let i = 0; i < 14; i++) { const g = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true })), r = new THREE.Mesh(G_RING, flash('#fff1b8')), w = new THREE.Mesh(G_WALL, flash('#fff1b8', { opacity: .16, blending: THREE.AdditiveBlending })), box = new THREE.Group(), ch = new THREE.Mesh(chute, propMat), ink = new THREE.Mesh(crate[1], inkMat); ink.name = 'ink'; const m = new THREE.Mesh(crate[0], propMat); m.castShadow = ch.castShadow = true; box.add(m, ink, ch); r.position.y = .25; w.scale.set(.9, 9, .9); w.position.y = 5.5; g.add(s, r, w, box); g.visible = false; scene.add(g); this.pool.push(g); }
  },
  at(s, t = now()) { const left = s.down - t; return left > B$.dropSeconds ? null : [s.x, s.y + Math.max(0, left) * B$.dropSpeed, s.z, left > 0]; },   // where a box is now: x, y, z, still falling. null = not dropped yet
  hits(i, n) { if (!SPOTS[i] || !this.at(SPOTS[i])) return; Net.cast('d', [i, n]); this.damage(i, n); },
  damage(i, n) {                               // counts the same in every browser: a bullet is 1, a missile half a box
    const s = SPOTS[i], p = this.at(s); if (!p) return; s.hurt = (s.hurt || 0) + n; const near = clamp(1 - Math.hypot(p[0] - truck.x, p[2] - truck.z) / 260, 0, 1); if (s.hurt < B$.boxBullets - .01) { if (near) for (let k = 0; k < 2; k++) Smash.piece(p[0], p[1] + 1, p[2], (Math.random() - .5) * 7, 3, (Math.random() - .5) * 7, .12, '#b08455'); return; }
    if (near) { for (let k = 0; k < 16; k++) Smash.piece(p[0], p[1] + 1, p[2], (Math.random() - .5) * 12, 2 + Math.random() * 7, (Math.random() - .5) * 12, .3, ['#b08455', '#5d4334', '#d8412f'][k % 3]); Sound.crash(1.2, null, near); Fx.ring(p[0], p[1], p[2], 4, '#ffe2a0', .35); } this.take(i);
  },
  waves(f, t) { SPOTS.forEach((s, i) => { if (Math.hypot(s.x - f[0], s.z - f[1]) > B$.zoneRadius) return; s.n = M.n * 97 + M.i * 13; s.hurt = 0; s.down = t + lerp(...B$.dropWindow, hash(i * 3 + 1, s.n)); }); this.t = 0; },   // a new zone: its boxes come down one after another
  update(dt) {
    const t = now(); if ((this.t -= dt) < 0) { this.t = .25; this.down = SPOTS.map((s, i) => [Math.hypot(s.x - truck.x, s.z - truck.z), i]).filter(q => q[0] < 330 && this.at(SPOTS[q[1]], t)).sort((a, b) => a[0] - b[0]).slice(0, this.pool.length).map(q => q[1]); }
    this.pool.forEach((g, q) => {
      const i = this.down[q], s = SPOTS[i], p = s && this.at(s, t); g.visible = !!p; if (!p) return; const k = lying(i), P = POWERS[k], [icon, ring, beam, box] = g.children, quick = INSTANT.has(k), col = quick ? '#6dff9a' : '#fff1b8', h = p[1] - s.y;
      g.position.set(s.x, s.y, s.z); ring.material.color.set(col); beam.material.color.set(col); beam.material.opacity = quick ? .26 : .14; ring.scale.setScalar(p[3] ? 1.6 + (t * 2.4 % 1) * 1.8 : 2.1); ring.material.opacity = p[3] ? 1 - (t * 2.4 % 1) : 1; beam.visible = !p[3];
      const sway = p[3] ? Math.min(1, h / 8) : 0; box.position.set(Math.sin(t * 1.1 + i) * sway, h, Math.cos(t * .9 + i) * sway); box.rotation.set(Math.sin(t * 1.5 + i) * .12 * sway, i, Math.cos(t * 1.3 + i) * .12 * sway); box.children[2].visible = p[3]; box.children[1].visible = INK; icon.position.set(box.position.x, h + (p[3] ? 1 : 3.2 + Math.sin(t * 2.6 + s.x) * .2), box.position.z); icon.scale.setScalar(p[3] ? 1.9 : 2.3); icon.material.depthTest = !p[3]; if (icon.material.map !== P.tex) { icon.material.map = P.tex; icon.material.needsUpdate = true; }
      if (s.fell !== s.down && !p[3]) { s.fell = s.down; if (t - s.down < .5) for (let n = 0; n < 8; n++) Dust.puff(s.x, s.y + .3, s.z, (Math.random() - .5) * 8, 1, (Math.random() - .5) * 8, 1.2, DUST); }
    });
    if (!Battle.held() && M.ph !== 'end') for (const F of Battle.locals()) for (let i = 0; i < SPOTS.length; i++) {
      const s = SPOTS[i]; if (s.down > t || Math.abs(s.x - F.T.x) > 4.2 || Math.abs(s.z - F.T.z) > 4.2 || Math.abs(F.T.y - s.y) > 5) continue; const k = lying(i), free = F.slots.indexOf(0);
      if (INSTANT.has(k)) { if (k === FIX && F.hp >= F.max) { if (F.me && !(F.told > t)) { F.told = t + 4; toast('Your health is full'); } continue; } } else if (free < 0) { if (F.me && !(F.told > t)) { F.told = t + 4; toast('Both slots are full'); } continue; }
      Net.cast('g', [i, s.n]); for (let n = 0; n < 7; n++) Smash.piece(s.x, s.y + 1, s.z, F.T.vx * .5 + (Math.random() - .5) * 8, 2 + Math.random() * 5, F.T.vz * .5 + (Math.random() - .5) * 8, .25, '#b08455'); this.take(i); if (INSTANT.has(k)) Battle.cast(F, k, 1); else { F.slots[free] = k; if (!F.slots[F.sel]) F.sel = free; } if (F.me) { Sound.chime(2); toast(POWERS[k].name); Hud.t = 0; } break;
    }
  },
  take(i, n = SPOTS[i].n) { const s = SPOTS[i]; s.n = n + 1; s.hurt = 0; s.down = now() + B$.pickupSeconds + B$.dropSeconds; this.t = 0; },
};
