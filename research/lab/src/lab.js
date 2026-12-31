/* ===== 16. THE CONTROL LAB: one car on a small flat pad ============================== */
const LAB = { half: 90 };                      // the pad is 180 m wide
heightFn = (x, z) => { const d = Math.max(Math.abs(x), Math.abs(z)); return d < 100 ? 4 : 4 + smooth(100, 190, d) * (3 + landHeight(x + 900, z - 700) * .8); };
inland = () => 999; lapNear = () => ({ dist: 999, side: 999, s: 0, cut: null }); roadNear = () => ({ dist: 999, side: 999, h: 0, yaw: 0, seg: null });
fillBig = c => { c.nBig = 0; }; fillSmall = c => { c.detail = true; c.nSmall = 0; }; campGrid.clear(); RAMPS.length = 0;
surfaceAt = T => { T.depth = 0; return CONFIG.surfaces.trail; };      // the same ground as in the fight zone
saveBest = () => {}; pause = () => { keys.clear(); held.clear(); cmd.keys.clear(); cmd.gas = false; }; resetTruck = () => { setTruck(0, -50, 0); truck.steer = 0; truck.hop = null; truck.hopNext = 0; truck.boost = 1; cam.init = false; mine.hp = car.hp; shv.side = 0; };
Stunts.land = () => {}; Menu.draw = () => {}; CONFIG.net.bump = false; CONFIG.autoResolution = false; Me.fx = {}; Me.dead = false; cam.mouse = 1; Guns.live = true;
for (const a in BINDS) BINDS[a] = ['', '']; Object.assign(BINDS, { gas: ['KeyW', 'ArrowUp'], back: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], brake: ['Space', ''], nitro: ['ShiftLeft', ''], hop: ['', ''], look: ['KeyF', ''], view: ['KeyC', ''], reset: ['KeyR', ''], mute: ['KeyM', ''] });

/* Shift: a quick push, then nitro for as long as Shift stays down. It drives by itself, W is not needed */
const TAP = { kick: 7, seconds: .16, rest: .7 };   // push in m/s, how long it lasts, shortest time between two pushes
/* The nitro bar: empties in CONFIG.boost.seconds, waits a moment, then fills by itself. Empty ends the nitro until Shift is pressed again */
const TANK = { shove: .08, least: .1, wait: 1, fill: 8, idle: 0 };   // part of the bar the shove costs, least needed to start, seconds before it fills, seconds to fill
function tank(dt) {
  if (truck.boost <= 0) tap.on = false; if (tap.on) { TANK.idle = 0; return; }
  TANK.idle += dt; if (TANK.idle > TANK.wait) truck.boost = Math.min(1, truck.boost + dt / TANK.fill * knob.fill / 100);
}
const tap = { on: false, left: 0, next: 0 };
addEventListener('keydown', e => {
  if (e.repeat || e.metaKey || e.ctrlKey || !BINDS.nitro.includes(codeOf(e))) return; if (truck.boost < TANK.least) return; tap.on = true; if (now() < tap.next) return; truck.boost = Math.max(.01, truck.boost - TANK.shove);
  tap.left = TAP.seconds; tap.next = now() + TAP.rest; cam.shake = Math.max(cam.shake, .16); Sound.blip('sawtooth', 90, 260, .2, .25);
});
function shove(h) {                            // spread over a moment, so it feels like a push and not a jump
  if (tap.left <= 0) return; const k = Math.min(h, tap.left) / TAP.seconds * TAP.kick * knob.kick / 100; tap.left -= h; if (!truck.grounded) return;
  truck.vx += Math.sin(truck.yaw) * k; truck.vz += Math.cos(truck.yaw) * k;
}

/* Q rolls to the left, E to the right. Pressed a little early (just before landing) still counts */
const rolls = { side: 0, at: -1e9 };
addEventListener('keydown', e => { if (e.repeat || e.metaKey || e.ctrlKey) return; if (e.code === 'KeyQ' || e.code === 'KeyE') { rolls.side = e.code === 'KeyQ' ? 1 : -1; rolls.at = now(); } });
function rollNow() { if (rolls.side && now() - rolls.at < .2) { if (car.move === 'shove' ? shoveGo(rolls.side) : HOP.go(Me, rolls.side, 0)) { shakeOff(Me, rolls.side); rolls.side = 0; } } else rolls.side = 0; }

