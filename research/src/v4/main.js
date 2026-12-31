/* ===== 15. MAIN LOOP ================================================================ */
const perf = { n: 0, sum: 0 };
let last = performance.now(), acc = 0;
const STEP = 1 / 120;                          // physics runs at a fixed rate, whatever the display does
function advance(dt) {                         // one frame of game time
  uTime.value += dt; if (game.mode === 'title') autopilot(); else readInput();
  acc += dt; while (acc >= STEP) { stepTruck(STEP, input); acc -= STEP; }
  poseTruck(truck, rig, dt); Dust.fromTruck(truck, dt); Net.update(dt); Smash.update(dt); Dust.update(dt); Tracks.update(truck); Birds.update(dt, uTime.value);
  if (game.mode === 'play') { updateScore(dt); updateHUD(); }
  updateChunks(false); updateCamera(dt, uTime.value); Sound.update(dt, game.mode === 'play');
}
@@FRAME@@

Birds.init(); Dust.init(); Tracks.init(); Smash.init();
cam.view = clamp(load('view', 0) | 0, 0, CONFIG.camera.views.length - 1);
{ const P = ROADS[0].pts, i = CONFIG.world.titleSpot % P.length, q = P[(i + 1) % P.length]; pilot = i + 1; Object.assign(truck, { x: P[i].x, z: P[i].z, yaw: Math.atan2(q.x - P[i].x, q.z - P[i].z) }); }
setQuality(quality); thumbs(); updateChunks(true); setTruck(truck.x, truck.z, truck.yaw); Sound.mute(!!load('mute', 0));

$('bStart').onclick = () => { Sound.start(); Net.saveName(); newRun(); if (Net.friends().length) notice(`Also here: ${Net.friends().map(p => p.name).join(', ')}`, '#7fd08a'); };
$('bResume').onclick = resume;
$('bNew').onclick = () => { newRun(); Sound.start(); last = performance.now(); };
$('bPause').onclick = pause; Net.bindUI(); $('map').onclick = () => BigMap.show(true); $('bMapClose').onclick = () => BigMap.show(false); $('island').onclick = e => BigMap.click(e);
$('bMute').onclick = $('bMute2').onclick = e => { Sound.mute(!Sound.muted); e.currentTarget.blur(); };
$('bQual').onclick = $('bQual2').onclick = $('bQual3').onclick = e => { nextQuality(); e.currentTarget.blur(); };
if (game.best.score) $('bestStart').textContent = `Your best run: ${fmt(game.best.score)} points. Best combo: ${fmt(game.best.chain)}`;
$('bStart').textContent = 'Start driving'; $('bStart').disabled = false;
window.GAME = { Net, CONFIG, truck, game, cam, input, keys, renderer, advance, chunks, loaded, scene, camera, travelTo, CAMPS, BIOMES, RAMPS, ROADS, PROPS, BigMap, Smash, Stunts, groundAt, inland, heightFn, campAt, roadNear, fromCamp, VEH, car: () => car, HALF };   // handy in the browser console
requestAnimationFrame(frame); Net.start();
</script>
</body>
</html>
