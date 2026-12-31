# usage: cars.py <base.html> <out.html>. Puts the lab's cars (numbers after the 5 minute simulation) and guns into the game
import json,re,sys
s=open(sys.argv[1]).read(); LAST='const Last = {' in s
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
def cut(a,z,b,keep=True):
    global s
    assert s.count(a)==1,(s.count(a),a[:120]); i=s.index(a); j=s.index(z,i+len(a)); s=s[:i]+b+s[j if keep else j+len(z):]
C=json.load(open('/tmp/w/lab/cars.json'))
for k,v in json.load(open('/tmp/w/lab/fair5.json')).items():
    g=v.pop('gun',{}); C[k].update(v); C[k]['gun'].update(g)
C['Hotrod']['gun']['text']=C['Hotrod']['gun']['text'].replace('22 m','32 m'); json.dump(C,open('cars.json','w'),indent=1)
js=lambda o:'{ '+', '.join(f"{k}: {json.dumps(v,ensure_ascii=False)}" for k,v in o.items())+' }'
# ===== numbers =====
sub("  // pick one","  // pick one") if "  // pick one" in s else None
sub("and shoves better), grip and turn multiply","and shoves better), hp = health, ram = ramming damage, stop = brakes, quick = how fast it answers the wheel, grip and turn multiply")
for k,c in C.items():
    m=re.search(r"    %s: +\{ type: '(\w+)', +note: '[^']*', +top: \d+, boost: \d+, weight: [\d.]+, grip: [\d.]+, turn: [\d.]+, (air: .*?) \},\n"%k,s); assert m,k
    s=s[:m.start()]+f"    {k}: {{ type: '{m[1]}', note: {json.dumps(c['role'])}, top: {c['top']}, boost: {c['boost']}, weight: {c['weight']}, hp: {c['hp']}, ram: {c['ram']}, grip: {c['grip']}, turn: {c['turn']}, quick: {c['quick']}, stop: {c['brake']}, {m[2]},\n      gun: {js(c['gun'])} }},\n"+s[m.end():]
cut("  guns: {                   // left mouse","    botDamage:","""  // One gun per vehicle, in the table above. damage per hit, count = pieces per shot, burst = shots per press, rate = presses per second, shots = presses until it overheats,
  // cool = seconds until it works again, swing = how fast the turret turns (rad/s), kick = recoil, push = shove on the car it hits, radius = size of the blast
  guns: {
""")
cut("    health: { Pickup:","\n","",False); sub("ramMax: 45, botRam: 0.6, // health per m/s of impact above ramFrom, most one hit can take, share","ramMax: 45, botRam: 0.6, // health per m/s of impact above ramFrom, most one hit can take (both times the ram power of the car), share")
sub("B$ = CONFIG.battle, R$ = CONFIG.race;","B$ = CONFIG.battle, R$ = CONFIG.race; B$.health = Object.fromEntries(VEH_NAMES.map(k => [k, VEH[k].hp]));")
sub("engine: car.engine, boostEngine:","engine: car.engine, brake: CONFIG.truck.brake * car.stop, boostEngine:"); sub("damp(S.response * lerp(1, 0.55, T.slide), h)","damp(S.response * car.quick * lerp(1, 0.55, T.slide), h)")
if LAST: sub(" VEH[k].turn = lerp(1, VEH[k].turn, .7);","")
sub("const d = Math.min(B$.ramMax, (vn - B$.ramFrom) * B$.ramDamage * Math.min(1, share * 1.25) * clamp(Math.sqrt(w), .55, 1.9) * (Q","const d = Math.min(B$.ramMax, (vn - B$.ramFrom) * B$.ramDamage) * Math.min(1, share * 1.25) * Q.V.ram * (Q"); sub("B$.botRam : 1)); if (d < 1)","B$.botRam : 1); if (d < 1)"); sub("n = num(d[2], 0, B$.ramMax);","n = num(d[2], 0, B$.ramMax * 3);")
# ===== looks =====
g=open('/tmp/w/lab/guns.js').read(); i=g.index("/* What each gun looks like."); j=g.index("mountGuns = (R, kind, add) => {"); k=g.index("/* ----- targets:"); m=g[j:k].strip().replace("mountGuns = (R, kind, add) => {","function mountGuns(R, kind, add) {"); assert m.endswith("};"); m=m[:-1]
cut("function mountGuns(rig, kind, add) {","function makeRig(",g[i:j]+m+"\n")
sub("/* Every vehicle has its own guns, built from the parts and paint of its body. b = turning base, a = body of the minigun,\n   l = launcher, W = paint. The function returns the minigun's barrels: [number, radius of the bundle, thickness, length, colour, ring colour] */","/* What every gun stands on, built from the parts and paint of the body. b = turning base, W = paint */")
# only the base of the old mounts is still used
a=s.index("const GUNSTYLE = {"); z=s.index("\n};\n",a); G=s[a:z]; out=[]
for e in re.split(r"\n  (?=\w+\(b, a, l, W\))",G)[1:]:
    head,*L=e.split("\n"); base=[x for x in L if x.strip().startswith("b.")]; assert len(base)==1,(head,len(base)); out.append(f"  {head.split('(')[0]}(b, W) {{\n    {base[0].strip()}\n  }},")
