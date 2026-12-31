
/* ===== 17. EVERY CAR ITS OWN CHARACTER AND ITS OWN GUN ===============================
   All numbers are in CARS. gun: damage per hit, count = pieces per shot, burst = shots per press of the trigger, rate = presses per second,
   shots = presses until it overheats, cool = seconds until it works again, swing = how fast the turret turns (rad/s), kick = recoil, push = shove on the target */
const CARS = /*CARS*/;
for (const k in CARS) { const c = CARS[k], v = VEH[k]; Object.assign(v, { weight: c.weight, top: c.top * CONFIG.truck.pace, boost: c.boost * CONFIG.truck.pace, grip: c.grip, turn: c.turn, quick: c.quick, stop: c.brake, ram: c.ram, roll: c.roll, move: c.move, hp: c.hp, engine: CONFIG.truck.engine * CONFIG.truck.acceleration * Math.pow(2.2 / c.weight, CONFIG.truck.weightAccel) }); }

/* What each gun looks like. g = the gun, x = 0 is its middle, +z is forward. Returns [height, length, spinning part] */
const GUNS3D = {
  Pickup(g, W) { g.box(.34, .34, .8, DARK, { p: [0, .66, -.1] }).box(.36, .3, .4, '#6d7a45', { p: [.38, .6, -.14] }).taper(1, .62, .07, .82, 1, W, { p: [0, .76, .34], r: [-.14, 0, 0] }); return [.66, 1.6, [5, .1, .04, 1.25, '#6f6a6c', IRON]]; },
  Rig(g) {                                     // rocket launcher: a fat tube with the next rocket looking out, spare rockets on both sides
    g.box(1.1, .3, 1.5, RUSTED, { p: [0, .62, -.1] }).cyl(.46, .46, 2.5, 14, '#5d6b43', { p: [0, 1.02, .35], r: FWD }).cyl(.62, .46, .5, 14, DARK, { p: [0, 1.02, -1.1], r: [-Math.PI / 2, 0, 0] }).cyl(.53, .53, .2, 14, GOLD, { p: [0, 1.02, 1.55], r: FWD }).cyl(.53, .53, .16, 14, DARK, { p: [0, 1.02, .2], r: FWD }).cyl(.4, .4, .1, 14, HOLE, { p: [0, 1.02, 1.63], r: FWD, ink: false });
    g.cyl(.3, .3, .7, 12, '#efe2c6', { p: [0, 1.02, 1.75], r: FWD }).cyl(.03, .3, .62, 12, RED, { p: [0, 1.02, 2.4], r: FWD }).box(.3, .34, .4, DARK, { p: [.55, 1.42, .1] }).cyl(.11, .11, .1, 9, '#7fc4d6', { p: [.55, 1.44, .33], r: FWD });
    for (const s of [1, -1]) { g.cyl(.2, .2, 1.3, 10, '#efe2c6', { p: [.82 * s, .72, .05], r: FWD }).cyl(.02, .2, .42, 10, RED, { p: [.82 * s, .72, .9], r: FWD }).cyl(.21, .21, .12, 10, RED, { p: [.82 * s, .72, -.35], r: FWD }); for (const r of [0, Math.PI / 2]) g.box(.58, .04, .3, RED, { p: [.82 * s, .72, -.55], r: [0, 0, r + .78] }); } return [1.02, 2.3];
  },
  Brute(g, W) {                                // canister thrower: one short wide tube over a drum full of canisters
    g.box(.9, .4, .8, W, { p: [0, .74, -.35] }).cyl(.36, .3, 1.15, 12, IRON, { p: [0, .92, .5], r: [Math.PI / 2 - .16, 0, 0] }).cyl(.43, .43, .18, 12, GOLD, { p: [0, 1.0, 1.02], r: [Math.PI / 2 - .16, 0, 0] }).cyl(.3, .3, .2, 12, HOLE, { p: [0, 1.005, 1.04], r: [Math.PI / 2 - .16, 0, 0], ink: false }).cyl(.52, .52, .5, 12, DARK, { p: [0, 1.2, -.4], r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; for (const s of [1, -1]) g.cyl(.13, .13, .16, 8, i % 2 ? GOLD : '#c8321f', { p: [.27 * s, 1.2 + Math.sin(a) * .33, -.4 + Math.cos(a) * .33], r: [0, 0, Math.PI / 2] }); } for (const s of [1, -1]) g.cyl(.16, .16, .5, 9, '#c8321f', { p: [.62 * s, .72, -.2] }).cyl(.17, .17, .09, 9, GOLD, { p: [.62 * s, .74, -.2], ink: false }); return [.98, 1.15];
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
    g.box(1.05, .09, 1.45, IRON, { p: [0, .58, .15] }).box(.7, .09, .9, RUSTED, { p: [0, .9, -.15], r: [0, .05, 0] }).box(.1, .16, 1.4, RUSTED, { p: [.5, .66, .15] }).box(.1, .16, 1.4, '#8b8176', { p: [-.5, .66, .15] }).cyl(.2, .2, .4, 9, IRON, { p: [0, .98, -.4] }).box(.3, .3, .3, '#8b6850', { p: [.66, .7, -.45], r: [0, .3, 0] }); return [.74, 1.2, 'saw'];
  },
  Rally(g, W) { g.taper(.36, .32, 1.05, .8, .85, W, { p: [0, .56, -.05] }).box(.1, .03, .85, RED, { p: [0, .735, -.05], ink: false }).cyl(.05, .065, 1.15, 8, DARK, { p: [0, .57, .95], r: FWD }).cyl(.095, .095, .26, 8, '#8d929a', { p: [0, .57, 1.5], r: FWD }).cyl(.07, .07, .4, 8, DARK, { p: [0, .84, -.05], r: FWD }).box(.05, .3, .35, '#fff1c8', { p: [.2, .54, -.2] }); return [.57, 1.65]; },
  Hotrod(g, W) {                               // burning oil thrower: two black oil drums, a pump and a wide nozzle that drips
    for (const x of [-.31, .31]) g.cyl(.27, .27, .9, 12, '#2a2426', { p: [x, .74, -.45], r: FWD }).cyl(.28, .28, .1, 12, '#ff8a2a', { p: [x, .74, -.2], r: FWD }).cyl(.28, .28, .1, 12, '#ff8a2a', { p: [x, .74, -.7], r: FWD }).cyl(.05, .05, .5, 7, CHROME, { p: [x * .5, .68, .15], r: FWD });
    g.cyl(.12, .16, 1, 10, IRON, { p: [0, .66, .55], r: FWD }).cyl(.3, .14, .36, 12, DARK, { p: [0, .66, 1.15], r: FWD }).cyl(.24, .24, .37, 12, HOLE, { p: [0, .66, 1.16], r: FWD, ink: false }).cyl(.02, .1, .34, 7, '#ffb23e', { p: [0, .46, 1.34], ink: false }).cyl(.05, .02, .22, 7, '#2a2426', { p: [0, .38, 1.2], ink: false }).skull(0, 1.05, .1, .38); return [.66, 1.4];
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
  if (R.saw) { R.barrels.position.z = .55; const q = new Builder(); q.cyl(.47, .47, .06, 14, '#7a3d1c', {}).cyl(.3, .3, .075, 12, '#a3582c', { ink: false }).cyl(.12, .12, .08, 8, RED, { ink: false }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.box(.17, .06, .17, '#4a2412', { p: [Math.sin(a) * .5, 0, Math.cos(a) * .5], r: [0, a + .6, 0], ink: false }); } add(q, propMat, R.barrels); }
  else if (spin) { const [n, r, w, l, metal, ring] = spin, q = new Builder(); for (let i = 0; i < n; i++) { const a = i / n * TAU; q.cyl(w, w, l, 6, metal, { p: [Math.cos(a) * r, Math.sin(a) * r, .3 + l / 2], r: FWD, ink: false }); } for (const f of [.42, .95]) q.cyl(r + w * 1.4, r + w * 1.4, .09, 10, ring, { p: [0, 0, .3 + l * f], r: FWD }); add(q, propMat, R.barrels); }
};

/* ----- hit boxes: every car has its own set, fitted to the model. Each box: [back, front, half width, bottom, top] in metres, x = 0 is the middle of the car.
   body = the car with its wheels, gun = the gun on the roof, which turns with the turret. rect = the outline for ramming. Aerial, rags and spike tips do not count */
const BOX = {"Pickup": {"body": [[-2.76, 0.9, 1.08, 0.9, 1.26], [-2.58, 2.76, 1.02, 0.54, 1.44], [-2.1, -1.02, 1.2, -0.06, 1.2], [-1.98, 0.96, 0.9, 0.48, 1.68], [-1.5, 0.78, 0.84, 0.48, 2.04], [1.02, 2.1, 1.14, 0.12, 1.2], [1.26, 1.92, 1.2, -0.06, 0.96], [1.26, 2.28, 0.36, 0.48, 1.56]], "gun": [[-0.6, 1.74, 0.18, 0.54, 0.96], [-0.54, 0.48, 0.54, -0.06, 0.84], [0.24, 0.42, 0.48, -0.06, 1.2]], "ty": 1.965, "tz": 0.05, "rect": [-2.76, 2.76, 1.2], "top": 2.04}, "Rig": {"body": [[-4.68, -4.08, 1.14, 0.66, 1.26], [-4.2, 1.62, 1.08, 1.38, 3.18], [-4.2, 3.96, 0.78, 0.66, 2.1], [-4.02, -0.72, 0.42, 2.22, 3.3], [-3.42, -0.72, 1.32, 0.0, 1.38], [-0.66, -0.24, 1.14, 1.32, 4.5], [-0.36, 1.32, 1.32, 0.66, 2.04], [2.04, 3.42, 1.32, 0.0, 1.68], [3.72, 3.9, 0.78, 0.66, 2.94], [3.96, 4.38, 1.44, 0.3, 1.08]], "gun": [[-1.86, 2.28, 0.66, -0.06, 2.04], [-1.86, 3.3, 0.36, 0.96, 1.74], [-0.96, 1.32, 1.38, 0.66, 1.26]], "ty": 3.13, "tz": 0.5, "rect": [-4.68, 4.38, 1.44], "top": 4.5}, "Brute": {"body": [[-2.52, -0.6, 1.56, 0.24, 1.5], [-2.46, 2.34, 1.32, 1.5, 2.16], [-2.22, -0.96, 1.56, 0.0, 1.8], [-1.98, 2.46, 0.9, 1.2, 2.4], [-1.44, 0.6, 0.84, 2.34, 2.88], [0.6, 2.58, 1.56, 0.24, 1.5], [0.96, 2.22, 1.56, 0.0, 1.74], [1.44, 1.8, 1.56, -0.12, 1.86], [-1.2, 1.2, 0.9, 0.9, 1.3]], "gun": [[-1.08, 1.38, 0.42, 0.72, 1.68], [-0.72, 0.72, 0.42, 0.0, 1.92], [-0.54, 0.24, 0.72, 0.0, 1.2]], "ty": 2.85, "tz": -0.1, "rect": [-2.52, 2.58, 1.56], "top": 2.88}, "Camper": {"body": [[-2.4, 2.28, 0.72, 1.02, 1.5], [-2.22, 2.04, 1.02, 0.42, 2.04], [-1.92, 1.86, 0.9, 0.42, 2.28], [-1.92, 2.22, 1.08, 0.48, 1.02], [-1.86, -0.84, 1.14, -0.06, 0.9], [-1.68, 1.26, 0.78, 0.42, 2.76], [0.84, 1.86, 1.14, -0.06, 0.9], [2.22, 2.4, 0.78, 0.42, 0.78]], "gun": [[-0.72, 0.54, 0.66, 0.0, 1.14], [-0.72, 1.26, 0.6, 0.78, 1.02], [-0.24, -0.06, 0.18, 0.0, 1.26]], "ty": 2.25, "tz": 1.35, "rect": [-2.4, 2.4, 1.14], "top": 2.76}, "Bus": {"body": [[-4.26, -4.08, 0.72, 1.32, 1.8], [-4.08, 4.2, 0.96, 0.6, 1.86], [-3.84, 2.7, 1.2, 0.84, 2.76], [-3.78, 2.7, 1.08, 0.84, 3.6], [-3.12, -1.8, 1.32, 0.0, 1.2], [-3.12, 1.68, 1.26, 1.02, 2.4], [-1.5, -0.6, 0.72, 0.6, 4.08], [1.8, 3.12, 1.32, 0.0, 1.38], [3.96, 4.14, 0.72, 0.6, 2.52], [4.08, 4.44, 1.32, 0.42, 1.08]], "gun": [[-0.72, 0.48, 0.96, 0.6, 1.14], [-0.72, 0.78, 0.78, 0.0, 1.32], [-0.06, 0.84, 0.9, 1.14, 1.98]], "ty": 3.04, "tz": 1.75, "rect": [-4.26, 4.44, 1.32], "top": 4.08}, "Interceptor": {"body": [[-2.64, 0.6, 0.84, 0.6, 1.2], [-2.46, 2.34, 0.96, 0.42, 0.96], [-2.4, -1.92, 0.96, 0.42, 1.38], [-2.22, 2.22, 1.02, 0.3, 1.08], [-2.16, -1.32, 0.6, 0.3, 1.44], [-1.98, 2.64, 1.14, 0.42, 0.6], [-1.86, -1.02, 1.14, 0.0, 0.84], [-1.14, 0.3, 0.78, 0.36, 1.5], [-1.02, 0.36, 1.08, 0.3, 1.02], [0.78, 1.62, 0.36, 0.3, 1.56], [1.02, 1.86, 1.14, 0.0, 0.84]], "gun": [[-0.6, 0.6, 0.48, -0.06, 0.6], [-0.42, 0.36, 0.6, -0.06, 0.42], [0.06, 1.8, 0.42, 0.36, 0.6]], "ty": 1.495, "tz": -0.42, "rect": [-2.64, 2.64, 1.14], "top": 1.56}, "Scrapper": {"body": [[-2.64, 2.34, 0.96, 0.72, 1.14], [-2.46, 2.7, 0.96, 0.42, 1.02], [-2.22, 2.22, 0.9, 0.36, 1.26], [-2.16, -1.74, 0.96, 0.42, 1.92], [-1.92, -1.02, 1.14, 0.0, 1.2], [-1.92, 0.84, 1.08, 0.72, 1.44], [-1.44, 0.66, 0.78, 0.36, 1.8], [-1.14, 0.24, 0.66, 0.36, 2.1], [1.02, 1.92, 1.08, 0.0, 1.14]], "gun": [[-0.66, -0.24, 0.24, 0.06, 1.32], [-0.66, 1.02, 0.66, 0.54, 0.9], [-0.54, 0.6, 0.6, 0.0, 1.08]], "ty": 2.061, "tz": -0.1, "rect": [-2.64, 2.7, 1.14], "top": 2.1}, "Rally": {"body": [[-2.34, 1.98, 1.02, 0.72, 1.14], [-2.1, 2.16, 1.02, 0.48, 0.72], [-1.98, -1.5, 0.9, 0.54, 2.04], [-1.98, 2.28, 0.9, 0.36, 1.26], [-1.86, -0.84, 1.08, 0.12, 1.08], [-1.86, 0.6, 0.9, 0.48, 1.44], [-1.62, -1.08, 1.08, -0.06, 0.36], [-1.44, 0.42, 0.78, 0.36, 1.74], [0.84, 1.86, 1.08, 0.12, 1.08], [1.08, 1.62, 1.08, -0.06, 0.24]], "gun": [[-0.6, 1.8, 0.12, 0.54, 0.72], [-0.54, 0.54, 0.24, -0.06, 0.84], [-0.24, 0.24, 0.54, -0.06, 0.42]], "ty": 1.82, "tz": -0.45, "rect": [-2.34, 2.28, 1.08], "top": 2.04}, "Hotrod": {"body": [[-2.7, 1.2, 0.72, 0.48, 1.2], [-2.28, -1.02, 1.26, 0.0, 1.14], [-2.28, 2.34, 0.48, 0.42, 1.2], [-1.8, -1.5, 1.26, -0.06, 1.26], [-1.38, 0.48, 0.9, 0.48, 1.32], [-1.14, 0.18, 0.78, 0.48, 1.8], [0.84, 1.5, 0.3, 0.42, 1.62], [1.2, 2.16, 1.2, 0.0, 0.84], [1.92, 2.22, 0.42, 0.42, 1.74]], "gun": [[-1.02, 0.18, 0.66, 0.48, 1.14], [-0.54, 1.5, 0.24, 0.42, 0.96], [-0.48, 0.48, 0.48, 0.0, 0.48]], "ty": 1.775, "tz": -0.5, "rect": [-2.7, 2.34, 1.26], "top": 1.8}, "Hearse": {"body": [[-3.06, 2.82, 0.96, 0.48, 1.2], [-2.7, 3.06, 0.9, 0.36, 0.66], [-2.58, 0.9, 0.84, 0.36, 1.8], [-2.52, 0.6, 0.96, 0.48, 1.44], [-2.34, 1.02, 1.08, 0.54, 1.14], [-2.28, -1.26, 1.14, 0.0, 0.84], [-2.04, 0.18, 0.66, 0.36, 2.16], [1.26, 2.28, 1.14, 0.0, 1.26]], "gun": [[-0.96, 0.72, 0.36, 0.0, 1.08], [-0.96, 3.24, 0.12, 0.72, 0.96], [-0.24, 0.24, 0.6, 0.0, 0.6]], "ty": 1.79, "tz": 0.35, "rect": [-3.06, 3.06, 1.14], "top": 2.16}, "Buggy": {"body": [[-2.22, -1.98, 0.66, 0.84, 1.62], [-2.16, 0.84, 0.72, 0.78, 1.38], [-1.98, 1.38, 0.84, 0.48, 1.02], [-1.98, 2.16, 0.54, 0.6, 1.02], [-1.92, -0.78, 1.26, 0.12, 1.02], [-1.68, -1.02, 1.26, -0.06, 1.14], [-1.44, 0.66, 0.72, 0.78, 1.56], [-1.14, 0.54, 0.72, 0.96, 1.8], [-0.84, 0.36, 0.72, 1.5, 1.98], [0.84, 1.86, 1.2, 0.24, 0.6], [0.96, 1.74, 1.2, 0.0, 0.84]], "gun": [[-0.36, 0.42, 0.24, -0.06, 0.78], [-0.36, 1.2, 0.12, 0.48, 0.66], [-0.24, 0.18, 0.42, -0.06, 0.42]], "ty": 1.96, "tz": -0.2, "rect": [-2.22, 2.16, 1.26], "top": 1.98}}, FLY = 1;             // FLY: height above the ground at which shots level out. Every car has a body there
for (const k in BOX) Object.assign(VEH[k], { box: BOX[k], hw: BOX[k].rect[2], hl: (BOX[k].rect[1] - BOX[k].rect[0]) / 2, hm: (BOX[k].rect[1] + BOX[k].rect[0]) / 2 });
let gunTurn = O => (O.rig || rig).turret.rotation.y;
const boxM = new THREE.Matrix4(), boxE = new THREE.Euler(0, 0, 0, 'YXZ'), boxV = new V3();
function inCar(T, x, y, z) {                   // a point in the world, seen from the car: [left, up, forward]. Follows rolls and slopes like the model does
  const a = -(T.pitch || 0) + (T.flip || 0), b = (T.roll || 0) + (T.barrel || 0); x -= T.x; y -= T.y; z -= T.z;
  if (Math.abs(a) + Math.abs(b) < .01) { const s = Math.sin(T.yaw), c = Math.cos(T.yaw); return [x * c - z * s, y, x * s + z * c]; }
  const p = T.flip || T.barrel ? .95 : 0; boxV.set(x, y - p, z).applyMatrix4(boxM.makeRotationFromEuler(boxE.set(a, T.yaw, b)).transpose()); return [boxV.x, boxV.y + p, boxV.z];
}
function slab(B, a, b, r, flat) {              // where the line a to b enters the box (0 to 1), or 2 for a miss
  let lo = 0, hi = 1; for (let i = 0; i < 3; i++) { if (flat && i === 1) continue; const n = (i === 0 ? -B[2] : i === 1 ? B[3] : B[0]) - r, f = (i === 0 ? B[2] : i === 1 ? B[4] : B[1]) + r, d = b[i] - a[i]; if (Math.abs(d) < 1e-9) { if (a[i] < n || a[i] > f) return 2; continue; } let p = (n - a[i]) / d, q = (f - a[i]) / d; if (p > q) [p, q] = [q, p]; if (p > lo) lo = p; if (q < hi) hi = q; if (lo > hi) return 2; } return lo;
}
const spinGun = (H, w, p) => { const s = Math.sin(w), c = Math.cos(w), z = p[2] - H.tz; return [p[0] * c - z * s, p[1] - H.ty, p[0] * s + z * c]; };
function hitCar(O, A, B, r, flat) {            // a shot from A to B with half size r. flat: height does not matter (point blank)
  const T = O.T, reach = O.V.hl + 3 + r; if (Math.min(A[0], B[0]) > T.x + reach || Math.max(A[0], B[0]) < T.x - reach || Math.min(A[2], B[2]) > T.z + reach || Math.max(A[2], B[2]) < T.z - reach) return 2;
  const H = O.V.box, a = inCar(T, ...A), b = inCar(T, ...B); if (flat) return Math.abs(A[1] - T.y) > 6 ? 2 : slab([H.rect[0], H.rect[1], H.rect[2], 0, 1], a, b, r, true); let k = 2; for (const q of H.body) k = Math.min(k, slab(q, a, b, r)); if (k < 2 && k <= 0) return k;
  const w = gunTurn(O), c = spinGun(H, w, a), d = spinGun(H, w, b); for (const q of H.gun) k = Math.min(k, slab(q, c, d, r)); return k;
}
function farFrom(O, x, y, z) { const p = inCar(O.T, x, y, z); let m = 1e9; for (const q of O.V.box.body) m = Math.min(m, Math.hypot(Math.max(0, Math.abs(p[0]) - q[2]), Math.max(0, q[3] - p[1], p[1] - q[4]), Math.max(0, q[0] - p[2], p[2] - q[1]))); return m; }   // metres from a point to the car
function overCar(O, x, z) { const T = O.T, s = Math.sin(T.yaw), c = Math.cos(T.yaw), dx = x - T.x, dz = z - T.z, R = O.V.box.rect, l = dx * c - dz * s, f = dx * s + dz * c; return Math.hypot(Math.max(0, Math.abs(l) - R[2]), Math.max(0, R[0] - f, f - R[1])); }   // the same on the ground only
function touchCars(A, T, B, O) {               // two outlines on the ground: [] or [[nx, nz, depth]], the shortest way apart, from A to B
  const cx = O.x + Math.sin(O.yaw) * B.hm - T.x - Math.sin(T.yaw) * A.hm, cz = O.z + Math.cos(O.yaw) * B.hm - T.z - Math.cos(T.yaw) * A.hm; let deep = 1e9, nx = 0, nz = 0;
  for (const w of [T.yaw, T.yaw + Math.PI / 2, O.yaw, O.yaw + Math.PI / 2]) { const x = Math.sin(w), z = Math.cos(w), ext = (V, y) => V.hl * Math.abs(Math.sin(y) * x + Math.cos(y) * z) + V.hw * Math.abs(Math.cos(y) * x - Math.sin(y) * z), d = cx * x + cz * z, p = ext(A, T.yaw) + ext(B, O.yaw) - Math.abs(d); if (p <= 0) return []; if (p < deep) { deep = p; const s = d < 0 ? -1 : 1; nx = x * s; nz = z * s; } }
  return [[nx, nz, deep]];
}

/* Key H shows them */
const HB = { on: false, sets: new Map(), fill: new THREE.MeshBasicMaterial({ color: '#19c3ff', transparent: true, opacity: .16, depthWrite: false }), gun: new THREE.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, opacity: .2, depthWrite: false }), line: new THREE.LineBasicMaterial({ color: '#0077c8' }), gline: new THREE.LineBasicMaterial({ color: '#c8321f' }), geo: new THREE.BoxGeometry(1, 1, 1), edge: new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)) };
addEventListener('keydown', e => { if (e.code === 'KeyH' && !e.repeat && !e.metaKey && !e.ctrlKey) HB.on = !HB.on; });
function hitBoxes() {
  for (const [R, V] of [[rig, car], ...DUMMIES.map(D => [D.rig, D.V])]) {
    let S = HB.sets.get(R); if (!HB.on) { if (S) S.a.visible = false; continue; }
    if (!S) { const a = new THREE.Group(), g = new THREE.Group(), H = V.box, put = (to, q, m, l) => { for (const o of [new THREE.Mesh(HB.geo, m), new THREE.LineSegments(HB.edge, l)]) { o.position.set(0, (q[3] + q[4]) / 2, (q[0] + q[1]) / 2); o.scale.set(q[2] * 2, q[4] - q[3], q[1] - q[0]); to.add(o); } }; for (const q of H.body) put(a, q, HB.fill, HB.line); for (const q of H.gun) put(g, q, HB.gun, HB.gline); g.position.set(0, H.ty, H.tz); a.add(g); R.root.add(a); HB.sets.set(R, S = { a, g }); }
    S.a.visible = true; S.g.rotation.y = R.turret.rotation.y;
  }
}

