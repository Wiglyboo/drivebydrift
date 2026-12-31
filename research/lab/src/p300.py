import json
C=json.load(open('before300/cars.json'))
for k in C: C[k]['hp']+=300   # on top of its own health
def G(k,**q): C[k]['gun'].update(q)
G('Scrapper',color='#7a3d1c',text='Rusty saw blades that bounce off walls up to three times')
G('Rig',name='Rocket launcher',text='One big rocket with a wide blast. Slow to aim and reload',look='rocket',size=.3,color='#a3281c',sound=['launch',1,.6])
C['Rig'].update(plus='Lots of health, big blast from far away, hard ram',beat='Watch for the rocket: it is slow. Dodge sideways, then attack while it reloads')
g=C['Brute']['gun']; g.clear(); g.update(name='Canister toss',text='A canister that sticks where it lands and bursts 2 seconds later. A roll or shove shakes it off',kind='can',damage=60,count=1,burst=1,rate=.8,spread=.02,speed=38,range=55,radius=7,fuse=2,shots=5,cool=4.5,swing=4.5,kick=1,push=8,size=.42,color='#c8321f',sound=['launch',.6,.8])
C['Brute'].update(plus='Hardest single hit, drives cars out of hiding',minus='Always 2 seconds late, good players shake it off',beat='A canister on you? Roll or shove with Q or E. On the ground? Drive on')
g=C['Hotrod']['gun']; g.clear(); g.update(name='Burning oil thrower',text='Throws burning oil. A hit sets the car on fire for 4 seconds, and oil on the ground burns for 5',kind='oil',damage=3,count=1,burst=1,rate=8,spread=.05,speed=45,range=50,radius=0,burn=14,burnFor=4,pool=2.8,poolFor=5,shots=36,cool=4.5,swing=8,kick=0,push=0,size=.24,color='#ff8a2a',sound=['hiss',.16,.6])
C['Hotrod'].update(plus='Strongest nitro, blocks the way with fire',minus='Slippery, long braking, little damage at once',beat='Do not drive through the flames, and fight it from more than 50 m')
for k,b in {'Pickup':'Keep moving sideways, or get out of its 85 m reach','Camper':'The rockets wobble: keep your distance or change direction','Bus':'Get right beside it. The bombs cannot land closer than 14 m','Interceptor':'Get close and block it. It slides in tight turns','Scrapper':'The blades are slow. Stay away from walls, they bounce','Rally':'Ram it. Its own ram is weak, and it needs exact aim','Hearse':'Never drive straight toward it. Get close, it turns slowly','Buggy':'Block its way and ram it once or twice. Its bullets are weak'}.items(): C[k]['beat']=b
C['Bus'].update(plus='Most health, hardest ram, shoots over obstacles'); C['Camper'].update(plus='Hits whole groups, never has to aim exactly'); C['Scrapper'].update(plus='Good grip, strong ram for a car, blades come back off walls')
C['Interceptor'].update(minus='Little health, weak ram, slides in tight turns'); C['Rally'].update(minus='Little health, weak ram, needs exact aim'); C['Buggy'].update(plus='Quickest start, sharpest turns, smallest target, rolls most often',minus='Least health, weakest ram, small bullets')
import os
# heat: how many trigger presses until too hot (big shots heat a lot), and seconds to cool. Never under 1.5 s or over 4 s
for k,(n,t) in dict(Buggy=(88,1.5),Rally=(8,2),Interceptor=(40,2),Pickup=(55,2.5),Scrapper=(10,2.5),Hotrod=(32,3),Hearse=(4,3.5),Camper=(4,3.5),Brute=(4,3.5),Rig=(4,4),Bus=(3,4)).items(): G(k,shots=n,cool=t)
if os.path.exists('fair300.json'):
    for k,v in json.load(open('fair300.json')).items():
        v=dict(v); g=v.pop('gun',{}); C[k].update(v); C[k]['gun'].update(g)
json.dump(C,open('cars.json','w'),indent=1,ensure_ascii=False)