function padWall(T) {                          // the low wall round the pad: you bounce off softly
  const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); for (const a of ['x', 'z']) {
    const [p, r] = a === 'x' ? [sn, cs] : [cs, sn], q = T[a] + p * car.hm, over = Math.abs(q) + Math.abs(p) * car.hl + Math.abs(r) * car.hw - LAB.half, s = Math.sign(q), v = 'v' + a; if (over <= 0) continue;
    T[a] -= s * over; const hit = T[v] * s; if (hit > 0) { T[v] *= -.3; if (hit > 4) { Sound.thud(hit / 14); cam.shake = Math.max(cam.shake, Math.min(.4, hit * .02)); } }
  }
}
{ // wall, a line every 10 m, and two circles to judge how tightly it turns
  const H = LAB.half, wall = new THREE.MeshToonMaterial({ color: '#b0532f' }), paint = new THREE.MeshBasicMaterial({ color: '#b98a50', transparent: true, opacity: .55, depthWrite: false });
  const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.renderOrder = m === paint ? 6 : 0; o.castShadow = m === wall; scene.add(o); };
  for (const s of [-1, 1]) { box(H * 2 + 2, 1.3, 1, 0, 4.65, s * (H + .5), wall); box(1, 1.3, H * 2 + 2, s * (H + .5), 4.65, 0, wall); }
  for (let i = -8; i <= 8; i++) { const w = i % 5 ? .1 : .3; box(w, .02, H * 2, i * 10, 4.03, 0, paint); box(H * 2, .02, w, 0, 4.03, i * 10, paint); }
  for (const r of [10, 20]) { const o = new THREE.Mesh(new THREE.RingGeometry(r - .15, r + .15, 96), new THREE.MeshBasicMaterial({ color: '#e2572b', transparent: true, opacity: .8, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.y = 4.06; o.renderOrder = 7; scene.add(o); }
}

/*GUNS*/
/* The sliders. 100 % = the last man standing version */
const KNOBS = [['speed', 'Top speed'], ['accel', 'Acceleration'], ['kick', 'Nitro start push'], ['nitro', 'Nitro power'], ['last', 'Nitro duration'], ['fill', 'Nitro refill speed'], ['brake', 'Brake'], ['turn', 'Turning'], ['quick', 'Steering quickness'], ['grip', 'Grip'], ['slide', 'Slide length'], ['shove', 'Shove damage']], KNOB0 = k => k === 'shove' ? 150 : 100;
const STOCK = { nitro: CONFIG.boost.seconds, brake: CONFIG.truck.brake, slowTurn: CONFIG.steering.slowTurn, sideForce: CONFIG.steering.sideForce, response: CONFIG.steering.response, grip: CONFIG.surfaces.trail.grip, slide: CONFIG.drift.grip };
const knob = Object.fromEntries(KNOBS.map(([k]) => [k, KNOB0(k)])); { const s = load('lab', null); if (s) for (const k in knob) if (s[k] >= 30 && s[k] <= 250) knob[k] = +s[k]; }
let labCar = load('labCar', 'Pickup'); if (!VEH[labCar]) labCar = 'Pickup';
function tune() {
  const k = Object.fromEntries(Object.entries(knob).map(([a, v]) => [a, v / 100])), S = CONFIG.steering, boostGain = car.boost - car.top;
  DRIVE.topSpeed = car.top * k.speed; DRIVE.boostSpeed = car.top * k.speed + boostGain * k.nitro; DRIVE.engine = car.engine * k.accel; DRIVE.boostEngine = CONFIG.truck.boostEngine * car.engine / CONFIG.truck.engine * k.nitro;
  CONFIG.boost.seconds = STOCK.nitro * k.last; DRIVE.brake = STOCK.brake * k.brake * car.stop; CONFIG.hop.rest = car.roll; S.slowTurn = STOCK.slowTurn * k.turn; S.sideForce = STOCK.sideForce * k.turn; S.response = STOCK.response * k.quick * car.quick; CONFIG.surfaces.trail.grip = STOCK.grip * k.grip; CONFIG.drift.grip = STOCK.slide / k.slide;
  store('lab', knob); store('labCar', labCar);
}
const labText = () => `${VEH_LABEL(labCar)}: ` + KNOBS.map(([k, n]) => `${n} ${knob[k]}%`).join(', ');
{
  const css = document.createElement('style'); css.textContent = `
    #hud > :not(#mine):not(#speedo), #mine > :not(#nitro):not(#labGun), #surface, #touch, #hurt { display: none !important; }
    #lab { position: fixed; z-index: 20; right: 18px; top: 18px; width: 268px; max-height: calc(100vh - 250px); overflow-y: auto; box-sizing: border-box; padding: 12px 16px 14px; background: rgba(28,21,18,.86); color: #f6e9cf; font-size: 18px; } #lab summary { cursor: pointer; font: 800 24px/1.1 var(--big); }
    #lab label { display: grid; grid-template-columns: 1fr auto; margin-top: 7px; line-height: 1.15; } #lab input { grid-column: 1 / 3; width: 100%; margin: 3px 0 0; accent-color: #ff6a2b; } #lab select { width: 100%; margin-top: 10px; padding: 5px; font: inherit; color: #1c1512; background: #f6e9cf; border: 0; }
    #lab .row { display: flex; gap: 8px; margin-top: 12px; } #lab button { flex: 1; padding: 7px 4px; font: inherit; color: #1c1512; background: #f6e9cf; border: 0; cursor: pointer; }
    #view { cursor: crosshair; } #labGun { width: 100%; box-sizing: border-box; padding: 3px 12px 6px; margin-bottom: 4px; background: rgba(28,21,18,.86); color: #f6e9cf; font-size: 19px; text-align: center; } #labGun i { display: block; height: 6px; margin-top: 3px; background: rgba(246,233,207,.2); } #labGun u { display: block; height: 100%; width: 0; }
    .labTag { position: fixed; z-index: 4; left: 0; top: 0; pointer-events: none; padding: 1px 8px 4px; background: rgba(28,21,18,.75); color: #f6e9cf; font-size: 16px; white-space: pre; } .labTag i { display: block; height: 5px; background: rgba(246,233,207,.25); } .labTag u { display: block; height: 100%; background: #e2572b; }
    .labTag em { display: none; } .labTag.edge { z-index: 21; padding: 5px 12px 7px; font-size: 19px; background: rgba(28,21,18,.9); outline: 2px solid #ffb63a; } .labTag.edge em { display: inline-block; margin-right: 9px; font-style: normal; color: #ffb63a; } .labTag.dead b { color: #ff7a5c; } .labTag.edge.dead { outline-color: #ff5a3c; }
    #labHit { position: fixed; z-index: 22; left: 0; top: 0; pointer-events: none; } #labHit svg { position: absolute; width: 44px; height: 44px; fill: none; stroke: #fff; stroke-width: 3.5; filter: drop-shadow(0 0 1px #1c1512) drop-shadow(0 0 1px #1c1512); } #labHit b { position: absolute; left: 26px; top: -34px; font: 800 28px/1 var(--big); color: #fff; white-space: pre; text-shadow: 0 0 4px #1c1512, 0 2px 0 #1c1512; } #labHit.dead svg { stroke: #ff5a3c; } #labHit.dead b { color: #ff7a5c; }
    #labCars { position: fixed; z-index: 20; left: 18px; bottom: 18px; width: 300px; box-sizing: border-box; display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; padding: 10px; background: rgba(28,21,18,.8); color: #f6e9cf; } #labCars p { grid-column: 1 / 4; margin: 0 0 2px; font-size: 16px; line-height: 1.25; min-height: 150px; white-space: pre-line; }
    #labCars button { position: relative; padding: 2px 2px 4px; border: 2px solid transparent; background: rgba(246,233,207,.16); color: inherit; font: inherit; font-size: 15px; line-height: 1.1; cursor: pointer; } #labCars button:hover { background: rgba(246,233,207,.3); } #labCars button[aria-pressed=true] { border-color: #ff6a2b; background: rgba(255,106,43,.35); } #labCars img { display: block; width: 100%; height: 38px; object-fit: contain; } #labCars i { position: absolute; left: 5px; top: 2px; font-style: normal; color: #ffb63a; }
    #labKeys { position: fixed; z-index: 20; left: 18px; top: 18px; padding: 10px 14px; background: rgba(28,21,18,.72); color: #f6e9cf; font-size: 14px; line-height: 1.2; } #labKeys b { display: inline-block; min-width: 82px; color: #ffb63a; }`; document.head.append(css);
  const add = html => { const d = document.createElement('div'); d.innerHTML = html; const e = d.firstElementChild; document.body.append(e); return e; };
  add(`<div id="labKeys">${[['W', 'hold to accelerate'], ['Shift', 'hold for nitro, starts with a push'], ['S', 'slow down, reverse'], ['A D', 'steer'], ['Space', 'brake, slides in a turn'], ['Q E', 'roll left or right. Heavy cars shove'], ['Left click', 'fire, the mouse aims'], ['T', 'targets on or off'], ['G', 'targets shoot back'], ['H', 'show the hit boxes'], ['1 to 9, 0, -', 'change the car'], ['C', 'change the view'], ['R', 'back to the start']].map(([a, b]) => `<div><b>${a}</b> ${b}</div>`).join('')}</div>`);
  const L = add(`<details id="lab" open><summary>Tuning</summary>${KNOBS.map(([k, n]) => `<label>${n}<span></span><input type="range" min="30" max="250" step="5" data-k="${k}"></label>`).join('')}<div class="row"><button data-do="reset">Reset</button><button data-do="copy">Copy values</button></div></details>`);
  const show = () => { for (const i of L.querySelectorAll('input')) { i.value = knob[i.dataset.k]; i.previousElementSibling.textContent = knob[i.dataset.k] + '%'; } };
  L.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; knob[k] = +e.target.value; show(); tune(); });
  L.addEventListener('change', e => { e.target.blur(); });
  L.addEventListener('click', e => { const b = e.target.closest('button'), s = e.target.closest('summary'); if (s) setTimeout(() => s.blur()); if (!b) return; b.blur();
    if (b.dataset.do === 'reset') { for (const k in knob) knob[k] = KNOB0(k); show(); tune(); return; }
    const done = ok => { b.textContent = ok ? 'Copied' : 'Not copied'; setTimeout(() => { b.textContent = 'Copy values'; }, 1500); }, t = document.createElement('textarea'); t.value = labText(); document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); done(ok); });
  show();
}

