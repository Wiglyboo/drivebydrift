function setTruck(x, z, yaw) {                 // put the truck somewhere, standing still and upright
  Object.assign(truck, { x, z, yaw, vx: 0, vy: 0, vz: 0, yawRate: 0, slide: 0, heaveV: -1.5, grounded: true, airTime: 0, flip: 0, barrel: 0, flipV: 0, barrelV: 0, spun: 0 });
  truck.groundY = truck.y = truck.fly = supportAt(x, z, 1e3); cam.yaw = yaw; Tracks.lift();
}
let lastReset = -1e9;
function resetTruck() {                        // R: stand the truck up; press again (or in the sea) for the nearest road
  const now = performance.now(), again = now - lastReset < 2500; lastReset = now; if (!again && truck.depth < .5) { setTruck(truck.x, truck.z, truck.yaw); return; }
  let best = null, bd = 1e18; for (const R of ROADS) R.pts.forEach((p, i) => { const d = (p.x - truck.x) ** 2 + (p.z - truck.z) ** 2; if (d < bd && !cityAt(p.x, p.z, 10)) { bd = d; const q = R.pts[(i + 1) % R.pts.length]; best = [p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z)]; } });
  setTruck(...best); cam.init = false; updateChunks(true);
}

function surfaceAt(T, x, z, y) {
  const S = CONFIG.surfaces, d = inland(x, z); T.depth = d < 70 ? Math.max(0, swash(x, z, uTime.value) - y) : 0;
  if (T.depth > 0.05) return S.water; if (d < 70 && y < 0.40) return S.wet; if (y > groundAt(x, z) + .25) return S.ramp;
  const c = cityAt(x, z); if (c) { const [a, b] = toCity(c, x, z), m = v => Math.abs(((v + BLOCK / 2) % BLOCK + BLOCK) % BLOCK - BLOCK / 2); return Math.min(m(a), m(b)) < WALK_W ? S.road : S.yard; }
  if (roadNear(x, z).dist < ROAD) return S.road; if (d < 45) return S.sand;
  return [S.dirt, S.sand, S.rock, S.grass, S.snow, S.salt][weigh(x, z)];
}

function stepTruck(h, input) {
  const T = truck, C = CONFIG.truck, S = CONFIG.steering, D = CONFIG.drift, A = CONFIG.air;
  const sin = Math.sin(T.yaw), cos = Math.cos(T.yaw);
  let vF = T.vx * sin + T.vz * cos, vL = T.vx * cos - T.vz * sin;                // forward, left
  const v0 = vF;
  T.steer += clamp(input.steer - T.steer, -h * (input.steer ? 5.5 : 8), h * (input.steer ? 5.5 : 8));

  // wheels on the ground (or on a ramp)
  const wh = T.wheelH;
  for (let i = 0; i < 4; i++) { const w = rig.wheels[i]; wh[i] = supportAt(T.x + sin * w.z + cos * w.x, T.z + cos * w.z - sin * w.x, T.y); }
  const front = (wh[0] + wh[1]) / 2, rear = (wh[2] + wh[3]) / 2, left = (wh[0] + wh[2]) / 2, right = (wh[1] + wh[3]) / 2, gy = (front + rear) / 2;
  const surf = T.surface = surfaceAt(T, T.x, T.z, gy);

@@GROUNDED@@
  } else {                                     // in the air: spin, flip and roll
    T.boosting = T.braking = false; T.slide *= Math.exp(-h);
    const trick = input.hand && T.airTime > .12, roll = trick && Math.abs(input.steer) > .1;
    T.yawRate += ((trick ? 0 : input.steer * A.spin) - T.yawRate) * damp(trick || input.steer ? 6 : 1.5, h);
    const wantF = trick && !roll ? (input.brake ? -A.flip : A.flip) : 0, wantB = roll ? -input.steer * A.roll : 0;
    T.flipV += (wantF - T.flipV) * damp(9, h); T.barrelV += (wantB - T.barrelV) * damp(9, h);
    T.flip += T.flipV * h; T.barrel += T.barrelV * h; T.spun += T.yawRate * h;
    // let go and it levels itself out, as long as there is time
    if (!wantF) T.flip += (Math.round(T.flip / TAU) * TAU - T.flip) * damp(A.level, h); if (!wantB) T.barrel += (Math.round(T.barrel / TAU) * TAU - T.barrel) * damp(A.level, h);
  }
  if (T.grounded && (T.flip || T.barrel)) { const k = damp(9, h); T.flip -= T.flip * k; T.barrel -= T.barrel * k; if (Math.abs(T.flip) + Math.abs(T.barrel) < .01) T.flip = T.barrel = 0; }

  T.yaw += T.yawRate * h;
  T.vx = vF * sin + vL * cos; T.vz = vF * cos - vL * sin;

  // --- the edge of the map: deep water pushes you back to the island ---
  const out = smooth(1.0, 2.6, T.depth) * 26; if (out) { const r = Math.hypot(T.x, T.z) || 1; T.vx -= T.x / r * out * h; T.vz -= T.z / r * out * h; }

  T.x += T.vx * h; T.z += T.vz * h;
  collide(T); Net.bump(T);

  // --- height, jumps and landings ---
  const groundV = clamp((gy - T.groundY) / h, -30, Math.min(19, 1 + T.speed * .75)); T.groundY = gy;
  // "fly" is where the truck would be if it were thrown. Small gaps are absorbed by the
  // suspension (STICK), so it only really leaves the ground over proper crests and ramps.
  const STICK = 0.12; T.vy -= C.gravity * h; T.fly += T.vy * h;
  const hit = groundV - T.vy, gap = T.fly - gy;
  if (gap <= 0) { T.fly = gy; T.vy = groundV; }
  if (gap <= STICK) {
    if (!T.grounded) {
      if (T.airTime > 0.18) { T.heaveV -= Math.min(hit, 14) * 0.42; cam.shake = Math.min(0.5, hit * 0.03); if (hit > 3) { Sound.thud(hit / 14); landDust(hit); } }
      const tilt = Math.max(Math.abs(wrapPi(T.flip)), Math.abs(wrapPi(T.barrel))), ok = tilt < A.forgive; if (game.mode === 'play') Stunts.land(T, ok);
      T.flip = wrapPi(T.flip); T.barrel = wrapPi(T.barrel); T.flipV = T.barrelV = T.spun = 0;
      if (!ok) { T.vx *= .35; T.vz *= .35; T.vy = 5; T.fly = gy + STICK + .05; cam.shake = .6; Sound.crash(1.2, null, 1); for (let i = 0; i < 10; i++) Smash.piece(T.x, T.y + 1, T.z, (Math.random() - .5) * 9, 3 + Math.random() * 4, (Math.random() - .5) * 9, .25, PAINTS[Net.paint]); }
    }
    T.grounded = true; T.airTime = 0; T.y = gy;
  } else { T.grounded = false; T.airTime += h; T.y = T.fly - STICK; }

  // --- body: attitude follows the wheels, with springs for roll, dive and bounce ---
  const follow = damp(T.grounded ? 14 : 1.2, h);