/* ----- targets: parked cars, and one that drives in a circle ----- */
const DUMMIES = [['Brute', 'Teal', 0, 62, 1.57], ['Hotrod', 'Black', 38, 66, 2.6], ['Buggy', 'Mustard', 24, 45, .4], ['Rig', 'Olive', -36, 52, .7], ['Bus', 'Mustard', 52, 8, -.3], ['Rally', 'White', -52, -8, 0, 22]].map(([kind, paint, x, z, yaw, circle], i) => {
  const V = VEH[kind], T = { x, z, yaw, y: 4, vx: 0, vz: 0, yawRate: 0 }, tag = document.createElement('div'); tag.className = 'labTag'; tag.innerHTML = '<em>\u27a4</em><b></b><i><u></u></i>'; document.body.append(tag);
  return { id: 'dummy' + i, kind, V, T, fx: {}, home: [x, z, yaw], circle, turn: 0, hp: V.hp, max: V.hp, dead: false, paused: false, back: 0, ramAt: 0, lost: 0, lostAt: -9, tag, rig: makeRig(kind, paint) };
});
/* ----- the shoulder shove: what Q and E do in the heavy cars -----
   The car throws itself sideways on its wheels. It dodges, it takes far less damage for a moment, and it knocks away whatever stands there */
const SHOVE = { speed: { Rig: 16, Bus: 15.5, Brute: 17 }, seconds: .4, guard: .5, through: .2, damage: 12, push: 11, spin: 4.5 };   // m/s sideways, how long, seconds of protection, share of damage that still gets through, damage x ram power, push and spin on the other car
const shv = { side: 0, age: 0, next: 0, guard: -9, hit: false, vF: 0 };
function shoveGo(side) {
  const t = now(), T = truck; if (!T.grounded || t < shv.next) return false; Object.assign(shv, { side, age: 0, next: t + SHOVE.seconds + car.roll, guard: t + SHOVE.guard, hit: false });
  cam.shake = Math.max(cam.shake, .2); Sound.thud(.8); Sound.blip('sawtooth', 70, 120, .22, .2); const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); for (let i = 0; i < 16; i++) { const l = (i / 15 - .5) * 2 * car.hl, a = car.tw * -side; Dust.puff(T.x + sn * l + cs * a, T.y + .2, T.z + cs * l - sn * a, -cs * side * 6 + (Math.random() - .5) * 3, 1.5, sn * side * 6 + (Math.random() - .5) * 3, 1, DUST); } return true;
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
  Fx.boom(truck.x, truck.y, truck.z, 5); for (const c of stuck) if (c.O === Me) { c.O = null; c.free = true; } burns.delete(Me); resetTruck(); mine.safe = t + 2;
}
const foeGuns = { Rig: [3, .5], Brute: [2.6, .5], Hotrod: [2.2, .5], Rally: [1.3, .5] };   // who shoots back: seconds between shots or bursts, share of the normal damage
function shootMe(D, dt) {
  const f = foeGuns[D.kind]; if (!f || D.dead) return; const G = CARS[D.kind].gun, R = D.rig, T = D.T, t = now(), k = R.gunScale, bx = T.x + Math.sin(T.yaw) * R.turretZ, bz = T.z + Math.cos(T.yaw) * R.turretZ; D.aim ??= T.yaw;
  if (!shootBack || t < mine.safe) { D.aim += wrapPi(T.yaw - D.aim) * damp(3, dt); R.turret.rotation.y = wrapPi(D.aim - T.yaw); D.fireAt = t + .8 + Math.random(); D.rest = 0; return; }
  const far = Math.hypot(truck.x - bx, truck.z - bz), time = far / G.speed, d = Math.hypot(truck.x + truck.vx * time - bx, truck.z + truck.vz * time - bz), off = wrapPi(Math.atan2(truck.x + truck.vx * time - bx, truck.z + truck.vz * time - bz) - D.aim); D.aim = wrapPi(D.aim + clamp(off, -G.swing * dt, G.swing * dt)); R.turret.rotation.y = wrapPi(D.aim - T.yaw); D.recoil = (D.recoil || 0) * Math.exp(-6 * dt); R.gun3.position.z = -D.recoil * .4;
  if (t < D.fireAt || Math.abs(off) > .12 || far > G.range) return; const auto = G.shots > 20; D.rest = (D.rest || 0) + 1; D.fireAt = t + (auto ? D.rest % 10 ? 1 / G.rate : f[0] : G.burst > 1 && D.rest % G.burst ? .07 : f[0]);
  const s = Math.sin(D.aim), c = Math.cos(D.aim), x = bx + s * R.gunLen * k, z = bz + c * R.gunLen * k; makeShot(G, D.aim + (Math.random() + Math.random() - 1) * (G.spread + .012), x, T.y + R.turretY + R.gunY * k, z, truck.y + FLY, Math.max(6, d - R.gunLen * k), 0, D, f[1]); D.recoil = 1;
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
  setText(D.tag.children[1], D.dead ? `${VEH_LABEL(D.kind)} wrecked` : `${VEH_LABEL(D.kind)} ${Math.ceil(D.hp)}${t - D.lostAt < 1.2 ? '  -' + Math.max(1, Math.round(D.lost)) : ''}${burns.has(D) ? '  on fire' : ''}${stuck.some(c => c.O === D) ? '  canister' : ''}${out ? `  ${Math.round(Math.hypot(T.x - truck.x, T.z - truck.z))} m` : ''}`); D.tag.lastChild.firstChild.style.width = D.hp / D.max * 100 + '%';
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
    for (const [nx, nz, pen] of touchCars(A, T, B, O)) {
      const share = D.circle ? 1 : m2 / (m1 + m2); T.x -= nx * pen * share; T.z -= nz * pen * share; O.x += nx * pen * (1 - share); O.z += nz * pen * (1 - share);
      const toward = T.vx * nx + T.vz * nz, vn = toward - O.vx * nx - O.vz * nz; if (vn <= 0) continue; const j = 1.25 * vn / (1 / m1 + 1 / m2); T.vx -= j / m1 * nx; T.vz -= j / m1 * nz; O.vx += j / m2 * nx; O.vz += j / m2 * nz; O.yawRate += (Math.random() - .5) * vn * .08;
      const across = nx * Math.cos(T.yaw) - nz * Math.sin(T.yaw); if (shv.side && !shv.hit && across * shv.side > .5) {   // a shove: a fixed hit that throws the other car away and spins it
        shv.hit = true; D.ramAt = now() + .5; hurt(D, SHOVE.damage * A.ram * knob.shove / 100, 0, 0, 0); const p = SHOVE.push * Math.min(1.5, Math.sqrt(m1 / m2)); O.vx += nx * p; O.vz += nz * p; O.yawRate += (Math.random() < .5 ? -1 : 1) * SHOVE.spin * Math.min(1.3, Math.sqrt(m1 / m2)); Sound.crash(1.8, null, 1); cam.shake = Math.max(cam.shake, .4); sparks((T.x + O.x) / 2, T.y + 1, (T.z + O.z) / 2, 14);
      } else if (vn > B$.ramFrom && toward > 0 && now() > D.ramAt) { D.ramAt = now() + .4; hurt(D, Math.min(B$.ramMax, (vn - B$.ramFrom) * B$.ramDamage) * A.ram, 0, 0, 0); Sound.crash(clamp(vn / 9, .3, 2), null, 1); cam.shake = Math.max(cam.shake, Math.min(.5, vn * .025)); }
      if (D.dead) return;
    }
  }
}

