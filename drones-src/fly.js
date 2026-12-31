/* ===== DRONES IN THE ORB ================================================================
   Everything that makes this version different sits in this block: the dome and what hangs in it, how a drone flies,
   aiming and shooting in three dimensions, the camera and the computer pilots. It replaces the parts of the car game with the same names.   */
const ORB = { R: 100, X: PIT.X, Y: PIT.H + 71, Z: PIT.Z, solids: [], rings: [], fans: [], pads: [], tris: [] };
const flatAt = (x, z) => PIT.H + pitLift(x, z);
const NRM = { x: 0, y: 1, z: 0, k: '' };
function sdf(x, y, z, N = NRM) {               // metres to the nearest solid thing, negative inside. N: the way out
  const a = x - ORB.X, b = y - ORB.Y, c = z - ORB.Z, l = Math.hypot(a, b, c) || 1; let d = ORB.R - .6 - l; N.x = -a / l; N.y = -b / l; N.z = -c / l; N.k = 'shell';
  const f = y - flatAt(x, z); if (f < d) { d = f; N.x = N.z = 0; N.y = 1; N.k = 'sand'; }
  for (const s of ORB.solids) {
    const px = x - s.x, pz = z - s.z, py = y - s.y; if (px * px + py * py + pz * pz > (s.far + Math.max(d, 0)) ** 2) continue;
    if (s.r) { const h = Math.hypot(px, pz) || .01, q = h - s.r, v = Math.abs(py) - s.h, sv = py < 0 ? -1 : 1; let e; if (q > 0 && v > 0) { e = Math.hypot(q, v); if (e < d) { d = e; N.x = px / h * q / e; N.z = pz / h * q / e; N.y = sv * v / e; N.k = s.k; } } else if (q > v) { if (q < d) { d = q; N.x = px / h; N.z = pz / h; N.y = 0; N.k = s.k; } } else if (v < d) { d = v; N.x = N.z = 0; N.y = sv; N.k = s.k; } continue; }
    const lx = px * s.c - pz * s.s, lz = px * s.s + pz * s.c, X = Math.abs(lx) - s.hx, Y = Math.abs(py) - s.hy, Z = Math.abs(lz) - s.hz, ox = Math.max(X, 0), oy = Math.max(Y, 0), oz = Math.max(Z, 0), o = Math.hypot(ox, oy, oz), e = o || Math.max(X, Y, Z); if (e >= d) continue; d = e; N.k = s.k; let nx, ny, nz;
    if (o) { nx = ox / o * Math.sign(lx); ny = oy / o * Math.sign(py); nz = oz / o * Math.sign(lz); } else { nx = ny = nz = 0; if (e === X) nx = Math.sign(lx) || 1; else if (e === Y) ny = Math.sign(py) || 1; else nz = Math.sign(lz) || 1; } N.x = nx * s.c + nz * s.s; N.y = ny; N.z = -nx * s.s + nz * s.c;
  }
  return d;
}
const solidBox = (x, y, z, hx, hy, hz, yaw, k = 'metal') => ORB.solids.push({ x, y, z, hx, hy, hz, c: Math.cos(yaw), s: Math.sin(yaw), far: Math.hypot(hx, hy, hz), k }), solidCyl = (x, y, z, r, h, k = 'metal') => ORB.solids.push({ x, y, z, r, h, far: Math.hypot(r, h), k });
function ray(x, y, z, dx, dy, dz, max, r = .1) { let s = 0; for (let i = 0; i < 60 && s < max; i++) { const d = sdf(x + dx * s, y + dy * s, z + dz * s) - r; if (d < .05) return s; s += Math.max(d, .15); } return Math.min(s, max); }   // how far you can see

