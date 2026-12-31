# usage: live.py  : base.html (the live v21) -> index.html. Lab weapons, health, hit boxes and moves in the main game; only repair and shield; guns from the start
import json,re
s=open('base.html').read(); C=json.load(open('cars.json'))
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:140]); s=s.replace(a,b)
def cut(a,z,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:140]); i=s.index(a); j=s.index(z,i+len(a)); s=s[:i]+b+s[j:]
js=lambda o:'{ '+', '.join(f"{k}: {json.dumps(v,ensure_ascii=False)}" for k,v in o.items())+' }'
# ===== numbers of the cars =====
for k,c in C.items():
    m=re.search(r"    %s: \{ type: (.*?), hp: \d+, ram: [\d.]+, (.*?),\n      gun: \{.*?\} \},\n"%k,s,re.S); assert m,k
    head=m[1]; 
    for f in ('top','boost','weight'): assert re.search(r"%s: %s\b"%(f,re.escape(f"{c[f]:g}")),head),(k,f,head,c[f])
    for f in ('grip','turn','quick'): assert float(re.search(r"%s: ([\d.]+)"%f,m[2])[1])==c[f],(k,f)
    s=s[:m.start()]+f"    {k}: {{ type: {head}, hp: {c['hp']}, ram: {c['ram']}, {m[2]}, move: '{c['move']}', roll: {c['roll']},\n      beat: {json.dumps(c['beat'],ensure_ascii=False)},\n      gun: {js(c['gun'])} }},\n"+s[m.end():]
sub("hp = health, ram = ramming damage,","hp = health, ram = ramming damage, move = what Q and E do (roll or shove), roll = seconds until the next one, beat = how to fight against it,")
sub("  boost: { seconds: 4 },    // a full nitro bar lasts this long. It only fills from fighting, drifting and stunts\n","""  boost: {
    seconds: 4, wait: 1, fill: 8,            // a full nitro bar lasts this long, waits, and then fills by itself in this many seconds. Fighting, drifting and stunts add some
    push: 7, pushSeconds: .16, pushRest: .7, pushCost: .08, least: .1,   // the push at the start: m/s, how long, seconds between two, share of the bar it costs, least needed to start
  },
  moves: {                  // Q and E. Every car does one of the two, see move in the table above
    roll: { side: 13, up: 6.4, seconds: .46 },           // m/s sideways and upwards, length of the roll
    shove: { speed: 16, seconds: .4, guard: .5, through: .2, damage: 18, push: 11, spin: 4.5 },   // m/s sideways, how long, seconds of protection, share of damage that still gets through, damage x ram power, push and spin on the other car
  },
""")
sub("push = shove on the car it hits, radius = size of the blast\n","push = shove on the car it hits, radius = size of the blast,\n  // fuse, fuseCar = seconds until a canister bursts on the ground and on a car, burn, burnFor = damage per second and seconds on fire, pool, poolFor = size and seconds of burning oil on the ground\n")
# ===== rules =====
sub("startSeconds: 8,        // countdown on the starting grid","startSeconds: 3,        // countdown on the starting grid. The guns are live from the first second")
sub("nitroStart: 0.33,","nitroStart: 1,"); sub("pickupSeconds: 8, pickupGap: 62,                     // seconds until something new lies there","pickupSeconds: 25, pickupGap: 62,                    // seconds until something new lies there")
sub("fixShare: .4, superSeconds: 3, superSpeed: 1.2,                    // Super nitro: this many times the normal nitro speed","fixShare: .25, superSeconds: 3, superSpeed: 1.2,     // repair: share of the full health. Boost pads: this many times the normal nitro speed")
sub("shieldSeconds: 6,","shieldSeconds: 5, shieldShare: .5,")
sub("    ghostSeconds: 5, pushRadius","    // a shield is a second layer of health for shieldSeconds, this share of the car's full health. Everything hits the shield first\n    ghostSeconds: 5, pushRadius")
sub("lockSeconds: .8, lockRange: 200, carry: 2,           // homing missile: hold the button this long, metres, how many you can carry","lockRange: 200,         // homing missile (not on the ground at the moment): metres")
cut("    gunsAt: .25,","    pace:","")
sub("  get armed() { return !this.on || !!M.u; },\n",""); cut("      if (!M.u && L.some","\n",""); s=s.replace("\n\n      const people = L.filter","\n      const people = L.filter"); cut("  unlock() { if (game.mode","  clock() {","")
sub("Net.cast('m', { g: M.g, u: M.u, n:","Net.cast('m', { g: M.g, n:"); sub("M.g = Lobby.game; M.u = 0; if","M.g = Lobby.game; if"); sub("s: {}, r: {}, w: '', u: 1, a:","s: {}, r: {}, w: '', a:"); sub("const M = { g: 'lap', u: 0, n:","const M = { g: 'lap', n:")
sub("    const armed = M.u, sameRace = n === M.n && M.g === 'lap'; Object","    Object"); sub("u: d.u ? 1 : 0, ",""); sub(" if (M.g === 'lap' && M.ph === 'race' && M.u && !(armed && sameRace)) Race.unlock();","")
sub("r holds the finishing places and u says that the guns are unlocked","r holds the finishing places"); sub("Race.done(F) || !Race.armed || on(F, 'safe')","Race.done(F) || on(F, 'safe')"); sub(" || !Race.armed || b.cool > t"," || b.cool > t"); sub("!Battle.held() && Race.armed && !Race.done(F), free","!Battle.held() && !Race.done(F), free")
sub("if (me && want && !Race.armed && M.ph === 'race' && !(t < Hud.tipTo)) tip('Guns unlock in a moment'); ",""); sub("toggle('locked', !Race.armed || on(Me","toggle('locked', on(Me")
sub("Race.on ? `${R$.laps} laps. Guns unlock after 1 km` : Pit.on ? 'Most wrecks wins'","Race.on ? `${R$.laps} laps. Guns are live` : Pit.on ? 'Most wrecks wins. Guns are live'")
# arena first, also in a public match
sub("mode: load('mode', 'lap'), game: 'lap'","mode: load('mode2', 'pit'), game: 'pit'"); sub("store('mode', v)","store('mode2', v)"); sub("this.game = kind === 'public' ? 'lap' : MODE(this.mode)","this.game = kind === 'public' ? 'pit' : MODE(this.mode)"); sub("[['Race', 'lap'], ['Arena', 'pit'], ['Zones', 'zone']]","[['Arena', 'pit'], ['Race', 'lap'], ['Zones', 'zone']]")
sub("else { M.d = null; M.b = []; Battle.phase('lobby', 0); return; }","else { M.d = null; M.b = []; Battle.phase('lobby', Lobby.kind === 'public' ? CONFIG.lobby.publicSeconds : 0); return; }")
sub("'Death race, 3 laps. Starts by itself, and AI drivers take the empty places.'","'Arena, 4 minutes. Starts by itself, and AI drivers take the empty places.'"); sub("'You’ll race AI drivers instead.'","'You’ll fight AI drivers instead.'")
# ===== moves, hit boxes =====
m=open('moves.js').read(); sub("function stepTruck(h, input) {",m+"function stepTruck(h, input) {")
sub("    const trick = input.hand && T.airTime > .12,","    const trick = input.hand && T.airTime > .12 && !T.hop,"); sub("(trick ? 0 : was_ ? input.steer * A.spin * car.air : input.steer * .7","(trick ? 0 : T.hop ? input.steer * 1.5 : was_ ? input.steer * A.spin * car.air : input.steer * .7")
sub("  if (T.grounded && (T.flip || T.barrel)) {","  if (T.hop) { T.flipV = T.barrelV = 0; HOP.turn(T, h); }\n  if (T.grounded && (T.flip || T.barrel)) {")
sub("ok = tilt < A.forgive; if (game.mode === 'play') Stunts.land(T, ok);","hop = HOP.land(T), ok = hop || tilt < A.forgive; if (game.mode === 'play' && !hop) Stunts.land(T, ok);")
sub("T.grounded = T.fly - gy <= .12; T.y","{ const was = T.grounded; T.grounded = T.fly - gy <= .12; if (T.hop) HOP.turn(T, h); if (T.grounded && !was) HOP.land(T); if (T.grounded && !T.hop) T.flip = T.barrel = 0; } T.y")
sub("if (!Me.dead && !Battle.held()) stepTruck(STEP, input); acc","if (!Me.dead && !Battle.held()) { Nitro.step(STEP); Move.before(Me, STEP); stepTruck(STEP, input); Move.after(Me, STEP); } acc"); sub("input.boost = false; } else readInput();","input.boost = false; } else { readInput(); Move.mine(); }")
sub("for (let i = 0; i < n; i++) this.move(b, h);","for (let i = 0; i < n; i++) { Move.before(b, h); this.move(b, h); Move.after(b, h); }")
sub("F.dead = false; F.fx.safe = now() + (M.ph","Move.clear(F); F.dead = false; F.fx.safe = now() + (M.ph")
b=open('boxes.js').read(); b=b[:b.index("/* Key H shows them */")].replace("/*BOXES*/",json.dumps(json.load(open('boxes.json')))).replace("let gunTurn = O => (O.rig || rig).turret.rotation.y;","const gunTurn = O => wrapPi((O.gy ?? O.T.yaw) - O.T.yaw);").replace("/* ----- hit boxes: every","/* ---- hit boxes: every",1).replace("tips do not count */","tips do not count.\n   Scenery and walls still use the circles hull and rad ---- */")
sub("/* ---- contact between cars. Each",b+"/* ---- contact between cars. Each")
a=s.index("    const V = p.V, reach = C.rad + V.rad;"); z=s.index("nx = dx / dist, nz = dz / dist, vn =",a)
s=s[:a]+"""    const V = p.V, B = C.box.rect; let touch = false; for (const [ax2, az2, pen] of touchCars(C, T, V, O)) {
      touch = true; const o = clamp(ax * Math.sin(T.yaw) + az * Math.cos(T.yaw), B[0], B[1]) * .7, across = ax2 * Math.cos(T.yaw) - az2 * Math.sin(T.yaw); if (F.shv?.side && !F.shv.hit && across * F.shv.side > .5) { F.shv.hit = true; if (p.local) Battle.shoved(p, F, ax2, az2); else Net.cast('v', [p.id, F.id, Math.round(ax2 * 100) / 100, Math.round(az2 * 100) / 100]); if (mine) { cam.shake = Math.max(cam.shake, .4); Sound.crash(1.8, null, 1); } Guns.sparks((T.x + O.x) / 2, T.y + 1, (T.z + O.z) / 2, 14); }
      const nx = -ax2, nz = -az2, vn ="""+s[z+len("nx = dx / dist, nz = dz / dist, vn ="):]
