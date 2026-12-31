import re
o=open('../mp.html').read(); L=o.split('\n')
R=lambda f:open(f).read()
def between(s,a,b,inc=False):
    i=s.index(a); j=s.index(b,i); return s[i:j+(len(b) if inc else 0)]
def sub(s,a,b,n=1):
    assert s.count(a)>=1,('missing',a[:80]); return s.replace(a,b) if n==0 else s.replace(a,b,n)
world,truck,game,net,main=map(R,['world.js','truck.js','game.js','net.js','main.js'])
# head
head=o[:o.index('/* ===== 3. TERRAIN')] if '/* ===== 3. TERRAIN' in o else '\n'.join(L[:369])+'\n'
head=sub(head,between(head,'   DUNE & TIDE - an endless','   ===================================================================================== */'),'''   DUNE & TIDE - a stunt and bumper-truck playground on a breakable island.

   Contents
     1. CONFIG              everything you are likely to tweak
     2. Setup               Three.js, renderer, lights, sky
     3. Terrain             landscapes, cities, highways, coast, ramps
     4. Ground + ocean      materials and shaders
     5. Scenery             procedural models, their weights, instancing pools
     6. Chunks              what is drawn around the truck
     7. Smashing, birds
     8. Truck               model, driving, air tricks, collisions
     9. Particles, tracks   dust, spray, tyre marks
    10. Audio               WebAudio engine, tyres, surf, crashes
    11. Camera
    12. Input
    13. Stunts, score, HUD, maps
    14. Multiplayer         relay messages plus direct WebRTC links
    15. Main loop

   Axes: +Z is north, +X is west (left when facing north), +Y is up. The middle of the island
   is (0, 0). Units are metres, seconds, radians, and tonnes for weight.
''')
cfg=between(head,'const CONFIG = {','\n};',True); c=cfg
c=sub(c,between(c,'    bounce: 0.35','  },\n  steering'),'''    weight: 2.2,            // tonnes. Heavier = loses less speed when smashing things
    bounce: 0.3,            // rebound off things that don't break
''')
c=sub(c,between(c,'    comboGain','    points: 5'),'')
c=sub(c,"points: 5,              // base points","points: 1.6,            // score for sliding")
i=c.index('  // grip = sideways'); j=c.index('  camera: {')
c=c[:i]+'''  air: {                    // tricks while airborne
    spin: 4.2,              // steer: turning speed, rad/s
    flip: 7.6,              // Space: front flip (hold brake for a back flip)
    roll: 7.6,              // Space + steer: barrel roll
    level: 5,               // how eagerly it levels out when you let go
    forgive: 1.15,          // landing tilt you get away with, rad. Lower = harder
  },
  stunts: {                 // points before the multiplier
    minAir: 0.45, air: 60,  // seconds before a jump counts, points per second
    spin: 60, flip: 220, roll: 200,      // per half turn, per flip, per roll
    smash: 6, bump: 14,     // grows with the weight smashed; per m/s of impact on another player
    comboMax: 10, comboSeconds: 4.5,     // highest multiplier, seconds before it runs out
    boostPoints: 450,       // points that refill a whole boost bar
  },
  breakables: {
    easy: 1.2, tough: 3.6,  // m/s needed to break something = easy + tough x square root of its weight
    slow: 1.0,              // speed lost to heavy things (0 = none, 2 = twice as heavy)
    fling: 1.0,             // how far light things fly
    respawnSeconds: 90,     // smashed things come back when nobody is near
  },
  // grip = sideways grip, drag = slowdown, speed = share of top speed, color = dust
  surfaces: {
    road:  { name: 'Asphalt',       grip: 6.6, drag: 0.00, speed: 1.00, dust: 0.10, color: [.78, .72, .66] },
    ramp:  { name: 'Ramp',          grip: 6.6, drag: 0.00, speed: 1.00, dust: 0.00, color: [.8, .7, .6] },
    yard:  { name: 'Gravel',        grip: 4.8, drag: 0.03, speed: 0.94, dust: 0.45, color: [.80, .72, .60] },
    dirt:  { name: 'Dry grassland', grip: 4.4, drag: 0.03, speed: 0.95, dust: 0.80, color: [.90, .78, .56] },
    sand:  { name: 'Loose sand',    grip: 3.1, drag: 0.06, speed: 0.90, dust: 1.00, color: [.98, .88, .69] },
    rock:  { name: 'Red rock',      grip: 4.6, drag: 0.02, speed: 0.96, dust: 0.85, color: [.86, .56, .38] },
    grass: { name: 'Grass',         grip: 4.0, drag: 0.04, speed: 0.92, dust: 0.30, color: [.72, .70, .46] },
    snow:  { name: 'Snow',          grip: 2.2, drag: 0.05, speed: 0.90, dust: 0.90, color: [.97, .98, 1.0] },
    salt:  { name: 'Salt crust',    grip: 5.0, drag: 0.00, speed: 1.06, dust: 0.55, color: [.99, .96, .91] },
    wet:   { name: 'Wet sand',      grip: 7.8, drag: 0.00, speed: 1.00, dust: 0.05, color: [.8, .7, .55] },
    water: { name: 'Shallow water', grip: 4.2, drag: 0.55, speed: 0.62, dust: 0.00, color: [1, 1, 1] },
  },
  boost: { seconds: 4, rechargeSeconds: 14 },
'''+c[j:]
c=re.sub(r', seaward: \d+ ',' ',c); c=c.replace('. seaward slides the shot toward the water','')
i=c.index('  world: {'); j=c.index('  autoResolution')
c=c[:i]+'''  world: {
    size: 1000,             // the island is this many car lengths across (one car length = 5 m)
    seed: 7,                // another number makes another island
    hills: 1.0,             // height of dunes, canyons, hills and mountains
    scenery: 1.0,           // 0..1, how densely nature is placed
    ramps: 1.0,             // how many ramps are out in the open
    titleSpot: 30,          // where on the ring road the start screen drives
  },
  quality: {                // the quality button steps through these. range = view distance in 80 m steps
    High:   { shadows: 2048, particles: 1300, pixelRatio: 2.0, range: 5 },
    Medium: { shadows: 1024, particles: 700,  pixelRatio: 1.25, range: 4 },
    Low:    { shadows: 0,    particles: 260,  pixelRatio: 1.0, range: 3 },
  },
  net: {
    room: 'island',         // everyone who opens the plain link shares this world
    maxPlayers: 8,          // per world; when one is full, the next player starts a new one
    bump: 1.0,              // how hard trucks shove each other (0 = drive through)
    // Free public MQTT brokers where players meet. All are used at once, so one being down is fine.
    // For your own: 'wss://user:password@host:port/mqtt'
    brokers: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://public:public@public.cloud.shiftr.io'],
    relayRate: 9, relayDelay: 0.34,      // updates per second and seconds of smoothing through the relay
    direct: true,           // also try a direct browser-to-browser link, which is smoother
    sendRate: 20, delay: 0.16,           // the same two settings for direct links
    stun: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'],
    turn: [],               // optional TURN servers: { urls, username, credential }
  },
'''+c[j:]
head=head.replace(cfg,c)
head=sub(head,'scene.fog = new THREE.Fog(FOG, CONFIG.world.fogNear, CONFIG.world.fogFar);','scene.fog = new THREE.Fog(FOG, 110, 380);   // distances are set by the quality level')
# markup
head=sub(head,'<p id="dist">0 m</p>','<p id="place">Midtown</p>')
head=sub(head,'<div class="pts" id="pts"></div><div class="bar"><i id="comboBar"></i></div></div>','<div class="pts" id="pts"></div><div class="bar"><i id="comboBar"></i></div></div>\n  <div id="pops" aria-hidden="true"></div>\n  <div id="notices" role="status"></div>')
head=sub(head,'<div id="players" hidden><div id="list">','<div id="players" hidden><p id="hudNet"></p><div id="list">')
head=sub(head,'aria-label="Minimap"','aria-label="Minimap. Tap to open the island map"')
head=sub(head,'<div id="labels" aria-hidden="true"></div>','<div id="labels" aria-hidden="true"></div>\n\n<div id="bigmap" hidden><div><canvas id="island" width="1000" height="1000"></canvas><p>Click a friend or a city to go there</p><button id="bMapClose">Close map</button></div></div>')
head=sub(head,between(head,'<p class="lead">An endless','</p>',True),'<p class="lead">Five landscapes, five cities, one island, and everything in it breaks. Jump, flip, smash and bump your friends off the road for points. Anyone who opens this link is on the same island.</p>')
head=sub(head,between(head,'  <dl class="keys">','</dl>',True),'''  <dl class="keys">
    <dt><kbd>W</kbd><kbd>S</kbd></dt><dd>Accelerate, brake</dd>
    <dt><kbd>A</kbd><kbd>D</kbd></dt><dd>Steer. In the air: spin</dd>
    <dt><kbd>Space</kbd></dt><dd>Drift. In the air: flip</dd>
    <dt><kbd>Space</kbd><kbd>A</kbd><kbd>D</kbd></dt><dd>In the air: barrel roll</dd>
    <dt><kbd>Shift</kbd></dt><dd>Boost</dd>
    <dt><kbd>Tab</kbd></dt><dd>Island map</dd>
    <dt><kbd>T</kbd></dt><dd>Jump to a friend</dd>
    <dt><kbd>R</kbd></dt><dd>Reset (twice: to a road)</dd>
    <dt><kbd>C</kbd></dt><dd>Camera height</dd>
    <dt><kbd>Esc</kbd><kbd>M</kbd></dt><dd>Pause, mute</dd>
  </dl>''')