/* ---- how a drone flies. The weight decides: light ones dart, heavy ones drift, turn slowly and lean less ---- */
const FLIGHT = { speed: .74, boost: .80, accel: [44, 25], turn: [5.0, 2.7], tilt: [.46, .25], stop: [3.6, 2.2], hold: 3.4 };
const flightOf = V => V.fly ??= (() => { const w = heavy(V), F = FLIGHT, t = lerp(F.turn[0], F.turn[1], clamp((1.35 - V.turn) / .7, 0, 1) * .5 + w * .5); return { w, top: V.top / 3.6 * F.speed, fast: V.boost / 3.6 * F.boost, acc: lerp(F.accel[0], F.accel[1], w), turn: t, tilt: lerp(F.tilt[0], F.tilt[1], w), stop: lerp(F.stop[0], F.stop[1], w) }; })();
const offN = { x: 0, y: 0, z: 0, k: '' };
function glideOff(F, h) {                      // steering help: just before a wall it turns the speed along the wall, instead of a crash
  const T = F.T, R = Math.max(1.15, F.V.hw * .52) + F.V.hl * .4, v = Math.hypot(T.vx, T.vy, T.vz); if (v < 4) return;
  for (const s of [.16, .42]) { const d = sdf(T.x + T.vx * s, T.y + 1.1 + T.vy * s, T.z + T.vz * s, offN) - R; if (d >= .8) continue; const n = offN, vn = T.vx * n.x + T.vy * n.y + T.vz * n.z; if (vn >= 0) continue; const f = vn * damp(s < .3 ? 11 : 5, h) * clamp((.8 - d) / 2, .25, 1); T.vx -= n.x * f; T.vy -= n.y * f; T.vz -= n.z * f; }
}
const hullN = { x: 0, y: 0, z: 0, k: '' };
function bounce(F, h) {                        // the shell, the sand and everything that hangs in here
  const T = F.T, V = F.V, R = Math.max(1.15, V.hw * .52), L = V.hl * .55, s = Math.sin(T.yaw), c = Math.cos(T.yaw); T.near = 99;
  for (const o of [L, -L]) { const d = sdf(T.x + s * o, T.y + 1.1, T.z + c * o, hullN) - R; if (d < T.near) T.near = d; if (d >= 0) continue; const n = hullN; T.x -= n.x * d; T.y -= n.y * d; T.z -= n.z * d; const vn = T.vx * n.x + T.vy * n.y + T.vz * n.z; if (vn >= 0) continue; const soft = n.k === 'sand' ? 1.2 : 1.45; T.vx -= n.x * vn * soft; T.vy -= n.y * vn * soft; T.vz -= n.z * vn * soft; T.vx *= .985; T.vz *= .985;
    if (vn < -3.5 && !(T.railCool > now())) { T.railCool = now() + .25; T.wob = Math.min(1, -vn / 22); T.wobAt = now(); const x = T.x + s * o - n.x * R, y = T.y + 1.1 - n.y * R, z = T.z + c * o - n.z * R, near = clamp(1 - Math.hypot(T.x - truck.x, T.y - truck.y, T.z - truck.z) / 90, 0, 1); if (F.me) cam.shake = Math.max(cam.shake, Math.min(.5, -vn * .022)); if (near) { if (n.k === 'sand') { Sound.thud(-vn / 18 * near); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; Dust.puff(x + Math.sin(a), y + .2, z + Math.cos(a), Math.sin(a) * 6, 1, Math.cos(a) * 6, 1.1); } } else { Sound.crash(clamp(-vn / 16, .2, 1), null, F.me ? .8 : .3 * near); Sparks.emit(x, y, z, 16, 6, T.vx * .5, T.vz * .5); } } } }
}
function fly(F, h, I) {                        // one step. I: want = [x, y, z] where to push (length up to 1), yaw and pitch = where to look, boost
  const T = F.T, V = F.V, S = flightOf(V), t = now(), sup = on(F, 'super'), k = slowed(T), W = I.want; let [wx, wy, wz] = W; const wl = Math.hypot(wx, wy, wz); if (wl > 1) { wx /= wl; wy /= wl; wz /= wl; } const go = Math.min(1, wl), was = T.boosting;
  T.boosting = (sup || !!I.boost && T.boost > 0) && go > .1 && !on(F, 'jam'); if (T.boosting && !was) T.boostAt = t; if (T.boosting && !sup && game.mode !== 'title') T.boost = Math.max(0, T.boost - h / CONFIG.boost.seconds);
  const top = (T.boosting ? S.fast * (sup ? B$.superSpeed : 1) : S.top) * k, acc = S.acc * (T.boosting ? 1.75 : 1), v = Math.hypot(T.vx, T.vy, T.vz);
  // air holds it back in proportion to the speed, so that it runs up to its top speed and glides on when you let go
  let dr = acc / top; if (v > top * 1.05) dr = Math.max(dr, 1.4); const back = v > 3 && T.vx * wx + T.vy * wy + T.vz * wz < -.3 * v * go; if (back) dr += 2.2; const idle = go < .05, e = Math.exp(-(idle ? S.stop : dr) * h); T.vx = T.vx * e + wx * acc * h; T.vy = T.vy * e + wy * acc * h; T.vz = T.vz * e + wz * acc * h;
  if (!idle) { const a = (T.vx * wx + T.vy * wy + T.vz * wz) / (go * go || 1), f = damp(FLIGHT.hold * (1.15 - S.w * .5), h); T.vx += (wx * a - T.vx) * f * (a > 0 ? 1 : .5); T.vy += (wy * a - T.vy) * f; T.vz += (wz * a - T.vz) * f * (a > 0 ? 1 : .5); }   // the drift across the way you push fades
  { const n = F.bot >= 0 ? F.bot + 1 : 0; T.vx += Math.sin(t * 1.1 + n) * .5 * h; T.vz += Math.cos(t * .87 + n * 2) * .5 * h; T.vy += Math.sin(t * 1.7 + n) * .7 * h; }   // it never hangs perfectly still
  for (const f of ORB.fans) { const d = Math.hypot(T.x - f.x, T.z - f.z), y = T.y - PIT.H; if (d < f.r && y < f.top) T.vy += (1 - y / f.top) * (1 - (d / f.r) ** 4) * f.lift * h; }
  { const y = T.y - flatAt(T.x, T.z); if (y < 2.6) T.vy += (2.6 - y) * 9 * h; }   // the cushion of air just above the sand
  // turning: the nose follows where you look
  const e1 = wrapPi(I.yaw - T.yaw), r = clamp(e1 * 11, -S.turn, S.turn) * (on(F, 'jam') ? .5 : 1); T.yawRate += (r - T.yawRate) * damp(16, h); T.yaw += T.yawRate * h; T.nose = (T.nose || 0) + clamp((clamp(I.pitch, -1.25, 1.25) - (T.nose || 0)) * 11, -S.turn, S.turn) * h;
  const s = Math.sin(T.yaw), c = Math.cos(T.yaw), aF = wx * s + wz * c, aL = wx * c - wz * s, tilt = S.tilt * (T.boosting ? 1.3 : 1), q = damp(lerp(9, 4.5, S.w), h); T.tF = (T.tF || 0) + (-aF * tilt - (T.tF || 0)) * q; T.tL = (T.tL || 0) + (-aL * tilt - clamp(T.yawRate * v * .006, -.45, .45) - (T.tL || 0)) * q;
  T.wobAt ??= 0; const wob = T.wob ? T.wob * Math.exp(-(t - T.wobAt) * 4) : 0; T.pitch = T.nose * .72 + T.tF + wob * Math.sin((t - T.wobAt) * 22) * .22; T.roll = T.tL + wob * Math.cos((t - T.wobAt) * 19) * .25 + Math.sin(t * 1.3 + (F.bot || 0)) * .012;
  T.gas = go > .1; T.push = go; glideOff(F, h); T.x += T.vx * h; T.y += T.vy * h; T.z += T.vz * h; bounce(F, h); ram(F); if (F.dead) return; if (T.hop) HOP.turn(T, h); if (!T.hop && T.hopNext > 1e8) { T.hopNext = t + (V.roll || 1.3); T.barrel = 0; }
  T.grounded = false; T.braking = T.hand = false; T.surface = CONFIG.surfaces.sand; T.fly = T.y; T.vF = T.vx * s + T.vz * c; T.vL = T.vx * c - T.vz * s; T.speed = Math.hypot(T.vx, T.vy, T.vz); if (!Number.isFinite(T.x + T.y + T.z)) Battle.place(F);
  if (game.mode === 'play') for (const g of ORB.rings) { const x = T.x - g.x, y = T.y + 1 - g.y, z = T.z - g.z, d = x * g.nx + z * g.nz, p = F.rng?.[g.i]; (F.rng ??= [])[g.i] = d; if (p === undefined || p * d > 0 || Math.abs(d) > 4 || Math.hypot(x, y, z) > g.r || t < (F.ringAt || 0)) continue; F.ringAt = t + .8; const w = 11 / (T.speed || 1); T.vx += T.vx * w; T.vy += T.vy * w; T.vz += T.vz * w; T.boost = Math.min(1, T.boost + .45); g.hit = t; if (F.me) { Sound.blip('sawtooth', 160, 640, .3, .22); cam.shake = Math.max(cam.shake, .2); } }   // a tyre ring: speed and nitro for whoever flies through
}
const LOOK = { yaw: 0, pitch: 0, lock: false, want: [0, 0, 0], sens: load('sens', 1), flip: load('flipY', 0),
  dir(o = 0) { const p = this.pitch; return [Math.sin(this.yaw) * Math.cos(p), Math.sin(p), Math.cos(this.yaw) * Math.cos(p)]; },
  px: 0, py: 0, vx: 0, vy: 0,
  centre() { this.px = innerWidth / 2; this.py = innerHeight / 2; this.vx = this.vy = 0; },
  move(dx, dy) { const k = this.sens * .9; this.px = clamp(this.px + dx * k, 0, innerWidth); this.py = clamp(this.py + dy * k, 0, innerHeight); },
  frame(dt) {                                  // the pointer aims the gun. The further it is from the middle, the faster the drone turns after it
    if (this.lock) { Guns.mouse = [this.px, this.py]; Guns.seen = true; } if (game.mode !== 'play' || Me.dead || !Guns.seen || M.ph === 'end' || this.out && !this.lock) { this.vx = this.vy = 0; return; }
    const w = innerWidth, h = innerHeight, x = clamp(Guns.mouse[0] / w * 2 - 1, -1, 1), y = clamp(Guns.mouse[1] / h * 2 - 1, -1, 1), f = v => Math.sign(v) * (clamp((Math.abs(v) - LOOK.calm) / (1 - LOOK.calm), 0, 1)) ** 1.35, top = Math.min(3.3, flightOf(car).turn * .74) * (.6 + .4 * this.sens), k = damp(12, dt);
    this.vx += (-f(x) * top - this.vx) * k; this.vy += (-f(y) * top * .62 * (this.flip ? -1 : 1) - this.vy) * k; this.yaw = wrapPi(this.yaw + this.vx * dt); this.pitch = clamp(this.pitch + this.vy * dt, -1.2, 1.2);
    if (Math.abs(y) < LOOK.calm * 1.3) this.pitch *= Math.exp(-.45 * dt);   // it levels itself out slowly
  },
  calm: .13,
  point() {                                    // the direction from the eye through the pointer
    if (!Guns.seen || Me.dead) return [this.yaw, this.pitch]; const t = Math.tan(camera.fov * Math.PI / 360), a = (Guns.mouse[0] / innerWidth * 2 - 1) * t * camera.aspect, b = (1 - Guns.mouse[1] / innerHeight * 2) * t, p = this.pitch, y = this.yaw, fw = Math.cos(p) - b * Math.sin(p), up = Math.sin(p) + b * Math.cos(p), x = Math.sin(y) * fw - Math.cos(y) * a, z = Math.cos(y) * fw + Math.sin(y) * a; return [Math.atan2(x, z), Math.atan2(up, Math.hypot(x, z))];
  },
  grab() { if (this.lock || game.mode !== 'play' || M.ph === 'end') return; try { const p = canvas.requestPointerLock?.({ unadjustedMovement: true }); p?.catch?.(er => { if (er?.name === 'SecurityError') { this.bad = true; return; } try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {} }); } catch {} },
  let() { if (document.pointerLockElement) { this.free = true; document.exitPointerLock(); } },
};
document.addEventListener('pointerlockchange', () => { const was = LOOK.lock; LOOK.lock = document.pointerLockElement === canvas; document.body.classList.toggle('held', LOOK.lock); if (was && !LOOK.lock) { letGo(); if (!LOOK.free && game.mode === 'play' && M.ph !== 'end') pause(); } LOOK.free = false; });
addEventListener('pointermove', e => { if (LOOK.lock && game.mode === 'play' && !Me.dead) LOOK.move(e.movementX, e.movementY); });
canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') LOOK.grab(); });
HOP.go = function (F, side) {                  // Q and E: a barrel roll to the side
  const T = F.T, H = CONFIG.moves.roll, t = now(), sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), w = 1 / Math.sqrt(1 + heavy(F.V) * 1.2); if (t < (T.hopNext || 0) || F.dead) return false;
  T.vx += cs * H.side * 1.35 * side * w; T.vz -= sn * H.side * 1.35 * side * w; T.hopNext = 1e9; T.hop = { b: -side, k: 0 }; const near = clamp(1 - Math.hypot(T.x - truck.x, T.y - truck.y, T.z - truck.z) / 120, 0, 1); if (near) Sound.blip('sine', 150, 420, .18, .28 * near); return true;
};
Move.ready = F => now() >= (F.V.move === 'shove' ? F.shv?.next || 0 : F.T.hopNext || 0);
Nitro.step = function (h) { if (this.left <= 0) return; const N = CONFIG.boost, k = Math.min(h, this.left) / N.pushSeconds * N.push, w = LOOK.want, l = Math.hypot(...w); this.left -= h; if (l < .1) return; truck.vx += w[0] / l * k; truck.vy += w[1] / l * k; truck.vz += w[2] / l * k; };
stepTruck = function (h) {
  if (game.mode === 'title') { const T = truck; T.x = HOME[0]; T.z = HOME[1]; T.y = groundAt(T.x, T.z) + 1.5; T.vx = T.vy = T.vz = T.speed = T.vF = T.vL = 0; T.pitch = T.roll = 0; return; }
// the body turns toward the pointer at its own pace, and W pushes where the nose points: so you fly to the pointer, in a curve. The gun is already there
  const [ay, ap] = LOOK.point(), T = truck, n = T.nose || 0, fp = Math.sign(n) * Math.max(0, Math.abs(n) - .10) * 1.09, cy = Math.cos(T.yaw), sy = Math.sin(T.yaw), cp = Math.cos(fp), f = input.throttle - input.brake, l = input.steer, u = (act('brake') ? 1 : 0) - (act('down') ? 1 : 0);
  LOOK.want = [sy * cp * f + cy * l, Math.sin(fp) * f + u, cy * cp * f - sy * l]; fly(Me, h, { want: LOOK.want, yaw: ay, pitch: ap, boost: input.boost });
};
poseTruck = function (T, R, dt) {
  R.root.rotation.set(-T.pitch + T.flip, T.yaw, T.roll + T.barrel); const y = Math.sin(uTime.value * 2.1 + R.root.id) * .07;
  if (T.flip || T.barrel) { poseV.set(0, .95, 0).applyEuler(R.root.rotation); R.root.position.set(T.x - poseV.x, T.y + .95 - poseV.y + y, T.z - poseV.z); } else R.root.position.set(T.x, T.y + y, T.z); spinRotors(R, dt, game.mode === 'title' ? .12 : 1, T);
};
function spinRotors(R, dt, want, T) { R.rpm += (want - R.rpm) * damp(1.6, dt); const q = R.rpm, hard = T && (T.boosting ? 1 : T.push ? .6 : .3) || 0; for (const w of R.wheels) { w.spin.rotation.y += w.s * (2 + 46 * q * q) * dt; w.spin.visible = q < .72; if (T) { const k = damp(8, dt); w.pivot.rotation.x += (-(T.tF || 0) * .55 - w.pivot.rotation.x) * k; w.pivot.rotation.z += ((T.tL || 0) * .55 - w.pivot.rotation.z) * k; } } R.blur.visible = q > .55; R.wash.visible = q > .5 && !COARSE; R.wash.scale.y = .8 + hard * .5; }
Dust.fromTruck = function (T, dt) {            // the wind of the rotors stirs up the sand, the nitro leaves a trail
  const y = T.y - flatAt(T.x, T.z), V = T.fighter?.V || car; if (game.mode === 'title' || y > 11 || !this.limit) return; T.puffs = (T.puffs || 0) + (1 - y / 11) * dt * 46 * (this.limit / this.MAX + .2); for (; T.puffs > 1; T.puffs--) { const a = Math.random() * TAU, r = V.hw * (.7 + Math.random() * .8), g = flatAt(T.x, T.z), v = 5 + (11 - y) * .6; this.puff(T.x + Math.sin(a) * r, g + .15, T.z + Math.cos(a) * r, Math.sin(a) * v, .7 + Math.random(), Math.cos(a) * v, .55 + Math.random() * .5); }
};
Tracks.update = () => {};
setTruck = function (x, z, yaw, y) { Object.assign(truck, { x, z, yaw, vx: 0, vy: 0, vz: 0, yawRate: 0, slide: 0, heaveV: 0, grounded: false, airTime: 0, flip: 0, barrel: 0, flipV: 0, barrelV: 0, spun: 0, pitch: 0, roll: 0, nose: 0, tF: 0, tL: 0, hop: null, lean: 0, dive: 0, heave: 0 }); truck.groundY = groundAt(x, z); truck.y = truck.fly = y ?? truck.groundY + 1.5; cam.yaw = LOOK.yaw = yaw; LOOK.pitch = 0; LOOK.centre(); };

