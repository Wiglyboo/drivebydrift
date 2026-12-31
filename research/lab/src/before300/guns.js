
/* ===== 17. EVERY CAR ITS OWN CHARACTER AND ITS OWN GUN ===============================
   All numbers are in CARS. gun: damage per hit, count = pieces per shot, burst = shots per press of the trigger, rate = presses per second,
   shots = presses until it overheats, cool = seconds until it works again, swing = how fast the turret turns (rad/s), kick = recoil, push = shove on the target */
const CARS = /*CARS*/;
for (const k in CARS) { const c = CARS[k], v = VEH[k]; Object.assign(v, { weight: c.weight, top: c.top * CONFIG.truck.pace, boost: c.boost * CONFIG.truck.pace, grip: c.grip, turn: c.turn, quick: c.quick, stop: c.brake, ram: c.ram, roll: c.roll, move: c.move, hp: c.hp, engine: CONFIG.truck.engine * CONFIG.truck.acceleration * Math.pow(2.2 / c.weight, CONFIG.truck.weightAccel) }); }

/* What each gun looks like. g = the gun, x = 0 is its middle, +z is forward. Returns [height, length, spinning part] */
const GUNS3D = {
  Pickup(g, W) { g.box(.34, .34, .8, DARK, { p: [0, .66, -.1] }).box(.36, .3, .4, '#6d7a45', { p: [.38, .6, -.14] }).taper(1, .62, .07, .82, 1, W, { p: [0, .76, .34], r: [-.14, 0, 0] }); return [.66, 1.6, [5, .1, .04, 1.25, '#6f6a6c', IRON]]; },
  Rig(g) {
    g.box(1.15, .62, 1.15, RUSTED, { p: [0, .84, -.35] }).cyl(.29, .4, 2.5, 14, '#5b5456', { p: [0, .9, 1.1], r: FWD }).cyl(.45, .45, .46, 12, IRON, { p: [0, .9, 2.4], r: FWD }).cyl(.3, .3, .48, 12, HOLE, { p: [0, .9, 2.41], r: FWD, ink: false });
    for (const z of [.4, 1.25]) g.cyl(.46, .46, .14, 14, RED, { p: [0, .9, z], r: FWD }); for (const s of [1, -1]) { g.cyl(.24, .24, 1.1, 12, '#d5c3a0', { p: [.8 * s, .82, -.3], r: FWD }).cyl(.26, .26, .12, 12, RED, { p: [.8 * s, .82, -.3], r: FWD }).cyl(.07, .07, 1.3, 7, CHROME, { p: [.3 * s, 1.24, .55], r: FWD }); } g.skull(0, 1.42, .2, .5); return [.9, 2.7];
  },
  Brute(g, W) {
    g.box(1, .52, .8, W, { p: [0, .82, -.25] }).box(1.04, .1, .84, DARK, { p: [0, .82, -.25], ink: false }); for (const x of [-.27, .27]) g.cyl(.28, .2, 1.5, 12, IRON, { p: [x, .84, .75], r: FWD }).cyl(.31, .31, .14, 12, GOLD, { p: [x, .84, 1.42], r: FWD }).cyl(.22, .22, .16, 12, HOLE, { p: [x, .84, 1.43], r: FWD, ink: false }).cyl(.25, .25, .1, 12, GOLD, { p: [x, .84, .4], r: FWD }); return [.84, 1.5];
  },
  Camper(g) {
    g.box(1.15, .5, .9, '#8b6850', { p: [0, .78, -.15] }).box(1.18, .07, .93, CHROME, { p: [0, .78, -.15] }).box(.3, .06, .1, DARK, { p: [0, 1.07, -.15] }).taper(.3, 1.2, .07, .35, 1, GOLD, { p: [.72, 1, -.2], r: [-.16, 0, -.1] });
    ['#d8412f', '#e0a238', '#3f8f8a', '#f7efdf', '#5078a8'].forEach((c, i) => { const x = (i - 2) * .21; g.cyl(.095, .095, 1, 9, c, { p: [x, .82, .45], r: FWD }); tube(g, x, .82, .97, .085, c); }); return [.82, 1.1];
  },
  Bus(g, W) {
    g.box(1.5, .4, .95, W, { p: [0, .72, -.1] }).box(1.53, .09, .98, DARK, { p: [0, .72, -.1], ink: false }); for (const x of [-.5, 0, .5]) { g.cyl(.24, .24, 1.1, 12, '#5b5456', { p: [x, 1.12, .15], r: [.7, 0, 0] }).cyl(.29, .29, .14, 12, DARK, { p: [x, 1.51, .47], r: [.7, 0, 0] }).cyl(.2, .2, .16, 12, HOLE, { p: [x, 1.515, .475], r: [.7, 0, 0], ink: false }); } return [1.5, .55];
  },
  Interceptor(g, W) { g.taper(.95, .26, 1.1, .75, .75, W, { p: [0, .4, -.05] }).box(.06, .03, .9, RED, { p: [0, .54, -.1], ink: false }); for (const x of [-.26, .26]) g.cyl(.065, .085, 1.4, 8, CHROME, { p: [x, .42, .85], r: FWD }).cyl(.12, .12, .24, 8, DARK, { p: [x, .42, 1.5], r: FWD }).cyl(.15, .15, .3, 8, DARK, { p: [x, .42, .45], r: FWD }); return [.42, 1.65]; },
  Scrapper(g) {
    g.box(1.05, .09, 1.45, IRON, { p: [0, .58, .15] }).box(.7, .09, .9, RUSTED, { p: [0, .9, -.15], r: [0, .05, 0] }).box(.12, .36, 1.4, RUSTED, { p: [.5, .74, .15] }).box(.12, .36, 1.4, '#8b8176', { p: [-.5, .74, .15] }).cyl(.2, .2, .4, 9, IRON, { p: [0, .98, -.4] }).box(.3, .3, .3, '#8b6850', { p: [.66, .7, -.45], r: [0, .3, 0] }); return [.74, 1.2, 'saw'];
  },
  Rally(g, W) { g.taper(.36, .32, 1.05, .8, .85, W, { p: [0, .56, -.05] }).box(.1, .03, .85, RED, { p: [0, .735, -.05], ink: false }).cyl(.05, .065, 1.15, 8, DARK, { p: [0, .57, .95], r: FWD }).cyl(.095, .095, .26, 8, '#8d929a', { p: [0, .57, 1.5], r: FWD }).cyl(.07, .07, .4, 8, DARK, { p: [0, .84, -.05], r: FWD }).box(.05, .3, .35, '#fff1c8', { p: [.2, .54, -.2] }); return [.57, 1.65]; },
  Hotrod(g, W) {
    for (const x of [-.27, .27]) g.cyl(.2, .2, .85, 12, W, { p: [x, .68, -.45], r: FWD }).cyl(.21, .21, .08, 12, CHROME, { p: [x, .68, -.2], r: FWD }).cyl(.21, .21, .08, 12, CHROME, { p: [x, .68, -.7], r: FWD }).cyl(.05, .05, .5, 7, CHROME, { p: [x * .55, .66, .15], r: [Math.PI / 2, 0, 0] });
    g.cyl(.075, .11, 1, 10, CHROME, { p: [0, .66, .55], r: FWD }).cyl(.21, .1, .34, 12, DARK, { p: [0, .66, 1.15], r: FWD }).cyl(.16, .16, .35, 12, HOLE, { p: [0, .66, 1.16], r: FWD, ink: false }).cyl(.01, .07, .24, 7, '#ffb23e', { p: [0, .48, 1.32], ink: false }).skull(0, .98, .1, .38); return [.66, 1.4];
  },
  Hearse(g) {
    g.taper(.6, .4, .6, .86, 1, '#6b4a38', { p: [0, .76, .3] }).taper(.6, .4, .95, .8, .92, '#6b4a38', { p: [0, .76, -.4] }).box(.66, .05, 1.4, '#54382a', { p: [0, .56, -.08] }).box(.08, .03, .8, GOLD, { p: [0, .97, -.3], ink: false }).box(.32, .03, .08, GOLD, { p: [0, .97, -.12], ink: false });
    g.cyl(.065, .1, 2.4, 10, DARK, { p: [0, .78, 1.6], r: FWD }).cyl(.12, .12, .3, 10, CHROME, { p: [0, .78, 2.75], r: FWD }).cyl(.085, .085, .7, 10, GOLD, { p: [0, 1.12, .3], r: FWD }).cyl(.11, .11, .1, 10, DARK, { p: [0, 1.12, .66], r: FWD }).beam([0, .95, .15], [0, 1.1, .15], .06, CHROME).beam([0, .95, .45], [0, 1.1, .45], .06, CHROME); return [.78, 2.95];
  },
  Buggy(g, W) { g.box(.22, .22, .55, IRON, { p: [0, .6, -.1] }).box(.26, .22, .28, '#4a3a34', { p: [.24, .56, -.12] }); for (const x of [-.18, .18]) g.beam([x, .76, -.3], [x, .76, .45], .05, W).beam([x, .76, .45], [x, .5, .45], .05, W); g.beam([-.18, .76, .45], [.18, .76, .45], .05, W); return [.6, 1.25, [4, .065, .03, .9, '#8d8785', IRON]]; },
};
mountGuns = (R, kind, add) => {
  const z = MOUNT[kind], W = PAINTS[R.paint] || PAINTS.White; if (!ROOF[kind]) { R.body.updateMatrixWorld(true); const h = new THREE.Raycaster(new V3(.02, 9, z), new V3(0, -1, 0)).intersectObject(R.body.children[0], false)[0]; ROOF[kind] = h ? h.point.y : 1.8; }
  const t = R.turret = new THREE.Group(), gun3 = R.gun3 = new THREE.Group(), foot = new Builder(), skip = new Builder(), g = new Builder(), k = R.gunScale = { Rig: 1.35, Bus: 1.2, Brute: 1.2, Buggy: .95 }[kind] || 1.1;
  t.position.set(0, ROOF[kind], z); t.scale.setScalar(k); R.turretY = ROOF[kind]; R.turretZ = z; R.body.add(t); t.add(gun3); R.arms = [gun3, gun3]; R.barrels = new THREE.Group();
  GUNSTYLE[kind](foot, skip, skip, W); const [y, len, spin] = GUNS3D[kind](g, W); R.gunY = y; R.gunLen = len; add(foot, R.mat, t); add(g, R.mat, gun3); R.barrels.position.set(0, y, 0); gun3.add(R.barrels); R.saw = spin === 'saw';
  if (R.saw) { R.barrels.position.z = .55; const q = new Builder(); q.cyl(.42, .42, .05, 14, '#d8d2c6', {}).cyl(.12, .12, .08, 8, RED, { ink: false }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.box(.12, .05, .12, '#d8d2c6', { p: [Math.sin(a) * .43, 0, Math.cos(a) * .43], r: [0, a + .6, 0], ink: false }); } add(q, propMat, R.barrels); }
  else if (spin) { const [n, r, w, l, metal, ring] = spin, q = new Builder(); for (let i = 0; i < n; i++) { const a = i / n * TAU; q.cyl(w, w, l, 6, metal, { p: [Math.cos(a) * r, Math.sin(a) * r, .3 + l / 2], r: FWD, ink: false }); } for (const f of [.42, .95]) q.cyl(r + w * 1.4, r + w * 1.4, .09, 10, ring, { p: [0, 0, .3 + l * f], r: FWD }); add(q, propMat, R.barrels); }
};

