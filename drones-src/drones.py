import re
S=open('/tmp/w/dr/base.html').read()
def sub(a,b,n=1):
    global S
    c=S.count(a); assert c==n,(c,a[:90]); S=S.replace(a,b)
rd=lambda f:open('/tmp/w/dr/'+f).read()
# numbers
sub("radius: 138,","radius: 69.5,"); sub("mound: 4.2, rim: 2.6,","mound: 0, rim: 3.4,"); sub("rings: [[5, 32, 60], [9, 66, 116]]","rings: []")
sub("  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, q = a + Math.PI / 4; for (const [w, r, m] of [[a, 86, P$.domes[0]]","  for (let i = 0; i < 0; i++) { const a = i * Math.PI / 2, q = a + Math.PI / 4; for (const [w, r, m] of [[a, 86, P$.domes[0]]")
sub("  if (c.kind === 'pit') {\n","  if (c.kind === 'pit') { return;\n")
sub("out: P$.radius + 27","out: P$.radius + 46")
sub("'dune-tide:'","'rust-drones:'",2)
S,n=re.subn(r"PROTOCOL = 25\b","PROTOCOL = 1001",S); assert n==1,n
# bodies
sub("let INK = true, rig = null;",rd('body.js')+"\nlet INK = true, rig = null;")
sub("for (const k in BOX) Object.assign(VEH[k], {","droneBox(BOX);\nfor (const k in BOX) Object.assign(VEH[k], {")
sub("o.name !== 'ink'; } }); } }","o.name !== 'ink' && o.name !== 'air'; } }); } }"); sub("if (!o.isMesh) return; if (g) { o.solid","if (!o.isMesh || o.name === 'air') return; if (g) { o.solid")
sub("o.name === 'ink' || o.name === 'blob'","o.name === 'ink' || o.name === 'air'")
# before the game starts
sub("const HOME = (c => [...fromCamp(c, ...CONFIG.world.titleSpot), c.yaw + .6])(SITES[0]);","const HOME = HOMEDOME;")
sub("/* ===== 16. MAIN LOOP",rd('fly.js')+rd('hudx.js')+rd('dome.js')+rd('rules.js')+"\n/* ===== 16. MAIN LOOP")
# moves without wheels
sub("if (!T.grounded || F.dead || t < (F.shv?.next || 0)) return false;","if (F.dead || t < (F.shv?.next || 0)) return false;")
sub("if (k >= 1 || !T.grounded || q.age","if (k >= 1 || q.age")
# ramming with height
sub("Math.abs(O.y - T.y) > 2) { if (p.shave)","stacked(C, p.V, O.y - T.y) <= 0) { if (p.shave)")
sub("const V = p.V, B = C.box.rect; let touch = false;","const V = p.V, B = C.box.rect; let touch = false; if (climb(F, p)) continue;")
# places with a height
sub("setTruck(x, z, yaw); cam.init = false; updateChunks(true); setTruck(x, z, yaw); rig.root.visible = true; } else Object.assign(T, { x, z, yaw, vx: 0, vz: 0, vy: 0, yawRate: 0, pitch: 0, roll: 0, flip: 0, barrel: 0, grounded: true, y: groundAt(x, z), fly: groundAt(x, z) });",
    "setTruck(x, z, yaw, at[3]); cam.init = false; updateChunks(true); rig.root.visible = true; } else Object.assign(T, { x, z, yaw, vx: 0, vz: 0, vy: 0, yawRate: 0, pitch: 0, roll: 0, flip: 0, barrel: 0, nose: 0, tF: 0, tL: 0, grounded: false, y: at[3] ?? groundAt(x, z) + 2, fly: 0 }); F.rng = null; F.gy = yaw; F.gp = 0; F.aimPt = null;")