sub("T.x += nx * pen * .12; T.z += nz * pen * .12;","T.x += nx * pen * .16; T.z += nz * pen * .16;")
sub("  rammed(P, Q, d) {","""  shoved(P, Q, nx, nz) {                       // a shoulder shove: a fixed hit that throws the car away and spins it
    const t = now(), C = CONFIG.moves.shove, r = Math.sqrt(Q.V.weight / P.V.weight), k = C.push * Math.min(1.5, r) * (on(P, 'guard') ? C.through : 1); if (P.dead || on(P, 'safe')) return; (P.ramBy ??= {})[Q.id] = t + .8; P.T.vx += nx * k; P.T.vz += nz * k; P.T.yawRate += (Math.random() < .5 ? -1 : 1) * C.spin * Math.min(1.3, r); if (P.me) { cam.shake = Math.max(cam.shake, .5); Sound.crash(1.8, null, 1); } this.hurt(P, C.damage * Q.V.ram * (Q.bot >= 0 ? B$.botRam : 1), Q.id, 'ram');
  },
  rammed(P, Q, d) {""")
sub("if (share < .35 || vn <= B$.ramFrom) return;","if (share < .35 || vn <= B$.ramFrom || on(Q, 'guard')) return;")
# ===== keys =====
sub("['brake', 'Brake and slide', 'ShiftLeft', ''], ['nitro', 'Nitro', 'Space', ''], ['gun', 'Gun', 'Mouse0', ''], ['missile', 'Homing missile, hold', 'Mouse2', ''],","['brake', 'Brake and slide', 'Space', ''], ['nitro', 'Nitro', 'ShiftLeft', ''], ['rollL', 'Roll or shove left', 'KeyQ', ''], ['rollR', 'Roll or shove right', 'KeyE', ''], ['gun', 'Gun', 'Mouse0', ''], ['shield', 'Use the shield', 'Mouse2', ''],")
sub("const s = load('keys', null);","const s = load('keys2', null);"); sub("store('keys', BINDS)","store('keys2', BINDS)")
sub("input.boost = act('nitro') || h('tBoost');","input.boost = Nitro.frame(act('nitro') || h('tBoost'));")
sub("  if (bound(c, 'map')) BigMap","  if (!Me.dead) { if (bound(c, 'rollL')) Move.press(1); if (bound(c, 'rollR')) Move.press(-1); if (bound(c, 'shield')) Battle.use(Me, 1); }\n  if (bound(c, 'map')) BigMap")
sub("'KeyR', 'KeyQ', 'MetaLeft'","'KeyR', 'KeyQ', 'KeyE', 'MetaLeft'"); sub("b.classList.add('down'); Sound.start(); });","b.classList.add('down'); Sound.start(); if (b.id === 'tBack' && !Me.dead) Battle.use(Me, 1); });")
sub("Space: front flip","brake key: front flip"); sub("Space + steer","brake key + steer")
sub("[k('missile'), 'Homing missile, when you carry one: hold to lock on, let go to fire'], [k('nitro'), 'Nitro'],","[k('shield'), 'Shield, when you carry one'], [k('nitro'), 'Nitro, hold. It fills by itself'], [k('rollL', 'rollR'), 'Roll to the side. War Rig, Bus and Brute shove instead. Both shake off canisters'],")
sub('<button id="tBack">Missile</button>','<button id="tBack">Shield</button>')
# ===== only repair and shield =====
sub("{ name: 'No, you',            c: '#14868c'","{ name: 'Shield',             c: '#2f86c9'")
sub("// the colosseum has its own: a homing missile on top of the hill","// the colosseum has its own: a shield on top of the hill")
sub("LANES = [SUPER, MISSILE, FIX, SUPER, MISSILE], LIE = [SUPER, MISSILE, FIX, SUPER, MISSILE, FIX, SUPER]","LANES = [SHIELD, FIX, SHIELD, FIX, SHIELD], LIE = [FIX, SHIELD]"); sub("return s.lap || s.pit ? LANES","return s.pit ? [FIX, SHIELD][(s.col + s.n) % 2] : s.lap ? LANES")
sub("what lies on the ground: a nitro bottle, a toolbox or a rocket on a round plate","what lies on the ground: a toolbox or a shield on a round plate")
cut("    { const b = new Builder(); for (const e of [.42, -.42]) b.cyl(.4, .4, 1.25, 10, '#e0357a'","    { const b = new Builder().box(1.7, .8, .9, '#3f9a58'","""    { const b = new Builder(), face = (z, w, h, c, o) => { for (const [x, y, k, l, a] of [[0, .28, 1.5, .85, 0], [.33, -.3, .8, .75, .42], [-.33, -.3, .8, .75, -.42], [0, -.55, .62, .62, .785]]) b.box(k * w, l * h, .16, c, { p: [x * w, y * h, z], r: [0, 0, a], ...o }); }; face(0, 1.12, 1.12, '#cfe6f5', {}); for (const e of [1, -1]) face(.07 * e, .86, .86, '#2f86c9', { ink: false }); for (const e of [.17, -.17]) b.box(.18, .95, .05, '#fff5e1', { p: [0, 0, e], ink: false }).box(.8, .18, .05, '#fff5e1', { p: [0, .2, e], ink: false }); item[SHIELD] = made(b); }
"""); cut("    { const r = [.5, 0, 0], b = new Builder()"," this.item = item;","   ")
sub("k === MISSILE ? .45 : .12)",".12)"); sub("if (k === MISSILE && free < 0) { no('You already carry two homing missiles'); continue; }","if (k === SHIELD && free < 0) { no('You already carry a shield'); continue; }")
sub("if (k === MISSILE) F.slots[free] = k;","if (k === SHIELD) F.slots[free] = k;"); sub("if (k === MISSILE) { const e = $('slots')","if (k === SHIELD) { const e = $('slots')")
sub("slots: [0, 0], sel: 0,","slots: [0], sel: 0, sh: 0,"); sub("F.slots = [0, 0]; F.fx","F.slots = [0]; F.sh = 0; F.fx"); sub("F.slots[0] + F.slots[1] * 12 + F.sel * 144","F.slots[0]"); sub("s = num(s, 0, 287);","s = num(s, 0, 11); sh = num(sh, 0, 100);"); sub("s |= 0; p.slots = [s % 12, Math.floor(s / 12) % 12]; p.sel = Math.floor(s / 144);","p.slots = [s | 0]; p.sh = (sh || 0) / 100 * p.max * B$.shieldShare;")
sub("Math.min(127, Math.round(F.aimD || 60)) << 3]; },","Math.min(127, Math.round(F.aimD || 60)) << 3, Math.round(clamp((F.sh || 0) / (F.max * B$.shieldShare), 0, 1) * 100)]; },"); sub("  unpack(p, hp, bits, s, far, aim, gun) {","  unpack(p, hp, bits, s, far, aim, gun, sh) {"); sub("d.length < 21) return; const R","d.length < 22) return; const R"); sub("if (Array.isArray(d[21])) Battle.onBots(p, d[21], d[0], direct); Battle.unpack(p, d[15], d[16], d[17], d[18], d[19], d[20]);","if (Array.isArray(d[22])) Battle.onBots(p, d[22], d[0], direct); Battle.unpack(p, d[15], d[16], d[17], d[18], d[19], d[20], d[21]);")
sub("'mush', 'safe', 'super'], VOID = { super: 0,","'mush', 'safe', 'super', 'guard', 'burn'], VOID = { super: 0, guard: 0, burn: 0,"); sub("no('No power-up loaded')","no('No shield on board')")
sub("else if (e.k === SHIELD) { if (F.local) F.fx.shield = t + B$.shieldSeconds; }","else if (e.k === SHIELD) { if (F.local) { F.fx.shield = t + B$.shieldSeconds; F.sh = F.max * B$.shieldShare; if (F.me) store('shielded', load('shielded', 0) + 1); } Fx.ring(e.x, e.y, e.z, 6, '#7fd4ff', .5); Sound.blip('sine', 240, 720, .35, .35 * near); }")
# the shield takes everything first; a shoulder shove lets only a part through
sub("if (k !== 'ram' && on(F, 'shield')) return;\n    F.hp -= dmg;","if (on(F, 'guard')) dmg *= CONFIG.moves.shove.through; let took = 0; if (on(F, 'shield')) { took = Math.min(F.sh, dmg); F.sh -= took; if (F.sh < .5) { F.sh = 0; F.fx.shield = 0; } }\n    F.hp -= dmg - took;")
sub("const e = [F.id, by || '', k, Math.round(dmg)]; Net.cast('h', e);","const e = [F.id, by || '', k, Math.round(dmg), took > dmg / 2 ? 1 : 0]; Net.cast('h', e);"); sub("  onHit(v, by, k, dmg) {\n    const V = this.byId(v), A = this.byId(by); if (!V) return;","  onHit(v, by, k, dmg, shield) {\n    const V = this.byId(v), A = this.byId(by); if (!V) return; if (by === Me.id && v !== Me.id && dmg && game.mode === 'play') Mark.hit(V, dmg, false, shield);"); sub("num(d[3], 0, 200) ?? 0);","num(d[3], 0, 400) ?? 0, !!d[4]);")
sub("if (A === Me && game.mode === 'play') { Stunts.add('', 150, 1);","if (A === Me && game.mode === 'play') { Mark.hit(V, 0, true); Stunts.add('', 150, 1);")
sub("if (O.local && !on(O, 'shield') && !on(O, 'safe')) { Battle.fling","if (O.local && !on(O, 'safe')) { Battle.fling"); sub("if (!on(F, 'shield') && !on(F, 'safe')) this.fling","if (!on(F, 'safe')) this.fling")
sub("F.bubble.material.color.set(on(F, 'shield') ? '#6fe3e6' : '#fff5e1'); F.bubble.material.opacity = on(F, 'shield') ? .34 : .16; }","F.bubble.material.opacity = (F.me ? .35 : 1) * .42 * (.4 + .6 * clamp(F.sh / (F.max * B$.shieldShare), 0, 1)); } if (F.shWas && !sh && !F.dead) { Fx.ring(T.x, T.y, T.z, 5, '#7fd4ff', .35); Sound.blip('sine', 700, 200, .2, .25 * clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 90, 0, 1)); } F.shWas = sh;"); sub("flash('#6fe3e6', { opacity: .3 })","flash('#5fc0ff', { opacity: .3 })")
# computer drivers. On Normal they hit as hard as you do
sub('    botDamage: 0.4, ','    botDamage: 1,   '); sub('botRam: 0.6, //','botRam: 1, //')
sub("T.boost = clamp(T.boost + dt * .02, 0, 1);","if (T.boosting) m.idle = 0; else if ((m.idle = (m.idle || 0) + dt) > CONFIG.boost.wait) T.boost = Math.min(1, T.boost + dt / CONFIG.boost.fill); this.moves(b, dt);")
sub("  move(b, h) {\n    const T = b.T, V = b.V,","""  moves(b, dt) {                               // Q and E: shake off a canister if they notice in time, shove whoever is beside a heavy car, now and then dodge something slow and big
    const m = b.mind, T = b.T, t = now(), side = () => Math.random() < .5 ? 1 : -1; if (on(b, 'safe')) return; const can = Hazard.cans.find(c => c.O === b); if (can && m.can !== can) { m.can = can; m.canAt = Math.random() < .3 + .6 * B$.botSkill ? t + .4 + Math.random() * .75 : 1e9; } if (!Move.ready(b)) return; if (can && t > m.canAt) { Move.go(b, side()); return; }
    const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); if (b.V.move === 'shove') for (const O of Battle.fighters()) { if (O === b || O.dead || on(O, 'safe')) continue; const dx = O.T.x - T.x, dz = O.T.z - T.z, l = dx * cs - dz * sn, f = dx * sn + dz * cs; if (Math.abs(l) < 6 && Math.abs(l) > 1.5 && Math.abs(f) < b.V.hl + .5 && Math.random() < dt * 8 * B$.botSkill) { Move.go(b, Math.sign(l)); return; } }
    for (const q of Guns.shots) { if (q.F === b || q.G.damage < 12 || q.seen?.has(b)) continue; const rx = T.x - q.x, rz = T.z - q.z, vx = Math.sin(q.w) * q.v - T.vx, vz = Math.cos(q.w) * q.v - T.vz, tc = (rx * vx + rz * vz) / (vx * vx + vz * vz || 1); if (tc < .1 || tc > .5) continue; const mx = rx - vx * tc, mz = rz - vz * tc; if (Math.hypot(mx, mz) > b.V.hw + 1.2 + q.G.radius * .4) continue; (q.seen ??= new Set()).add(b); if (Math.random() > B$.botSkill * .6) continue; Move.go(b, Math.sign(mx * cs - mz * sn) || 1); return; }
  },
  move(b, h) {
    const T = b.T, V = b.V,""")