/* ----- targets: parked cars, and one that drives in a circle ----- */
const DUMMIES = [['Pickup', 'Blue', 0, 62, 1.57], ['Buggy', 'Mustard', 24, 45, .4], ['Rig', 'Olive', -36, 52, .7], ['Bus', 'Mustard', 52, 8, -.3], ['Rally', 'White', -52, -8, 0, 22]].map(([kind, paint, x, z, yaw, circle], i) => {
  const V = VEH[kind], T = { x, z, yaw, y: 4, vx: 0, vz: 0, yawRate: 0 }, tag = document.createElement('div'); tag.className = 'labTag'; tag.innerHTML = '<em>\u27a4</em><b></b><i><u></u></i>'; document.body.append(tag);
  return { id: 'dummy' + i, kind, V, T, fx: {}, home: [x, z, yaw], circle, turn: 0, hp: V.hp, max: V.hp, dead: false, paused: false, back: 0, ramAt: 0, lost: 0, lostAt: -9, tag, rig: makeRig(kind, paint) };
});
/* ----- the shoulder shove: what Q and E do in the heavy cars -----
   The car throws itself sideways on its wheels. It dodges, it takes far less damage for a moment, and it knocks away whatever stands there */
const SHOVE = { speed: { Rig: 16, Bus: 15.5, Brute: 17 }, seconds: .4, guard: .5, through: .2, damage: 12, push: 11, spin: 4.5 };   // m/s sideways, how long, seconds of protection, share of damage that still gets through, damage x ram power, push and spin on the other car
const shv = { side: 0, age: 0, next: 0, guard: -9, hit: false, vF: 0 };
function shoveGo(side) {
  const t = now(), T = truck; if (!T.grounded || t < shv.next) return false; Object.assign(shv, { side, age: 0, next: t + SHOVE.seconds + car.roll, guard: t + SHOVE.guard, hit: false });
  cam.shake = Math.max(cam.shake, .2); Sound.thud(.8); Sound.blip('sawtooth', 70, 120, .22, .2); const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); for (let i = 0; i < 16; i++) { const l = (i / 15 - .5) * 2 * car.hull[0], a = car.tw * -side; Dust.puff(T.x + sn * l + cs * a, T.y + .2, T.z + cs * l - sn * a, -cs * side * 6 + (Math.random() - .5) * 3, 1.5, sn * side * 6 + (Math.random() - .5) * 3, 1, DUST); } return true;
}
function shoveBefore(h) {                      // before a physics step: hold the sideways speed
  if (!shv.side) return; const T = truck, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), vL = T.vx * cs - T.vz * sn, k = shv.age / SHOVE.seconds, want = SHOVE.speed[labCar] * shv.side * (k < .7 ? 1 : 1 - (k - .7) / .3 * .6); shv.vF = T.vx * sn + T.vz * cs;
  if (k >= 1 || !T.grounded || shv.age > .06 && vL * shv.side < Math.abs(want) * .4) { shv.side = 0; return; }   // over, or it ran into something heavy
  T.vx = sn * shv.vF + cs * want; T.vz = cs * shv.vF - sn * want; T.leanV -= shv.side * 26 * h; shv.age += h;
}
function shoveAfter(h) {                       // afterwards: sideways speed must not turn into forward speed
  if (!shv.side) return; const T = truck, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), vF = T.vx * sn + T.vz * cs, d = clamp(vF - shv.vF, -50 * h, 25 * h) - (vF - shv.vF); T.vx += sn * d; T.vz += cs * d;
}