# online: upward speed and the pitch of the gun travel where steering and leaning were
sub("q(T.vz, 100), q(T.steer, 50), q(T.lean, 1000)","q(T.vz, 100), q(clamp((T.vy || 0) / 60, -1, 1), 1000), q(clamp((F.gp || 0) / 1.6, -1, 1), 1000)")
sub("T.vx = vx; T.vz = vz; T.flip = flip; T.barrel = barrel;\n","T.vx = vx; T.vz = vz; T.flip = flip; T.barrel = barrel; T.vy = steer * 60; T.gp = lean * 1.6; T.push = f & 8 ? 1 : 0; T.yawRate = 0;\n")
sub("y = lerp(a[2], b[2], k); yaw = a[4]","y = m(a[2], a[9] * 60, b[2], b[9] * 60); yaw = a[4]")
sub("z = a[3] + a[8] * e; [, , y, , yaw","z = a[3] + a[8] * e; const y9 = a[2] + a[9] * 60 * e; [, , , , yaw"); sub("[, , , , yaw, pitch, roll, vx, vz, steer, lean] = a;","[, , , , yaw, pitch, roll, vx, vz, steer, lean] = a; y = y9;")
sub("let g = 0; for (let w = 0; w < 4; w++) { const q = p.rig.wheels[w]; g += (T.wheelH[w] = supportAt(T.x + sin * q.z + cos * q.x, T.z + cos * q.z - sin * q.x, y)) / 4; }","const g = -99;")
sub("if (!p.local) T.y = T.grounded ? g : Math.max(y, g); T.surface = surfaceAt(T, T.x, T.z, g);","if (!p.local) T.y = y; T.fighter = p; T.surface = CONFIG.surfaces.sand;")
sub("T.speed = Math.hypot(T.vx, T.vz);\n      const dist","T.speed = Math.hypot(T.vx, T.vy || 0, T.vz);\n      const dist")
# pickups in the air
i=S.index("for (const [n, r, off, first] of [[1, 0, 0, 1], [4, 34 * PK"); j=S.index("\n",i)
S=S[:i]+"for (const [i, a, r, y] of [[1, 0, 0, 62.4], [0, 1.9, 30, 40], [1, 3.6, 26, 78], [0, 5.4, 34, 60], [1, .55, 64, 34], [0, 2.4, 70, 74], [1, 4.4, 62, 16], [0, 3.2, 22, 4], [0, 5.75, 24, 108], [1, 2.05, 28, 116]]) SPOTS.push({ x: PIT.X + Math.sin(a) * r, z: PIT.Z + Math.cos(a) * r, y: PIT.H + y - .6, n: 0, down: 0, pit: true, col: i, row: 0 });   // every other one is a shield"+S[j:]
sub("Math.abs(s.x - F.T.x) > 3.4 || Math.abs(s.z - F.T.z) > 3.4 || Math.abs(F.T.y - s.y) > 4)","Math.abs(s.x - F.T.x) > 4.6 || Math.abs(s.z - F.T.z) > 4.6 || Math.abs(F.T.y - s.y) > 4.6)")
# canisters: they stick to whatever they hit
sub("if (Pit.on) { const a = c.x - PIT.X, b = c.z - PIT.Z, d = Math.hypot(a, b); if (d > PIT.R - 1 && d < PIT.R + 12) { c.x = PIT.X + a / d * (PIT.R - 1); c.z = PIT.Z + b / d * (PIT.R - 1); } } const g = topAt(c.x, c.z) + .35; if (c.y < g) { c.y = g; c.vx = c.vy = c.vz = 0; c.down ||= t; }",
    "if (c.stuck || sdf(c.x, c.y, c.z) < .45) { c.vx = c.vy = c.vz = 0; c.stuck = true; c.down ||= t; }")
sub("Math.abs(O.T.y - c.y) < 1.6 && overCar(O, c.x, c.z) < c.G.grab","farFrom(O, c.x, c.y, c.z) < c.G.grab")
sub("Object.assign(c, { O, l, up, f, free: false, down: 0,","Object.assign(c, { O, l, up, f, free: false, stuck: false, down: 0,"); sub("c.O = null; c.free = true; c.down = 0; c.vx","c.O = null; c.free = true; c.stuck = false; c.down = 0; c.vx")
sub("c.y = T.y + c.up; }\n","c.y = T.y + c.up; c.x += (T.vx || 0) * 0; }\n")
sub("g.shape = (x, z, R) => { for (let i = 0; i < n; i++) { const a = i / seg * TAU, s = Math.sin(a) * R, c = Math.cos(a) * R, y = topAt(x + s, z + c) + .18;","g.shape = (x, z, R, Y) => { for (let i = 0; i < n; i++) { const a = i / seg * TAU, s = Math.sin(a) * R, c = Math.cos(a) * R, y = Y ?? topAt(x + s, z + c) + .18;")
sub("if (Math.hypot(c.x - c.rx, c.z - c.rz) > .15) { c.rx = c.x; c.rz = c.z; c.ring.geometry.shape(c.x, c.z, c.G.radius); c.ring.position.set(c.x, 0, c.z); c.trap.geometry.shape(c.x, c.z, c.G.grab); c.trap.position.set(c.x, .03, c.z); }",
    "if (c.rx > 1e8) { c.rx = 0; c.ring.geometry.shape(0, 0, c.G.radius, 0); c.trap.geometry.shape(0, 0, c.G.grab, 0); } c.ring.position.set(c.x, c.y, c.z); c.trap.position.set(c.x, c.y, c.z); c.ring.rotation.set(t * 2.1, t * 1.3, 0); c.trap.rotation.set(t * 1.7, 0, t * 2.6);   // the circles turn, so that you see a ball")
