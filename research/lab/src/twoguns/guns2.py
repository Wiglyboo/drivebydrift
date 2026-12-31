import re,json
s=open('/tmp/w/v24/final.html').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# ---- numbers ----
D={}
def light(name,text,dmg,rate,shots,cool,rng,**k): return dict(name=name,text=text,kind='bullet',damage=dmg,count=1,burst=1,rate=rate,spread=k.get('spread',.02),speed=k.get('speed',225),range=rng,radius=0,shots=shots,cool=cool,swing=k.get('swing',9),kick=0,push=.1,size=k.get('size',.11),color='#ffe08a',sound=['shot',k.get('vol',.42),k.get('pitch',1.0)],**({'twin':k['twin']} if 'twin' in k else {}))
LG={'Pickup':light('Machine gun','Steady, good at every distance',1.4,10,60,2,85,swing=8,size=.12),
'Rig':light('Cab machine gun','Slow, heavy bullets from the roof of the cab',2.2,6,40,2,70,swing=6,size=.15,pitch=.75,vol=.5),
'Brute':light('Chain gun','Loud and rough, for close and middle distance',1.7,8,48,2,60,spread=.03,swing=8,size=.14,pitch=.8,vol=.5),
'Camper':light('Rattle gun','Sprays wildly, some bullets always hit',1.1,12,60,1.5,65,spread=.05,swing=8,pitch=1.25,vol=.36),
'Bus':light('Window gun','Slow and heavy, for what is near',1.8,7,49,2,75,swing=6,size=.14,pitch=.8,vol=.48),
'Interceptor':light('Twin autocannon','Accurate, long reach, made for chasing',1.7,8,48,2,100,spread=.01,speed=240,swing=9,size=.14,pitch=.85,vol=.5,twin=.26),
'Scrapper':light('Nail gun','Short reach, a stream of rusty nails',1.5,9,54,2,65,spread=.028,speed=190,pitch=1.4,vol=.36),
'Rally':light('Precision minigun','Few bullets go astray, rewards good aim',1.35,10,60,1.5,105,spread=.006,speed=260,swing=10,pitch=1.15),
'Hotrod':light('Blower minigun','Driven by the engine, spins very fast',.9,16,80,2,60,spread=.03,swing=10,size=.09,pitch=1.35,vol=.34),
'Hearse':light('Hush gun','Quiet and quick, only for close range',1.3,10,50,1.5,50,spread=.025,swing=9,size=.09,pitch=1.5,vol=.2),
'Buggy':light('Needle gun','Tiny bullets, very many, aims instantly',.65,22,88,1.5,65,spread=.03,speed=230,swing=14,size=.08,pitch=1.7,vol=.3)}
KEEP={'Rig':(.3,2,4),'Brute':(.5,2,4),'Camper':(.4,3,4),'Bus':(.25,2,4),'Scrapper':(1.1,6,3),'Hotrod':(8,16,4),'Hearse':(.4,2,4)}
NEW={'Pickup':dict(name='Grenade launcher',text='Grenades bounce once and burst. On a car they burst at once',kind='grenade',damage=36,count=1,burst=1,rate=.5,spread=.012,speed=48,range=65,radius=5,bounce=1,shots=3,cool=3.5,swing=5,kick=1.5,push=7,size=.3,color='#5d6b43',sound=['launch',.55,1.1]),
'Interceptor':dict(name='Dart rocket',text='One fast, straight rocket with a small blast. It does not follow the target',kind='shell',look='rocket',scale=.55,damage=34,count=1,burst=1,rate=.5,spread=.004,speed=130,range=110,radius=3,shots=3,cool=3.5,swing=5,kick=1.5,push=7,size=.2,color='#a3281c',sound=['launch',.7,1.35]),
'Rally':dict(name='Rail spike',text='One very fast, thin spike. No blast, it has to hit',kind='bullet',damage=32,count=1,burst=1,rate=.5,spread=0,speed=460,range=130,radius=0,shots=3,cool=3.5,swing=5,kick=1.5,push=4,size=.16,color='#8fd0e8',tracer='#7fd4ff',sound=['shot',.8,.75]),
'Buggy':dict(name='Dynamite',text='A thrown stick that bursts after a second. Short reach, strong',kind='can',look='dynamite',damage=38,count=1,burst=1,rate=.6,spread=.02,speed=34,range=35,radius=5,fuse=1,fuseCar=1,shots=2,cool=3.5,swing=8,kick=0,push=7,size=.3,color='#b3261c',sound=['launch',.35,1.5])}
def js(d): return '{ '+', '.join(f'{k}: {json.dumps(v)}' for k,v in d.items())+' }'
for k in LG:
    m=re.search(r"\n    "+k+r": \{ type:",s); i=s.index('\n      gun: {',m.start()); j=s.index('\n',i+2); old=s[i:j]
    if k in KEEP:
        r,sh,co=KEEP[k]; h=re.sub(r'rate: [\d.]+','rate: %g'%r,old,1); h=re.sub(r'shots: \d+','shots: %d'%sh,h,1); h=re.sub(r'cool: [\d.]+','cool: %g'%co,h,1).replace('gun: {','gun2: {',1); assert h.endswith('} },')
    else: h='\n      gun2: '+js(NEW[k])+' },'
    s=s[:i]+'\n      gun: '+js(LG[k])+','+h+s[j:]
