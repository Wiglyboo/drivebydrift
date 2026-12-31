s=open('base.html').read()
def sub(a,b):
    global s
    assert a in s,('missing',a[:120]); s=s.replace(a,b,1)
def cut(a,b,new):
    global s
    assert a in s,('missing',a[:120]); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
sub("const PROTOCOL = 7","const PROTOCOL = 8")
sub("  battle: {\n","""  guns: {                   // left mouse button shoots, the wheel switches. shots = how many until it overheats
    minigun:  { shots: 100, rate: 14, cooldown: 4, damage: 1.2, range: 95, spread: .02, breaks: 1.0 },   // rate = shots per second, breaks = heaviest thing bullets can smash, tonnes
    launcher: { shots: 5, rate: 1.7, cooldown: 6, damage: 17, range: 130, speed: 85, radius: 6 },
    coolDelay: 1.2, coolSeconds: 5,                      // not firing for coolDelay seconds starts to cool a gun; a hot one needs this long
    botDamage: 0.5,         // share of the damage computer drivers do with guns
  },
  battle: {
""")
sub("flagShield: 70,","flagShield: 110,")
# ---- model
sub("  rig.root.add(rig.body); rig.root.rotation.order = 'YXZ';","  mountGuns(rig, kind, add); rig.root.add(rig.body); rig.root.rotation.order = 'YXZ';")
sub("function makeRig(kind, paint) {","""const MOUNT = { Pickup: .05, Rig: .5, Brute: -.1, Interceptor: -.42, Scrapper: -.1, Buggy: -.2, Rally: -.45, Hotrod: -.5, Hearse: .35, Camper: 1.35, Bus: 1.75 }, ROOF = {};   // where on the roof the guns stand
function mountGuns(rig, kind, add) {
  const z = MOUNT[kind]; if (!ROOF[kind]) { rig.body.updateMatrixWorld(true); const h = new THREE.Raycaster(new V3(.02, 9, z), new V3(0, -1, 0)).intersectObject(rig.body.children[0], false)[0]; ROOF[kind] = h ? h.point.y : 1.8; }
  const t = rig.turret = new THREE.Group(), k = kind === 'Bus' || kind === 'Rig' ? 1.35 : kind === 'Buggy' || kind === 'Hotrod' ? 1.05 : 1.18, R = [Math.PI / 2, 0, 0], steel = '#5b6470', dark = '#3a3438'; t.position.set(0, ROOF[kind], z); t.scale.setScalar(k); rig.turretY = ROOF[kind]; rig.turretZ = z; rig.body.add(t);
  add(new Builder().cyl(.5, .58, .14, 12, dark, { p: [0, .07, 0] }).cyl(.3, .36, .3, 10, steel, { p: [0, .26, 0] }).box(1.05, .16, .34, steel, { p: [0, .46, 0] }).box(.1, .5, .62, RUSTED, { p: [0, .68, .1] }), propMat, t);
  const a = new THREE.Group(), c = new THREE.Group(), sp = rig.barrels = new THREE.Group(); rig.arms = [a, c]; t.add(a, c);
  add(new Builder().box(.32, .36, .8, dark, { p: [.46, .56, -.12] }).cyl(.27, .27, .34, 12, '#d8a23c', { p: [.74, .5, -.2], r: [0, 0, Math.PI / 2] }).cyl(.2, .2, .22, 10, steel, { p: [.46, .56, .36], r: R }), propMat, a); sp.position.set(.46, .56, 0); a.add(sp);
  const g = new Builder(); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; g.cyl(.042, .042, 1.25, 6, '#8d929a', { p: [Math.cos(q) * .115, Math.sin(q) * .115, .98], r: R, ink: false }); } g.cyl(.18, .18, .1, 10, dark, { p: [0, 0, 1.05], r: R }).cyl(.17, .17, .1, 10, dark, { p: [0, 0, 1.5], r: R }); add(g, propMat, sp);
  const l = new Builder().box(.64, .6, 1.35, '#6d7a45', { p: [-.52, .62, .12] }).box(.7, .12, .2, dark, { p: [-.52, .62, -.5] }).box(.7, .66, .1, dark, { p: [-.52, .62, .78] }); for (const x of [-.67, -.37]) for (const y of [.48, .76]) l.cyl(.115, .115, .06, 9, '#1f1b1e', { p: [x, y, .84], r: R, ink: false }).cyl(.01, .085, .16, 8, '#d8412f', { p: [x, y, .9], r: R, ink: false }); add(l, propMat, c);
}
function makeRig(kind, paint) {""")
# ---- state
sub("guard: 0, armed: false });","guard: 0, armed: false, gun: F.gun || 0, heat: [0, 0], lock: [0, 0], firedAt: [], firing: false, trigger: null, hits: null });")
sub("Math.round(F.guard || 0)]; },","Math.round(F.guard || 0), Math.round(wrapPi(F.aimYaw || 0) * 100), (F.gun || 0) | (F.firing ? 2 : 0) | (F.lock[0] ? 4 : 0) | Math.min(127, Math.round(F.aimD || 60)) << 3]; },")
sub("unpack(p, hp, bits, s, g) {\n","unpack(p, hp, bits, s, g, aim, gun) {\n    aim = num(aim, -700, 700); gun = num(gun, 0, 1023); if (aim !== null && gun !== null) { gun |= 0; p.aimYaw = aim / 100; p.gun = gun & 1; p.firing = !!(gun & 2); p.lock = [gun & 4 ? 1 : 0, 0]; p.aimD = gun >> 3; }\n")
sub("if (Array.isArray(d[19])) Battle.onBots(p, d[19], d[0], direct); Battle.unpack(p, d[15], d[16], d[17], d[18]);","if (Array.isArray(d[21])) Battle.onBots(p, d[21], d[0], direct); Battle.unpack(p, d[15], d[16], d[17], d[18], d[19], d[20]);")
sub("d.length < 19) return;","d.length < 21) return;"); sub("/^[amghkbr]$/","/^[amghkbrfq]$/")
sub("    if (kind === 'm') { this.onMatch(p, d); return; }\n","    if (kind === 'm') { this.onMatch(p, d); return; } if (kind === 'f') { Guns.onHit(p, d); return; } if (kind === 'q') { Guns.onRocket(p, d); return; }\n")
sub("Smash.burst(s, (s.x - x) / (d || 1), (s.z - z) / (d || 1), 14); } }\n","Smash.burst(s, (s.x - x) / (d || 1), (s.z - z) / (d || 1), 14); } }\n    if (!dmg) return;\n")
sub("this.clear(); const mine","this.clear(); Guns.rockets.length = 0; const mine")
sub("if (b.local && this.isHost()) Bot.step(b, dt);","if (b.local && this.isHost()) { Bot.step(b, dt); if (!b.dead) Guns.bot(b, dt); }\n    Guns.update(dt);")
sub("if (k !== 'ram') cam.shake = Math.max(cam.shake, .4); }","if (k === 'gun') cam.shake = Math.max(cam.shake, .1); else if (k !== 'ram') cam.shake = Math.max(cam.shake, .4); }")
sub("{ Hud.hit = 1;","{ Hud.hit = k === 'gun' ? Math.max(Hud.hit, .45) : 1;")
sub("game.mode === 'play' && k !== 'ram') Stunts.add(","game.mode === 'play' && k !== 'ram' && k !== 'gun') Stunts.add(")
sub("nitro(A, k === 'ram' ? .12 : .2);","nitro(A, k === 'gun' ? .012 : k === 'rocket' ? .06 : k === 'ram' ? .12 : .2);")
# powers aim with the mouse
sub("h = T.yaw + (dir < 0 ? Math.PI : 0); for (const O of this.fighters())","h = F.me && Guns.seen ? F.aimYaw : T.yaw + (dir < 0 ? Math.PI : 0); for (const O of this.fighters())")
sub("F.cool = t + B$.cooldown; F.fx.invis = 0; this.cycle(F, 1);","F.cool = t + B$.cooldown; F.fx.invis = 0;")
cut("  cycle(F, d) {","\n","")
sub("const has = k =>","const has = k =>") if "const has = k =>" in s else None
# ---- input
sub("input.throttle = k('KeyW')","input.throttle = k('KeyW', 'ArrowUp')"); sub("input.brake = k('KeyS')","input.brake = k('KeyS', 'ArrowDown')"); sub("(k('KeyA') ||","(k('KeyA', 'ArrowLeft') ||"); sub("(k('KeyD') ||","(k('KeyD', 'ArrowRight') ||")
cut("  if (e.code === 'ArrowLeft') Battle.cycle","  if (e.code === 'Tab')","  if (/^(Digit|Numpad)[123]$/.test(e.code)) Guns.power(+e.code.slice(-1) - 1);\n  if (e.code === 'KeyQ') Guns.swap();\n")
sub("addEventListener('keyup',","""addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; Guns.mouse = [e.clientX, e.clientY]; Guns.seen = true; });
canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || game.mode !== 'play') return; if (e.button === 1) e.preventDefault(); if (e.button === 0) { Guns.mouse = [e.clientX, e.clientY]; Guns.seen = Guns.down = true; Sound.start(); try { canvas.setPointerCapture(e.pointerId); } catch {} } });
canvas.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'touch' && (n === 'pointercancel' || e.button === 0)) Guns.down = false; });
addEventListener('wheel', e => { if (game.mode !== 'play' || BigMap.open) return; const t = performance.now(), fresh = t - (Guns.wheelAt || 0) > 160; Guns.wheelAt = t; if (fresh && Math.abs(e.deltaY) > .5) Guns.swap(); }, { passive: true });   // one swipe or one notch is one switch
addEventListener('keyup',""")
sub("addEventListener('blur', () => { keys.clear(); held.clear(); });","addEventListener('blur', () => { keys.clear(); held.clear(); Guns.down = false; });")
cut("b.onpointerdown = e => { e.preventDefault(); if (Me.slots[i])","$('tBack').onpointerdown = () => Battle.use(Me, -1);","b.onpointerdown = e => { e.preventDefault(); Guns.power(i); }; }); [...$('guns').children].forEach((b, i) => { b.firstChild.src = GUN_ICON[i]; b.onpointerdown = e => { e.preventDefault(); Guns.swap(i); }; }); ")
sub("$('tBack').onpointerdown = () => Battle.use(Me, -1);","$('tBack').onpointerdown = () => Guns.swap();"); sub('id="tBack">Behind<','id="tBack">Switch<'); sub('id="tFire">Fire<','id="tFire">Shoot<')
# ---- HUD
cut('    <div id="slots">','\n','    <div id="arms"><div id="guns"><button aria-label="Minigun"><img alt=""><b></b><i></i></button><button aria-label="Missile launcher"><img alt=""><b></b><i></i></button></div><div id="slots"><button aria-label="Power 1"><img alt=""><s></s></button><button aria-label="Power 2"><img alt=""><s></s></button><button aria-label="Power 3"><img alt=""><s></s></button></div></div>')
sub('<div id="warn" hidden>','<div id="cross" hidden><i></i><b></b></div><div id="warn" hidden>')
sub("e.classList.toggle('sel', i === Me.sel && !!k);","e.classList.toggle('has', !!k);")
sub("const k = Me.slots[Me.sel]; setText($('pName'), Me.dead ? '' : on(Me, 'jam') ? 'Lights out!' : k ? POWERS[k].name : 'Drive through a pickup');","""[...$('guns').children].forEach((e, i) => { const q = G$[GUNS[i]], hot = Me.lock[i] > t; e.classList.toggle('on', i === Me.gun); e.classList.toggle('hot', hot); setText(e.children[1], hot ? (Me.lock[i] - t).toFixed(1) : String(Math.round((1 - Me.heat[i]) * q.shots))); e.children[2].style.transform = `scaleX(${(hot ? 1 - (Me.lock[i] - t) / q.cooldown : 1 - Me.heat[i]).toFixed(3)})`; });
    setText($('pName'), Me.dead ? '' : on(Me, 'jam') ? 'Lights out!' : Me.lock[Me.gun] > t ? (Me.gun ? 'Reloading' : 'Overheated') : Me.gun ? 'Missile launcher' : 'Minigun');""")
