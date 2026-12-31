/* ===== 8. VEHICLES AND DRIVING ========================================================
   Arcade model. Each step splits velocity into forward and sideways parts:
     forward   engine, brakes, drag, slope
     sideways  fades at the surface's grip rate. While sliding it fades at CONFIG.drift.grip
               instead, and part of what is lost is handed back as forward speed.
   Height comes from the four wheels. If the ground drops away faster than gravity, it flies.
   CONFIG.vehicles holds how each one drives; BODIES below holds how each one looks.        */
const VEH = CONFIG.vehicles, VEH_NAMES = Object.keys(VEH), DRIVE = { ...CONFIG.truck };
let car = VEH[VEH_NAMES[0]];                   // what you are driving
const truck = {
  x: 0, y: 0, z: 20, fly: 0, yaw: 0, vx: 0, vy: 0, vz: 0, yawRate: 0, steer: 0, speed: 0, vF: 0, vL: 0, slip: 0,
  slide: 0, grounded: true, groundY: 0, pitch: 0, roll: 0, depth: 0, surface: CONFIG.surfaces.trail, boost: 1, boosting: false,
  heave: 0, heaveV: 0, lean: 0, leanV: 0, dive: 0, diveV: 0, acc: 0, wheelH: [0, 0, 0, 0], braking: false, flip: 0, barrel: 0, flipV: 0, barrelV: 0, spun: 0, bumpCool: 0, hand: false, gas: false, airTime: 0, carry: [0, 0], trail: [null, null, null, null],
};
const PAINTS = { White: '#f7efdf', Rust: '#c4633a', Teal: '#3f8f8a', Mustard: '#e0a238', Blue: '#5078a8', Olive: '#87904e', Bone: '#d8c39c', Black: '#3f3a3e' };
const PAINT_NAMES = Object.keys(PAINTS), DARK = '#2d2a2c', GLASS = '#33434a', TRIM = '#554d49', IRON = '#8a7c70', RUSTED = '#9c5732';
const both = f => { f(1); f(-1); };
const plate = (b, w, h, d, p, r, c = RUSTED) => { b.box(w, h, d, c, { p, r }); };
const spikesOn = (b, n, w, y, z, len = .45) => { for (let i = 0; i < n; i++) b.add(new THREE.ConeGeometry(.075, len, 6), '#c9bfb0', { p: [(i / (n - 1) - .5) * w, y, z + len / 2], r: [Math.PI / 2, 0, 0] }); };
const BODIES = {
  Pickup(b, W) {
    b.box(1.72, .22, 4.5, DARK, { p: [0, .62, 0] }).box(1.98, .46, 1, W, { p: [0, .98, 2.02] }).taper(1.94, .2, 1.55, .92, .94, W, { p: [0, 1.3, 1.72] }, -.03).box(.62, .16, .8, DARK, { p: [0, 1.46, 1.68] }).box(.5, .1, .1, IRON, { p: [0, 1.55, 2.02] })
      .box(1.98, .52, 1.75, W, { p: [0, .98, .28] }).taper(1.86, .66, 1.85, .84, .7, GLASS, { p: [0, 1.56, .15] }, -.08).box(1.6, .09, 1.34, W, { p: [0, 1.92, .07] })
      .box(1.98, .52, .3, W, { p: [0, .98, -2.28] }).box(1.7, .1, 1.7, TRIM, { p: [0, .86, -1.4] }).box(2.06, .24, .22, TRIM, { p: [0, .72, 2.55] }).box(2, .2, .2, TRIM, { p: [0, .68, -2.48] })
      .add(new THREE.TorusGeometry(.33, .14, 6, 12), DARK, { p: [-.25, 1.06, -1.75], r: [Math.PI / 2 - .12, 0, 0] }).box(.62, .42, .5, '#8b6850', { p: [.45, 1.12, -.95] }).cyl(.2, .2, .6, 9, RUSTED, { p: [-.5, 1.2, -.9] });
    b.beam([-.8, .7, 2.72], [-.8, 1.35, 2.68], .09, IRON).beam([.8, .7, 2.72], [.8, 1.35, 2.68], .09, IRON).beam([-.8, 1.32, 2.68], [.8, 1.32, 2.68], .09, IRON).beam([-.8, 1, 2.72], [.8, 1, 2.72], .07, IRON); both(k => { b.box(.14, .3, 1.7, W, { p: [.92 * k, 1.12, -1.4] }).beam([.86 * k, 1.35, -.65], [.8 * k, 2.05, -.75], .08, IRON).beam([.86 * k, 1.35, -2.2], [.8 * k, 2.05, -.75], .07, IRON).box(.05, .4, 1.1, RUSTED, { p: [1.01 * k, .95, .3], r: [0, 0, .04 * k] }).cyl(.07, .07, .16, 8, '#ffe9b8', { p: [.45 * k, 2.06, .55], r: [Math.PI / 2, 0, 0] }); }); b.beam([-.8, 2.05, -.75], [.8, 2.05, -.75], .08, IRON).box(1.3, .06, .07, DARK, { p: [0, 2.0, .55] });
    for (const x of [1, -1]) for (const z of [1.55, -1.55]) b.taper(.26, .34, 1.32, .8, .72, TRIM, { p: [x * .98, 1, z] });
  },
  Rig(b, W) {                                  // the war rig: long bonnet, stacks, a tank on its back and a plough
    b.box(1.5, .35, 8, DARK, { p: [0, .85, -.2] }).taper(1.5, 1, 2.3, .82, .96, W, { p: [0, 1.55, 2.5] }).box(1.3, .95, .14, IRON, { p: [0, 1.5, 3.7] }); for (let i = 0; i < 6; i++) b.box(.07, .85, .08, DARK, { p: [-.5 + i * .2, 1.5, 3.78], ink: false });
    b.box(2.25, 1.2, 1.7, W, { p: [0, 1.65, .55] }).taper(2.15, .85, 1.6, .86, .8, GLASS, { p: [0, 2.6, .55] }, -.08).box(1.95, .14, 1.4, W, { p: [0, 3.06, .5] }).box(1.9, .1, .5, RUSTED, { p: [0, 2.93, 1.32], r: [.35, 0, 0] });
    b.cyl(1.08, 1.08, 3.7, 14, '#b9a88e', { p: [0, 2.1, -2.35], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 4; i++) b.cyl(1.13, 1.13, .13, 14, i % 2 ? RUSTED : '#8a4526', { p: [0, 2.1, -3.9 + i * 1.02], r: [Math.PI / 2, 0, 0] }); b.box(.8, .1, 3.2, TRIM, { p: [0, 3.2, -2.35] }).box(2.2, .4, .3, TRIM, { p: [0, .9, -4.25] });
    both(k => { b.cyl(.13, .13, 2.9, 9, '#cfc4b4', { p: [1.02 * k, 2.8, -.45] }).cyl(.17, .13, .3, 9, DARK, { p: [1.02 * k, 4.3, -.45] }).box(.75, .16, 2.1, W, { p: [.98 * k, 1.55, 2.55], r: [.05, 0, 0] }).box(.6, .3, 1.5, TRIM, { p: [1.05 * k, .85, .5] }).box(.07, .8, 1.5, RUSTED, { p: [1.16 * k, 1.6, .55], r: [0, 0, .03 * k] }).box(.5, .5, .7, RUSTED, { p: [1.1 * k, 1.1, -1.2] }); });
    b.taper(2.9, 1.05, .3, .9, .4, RUSTED, { p: [0, .85, 4.05], r: [-.25, 0, 0] }); spikesOn(b, 7, 2.5, 1, 4.1, .6); b.skull(0, 2.35, 3.78, 1.1); b.beam([.6, 3.2, -3.6], [.6, 4.6, -3.7], .06, TRIM).box(.7, .45, .03, '#a33a24', { p: [.95, 4.3, -3.7], r: [0, .3, -.1], ink: false });
  },
  Brute(b, W) {                                // monster truck
    b.box(1.5, .25, 4.2, DARK, { p: [0, 1.35, 0] }).box(2, .55, 4.4, W, { p: [0, 1.8, 0] }).taper(1.9, .25, 1.5, .92, .9, W, { p: [0, 2.2, 1.45] }, -.05).taper(1.85, .7, 1.7, .82, .72, GLASS, { p: [0, 2.42, -.05] }, -.06).box(1.55, .1, 1.25, W, { p: [0, 2.8, -.12] }).box(1.7, .1, 1.3, TRIM, { p: [0, 2.08, -1.5] }).box(.7, .35, .7, IRON, { p: [0, 2.42, 1.4] }).box(.5, .16, .3, DARK, { p: [0, 2.68, 1.5] });
    both(k => { b.beam([.55 * k, 1.35, 1.4], [1 * k, .9, 1.7], .13, IRON).beam([.55 * k, 1.35, 1.4], [1 * k, .9, 1.35], .13, IRON).beam([.55 * k, 1.35, -1.4], [1 * k, .9, -1.7], .13, IRON).beam([.55 * k, 1.35, -1.4], [1 * k, .9, -1.35], .13, IRON).cyl(.09, .09, .8, 7, '#d8a23c', { p: [.72 * k, 1.35, 1.55], r: [0, 0, .5 * k] }).cyl(.09, .09, .8, 7, '#d8a23c', { p: [.72 * k, 1.35, -1.55], r: [0, 0, .5 * k] }).box(.05, .45, 2, RUSTED, { p: [1.02 * k, 1.8, -.1] }).beam([.8 * k, 2.1, -1], [.72 * k, 2.9, -.85], .09, IRON).beam([.8 * k, 2.1, -2.1], [.72 * k, 2.9, -.85], .08, IRON); b.taper(.5, .14, 1.5, 1, .8, W, { p: [1.05 * k, 2.08, 1.55] }).taper(.5, .14, 1.5, 1, .8, W, { p: [1.05 * k, 2.08, -1.55] }); });
    b.beam([-.72, 2.9, -.85], [.72, 2.9, -.85], .09, IRON).box(2.1, .3, .24, TRIM, { p: [0, 1.6, 2.35] }); spikesOn(b, 5, 1.7, 1.62, 2.42, .4); b.skull(0, 2.12, 2.3, .9);
  },
  Interceptor(b, W) {                          // low black muscle car with a blower through the bonnet
    b.box(1.8, .2, 4.4, DARK, { p: [0, .42, 0] }).box(1.92, .42, 4.5, W, { p: [0, .72, 0] }).taper(1.86, .16, 1.75, .94, .92, W, { p: [0, .99, 1.32] }, -.04).taper(1.86, .14, 1.05, .94, .85, W, { p: [0, .98, -1.72] }).taper(1.7, .5, 2.05, .76, .55, GLASS, { p: [0, 1.2, -.3] }, -.12).box(1.25, .07, 1.08, W, { p: [0, 1.46, -.42] }).beam([.82, .98, -1.35], [.6, 1.44, -.95], .12, W).beam([-.82, .98, -1.35], [-.6, 1.44, -.95], .12, W);
    b.box(.55, .3, .75, '#cfc4b4', { p: [0, 1.2, 1.2] }).box(.62, .16, .5, DARK, { p: [0, 1.42, 1.28] }).box(.5, .1, .06, '#a33a24', { p: [0, 1.42, 1.55] }).box(1.8, .06, .4, W, { p: [0, 1.32, -2.15], r: [-.12, 0, 0] }).box(1.5, .2, .1, DARK, { p: [0, .74, 2.28] }).box(1.9, .16, .2, TRIM, { p: [0, .5, 2.36] }).box(1.9, .16, .2, TRIM, { p: [0, .52, -2.32] });
    both(k => { b.box(.06, .3, .1, W, { p: [.7 * k, 1.15, -2.15] }); for (let i = 0; i < 4; i++) b.cyl(.055, .055, .42, 7, '#cfc4b4', { p: [1 * k, .62, .95 - i * .2], r: [0, 0, 1 * k] }); b.cyl(.09, .09, 1.7, 8, '#b5aa9b', { p: [1.05 * k, .42, -.2], r: [Math.PI / 2, 0, 0] }).cyl(.2, .2, .75, 9, RUSTED, { p: [.42 * k, 1.2, -1.75], r: [Math.PI / 2, 0, 0] }); for (const z of [1.45, -1.45]) b.taper(.22, .3, 1.1, .7, .75, W, { p: [.92 * k, .88, z] }); });
  },
  Scrapper(b, W) {                             // rusty saloon wearing whatever plates were lying around
    b.box(1.75, .2, 4.4, DARK, { p: [0, .5, 0] }).box(1.9, .5, 4.5, W, { p: [0, .84, 0] }).taper(1.8, .12, 1.4, .94, .94, W, { p: [0, 1.14, 1.5] }).taper(1.75, .6, 2.5, .84, .74, GLASS, { p: [0, 1.38, -.35] }, -.03).box(1.5, .08, 1.85, W, { p: [0, 1.7, -.4] });
    b.box(1.5, .04, .5, IRON, { p: [0, 1.42, .72], r: [.85, 0, 0] }); for (let i = 0; i < 6; i++) b.beam([-.7 + i * .28, 1.14, .98], [-.6 + i * .24, 1.68, .5], .045, IRON, { ink: false }); both(k => { plate(b, .06, .62, .95, [.98 * k, 1.12, .3], [0, 0, .06 * k]); plate(b, .06, .55, 1, [1 * k, 1.02, -.75], [.06, 0, -.03 * k], '#8b8176'); b.box(.05, .1, 1.9, IRON, { p: [.8 * k, 1.5, -.35] }).cyl(.07, .07, 1.3, 7, '#b5aa9b', { p: [.95 * k, 1.35, -1.75], r: [-.5, 0, .2 * k] }); for (const z of [1.45, -1.45]) b.taper(.2, .28, 1.15, .7, .75, RUSTED, { p: [.92 * k, .98, z] }); });
    b.taper(2.15, .55, .24, .94, .5, RUSTED, { p: [0, .72, 2.45], r: [-.2, 0, 0] }); spikesOn(b, 6, 1.9, .8, 2.52, .42); b.box(1.3, .12, 1.3, WOOD, { p: [0, 1.8, -.45] }).add(new THREE.TorusGeometry(.34, .13, 6, 12), DARK, { p: [.25, 1.98, -.2], r: [Math.PI / 2, 0, 0] }).box(.55, .4, .7, '#8b6850', { p: [-.3, 2.02, -.7], r: [0, .2, 0] }).box(1.9, .18, .2, TRIM, { p: [0, .6, -2.35] });
  },
  Buggy(b, W) {                                // tube frame, exposed engine
    b.box(1.2, .12, 3, DARK, { p: [0, .55, 0] }).taper(1, .35, 1.1, .7, .8, W, { p: [0, .82, 1.45] }).box(.5, .5, .5, '#4a3a34', { p: [.32, .9, -.15] }).box(.5, .5, .5, '#4a3a34', { p: [-.32, .9, -.15] }).box(.8, .5, .8, IRON, { p: [0, .95, -1.35] }).box(.5, .2, .5, '#cfc4b4', { p: [0, 1.28, -1.35] }).box(1.3, .06, .9, W, { p: [0, 1.93, -.2] });
    both(k => { const P = [[.5, .75, 1.95], [.72, .95, .85], [.62, 1.88, .3], [.62, 1.9, -.6], [.7, 1.1, -1.85], [.62, .55, -1.9]]; for (let i = 0; i < 5; i++) b.beam([P[i][0] * k, P[i][1], P[i][2]], [P[i + 1][0] * k, P[i + 1][1], P[i + 1][2]], .085, W); b.beam([.72 * k, .95, .85], [.72 * k, .9, -.8], .08, W).beam([.72 * k, .9, -.8], [.62 * k, 1.9, -.6], .08, W).beam([.4 * k, .6, 1.5], [.95 * k, .5, 1.35], .07, IRON).beam([.5 * k, .6, -1.4], [1 * k, .55, -1.35], .09, IRON).cyl(.06, .06, .9, 7, '#cfc4b4', { p: [.3 * k, 1.35, -1.95], r: [-.7, 0, 0] }).cyl(.09, .09, .12, 9, '#ffe9b8', { p: [.35 * k, 2.02, .22], r: [Math.PI / 2, 0, 0] }); });
    b.beam([-.62, 1.88, .3], [.62, 1.88, .3], .08, W).beam([-.62, 1.9, -.6], [.62, 1.9, -.6], .08, W).beam([-.5, .75, 1.95], [.5, .75, 1.95], .09, IRON).add(ico(.2, 1), '#8a7a5a', { p: [.32, 1.45, -.12] }).box(.4, .45, .28, '#6b5a45', { p: [.32, 1.12, -.12] }); b.skull(0, .98, 2.02, .7);
  },
};
const LAMPS = { Pickup: [.72, 1.06, 2.54, 1.05, -2.44], Rig: [.95, 1.75, 3.63, 1, -4.42], Brute: [.75, 1.85, 2.22, 1.85, -2.22], Interceptor: [.7, .8, 2.28, .78, -2.27], Scrapper: [.72, .98, 2.27, .92, -2.27], Buggy: [.3, .95, 2.02, 1.02, -1.92] };
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
function makeRig(kind, paint) {                // builds one vehicle; other players get one each
  const V = VEH[kind], rig = { root: new THREE.Group(), body: new THREE.Group(), wheels: [], brakeMat: null, paint, kind, V }, b = new Builder(); BODIES[kind](b, PAINTS[paint] || PAINTS.White);
  const add = (q, mat, parent = rig.body) => { const m = new THREE.Mesh(q.geo || (q.geo = q.build()), mat); m.castShadow = m.receiveShadow = true; parent.add(m); if (mat === propMat && q.ipos.length) { const i = new THREE.Mesh(q.edge || (q.edge = q.hull()), inkMat); i.name = 'ink'; i.visible = INK; parent.add(i); } return m; };
  add(b, propMat); const [lx, ly, lz, by, bz] = LAMPS[kind];
  add(new Builder().box(.34, .18, .06, '#fff1c8', { p: [lx, ly, lz] }).box(.34, .18, .06, '#fff1c8', { p: [-lx, ly, lz] }), glowMat);
  rig.brakeMat = new THREE.MeshBasicMaterial({ color: '#8d2a22' }); const bx = kind === 'Buggy' ? .35 : .8; add(new Builder().box(.24, .18, .06, '#fff', { p: [bx, by, bz] }).box(.24, .18, .06, '#fff', { p: [-bx, by, bz] }), rig.brakeMat);
  const wheel = (r, w) => { const q = new Builder(), k = r / .5, S = [0, 0, Math.PI / 2]; q.cyl(r, r, w, 16, '#343034', { r: S }).cyl(r * .56, r * .56, w + .03, 9, '#a5774f', { r: S, ink: false }).cyl(r * .34, r * .34, w + .05, 6, '#d8c8ae', { r: S, ink: false }).cyl(r * .13, r * .13, w + .09, 6, RUSTED, { r: S, ink: false }); const n = Math.round(9 * Math.sqrt(k)); for (let i = 0; i < n; i++) { const a = i / n * TAU; q.box(w + .02, .08 * k, .17 * k, '#443e42', { p: [0, Math.cos(a) * r, Math.sin(a) * r], r: [a, 0, 0], ink: r > .7 }); } return q; };
  const F = wheel(V.wrF || V.wr, V.tyre * (V.wrF ? .7 : 1)), Q = V.wrF ? wheel(V.wr, V.tyre) : F, spots = [[V.tw, V.wb], [-V.tw, V.wb], [V.tw, -V.wb], [-V.tw, -V.wb]]; if (V.six) spots.push([V.tw, -V.wb + V.wr * 2.15], [-V.tw, -V.wb + V.wr * 2.15]);
  spots.forEach(([x, z], i) => { const r = i < 2 ? V.wrF || V.wr : V.wr, pivot = new THREE.Group(), spin = new THREE.Group(); pivot.position.set(x, r, z); rig.root.add(pivot); pivot.add(spin); add(i < 2 ? F : Q, propMat, spin); rig.wheels.push({ pivot, spin, x, z, r }); });   // front left, front right, rear left, rear right, extras
  rig.root.add(rig.body); rig.root.rotation.order = 'YXZ'; scene.add(rig.root); return rig;
}
function dropRig(rig) { scene.remove(rig.root); rig.root.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); rig.brakeMat.dispose(); }
let INK = true, rig = null;
function setVehicle(kind, paint) {             // swap what you are driving
  car = VEH[kind]; Object.assign(DRIVE, CONFIG.truck, { topSpeed: car.top, boostSpeed: car.boost, engine: car.engine, boostEngine: CONFIG.truck.boostEngine * car.engine / CONFIG.truck.engine, weight: car.weight }); if (rig) dropRig(rig); rig = makeRig(kind, paint);
}
setVehicle(VEH_NAMES[0], PAINT_NAMES[0]);