/* ----- your own health, and targets that shoot back (key G) ----- */
const mine = { hp: 100, safe: 0, blocked: 0, blockedAt: -9, at: -9 }; let shootBack = false;
addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && !e.metaKey && !e.ctrlKey) { shootBack = !shootBack; mine.hp = car.hp; } });
function hurtMe(d, nx, nz, push) {
  const t = now(); if (t < mine.safe) return; if (t < shv.guard) { mine.blocked = (t - mine.blockedAt < 1.5 ? mine.blocked : 0) + d * (1 - SHOVE.through); mine.blockedAt = t; d *= SHOVE.through; push *= SHOVE.through; Sound.play('clank', .35, undefined, 0, { rate: .6 }); }
  mine.hp -= d; mine.at = t; truck.vx += nx * push; truck.vz += nz * push; cam.shake = Math.max(cam.shake, Math.min(.5, d * .012)); if (mine.hp > 0) return;
  Fx.boom(truck.x, truck.y, truck.z, 5); resetTruck(); mine.safe = t + 2;
}
const foeGuns = { Rig: [2.4, .6], Pickup: [1.1, .5], Rally: [1.3, .5] };   // who shoots back: seconds between shots or bursts, share of the normal damage
function shootMe(D, dt) {
  const f = foeGuns[D.kind]; if (!f || D.dead) return; const G = CARS[D.kind].gun, R = D.rig, T = D.T, t = now(), k = R.gunScale, bx = T.x + Math.sin(T.yaw) * R.turretZ, bz = T.z + Math.cos(T.yaw) * R.turretZ; D.aim ??= T.yaw;
  if (!shootBack || t < mine.safe) { D.aim += wrapPi(T.yaw - D.aim) * damp(3, dt); R.turret.rotation.y = wrapPi(D.aim - T.yaw); D.fireAt = t + .8 + Math.random(); D.rest = 0; return; }
  const far = Math.hypot(truck.x - bx, truck.z - bz), time = far / G.speed, d = Math.hypot(truck.x + truck.vx * time - bx, truck.z + truck.vz * time - bz), off = wrapPi(Math.atan2(truck.x + truck.vx * time - bx, truck.z + truck.vz * time - bz) - D.aim); D.aim = wrapPi(D.aim + clamp(off, -G.swing * dt, G.swing * dt)); R.turret.rotation.y = wrapPi(D.aim - T.yaw); D.recoil = (D.recoil || 0) * Math.exp(-6 * dt); R.gun3.position.z = -D.recoil * .4;
  if (t < D.fireAt || Math.abs(off) > .12 || far > G.range) return; const auto = G.shots > 20; D.rest = (D.rest || 0) + 1; D.fireAt = t + (auto ? D.rest % 10 ? 1 / G.rate : f[0] : G.burst > 1 && D.rest % G.burst ? .07 : f[0]);
  const s = Math.sin(D.aim), c = Math.cos(D.aim), x = bx + s * R.gunLen * k, z = bz + c * R.gunLen * k; makeShot(G, D.aim + (Math.random() + Math.random() - 1) * (G.spread + .012), x, T.y + R.turretY + R.gunY * k, z, truck.y + 1, Math.max(6, d - R.gunLen * k), 0, D, f[1]); D.recoil = 1;
  Sound.play(G.sound[0], G.sound[1], x, z, { rate: G.sound[2], reach: 240 }); Fx.add(new THREE.Mesh(G_BALL, flash('#ffb060')), .08, m => { m.position.set(x, T.y + R.turretY + R.gunY * k, z); m.scale.setScalar(G.radius ? 1.2 : .35); });
}