/* ----- canisters that stick, cars on fire and burning oil on the ground ----- */
const stuck = [], fires = [], burns = new Map(), G_CAN = new THREE.CylinderGeometry(.5, .5, 1.7, 10), G_EDGE = new THREE.RingGeometry(.965, 1, 48), G_DISC = new THREE.CircleGeometry(1, 20), M_EDGE = new THREE.MeshBasicMaterial({ color: '#e2301c', transparent: true, opacity: .8, depthWrite: false }), M_FIRE = new THREE.MeshBasicMaterial({ color: '#ff7a1c', transparent: true, opacity: .9, depthWrite: false }), M_OIL = new THREE.MeshBasicMaterial({ color: '#2a1a12', transparent: true, opacity: .75, depthWrite: false });
const flat = (geo, mat, x, z, r) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, groundAt(x, z) + .08, z); m.scale.setScalar(r); m.renderOrder = 1; scene.add(m); return m; };
function stickCan(q, O) {                      // on a car it rides along, on the ground it waits
  const c = { q, O, x: q.x, y: q.y, z: q.z, at: now() + q.G.fuse, vx: 0, vy: 0, vz: 0, free: !O, beep: 0, mesh: q.mesh, ring: flat(G_EDGE, M_EDGE, q.x, q.z, q.G.radius) }; q.mesh = null;
  if (O) { const T = O.T, dx = q.x - T.x, dz = q.z - T.z, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); const R = O.V.box.rect; c.l = clamp(dx * cs - dz * sn, -R[2], R[2]); c.f = clamp(dx * sn + dz * cs, R[0], R[1]); c.up = clamp(q.y - T.y, .6, O.V.box.top + .1); } stuck.push(c); Sound.play('clank', .5, q.x, q.z, { rate: .8 });
}
function shakeOff(O, side) {                   // a roll or a shove throws every canister off, to the other side. It still bursts, just not on you
  let n = 0; for (const c of stuck) if (c.O === O) { const sn = Math.sin(O.T.yaw), cs = Math.cos(O.T.yaw); c.O = null; c.free = true; c.vx = O.T.vx * .3 - cs * side * 13; c.vz = O.T.vz * .3 + sn * side * 13; c.vy = 6; c.at = Math.max(c.at, now() + .45); n++; } return n;
}
function ignite(O, q, sec) { const b = burns.get(O), to = now() + sec; if (b && b.to > to) return; burns.set(O, { to, q: { owner: q.owner, foe: q.foe, k: q.k, G: q.G, scored: true }, next: b ? b.next : now() + .25 }); }
function pour(q, x, z) {                       // oil on the ground. New oil on an old puddle only keeps it burning
  const G = q.G; for (const f of fires) if (f.q.owner === q.owner && f.q.foe === q.foe && Math.hypot(f.x - x, f.z - z) < G.pool * .7) { f.to = now() + G.poolFor; return; } fires.push({ q, x, z, r: G.pool, to: now() + G.poolFor, tick: 0, mesh: flat(G_DISC, M_OIL, x, z, G.pool), edge: flat(G_EDGE, M_FIRE, x, z, G.pool) });
}
function wipeHazards() { for (const c of stuck) { scene.remove(c.mesh); scene.remove(c.ring); } for (const f of fires) { scene.remove(f.mesh); scene.remove(f.edge); } stuck.length = fires.length = 0; burns.clear(); }
const flame = (x, y, z, s) => { const c = Math.random(); Dust.emit(x, y, z, (Math.random() - .5) * 1.5, 2 + Math.random() * 3, (Math.random() - .5) * 1.5, { life: .3 + Math.random() * .25, size: s, grow: -.6, alpha: .95, gravity: -2, drag: 1, color: c < .3 ? [1, .9, .45] : c < .7 ? [1, .6, .15] : [.95, .3, .08] }); };
function hazards(dt) {
  const t = now();
  for (let i = stuck.length - 1; i >= 0; i--) {
    const c = stuck[i], G = c.q.G; if (c.O && c.O.dead) { c.O = null; c.free = true; }
    if (c.O) { const T = c.O.T, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); c.x = T.x + sn * c.f + cs * c.l; c.z = T.z + cs * c.f - sn * c.l; c.y = T.y + c.up; } else if (c.free) { c.vy -= 26 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; const H = LAB.half - .5; c.x = clamp(c.x, -H, H); c.z = clamp(c.z, -H, H); const g = groundAt(c.x, c.z) + .35; if (c.y < g) { c.y = g; c.vx = c.vy = c.vz = 0; } }
    const left = c.at - t, blink = Math.sin(t * (left < .7 ? 45 : 20)) > 0; c.mesh.position.set(c.x, c.y, c.z); c.mesh.material = shotMat(blink ? '#fff3c4' : G.color); c.ring.position.set(c.x, groundAt(c.x, c.z) + .09, c.z); c.ring.visible = left < 1.2 || blink;
    if (t > c.beep) { c.beep = t + (left < .7 ? .1 : .28); const near = clamp(1 - Math.hypot(c.x - truck.x, c.z - truck.z) / 70, 0, 1); if (near) Sound.blip('square', 1150, 1150, .04, .12 * near); }
    if (left <= 0) { scene.remove(c.mesh); scene.remove(c.ring); stuck.splice(i, 1); burstAt(c.q, c.x, c.y, c.z); }
  }
  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i]; if (t > f.to) { scene.remove(f.mesh); scene.remove(f.edge); fires.splice(i, 1); continue; } if ((f.tick += dt * 40) > 1) { f.tick = 0; const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * f.r * .85; flame(f.x + Math.sin(a) * r, groundAt(f.x, f.z) + .3, f.z + Math.cos(a) * r, 1.5 + Math.random()); }
    for (const O of targetsOf(f.q)) { if (O.dead || O.T.y > groundAt(O.T.x, O.T.z) + 1) continue; if (overCar(O, f.x, f.z) < f.r - .3) ignite(O, f.q, 1); }
  }
  for (const [O, b] of burns) {
    if (O.dead || t > b.to) { burns.delete(O); continue; } if (Math.random() < dt * 22) flame(O.T.x + (Math.random() - .5) * 2, O.T.y + 1.2 + Math.random(), O.T.z + (Math.random() - .5) * 2, 1.1); if (t < b.next) continue; b.next += .25; hurt(O, b.q.k * b.q.G.burn * .25, 0, 0, 0, b.q);
  }
}