sub("if (b.blind) steer = Math.sin(t * 2.3 + b.bot) * .8;","for (const f of Hazard.fires) { if (f.F === b) continue; const dx = f.x - T.x, dz = f.z - T.z, q = dx * sin + dz * cos, l = dx * cos - dz * sin; if (q > 1 && q < 15 && Math.abs(l) < f.G.pool + V.hw + .5) { steer = l > 0 ? -1 : 1; break; } } if (b.blind) steer = Math.sin(t * 2.3 + b.bot) * .8;")
cut("    if (inc && has(GHOST) >= 0) return go(GHOST, 1); let O;","  },\n","    if (has(SHIELD) >= 0 && t - (b.lastAt ?? -9) < 1.2 && b.hp < b.max * .8) return go(SHIELD, 1);   // under fire\n"); sub(", A = (d, r, w) => Battle.aim(b, d, r, w), close = r => Battle.fighters().filter(F => F !== b && !F.dead && Math.hypot(F.T.x - T.x, F.T.z - T.z) < r).length;",";")
sub("k => k === MISSILE ? b.slots.includes(0) : k === FIX ? b.hp < b.max * .85 : T.boost < .7","k => k === SHIELD ? b.slots.includes(0) : b.hp < b.max * .85"); sub("k === MISSILE && !b.slots.includes(0)","k === SHIELD && !b.slots.includes(0)")
sub("[['Easy', { botSkill: .3, botDamage: .3, botRam: .35 }], ['Normal', { botSkill: .6, botDamage: .5, botRam: .6 }], ['Hard', { botSkill: .95, botDamage: .85, botRam: .9 }]]","[['Easy', { botSkill: .3, botDamage: .6, botRam: .6 }], ['Normal', { botSkill: .6, botDamage: 1, botRam: 1 }], ['Hard', { botSkill: .95, botDamage: 1.3, botRam: 1.2 }]]")
sub("< -1.1) m.burst = .7 + Math.random() * 1.1 * B$.botSkill;","< B$.botSkill - 1.1) m.burst = 1 + Math.random() * 2.5 * B$.botSkill; const wide = Math.max(.12, 2 / b.aimD);"); sub("Math.abs(e) < .14 && Math.abs(wrapPi(b.aimYaw - (b.gy ?? 9))) < .12","Math.abs(e) < wide && Math.abs(wrapPi(b.aimYaw - (b.gy ?? 9))) < wide")
sub("[4, 34, 0, 0], [8, 74, 0, 0], [4, 103, .5, 2]]","[4, 34, .5, 1], [4, 98, 0, 0]]"); sub("one ring near the hill and one near the wall","four things near the hill and four near the wall")
# ===== messages =====
sub("/^[amghkbrfqdz]$/","/^[amghkbrfqzcouv]$/"); sub("if (kind === 'q') { Guns.onShot(p, d); return; }\n","if (kind === 'q') { Guns.onShot(p, d); return; } if (kind === 'c') { Hazard.onStick(p, d); return; } if (kind === 'o') { Hazard.onPour(p, d); return; } if (kind === 'u') { Hazard.onShake(p, d); return; }\n    if (kind === 'v') { if (!Array.isArray(d)) return; const P = this.byId(d[0]), Q = this.byId(d[1]), x = num(d[2], -1, 1), z = num(d[3], -1, 1); if (P && P.local && Q && !Q.local && Q.V?.move === 'shove' && x !== null && z !== null && (Q === p || isBot(d[1]) && p.id === this.host) && Math.hypot(P.T.x - Q.T.x, P.T.z - Q.T.z) < 25) this.shoved(P, Q, x, z); return; }\n")
sub("const PROTOCOL = 16,","const PROTOCOL = 18,")
# ===== guns: looks =====
g=open('labguns.js').read(); i=g.index("/* What each gun looks like."); j=g.index("mountGuns = (R, kind, add) => {"); k=g.index("/* ----- hit boxes"); m=g[j:k].strip().replace("mountGuns = (R, kind, add) => {","function mountGuns(R, kind, add) {"); assert m.endswith("};"); m=m[:-1].replace("foot = new Builder(), skip = new Builder(), g","foot = new Builder(), g").replace("GUNSTYLE[kind](foot, skip, skip, W)","GUNSTYLE[kind](foot, W)"); assert 'skip' not in m
cut("/* What each gun looks like.","function makeRig(",g[i:j]+m+"\n")
# ===== guns: shooting =====
sub("t = g.kind === 'lob' ? .7 + d / 75 : d / g.speed;","t = g.kind === 'lob' ? .7 + d / 75 : d / g.speed;")
cut("  behind() {","  // --- one car, every frame ---",""); cut("      if (me && this.home(dt,","      const want","")
sub(" Guns.stopLock();","",3); 
sub("(G.kind === 'shell' ? .55","(G.kind === 'shell' ? .55"); sub("R.saw || G.kind === 'flame' ? 0","R.saw || G.kind === 'oil' ? 0")
sub("O ? O.T.y + 1 : groundAt(x + Math.sin(w) * d, z + Math.cos(w) * d) + .9]","(O ? O.T.y : groundAt(x + Math.sin(w) * d, z + Math.cos(w) * d)) + FLY]")
sub("if (G.kind !== 'flame') Sound","if (G.kind !== 'oil') Sound"); sub("    if (G.kind === 'flame') return; const big","    if (G.kind === 'oil') return; const big")
a=s.index("  shot(F, G, x, y, z, w, d, ty, i, ph, real) {"); z=s.index("  wipe() { for (const q of this.shots)",a)
s=s[:a]+"""  arcs(G) { return G.kind === 'lob' || G.kind === 'can' || G.kind === 'oil'; },   // thrown in an arc
  shot(F, G, x, y, z, w, d, ty, i, ph, real) {   // straight shots come down from the gun to FLY above the line between the two cars and stay there
    const q = { F, G, real, w, w0: w, x, y, z, v: G.speed, vy: 0, base: F.T.y, high: y - F.T.y, to: ty - FLY, d, down: Math.min(d * .6, 18), run: 0, age: 0, left: G.range, bounce: G.bounce || 0, ph, mesh: null, tick: 0 };
    if (this.arcs(G)) { const lob = G.kind === 'lob', l = lob ? clamp(d, 14, G.range) + (i - 1) * 3.5 : clamp(d, 5, G.range), time = lob ? .7 + l / 75 : l / G.speed; q.v = l / time; q.vy = (ty - .7 - y + 13 * time * time) / time; q.left = 1e9; }
    const c = G.kind === 'rocket' ? FIREWORK[i % 5] : G.color, m = q.mesh = new THREE.Mesh(G.kind === 'bullet' || G.kind === 'rocket' ? SHOT_BOX : G.kind === 'blade' ? SHOT_DISC : G.kind === 'can' ? G_CAN : G.look === 'rocket' ? G_ROCKET : SHOT_BALL, G.look === 'rocket' ? M_ROCKET : shotMat(c)), s = G.size * (G.kind === 'blade' ? 1.5 : 1); q.color = tmpC.set(c).toArray(); m.scale.set(s, s, G.kind === 'bullet' ? 2 + G.speed * .012 : G.kind === 'rocket' ? 1.1 : s); m.position.set(x, y, z); m.rotation.y = w; scene.add(m);
    this.shots.push(q);
  },
"""+s[z:]
sub("scene.remove(q.mesh); this.shots.length = 0; },","scene.remove(q.mesh); this.shots.length = 0; Hazard.wipe(); },")
sub("if (Me.live && !Me.dead) this.aimMe(); for (const F of Battle.fighters()) this.step(F, dt); if (!this.shots.length) return;","if (Me.live && !Me.dead) this.aimMe(); for (const F of Battle.fighters()) this.step(F, dt); Hazard.update(dt); if (!this.shots.length) return;")
a=s.index("  fly(q, dt, L) {"); z=s.index("    if (Pit.on && (Pit.hits(nx, q.y, nz)",a)
s=s[:a]+"""  fly(q, dt, L) {                              // moves one shot; false when it is over
    const G = q.G, arc = this.arcs(G); q.age += dt; if (G.kind === 'rocket') q.w = q.w0 + Math.sin(q.age * 10 + q.ph) * .12; const run = q.v * dt, y0 = q.y; let nx = q.x + Math.sin(q.w) * run, nz = q.z + Math.cos(q.w) * run, end = false, D = null, S = null, u = 1, wall = false; const floor = groundAt(nx, nz), close = q.run < 4; q.run += run;
    if (arc) { q.vy -= 26 * dt; q.y += q.vy * dt; if (q.y < floor + .2) { q.y = floor + .2; end = true; } }
    else { const y = q.run < q.d ? q.base + (q.to - q.base) * q.run / q.d + lerp(q.high, FLY, Math.min(1, q.run / q.down)) : q.y - 9 * dt, rise = floor + .8 - Math.max(y, q.y); q.y = Math.max(y, floor + .8); if (rise > .4 + run * .7) end = true; }   // it follows the dunes, but not up a steep slope
    const lx = nx - q.x, lz = nz - q.z, l2 = lx * lx + lz * lz || 1e-6, at = (x, z, r) => { const cx = x - q.x, cz = z - q.z, k = clamp((cx * lx + cz * lz) / l2, 0, 1); return k < u && Math.hypot(cx - lx * k, cz - lz * k) < r ? k : -1; }, A = [q.x, y0, q.z], B = [nx, q.y, nz];
    for (const O of L) { if (O === q.F) continue; const k = hitCar(O, A, B, G.size * .5, close && G.kind !== 'lob'); if (k <= 1 && (!D || k < u)) { D = O; u = k; } }   // right at the muzzle the height does not count
    if (!arc || q.vy < 0) this.solids((q.x + nx) / 2, (q.z + nz) / 2, run / 2 + 6, s => { if (s.top < q.y - .4 || s.t < .25 && G.radius) return; const k = at(s.x, s.z, Math.min(s.r, 4) + G.size * .5); if (k >= 0 && !(q.age < .06 && k === 0)) { S = s; D = null; u = k; } });
"""+s[z:]
sub("    if (D || S) { nx = q.x + lx * u; nz = q.z + lz * u; }","    if (D || S) { nx = q.x + lx * u; nz = q.z + lz * u; q.y = y0 + (q.y - y0) * u; }"); sub("nx = q.x; nz = q.z; this.sparks(nx, q.y, nz, 5);","nx = q.x; nz = q.z; q.run = q.d; this.sparks(nx, q.y, nz, 5);")
cut("    if (flame) { const k = 1 - q.left / G.range","    if (!D && !end) return true;\n","""    q.mesh.position.set(nx, q.y, nz); q.mesh.rotation.y = G.kind === 'blade' ? q.age * 30 : q.w; if (near && G.kind !== 'bullet' && (q.tick += dt * 45) > 1) { q.tick = 0; if (G.kind === 'rocket') Dust.emit(nx, q.y, nz, 0, .5, 0, { life: .45, size: .45, grow: -.5, alpha: 1, gravity: 2, drag: 1, color: q.color }); else if (G.kind === 'oil' || G.look === 'rocket') { spark(nx, q.y, nz, G.kind === 'oil' ? .9 : 1.3); if (G.look) Dust.puff(nx, q.y, nz, 0, .4, 0, .6, [.7, .66, .62]); } else if (G.kind === 'blade') Dust.puff(nx, q.y - .3, nz, 0, .3, 0, .3, [.45, .24, .12]); else Dust.puff(nx, q.y, nz, 0, .4, 0, .5, [.8, .76, .72]); }
""")
sub("    if (G.radius) {                            // it blows up","    if (G.kind === 'can') { if (q.real) Hazard.land(q, D, nx, Math.max(q.y, floor + .3), nz); return false; }\n    if (G.kind === 'oil') { if (D) this.score(q, D, G.damage, 0, 0, true); else if (q.real && !wall) Hazard.pour(q.F, nx, nz, true); return false; }\n    if (G.radius) {                            // it blows up")
cut("let d = 1e9; for (const o of O.V.hull) d = Math.min(d, Math.hypot","d = Math.max(0, d) / G.radius;","const d = farFrom(O, nx, q.y, nz) / G.radius; "); sub("const d = farFrom(O, nx, q.y, nz) / G.radius; d = Math.max(0, d) / G.radius;","const d = farFrom(O, nx, q.y, nz) / G.radius;")
sub("  score(q, O, d, x, z) {","  score(q, O, d, x, z, fire) {"); sub("??= [0, 0, 0]; h[0]","??= [0, 0, 0, 0]; if (fire) h[3] = 1; h[0]")
sub("  take(O, F, d, x, z) { if (!on(O, 'safe') && !on(O, 'shield')) {","  take(O, F, d, x, z, fire) { if (on(O, 'safe')) return; if (fire && F.V.gun.burnFor) Hazard.ignite(O, F, F.V.gun.burnFor); { if (on(O, 'guard')) { x *= CONFIG.moves.shove.through; z *= CONFIG.moves.shove.through; }")
sub("G.rate * .4)), x, z); },","G.rate * .4)), x, z, !!d[5]); },")
sub("const SHOT_MAT = {},","const SHOT_MAT = {}, shotMat = c => SHOT_MAT[c] ??= new THREE.MeshBasicMaterial({ color: c }),")
sub("const this_ = id => Battle.byId(id);\n","const this_ = id => Battle.byId(id);\n\n"+open('hazard.js').read())
sub("q.shape = (x, z, lift = .14) =>","q.shape = (x, z, lift = .14, S = 1) =>"); sub("/ rings * R : 0,","/ rings * R * S : 0,")
# ===== screen =====
cut('<div id="slots">','</div></div>\n    <div id="hpbar"','<div id="slots"><div title="Shield"><img alt=""><s></s></div>'); sub('<div><i id="hp"></i></div>','<div><i id="hp"></i><i id="shp"></i></div>')
sub('<div id="lock" hidden><i></i><i></i><i></i><i></i></div>','<div id="mark" hidden><svg viewBox="-20 -20 40 40"><path d="M-17-17-8-8M17-17 8-8M-17 17-8 8M17 17 8 8"/></svg><b></b></div>')
cut("  #lock { position: fixed;","\n","""  #mark { position: fixed; left: 0; top: 0; z-index: 6; pointer-events: none; } #mark svg { position: absolute; width: 44px; height: 44px; fill: none; stroke: #fff; stroke-width: 3.5; filter: drop-shadow(0 0 1px #1c1512) drop-shadow(0 0 1px #1c1512); } #mark b { position: absolute; left: 26px; top: -34px; font: 800 28px/1 var(--big); color: #fff; white-space: pre; text-shadow: 0 0 4px #1c1512, 0 2px 0 #1c1512; } #mark.shield svg { stroke: #7fd4ff; } #mark.shield b { color: #a8e6ff; } #mark.dead svg { stroke: #ff5a3c; } #mark.dead b { color: #ff7a5c; }
  #hpbar.meter > div { position: relative; } #shp { position: absolute; inset: 0 0 45% 0; background: #5fc0ff; transform-origin: left; transform: scaleX(0); } #hpbar.shielded { outline: 2px solid #7fd4ff; } #labels .shot { outline: 2px solid #ffb63a; } .spec p + p { margin-top: -6px; }""")
