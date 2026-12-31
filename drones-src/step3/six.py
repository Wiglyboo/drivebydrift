import re,json
S=open('/tmp/w/d3/base.html').read(); rd=lambda n:open('/tmp/w/d3/'+n).read()
def sub(a,b,n=1):
    global S
    c=S.count(a); assert c==n,(c,a[:100]); S=S.replace(a,b)
# --- the vehicles
i=S.index("  vehicles: {"); d=0
for j in range(i+12,len(S)):
    if S[j]=='{': d+=1
    elif S[j]=='}':
        d-=1
        if d==0: break
gun=lambda **k: json.dumps({**dict(kind="bullet",count=1,burst=1,radius=0,kick=0,sound=["shot",.42,1.25]),**k})
veh='''  rocket: { count: 2, reload: 4, lock: 1.2, lockRange: 170, cone: .13, damage: 78, radius: 5.5, start: 34, speed: 84, turn: 2.1, life: 5, dodge: .75, botShare: .7 },   // the same launcher for everyone. lock: seconds to hold, turn: how sharply it follows (1/s), dodge: a roll this many seconds before the hit shakes it off
  vehicles: {
    Crab: { type: 'Drone', note: "All-rounder", top: 142, boost: 205, weight: 1.9, hp: 430, ram: 1.2, grip: 1, turn: 1.12, quick: 1, stop: 1, air: 1, wb: 1.05, tw: 0.8, wr: 0.42, tyre: 0.3, hull: [.8, -.8], rad: 1, pitch: .95, view: .86, move: 'roll', roll: 1.25, rocket: 1.1,
      beat: "Stay behind it. It is wide, so it is easy to hit",
      gun: '''+gun(name="Minigun",text="Heavy bullets, steady at every distance",damage=2.45,rate=13,spread=.018,speed=225,range=100,shots=62,cool=2.4,swing=9,push=.15,size=.12,color="#fff0a8",sound=["shot",.44,1.1])+''' },
    Wasp: { type: 'Drone', note: "Fastest, thin armour", top: 172, boost: 245, weight: .95, hp: 330, ram: .6, grip: 1, turn: 1.35, quick: 1.3, stop: 1.1, air: 1.3, wb: 1.0, tw: 0.6, wr: 0.36, tyre: 0.2, hull: [.8, -.8], rad: .8, pitch: 1.35, view: .80, move: 'roll', roll: .95, rocket: .9,
      beat: "Two rockets finish it. Lock on when it flies away from you, not across",
      gun: '''+gun(name="Light minigun",text="Tiny bullets, very fast. Get close",damage=1.55,rate=21,spread=.026,speed=235,range=80,shots=92,cool=1.8,swing=14,push=.06,size=.09,color="#ffd76a",sound=["shot",.32,1.6])+''' },
  }'''