/* The cars: click a picture, or press its key */
const CARKEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-'], CARCODES = [...'1234567890'].map(n => 'Digit' + n).concat('Minus'); let carBox = null;
function pickCar(k) {
  labCar = k; setVehicle(k, 'Rust'); Tracks.lift(); tune(); swapGun(); const c = CARS[k];
  for (const b of carBox.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.k === k); carBox.querySelector('p').textContent = `${VEH_LABEL(k)}: ${c.role}\n+ ${c.plus}\n\u2212 ${c.minus}\n${c.gun.name}: ${c.gun.text}\nAgainst it: ${c.beat}`;
}
function carMenu() {
  carBox = document.createElement('div'); carBox.id = 'labCars'; carBox.innerHTML = '<p></p>' + VEH_NAMES.map((k, i) => `<button data-k="${k}"><img alt="" src="${SHOTS[k]}"><i>${CARKEYS[i]}</i>${VEH_LABEL(k)}</button>`).join(''); document.body.append(carBox);
  carBox.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); pickCar(b.dataset.k); } });
  addEventListener('keydown', e => { const i = CARCODES.indexOf(e.code); if (i >= 0 && !e.repeat && !e.metaKey && !e.ctrlKey && VEH_NAMES[i]) pickCar(VEH_NAMES[i]); });
}