sub("  t: 0, hit: 0, beep: 0,\n","""  t: 0, hit: 0, beep: 0,
  cross() {                                    // the crosshair: ring = heat, red = on a car, flash = hit
    const show = game.mode === 'play' && Guns.seen && !BigMap.open && !Me.dead, e = $('cross'); if (e.hidden === show) { e.hidden = !show; document.body.classList.toggle('aiming', show); } if (!show) return; const t = now(), hot = Me.lock[Me.gun] > t, k = hot ? (Me.lock[Me.gun] - t) / Guns.spec.cooldown : Me.heat[Me.gun];
    e.style.transform = `translate(${Guns.mouse[0]}px, ${Guns.mouse[1]}px)`; e.style.setProperty('--k', (k * 360).toFixed(0) + 'deg'); e.className = (hot ? 'hot ' : '') + (Guns.lockOn ? 'lock ' : '') + (t - Guns.hitAt < .12 ? 'hit' : '');
  },
""")
sub("Hud.update(dt); Caster.watch();","Hud.update(dt); Caster.watch();")
sub("  Net.placeLabels(); renderer.render(scene, camera);","  Net.placeLabels(); Hud.cross(); renderer.render(scene, camera);")
sub("const k = F.slots[F.sel]; if (sl.k !== k) { sl.k = k; sl.className = k ? '' : 'none'; sl.firstChild.src = icon(k); }","const k = F.gun || 0; if (sl.k !== k) { sl.k = k; sl.className = ''; sl.firstChild.src = GUN_ICON[k]; }")
sub("name, health, loaded power, speech","name, health, chosen gun, speech")
sub("window.GAME = {","window.GAME = { Guns, G$,")
# ---- words
sub("Grab power-ups, and fill","Shoot, grab power-ups, and fill")
cut("<dt><kbd>←</kbd><kbd>→</kbd></dt>","\n","<dt><kbd>Mouse</kbd><kbd>Click</kbd></dt><dd>Aim and shoot</dd>")
cut("<dt><kbd>↑</kbd><kbd>↓</kbd></dt>","\n","<dt><kbd>Scroll</kbd><kbd>Q</kbd></dt><dd>Switch gun</dd>")
cut("    <dt><kbd>Space</kbd><kbd>A</kbd><kbd>D</kbd></dt>","\n","")
sub("<dd>Drift. In the air: flip</dd>","<dd>Drift. In the air: flip, or roll with A, D</dd>")
sub("    <dt><kbd>Tab</kbd><kbd>T</kbd></dt>","    <dt><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd></dt><dd>Use a power-up</dd>\n    <dt><kbd>Tab</kbd><kbd>T</kbd></dt>")
sub("Gas, brake, nitro, fire. Drift also flips in the air","Gas, brake, nitro, shoot (aims by itself). Tap a power-up to use it")
sub("</style>","""  #mine { width: 420px; } #arms { display: flex; justify-content: center; align-items: center; gap: 18px; } #guns { display: flex; gap: 8px; pointer-events: auto; } #guns button { position: relative; width: 74px; height: 54px; padding: 4px 6px 9px; border-radius: 12px; background: rgba(44,36,48,.5); display: flex; align-items: center; justify-content: space-between; opacity: .62; touch-action: none; overflow: hidden; }
  #guns .on { opacity: 1; background: rgba(44,36,48,.78); box-shadow: 0 0 0 3px var(--cream); } #guns img { width: 32px; height: 32px; } #guns b { font-size: 15px; font-weight: 800; font-variant-numeric: tabular-nums; min-width: 26px; text-align: right; } #guns i { position: absolute; left: 0; right: 0; bottom: 0; height: 6px; background: #ffc928; transform-origin: left; } #guns .hot { background: rgba(160,44,30,.85); } #guns .hot i { background: #ff7a5c; }
  #slots { gap: 8px; } #slots button { overflow: visible; } #slots img { border-radius: 50%; } #slots button::after { position: absolute; right: -3px; top: -5px; width: 19px; height: 19px; border-radius: 6px; background: var(--cream); color: #2c2430; font-size: 12px; font-weight: 800; line-height: 19px; opacity: .55; } #slots .has::after { opacity: 1; } #slots button:nth-child(1)::after { content: '1'; } #slots button:nth-child(2)::after { content: '2'; } #slots button:nth-child(3)::after { content: '3'; } #slots .has { box-shadow: 0 0 0 2px var(--cream); }
  #hpbar, #gbar { width: 236px; margin-left: auto; margin-right: auto; }
  body.aiming #view { cursor: none; } #cross { position: fixed; left: 0; top: 0; width: 0; height: 0; z-index: 5; pointer-events: none; } #cross i { position: absolute; left: -19px; top: -19px; width: 38px; height: 38px; border-radius: 50%; background: conic-gradient(#ff5a45 var(--k), rgba(255,245,225,.9) 0); -webkit-mask: radial-gradient(circle, transparent 14.5px, #000 15px 18px, transparent 18.5px); mask: radial-gradient(circle, transparent 14.5px, #000 15px 18px, transparent 18.5px); filter: drop-shadow(0 0 1px rgba(44,36,48,.9)); } #cross b { position: absolute; left: -3px; top: -3px; width: 6px; height: 6px; border-radius: 50%; background: var(--cream); box-shadow: 0 0 0 1.5px rgba(44,36,48,.7); }
  #cross.lock b { background: #ff4a33; } #cross.lock i { transform: scale(1.18); } #cross.hit b { box-shadow: 0 0 0 3px #fff, 0 0 0 5px #ff4a33; } #cross.hot i { animation: hot .3s infinite alternate; } @keyframes hot { to { opacity: .45; } }
  body.touch #mine { width: 250px; } body.touch #arms { gap: 8px; } body.touch #guns { gap: 5px; } body.touch #guns button { width: 46px; height: 40px; padding: 2px 4px 7px; } body.touch #guns img { display: none; } body.touch #guns b { width: 100%; text-align: center; font-size: 14px; } body.touch #slots { gap: 6px; } body.touch #slots button { width: 40px; height: 40px; } body.touch #slots button::after { display: none; } body.touch #hpbar, body.touch #gbar { width: 176px; }
</style>""")
g=open('guns.js').read()
sub("const Hud = {", g+"\nconst Hud = {")
sub('(min-height: 481px) and (max-height: 790px)','(min-height: 481px) and (max-height: 900px)')
open('index.html','w').write(s)