head=sub(head,'<dd>Gas, brake, drift and boost</dd>','<dd>Gas, brake, boost. Drift also flips in the air</dd>')
head=sub(head,'  /* ---------- Touch controls ---------- */','''  #labels div { display: flex; align-items: center; gap: 6px; } #labels i { width: 11px; height: 11px; border-radius: 50%; flex: none; }
  #labels .edge { padding: 6px 11px; font-size: 14px; } #labels .edge i { width: 14px; height: 18px; border-radius: 0; clip-path: polygon(50% 0, 100% 100%, 50% 74%, 0 100%); }
  #hudNet { font-size: 12px; font-weight: 600; margin-bottom: 6px; }
  #notices { position: absolute; left: 50%; top: 122px; transform: translateX(-50%); display: grid; gap: 8px; justify-items: center; }
  #notices div { display: flex; align-items: center; gap: 10px; background: rgba(44,36,48,.86); border-radius: 12px; padding: 12px 18px; font-size: 18px; font-weight: 700; white-space: nowrap; text-shadow: none; transition: opacity .35s; animation: rise .35s ease-out; }
  #notices .off { opacity: 0; } #notices i { width: 14px; height: 14px; border-radius: 50%; }
  @keyframes rise { from { opacity: 0; transform: translateY(18px); } }
  #pops { position: absolute; left: var(--pad); top: 138px; display: grid; gap: 4px; justify-items: start; }
  #pops div { display: flex; gap: 10px; font-size: 17px; font-weight: 600; opacity: 0; } #pops b { font-weight: 800; }
  #pops .on { animation: pop 3.2s ease-out forwards; } @keyframes pop { 0% { opacity: 0; transform: translateX(-14px); } 6%, 75% { opacity: 1; transform: none; } 100% { opacity: 0; } }
  #map { pointer-events: auto; cursor: pointer; }
  #bigmap { position: fixed; inset: 0; display: grid; place-items: center; background: rgba(50,28,36,.62); }
  #bigmap > div { display: grid; justify-items: center; gap: 10px; } #island { width: min(92vw, calc(100vh - 120px)); aspect-ratio: 1; border-radius: 18px; cursor: pointer; }
  #bigmap p { font-size: 15px; font-weight: 600; } #bigmap button { background: var(--coral); color: #fff; font-weight: 700; border-radius: 10px; padding: 9px 20px; }

  /* ---------- Touch controls ---------- */''')