sub("    botDamage: 1,           // share of the damage computer drivers do with guns\n","    botDamage: 1,           // share of the damage computer drivers do with guns\n    arc: [270, 180],        // how far the light and the heavy gun turn, in degrees. The rest behind the car is blind. 360 = all around\n    react: .4,              // seconds before a computer driver shoots at a new target\n    together: true,         // can both guns fire at the same moment? If not, the heavy one goes first\n")
# ---- models ----
sub("function mountGuns(R, kind, add) {",open('twoguns.js').read()+"function mountGuns(R, kind, add) {")
sub("  mountGuns(rig, kind, add); rig.root.add(rig.body);","  mountGuns(rig, kind, add); mountSecond(rig, kind, add); rig.root.add(rig.body);")
# ---- state ----
sub("const fresh = F => Object.assign(F, { max:","const fresh = F => Object.assign(F, { two: null, max:")
sub("const gunTurn = O => wrapPi((O.gy ?? O.T.yaw) - O.T.yaw);","const gunTurn = O => { const S = O.kind && HEAVY_ON_TOP.has(O.kind) ? two(O) : O; return wrapPi((S.gy ?? O.T.yaw) - O.T.yaw); };")
# ---- keys ----
sub("['gun', 'Gun', 'Mouse0', ''], ['shield', 'Use the shield', 'Mouse2', ''],","['gun', 'Light gun', 'Mouse0', ''], ['gun2', 'Heavy gun', 'Mouse2', ''], ['shield', 'Use the shield', 'KeyF', ''],")
sub("load('keys2', null)","load('keys3', null)"); sub("store('keys2', BINDS)","store('keys3', BINDS)")
sub("[k('gun'), 'Gun. Every vehicle has its own, the mouse aims']","[k('gun'), 'Light gun, the mouse aims'], [k('gun2'), 'Heavy gun']")
sub("G[0].title = `Gun, ${n('gun')}`;","G[0].title = `Light gun, ${n('gun')}`; G[1].title = `Heavy gun, ${n('gun2')}`;")
# ---- one shooter, every frame ----
a=s.index("  step(F, dt) {\n    const t = now(), me = F.me, T = F.T, G = F.V?.gun;"); z=s.index("  solids(x, z, r, fn)",a)
s=s[:a]+'''  step(F, dt) {
    const t = now(), me = F.me, T = F.T, G = F.V?.gun; if (!G) return; const auto = this.auto(G), R = rigOf(F), slot = F.real ? 1 : 0, other = F.real || two(F); F.shot[0] *= Math.exp(-(G.damage > 20 ? 5 : 16) * dt); if (slot && me) { F.aimYaw = Me.aimYaw; F.aimD = Me.aimD; }
    // the turret turns toward the aim, big guns slowly, and never through the blind area behind the car
    { const u = R?.turretX || 0, v = R?.turretZ || 0, sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), bx = T.x + sn * v + cs * u, bz = T.z + cs * v - sn * u, w = F.aimYaw ?? T.yaw, D = Math.max(F.aimD || 60, 6), [x, y] = me && this.lockOn ? this.lead(F, this.lockOn) : [T.x + Math.sin(w) * D, T.z + Math.cos(w) * D]; F.gd = Math.hypot(x - bx, y - bz); const goal = F.gd > 3 ? Math.atan2(x - bx, y - bz) : w;
      const A = G$.arc[slot], lim = A / 360 * Math.PI, step = G.swing * dt; let g = wrapPi(goal - T.yaw), c = wrapPi((F.gy ?? goal) - T.yaw); if (A < 360) { F.out = Math.abs(g) > lim + .05; g = clamp(g, -lim, lim); c = clamp(c, -lim, lim); c += clamp(g - c, -step, step); } else { F.out = false; c += clamp(wrapPi(g - c), -step, step); } F.gy = wrapPi(T.yaw + c); }
    if (F.local) {
      const live = !F.dead && !on(F, 'safe') && !on(F, 'jam') && M.ph !== 'end' && !Battle.held() && !Race.done(F), free = me && !BigMap.open && game.mode === 'play';
      const want = me ? free && (act(slot ? 'gun2' : 'gun') || !slot && held.has('tFire')) : !!F.trigger, fire = want && live && !F.lock[0] && !F.out && (slot || G$.together || !(me ? act('gun2') && !other.lock[0] && !other.out : other.trigger) && t - (other.firedAt[0] ?? -9) > .3);
      if (F.lock[0]) { if (F.lock[0] <= t) { F.lock[0] = 0; F.heat[0] = 0; if (me) { Sound.play('clank', .4, undefined, 0, { rate: .7 }); Sound.play('clank', .3, undefined, 0, { rate: .95, delay: .11 }); Hud.t = 0; } } } else if (t - (F.firedAt[0] ?? -9) > Math.max(.8, 1.3 / G.rate)) F.heat[0] = Math.max(0, F.heat[0] - dt / G.cool);
      F.firing = fire && auto;
      if (fire) {
        if (F.next[0] < t - dt * 2) F.next[0] = t;
        for (let n = 0; n < 4 && F.next[0] <= t && !F.lock[0]; n++) { F.next[0] += 1 / G.rate; this.fire(F, true); for (let b = 1; b < G.burst; b++) F.queue.push(t + b * .06); if ((F.heat[0] += 1 / G.shots) > .9999) { F.heat[0] = 1; F.lock[0] = t + G.cool; F.firing = false; if (me) Sound.play('hiss', .45); } }
      } else if (me && want && (F.lock[0] || F.out) && !(this.clicked > t)) { this.clicked = t + .3; Sound.blip('square', 170, 120, .05, .08); }
      if (!live) F.queue.length = 0; if (!slot && F.hits && t > (F.flushAt || 0)) { F.flushAt = t + (F.firing ? .28 : .1); for (const id in F.hits) this.damage(F, Battle.byId(id), F.hits[id]); F.hits = null; }
    } else if (F.firing && !F.dead) { F.next[0] = Math.max(F.next[0], t - .1); while (F.next[0] <= t) { F.next[0] += 1 / G.rate; this.fire(F, false); } }
    while (F.queue.length && F.queue[0] <= t) { F.queue.shift(); this.fire(F, F.local, true); }
    if (!R || !R.turret) return; R.turret.rotation.y = wrapPi(F.gy - T.yaw); R.gun3.position.z = -F.shot[0] * (G.kind === 'shell' ? .55 : G.kick ? .3 : slot ? .15 : .05);
    F.turn = lerp(F.turn || 0, F.firing ? 34 : R.saw ? 5 : 0, damp(F.firing ? 9 : 2.5, dt)); F.spin = R.saw || G.kind === 'oil' ? 0 : F.turn; if (R.saw) R.barrels.rotation.y += F.turn * dt; else R.barrels.rotation.z += F.turn * dt;
    if (F.heat[0] > .75 && Math.random() < dt * 30 || F.lock[0] && Math.random() < dt * 20) { const m = this.muzzle(F); Dust.puff(m[0], m[1], m[2], 0, 2.4, 0, .45, [.85, .83, .8]); }
  },
  muzzle(F) { const R = rigOf(F), k = R?.gunScale || 1, l = (R?.gunLen || 1.5) * k, a = F.gy || 0, s = Math.sin(a), c = Math.cos(a), z = R?.turretZ || 0, x = R?.turretX || 0, sn = Math.sin(F.T.yaw), cs = Math.cos(F.T.yaw), side = (F.V.gun.twin || 0) * (F.side || 1) * k; return [F.T.x + sn * z + cs * x + s * l + c * side, F.T.y + (R?.turretY || 2) + (R?.gunY || .6) * k, F.T.z + cs * z - sn * x + c * l - s * side]; },
'''+s[z:]
sub("[x, y, z] = this.muzzle(F), R = F.me ? rig : F.rig,","[x, y, z] = this.muzzle(F), R = rigOf(F),")
sub("for (const F of Battle.fighters()) this.step(F, dt); Hazard.update(dt);","for (const F of Battle.fighters()) { this.step(F, dt); this.step(two(F), dt); } Hazard.update(dt);")
sub("const q = { F, G, real, w, w0: w,","const q = { F: F.real || F, G, real, w, w0: w,")
# ---- grenades and dynamite ----
sub("arcs(G) { return G.kind === 'lob' || G.kind === 'can' || G.kind === 'oil'; }","arcs(G) { return G.kind === 'lob' || G.kind === 'can' || G.kind === 'oil' || G.kind === 'grenade'; }")
sub("if (q.y < floor + .2) { q.y = floor + .2; end = true; } }","if (q.y < floor + .2) { q.y = floor + .2; if (G.kind === 'grenade' && q.bounce > 0) { q.bounce--; q.vy = 7.5; q.v *= .5; Dust.puff(nx, floor + .2, nz, 0, 1.6, 0, .5); Sound.play('clank', .3, nx, nz, { rate: 1.2, reach: 120 }); } else end = true; } }")
sub("if (q.bounce > 0 && n < -.05)","if (G.kind === 'blade' && q.bounce > 0 && n < -.05)")
sub("if (q.real) Hazard.land(q, D, nx,","if (q.real) Hazard.land(q, G.look === 'dynamite' ? null : D, nx,")
sub("this.stick(q.F, D, ...e);","this.stick(q.F, D, ...e, q.G);")
sub("  stick(F, O, a, b, c) {","  stick(F, O, a, b, c, G = gunOf(F, g => g.kind === 'can')) {")
sub("if (this.cans.length > 60) return; const G = F.V.gun, m =","if (this.cans.length > 60) return; const m =")
sub("F.V.gun.kind === 'can' &&","gunOf(F, g => g.kind === 'can').kind === 'can' &&")
sub("  pour(F, x, z, tell) {\n    const G = F.V.gun, t","  pour(F, x, z, tell) {\n    const G = gunOf(F, g => g.kind === 'oil'), t")
sub("F && F.V.gun.kind === 'oil' &&","F && gunOf(F, g => g.kind === 'oil').kind === 'oil' &&")
sub("const G = O.burnBy?.V?.gun; if (G?.burn","const G = O.burnBy?.V && gunOf(O.burnBy, g => g.burn); if (G?.burn")
sub("if (fire && F.V.gun.burnFor) Hazard.ignite(O, F, F.V.gun.burnFor);","if (fire) Hazard.ignite(O, F, gunOf(F, g => g.burnFor).burnFor || 0);")
sub("g.add(streak(TRACER[F.kind] || '#ffb347',","g.add(streak(G.tracer || TRACER[F.kind] || '#ffb347',")
sub("  else if (G.kind === 'can') { g.userData.tumble = body(SHELLS.can);","  else if (G.look === 'dynamite') { g.userData.tumble = body(SHELLS.dynamite); g.userData.tumble.scale.setScalar(1.5); const l = halo('#ffb040', .7, .9); l.position.y = .30; g.userData.tumble.add(l); g.userData.lamp = l; }\n  else if (G.kind === 'grenade') body(SHELLS.grenade).scale.setScalar(1.3);\n  else if (G.kind === 'can') { g.userData.tumble = body(SHELLS.can);")
sub("body(SHELLS.rocket).scale.setScalar(1.25); g.add(streak('#ff8a30', 1, .62, 2.6, -1.1), halo('#ffa040', 3.4, .85).translateZ(-1.35)); }","const k = G.scale || 1; body(SHELLS.rocket).scale.setScalar(1.25 * k); g.add(streak('#ff8a30', 1, .62 * k, 2.6 * k, -1.1 * k), halo('#ffa040', 3.4 * k, .85).translateZ(-1.35 * k)); }")
sub("    drop: new THREE.IcosahedronGeometry(.15, 2),","    drop: new THREE.IcosahedronGeometry(.15, 2),\n    grenade: one(b => { b.add(new THREE.SphereGeometry(.15, 14, 10), '#5d6b43', { s: [1, 1, 1.25] }).cyl(.152, .152, .04, 14, '#d8a23c', { r: R }).cyl(.06, .08, .08, 10, '#8a7c70', { p: [0, 0, .2], r: R }).cyl(.08, .05, .1, 10, '#2d2a2c', { p: [0, 0, -.2], r: R }); }),\n    dynamite: one(b => { for (const [x, z] of [[0, .05], [.045, -.03], [-.045, -.03]]) b.cyl(.042, .042, .36, 10, '#b3261c', { p: [x, 0, z] }).cyl(.044, .044, .02, 10, '#efe2c6', { p: [x, .17, z] }); b.cyl(.098, .098, .04, 12, '#2d2a2c', { p: [0, .06, 0] }).cyl(.098, .098, .04, 12, '#2d2a2c', { p: [0, -.08, 0] }).cyl(.008, .008, .12, 5, '#efe2c6', { p: [0, .24, .02] }); }),")
sub("G.kind === 'lob' ? 1.7 : G.kind === 'can' ? 1.1","G.kind === 'lob' || G.kind === 'grenade' ? 1.7 : G.kind === 'can' ? 1.1"); sub("    else if (G.kind === 'lob') Dust.emit(x, y, z, r(.4)","    else if (G.kind === 'lob' || G.kind === 'grenade') Dust.emit(x, y, z, r(.4)")
sub("big = G.look === 'rocket' ? 1.7","big = G.look === 'rocket' ? 1.7 * (G.scale || 1)")
# ---- computer drivers: same arc, eyes only where their guns can point, a moment to react ----
a=s.index("  bot(b, dt) {\n    const m = b.mind, T = b.T, G = b.V.gun"); z=s.index("\n  },\n};",a)
s=s[:a]+'''  bot(b, dt) {
    const m = b.mind, T = b.T, S2 = two(b), t = now(), reachOf = G => Math.min(G.range * .92, 110), eye = Math.max(...G$.arc) / 360 * Math.PI + .02, side = O => Math.abs(wrapPi(Math.atan2(O.T.x - T.x, O.T.z - T.z) - T.yaw)); b.trigger = S2.trigger = null;
    if ((m.look = (m.look || 0) - dt) < 0) { m.look = .4 + Math.random() * .4; const far = Math.max(reachOf(b.V.gun), reachOf(S2.V.gun), 50), was = m.foe; m.foe = Battle.fighters().filter(O => O !== b && !O.dead && !O.paused && !on(O, 'invis') && !on(O, 'safe') && side(O) < eye).map(O => [Math.hypot(O.T.x - T.x, O.T.z - T.z), O]).filter(q => q[0] < far).sort((p, q) => p[0] - q[0])[0]?.[1] || null; if (m.foe !== was) m.sawAt = t; }
    const O = m.foe; if (!O || O.dead || b.blind || side(O) > eye) { for (const S of [b, S2]) S.aimYaw = (S.aimYaw ?? T.yaw) + wrapPi(T.yaw - (S.aimYaw ?? T.yaw)) * damp(3, dt); if (O && !O.dead) m.foe = null; return; }
    if ((m.burst = (m.burst ?? 1) - dt) < B$.botSkill - 1.1) m.burst = 1 + Math.random() * 2.5 * B$.botSkill;
    for (const S of [b, S2]) { const G = S.V.gun, [x, z] = this.lead(S, O), w = Math.atan2(x - T.x, z - T.z), e = wrapPi(w - (S.aimYaw ?? T.yaw)); S.aimYaw = wrapPi((S.aimYaw ?? T.yaw) + clamp(e, -2.6 * dt, 2.6 * dt)); S.aimD = Math.hypot(x - T.x, z - T.z); const wide = Math.max(.12, 2 / S.aimD);
      if (t - (m.sawAt || 0) > G$.react && !S.out && (m.burst > 0 || !this.auto(G)) && Math.abs(e) < wide && Math.abs(wrapPi(S.aimYaw - (S.gy ?? 9))) < wide && S.aimD < reachOf(G) && !(G.kind === 'lob' && S.aimD < 13)) S.trigger = O; }'''+s[z:]