sub("  lock() {                                     // four brackets","  lock_() {                                     // four brackets"); cut("  lock_() {","  labels() {",""); sub("  labels() {   this.pointer(); this.lock();                                  // carried and loaded powers, health","  labels() {   this.pointer(); Mark.draw();                                 // health")
sub("const w = `scaleX(${clamp(F.hp / F.max, 0, 1).toFixed(2)})`, col = F.hp < F.max * .3 ? '#ff5a45' : '#7fdc90';","const sh = on(F, 'shield') && F.sh > 0, w = `scaleX(${clamp(sh ? F.sh / (F.max * B$.shieldShare) : F.hp / F.max, 0, 1).toFixed(2)})`, col = sh ? '#5fc0ff' : F.hp < F.max * .3 ? '#ff5a45' : '#7fdc90';")
sub("setText($('hpn'), String(Math.ceil(Math.max(0, Me.hp))));","{ const sh = on(Me, 'shield') ? Me.sh : 0; setText($('hpn'), String(Math.ceil(Math.max(0, Me.hp))) + (sh ? ` +${Math.ceil(sh)}` : '')); $('shp').style.transform = `scaleX(${clamp(sh / (Me.max * B$.shieldShare), 0, 1).toFixed(3)})`; $('hpbar').classList.toggle('shielded', sh > 0); }")
sub("for (let i = 0; i < 2; i++) { const e = S[i],","for (let i = 0; i < S.length; i++) { const e = S[i],")
cut(": Guns.mark ? Guns.lockK","document.body.classList.toggle('dead'",": on(Me, 'shield') ? `Shield: ${Math.max(1, Math.ceil(Me.fx.shield - t))}` : on(Me, 'burn') ? 'On fire' : Me.slots[0] && !Race.done(Me) && load('shielded', 0) < 4 ? `${keyName(BINDS.shield[0] || BINDS.shield[1])}: shield for ${B$.shieldSeconds} seconds` : '');\n    ")
sub("$('warn').hidden = !inc && offT < 0 && !wrong;","const can = !Me.dead && offT < 0 && !wrong && Hazard.cans.some(c => c.O === Me); if (can) { setText($('warn'), `Canister on you! ${[BINDS.rollL, BINDS.rollR].map(b => keyName(b[0] || b[1])).filter(Boolean).join(' or ')}`); $('warn').classList.add('now'); } $('warn').hidden = !can && !inc && offT < 0 && !wrong;"); sub("if (inc) { const close = !inc.sky","if (inc && !can) { const close = !inc.sky")
# labels: a car you hit stays marked for a moment, also out of sight
sub("(p.me ? p.lineTo > uTime.value : !on(p, 'invis') && (d < 190 ||","(p.me ? p.lineTo > uTime.value : !on(p, 'invis') && (d < 190 || p.lostAt > uTime.value - 2.5 ||"); sub("hush = edge && p.bot >= 0 && p.id !== M.h,","shot = !p.me && p.lostAt > uTime.value - 2.5, hush = edge && p.bot >= 0 && p.id !== M.h && !shot,")
sub("p.label.classList.toggle('wanted', p.id === M.h);","p.label.classList.toggle('wanted', p.id === M.h); p.label.classList.toggle('shot', shot && edge);"); sub("sx *= k; sy *= k;\n","sx *= k; sy *= k; const way = Math.atan2(sx * w, sy * h); if (shot && edge && sy < -.4 && Math.abs(sx) < .45) sx = sx < 0 ? -.45 : .45;   // not over your own health bar\n"); sub("`rotate(${Math.atan2(sx * w, sy * h).toFixed(2)}rad)` : '';\n      p.label","`rotate(${way.toFixed(2)}rad)` : '';\n      p.label")
sub("(p.paused ? ' (paused)' : edge ?","(shot && p.lost && p.lostAt > uTime.value - 1.2 ? `  -${Math.max(1, Math.round(p.lost))}` : '') + (shot && edge ? `  ${Math.ceil(p.hp)} left` : '') + (on(p, 'burn') ? '  on fire' : '') + (p.paused ? ' (paused)' : edge ?")
sub("<b>${v.gun.name}:</b> ${v.gun.text}</p><i>","<b>${v.gun.name}:</b> ${v.gun.text}</p><p><b>Against it:</b> ${v.beat}</p><i>")
# ===== names: 30% smaller, above the car on the screen, and never part of the aim help =====
sub("  lead(F, O) {","""  roof(F) {                                    // the highest point of a car on the screen, in pixels. Its name sits above this line, the aim help works below it
    const T = F.T, H = F.V.box, s = Math.sin(T.yaw), c = Math.cos(T.yaw), V = this.V2 ??= new V3(), t = H.tall ??= Math.max(H.top, H.ty + Math.max(...H.gun.map(q => q[4]))); let y = 1e9;
    for (let i = 0; i < 8; i++) { const l = i & 1 ? H.rect[2] : -H.rect[2], f = H.rect[i >> 1 & 1], u = i & 4 ? t : .2; V.set(T.x + s * f + c * l, T.y + u, T.z + c * f - s * l).applyMatrix4(camera.matrixWorldInverse); if (V.z > -.5) continue; V.applyMatrix4(camera.projectionMatrix); y = Math.min(y, (1 - V.y) / 2 * innerHeight); } return y;
  },
  lead(F, O) {""")