S=S[:i]+veh+S[j+1:]
i=S.index("const DRIVERS = ["); j=S.index("\n",i); S=S[:i]+"const DRIVERS = [['Rustbeard', 'Crab', 'Olive'], ['Mama Diesel', 'Wasp', 'Teal'], ['Sir Skids', 'Crab', 'Blue'], ['Granny Torque', 'Wasp', 'Black'], ['Captain Clunk', 'Crab', 'Mustard'], ['Lady Piston', 'Wasp', 'Bone'], ['Dusty Bin', 'Crab', 'Rust']];"+S[j:]
# --- models
sub("const M_BLUR = new",rd('craft.js').split("const MINI =")[0]+"const M_BLUR = new"); i=S.index("mountGuns = function (R, kind, add) {\n  const [y, z, k, h]"); S=S[:i]+"const MINI ="+rd('craft.js').split("const MINI =")[1]+S[i:]
sub("D.z.forEach((z, i) => {","if (D.pairs) { D.pairs.forEach((q, i) => { for (const s of [1, -1]) L.push({ ...q, x: q.x * s, s, i }); }); return L; } D.z.forEach((z, i) => {")
sub("BODIES[kind](b, W); wasteland(b, kind, W); dronify(b, kind, W); return b;","CRAFT[kind](b, W); for (const q of rotorsOf(kind)) rotorFrame(b, q, DRONE[kind], W); return b;")
sub("k === 'Interceptor' ? 'Blue'","k === 'Crab' ? 'Rust' : k === 'Wasp' ? 'Mustard' : k === 'Interceptor' ? 'Blue'")
sub("droneBox(BOX);","""for (const k in BOX) delete BOX[k]; Object.assign(BOX, {   // [from, to along the drone, half width, from, to in height]
  Crab: { body: [[-1.2, 1.15, .74, .34, 1.52], [-1.55, 1.10, 1.12, .60, 1.06], [-1.85, 1.80, 2.48, .62, 1.06], [1.1, 1.75, .70, .70, 1.05], [1.75, 3.05, 1.42, .66, 1.06], [-.75, .35, .42, 1.5, 2.15], [1.05, 1.4, .54, 1.2, 1.76]] },
  Wasp: { body: [[-1.0, 1.1, .34, .42, 1.62], [.95, 1.62, .42, .88, 1.5], [-2.55, -.95, .30, .45, 1.42], [.14, 1.70, 2.10, .84, 1.16], [-1.46, -.26, 1.68, 1.04, 1.36], [-.15, .98, .54, .60, .88], [-.8, .2, .30, 1.5, 2.05]] } });
for (const k in BOX) { const B = BOX[k], g = B.body; B.gun = []; B.ty = DRONE[k].gun[0]; B.tz = DRONE[k].gun[1]; B.top = Math.max(...g.map(q => q[4])); B.rect = [Math.min(...g.map(q => q[0])), Math.max(...g.map(q => q[1])), Math.max(...g.map(q => q[2]))]; }""")
sub("const TALES = {","const TALES = {\n  Crab: ['A V8 that had outlived nine cars. The yard bolted two bonnets over it and gave it the claws of the old car grabber. It still picks things up. It just does not put them down any more.', ['Grumpy', 'good'], 'V8, runs on anything', 'Two bonnets, one grabber', 'The car around it'],\n  Wasp: ['A courier motorbike that never came second. When the road ended it kept going. The tail is made of beer cans, all of them emptied by its builder in one very good week.', ['Restless', 'good'], 'V-twin, far too loud', 'One tank, one seat', 'Wheels, brakes, patience'],")
# --- flying: more bite for everybody
sub("accel: [44, 25], turn: [5.0, 2.7], tilt: [.46, .25], stop: [3.6, 2.2], hold: 3.4","accel: [60, 34], turn: [6.4, 3.4], tilt: [.62, .34], stop: [3.9, 2.4], hold: 3.6")
sub('Math.min(3.3, flightOf(car).turn * .74)','Math.min(4.2, flightOf(car).turn * .67)')
sub('Math.round(12 + 88 * (f(v) - lo) / (hi - lo))','Math.round(94 * f(v) / hi)')   # true share of the best one
# --- keys, messages, screen
sub("['shield', 'Use the shield', 'Mouse2', ''],","['rocket', 'Rocket, hold to lock on', 'Mouse2', ''], ['shield', 'Use the shield', 'KeyF', ''],")
sub("/^[amghkbrfqzcouvy]$/","/^[amghkbrfqzcouvyjl]$/"); sub("if (kind === 'm') { this.onMatch(p, d); return; }","if (kind === 'm') { this.onMatch(p, d); return; } if (kind === 'j' || kind === 'l') { Rockets.on(p, kind, d); return; }")
S=S.replace("'rust-drones:'","'rust-drones3:'"); assert re.search(r"PROTOCOL = 1001|protocol: 1001|1001",S); S=S.replace("1001","1002")
sub("Battle.missiles.filter(m => m.to === Me.id).sort((a, b) => a.d - b.d)[0]; const can","Rockets.incoming() || (Me.lockBy && now() - Me.lockAt < 1 ? { d: 150, aim: 1 } : null); const can")
sub("const close = !inc.sky && inc.d < B$.missileSpeed * .8; setText($('warn'), close ? 'Nitro now!' : 'Missile incoming');","const close = !inc.aim && inc.d < RK.speed * .75; setText($('warn'), inc.aim ? 'Someone is locking on to you' : close ? 'Roll now!' : 'Rocket incoming');")
sub("<div id=\"cross\" hidden>","<svg id=\"lockRing\" viewBox=\"-50 -50 100 100\" hidden><path d=\"M-34-34h16M-34-34v16M34-34h-16M34-34v16M-34 34h16M-34 34v-16M34 34h-16M34 34v-16\"/><circle r=\"26\"/></svg><div id=\"cross\" hidden>")
sub("<div id=\"arms\"><div id=\"guns\">","<div id=\"arms\"><div id=\"tubes\" title=\"Rockets\"><u><i></i></u><u><i></i></u></div><div id=\"guns\">")
sub("  #gunDot { position: fixed;","  #lockRing { position: fixed; left: -62px; top: -62px; width: 124px; height: 124px; z-index: 5; pointer-events: none; fill: none; stroke: #ffd27a; stroke-width: 4.5; filter: drop-shadow(0 0 1.5px rgba(28,21,18,.9)); } #lockRing circle { stroke-width: 1.5; stroke-dasharray: 6 7; } #lockRing.full { stroke: #ff3b2a; } #lockRing.full circle { stroke-dasharray: none; stroke-width: 3; } #lockRing[hidden] { display: none; }\n  body #warn { bottom: 80px; }\n  #tubes { position: absolute; left: -36px; bottom: 0; display: flex; gap: 4px; } #tubes u { position: relative; width: 13px; height: 38px; overflow: hidden; background: rgba(28,21,18,.62); clip-path: polygon(50% 0, 100% 26%, 100% 100%, 0 100%, 0 26%); } #tubes i { position: absolute; inset: 0; background: #8d8478; transform-origin: bottom; } #tubes .has i { background: #ff6a3a; }\n  #gunDot { position: fixed;")
sub("[k('gun'), 'Gun. Every drone has its own'],","[k('gun'), 'Minigun'], [k('rocket'), 'Rocket. A short press fires straight. Hold it with the pointer on an enemy until the ring turns red, then let go: it follows them'],")
sub("/* ===== 16. MAIN LOOP",rd('rockets.js')+"\n/* ===== 16. MAIN LOOP"); sub("window.GAME = { ORB,","window.GAME = { Rockets, RK, ORB,")
open('/tmp/w/d3/index.html','w').write(S)