sub("O.T.y < groundAt(O.T.x, O.T.z) + 1 && overCar","O.T.y < groundAt(O.T.x, O.T.z) + 3.2 && overCar")
sub("Battle.blast(c.x, c.z, R, 0, c.F.id, '', Math.max(groundAt(c.x, c.z), c.y - 1));","Battle.blast(c.x, c.z, R, 0, c.F.id, '', c.y - .6);")
# keys
sub("['gas', 'Gas', 'KeyW', 'ArrowUp'], ['back', 'Slow down, reverse', 'KeyS', 'ArrowDown'], ['left', 'Steer left', 'KeyA', 'ArrowLeft'], ['right', 'Steer right', 'KeyD', 'ArrowRight'],","['gas', 'Fly forward', 'KeyW', 'ArrowUp'], ['back', 'Fly back', 'KeyS', 'ArrowDown'], ['left', 'Fly left', 'KeyA', 'ArrowLeft'], ['right', 'Fly right', 'KeyD', 'ArrowRight'],")
sub("['brake', 'Brake and slide', 'Space', '']","['brake', 'Climb', 'Space', ''], ['down', 'Sink', 'KeyC', '']")
sub("['reset', 'Put the car upright', 'KeyR', ''], ",""); sub("  if (bound(c, 'reset') && !Me.dead) resetTruck();\n","")
sub("'left', 'right', 'brake', 'nitro']) for","'left', 'right', 'brake', 'down', 'nitro']) for")
sub("if (input.boost && truck.boost > 0 && !input.hand || on(Me, 'super')) input.throttle = 1;","if (input.boost && truck.boost > 0 && !input.brake && !input.steer && !act('brake') && !act('down')) input.throttle = 1;")
sub("input.throttle = input.steer = 0; input.brake = 0; input.hand = true;","input.throttle = input.steer = 0; input.brake = 0; input.hand = false;")
sub("load(Pit.on ? 'cameraArena' : 'camera', Pit.on ? 1 : 0)","load('view', 0)"); sub("load('cameraArena', 1)","load('view', 0)"); sub("store('cameraArena', v); store('camera', v);","store('view', v);")
sub("T.y + (p.me || p.shownTo > uTime.value ? 7 : 3.1)","T.y + (p.me || p.shownTo > uTime.value ? 7 : 3.1)")
sub("Math.hypot(T.x - camera.position.x, T.z - camera.position.z) < F.V.wb + 4.5","Math.hypot(T.x - camera.position.x, T.y + 1 - camera.position.y, T.z - camera.position.z) < F.V.wb + 4.5")
sub("for (const k of ['x', 'y', 'z', 'yaw', 'vx', 'vz', 'vF', 'speed']) truck[k] = S.T[k];","for (const k of ['x', 'y', 'z', 'yaw', 'vx', 'vy', 'vz', 'vF', 'speed', 'nose', 'tL', 'tF', 'push']) truck[k] = S.T[k] || 0;")
sub("  body.aiming #view { cursor: none; }","  #gunDot { position: fixed; left: -5px; top: -5px; width: 10px; height: 10px; border: 2px solid #ffb347; border-radius: 50%; box-shadow: 0 0 0 1px rgba(28,21,18,.7); z-index: 5; pointer-events: none; } #grabHint { position: fixed; left: 50%; top: 64%; transform: translateX(-50%); padding: 5px 12px; background: rgba(28,21,18,.75); color: var(--bone); font-size: 15px; z-index: 5; pointer-events: none; } #gunDot[hidden], #grabHint[hidden] { display: none; }\n  body.aiming #view { cursor: none; }")
sub("far = r.isFar ? d > 21 : d > 25; if (far","far = r.isFar ? d > 21 : d > 25, dim = r.dim ? d > 62 : d > 70; if (dim !== !!r.dim && !r.faded) { r.dim = dim; r.root.traverse(o => { if (o.isMesh && o.name !== 'air' && o.name !== 'ink') o.castShadow = !dim; }); } if (far")
exec(rd('texts.py'))
open('/tmp/w/dr/index.html','w').write(S)