sub("if (d < (cam.view ? 46 : 80) && d < bd) {","if (d < (cam.view ? 46 : 80) && d < bd && my >= this.roof(F)) {")
sub("${((1 - sy) / 2 * h).toFixed(1)}px) translate(-50%, ${edge ? -50 : -100}%)`;","${(edge || p.me || p.shownTo > uTime.value ? (1 - sy) / 2 * h : Math.min(Guns.roof(p) - 4, h)).toFixed(1)}px) translate(-50%, ${edge ? -50 : -100}%)`;")
sub("gap: 3px 6px; padding: 2px 9px 4px; font-size: 17px;","gap: 2px 4px; padding: 1px 6px 3px; font-size: 12px;"); sub("#labels i { width: 9px; height: 9px;","#labels i { width: 6px; height: 6px;"); sub("min-width: 92px; height: 6px;","min-width: 64px; height: 4px;")
sub("padding: 4px 11px; font-size: 18px; } #labels .edge i { width: 13px; height: 17px;","padding: 3px 8px; font-size: 12.6px; } #labels .edge i { width: 9px; height: 12px;")
# ===== no looking back =====
sub("['look', 'Look back', ...(MAC ? ['MetaLeft', 'KeyF'] : ['KeyF', ''])], ",""); sub(" input.look = act('look');",""); sub("[k('look'), 'Look back, and shoot backwards'], ","")
sub("const rear = input.look && game.mode === 'play' && !Me.dead ? Math.PI : 0, s = Math.sin(cam.yaw + cam.turn + rear), c = Math.cos(cam.yaw + cam.turn + rear),","const s = Math.sin(cam.yaw + cam.turn), c = Math.cos(cam.yaw + cam.turn),")
sub(" + (rear ? T.speed * .2 : 0)","")
# ===== points for damage and kills. The host counts what the browsers of the hit cars report (M.v = damage done) =====
sub("const PROTOCOL = 18,","const PROTOCOL = 19,")
sub("    seconds: 240, endSeconds: 16, cars: 8,               // length","    killPoints: 100,                                     // points for a kill. Damage gives 1 point for each health taken, shields included\n    seconds: 240, endSeconds: 16, cars: 8,               // length"); sub("in a colosseum, most wrecks wins","in a colosseum, most points win")
s=s.replace("x: {}, h: ''","x: {}, v: {}, h: ''"); assert s.count("x: {}, v: {}, h: ''")==4,s.count("x: {}, v: {}, h: ''"); sub("M.x = {}; M.h = '';","M.x = {}; M.v = {}; M.h = '';"); sub("x: M.x, h: M.h,","x: M.x, v: M.v, h: M.h,"); sub("x: nums(d.x, 9999), h: hunted","x: nums(d.x, 9999), v: nums(d.v, 1e6), h: hunted")
sub("    if (!F.local || F.dead || F.paused || !F.live || on(F, 'safe') || M.ph === 'end' || this.held()) return; if (on(F, 'guard')) dmg *= CONFIG.moves.shove.through; let took = 0;","    if (!F.local || F.dead || F.paused || !F.live || on(F, 'safe') || M.ph === 'end' || this.held()) return; if (on(F, 'guard')) dmg *= CONFIG.moves.shove.through; dmg = Math.min(dmg, F.hp + (on(F, 'shield') ? F.sh : 0)); let took = 0;")
sub("    const V = this.byId(v), A = this.byId(by); if (!V) return; if (by === Me.id && v","    const V = this.byId(v), A = this.byId(by); if (!V) return; if (A && by !== v && dmg > 0 && this.isHost() && M.ph !== 'end' && M.ph !== 'start' && M.ph !== 'lobby') M.v[by] = this.damage(by) + dmg; if (by === Me.id && v")
sub("  kills(id) { return M.k[id] || 0; },","  kills(id) { return M.k[id] || 0; },\n  damage(id) { return M.v[id] || 0; },")
sub("  points(id) { return Math.floor(M.s[id] || 0); },","  points(id) { return Pit.on ? this.damage(id) + this.kills(id) * P$.killPoints : Math.floor(M.s[id] || 0); },   // the Arena counts damage and kills, a Zone battle has its own points")
sub("|| this.kills(b.id) - this.kills(a.id) || (M.x[a.id]","|| this.points(b.id) - this.points(a.id) || this.kills(b.id) - this.kills(a.id) || (M.x[a.id]")
sub("M.w = w && Battle.kills(w.id) ? w.id : '';","M.w = w && Battle.points(w.id) ? w.id : '';")
sub("    if (Race.on) { M.h = ''; return; }\n","    if (Race.on) { M.h = ''; return; } if (Pit.on) { const w = this.table()[0], was = M.h; M.h = w && this.points(w.id) >= P$.killPoints ? w.id : ''; if (was !== M.h) { this.hunted(); this.tell(); } return; }\n")
sub("    if (M.ph !== 'end') Battle.crew(); if (M.h && !Battle.byId(M.h)?.live) Battle.hunt(); if (performance.now() - Battle.sent > 1000) Battle.tell();","    if (M.ph !== 'end') Battle.crew(); if (performance.now() - Battle.sent > 1000) { if (M.ph === 'fight') Battle.hunt(); Battle.tell(); }")
sub("if (F === Me) { Sound.chime(4); } }","if (F === Me && now() - (this.ledAt ?? -99) > 12) { this.ledAt = now(); Sound.chime(4); } }")
sub("p.name + (p.id === M.h ? ` +${Battle.bounty()}` : '')","p.name + (p.id === M.h && !Pit.on ? ` +${Battle.bounty()}` : '')")
sub("  tally(F) { const k","  score(F) { const k = Battle.kills(F.id); return `${fmt(Battle.points(F.id))} points, ${k} kill${k === 1 ? '' : 's'}`; },\n  tally(F) { const k")
sub("setText($('best'), Race.on || Pit.on ? Race.tally(Me)","setText($('best'), Pit.on ? Race.score(Me) : Race.on ? Race.tally(Me)"); sub("document.body.classList.toggle('lap', Race.on || Pit.on);","document.body.classList.toggle('lap', Race.on || Pit.on); document.body.classList.toggle('pit', Pit.on);")
sub("!L || !Battle.kills(L.id) ? 'Wreck everyone' : L === Me ? 'You lead' : `${L.name} leads with ${Battle.kills(L.id)}`","!L || !Battle.points(L.id) ? 'Wreck everyone' : L === Me ? 'You lead' : `${L.name} leads with ${fmt(Battle.points(L.id))}`")
sub('<div id="listHead"><span>Kills</span>','<div id="listHead"><span class="pt">Points</span><span class="kl">Kills</span>'); sub("#listHead span:first-child { grid-column: 4; }","#listHead .kl { grid-column: 4; } #listHead .pt { display: none; } .pit #listHead .pt { display: block; grid-column: 4; } .pit #listHead .kl { grid-column: 5; } .pit.lap #players { width: 346px; margin-left: calc(100% - 346px); } .pit.lap #listHead, .pit.lap #list button { grid-template-columns: 5px 17px 1fr 52px 36px 50px; }"); sub(".lap #list span { display: none; }",".lap:not(.pit) #list span { display: none; } .pit #list span { text-align: right; }")
sub("setText(sc, String(fl(p)));","setText(sc, fmt(fl(p)));")
# the final board: place, name, damage, kills, deaths, points
sub('<div id="board" hidden><b></b><ol></ol></div>','<div id="board" hidden><b></b><p><span>Driver</span><span>Damage</span><span>Kills</span><span>Deaths</span><span>Points</span></p><ol></ol></div>')
sub("width: min(560px, 92vw); }","width: min(700px, 92vw); }"); sub("#board li { display: grid; grid-template-columns: 46px 6px 1fr auto 74px; gap: 11px;","#board p { display: grid; margin: 0; padding: 0 34px 4px 20px; font-size: 16px; opacity: .75; text-align: right; } #board p span:first-child { grid-column: 3; text-align: left; } #board li, #board p { grid-template-columns: 46px 6px 1fr 78px 52px 62px 86px; gap: 11px; } #board.race li, #board.race p { grid-template-columns: 46px 6px 1fr 78px 52px 62px; } #board.race em, #board.race p span:last-child { display: none; } #board small { text-align: right; }\n  #board li { display: grid;")
sub("setText(e.firstChild, M.w === Me.id ? 'You win!'","e.classList.toggle('race', Race.on); setText(e.firstChild, M.w === Me.id ? 'You win!'")
sub("for (const t of ['span', 'i', 'b', 'small', 'em']) r.append","for (const t of ['span', 'i', 'b', 'small', 'small', 'small', 'em']) r.append"); sub("const [n, dot, nm, kl, p] = r.children;","const [n, dot, nm, dm, kl, dt, p] = r.children;")
cut("setText(kl, Race.on || Pit.on ? Race.tally(F)"," r.className = F === Me","setText(dm, fmt(Battle.damage(F.id))); setText(kl, String(Battle.kills(F.id))); setText(dt, String(M.x[F.id] || 0)); setText(p, fmt(Battle.points(F.id)));")
s=s.replace("The most wrecks wins, and the gold ring marks the leader.","Every bit of damage you do is a point, a kill gives 100 more. The most points win, and the gold ring marks the leader."); s=s.replace("Most wrecks wins. Guns are live","Most points win. Guns are live")
# ===== the name: Rust in Pieces. The storage keys and the network id keep the old name, so nobody loses their settings =====
sub("<title>Dune &amp; Tide</title>","<title>Rust in Pieces</title>"); sub("   DUNE & TIDE - Death race and Zone battle on a breakable desert island.","   RUST IN PIECES - Arena, Death race and Zone battle on a breakable desert island.")
logo='<span class="rust" aria-hidden="true" data-t="Rust">Rust</span><span class="bits" aria-hidden="true"><b>I</b><b>n</b> <b>P</b><b>i</b><b>e</b><b>c</b><b>e</b><b>s</b></span>'
sub('<div class="logo">Dune <em>&amp;</em> Tide</div>','<div class="logo" role="img" aria-label="Rust in Pieces">'+logo+'</div>')
sub('<h1 class="head logo" data-in="home friends">Dune <br><em>&amp;</em> Tide</h1>','<h1 class="head logo" data-in="home friends" aria-label="Rust in Pieces">'+logo+'<small>Scrap. Guns. Glory.</small></h1>')
sub(" .logo em { font-style: normal; color: var(--flame); }",""" .logo span { display: block; width: max-content; }
  .logo .rust { position: relative; font-size: 1.62em; line-height: .8; color: transparent; } .logo .rust::before, .logo .rust::after { content: attr(data-t); position: absolute; left: 0; top: 0; color: transparent; background: radial-gradient(ellipse 9% 5% at 9% 84%, #7c2c12 97%, transparent), radial-gradient(ellipse 12% 8% at 71% 70%, #7c2c12 97%, transparent), radial-gradient(ellipse 8% 13% at 45% 88%, #8f3415 97%, transparent), radial-gradient(ellipse 7% 9% at 97% 72%, #8f3415 97%, transparent), linear-gradient(172deg, #ff8a35, #ee5a1f 45%, #a8431d); -webkit-background-clip: text; background-clip: text; }
  .logo .rust::before { clip-path: polygon(0 -10%, 110% -10%, 110% 38%, 86% 49%, 74% 41%, 58% 57%, 43% 48%, 27% 63%, 14% 55%, 0 66%); } .logo .rust::after { clip-path: polygon(0 69%, 14% 58%, 27% 66%, 43% 51%, 58% 60%, 74% 44%, 86% 52%, 110% 41%, 110% 110%, 0 110%); transform: translate(.035em, .03em) rotate(.8deg); }
  .logo .bits { font-size: .79em; line-height: .86; margin-top: .14em; } .logo .bits b { display: inline-block; font-weight: inherit; } .logo .bits b:nth-child(4) { transform: rotate(-3deg); } .logo .bits b:nth-child(5) { transform: translateY(.03em) rotate(4deg); } .logo .bits b:nth-child(6) { transform: translateY(.05em) rotate(-7deg); } .logo .bits b:nth-child(7) { transform: translate(.02em, .09em) rotate(9deg); } .logo .bits b:nth-child(8) { transform: translate(.06em, .17em) rotate(19deg); }
  .logo small { position: absolute; left: 0; top: calc(100% + 7px); font: 600 21px/1 var(--text); letter-spacing: .04em; text-transform: none; color: var(--bone); } h1.logo { position: relative; margin-bottom: 26px; }""")
# ===== texts =====
sub("Guns unlock once the first car has done 1 km. First across","The guns are live from the start. First across"); sub("<b>repair</b> and <b>extra nitro</b> work at once, <b>homing missiles</b> stay on board, two at most.","a <b>repair</b> works at once, a <b>shield</b> stays on board until you use it. The shield is a second layer of health for 5 seconds, half as big as your own, and everything hits it first.")
sub("<dt><kbd>Missile</kbd></dt><dd>Hold it to lock on when you carry a homing missile</dd>","<dt><kbd>Shield</kbd></dt><dd>Use the shield you carry</dd>")
sub("window.GAME = { Pit,","window.GAME = { Hazard, Move, Nitro, Mark, BOX, hitCar, farFrom, touchCars, Pit,")
exec(open('hud.py').read())
for w in ['MISSILE ?','Guns.mark','stopLock','lockK','homeTo','Race.armed','Race.unlock',"'missile'",'flame','slots[1]','V.hull','carry']:
    for m in re.finditer(re.escape(w),s): print('left:',w,'|',s[max(0,m.start()-70):m.start()+70].replace('\n',' '))
open('index.html','w').write(s); print(len(s))
