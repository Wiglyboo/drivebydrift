function dropSmall(c) { freeProps(c, 'small'); c.detail = false; if (c.qSmall !== undefined) { c.wire.geometry.attributes.position.array.fill(0, c.qSmall, c.q); c.q = c.qSmall; c.wires = c.wires.filter(w => w.from < c.qSmall); c.wire.geometry.attributes.position.needsUpdate = true; } }

const chunks = []; let RANGE = 5, offsets = [], healAt = 0;
function setRange(n) {                         // how many chunks to draw in each direction
  RANGE = n; offsets = []; for (let x = -n; x <= n; x++) for (let z = -n; z <= n; z++) if (Math.hypot(x, z) <= n + .3) offsets.push([x, z]); offsets.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  while (chunks.length < offsets.length + 12) chunks.push(makeSlot());
  scene.fog.near = n * CHUNK * .34; scene.fog.far = (n - .35) * CHUNK;
}
function updateChunks(all) {
  const hx = Math.floor(truck.x / CHUNK), hz = Math.floor(truck.z / CHUNK); let budget = all ? 1e9 : 1;
  for (const c of chunks) if (c.key !== null) { const far = Math.hypot(c.cx - hx, c.cz - hz); if (far > RANGE + 1.6) { loaded.delete(c.key); freeProps(c, 'big'); dropSmall(c); c.key = null; c.qSmall = undefined; for (const m of [c.sand, c.water, c.wire]) m.visible = false; } else if (c.detail && far > DETAIL + 1.5) dropSmall(c); }
  for (const [ox, oz] of offsets) {            // nearest first, one job per frame so there are no hitches
    const k = ckey(hx + ox, hz + oz); let c = loaded.get(k);
    if (!c) { c = chunks.find(q => q.key === null); if (!c) return; c.qSmall = undefined; buildChunk(c, hx + ox, hz + oz); if (--budget <= 0) break; }
    if (!c.detail && Math.hypot(ox, oz) <= DETAIL + .3) { fillSmall(c); if (--budget <= 0) break; }
  }
  nearRamps = RAMPS.filter(r => Math.abs(r.x - truck.x) < 170 && Math.abs(r.z - truck.z) < 170);
  const now = performance.now(); if (now > healAt) {                            // rebuild smashed things once nobody is close
    healAt = now + 5000; for (const c of loaded.values()) { if (!c.hit || now - c.hit < RESPAWN()) continue; const x = (c.cx + .5) * CHUNK, z = (c.cz + .5) * CHUNK; if ([truck, ...Net.trucks()].some(T => Math.hypot(T.x - x, T.z - z) < 110)) continue; const d = c.detail; c.hit = 0; buildChunk(c, c.cx, c.cz); if (d) fillSmall(c); break; }
  }
}
function placeName(x, z) { const c = cityAt(x, z, 10); if (c) return c.name; const d = inland(x, z); return d < 0 ? 'The sea' : d < 45 ? 'The beach' : BIOMES[weigh(x, z)].name; }

/* ===== 7. SMASHING THINGS, AND BIRDS ====================================================
   Every solid prop has a weight. How hard you must hit it, and how much speed it costs you,
   both come from that weight (see CONFIG.breakables). Light things fly off whole, heavy things
   burst into pieces, and big buildings need several hits.                                    */