assert len(out)==11; s=s[:a]+"const GUNSTYLE = {\n"+"\n".join(out)+s[z:]
if "for (const x of [-.12, .12]) b.cyl(.1, .1, .09, 9, '#ffe9b8'" not in s: s=s.replace("cyl(.16, .2, .2, 10, DARK, { p: [0, .15, 0] });","cyl(.16, .2, .2, 10, DARK, { p: [0, .15, 0] }); for (const x of [-.12, .12]) b.cyl(.1, .1, .09, 9, '#ffe9b8', { p: [x, .42, .24], r: FWD });",1)
sub("foot = new Builder(), skip = new Builder(), g = new Builder()","foot = new Builder(), g = new Builder()"); sub("GUNSTYLE[kind](foot, skip, skip, W)","GUNSTYLE[kind](foot, W)")
# ===== shooting =====
a=s.index("const Guns = {"); z=s.index("const this_ = id => Battle.byId(id);",a); old=s[a:z]
aim=old[old.index("  // --- where the player points"):old.index("  lead(F, O, i)")]; aim2=old[old.index("  point(F, x, z)"):old.index("  // --- the homing missile")]; home=old[old.index("  // --- the homing missile"):old.index("  // --- one car, every frame")]
home=home.replace("lock on and let go to fire. A short press still fires a normal missile","lock on and let go to fire").replace("// true when a normal missile should be fired","// true when there was nothing to fire, or the press was too short")
new=open('/tmp/w/v21/guns.js').read().replace("/*AIM*/\n",aim).replace("/*HOME*/\n",aim2+home)
new=new.replace("/*PIT*/","false" if LAST else "Pit.on && (Pit.hits(nx, q.y, nz) || Pit.column(nx, q.y, nz))").replace("/*PX*/","0" if LAST else "PIT.X").replace("/*PZ*/","0" if LAST else "PIT.Z")
s=s[:a]+new+s[z:]
sub("Guns.rockets.length = 0;","Guns.wipe();",2); sub("Guns.onRocket(p, d)","Guns.onShot(p, d)"); sub("firedAt: [], firing","firedAt: [], queue: [], gy: undefined, firing")
sub("nitro(A, k === 'gun' ? .012 : k === 'rocket' ? .06 :","nitro(A, k === 'gun' || k === 'rocket' ? dmg * .003 :")
sub("/* ---- guns: a minigun and a missile launcher on every roof. Whoever shoots decides what was hit ---- */","/* ---- guns: one on every roof, each with its own character. Whoever shoots decides what was hit ---- */")
sub("const GUNS = ['minigun', 'launcher'], G$","const G$"); cut(", 'M2 7h13v9H2z","].map(d => 'data","")
# ===== screen =====
sub('<div title="Minigun, left click"><img alt=""><b></b><i></i></div><div title="Missiles, right click"><img alt=""><b></b><i></i></div>','<div><img alt=""><b></b><i></i></div>')
sub("G[0].title = `Machine gun, ${n('gun')}`; G[1].title = `Missiles, ${n('missile')}`;","G[0].title = `Gun, ${n('gun')}`;")
sub("'Machine gun', 'Mouse0'","'Gun', 'Mouse0'"); sub("'Missile, hold for homing'","'Homing missile, hold'"); sub("'Machine gun. The mouse aims'","'Gun. Every vehicle has its own, the mouse aims'"); sub("'Missile. With a homing missile on board: hold to lock on, let go to fire'","'Homing missile, when you carry one: hold to lock on, let go to fire'")
sub("(Me.lock[0] - t) / G$.minigun.cooldown","(Me.lock[0] - t) / Me.V.gun.cool"); sub("const q = G$[GUNS[i]], hot","const q = Me.V.gun, hot"); sub("(Me.lock[i] - t) / q.cooldown","(Me.lock[i] - t) / q.cool")
sub("'Minigun overheated' : Me.lock[1] > t ? 'Reloading missiles'","`${Me.V.gun.name} overheated`")
cut("    const v = VEH[Net.kind], bar" if "    const v = VEH[Net.kind], bar" in s else "  const v = VEH[Net.kind], bar","\n","""  const v = VEH[Net.kind], bar = (n, f) => { const L = VEH_NAMES.map(k => f(VEH[k])), lo = Math.min(...L), hi = Math.max(...L); return `<span>${n}</span><u style="--v:${Math.round(12 + 88 * (f(v) - lo) / (hi - lo))}%"></u>`; };
  if (v) for (const e of document.querySelectorAll('.spec')) e.innerHTML = `<h3>${VEH_LABEL(Net.kind)}</h3><p>${v.note}. <b>${v.gun.name}:</b> ${v.gun.text}</p><i>${bar('Speed', q => q.top + heavy(q) * CONFIG.truck.momentum)}${bar('Acceleration', q => q.engine)}${bar('Health', q => q.hp)}${bar('Ramming', q => q.ram)}${bar('Grip', q => q.grip)}${bar('Turning', q => q.turn * q.quick)}</i>`;""")
sub("PROTOCOL = 100","PROTOCOL = 101") if LAST else sub("PROTOCOL = 15","PROTOCOL = 16")
for w in ['minigun','launcher','GUNS[','rockets','this_(']:
    for m in re.finditer(re.escape(w),s): print('left:',w,s[max(0,m.start()-60):m.start()+60].replace('\n',' '))
open(sys.argv[2],'w').write(s)