/* ---- aiming and shooting in three dimensions. The gun stands on the roof and turns 135 degrees to each side ---- */
const SWIVEL = { yaw: 2.36, pitch: 1.0 }, eul = new THREE.Euler(0, 0, 0, 'YXZ'), quat = new THREE.Quaternion(), gv = new V3(), gw = new V3();
const gunSpot = F => { const T = F.T, D = DRONE[F.me ? Net.kind : F.kind] || DRONE.Pickup, [y, z] = D.gun; eul.set(-T.pitch + (T.flip || 0), T.yaw, T.roll + (T.barrel || 0)); gv.set(0, y, z).applyEuler(eul); return [T.x + gv.x, T.y + gv.y, T.z + gv.z]; };
const aimDir = (w, p) => [Math.sin(w) * Math.cos(p), Math.sin(p), Math.cos(w) * Math.cos(p)];
Guns.lead = function (F, O) { const g = F.V.gun, T = F.T, d = Math.hypot(O.T.x - T.x, O.T.y - T.y, O.T.z - T.z), t = g.kind === 'lob' ? .7 + d / 75 : d / g.speed; return [O.T.x + (O.T.vx - (g.kind === 'lob' ? 0 : 0)) * t, O.T.y + 1 + (O.T.vy || 0) * t, O.T.z + O.T.vz * t]; };
Guns.aimMe = function () {                     // the first thing on the line through the crosshair, or the drone close to it
  const T = truck, w = innerWidth, h = innerHeight, [mx, my] = this.seen ? this.mouse : [w / 2, h / 2], V = this.V; let O = null, bd = 1e9;
  for (const F of Battle.fighters()) { if (F === Me || F.dead || F.paused || on(F, 'invis') || on(F, 'safe')) continue; V.set(F.T.x, F.T.y + 1, F.T.z).project(camera); if (V.z > 1) continue; const d = Math.hypot((V.x + 1) / 2 * w - mx, (1 - V.y) / 2 * h - my); if (d < 52 && d < bd) { const c = camera.position, dx = F.T.x - c.x, dy = F.T.y + 1 - c.y, dz = F.T.z - c.z, l = Math.hypot(dx, dy, dz) || 1; if (ray(c.x, c.y, c.z, dx / l, dy / l, dz / l, l - 2) < l - 4) continue; bd = d; O = F; } }
  this.lockOn = O; if (O) { Me.aimPt = this.lead(Me, O); return; } V.set(mx / w * 2 - 1, 1 - my / h * 2, .5).unproject(camera).sub(camera.position).normalize(); const c = camera.position, near = Math.hypot(c.x - T.x, c.y - T.y, c.z - T.z) + 5, s = Math.max(near + 8, ray(c.x + V.x * near, c.y + V.y * near, c.z + V.z * near, V.x, V.y, V.z, 240) + near); Me.aimPt = [c.x + V.x * s, c.y + V.y * s, c.z + V.z * s];
};
Guns.muzzle = function (F) { const R = F.me ? rig : F.rig, k = R?.gunScale || 1, l = (R?.gunLen || 1.5) * k, [x, y, z] = gunSpot(F), [a, b, c] = aimDir(F.gy ?? F.T.yaw, F.gp || 0), side = (F.V.gun.twin || 0) * (F.side || 1) * k; return [x + a * l + Math.cos(F.gy || 0) * side, y + b * l, z + c * l - Math.sin(F.gy || 0) * side]; };
Guns.step = function (F, dt) {
  const t = now(), me = F.me, T = F.T, G = F.V?.gun; if (!G) return; const auto = this.auto(G), R = me ? rig : F.rig; F.shot[0] *= Math.exp(-(G.damage > 20 ? 5 : 16) * dt);
  if (F.local) {                               // swivel toward the aim, as far as the joint allows
    const P = F.aimPt, m = gunSpot(F); let w = T.yaw, p = T.nose || 0; F.gd = 60; if (P) { const x = P[0] - m[0], y = P[1] - m[1], z = P[2] - m[2]; F.gd = Math.hypot(x, y, z) || 1; w = Math.atan2(x, z); p = Math.asin(clamp(y / F.gd, -1, 1)); }
    const gy = T.yaw + clamp(wrapPi(w - T.yaw), -SWIVEL.yaw, SWIVEL.yaw), gp = clamp((T.nose || 0) + clamp(p - (T.nose || 0), -SWIVEL.pitch, SWIVEL.pitch), -1.5, 1.5), k = damp(18 + G.swing * 2, dt); F.gy = wrapPi((F.gy ?? gy) + wrapPi(gy - (F.gy ?? gy)) * k); F.gp = (F.gp ?? gp) + (gp - (F.gp ?? gp)) * k; F.off3 = Math.hypot(wrapPi(w - F.gy), p - F.gp); F.aimYaw = F.gy; F.aimD = F.gd;
    const live = !F.dead && !on(F, 'safe') && !on(F, 'jam') && M.ph !== 'end' && !Battle.held(), want = me ? game.mode === 'play' && (act('gun') || held.has('tFire')) : !!F.trigger, fire = want && live && !F.lock[0];
    if (F.lock[0]) { if (F.lock[0] <= t) { F.lock[0] = 0; F.heat[0] = 0; if (me) { Sound.play('clank', .4, undefined, 0, { rate: .7 }); Sound.play('clank', .3, undefined, 0, { rate: .95, delay: .11 }); Hud.t = 0; } } } else if (t - (F.firedAt[0] ?? -9) > Math.max(.8, 1.3 / G.rate)) F.heat[0] = Math.max(0, F.heat[0] - dt / G.cool);
    F.firing = fire && auto;
    if (fire) { if (F.next[0] < t - dt * 2) F.next[0] = t; for (let n = 0; n < 4 && F.next[0] <= t && !F.lock[0]; n++) { F.next[0] += 1 / G.rate; this.fire(F, true); for (let b = 1; b < G.burst; b++) F.queue.push(t + b * .06); if ((F.heat[0] += 1 / G.shots) > .9999) { F.heat[0] = 1; F.lock[0] = t + G.cool; F.firing = false; if (me) Sound.play('hiss', .45); } } }
    else if (me && want && F.lock[0] && !(this.clicked > t)) { this.clicked = t + .3; Sound.blip('square', 170, 120, .05, .08); }
    if (!live) F.queue.length = 0; if (F.hits && t > (F.flushAt || 0)) { F.flushAt = t + (auto ? .28 : .1); for (const id in F.hits) this.damage(F, Battle.byId(id), F.hits[id]); F.hits = null; }
  } else { const k = damp(14, dt); F.gy = wrapPi((F.gy ?? T.yaw) + wrapPi((F.aimYaw ?? T.yaw) - (F.gy ?? T.yaw)) * k); F.gp = (F.gp || 0) + ((T.gp || 0) - (F.gp || 0)) * k; F.gd = F.aimD || 60; if (F.firing && !F.dead) { F.next[0] = Math.max(F.next[0], t - .1); while (F.next[0] <= t) { F.next[0] += 1 / G.rate; this.fire(F, false); } } }
  while (F.queue.length && F.queue[0] <= t) { F.queue.shift(); this.fire(F, F.local, true); }
  if (!R || !R.turret) return; gv.set(...aimDir(F.gy, F.gp || 0)).applyQuaternion(quat.setFromEuler(eul.set(-T.pitch + (T.flip || 0), T.yaw, T.roll + (T.barrel || 0))).invert()); R.turret.rotation.set(-Math.asin(clamp(gv.y, -1, 1)), Math.atan2(gv.x, gv.z), 0); R.base.rotation.y = R.turret.rotation.y; R.gun3.position.z = -F.shot[0] * (G.kind === 'shell' ? .45 : G.kick ? .26 : .07);
  F.turn = lerp(F.turn || 0, F.firing ? 34 : R.saw ? 5 : 0, damp(F.firing ? 9 : 2.5, dt)); F.spin = R.saw || G.kind === 'oil' ? 0 : F.turn; if (R.saw) R.barrels.rotation.y += F.turn * dt; else R.barrels.rotation.z += F.turn * dt; if (F.heat[0] > .75 && Math.random() < dt * 30 || F.lock[0] && Math.random() < dt * 20) { const m = this.muzzle(F); Dust.puff(m[0], m[1], m[2], 0, 2.4, 0, .45, [.85, .83, .8]); }
};
Guns.fire = function (F, real, burst) {
  const G = F.V.gun; if (G.twin) F.side = -(F.side || 1); const [x, y, z] = this.muzzle(F), P = F.aimPt; let w = F.gy ?? F.T.yaw, p = F.gp || 0, d = F.gd || 60; if (F.local && P) { const a = P[0] - x, b = P[1] - y, c = P[2] - z, l = Math.hypot(a, b, c) || 1, w2 = Math.atan2(a, c), p2 = Math.asin(clamp(b / l, -1, 1)); if (Math.abs(wrapPi(w2 - w)) + Math.abs(p2 - p) < .10) { w = w2; p = p2; } d = l; }   // from the muzzle exactly to the crosshair, as long as the drone points there
  if (F.bot >= 0 && real) { const k = .05 * (1.4 - B$.botSkill), n = () => (Math.random() + Math.random() - 1) * k; w += n(); p += n(); } const e = [x, y, z, w, clamp(d, 6, 400), p].map(v => Math.round(v * 1000) / 1000), seed = Math.floor(Math.random() * 1e6); if (real && !burst && !this.auto(G)) Net.cast('q', [F.id, ...e, seed]); this.shoot(F, e, seed, real);
};
Guns.shoot = function (F, [x, y, z, w, d, p], seed, real) {
  const G = F.V.gun, me = F.me, far = Math.hypot(x - truck.x, y - truck.y, z - truck.z), D = aimDir(w, p); F.shot[0] = 1; F.firedAt[0] = now(); if (F.local && G.kick) { F.T.vx -= D[0] * G.kick; F.T.vy -= D[1] * G.kick; F.T.vz -= D[2] * G.kick; }
  const r = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }; seed = seed * 2 + 1; r(); for (let i = 0; i < G.count; i++) this.shot(F, G, x, y, z, w + ((G.fan || 0) * (i - (G.count - 1) / 2) + (r() + r() - 1) * G.spread) / Math.max(.3, Math.cos(p)), d, p + (r() + r() - 1) * G.spread, i, r() * TAU, real);
  if (me && G.kick) cam.shake = Math.max(cam.shake, Math.min(.35, G.kick * .06)); const [name, vol, rate] = G.sound; if (G.kind !== 'oil') Sound.play(name, me ? vol : vol * .85, x, z, { rate, reach: 240 }); else if (now() > (F.hissAt || 0)) { F.hissAt = now() + .18; Sound.play(name, vol, x, z, { rate, reach: 160 }); } muzzleFire(F, x, y, z, w);
};
Guns.shot = function (F, G, x, y, z, w, d, p, i, ph, real) {   // v = speed over the ground, vy = up. Thrown things fall, the rest flies straight
  const q = { F, G, real, w, w0: w, p, x, y, z, v: G.speed * Math.cos(p), vy: G.speed * Math.sin(p), sp: G.speed, d, run: 0, age: 0, left: G.range, bounce: G.bounce || 0, ph, mesh: null, tick: 0 };
  if (this.arcs(G)) { const lob = G.kind === 'lob', l = clamp(d, lob ? 10 : 5, G.range), time = lob ? .7 + l / 75 : l / G.speed; q.v = l * Math.cos(p) / time; q.vy = (l * Math.sin(p) + 13 * time * time) / time; q.left = 1e9; }
  const c = G.kind === 'rocket' ? FIREWORK[i % 5] : G.color, m = q.mesh = shotModel(F, G, c); q.color = tmpC.set(c).toArray(); m.position.set(x, y, z); m.rotation.y = w; m.rotation.x = -p; if (G.kind === 'bullet') m.children[0].scale.z = .5; scene.add(m);
  q.born = now(); q.vy0 = q.vy; if (G.kind === 'oil') { const o = F.oilLast; if (o && q.born - o.born < 1.7 / G.rate) { o.next = q; q.lag = q.born - o.born; if (o.over) q.end = o.over; } F.oilLast = q; } this.shots.push(q);
};
const hitN3 = { x: 0, y: 0, z: 0, k: '' };
Guns.fly = function (q, dt, L) {
  const G = q.G, arc = this.arcs(G), x0 = q.x, y0 = q.y, z0 = q.z; q.age += dt; if (G.kind === 'rocket') q.w = q.w0 + Math.sin(q.age * 10 + q.ph) * .12 / Math.max(.3, Math.cos(q.p)); if (arc) q.vy -= 26 * dt; let nx = x0 + Math.sin(q.w) * q.v * dt, ny = y0 + q.vy * dt, nz = z0 + Math.cos(q.w) * q.v * dt, u = 1, D = null, wall = false, end = false; const A = [x0, y0, z0], len = Math.hypot(nx - x0, ny - y0, nz - z0); q.run += len;
  const n = Math.max(1, Math.ceil(len / 1.4)); for (let i = 1; i <= n; i++) { const k = i / n; if (sdf(lerp(x0, nx, k), lerp(y0, ny, k), lerp(z0, nz, k), hitN3) < .14) { wall = true; u = Math.max(0, k - .5 / n); break; } }
  const B = [nx, ny, nz]; for (const O of L) { if (O === q.F || q.skip === O) continue; const k = hitCar(O, A, B, G.size * .5); if (k <= 1 && k < u + 1e-6) { D = O; u = k; wall = false; } } nx = lerp(x0, nx, u); ny = lerp(y0, ny, u); nz = lerp(z0, nz, u);
  if (wall && !D) { const N = hitN3; let a = Math.sin(q.w) * q.v, b = q.vy, c = Math.cos(q.w) * q.v; const dn = a * N.x + b * N.y + c * N.z; if (q.bounce > 0 && dn < -.05 * q.sp) { q.bounce--; a -= 2 * dn * N.x; b -= 2 * dn * N.y; c -= 2 * dn * N.z; q.w = q.w0 = Math.atan2(a, c); q.v = Math.hypot(a, c); q.vy = b; nx += N.x * .2; ny += N.y * .2; nz += N.z * .2; this.sparks(nx, ny, nz, 5); Sound.play('clank', .4, nx, nz, { rate: 1.5, reach: 120 }); wall = false; } else end = true; }
  q.x = nx; q.y = ny; q.z = nz; if ((q.left -= arc ? 0 : q.sp * dt) <= 0) end = true; if (q.age > 8) end = true; const out = q.left <= 0 && !wall, sand = wall && hitN3.k === 'sand';
  { const m = q.mesh, o = m.userData, go = Math.hypot(nx - x0, nz - z0), dy = ny - y0; m.position.set(nx, ny, nz); m.rotation.y = q.w; if (go + Math.abs(dy) > .01) { const e = -Math.atan2(dy, go); m.rotation.x = q.age < dt * 1.5 ? e : lerp(m.rotation.x, e, .5); } if (o.long) { const far = Math.hypot(nx - camera.position.x, ny - camera.position.y, nz - camera.position.z), t = m.children[0]; t.scale.z = Math.min(o.long, q.run + .4); t.scale.x = t.scale.y = o.wide ??= t.scale.x; m.scale.x = m.scale.y = 1 + far / 70; } if (o.spin) o.spin.rotation.y = q.age * 38; if (o.tumble) { m.rotation.x = 0; o.tumble.rotation.set(q.age * 9.5, 0, q.age * 2.3 + q.ph); o.lamp.visible = Math.sin(q.age * 34) > 0; } shotTrail(q, x0, y0, z0, nx, ny, nz); }
  if (!D && !end) return true;
  if (G.kind === 'can') { if (q.real && !out && q.F.V.gun === q.G) Hazard.land(q, D, nx, ny, nz); return false; } if (G.kind === 'oil') { if (D) this.score(q, D, G.damage, 0, 0, true); else if (q.real && sand) Hazard.pour(q.F, nx, nz, true); return false; }
  if (G.radius) { Battle.blast(nx, nz, G.radius, 0, q.F.id, '', ny - .6); if (q.real) for (const O of L) { if (O === q.F || O.dead) continue; const d = farFrom(O, nx, ny, nz) / G.radius; if (d >= 1) continue; const x = O.T.x - nx, z = O.T.z - nz, l = Math.hypot(x, z, O.T.y - ny) || 1; this.score(q, O, G.damage * (1 - .6 * d), x / l * (1 - .6 * d), z / l * (1 - .6 * d)); } }
  else if (D) { this.sparks(nx, ny, nz, G.damage > 10 ? 9 : 2); this.score(q, D, G.damage, Math.sin(q.w), Math.cos(q.w)); if (q.F.me) Sound.play('clank', G.damage > 10 ? .5 : .14, undefined, 0, { rate: 1.25 }); }
  else if (!out) { if (sand) { Dust.puff(nx, ny + .1, nz, 0, 2.4, 0, .5); if (Math.random() < .5) Marks.add(nx, nz, .45); } else { Sparks.emit(nx, ny, nz, 3, 5); Dust.puff(nx, ny, nz, hitN3.x * 2, 1, hitN3.z * 2, .4, [.60, .45, .33]); } } return false;
};
Guns.bot = function (b, dt) {                  // computer pilots: they aim ahead, and shoot only when the nose points there
  const m = b.mind, T = b.T, G = b.V.gun, reach = Math.min(G.range * .92, 120); b.trigger = null;
  if ((m.look = (m.look || 0) - dt) < 0) { m.look = .5 + Math.random() * .5; const L = Battle.fighters().filter(O => O !== b && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe')).map(O => { const d = Math.hypot(O.T.x - T.x, O.T.y - T.y, O.T.z - T.z), l = d || 1; return [d * (O === m.foe ? .75 : 1) * (O.id === M.h ? .8 : 1), O, ray(T.x, T.y + 1.2, T.z, (O.T.x - T.x) / l, (O.T.y - T.y) / l, (O.T.z - T.z) / l, d) > d - 3]; }).sort((p, q) => (q[2] - p[2]) || p[0] - q[0]); m.foe = L[0]?.[1] || null; m.sees = !!L[0]?.[2]; }
  const O = m.foe; if (!O || O.dead) { b.aimPt = null; m.aim = null; return; } const P = this.lead(b, O); m.err ??= [0, 0, 0]; if (Math.random() < dt * 2) { const k = (1.25 - B$.botSkill) * 2.6; m.err = [0, 0, 0].map(() => (Math.random() - .5) * k); } b.aimPt = P.map((v, i) => v + m.err[i]); m.aim = b.aimPt;
  const d = Math.hypot(P[0] - T.x, P[1] - T.y, P[2] - T.z); m.dist = d; if ((m.burst = (m.burst ?? 1) - dt) < B$.botSkill - 1.1) m.burst = 1 + Math.random() * 2.5 * B$.botSkill; const wide = Math.max(.06, 1.8 / d); if (m.sees && (m.burst > 0 || !this.auto(G)) && b.off3 < wide && d < reach && !(G.kind === 'lob' && d < 10)) b.trigger = O;
};

/* ---- computer pilots ---- */
Pit.goal = function (b) {                      // where to: a toolbox when hurt, a shield on the way, else around the enemy
  const T = b.T, m = b.mind, t = now(), d = s => Math.hypot(s.x - T.x, s.y - T.y, s.z - T.z), find = (ok, far) => { let q = null, qd = far; SPOTS.forEach((s, i) => { if (!s.pit || s.down > t) return; const e = d(s); if (e < qd && ok(lying(i))) { qd = e; q = s; } }); return q && [q.x, q.y + .4, q.z, 1]; };
  let g = null; if (b.hp < b.max * .45) g = find(k => k === FIX, 170); if (!g) g = find(k => k === SHIELD ? b.slots.includes(0) : b.hp < b.max * .85, 45); if (g) return g;
  const O = m.foe; if (O && !O.dead) { const G = b.V.gun, ideal = Math.min(G.range * .5, { blade: 30, can: 24, oil: 22, lob: 42 }[G.kind] || 48); if (!m.orb || t > m.orbTo) { m.orb = Math.random() < .5 ? 1 : -1; m.orbTo = t + 2 + Math.random() * 3; m.lift = (Math.random() - .45) * 30; m.dash = Math.random() < b.V.ram * .16; } if (m.dash && t > (m.rest || 0)) { m.rest = m.orbTo + 4; m.push = t + 1.6; } if (m.dash && t < m.orbTo) return [O.T.x + O.T.vx * .4, O.T.y, O.T.z + O.T.vz * .4, 1];
    const x = T.x - O.T.x, z = T.z - O.T.z, a = Math.atan2(x, z) + m.orb * .75; return [O.T.x + Math.sin(a) * ideal, O.T.y + m.lift, O.T.z + Math.cos(a) * ideal, 0]; }
  if (!m.roam || t > m.roamTo) { const a = Math.random() * TAU, r = 25 + Math.random() * 45; m.roam = [ORB.X + Math.sin(a) * r, ORB.Y - 35 + Math.random() * 60, ORB.Z + Math.cos(a) * r, 0]; m.roamTo = t + 5; } return m.roam;
};
const pushN = { x: 0, y: 0, z: 0, k: '' };
Bot.move = function (b, h) {
  const T = b.T, m = b.mind, t = now(); T.fighter = b; const g = m.goal || [ORB.X, ORB.Y, ORB.Z, 0]; let x = g[0] - T.x, y = g[1] - T.y, z = g[2] - T.z; const l = Math.hypot(x, y, z) || 1, k = g[3] ? 1 / l : Math.min(1, l / 9) / l; x *= k; y *= k; z *= k; if (!g[3]) { x -= T.vx * .012; y -= T.vy * .012; z -= T.vz * .012; }
  for (const s of [.35, .9]) { const d = sdf(T.x + T.vx * s, T.y + 1.1 + T.vy * s, T.z + T.vz * s, pushN), lim = 5 + b.V.hl; if (d < lim) { const f = (lim - d) / lim * 1.7; x += pushN.x * f; y += pushN.y * f; z += pushN.z * f; if (pushN.k !== 'shell' && pushN.k !== 'sand') { const w = b.bot % 2 ? 1 : -1; x += pushN.z * f * .6 * w; z -= pushN.x * f * .6 * w; y += f * .25; } } }   // steer clear of what lies ahead
  for (const c of Hazard.cans) if (!c.O && c.down && c.F !== b) { const a = T.x - c.x, e = T.y - c.y, o = T.z - c.z, d = Math.hypot(a, e, o) || 1; if (d < 11) { x += a / d; y += e / d; z += o / d; } } if (b.blind) { x = Math.sin(t * 2); z = Math.cos(t * 2); }
  const A = m.aim && (m.dist || 0) < 130 ? m.aim : [T.x + T.vx * 3 + x * 9, T.y + T.vy * 2 + y * 6, T.z + T.vz * 3 + z * 9], ax = A[0] - T.x, ay = A[1] - T.y - .4, az = A[2] - T.z, s = lerp(.74, 1, B$.botSkill), r = Math.hypot(x, y, z), q = r > s ? s / r : 1; fly(b, h, { want: [x * q, y * q, z * q], yaw: Math.atan2(ax, az), pitch: Math.atan2(ay, Math.hypot(ax, az)), boost: t < (m.push || 0) || T.boost > .55 && l > 55 });
};

/* ---- a wrecked drone loses its lift: it tumbles down on fire and bursts on the ground ---- */
const Husk = { list: [],
  add(F) { const T = F.T, r = makeRig(F.me ? Net.kind : F.kind, F.me ? Net.paint : F.paint); r.dmg.value = 1; r.rpm = 0; r.blur.visible = r.wash.visible = false; this.list.push({ r, F, x: T.x, y: T.y, z: T.z, vx: T.vx * .7, vy: 3, vz: T.vz * .7, a: -T.pitch, b: T.yaw, c: T.roll, wa: (Math.random() - .5) * 5, wb: (Math.random() - .5) * 7, wc: (Math.random() - .5) * 5, t: 0, tick: 0 }); if (this.list.length > 6) this.end(this.list.shift()); },
  end(q) { Fx.boom(q.x, q.y, q.z, 5); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, v = 3 + Math.random() * 7; Smash.piece(q.x, q.y + .5, q.z, Math.sin(a) * v, 4 + Math.random() * 6, Math.cos(a) * v, .5, [PAINTS[q.r.paint], '#3a302c', RUSTED, IRON][i % 4]); } dropRig(q.r); },
  clear() { for (const q of this.list) dropRig(q.r); this.list.length = 0; },
  update(dt) { this.list = this.list.filter(q => { q.t += dt; q.vy -= 17 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.wa * dt; q.b += q.wb * dt; q.c += q.wc * dt; const d = sdf(q.x, q.y + 1, q.z, pushN) - 1.6; if (d < 0) { if (pushN.k === 'sand' || q.t > 4) { this.end(q); return false; } const vn = q.vx * pushN.x + q.vy * pushN.y + q.vz * pushN.z; if (vn < 0) { q.vx -= pushN.x * vn * 1.4; q.vy -= pushN.y * vn * 1.4; q.vz -= pushN.z * vn * 1.4; Sparks.emit(q.x, q.y, q.z, 12, 6); } q.x -= pushN.x * d; q.y -= pushN.y * d; q.z -= pushN.z * d; } q.r.root.position.set(q.x, q.y, q.z); q.r.root.rotation.set(q.a, q.b, q.c); if (q.F === Me && Me.dead && !Battle.watching) { truck.x = q.x; truck.y = q.y; truck.z = q.z; }
    for (q.tick += dt * 60; q.tick > 1; q.tick--) { const r = v => (Math.random() - .5) * v; if (Math.random() < .5) Dust.emit(q.x + r(2.4), q.y + 1 + r(1), q.z + r(2.4), r(2), 2, r(2), { life: .35, size: 1.5, grow: -1.2, alpha: .95, gravity: -2, drag: 1, color: Math.random() < .5 ? [1, .5, .12] : [1, .75, .3] }); else Dust.emit(q.x + r(2), q.y + 1.5, q.z + r(2), r(1), 2.5, r(1), { life: 1.8, size: 1.2, grow: 2.2, alpha: .6, gravity: -.4, drag: .8, color: [.15, .13, .12] }); } return true; }); },
};
{ const was = Battle.onWreck; Battle.onWreck = function (v, by) { const V = this.byId(v); if (V && !V.dead0 && Math.hypot(V.T.x - camera.position.x, V.T.z - camera.position.z) < 260 && game.mode === 'play') Husk.add(V); was.call(this, v, by); }; const u = Battle.update; Battle.update = function (dt) { u.call(this, dt); Husk.update(dt); if (M.ph === 'end') LOOK.let(); }; const c = Battle.clear; Battle.clear = function () { c.call(this); Husk.clear(); }; }

/* ---- the camera: behind the drone, looking exactly where you look. It leans a little into the turns and stays inside the dome ---- */
CONFIG.camera.views = [{ name: 'Behind', back: 13.5, up: 4.3, fov: 66 }, { name: 'Further back', back: 20, up: 6.6, fov: 62 }, { name: 'From the nose', back: 0, up: 0, fov: 78 }];
const cam3 = { roll: 0, p: new V3(), far: 1, yaw: 0, pitch: 0 };
updateCamera = function (dt, t) {
  const C = CONFIG.camera, T = truck, title = game.mode === 'title', v = C.views[cam.view] || C.views[0]; cam.shake *= Math.exp(-6 * dt); LOOK.frame(dt); const S = Me.dead && Battle.watching && Battle.byId(Battle.watching); if (S && !title) { LOOK.yaw = wrapPi(LOOK.yaw + wrapPi(S.T.yaw - LOOK.yaw) * damp(3, dt)); LOOK.pitch += ((S.T.nose || S.T.gp || 0) * .5 - LOOK.pitch) * damp(3, dt); }
  cam.yaw = LOOK.yaw; cam.turn = 0; const [dx, dy, dz] = LOOK.dir(), z = C.zoom * car.view * (camera.aspect < 1.2 ? 1.2 : 1), k = cam.init ? damp(26, dt) : 1; cam.look.x += (T.x + T.vx * .03 - cam.look.x) * k; cam.look.y += (T.y + 1.2 - cam.look.y) * k; cam.look.z += (T.z + T.vz * .03 - cam.look.z) * k; cam.init = true;
  if (!title) {
    const p = LOOK.pitch, ux = -Math.sin(LOOK.yaw) * Math.sin(p), uy = Math.cos(p), uz = -Math.cos(LOOK.yaw) * Math.sin(p), nose = v.back === 0 && !Me.dead; let bx, by, bz, L;
    if (nose) { const q = DRONE[Net.kind], z = car.hl * .9; camera.position.set(T.x + Math.sin(T.yaw) * z, T.y + 1.35, T.z + Math.cos(T.yaw) * z); } else { const back = v.back * z * (1 + (T.boosting ? .10 : 0)), up = v.up * z; bx = -dx * back + ux * up; by = -dy * back + uy * up; bz = -dz * back + uz * up; L = Math.hypot(bx, by, bz); const s = ray(cam.look.x, cam.look.y, cam.look.z, bx / L, by / L, bz / L, L, .9) / L; cam3.far += (s - cam3.far) * (s < cam3.far ? damp(22, dt) : damp(3.5, dt)); if (!Number.isFinite(cam3.far)) cam3.far = 1; const f = Math.min(cam3.far, s + .06); camera.position.set(cam.look.x + bx * f, cam.look.y + by * f, cam.look.z + bz * f); }
    rig.root.visible = !Me.dead && !nose; const a = cam.shake * .5; camera.position.x += Math.sin(t * 61) * a; camera.position.y += Math.sin(t * 73) * a; camera.up.set(0, 1, 0); camera.lookAt(camera.position.x + dx, camera.position.y + dy, camera.position.z + dz); cam3.roll += ((T.tL || 0) * (nose ? .4 : .08) + (nose ? T.barrel : 0) - cam3.roll) * damp(nose ? 20 : 6, dt); camera.rotateZ(-cam3.roll);
    const f = v.fov + 9 * smooth(8, 45, T.speed) + (T.boosting ? 5 : 0); cam.fov += (f - cam.fov) * damp(4, dt); if (Math.abs(camera.fov - cam.fov) > .01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); } if (cam.titled) { Ring.hide(); cam.titled = false; camera.clearViewOffset(); }
  } else { const [far, wr] = Ring.size(), R = far * 1.22, a = cam.stage, x = T.x + Math.sin(a) * R, zz = T.z + Math.cos(a) * R; Ring.update(dt); camera.up.set(0, 1, 0); camera.position.set(x, T.y + R * .10 + 1, zz); camera.lookAt(T.x, T.y + 1.4 + wr * .5, T.z); if (camera.fov !== 38) { camera.fov = 38; camera.updateProjectionMatrix(); } const w = innerWidth, h = innerHeight; camera.setViewOffset(w, h, 0, h * .10, w, h); cam.titled = true; }
  camera.updateMatrixWorld(); Dust.points.material.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360)); sky.position.copy(camera.position);
  // the shadow map covers a wide piece around you
  const px = 190 / (sun.shadow.mapSize.x || 1024), py = 120 / (sun.shadow.mapSize.y || 1024), cx = T.x + dx * 22, cy = T.y + dy * 22, cz = T.z + dz * 22; sunR.set(0, 1, 0).cross(SUN).normalize(); sunU.crossVectors(SUN, sunR); const pr = cx * sunR.x + cz * sunR.z, pu = cx * sunU.x + cy * sunU.y + cz * sunU.z, dr = Math.round(pr / px) * px - pr, du = Math.round(pu / py) * py - pu; sun.target.position.set(cx, cy, cz).addScaledVector(sunR, dr).addScaledVector(sunU, du); sun.position.copy(sun.target.position).addScaledVector(SUN, 215);
};
{ const S = sun.shadow.camera; S.top = 60; S.bottom = -60; S.near = 5; S.far = 420; S.updateProjectionMatrix(); }
{ const g = resume, p = pause; resume = function () { g(); LOOK.grab(); }; pause = function () { p(); LOOK.let(); }; }
