/* ---- moves: Q and E. Most cars roll to the side, the heavy ones throw their shoulder at whoever stands there. Both shake off canisters ---- */
const HOP = {
  go(F, side) {                                // side: 1 = left, -1 = right. The heavier the car, the shorter the hop
    const T = F.T, H = CONFIG.moves.roll, t = now(), sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), w = 1 / Math.sqrt(1 + heavy(F.V) * 1.2); if (!T.grounded || t < (T.hopNext || 0) || F.dead) return false;
    T.vx += cs * H.side * side * w; T.vz -= sn * H.side * side * w; T.vy = H.up * (.55 + .45 * w); T.fly = T.y + .16; T.grounded = false; T.airTime = 0; T.hopNext = 1e9; T.hop = { b: -side, k: 0 }; T.yawRate *= .3;
    const near = clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 120, 0, 1); if (near) { Sound.blip('sine', 130, 360, .16, .28 * near); for (let i = 0; i < 9; i++) { const a = Math.random() * TAU; Dust.puff(T.x + Math.cos(a), T.y + .2, T.z + Math.sin(a), Math.cos(a) * 5 - T.vx * .2, 1.2, Math.sin(a) * 5 - T.vz * .2, .9, T.surface?.color || DUST); } } return true;
  },
  turn(T, h) { const q = T.hop; q.k = Math.min(1, q.k + h / CONFIG.moves.roll.seconds); T.flip = 0; T.barrel = q.b * q.k * q.k * (3 - 2 * q.k) * TAU; if (q.k >= 1) { T.barrel = 0; T.hop = null; } },
  land(T) { if (!(T.hopNext > 1e8)) return false; T.hopNext = now() + (T.fighter?.V.roll || 1.3); if (T.hop) { T.hop = null; T.barrel = wrapPi(T.barrel); } return true; },   // true when it was a roll and not a jump
};
const Move = {
  side: 0, at: -1e9,
  press(side) { this.side = side; this.at = now(); },
  mine() { if (!this.side) return; if (now() - this.at > .2) { this.side = 0; return; } if (!Me.dead && !Battle.held() && this.go(Me, this.side)) this.side = 0; },   // pressed a little early, just before landing, still counts
  ready(F) { return F.T.grounded && now() >= (F.V.move === 'shove' ? F.shv?.next || 0 : F.T.hopNext || 0); },
  go(F, side) { const ok = F.V.move === 'shove' ? this.shove(F, side) : HOP.go(F, side); if (ok && Hazard.shake(F, side)) Net.cast('u', [F.id, side]); return ok; },
  clear(F) { F.shv = null; F.T.hop = null; F.T.hopNext = 0; },
  // --- the shoulder shove: the car throws itself sideways on its wheels. It dodges, takes far less damage for a moment and knocks away whatever stands there ---
  shove(F, side) {
    const t = now(), T = F.T, V = F.V, C = CONFIG.moves.shove; if (!T.grounded || F.dead || t < (F.shv?.next || 0)) return false; F.shv = { side, age: 0, next: t + C.seconds + V.roll, hit: false, vF: 0 }; F.fx.guard = t + C.guard;
    const near = clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 120, 0, 1); if (F.me) cam.shake = Math.max(cam.shake, .2); if (!near) return true; Sound.thud(.8 * near); Sound.blip('sawtooth', 70, 120, .22, .2 * near);
    const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); for (let i = 0; i < 16; i++) { const l = (i / 15 - .5) * 2 * V.hl, a = V.tw * -side; Dust.puff(T.x + sn * l + cs * a, T.y + .2, T.z + cs * l - sn * a, -cs * side * 6 + (Math.random() - .5) * 3, 1.5, sn * side * 6 + (Math.random() - .5) * 3, 1, DUST); } return true;
  },
  before(F, h) {                               // before a physics step: hold the sideways speed
    const q = F.shv; if (!q || !q.side) return; const T = F.T, C = CONFIG.moves.shove, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), vL = T.vx * cs - T.vz * sn, k = q.age / C.seconds, want = C.speed * q.side * (k < .7 ? 1 : 1 - (k - .7) / .3 * .6); q.vF = T.vx * sn + T.vz * cs;
    if (k >= 1 || !T.grounded || q.age > .06 && vL * q.side < Math.abs(want) * .4) { q.side = 0; return; }   // over, or it ran into something heavy
    T.vx = sn * q.vF + cs * want; T.vz = cs * q.vF - sn * want; if (F.me) T.leanV -= q.side * 26 * h; else T.lean -= q.side * .9 * h; q.age += h;
  },
  after(F, h) {                                // afterwards: sideways speed must not turn into forward speed
    const q = F.shv; if (!q || !q.side) return; const T = F.T, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), vF = T.vx * sn + T.vz * cs, d = clamp(vF - q.vF, -50 * h, 25 * h) - (vF - q.vF); T.vx += sn * d; T.vz += cs * d;
  },
};
/* Nitro: a quick push, then more speed for as long as the key stays down. The bar waits a moment and then fills by itself. Empty ends it until the key is pressed again */
const Nitro = {
  on: false, was: false, left: 0, next: 0, idle: 0, t: 0,
  frame(want) {
    const N = CONFIG.boost, t = now(), dt = clamp(t - this.t, 0, .1), T = truck; this.t = t; if (Me.dead || game.mode !== 'play') want = false; if (!want || T.boost <= 0) { this.on = false; this.left = 0; }
    if (want && !this.was && T.boost >= N.least && !Battle.held() && !on(Me, 'jam')) { this.on = true; if (t >= this.next) { T.boost = Math.max(.01, T.boost - N.pushCost); this.left = N.pushSeconds; this.next = t + N.pushRest; cam.shake = Math.max(cam.shake, .16); Sound.blip('sawtooth', 90, 260, .2, .25); } }
    this.was = want; if (this.on) this.idle = 0; else if ((this.idle += dt) > N.wait) T.boost = Math.min(1, T.boost + dt / N.fill); return this.on;
  },
  step(h) { if (this.left <= 0) return; const N = CONFIG.boost, k = Math.min(h, this.left) / N.pushSeconds * N.push; this.left -= h; if (!truck.grounded) return; truck.vx += Math.sin(truck.yaw) * k; truck.vz += Math.cos(truck.yaw) * k; },   // spread over a moment, so it feels like a push and not a jump
};