const breakSpeed = t => CONFIG.breakables.easy + CONFIG.breakables.tough * Math.sqrt(t);   // m/s needed to break it in one go
const Smash = {
  MAX: 420, mesh: null, p: [], head: 0, flying: [], falling: [],
  init() {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), this.MAX); this.mesh.castShadow = true; this.mesh.frustumCulled = false; for (let i = 0; i < this.MAX; i++) { this.mesh.setMatrixAt(i, ZERO); this.mesh.setColorAt(i, WHITE); this.p.push({ life: 0 }); } scene.add(this.mesh);
  },
  piece(x, y, z, vx, vy, vz, size, color) {
    const i = this.head; this.head = (i + 1) % this.MAX; const q = this.p[i], r = () => Math.random();
    Object.assign(q, { x, y, z, vx, vy, vz, a: r() * 6, b: r() * 6, wa: (r() - .5) * 14, wb: (r() - .5) * 14, sx: size * (.5 + r()), sy: size * (.25 + r() * .5), sz: size * (.4 + r() * 1.2), life: 3.5 + r() * 2, age: 0, rest: false }); this.mesh.setColorAt(i, tmpC.set(color)); this.mesh.instanceColor.needsUpdate = true;
  },
  // break one thing. (dx, dz) is the direction of the hit and v its speed
  burst(s, dx, dz, v) {
    if (s.gone) return; s.gone = true; broken.set(s.id, performance.now()); const p = s.it.p, c = loaded.get(Math.floor(s.id / 512)); if (c) { c.hit = performance.now(); const i = c.solids.indexOf(s); if (i >= 0) c.solids.splice(i, 1); }
    const h = s.top - s.y, big = Math.sqrt(s.t), near = Math.hypot(s.x - truck.x, s.z - truck.z) < 160; if (p.name === 'pole' || p.name === 'post') cutWires(s.x, s.z);
    if (p.fly && near) { s.it.flying = true; const k = clamp(1.15 - s.t * .3, .45, 1.1) * CONFIG.breakables.fling; this.flying.push({ it: s.it, x: s.x, y: s.y + .1, z: s.z, vx: dx * v * k + (Math.random() - .5) * 2, vy: 2.5 + v * .22 * k, vz: dz * v * k + (Math.random() - .5) * 2, yaw: s.yaw || 0, tilt: 0, w: (2 + v * .16) * k, ax: dz, az: -dx, s: s.s, h, age: 0, spin: (Math.random() - .5) * 5 * k }); }
    else if (p.box && p.box[0] > 2 && near) { s.it.flying = true; this.falling.push({ it: s.it, s, age: 0 }); }
    else if (s.it.i >= 0) removeItem(s.it);
    if (!near) return; const n = Math.round(clamp((p.fly ? 3 : 7) + big * 8, 3, 60) * (Dust.limit / Dust.MAX * .7 + .3));
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random() * Math.min(s.r, 7), up = Math.random(); this.piece(s.x + Math.sin(a) * r, s.y + .3 + up * h * .8, s.z + Math.cos(a) * r, dx * v * (.2 + Math.random() * .6) + Math.sin(a) * (2 + big), 2 + Math.random() * (4 + big), dz * v * (.2 + Math.random() * .6) + Math.cos(a) * (2 + big), clamp(.22 + big * .16, .2, 1.1) * (p.fly ? .7 : 1), pick(p.bits, Math.random())); }
    if (s.t > .3) for (let i = 0; i < 4 + big * 5; i++) { const a = Math.random() * TAU, r = Math.random() * s.r; Dust.puff(s.x + Math.sin(a) * r, s.y + Math.random() * Math.min(h, 6), s.z + Math.cos(a) * r, Math.sin(a) * 4 + dx * v * .2, 1 + Math.random() * 2, Math.cos(a) * 4 + dz * v * .2, 1.2 + big * .25); }
    Sound.crash(s.t, p, clamp(1 - Math.hypot(s.x - truck.x, s.z - truck.z) / 160, 0, 1));
  },
  remote(id, dx, dz, v) { broken.set(id, performance.now()); const c = loaded.get(Math.floor(id / 512)); const s = c && c.solids.find(q => q.id === id); if (s) this.burst(s, dx, dz, v); else if (c) c.hit = performance.now(); },
  update(dt) {
    this.flying = this.flying.filter(f => {
      f.age += dt; if (f.age > 4 || f.it.i < 0) { if (f.it.i >= 0) removeItem(f.it); return false; }
      f.vy -= 16 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.tilt += f.w * dt; f.yaw += f.spin * dt; const g = groundAt(f.x, f.z) + .15; if (f.y < g) { f.y = g; f.vy = Math.abs(f.vy) * .35; const k = Math.exp(-3 * dt - .1); f.vx *= k; f.vz *= k; f.w *= .8; f.spin *= .8; if (Math.abs(f.vy) < .8) { const rest = Math.round(f.tilt / Math.PI - .5) * Math.PI + Math.PI / 2; f.tilt += (rest - f.tilt) * damp(6, dt); f.w = 0; } }
      const k = f.s * (1 - smooth(3.2, 4, f.age)); tmpQ.setFromAxisAngle(tmpP.set(f.ax, 0, f.az), f.tilt).multiply(flyQ.setFromAxisAngle(UP, f.yaw)); tmpM.compose(tmpP.set(f.x, f.y, f.z), tmpQ, tmpS.setScalar(Math.max(k, .001))); f.it.p.mesh.setMatrixAt(f.it.i, tmpM); f.it.p.mesh.instanceMatrix.needsUpdate = true; return true;
    });
    this.falling = this.falling.filter(f => {   // buildings drop into their own dust
      f.age += dt; const h = f.s.top - f.s.y, k = f.age / clamp(.35 + h * .05, .4, 1.8); if (k >= 1 || f.it.i < 0) { if (f.it.i >= 0) removeItem(f.it); return false; }
      const s = f.s, sh = .25; tmpQ.setFromEuler(tmpE.set((Math.random() - .5) * .04, s.yaw, k * .12)); tmpM.compose(tmpP.set(s.x + (Math.random() - .5) * sh, s.y - k * k * h * 1.05, s.z + (Math.random() - .5) * sh), tmpQ, tmpS.set(s.s, (s.top - s.y) / f.it.p.top, s.s)); f.it.p.mesh.setMatrixAt(f.it.i, tmpM); f.it.p.mesh.instanceMatrix.needsUpdate = true;
      if (Math.random() < dt * 40) { const a = Math.random() * TAU; Dust.puff(s.x + Math.sin(a) * s.r * .8, s.y + .5, s.z + Math.cos(a) * s.r * .8, Math.sin(a) * 6, 1, Math.cos(a) * 6, 2.4); } return true;
    });
    for (let i = 0; i < this.MAX; i++) {
      const q = this.p[i]; if (!q.life) continue; q.age += dt; if (q.age > q.life) { q.life = 0; this.mesh.setMatrixAt(i, ZERO); continue; }
      if (!q.rest) { q.vy -= 18 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.wa * dt; q.b += q.wb * dt; const g = groundAt(q.x, q.z) + q.sy * .5; if (q.y < g) { q.y = g; q.vy = -q.vy * .35; q.vx *= .6; q.vz *= .6; q.wa *= .5; q.wb *= .5; if (Math.abs(q.vy) < .7) q.rest = true; } }
      const k = 1 - smooth(q.life - .8, q.life, q.age); tmpM.compose(tmpP.set(q.x, q.y, q.z), tmpQ.setFromEuler(tmpE.set(q.a, q.b, 0)), tmpS.set(q.sx * k + .001, q.sy * k + .001, q.sz * k + .001)); this.mesh.setMatrixAt(i, tmpM);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  },
};
const ZERO = new M4().makeScale(0, 0, 0), UP = new V3(0, 1, 0), flyQ = new THREE.Quaternion();