# ---- display: second gun beside the first, second ring around the crosshair ----
sub('<div id="guns"><div><img alt=""><b></b><i></i></div></div>','<div id="guns"><div><img alt=""><b></b><i></i></div><div><img alt=""><b></b><i></i></div></div>')
sub("  #mine { width: 330px; display: grid; grid-template-columns: 66px 1fr 38px;","  #mine { width: 402px; display: grid; grid-template-columns: 137px 1fr 38px;")
sub("  #cross b { position: absolute; left: -3px;","  #cross u { position: absolute; left: -26px; top: -26px; width: 52px; height: 52px; border-radius: 50%; background: conic-gradient(#ffb02e var(--j), rgba(255,245,225,.55) 0); -webkit-mask: radial-gradient(circle, transparent 22.5px, #000 23px 25px, transparent 25.5px); mask: radial-gradient(circle, transparent 22.5px, #000 23px 25px, transparent 25.5px); } #cross.hot2 u { animation: hot .3s infinite alternate; } #cross.out2 u { opacity: .18; } #cross.out i, #cross.out b { opacity: .3; } #guns .out { opacity: .4; }\n  #cross b { position: absolute; left: -3px;")
sub('<div id="cross" hidden><i></i><b></b></div>','<div id="cross" hidden><i></i><u></u><b></b></div>')
sub("e.className = (hot ? 'hot ' : '') +","const H = two(Me), hh = H.lock[0] > t; e.style.setProperty('--j', ((hh ? (H.lock[0] - t) / H.V.gun.cool : H.heat[0]) * 360).toFixed(0) + 'deg'); e.className = (hh ? 'hot2 ' : '') + (H.out ? 'out2 ' : '') + (Me.out ? 'out ' : '') + (hot ? 'hot ' : '') +")
a=s.index("[...$('guns').children].forEach((e, i) => { const q = Me.V.gun"); z=s.index("\n",a)
s=s[:a]+"[...$('guns').children].forEach((e, i) => { const F = i ? two(Me) : Me, q = F.V.gun, hot = F.lock[0] > t; e.classList.toggle('on', t - (F.firedAt[0] ?? -9) < .25); e.classList.toggle('out', F.out); e.classList.toggle('hot', hot); setText(e.children[1], hot ? (F.lock[0] - t).toFixed(1) : String(Math.round((1 - F.heat[0]) * q.shots))); e.children[2].style.transform = `scaleX(${(hot ? 1 - (F.lock[0] - t) / q.cool : 1 - F.heat[0]).toFixed(3)})`; });"+s[z:]
sub("Me.lock[0] > t ? `${Me.V.gun.name} overheated` :","Me.lock[0] > t ? `${Me.V.gun.name} overheated` : two(Me).lock[0] > t ? `${two(Me).V.gun.name} reloading` : two(Me).out ? (Me.out ? 'Both guns are blind there' : 'Heavy gun: turn the car') :")
i=s.index("GUN_ICON = ['"); j=s.index("']",i); s=s[:j]+"', 'M2 8h13l4 1.500 3 2.500-3 2.500-4 1.500H2l2-4zM5 17h9v2H5z"+s[j:]
# ---- the saw blade bounces: off cars, walls and obstacles (counted), and it skips along the ground past the aim point ----
sub("Rusty saw blades that bounce off walls up to three times","Rusty saw blades that skip along the ground and bounce off cars, walls and obstacles up to five times. Every car they cut takes a little off the next hit")
sub("radius: 0, bounce: 3,","radius: 0, bounce: 5,")
sub("The blades are slow. Stay away from walls, they bounce","The blades are slow. Stay away from walls and other cars, they bounce")
sub("    if (arc) { q.vy -= 26 * dt;","""    if (G.kind === 'blade' && q.run - run >= q.d) {   // past the aim point it falls and skips along the ground
      q.vy -= 22 * dt; q.y += q.vy * dt; const low = floor + .7; if (q.y < low) { q.vy = q.vy < -2.5 || low - q.y > .3 ? clamp(-q.vy * .8, 4.5, 7) : 0; q.y = low; if (q.vy) { q.v *= .93; Sparks.emit(nx, floor + .15, nz, 4, 5); Dust.puff(nx, floor + .2, nz, 0, 1.8, 0, .4); Sound.play('clank', .22, nx, nz, { rate: 1.7, reach: 90 }); } }
    } else if (arc) { q.vy -= 26 * dt;""")