head=sub(head,'    #toast { font-size: 20px; }\n','    #toast { font-size: 20px; } #pops { top: 108px; } #pops div { font-size: 14px; } #notices div { font-size: 15px; padding: 9px 13px; }\n')
head=sub(head,'body.touch #speedo { left: var(--pad); top: 112px;','#pops { top: 260px; } #notices { top: 330px; } body.touch #speedo { left: var(--pad); top: 112px;')
head=sub(head,'font-size: clamp(54px, 11vw, 138px)','font-size: min(clamp(54px, 11vw, 138px), 13.5vh)')
head=sub(head,'.menu h1 { font-size: 40px; }','.menu h1 { font-size: 36px; }')
head=sub(head,'#toast { position: absolute; left: 50%; top: 24%;','#toast { position: absolute; left: 50%; top: 34%;')
# birds
b=R('birds.txt')
i=b.index('  settle('); j=b.index('    if (Math.hypot(x - truck.x',i)
b=b[:i]+'  settle(x, z, seed) {\n'+b[j:]
b=b.replace('Math.abs(o.z - truck.z) > Math.abs(f.z - truck.z)','Math.hypot(o.x - truck.x, o.z - truck.z) > Math.hypot(f.x - truck.x, f.z - truck.z)')
b=re.sub(r'  rebase\(s\).*\n','',b)
b=b[:b.index('/* ===== 8.')] if '/* ===== 8.' in b else b
# world
w=world
# truck
i=o.index('/* ===== 8. TRUCK'); rigsrc=o[i:o.index('function resetTruck()')]
rigsrc=sub(rigsrc,'braking: false,','braking: false, flip: 0, barrel: 0, flipV: 0, barrelV: 0, spun: 0, bumpCool: 0,').replace('CONFIG.surfaces.trail','CONFIG.surfaces.road')
st=between(o,'function stepTruck(','function landDust')
gr=between(st,'  if (T.grounded) {','  } else { T.yawRate')
body=between(st,'  T.pitch += ((T.grounded','\n}\n')
body=body.rstrip()
pose=between(o,'function poseTruck(','/* ===== 9.'); pose=pose[pose.index('  rig.body.position.y'):]
t=truck.replace('@@GROUNDED@@\n',gr).replace('@@BODY@@',body)+pose
t=rigsrc+t
# dust
d=between(o,'/* ===== 9.','/* ===== 10.')
d=re.sub(r'  rebase\(s\).*\n','',d)
d=sub(d,'puff(x, y, z, vx, vy, vz, s = 1) {','puff(x, y, z, vx, vy, vz, s = 1, c = DUST) {').replace('color: [.98 - k, .88 - k, .69 - k]','color: [c[0] - k, c[1] - k, c[2] - k]')
d=sub(d,'+ T.speed * .008);','+ T.speed * .008, T.surface.color);')
d=sub(d,'const Dust = {','const DUST = [.94, .84, .68];\nconst Dust = {')
d=sub(d,'T.surface === CONFIG.surfaces.water) return this.lift(T);','T.surface === CONFIG.surfaces.water || T.surface === CONFIG.surfaces.ramp) return this.lift(T);')
d=sub(d,"(T.braking ? .3 : 0), 0, 1)","(T.braking ? .3 : 0), 0, 1) * (T.surface === CONFIG.surfaces.road ? .45 : 1)")
# audio
a=between(o,'/* ===== 10. AUDIO','/* ===== 11.')
a=sub(a,'  chime(n)','''  crash(t, p, near) {                         // wood, stone or metal giving way: filtered noise plus a low thump
    if (!this.ctx || near < .05 || this.ctx.currentTime - (this.hitAt || 0) < .045) return; this.hitAt = this.ctx.currentTime; const x = this.ctx, s = clamp(Math.sqrt(t), .15, 4), dur = .12 + s * .28, n = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain();
    n.buffer = this.noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(5200 / (1 + s * .9), x.currentTime); f.frequency.exponentialRampToValueAtTime(260, x.currentTime + dur); g.gain.setValueAtTime(clamp(.12 + s * .16, 0, .6) * near, x.currentTime); g.gain.exponentialRampToValueAtTime(.001, x.currentTime + dur);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(0, Math.random() * 1.2); n.stop(x.currentTime + dur + .05); this.blip('sine', 150 / (1 + s * .25), 34, .16 + s * .1, clamp(.15 + s * .14, 0, .6) * near); if (p && (p.name === 'car' || p.name === 'lamp' || p.name === 'barrel')) this.blip('square', 900 + Math.random() * 500, 300, .09, .05 * near);
  },
  chime(n)''')