s=open('before300/guns.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
i=s.index("  Rig(g) {"); j=s.index("  Camper(g) {")
s=s[:i]+"""  Rig(g) {                                     // rocket launcher: a fat tube with the next rocket looking out, spare rockets on both sides
    g.box(1.1, .3, 1.5, RUSTED, { p: [0, .62, -.1] }).cyl(.46, .46, 2.5, 14, '#5d6b43', { p: [0, 1.02, .35], r: FWD }).cyl(.62, .46, .5, 14, DARK, { p: [0, 1.02, -1.1], r: [-Math.PI / 2, 0, 0] }).cyl(.53, .53, .2, 14, GOLD, { p: [0, 1.02, 1.55], r: FWD }).cyl(.53, .53, .16, 14, DARK, { p: [0, 1.02, .2], r: FWD }).cyl(.4, .4, .1, 14, HOLE, { p: [0, 1.02, 1.63], r: FWD, ink: false });
    g.cyl(.3, .3, .7, 12, '#efe2c6', { p: [0, 1.02, 1.75], r: FWD }).cyl(.03, .3, .62, 12, RED, { p: [0, 1.02, 2.4], r: FWD }).box(.3, .34, .4, DARK, { p: [.55, 1.42, .1] }).cyl(.11, .11, .1, 9, '#7fc4d6', { p: [.55, 1.44, .33], r: FWD });
    for (const s of [1, -1]) { g.cyl(.2, .2, 1.3, 10, '#efe2c6', { p: [.82 * s, .72, .05], r: FWD }).cyl(.02, .2, .42, 10, RED, { p: [.82 * s, .72, .9], r: FWD }).cyl(.21, .21, .12, 10, RED, { p: [.82 * s, .72, -.35], r: FWD }); for (const r of [0, Math.PI / 2]) g.box(.58, .04, .3, RED, { p: [.82 * s, .72, -.55], r: [0, 0, r + .78] }); } return [1.02, 2.3];
  },
  Brute(g, W) {                                // canister thrower: one short wide tube over a drum full of canisters
    g.box(.9, .4, .8, W, { p: [0, .74, -.35] }).cyl(.36, .3, 1.15, 12, IRON, { p: [0, .92, .5], r: [Math.PI / 2 - .16, 0, 0] }).cyl(.43, .43, .18, 12, GOLD, { p: [0, 1.0, 1.02], r: [Math.PI / 2 - .16, 0, 0] }).cyl(.3, .3, .2, 12, HOLE, { p: [0, 1.005, 1.04], r: [Math.PI / 2 - .16, 0, 0], ink: false }).cyl(.52, .52, .5, 12, DARK, { p: [0, 1.2, -.4], r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; for (const s of [1, -1]) g.cyl(.13, .13, .16, 8, i % 2 ? GOLD : '#c8321f', { p: [.27 * s, 1.2 + Math.sin(a) * .33, -.4 + Math.cos(a) * .33], r: [0, 0, Math.PI / 2] }); } for (const s of [1, -1]) g.cyl(.16, .16, .5, 9, '#c8321f', { p: [.62 * s, .72, -.2] }).cyl(.17, .17, .09, 9, GOLD, { p: [.62 * s, .74, -.2], ink: false }); return [.98, 1.15];
  },
"""+s[j:]
sub(".box(.12, .36, 1.4, RUSTED, { p: [.5, .74, .15] }).box(.12, .36, 1.4, '#8b8176', { p: [-.5, .74, .15] })",".box(.1, .16, 1.4, RUSTED, { p: [.5, .66, .15] }).box(.1, .16, 1.4, '#8b8176', { p: [-.5, .66, .15] })")
sub("q.cyl(.42, .42, .05, 14, '#d8d2c6', {})","q.cyl(.47, .47, .06, 14, '#7a3d1c', {}).cyl(.3, .3, .075, 12, '#a3582c', { ink: false })"); sub("q.box(.12, .05, .12, '#d8d2c6', { p: [Math.sin(a) * .43, 0, Math.cos(a) * .43]","q.box(.17, .06, .17, '#4a2412', { p: [Math.sin(a) * .5, 0, Math.cos(a) * .5]")
i=s.index("  Hotrod(g, W) {"); j=s.index("  Hearse(g) {")
s=s[:i]+"""  Hotrod(g, W) {                               // burning oil thrower: two black oil drums, a pump and a wide nozzle that drips
    for (const x of [-.31, .31]) g.cyl(.27, .27, .9, 12, '#2a2426', { p: [x, .74, -.45], r: FWD }).cyl(.28, .28, .1, 12, '#ff8a2a', { p: [x, .74, -.2], r: FWD }).cyl(.28, .28, .1, 12, '#ff8a2a', { p: [x, .74, -.7], r: FWD }).cyl(.05, .05, .5, 7, CHROME, { p: [x * .5, .68, .15], r: FWD });
    g.cyl(.12, .16, 1, 10, IRON, { p: [0, .66, .55], r: FWD }).cyl(.3, .14, .36, 12, DARK, { p: [0, .66, 1.15], r: FWD }).cyl(.24, .24, .37, 12, HOLE, { p: [0, .66, 1.16], r: FWD, ink: false }).cyl(.02, .1, .34, 7, '#ffb23e', { p: [0, .46, 1.34], ink: false }).cyl(.05, .02, .22, 7, '#2a2426', { p: [0, .38, 1.2], ink: false }).skull(0, 1.05, .1, .38); return [.66, 1.4];
  },
"""+s[j:]
# --- hazards: canisters that stick, burning oil
i=s.index("/* ----- shooting ----- */")
s=s[:i]+"""/* ----- canisters that stick, cars on fire and burning oil on the ground ----- */
const stuck = [], fires = [], burns = new Map(), G_CAN = new THREE.CylinderGeometry(.5, .5, 1.7, 10), G_EDGE = new THREE.RingGeometry(.965, 1, 48), G_DISC = new THREE.CircleGeometry(1, 20), M_EDGE = new THREE.MeshBasicMaterial({ color: '#e2301c', transparent: true, opacity: .8, depthWrite: false }), M_FIRE = new THREE.MeshBasicMaterial({ color: '#ff7a1c', transparent: true, opacity: .9, depthWrite: false }), M_OIL = new THREE.MeshBasicMaterial({ color: '#2a1a12', transparent: true, opacity: .75, depthWrite: false });
const flat = (geo, mat, x, z, r) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, groundAt(x, z) + .08, z); m.scale.setScalar(r); m.renderOrder = 1; scene.add(m); return m; };
function stickCan(q, O) {                      // on a car it rides along, on the ground it waits
  const c = { q, O, x: q.x, y: q.y, z: q.z, at: now() + q.G.fuse, vx: 0, vy: 0, vz: 0, free: !O, beep: 0, mesh: q.mesh, ring: flat(G_EDGE, M_EDGE, q.x, q.z, q.G.radius) }; q.mesh = null;
  if (O) { const T = O.T, dx = q.x - T.x, dz = q.z - T.z, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); c.l = clamp(dx * cs - dz * sn, -O.V.rad * .8, O.V.rad * .8); c.f = clamp(dx * sn + dz * cs, -O.V.hull[0], O.V.hull[0]); c.up = (O.rig || rig).turretY + .1; c.l *= .8; } stuck.push(c); Sound.play('clank', .5, q.x, q.z, { rate: .8 });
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
    for (const O of targetsOf(f.q)) { if (O.dead || O.T.y > groundAt(O.T.x, O.T.z) + 1) continue; for (const o of O.V.hull) if (Math.hypot(O.T.x + Math.sin(O.T.yaw) * o - f.x, O.T.z + Math.cos(O.T.yaw) * o - f.z) < f.r + O.V.rad * .6) { ignite(O, f.q, 1); break; } }
  }
  for (const [O, b] of burns) {
    if (O.dead || t > b.to) { burns.delete(O); continue; } if (Math.random() < dt * 22) flame(O.T.x + (Math.random() - .5) * 2, O.T.y + 1.2 + Math.random(), O.T.z + (Math.random() - .5) * 2, 1.1); if (t < b.next) continue; b.next += .25; hurt(O, b.q.k * b.q.G.burn * .25, 0, 0, 0, b.q);
  }
}

"""+s[i:]
sub("  if (G.kind === 'flame') { q.ex","  if (arcs(G)) { const d = clamp(d0, 5, G.range), time = d / G.speed; q.vy = (ty - .7 - y + 13 * time * time) / time; q.left = 1e9; }\n  if (G.kind === 'flame') { q.ex")
sub("function makeShot(","const arcs = G => G.kind === 'can' || G.kind === 'oil';\nfunction makeShot(")
sub("G.kind === 'blade' ? DISC1 : BALL1, shotMat(c)), s = G.size;","G.kind === 'blade' ? DISC1 : G.kind === 'can' ? G_CAN : G.look === 'rocket' ? G_ROCKET : BALL1, G.look === 'rocket' ? M_ROCKET : shotMat(c)), s = G.size;")
sub("const FIREWORK =","""const G_ROCKET = (() => { const b = new Builder(); b.cyl(1, 1, 5, 10, '#efe2c6', { r: FWD, ink: false }).cyl(.05, 1, 2, 10, '#c8321f', { p: [0, 0, 3.5], r: FWD, ink: false }).cyl(1.05, 1.05, .6, 10, '#c8321f', { p: [0, 0, 1], r: FWD, ink: false }); for (const r of [.78, .78 + Math.PI / 2]) b.box(4.4, .25, 1.4, '#8f2a18', { p: [0, 0, -2], r: [0, 0, r], ink: false }); return b.build(); })(), M_ROCKET = new THREE.MeshBasicMaterial({ vertexColors: true });
const FIREWORK =""")
sub("if (G.kind === 'blade') m.scale.set(s, s, s);","if (G.kind === 'blade') m.scale.set(s * 1.5, s * 1.5, s * 1.5);")
sub("if (G.kind !== 'flame' || now()","if (G.kind !== 'oil' || now()")
sub("  if (G.kind === 'flame') return; const big","  if (G.kind === 'flame' || G.kind === 'oil') return; const big")
sub("function burstAt(","function burstAt(")
sub("if (G.kind === 'lob') q.vy -= 26 * dt; q.y","const lob = G.kind === 'lob' || arcs(G); if (lob) q.vy -= 26 * dt; q.y")
sub("if (G.kind === 'lob') { if (q.y < floor","if (lob) { if (q.y < floor")
sub("sparks(nx, q.y, nz, 5); Sound.play","sparks(nx, q.y, nz, 9); Sound.play")
sub("      if ((q.tick += dt * 45) > 1","      if ((q.tick += dt * 45) > 1") if False else None
sub("(G.kind === 'shell' || G.kind === 'rocket' || G.kind === 'lob')","(G.kind !== 'bullet')")
sub("color: q.color }); else Dust.puff","color: q.color }); else if (G.kind === 'oil' || G.look === 'rocket') { flame(nx, q.y, nz, G.kind === 'oil' ? .9 : 1.3); if (G.look) Dust.puff(nx, q.y, nz, 0, .4, 0, .6, [.7, .66, .62]); } else if (G.kind === 'blade') Dust.puff(nx, q.y - .3, nz, 0, .3, 0, .3, [.45, .24, .12]); else Dust.puff")
sub("if (D || end) { if (G.radius) burstAt","if (D || end) { if (G.kind === 'can') { q.y = Math.max(q.y, floor + .3); stickCan(q, D); } else if (G.kind === 'oil') { if (D) { hurt(D, q.k * G.damage, 0, 0, 0, q); ignite(D, q, G.burnFor); } else pour(q, nx, nz); } else if (G.radius) burstAt")
s=s.rstrip(); assert s.endswith("}\n}"); s=s[:-1]+"  hazards(dt);\n}\n"
# targets: two new ones that show the new weapons
sub("[['Pickup', 'Blue', 0, 62, 1.57],","[['Brute', 'Teal', 0, 62, 1.57], ['Hotrod', 'Black', 38, 66, 2.6],")
sub("const foeGuns = { Rig: [2.4, .6], Pickup: [1.1, .5], Rally: [1.3, .5] };","const foeGuns = { Rig: [3, .5], Brute: [2.6, .5], Hotrod: [2.2, .5], Rally: [1.3, .5] };")
sub("resetTruck(); mine.safe = t + 2;","for (const c of stuck) if (c.O === Me) { c.O = null; c.free = true; } burns.delete(Me); resetTruck(); mine.safe = t + 2;")
sub("shots.length = 0; Object.assign(gun","shots.length = 0; wipeHazards(); Object.assign(gun")
sub("d = Math.hypot(truck.x + truck.vx * time - bx","d = Math.hypot(truck.x + truck.vx * time - bx")
sub("${out ? `  ${Math.round","${burns.has(D) ? '  on fire' : ''}${stuck.some(c => c.O === D) ? '  canister' : ''}${out ? `  ${Math.round")
sub("${guard ? '  protected' : ''}","${stuck.some(c => c.O === Me) ? '  CANISTER ON YOU: press Q or E' : burns.has(Me) ? '  on fire' : guard ? '  protected' : ''}")
# hit boxes that fit the models, instead of circles (boxes.js, boxes.json made by hb/fit.py + pack.py)
sub("    for (const o of A.hull) for (const q of B.hull) {\n      const dx = O.x + Math.sin(O.yaw) * q - T.x - Math.sin(T.yaw) * o, dz = O.z + Math.cos(O.yaw) * q - T.z - Math.cos(T.yaw) * o, d = Math.hypot(dx, dz) || .01, pen = A.rad + B.rad - d; if (pen <= 0) continue;\n      const nx = dx / d, nz = dz / d, share","    for (const [nx, nz, pen] of touchCars(A, T, B, O)) {\n      const share")
sub("c.l = clamp(dx * cs - dz * sn, -O.V.rad * .8, O.V.rad * .8); c.f = clamp(dx * sn + dz * cs, -O.V.hull[0], O.V.hull[0]); c.up = (O.rig || rig).turretY + .1; c.l *= .8; }","const R = O.V.box.rect; c.l = clamp(dx * cs - dz * sn, -R[2], R[2]); c.f = clamp(dx * sn + dz * cs, R[0], R[1]); c.up = clamp(q.y - T.y, .6, O.V.box.top + .1); }")
sub("for (const o of O.V.hull) if (Math.hypot(O.T.x + Math.sin(O.T.yaw) * o - f.x, O.T.z + Math.cos(O.T.yaw) * o - f.z) < f.r + O.V.rad * .6) { ignite(O, f.q, 1); break; } }","if (overCar(O, f.x, f.z) < f.r - .3) ignite(O, f.q, 1); }")
sub("let d = 1e9; for (const o of D.V.hull) d = Math.min(d, Math.hypot(D.T.x + Math.sin(D.T.yaw) * o - x, D.T.z + Math.cos(D.T.yaw) * o - z) - D.V.rad); d = Math.max(0, d); if (d >=","const d = farFrom(D, x, y, z); if (d >=")
sub("if (O.dead || q.hit.has(O) || Math.abs(q.y - O.T.y - 1.2) > 3) continue; for (const o of O.V.hull) { const cx = O.T.x + Math.sin(O.T.yaw) * o - q.x, cz = O.T.z + Math.cos(O.T.yaw) * o - q.z, k = clamp((cx * lx + cz * lz) / l2, 0, 1); if (Math.hypot(cx - lx * k, cz - lz * k) < O.V.rad + (G.kind === 'flame' ? .8 : G.size * .5) && (!D || k < u)) { D = O; u = k; } } }","if (O.dead || q.hit.has(O)) continue; const k = hitCar(O, [q.x, y0, q.z], [nx, q.y, nz], G.size * .5, G.kind !== 'lob' && G.range - q.run < 4); if (k <= 1 && (!D || k < u)) { D = O; u = k; } }\n    q.run -= step;")
sub("const lx = nx - q.x, lz = nz - q.z, l2 = lx * lx + lz * lz || 1e-6;","const lx = nx - q.x, lz = nz - q.z;")
sub("if (D) { nx = q.x + lx * u; nz = q.z + lz * u; }","if (D) { nx = q.x + lx * u; nz = q.z + lz * u; q.y = y0 + (q.y - y0) * u; }")
sub("arcs(G); if (lob) q.vy -= 26 * dt; q.y += q.vy * dt;","arcs(G), y0 = q.y; if (lob) q.vy -= 26 * dt; q.y += q.vy * dt; if (!lob && q.vy < 0 && q.y < q.ty) { q.y = q.ty; q.vy = 0; }")
sub("vy: (ty - y) / (d0 / G.speed), age: 0,","ty, vy: (ty - y) / (Math.min(d0 * .6, 18) / G.speed), run: G.range, age: 0,")
sub("ty = O ? O.T.y + 1 : groundAt(x + sn * d0, z + cs * d0) + .9;","ty = O ? O.T.y + FLY : groundAt(x + sn * d0, z + cs * d0) + FLY;")
sub("z, truck.y + 1, Math.max(6, d -","z, truck.y + FLY, Math.max(6, d -")
sub("* 2 * car.hull[0], a = car.tw","* 2 * car.hl, a = car.tw")
sub("/* ----- targets: parked cars",open('boxes.js').read().replace('/*BOXES*/',open('boxes.json').read())+"\n/* ----- targets: parked cars")
open('guns.js','w').write(s)

s=open('before300/lab.js').read()
sub("function rollNow() { if (rolls.side && now() - rolls.at < .2) { if (car.move === 'shove' ? shoveGo(rolls.side) : HOP.go(Me, rolls.side, 0)) rolls.side = 0;","function rollNow() { if (rolls.side && now() - rolls.at < .2) { if (car.move === 'shove' ? shoveGo(rolls.side) : HOP.go(Me, rolls.side, 0)) { shakeOff(Me, rolls.side); rolls.side = 0; }")
sub("${c.gun.name}: ${c.gun.text}`","${c.gun.name}: ${c.gun.text}\\nAgainst it: ${c.beat}`")
sub("font-size: 16px; line-height: 1.3; } #labKeys b { display: inline-block; min-width: 92px;","font-size: 14px; line-height: 1.2; } #labKeys b { display: inline-block; min-width: 82px;")
sub("height: 46px; object-fit","height: 38px; object-fit"); sub("min-height: 120px","min-height: 150px")
sub("window.GAME = { truck,","window.GAME = { stuck, fires, burns, shots, DUMMIES, mine, CARS, Me, Guns, pickCar, truck,")
sub("['G', 'targets shoot back'],","['G', 'targets shoot back'], ['H', 'show the hit boxes'],")
sub("  for (const o of car.hull) for (const a of ['x', 'z']) {\n    const q = T[a] + (a === 'x' ? Math.sin(T.yaw) : Math.cos(T.yaw)) * o, over = Math.abs(q) + car.rad - LAB.half,","  const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); for (const a of ['x', 'z']) {\n    const [p, r] = a === 'x' ? [sn, cs] : [cs, sn], q = T[a] + p * car.hm, over = Math.abs(q) + Math.abs(p) * car.hl + Math.abs(r) * car.hw - LAB.half,")
sub("dummies(dt); drawHit();","dummies(dt); drawHit(); hitBoxes();")
open('lab.js','w').write(s)

s=open('before300/sim.js').read()
sub("Brute: 6,","Brute: 26,"); sub("Hotrod: 9,","Hotrod: 24,")
sub("swapOut(F); if (ok) F.st.moves++;","swapOut(F); if (ok) { F.st.moves++; F.st.shaken += shakeOff(F, side); }")
sub("moves: 0,","moves: 0, shaken: 0, stuck: 0,")
sub("  // Q and E: get out","""  // burning oil ahead: steer round it. A canister on the car: shake it off, if the driver notices in time
  for (const f of fires) { if (f.q.owner === F) continue; const dx = f.x - T.x, dz = f.z - T.z, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), a = dx * sn + dz * cs, l = dx * cs - dz * sn; if (a > 1 && a < 15 && Math.abs(l) < f.r + F.V.rad + .5) { I.steer = l > 0 ? -1 : 1; break; } }
  const can = stuck.find(c => c.O === F); if (can) { if (A.can !== can) { A.can = can; F.st.stuck++; A.canAt = Math.random() < .75 ? t + .45 + Math.random() * .9 : 1e9; } else if (t > A.canAt && T.grounded && t >= (F.V.move === 'shove' ? F.sh.next : T.hopNext || 0)) { move(F, Math.random() < .5 ? 1 : -1); return; } }
  // Q and E: get out""")
sub("shots.length = 0; F11 =","shots.length = 0; wipeHazards(); F11 =")
sub("for (const o of A.hull) for (const q of B.hull) { if (P.dead || Q.dead) break; const dx = O.x + Math.sin(O.yaw) * q - T.x - Math.sin(T.yaw) * o, dz = O.z + Math.cos(O.yaw) * q - T.z - Math.cos(T.yaw) * o, d = Math.hypot(dx, dz) || .01, pen = A.rad + B.rad - d; if (pen <= 0) continue; const nx = dx / d, nz = dz / d, sh","for (const [nx, nz, pen] of touchCars(A, T, B, O)) { const sh")
sub("< f.r + F.V.rad + .5","< f.r + F.V.hw + .5"); sub("< F.V.hull[0] + 1.5","< F.V.hl + .5"); sub("miss > F.V.rad + 1.2 +","miss > F.V.hw + 1.2 +")
sub("i, z, 5, d0, i)" if False else "x, y, z, 5, d0, i)","x, y, z, 4 + FLY, d0, i)")
sub("targetsOf = q =>","gunTurn = F => wrapPi(F.g.yaw - F.T.yaw);\ntargetsOf = q =>")
open('sim.js','w').write(s)