sub("if (rise > .4 + run * .7) end = true; }","if (rise > .4 + run * .7) { if (G.kind === 'blade') { q.d = q.run; q.vy = 6; } else end = true; } }")
sub("for (const O of L) { if (O === q.F) continue; const k = hitCar(","for (const O of L) { if (O === q.F || O === q.skip && q.age < q.skipTo) continue; const k = hitCar(")
sub("nx = q.x; nz = q.z; q.run = q.d; this.sparks(nx, q.y, nz, 5);","nx = q.x; nz = q.z; q.d = Math.min(q.d, q.run); q.vy = 4; q.skip = null; q.left = Math.max(q.left, 60); this.sparks(nx, q.y, nz, 5);")
sub("{ rate: 1.5, reach: 120 }); } else end = true;   // saw","{ rate: 1.5, reach: 120 }); } else if (G.kind === 'blade' && q.bounce > 0) { nx = q.x + lx; nz = q.z + lz; } else end = true;   // saw")
sub("    if (!D && !end) return true;\n","""    if (D && G.kind === 'blade' && q.bounce > 0 && !(q.left <= 0)) {   // off a car: it glances away from the side it hit and cuts a little less next time
      q.bounce--; this.sparks(nx, q.y, nz, 9); this.score(q, D, G.damage * (q.cut ??= 1), Math.sin(q.w), Math.cos(q.w)); q.cut *= .75; Sound.play('clank', .5, nx, nz, { rate: 1.25, reach: 140 });
      const sy = Math.sin(D.T.yaw), cy = Math.cos(D.T.yaw), px = nx - D.T.x, pz = nz - D.T.z, long = px * sy + pz * cy, across = px * cy - pz * sy, r = D.V.wb * 1.5, side = Math.abs(across) * r > Math.abs(long) * D.V.tw * 1.2; let a = side ? cy * Math.sign(across) : sy * Math.sign(long), b = side ? -sy * Math.sign(across) : cy * Math.sign(long); const sn = Math.sin(q.w), cs = Math.cos(q.w), n = sn * a + cs * b;
      q.w = q.w0 = (n < 0 ? Math.atan2(sn - 2 * n * a, cs - 2 * n * b) : q.w) + Math.sin(q.ph * 7 + q.bounce * 2.4) * .45; q.skip = D; q.skipTo = q.age + .3; q.d = Math.min(q.d, q.run); q.vy = 5; q.left = Math.max(q.left, 60); return true;
    }
    if (!D && !end) return true;
""")
sub("this.score(q, D, G.damage, Math.sin(q.w), Math.cos(q.w));","this.score(q, D, G.damage * (q.cut || 1), Math.sin(q.w), Math.cos(q.w));")
sub("window.GAME = { Sparks,","window.GAME = { two, rigOf, gunOf, ROOF2, MOUNT2, HEAVY_ON_TOP, get rig() { return rig; }, Sparks,")
open('/tmp/w/lab2/guns2.html','w').write(s); print(len(s))