# camera
k=between(o,'/* ===== 11. CAMERA','/* ===== 12.')
k=sub(k,', seaward: 0 }',' }'); k=sub(k,' cam.side += (v.seaward - cam.side) * ease;','')
k=sub(k,'back: 20, height: 10, ahead: 8, side: 0,','back: 20, height: 10, ahead: 8, lift: 0,')
i=k.index('  const cy = trailYaw'); j=k.index('  cam.pos.y = Math.max')
k=k[:i]+'''  // when a building is in the way, rise toward a top-down view until the truck is visible again
  let block = 0; const bx = cam.look.x - s * cam.back * zoom, bz = cam.look.z - c * cam.back * zoom, H = cam.height * zoom, gx = Math.floor(T.x / CHUNK), gz = Math.floor(T.z / CHUNK);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = loaded.get(ckey(gx + i, gz + j)); if (q) for (const o of q.solids) if (o.top - o.y > 4 && o.hx) for (let u = .12; u < 1.1; u += .14) if (o.top > cam.look.y + H * u && touching(o, lerp(T.x, bx, u), lerp(T.z, bz, u), 1.2)) { block = Math.max(block, 1); break; } }
  cam.lift += (block - cam.lift) * damp(block ? 5 : 1.6, dt);
  const back = cam.back * zoom * (1 - cam.lift * .82), high = lerp(H, Math.max(H, 34 * zoom), cam.lift);
  cam.pos.set(cam.look.x - s * back, cam.look.y + high, cam.look.z - c * back);
'''+k[j:]
k=k.replace(' + ox, cam.look.y + 1',', cam.look.y + 1').replace(' + c * a + oz);',' + c * a);').replace('const a = cam.ahead + T.speed * .13;','const a = (cam.ahead + T.speed * .13) * (1 - cam.lift * .75);')
k=sub(k,' mesas.position.set(camera.position.x, 0, camera.position.z);','')
k=sub(k,'sun.target.position.set(cx, 0, cz)','sun.target.position.set(cx, T.y, cz)')
k=sub(k,'cam.pos.y = Math.max(cam.pos.y,','cam.pos.y = Math.max(cam.pos.y,')
# input
n=between(o,'/* ===== 12. INPUT','/* ===== 13.')
i=n.index('function autopilot()'); j=n.index("addEventListener('keydown'")
n=n[:i]+'''let pilot = 0;                                 // next point of the ring road to aim for
function autopilot() {                         // drives the truck behind the title screen
  const P = ROADS[0].pts, T = truck; let p = P[pilot % P.length]; if (Math.hypot(p.x - T.x, p.z - T.z) < 19) p = P[++pilot % P.length];
  const a = wrapPi(Math.atan2(p.x - T.x, p.z - T.z) - T.yaw); input.throttle = T.speed < 17 ? .8 : 0; input.brake = 0; input.steer = clamp(a * 2.2, -1, 1); input.hand = input.boost = false;
}
'''+n[j:]
n=sub(n,"  if (e.repeat) return;","  if (playing && e.code === 'Tab') e.preventDefault();\n  if (e.repeat) return;")
n=sub(n,"{ if (playing) pause();","{ if (BigMap.open) BigMap.show(false); else if (playing) pause();")
n=sub(n,"  if (e.code === 'KeyR')","  if (e.code === 'Tab') BigMap.show(!BigMap.open);\n  if (e.code === 'KeyR')")
# net
interp=between(o,'      if (b && t >= a[0]) {','      const f = a[11]; T.x = x;').rstrip()
interp=sub(interp,'lean = lerp(a[10], b[10], k);','lean = lerp(a[10], b[10], k); flip = a[12] + wrapPi(b[12] - a[12]) * k; barrel = a[13] + wrapPi(b[13] - a[13]) * k;')
interp=sub(interp,'a[11] & 16 ? 0 : .35','a[11] & 16 ? 0 : p.viaDirect ? .35 : .6')
inv=between(o,'  link() {','  drawStatus() {').rstrip()
bind=between(o,'  bindUI() {','/* ===== 15.')
bind=sub(bind,"addEventListener('pagehide', () => { this.room?.leave(); });","addEventListener('pagehide', () => this.post('bye', 0));")
net=net.replace('@@INTERP@@',interp).replace('@@INVITE@@',inv).replace('@@BINDUI@@\n',bind)
main=main.replace('@@FRAME@@',between(o,'function frame(now)','Gates.init()').rstrip())
open('../v3.html','w').write((head+w+b+'\n'+t+d+a+k+n+game+'\n'+net+main).replace(', 4096.)',')'))