@@BODY@@
}

function landDust(hit) { for (let i = 0; i < 16; i++) { const a = Math.random() * TAU; Dust.puff(truck.x + Math.cos(a) * 1.4, truck.y + .2, truck.z + Math.sin(a) * 1.4, Math.cos(a) * 3 + truck.vx * .4, 1, Math.sin(a) * 3 + truck.vz * .4, .8 + hit * .05, truck.surface.color); } }

const hitN = { x: 0, z: 0, pen: 0, inside: false };
function touching(s, px, pz, R) {              // circle against a circle or a rotated box; fills hitN
  if (s.hx) {
    const c1 = Math.cos(s.yaw), s1 = Math.sin(s.yaw), dx = px - s.x, dz = pz - s.z, lx = dx * c1 - dz * s1, lz = dx * s1 + dz * c1;
    const qx = clamp(lx, -s.hx, s.hx), qz = clamp(lz, -s.hz, s.hz); let ex = lx - qx, ez = lz - qz, dist = Math.hypot(ex, ez);
    if (dist > R) return false; hitN.inside = dist < 1e-4;
    if (hitN.inside) { const ax = s.hx - Math.abs(lx), az = s.hz - Math.abs(lz); if (ax < az) { ex = Math.sign(lx) || 1; ez = 0; dist = -ax; } else { ex = 0; ez = Math.sign(lz) || 1; dist = -az; } } else { ex /= dist; ez /= dist; }
    hitN.x = ex * c1 + ez * s1; hitN.z = -ex * s1 + ez * c1; hitN.pen = R - dist; return true;
  }
  const dx = px - s.x, dz = pz - s.z, dist = Math.hypot(dx, dz) || 0.01; hitN.pen = R + s.r - dist; hitN.inside = false; if (hitN.pen <= 0) return false; hitN.x = dx / dist; hitN.z = dz / dist; return true;
}
function bounceOff(T, o, pen) {                // solid contact: push out, rebound, maybe spin a little
  const nx = hitN.x, nz = hitN.z, k = CONFIG.truck; T.x += nx * pen; T.z += nz * pen; const vn = T.vx * nx + T.vz * nz; if (vn >= 0) return;
  T.vx -= nx * vn * (1 + k.bounce); T.vz -= nz * vn * (1 + k.bounce);
  if (vn < -2.5 && !(T.hitCool > 0)) { T.hitCool = 0.4; T.heaveV += 1.4; T.yawRate += clamp((nx * Math.cos(T.yaw) - nz * Math.sin(T.yaw)) * o * -vn * 0.05, -1, 1); cam.shake = clamp(-vn * 0.03, 0.1, 0.6); Sound.thud(-vn / 16); landDust(4); }
}
const rampSide = {};
function collide(T) {                          // the truck is two circles, nose and tail
  if (T.hitCool > 0) T.hitCool -= 1 / 120;
  const cx = Math.floor(T.x / CHUNK), cz = Math.floor(T.z / CHUNK), B = CONFIG.breakables, M = CONFIG.truck.weight;
  for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) {
    const c = loaded.get(ckey(cx + gx, cz + gz)); if (!c) continue;
    for (let i = c.solids.length - 1; i >= 0; i--) {
      const s = c.solids[i]; if (!s) continue; const far = s.r + 3; if (Math.abs(s.x - T.x) > far || Math.abs(s.z - T.z) > far || T.y > s.top || T.y + 2 < s.y) continue;
      for (const o of [1.35, -1.35]) {
        if (!touching(s, T.x + Math.sin(T.yaw) * o, T.z + Math.cos(T.yaw) * o, 1.08)) continue;
        const speed = Math.hypot(T.vx, T.vz), vn = -(T.vx * hitN.x + T.vz * hitN.z), roof = hitN.inside && !T.grounded;   // came down through the roof
        const force = roof ? Math.max(speed, -T.vy, 9) : vn; if (force < .4 && !hitN.inside) { if (!PROPS_SOFT(s)) { T.x += hitN.x * hitN.pen; T.z += hitN.z * hitN.pen; } continue; }
        if (force > 1.2) s.hurt += (force / breakSpeed(s.t)) ** 2;
        if (s.hurt >= 1 || roof || PROPS_SOFT(s)) {      // it gives way. Momentum is shared with it, so heavy things cost more speed
          const keep = M / (M + s.t * B.slow), dx = speed > .5 ? T.vx / speed : -hitN.x, dz = speed > .5 ? T.vz / speed : -hitN.z, v = Math.max(force, speed);
          T.vx *= keep; T.vz *= keep; Smash.burst(s, dx, dz, v * Math.min(1, keep + .25)); Net.broke(s.id, dx, dz, v);
          const k = 1 - keep; T.heaveV += k * 2; if (k > .02) { cam.shake = Math.max(cam.shake, clamp(k * v * .04, .04, .7)); T.yawRate += (Math.random() - .5) * k * 1.5; }
          if (T === truck && game.mode === 'play') Stunts.smash(s, v); break;
        }
        const soft = s.hurt; bounceOff(T, o, hitN.pen); if (vn > 4) for (let q = 0; q < 5; q++) Smash.piece(T.x + Math.sin(T.yaw) * o * 1.6, T.y + .8, T.z + Math.cos(T.yaw) * o * 1.6, hitN.x * 4 + (Math.random() - .5) * 5, 3 + Math.random() * 3, hitN.z * 4 + (Math.random() - .5) * 5, .3, pick(s.it.p.bits, Math.random()));
      }
    }
  }
  for (const r of nearRamps) {                 // the tall sides and backs of ramps are solid
    if (Math.abs(r.x - T.x) > r.R + 3 || Math.abs(r.z - T.z) > r.R + 3) continue; rampSide.x = r.x; rampSide.z = r.z; rampSide.yaw = r.yaw; rampSide.hx = r.w / 2; rampSide.hz = r.l / 2;
    for (const o of [1.35, -1.35]) { const px = T.x + Math.sin(T.yaw) * o, pz = T.z + Math.cos(T.yaw) * o; if (!touching(rampSide, px, pz, 1.02)) continue; const e = hitN.pen - 1.02, ix = px - hitN.x * (hitN.inside ? 0 : -e + .02), iz = pz - hitN.z * (hitN.inside ? 0 : -e + .02), q = rampY(r, ix, iz); if (q > 0 && r.y + q > T.y + 1.25) bounceOff(T, o, hitN.pen); }
  }
}
const PROPS_SOFT = s => !!s.it.p.soft;

const poseV = new V3();
function poseTruck(T, rig, dt) {               // T is any truck state: yours or another player's
  rig.root.rotation.set(-T.pitch + T.flip, T.yaw, T.roll + T.barrel);
  if (T.flip || T.barrel) { poseV.set(0, .95, 0).applyEuler(rig.root.rotation); rig.root.position.set(T.x - poseV.x, T.y + .95 - poseV.y, T.z - poseV.z); } else rig.root.position.set(T.x, T.y, T.z);