let last = performance.now(), acc = 0; const perf = { n: 0, sum: 0 }, STEP = 1 / 120;
function advance(dt) {
  uTime.value += dt; readInput(); if (!act('nitro')) { tap.on = false; tap.left = 0; } tank(dt); if (!tap.on) input.throttle = act('gas') ? 1 : 0; input.boost = tap.on; rollNow(); acc += dt; while (acc >= STEP) { shove(STEP); shoveBefore(STEP); stepTruck(STEP, input); shoveAfter(STEP); ramming(); acc -= STEP; }
  poseTruck(truck, rig, dt); Dust.fromTruck(truck, dt); shooting(dt); flyShots(dt); dummies(dt); drawHit(); hitBoxes(); Fx.update(dt); Smash.update(dt); Dust.update(dt); Tracks.update(truck); updateHUD(); updateChunks(false); updateCamera(dt, uTime.value); Sound.update(dt, true);
}
function frame(now) { requestAnimationFrame(frame); if (now - last < 1000 / 60 - 5.7) return; const raw = (now - last) / 1000; last = now; advance(clamp(raw, 0, .05)); renderer.render(scene, camera); }

Dust.init(); Tracks.init(); Smash.init(); cam.view = clamp(load('cameraLast', 1) | 0, 0, CONFIG.camera.views.length - 1);
Object.assign(truck, { x: 0, z: -50, yaw: 0 }); setQuality(quality); drawGarage = () => {}; thumbs(); updateChunks(true); resetTruck(); { const g = document.createElement('div'); g.id = 'labGun'; g.innerHTML = '<b></b><i><u id="labHeat"></u></i><span id="labHpText"></span><i><u id="labHp"></u></i>'; $('mine').prepend(g); } carMenu(); pickCar(labCar); Sound.mute(!!load('mute', 0));
game.mode = 'play'; showUI(); $('nitro').querySelector('span').textContent = 'Nitro'; $('boot').remove();
window.GAME = { stuck, fires, burns, shots, DUMMIES, mine, CARS, Me, Guns, pickCar, truck, CONFIG, DRIVE, knob, keys, input, cam, game, advance, scene, camera, renderer, BINDS, car: () => car };
requestAnimationFrame(frame);