/* ----- what your shots did, also when the target is out of sight -----
   At the pointer: a cross and the damage so far. At the edge of the screen: an arrow to the car you hit, its health and the damage */
const hitMark = { el: null, sum: 0, at: -9, dead: false, beep: 0 };
function markHit(d, dead) {
  const t = now(), H = hitMark; if (H.dead && !dead && t - H.at < .9) return; H.sum = t - H.at < .8 && !H.dead ? H.sum + d : d; H.at = t; H.dead = dead; if (t < H.beep && !dead) return; H.beep = t + .09;
  if (dead) { Sound.blip('square', 520, 520, .09, .16); Sound.blip('square', 780, 780, .16, .16, .09); } else { const k = clamp(d / 40, 0, 1); Sound.blip('square', 1500 - k * 700, 1100 - k * 600, .045 + k * .05, .07 + k * .09); }
}
function drawHit() {
  const H = hitMark, e = H.el ??= (() => { const q = document.createElement('div'); q.id = 'labHit'; q.innerHTML = '<svg viewBox="-20 -20 40 40"><path d="M-17-17-8-8M17-17 8-8M-17 17-8 8M17 17 8 8"/></svg><b></b>'; document.body.append(q); return q; })();
  const age = now() - H.at, life = H.dead ? 1.3 : .8; if (age > life) { e.style.display = 'none'; return; } const [x, y] = Guns.seen ? Guns.mouse : [innerWidth / 2, innerHeight * .4], big = (H.dead ? 1.5 : 1) * (1 + .45 * Math.max(0, 1 - age / .12));
  e.style.display = ''; e.className = H.dead ? 'dead' : ''; e.style.opacity = clamp((life - age) / .3, 0, 1); e.style.transform = `translate(${x}px, ${y}px)`; e.firstChild.style.transform = `translate(-50%, -50%) scale(${big.toFixed(2)})`; setText(e.lastChild, H.dead ? 'Wrecked' : '-' + Math.max(1, Math.round(H.sum)));
}
function tagAt(D, t) {                         // the name and health over a car, or an arrow at the edge of the screen when you hit it out of sight
  const T = D.T, S = D.tag.style, fresh = t - D.lostAt < 2.5, V = Guns.V.set(T.x, T.y + D.rig.turretY + 2.4, T.z).project(camera), behind = V.z > 1, out = behind || Math.abs(V.x) > .97 || Math.abs(V.y) > .97, w = innerWidth, h = innerHeight; if ((out || D.dead) && !fresh) { S.display = 'none'; return; }
  let x = (V.x + 1) / 2 * w, y = (1 - V.y) / 2 * h; if (out) { let dx = V.x * w / 2, dy = -V.y * h / 2; if (behind) { dx = -dx; dy = -dy; } const side = w > 1100 ? 420 : 110, R = [dx < 0 ? w / 2 - side : w / 2 - side + 20, dy < 0 ? h / 2 - 70 : h / 2 - 190], k = Math.min(R[0] / (Math.abs(dx) || 1), R[1] / (Math.abs(dy) || 1)); x = w / 2 + dx * k; y = h / 2 + dy * k; D.tag.firstChild.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(2)}rad)`; }
  S.display = ''; D.tag.className = 'labTag' + (out ? ' edge' : '') + (D.dead ? ' dead' : ''); S.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${out ? -50 : -100}%)`;
  setText(D.tag.children[1], D.dead ? `${VEH_LABEL(D.kind)} wrecked` : `${VEH_LABEL(D.kind)} ${Math.ceil(D.hp)}${t - D.lostAt < 1.2 ? '  -' + Math.max(1, Math.round(D.lost)) : ''}${out ? `  ${Math.round(Math.hypot(T.x - truck.x, T.z - truck.z))} m` : ''}`); D.tag.lastChild.firstChild.style.width = D.hp / D.max * 100 + '%';
}
let targetsOn = true; Battle.fighters = () => targetsOn ? DUMMIES : [];
addEventListener('keydown', e => { if (e.code !== 'KeyT' || e.repeat || e.metaKey || e.ctrlKey) return; targetsOn = !targetsOn; for (const D of DUMMIES) { D.rig.root.visible = targetsOn && !D.dead; if (!targetsOn) D.tag.style.display = 'none'; } });
function hurt(D, d, nx, nz, push) {
  if (D === Me) { hurtMe(d, nx, nz, push); return; } if (D.dead) return; const t = now(); D.hp -= d; D.lost = t - D.lostAt < 1.2 ? D.lost + d : d; D.lostAt = t; D.T.vx += nx * push; D.T.vz += nz * push; if (push > 1) D.T.yawRate += (Math.random() - .5) * push * .3; markHit(d, D.hp <= 0); if (D.hp > 0) return;
  D.hp = 0; D.dead = true; D.back = t + 3; D.rig.root.visible = false; Fx.boom(D.T.x, D.T.y, D.T.z, 5);
}
function dummies(dt) {
  if (!targetsOn) return; const t = now();
  for (const D of DUMMIES) {
    const T = D.T; if (D.dead) { if (t < D.back) { tagAt(D, t); continue; } D.dead = false; D.hp = D.max; D.lost = 0; D.lostAt = -9; [T.x, T.z, T.yaw] = D.home; T.vx = T.vz = T.yawRate = 0; D.rig.root.visible = true; }
    if (D.circle) { D.turn += 16 / D.circle * dt; T.vx = Math.cos(D.turn) * 16; T.vz = -Math.sin(D.turn) * 16; T.x = D.home[0] + Math.sin(D.turn) * D.circle; T.z = D.home[1] + Math.cos(D.turn) * D.circle; T.yaw = Math.atan2(T.vx, T.vz); for (const w of D.rig.wheels) w.spin.rotation.x += 16 / w.r * dt; }
    else { const k = Math.exp(-2.6 * dt), H = LAB.half - 4; T.vx *= k; T.vz *= k; T.yawRate *= k; T.x = clamp(T.x + T.vx * dt, -H, H); T.z = clamp(T.z + T.vz * dt, -H, H); T.yaw += T.yawRate * dt; }
    T.y = groundAt(T.x, T.z); D.rig.root.position.set(T.x, T.y, T.z); D.rig.root.rotation.set(0, T.yaw, 0); D.rig.dmg.value = 1 - D.hp / D.max;
    shootMe(D, dt); tagAt(D, t);
  }
}
function ramming() {                           // every physics step: your car against the targets. The weight decides who moves, the ram power how much it hurts
  if (!targetsOn) return; const T = truck, A = car, m1 = A.weight;
  for (const D of DUMMIES) {
    const O = D.T, B = D.V, m2 = B.weight; if (D.dead || Math.abs(O.x - T.x) > 14 || Math.abs(O.z - T.z) > 14 || Math.abs(O.y - T.y) > 2) continue;
    for (const o of A.hull) for (const q of B.hull) {
      const dx = O.x + Math.sin(O.yaw) * q - T.x - Math.sin(T.yaw) * o, dz = O.z + Math.cos(O.yaw) * q - T.z - Math.cos(T.yaw) * o, d = Math.hypot(dx, dz) || .01, pen = A.rad + B.rad - d; if (pen <= 0) continue;
      const nx = dx / d, nz = dz / d, share = D.circle ? 1 : m2 / (m1 + m2); T.x -= nx * pen * share; T.z -= nz * pen * share; O.x += nx * pen * (1 - share); O.z += nz * pen * (1 - share);
      const toward = T.vx * nx + T.vz * nz, vn = toward - O.vx * nx - O.vz * nz; if (vn <= 0) continue; const j = 1.25 * vn / (1 / m1 + 1 / m2); T.vx -= j / m1 * nx; T.vz -= j / m1 * nz; O.vx += j / m2 * nx; O.vz += j / m2 * nz; O.yawRate += (Math.random() - .5) * vn * .08;
      const across = nx * Math.cos(T.yaw) - nz * Math.sin(T.yaw); if (shv.side && !shv.hit && across * shv.side > .5) {   // a shove: a fixed hit that throws the other car away and spins it
        shv.hit = true; D.ramAt = now() + .5; hurt(D, SHOVE.damage * A.ram * knob.shove / 100, 0, 0, 0); const p = SHOVE.push * Math.min(1.5, Math.sqrt(m1 / m2)); O.vx += nx * p; O.vz += nz * p; O.yawRate += (Math.random() < .5 ? -1 : 1) * SHOVE.spin * Math.min(1.3, Math.sqrt(m1 / m2)); Sound.crash(1.8, null, 1); cam.shake = Math.max(cam.shake, .4); sparks((T.x + O.x) / 2, T.y + 1, (T.z + O.z) / 2, 14);
      } else if (vn > B$.ramFrom && toward > 0 && now() > D.ramAt) { D.ramAt = now() + .4; hurt(D, Math.min(B$.ramMax, (vn - B$.ramFrom) * B$.ramDamage) * A.ram, 0, 0, 0); Sound.crash(clamp(vn / 9, .3, 2), null, 1); cam.shake = Math.max(cam.shake, Math.min(.5, vn * .025)); }
      if (D.dead) return;
    }
  }
}