/* ----- shooting ----- */
const gun = { yaw: 0, next: 0, heat: 0, lock: 0, at: -9, queue: [], side: 1, spin: 0, back: 0, dist: 40 }, shots = [];
const SHOT_MAT = {}, shotMat = c => SHOT_MAT[c] ??= new THREE.MeshBasicMaterial({ color: c }), BOX1 = new THREE.BoxGeometry(1, 1, 1), BALL1 = new THREE.IcosahedronGeometry(1, 1), DISC1 = new THREE.CylinderGeometry(1, 1, .14, 9);
const G_ROCKET = (() => { const b = new Builder(); b.cyl(1, 1, 5, 10, '#efe2c6', { r: FWD, ink: false }).cyl(.05, 1, 2, 10, '#c8321f', { p: [0, 0, 3.5], r: FWD, ink: false }).cyl(1.05, 1.05, .6, 10, '#c8321f', { p: [0, 0, 1], r: FWD, ink: false }); for (const r of [.78, .78 + Math.PI / 2]) b.box(4.4, .25, 1.4, '#8f2a18', { p: [0, 0, -2], r: [0, 0, r], ink: false }); return b.build(); })(), M_ROCKET = new THREE.MeshBasicMaterial({ vertexColors: true });
const FIREWORK = ['#ff5a3c', '#ffc23e', '#4fd0c4', '#fff3d6', '#6ea8ff'];
function dropShot(q) { if (q.mesh) scene.remove(q.mesh); }
function swapGun() { for (const q of shots) dropShot(q); shots.length = 0; wipeHazards(); Object.assign(gun, { yaw: truck.yaw, next: now() + .2, heat: 0, lock: 0, queue: [], back: 0 }); mine.hp = car.hp; shv.side = 0; shv.next = 0; shv.guard = -9; }
function muzzleAt() { const R = rig, k = R.gunScale, s = Math.sin(gun.yaw), c = Math.cos(gun.yaw), bx = truck.x + Math.sin(truck.yaw) * R.turretZ, bz = truck.z + Math.cos(truck.yaw) * R.turretZ, side = (CARS[labCar].gun.twin || 0) * gun.side * k; return [bx + s * R.gunLen * k + c * side, truck.y + R.turretY + R.gunY * k, bz + c * R.gunLen * k - s * side]; }
const arcs = G => G.kind === 'can' || G.kind === 'oil';
function makeShot(G, w, x, y, z, ty, d0, i, foe = null, share = 1) {   // foe: the target that fired it, share: of the normal damage
  const q = { G, foe, k: share, w, w0: w, x, y, z, v: G.speed, ty, vy: (ty - y) / (Math.min(d0 * .6, 18) / G.speed), run: G.range, age: 0, left: G.range, bounce: G.bounce || 0, ph: Math.random() * TAU, hit: new Set(), mesh: null, tick: 0, ex: 0, ez: 0 };
  if (G.kind === 'lob') { const d = clamp(d0, 14, G.range) + (i - 1) * 3.5, time = .7 + d / 75; q.v = d / time; q.vy = (4.2 - y + 13 * time * time) / time; q.left = 1e9; }
  if (arcs(G)) { const d = clamp(d0, 5, G.range), time = d / G.speed; q.vy = (ty - .7 - y + 13 * time * time) / time; q.left = 1e9; }
  if (G.kind === 'flame') { q.ex = truck.vx; q.ez = truck.vz; q.vy *= .5; }
  else { const c = G.kind === 'rocket' ? FIREWORK[i % 5] : G.color, m = q.mesh = new THREE.Mesh(G.kind === 'bullet' || G.kind === 'rocket' ? BOX1 : G.kind === 'blade' ? DISC1 : G.kind === 'can' ? G_CAN : G.look === 'rocket' ? G_ROCKET : BALL1, G.look === 'rocket' ? M_ROCKET : shotMat(c)), s = G.size; m.scale.set(s, s, G.kind === 'bullet' ? 2 + G.speed * .012 : G.kind === 'rocket' ? 1.1 : s); if (G.kind === 'blade') m.scale.set(s * 1.5, s * 1.5, s * 1.5); q.color = tmpC.set(c).toArray(); m.position.set(x, y, z); m.rotation.y = w; scene.add(m); }
  shots.push(q);
}
function fireOnce(G) {
  if (G.twin) gun.side = -gun.side; const [x, y, z] = muzzleAt(), O = Guns.lockOn, n = G.count, sn = Math.sin(gun.yaw), cs = Math.cos(gun.yaw), d0 = Math.max(6, gun.dist - rig.gunLen * rig.gunScale), ty = O ? O.T.y + FLY : groundAt(x + sn * d0, z + cs * d0) + FLY;
  for (let i = 0; i < n; i++) {
    makeShot(G, gun.yaw + (G.fan || 0) * (i - (n - 1) / 2) + (Math.random() + Math.random() - 1) * G.spread, x, y, z, ty, d0, i);
  }
  gun.back = 1; gun.at = now(); truck.vx -= sn * G.kick; truck.vz -= cs * G.kick; if (G.kick) cam.shake = Math.max(cam.shake, Math.min(.45, G.kick * .08)); const [name, vol, rate] = G.sound; if (G.kind !== 'oil' || now() > (gun.hissAt || 0)) { gun.hissAt = now() + .18; Sound.play(name, vol, undefined, 0, { rate }); }
  if (G.kind === 'flame' || G.kind === 'oil') return; const big = G.kind === 'shell' ? 1.3 : G.count > 1 ? .7 : G.damage > 20 ? .7 : .2 + G.size; Fx.add(new THREE.Mesh(G_BALL, flash('#ffe08a')), .05 + big * .04, m => { m.position.set(...muzzleAt()); m.scale.setScalar(big * (.8 + Math.random() * .4)); });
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
  const P = $('labHp'), guard = t < shv.guard; P.style.width = clamp(mine.hp / car.hp * 100, 0, 100) + '%'; P.style.background = guard ? '#bfe8ff' : t - mine.at < .15 ? '#fff' : '#6fbf5a'; setText($('labHpText'), `Health ${Math.ceil(mine.hp)} of ${car.hp}${stuck.some(c => c.O === Me) ? '  CANISTER ON YOU: press Q or E' : burns.has(Me) ? '  on fire' : guard ? '  protected' : ''}${t - mine.blockedAt < 1.5 ? `  blocked ${Math.round(mine.blocked)}` : ''}`);
}
function burstAt(q, x, y, z) {
  const G = q.G; Fx.boom(x, Math.max(groundAt(x, z), y - 1), z, G.radius); for (const D of targetsOf(q)) { if (D.dead) continue; const d = farFrom(D, x, y, z); if (d >= G.radius) continue; const l = Math.hypot(D.T.x - x, D.T.z - z) || 1; hurt(D, q.k * G.damage * (1 - .6 * d / G.radius), (D.T.x - x) / l, (D.T.z - z) / l, G.push * (1 - .6 * d / G.radius) * Math.min(1.5, 3 / D.V.weight), q); }
}
function targetsOf(q) { return q.foe ? [Me] : Battle.fighters(); }
function sparks(x, y, z, n) { for (let i = 0; i < n; i++) Dust.emit(x, y, z, (Math.random() - .5) * 10, 2 + Math.random() * 5, (Math.random() - .5) * 10, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); }
function flyShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const q = shots[i], G = q.G; q.age += dt; if (G.kind === 'rocket') q.w = q.w0 + Math.sin(q.age * 10 + q.ph) * .12; const vx = Math.sin(q.w) * q.v + q.ex, vz = Math.cos(q.w) * q.v + q.ez, step = q.v * dt; let nx = q.x + vx * dt, nz = q.z + vz * dt, end = false, D = null, u = 1;
    const lob = G.kind === 'lob' || arcs(G), y0 = q.y; if (lob) q.vy -= 26 * dt; q.y += q.vy * dt; if (!lob && q.vy < 0 && q.y < q.ty) { q.y = q.ty; q.vy = 0; } const floor = groundAt(nx, nz); if (lob) { if (q.y < floor + .2) { q.y = floor + .2; end = true; } } else if (q.y < floor + .8) { q.y = floor + .8; q.vy = 0; }
    const lx = nx - q.x, lz = nz - q.z;
    for (const O of targetsOf(q)) { if (O.dead || q.hit.has(O)) continue; const k = hitCar(O, [q.x, y0, q.z], [nx, q.y, nz], G.size * .5, G.kind !== 'lob' && G.range - q.run < 4); if (k <= 1 && (!D || k < u)) { D = O; u = k; } }
    q.run -= step;
    const H = LAB.half; if (!D && (Math.abs(nx) > H || Math.abs(nz) > H)) { if (q.bounce > 0) { q.bounce--; let a = Math.sin(q.w), b = Math.cos(q.w); if (Math.abs(nx) > H) { a = -a; nx = clamp(nx, -H, H); } if (Math.abs(nz) > H) { b = -b; nz = clamp(nz, -H, H); } q.w = Math.atan2(a, b); sparks(nx, q.y, nz, 9); Sound.play('clank', .4, nx, nz, { rate: 1.5 }); } else if (q.y < 8) end = true; }
    if (D) { nx = q.x + lx * u; nz = q.z + lz * u; q.y = y0 + (q.y - y0) * u; } q.x = nx; q.z = nz; q.left -= step; if (q.left <= 0) end = true;
    if (G.kind === 'flame') {
      const k = 1 - q.left / G.range, c = Math.random(); Dust.emit(nx, q.y, nz, vx * .5, 1 + Math.random() * 2, vz * .5, { life: .16 + k * .22, size: .5 + k * 1.6, grow: 2.2, alpha: .95 - k * .4, gravity: 0, drag: 1, color: c < .3 ? [1, .9, .45] : c < .7 ? [1, .6, .15] : [.95, .3, .08] }); if (D) { q.hit.add(D); hurt(D, q.k * G.damage, 0, 0, 0, q); }
    } else {
      q.mesh.position.set(nx, q.y, nz); q.mesh.rotation.y = G.kind === 'blade' ? q.age * 30 : q.w; if ((q.tick += dt * 45) > 1 && (G.kind !== 'bullet')) { q.tick = 0; if (G.kind === 'rocket') Dust.emit(nx, q.y, nz, 0, .5, 0, { life: .45, size: .45, grow: -.5, alpha: 1, gravity: 2, drag: 1, color: q.color }); else if (G.kind === 'oil' || G.look === 'rocket') { flame(nx, q.y, nz, G.kind === 'oil' ? .9 : 1.3); if (G.look) Dust.puff(nx, q.y, nz, 0, .4, 0, .6, [.7, .66, .62]); } else if (G.kind === 'blade') Dust.puff(nx, q.y - .3, nz, 0, .3, 0, .3, [.45, .24, .12]); else Dust.puff(nx, q.y, nz, 0, .4, 0, .5, [.8, .76, .72]); }
      if (D || end) { if (G.kind === 'can') { q.y = Math.max(q.y, floor + .3); stickCan(q, D); } else if (G.kind === 'oil') { if (D) { hurt(D, q.k * G.damage, 0, 0, 0, q); ignite(D, q, G.burnFor); } else pour(q, nx, nz); } else if (G.radius) burstAt(q, nx, q.y, nz); else if (D) { sparks(nx, q.y, nz, G.damage > 10 ? 9 : 2); hurt(D, q.k * G.damage, Math.sin(q.w), Math.cos(q.w), G.push * Math.min(1.5, 3 / D.V.weight), q); Sound.play('clank', G.damage > 10 ? .5 : .14, undefined, 0, { rate: 1.25 }); } else if (q.left > 0 || Math.random() < .5) Dust.puff(nx, q.y, nz, 0, 2, 0, .45); end = true; }
    }
    if (end) { dropShot(q); shots.splice(i, 1); }
  }
  hazards(dt);
}