/* ----- shooting ----- */
const gun = { yaw: 0, next: 0, heat: 0, lock: 0, at: -9, queue: [], side: 1, spin: 0, back: 0, dist: 40 }, shots = [];
const SHOT_MAT = {}, shotMat = c => SHOT_MAT[c] ??= new THREE.MeshBasicMaterial({ color: c }), BOX1 = new THREE.BoxGeometry(1, 1, 1), BALL1 = new THREE.IcosahedronGeometry(1, 1), DISC1 = new THREE.CylinderGeometry(1, 1, .14, 9);
const FIREWORK = ['#ff5a3c', '#ffc23e', '#4fd0c4', '#fff3d6', '#6ea8ff'];
function dropShot(q) { if (q.mesh) scene.remove(q.mesh); }
function swapGun() { for (const q of shots) dropShot(q); shots.length = 0; Object.assign(gun, { yaw: truck.yaw, next: now() + .2, heat: 0, lock: 0, queue: [], back: 0 }); mine.hp = car.hp; shv.side = 0; shv.next = 0; shv.guard = -9; }
function muzzleAt() { const R = rig, k = R.gunScale, s = Math.sin(gun.yaw), c = Math.cos(gun.yaw), bx = truck.x + Math.sin(truck.yaw) * R.turretZ, bz = truck.z + Math.cos(truck.yaw) * R.turretZ, side = (CARS[labCar].gun.twin || 0) * gun.side * k; return [bx + s * R.gunLen * k + c * side, truck.y + R.turretY + R.gunY * k, bz + c * R.gunLen * k - s * side]; }
function makeShot(G, w, x, y, z, ty, d0, i, foe = null, share = 1) {   // foe: the target that fired it, share: of the normal damage
  const q = { G, foe, k: share, w, w0: w, x, y, z, v: G.speed, vy: (ty - y) / (d0 / G.speed), age: 0, left: G.range, bounce: G.bounce || 0, ph: Math.random() * TAU, hit: new Set(), mesh: null, tick: 0, ex: 0, ez: 0 };
  if (G.kind === 'lob') { const d = clamp(d0, 14, G.range) + (i - 1) * 3.5, time = .7 + d / 75; q.v = d / time; q.vy = (4.2 - y + 13 * time * time) / time; q.left = 1e9; }
  if (G.kind === 'flame') { q.ex = truck.vx; q.ez = truck.vz; q.vy *= .5; }
  else { const c = G.kind === 'rocket' ? FIREWORK[i % 5] : G.color, m = q.mesh = new THREE.Mesh(G.kind === 'bullet' || G.kind === 'rocket' ? BOX1 : G.kind === 'blade' ? DISC1 : BALL1, shotMat(c)), s = G.size; m.scale.set(s, s, G.kind === 'bullet' ? 2 + G.speed * .012 : G.kind === 'rocket' ? 1.1 : s); if (G.kind === 'blade') m.scale.set(s, s, s); q.color = tmpC.set(c).toArray(); m.position.set(x, y, z); m.rotation.y = w; scene.add(m); }
  shots.push(q);
}
function fireOnce(G) {
  if (G.twin) gun.side = -gun.side; const [x, y, z] = muzzleAt(), O = Guns.lockOn, n = G.count, sn = Math.sin(gun.yaw), cs = Math.cos(gun.yaw), d0 = Math.max(6, gun.dist - rig.gunLen * rig.gunScale), ty = O ? O.T.y + 1 : groundAt(x + sn * d0, z + cs * d0) + .9;
  for (let i = 0; i < n; i++) {
    makeShot(G, gun.yaw + (G.fan || 0) * (i - (n - 1) / 2) + (Math.random() + Math.random() - 1) * G.spread, x, y, z, ty, d0, i);
  }
  gun.back = 1; gun.at = now(); truck.vx -= sn * G.kick; truck.vz -= cs * G.kick; if (G.kick) cam.shake = Math.max(cam.shake, Math.min(.45, G.kick * .08)); const [name, vol, rate] = G.sound; if (G.kind !== 'flame' || now() > (gun.hissAt || 0)) { gun.hissAt = now() + .18; Sound.play(name, vol, undefined, 0, { rate }); }
  if (G.kind === 'flame') return; const big = G.kind === 'shell' ? 1.3 : G.count > 1 ? .7 : G.damage > 20 ? .7 : .2 + G.size; Fx.add(new THREE.Mesh(G_BALL, flash('#ffe08a')), .05 + big * .04, m => { m.position.set(...muzzleAt()); m.scale.setScalar(big * (.8 + Math.random() * .4)); });
  if (big > .6) for (let i = 0; i < 8; i++) Dust.puff(x, y, z, sn * 7 + (Math.random() - .5) * 5, 1.5, cs * 7 + (Math.random() - .5) * 5, .5 + big * .4, [.8, .76, .72]);
}
function shooting(dt) {
  const G = CARS[labCar].gun, t = now(), R = rig; Guns.aimMe(); let ax = truck.x + Math.sin(Me.aimYaw) * Me.aimD, az = truck.z + Math.cos(Me.aimYaw) * Me.aimD; const O = Guns.lockOn, bx = truck.x + Math.sin(truck.yaw) * R.turretZ, bz = truck.z + Math.cos(truck.yaw) * R.turretZ;
  if (O) { const d = Math.hypot(O.T.x - bx, O.T.z - bz), time = G.kind === 'lob' ? .7 + d / 75 : d / G.speed; ax = O.T.x + O.T.vx * time; az = O.T.z + O.T.vz * time; }   // aim ahead of a moving car
  gun.dist = Math.hypot(ax - bx, az - bz); gun.yaw = wrapPi(gun.yaw + clamp(wrapPi(Math.atan2(ax - bx, az - bz) - gun.yaw), -G.swing * dt, G.swing * dt));
  if (gun.lock && t >= gun.lock) { gun.lock = 0; gun.heat = 0; Sound.play('clank', .4, undefined, 0, { rate: .8 }); } else if (!gun.lock && t - gun.at > Math.max(.8, 1.3 / G.rate)) gun.heat = Math.max(0, gun.heat - dt / G.cool);
  const want = keys.has('Mouse0') && !gun.lock; if (want) { if (gun.next < t - dt * 2) gun.next = t; for (let n = 0; n < 4 && gun.next <= t && !gun.lock; n++) { gun.next += 1 / G.rate; fireOnce(G); for (let b = 1; b < G.burst; b++) gun.queue.push(t + b * .06); gun.heat += 1 / G.shots; if (gun.heat > .9999) { gun.heat = 1; gun.lock = t + G.cool; Sound.play('hiss', .4); } } }
  while (gun.queue.length && gun.queue[0] <= t) { gun.queue.shift(); fireOnce(G); }
  gun.back *= Math.exp(-(G.damage > 20 ? 5 : 16) * dt); R.turret.rotation.y = wrapPi(gun.yaw - truck.yaw); R.gun3.position.z = -gun.back * (G.kind === 'shell' ? .55 : G.kick ? .3 : .08); gun.spin += ((want ? 34 : R.saw ? 5 : 0) - gun.spin) * damp(want ? 9 : 2.5, dt); if (R.saw) R.barrels.rotation.y += gun.spin * dt; else R.barrels.rotation.z += gun.spin * dt;
  const H = $('labHeat'); H.style.width = Math.round((gun.lock ? (gun.lock - t) / G.cool : gun.heat) * 100) + '%'; H.style.background = gun.lock ? '#e2412b' : '#ffb63a'; setText($('labGun').firstChild, G.name + (gun.lock ? ': too hot' : ''));
  const P = $('labHp'), guard = t < shv.guard; P.style.width = clamp(mine.hp / car.hp * 100, 0, 100) + '%'; P.style.background = guard ? '#bfe8ff' : t - mine.at < .15 ? '#fff' : '#6fbf5a'; setText($('labHpText'), `Health ${Math.ceil(mine.hp)} of ${car.hp}${guard ? '  protected' : ''}${t - mine.blockedAt < 1.5 ? `  blocked ${Math.round(mine.blocked)}` : ''}`);
}
function burstAt(q, x, y, z) {
  const G = q.G; Fx.boom(x, Math.max(groundAt(x, z), y - 1), z, G.radius); for (const D of targetsOf(q)) { if (D.dead) continue; let d = 1e9; for (const o of D.V.hull) d = Math.min(d, Math.hypot(D.T.x + Math.sin(D.T.yaw) * o - x, D.T.z + Math.cos(D.T.yaw) * o - z) - D.V.rad); d = Math.max(0, d); if (d >= G.radius) continue; const l = Math.hypot(D.T.x - x, D.T.z - z) || 1; hurt(D, q.k * G.damage * (1 - .6 * d / G.radius), (D.T.x - x) / l, (D.T.z - z) / l, G.push * (1 - .6 * d / G.radius) * Math.min(1.5, 3 / D.V.weight), q); }
}
function targetsOf(q) { return q.foe ? [Me] : Battle.fighters(); }
function sparks(x, y, z, n) { for (let i = 0; i < n; i++) Dust.emit(x, y, z, (Math.random() - .5) * 10, 2 + Math.random() * 5, (Math.random() - .5) * 10, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); }
function flyShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const q = shots[i], G = q.G; q.age += dt; if (G.kind === 'rocket') q.w = q.w0 + Math.sin(q.age * 10 + q.ph) * .12; const vx = Math.sin(q.w) * q.v + q.ex, vz = Math.cos(q.w) * q.v + q.ez, step = q.v * dt; let nx = q.x + vx * dt, nz = q.z + vz * dt, end = false, D = null, u = 1;
    if (G.kind === 'lob') q.vy -= 26 * dt; q.y += q.vy * dt; const floor = groundAt(nx, nz); if (G.kind === 'lob') { if (q.y < floor + .2) { q.y = floor + .2; end = true; } } else if (q.y < floor + .8) { q.y = floor + .8; q.vy = 0; }
    const lx = nx - q.x, lz = nz - q.z, l2 = lx * lx + lz * lz || 1e-6;
    for (const O of targetsOf(q)) { if (O.dead || q.hit.has(O) || Math.abs(q.y - O.T.y - 1.2) > 3) continue; for (const o of O.V.hull) { const cx = O.T.x + Math.sin(O.T.yaw) * o - q.x, cz = O.T.z + Math.cos(O.T.yaw) * o - q.z, k = clamp((cx * lx + cz * lz) / l2, 0, 1); if (Math.hypot(cx - lx * k, cz - lz * k) < O.V.rad + (G.kind === 'flame' ? .8 : G.size * .5) && (!D || k < u)) { D = O; u = k; } } }
    const H = LAB.half; if (!D && (Math.abs(nx) > H || Math.abs(nz) > H)) { if (q.bounce > 0) { q.bounce--; let a = Math.sin(q.w), b = Math.cos(q.w); if (Math.abs(nx) > H) { a = -a; nx = clamp(nx, -H, H); } if (Math.abs(nz) > H) { b = -b; nz = clamp(nz, -H, H); } q.w = Math.atan2(a, b); sparks(nx, q.y, nz, 5); Sound.play('clank', .4, nx, nz, { rate: 1.5 }); } else if (q.y < 8) end = true; }
    if (D) { nx = q.x + lx * u; nz = q.z + lz * u; } q.x = nx; q.z = nz; q.left -= step; if (q.left <= 0) end = true;
    if (G.kind === 'flame') {
      const k = 1 - q.left / G.range, c = Math.random(); Dust.emit(nx, q.y, nz, vx * .5, 1 + Math.random() * 2, vz * .5, { life: .16 + k * .22, size: .5 + k * 1.6, grow: 2.2, alpha: .95 - k * .4, gravity: 0, drag: 1, color: c < .3 ? [1, .9, .45] : c < .7 ? [1, .6, .15] : [.95, .3, .08] }); if (D) { q.hit.add(D); hurt(D, q.k * G.damage, 0, 0, 0, q); }
    } else {
      q.mesh.position.set(nx, q.y, nz); q.mesh.rotation.y = G.kind === 'blade' ? q.age * 30 : q.w; if ((q.tick += dt * 45) > 1 && (G.kind === 'shell' || G.kind === 'rocket' || G.kind === 'lob')) { q.tick = 0; if (G.kind === 'rocket') Dust.emit(nx, q.y, nz, 0, .5, 0, { life: .45, size: .45, grow: -.5, alpha: 1, gravity: 2, drag: 1, color: q.color }); else Dust.puff(nx, q.y, nz, 0, .4, 0, .5, [.8, .76, .72]); }
      if (D || end) { if (G.radius) burstAt(q, nx, q.y, nz); else if (D) { sparks(nx, q.y, nz, G.damage > 10 ? 9 : 2); hurt(D, q.k * G.damage, Math.sin(q.w), Math.cos(q.w), G.push * Math.min(1.5, 3 / D.V.weight), q); Sound.play('clank', G.damage > 10 ? .5 : .14, undefined, 0, { rate: 1.25 }); } else if (q.left > 0 || Math.random() < .5) Dust.puff(nx, q.y, nz, 0, 2, 0, .45); end = true; }
    }
    if (end) { dropShot(q); shots.splice(i, 1); }
  }
}
