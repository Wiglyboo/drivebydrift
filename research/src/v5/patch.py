s=open('base.html').read()
def sub(a,b,n=1):
    global s
    assert a in s,('missing',a[:110]); s=s.replace(a,b,n) if n else s.replace(a,b)
bt=open('battle.js').read()
import re
# numbers like 2.500 inside icon paths are fine; strip nothing
# ---- config
sub("size: 1000,             // the island is this many car lengths across","size: 500,              // the island is this many car lengths across")
sub("  boost: { seconds: 4, rechargeSeconds: 14 },","""  boost: { seconds: 4 },    // a full nitro bar lasts this long. It only fills from fighting, drifting and stunts
  battle: {
    flags: 5,               // flag rounds before the Last Stand
    firstBreak: 40, breakSeconds: 60, warning: 20,       // pause before a flag; it shows on the map this many seconds early
    flagSeconds: 120, carryDistance: 620, dropRadius: 13,
    readySeconds: 15, standSeconds: 150, endSeconds: 14, // Last Stand: the storm closes in over standSeconds
    stormStart: 420, stormDamage: 9,                     // metres, health per second outside
    flagHealth: 0.15,       // extra Last Stand health per captured flag
    respawnSeconds: 10, cooldown: 4,
    fillTo: 5,              // computer drivers fill the island up to this many cars (0 = none)
    botSkill: 0.6,          // 0 = harmless, 1 = nasty
    nitroStart: 0.33, nitroGain: 1.0, dodgeWindow: 1.0,  // hit nitro this many seconds before a missile lands to dodge it
    pickupSeconds: 14, pickupGap: 85,                    // seconds until a pickup returns, metres between them
    voices: 1.0,            // loudness of the voice lines, 0 = off
    health: { Pickup: 100, Rig: 160, Brute: 130, Interceptor: 85, Scrapper: 125, Buggy: 80 },
    carrierSpeed: 0.86,     // top speed while carrying the flag
    ramDamage: 1.8, missileDamage: 38, drumDamage: 34, missileRadius: 10, missileSpeed: 66, missileTurn: 2.6,
    ghostSeconds: 5, pushRadius: 25, pushTo: 50, pushSlow: 2, mushRadius: 5, mushSeconds: 5, hookRange: 55,
    shieldSeconds: 3, jamRadius: 30, jamSeconds: 3, cloudRadius: 17, cloudSeconds: 6, drumSeconds: 40,
  },""")
sub("boostPoints: 450,       // points that refill a whole boost bar","boostPoints: 700,       // points that fill a whole nitro bar")
sub("< 260 || CAMPS.some","< 170 || CAMPS.some")
sub("made < 120 * CONFIG.world.ramps","made < 60 * CONFIG.world.ramps"); sub(re.search(r'want = \d+ \* CONFIG.world.camps',s).group(0),'want = 46 * CONFIG.world.camps')
# ---- driving
sub("""    T.boosting = !!input.boost && T.boost > 0 && input.throttle > 0;
    T.boost = clamp(T.boost + (T.boosting ? -h / CONFIG.boost.seconds : h / CONFIG.boost.rechargeSeconds), 0, 1);
    const top = (T.boosting ? C.boostSpeed : C.topSpeed) / 3.6 * surf.speed;""","""    const was = T.boosting; T.boosting = !!input.boost && T.boost > 0 && input.throttle > 0 && !on(Me, 'jam'); if (T.boosting && !was) T.boostAt = uTime.value;
    if (T.boosting && game.mode !== 'title') T.boost = Math.max(0, T.boost - h / CONFIG.boost.seconds);
    const top = (T.boosting ? C.boostSpeed : C.topSpeed) / 3.6 * surf.speed * slowed(T);""")
sub("if (vF > top) vF += (top - vF) * damp(1.1, h);","if (vF > top) vF += (top - vF) * damp(slowed(T) < 1 ? 5 : 1.1, h);")
sub("collide(T); Net.bump(T);","collide(T); ram(Me); if (Me.dead) return;")
sub("cam.shake = clamp(-vn * 0.03, 0.1, 0.6); Sound.thud(-vn / 16); landDust(4); }","if (T === truck) { cam.shake = clamp(-vn * 0.03, 0.1, 0.6); Sound.thud(-vn / 16); landDust(4); } }")
# ---- input
sub("k('KeyW', 'ArrowUp')","k('KeyW')"); sub("k('KeyS', 'ArrowDown')","k('KeyS')"); sub("k('KeyA', 'ArrowLeft')","k('KeyA')"); sub("k('KeyD', 'ArrowRight')","k('KeyD')")
sub("  if (e.code === 'Tab') BigMap","""  if (e.code === 'ArrowLeft') Battle.cycle(Me, -1); if (e.code === 'ArrowRight') Battle.cycle(Me, 1);
  if (e.code === 'ArrowUp') Battle.use(Me, 1); if (e.code === 'ArrowDown') Battle.use(Me, -1);
  if (e.code === 'Tab') BigMap""")
sub("if (e.code === 'KeyR') resetTruck();","if (e.code === 'KeyR' && !Me.dead) resetTruck();")
# ---- stunts
sub("pop(`${name}`, `+${fmt(p)}`);","if (name) pop(name, `+${fmt(p)}`);")
sub("  else if (was || G.drift)","  else if (was || G.drift)")
i=s.index("function spawn() {"); j=s.index("function newRun()"); s=s[:i]+s[j:]
i=s.index("const SPAWNS = "); j=s.index("\n",i); s=s[:i]+s[j+1:]
sub("truck.boost = 1; spawn(); showUI();","Battle.enter(); Battle.place(Me); if (Me.out) { Me.dead = true; rig.root.visible = false; } showUI();")
sub("this run: ","This run: ") if "this run: " in s else None
sub("setText($('best'), `Best ${fmt(Math.max(G.best.score, score()))}`);","")
sub("setText($('place'), placeName(T.x, T.z));","setText($('place'), placeName(T.x, T.z));")
s=s.replace("Net.friends()) {             // friends","Net.seen()) {             // friends")
sub("  c.fillStyle = '#f0653a'; for (const r of RAMPS)","  c.fillStyle = '#f0653a'; for (const r of RAMPS)")
sub("  for (const p of Net.seen()) {","  Battle.chart(c, X, Y, k);\n  for (const p of Net.seen()) {")
sub("    for (const p of Net.friends()) { const [x, y] = mapPos(p.T.x, p.T.z, S); ring","    Battle.chart(c, x => mapPos(x, 0, S)[0], z => mapPos(0, z, S)[1], S / SPAN, true);\n    for (const p of Net.seen()) { const [x, y] = mapPos(p.T.x, p.T.z, S); ring")
sub("    if (best) { this.show(false); best(); }","    if (best && Battle.canTravel()) { this.show(false); best(); }")
sub("Net.friends().length) notice(`Also here: ${Net.friends()","Net.friends().length) notice(`Also here: ${Net.friends()")
# ---- net
sub("const PROTOCOL = 3","const PROTOCOL = 4")
sub("  friends() {","""  seen() { return [...this.friends(), ...Battle.bots.values()].filter(p => p.live && !p.dead && !(on(p, 'invis') && Battle.host)); },
  friends() {""")
a=s.index("      const label = document.createElement('div');"); b=s.index("      this.players.set(id, p);",a); blk=s[a:b]
s=s[:a]+"      p = this.blank(id);\n"+s[b:]
blk=blk[blk.index("      p = {"):].replace("      p = {","    return fresh({",1).rstrip()
assert blk.endswith("} };"); blk=blk[:-1].rstrip()+");"
blk=blk.replace("label, heard:","label: this.tag(), get V() { return VEH[this.kind]; }, local: false, heard:").replace("trail: [null, null, null, null]","trail: [null, null, null, null], yawRate: 0, heaveV: 0, slide: 0, slip: 0, vy: 0, fly: 0, boost: 0, airTime: 0")
sub("  onHello(p, d) {","""  tag() {                                      // the sign over a car: name, health, three powers, speech
    const L = document.createElement('div'), el = (t, ...c) => { const e = document.createElement(t); e.append(...c); return e; }; L.append(el('i'), el('span'), el('u', el('s')), el('em', el('img'), el('img'), el('img')), el('q')); for (const m of L.querySelectorAll('img')) { m.alt = ''; m.src = icon(0); } L.lastChild.hidden = L.hidden = true; $('labels').append(L); return L;
  },
  blank(id) {
"""+blk+"""
  },
  onHello(p, d) {""")
sub("p.paint = paint; p.kind = kind;","p.paint = paint; if (p.kind !== kind) { p.kind = kind; p.max = B$.health[kind]; }")
sub("else if (kind === 'rtc' && !direct) this.onSignal(p, d);","else if (kind === 'rtc' && !direct) this.onSignal(p, d); else if (p.met && /^[amghkb]$/.test(kind)) Battle.onEvent(p, kind, d);")
sub("  tell(list, only) { const m = JSON.stringify(['x', list]);","  cast(kind, data) { if (this.players.size) this.tell(data, null, kind); },\n  tell(list, only, kind = 'x') { const m = JSON.stringify([kind, list]);")
sub("if (relay) this.post('x', list, only?.id); },","if (relay) this.post(kind, list, only?.id); },")
# state packing
a=s.index("    const T = truck, q = (v, k) => Math.round(v * k) / k, f ="); b=s.index("    let direct = null; const via",a)
s=s[:a]+"""    const d = this.state(Me); d[0] = Math.round(now); d.push(Battle.isHost() ? [...Battle.bots.values()].filter(b => b.live).map(b => { const e = this.state(b); e[0] = b.bot; return e; }) : 0);
"""+s[b:]
sub("  send() {","""  state(F) {
    const T = F.T, q = (v, k) => Math.round((v || 0) * k) / k, f = (T.grounded ? 1 : 0) | (T.braking ? 2 : 0) | (T.hand ? 4 : 0) | (T.gas ? 8 : 0) | (F.me && game.mode === 'pause' ? 16 : 0) | (T.boosting ? 32 : 0);
    return [0, q(T.x, 100), q(T.y, 100), q(T.z, 100), q(wrapPi(T.yaw), 1000), q(T.pitch, 1000), q(T.roll, 1000), q(T.vx, 100), q(T.vz, 100), q(T.steer, 50), q(T.lean, 1000), f, F.me ? score() : 0, q(wrapPi(T.flip), 1000), q(wrapPi(T.barrel), 1000), ...Battle.pack(F)];
  },
  send() {""")
sub("if (!Array.isArray(d) || d.length < 15) return;","if (!Array.isArray(d) || d.length < 18) return;")
sub("    if (!p.live && p.met) {","    if (Array.isArray(d[18])) Battle.onBots(p, d[18], d[0], direct); Battle.unpack(p, d[15], d[16], d[17]);\n    if (!p.live && p.met) {")
# update loop
sub("    for (const p of [...this.players.values()]) {\n      if (now - p.alive","    Battle.elect();\n    for (const p of [...this.players.values(), ...Battle.bots.values()]) {\n      if (p.bot >= 0 && !p.local && now - p.alive > 6000) { Battle.dropBot(p); continue; }\n      if (p.bot === undefined && now - p.alive")
sub("      if (!p.live || !p.buf.length) continue;\n","      if (!p.live) continue; const T = p.T; let y = T.y; if (!p.local) {\n      if (!p.buf.length) continue;\n")
sub("      const T = p.T, B = p.buf, t = now -","      const B = p.buf, t = now -")
sub("let x, y, z, yaw, pitch, roll, vx,","let x, z, yaw, pitch, roll, vx,")
sub("T.gas = !!(f & 8);\n","T.gas = !!(f & 8); T.boosting = !!(f & 32); }\n")
sub("      const sin = Math.sin(yaw), cos = Math.cos(yaw); T.vF = vx * sin + vz * cos; T.vL = vx * cos - vz * sin; T.speed = Math.hypot(vx, vz);","      const sin = Math.sin(T.yaw), cos = Math.cos(T.yaw); T.vF = T.vx * sin + T.vz * cos; T.vL = T.vx * cos - T.vz * sin; T.speed = Math.hypot(T.vx, T.vz);")
sub("      if (p.rig) p.rig.root.visible = near; if (!near) {","      if (p.rig) p.rig.root.visible = near && !p.dead && !on(p, 'invis'); if (!near || p.dead) {")
sub("      T.y = T.grounded ? g : Math.max(y, g);","      if (!p.local) T.y = T.grounded ? g : Math.max(y, g);")
sub("Dust.fromTruck(T, dt); Tracks.update(T); } else","if (!on(p, 'invis')) Dust.fromTruck(T, dt); Tracks.update(T); } else")
a=s.index("  bump(T) {"); b=s.index("  placeLabels() {",a); s=s[:a]+s[b:]
# labels
sub("    for (const p of this.players.values()) {\n      const T = p.T, show = p.live && game.mode === 'play' && !BigMap.open;","    Hud.labels();\n    for (const p of [...this.players.values(), ...Battle.bots.values(), Me]) {\n      const T = p.T, d = Math.hypot(T.x - truck.x, T.z - truck.z), flagged = M.c === p.id, show = p.live && game.mode === 'play' && !BigMap.open && !p.dead && (p.me ? p.lineTo > uTime.value : !on(p, 'invis') && (flagged || d < 190 || p.bot === undefined));")
sub("const w = innerWidth, h = innerHeight, d = Math.hypot(T.x - truck.x, T.z - truck.z); tmpP.set(T.x, T.y + 3.1, T.z);","const w = innerWidth, h = innerHeight; tmpP.set(T.x, T.y + (p.me || p.shownTo > uTime.value ? 7 : 3.1), T.z);")
sub("edge = behind || m > 1 || d > scene.fog.far * .8,","edge = !p.me && (behind || Math.abs(sx) > .97 || sy > .84 || sy < -.95 || d > scene.fog.far * .8), hush = edge && (flagged || p.bot >= 0),")
sub("p.label.classList.toggle('edge', edge); setText(text, p.name +","p.label.classList.toggle('edge', edge); p.label.style.opacity = hush ? 0 : 1; if (!p.me) setText(text, (flagged ? '⚑ ' : '') + p.name +")
sub("p.label.children; p.label","p.label.children; p.label")
sub('k = m > 1 ? 1 / m : 1; sx *= k;','k = edge && m > 1 ? 1 / m : 1; sx *= k;')
sub('<div id="labels" aria-hidden="true"></div>','<div id="labels" aria-hidden="true"><div id="goal" class="edge" hidden><i></i><span></span></div></div>')
sub("marker(c, x, y, far ? Math.atan2(-dx, -dy) : p.T.yaw, col, 14); if (far) {","marker(c, x, y, far ? Math.atan2(-dx, -dy) : p.T.yaw, col, p.bot === undefined ? 14 : 11); if (far && p.bot === undefined) {")
sub("$('hud').hidden = game.mode === 'title';","$('hud').hidden = game.mode === 'title'; $('hud').classList.toggle('still', game.mode === 'pause');")
# travel
sub("`${fmtD(a)} away, ${placeName(p.T.x, p.T.z)}`","`${fmtD(a)} away`")
sub("goTo(p) { if (!p || !p.live || game.mode !== 'play') return;","goTo(p) { if (!p || !p.live || game.mode !== 'play' || !Battle.canTravel()) return;")
# player list
sub("f = [...this.players.values()].filter(p => p.met).sort((a, b) => b.live - a.live || b.score - a.score);","fl = p => M.s[p.id] || 0, f = [...this.players.values(), ...Battle.bots.values()].filter(p => p.met).sort((a, b) => b.live - a.live || fl(b) - fl(a) || (a.bot ?? -1) - (b.bot ?? -1));")
sub("this.goTo(this.players.get(b.dataset.id));","this.goTo(Battle.byId(b.dataset.id));")
sub("setText(sc, p.live ? fmt(p.score) : '');","setText(sc, p.live ? '⚑ ' + fl(p) : '');")
sub("p.paused ? 'Paused' :","p.paused ? 'Paused' : p.dead ? 'Wrecked' : on(p, 'invis') ? 'Invisible' :")
sub("$('players').hidden = this.solo;","$('players').hidden = false; $('bInvite').hidden = this.solo;")
sub("setKind(k) { this.kind = k;","setKind(k) { const r = Me.hp / Me.max; this.kind = k; Me.max = B$.health[k]; Me.hp = r * Me.max;")
sub("setVehicle(k, this.paint); drawGarage();","setVehicle(k, this.paint); rig.root.visible = !Me.dead || game.mode === 'title'; drawGarage();")
sub("  leave() {","  leave() { ")
# ---- insert battle before main
sub("/* ===== 15. MAIN LOOP",bt+"\n/* ===== 16. MAIN LOOP")
sub("/* ===== 14. MULTIPLAYER","/* ===== 14. MULTIPLAYER"); s=s.replace("/* ===== 14. BATTLE","/* ===== 15. BATTLE")
sub("    15. Main loop","    15. Battle              health, power-ups, voices, flags, Last Stand, computer drivers\n    16. Main loop")
sub("a stunt and ramming playground on a breakable desert island.","a car battle with flags and power-ups on a breakable desert island.")
sub("  acc += dt; while (acc >= STEP) { stepTruck(STEP, input); acc -= STEP; }\n  poseTruck(truck, rig, dt); Dust.fromTruck(truck, dt); Net.update(dt);","""  acc += dt; while (acc >= STEP) { if (!Me.dead) stepTruck(STEP, input); acc -= STEP; }
  if (!Me.dead) { poseTruck(truck, rig, dt); Dust.fromTruck(truck, dt); } Net.update(dt); if (game.mode === 'play') Battle.update(dt); else { M.t -= dt; Fx.update(dt); }""")
sub("Dust.update(dt); Tracks.update(truck); Birds","Dust.update(dt); if (!Me.dead) Tracks.update(truck); Birds")
sub("  if (game.mode === 'play') { updateScore(dt); updateHUD(); }","  if (game.mode === 'play') { if (!Me.dead) updateScore(dt); updateHUD(); }")
sub("Sound.update(dt, game.mode === 'play');\n}","Sound.update(dt, game.mode === 'play' && !Me.dead);\n}")
sub("Smash.init();\n","Smash.init(); Battle.init();\n")
sub("window.GAME = { Net,","window.GAME = { Net, Battle, M, Me, Bot, Hud, Voice, Pick, SPOTS, POWERS, CAST, on,")
sub("$('bPause').onclick = pause;","""$('bPause').onclick = pause; [...$('slots').children].forEach((b, i) => { b.onpointerdown = e => { e.preventDefault(); if (Me.slots[i]) { Me.sel = i; Hud.t = 0; } }; }); $('tFire').onpointerdown = () => Battle.use(Me, 1); $('tBack').onpointerdown = () => Battle.use(Me, -1);""")
# ---- markup
sub('  <div id="combo">','''  <div id="match"><span id="mTitle"></span><b id="mTime"></b></div>
  <div id="combo">''')
sub('  <div id="speedo">','''  <div id="warn" hidden></div>
  <div id="mine">
    <p id="pName"></p>
    <div id="slots"><button aria-label="Power 1"><img alt=""><s></s></button><button aria-label="Power 2"><img alt=""><s></s></button><button aria-label="Power 3"><img alt=""><s></s></button></div>
    <div id="hpbar"><i id="hp"></i><span id="hpn">100</span></div>
  </div>
  <div id="dead" hidden><b id="deadA">Wrecked</b><span id="deadB"></span></div>
  <div id="speedo">''')
sub('<div id="hud" hidden>','<div id="sand"></div><div id="hurt"></div>\n\n<div id="hud" hidden>')
sub('<button id="tBoost">Boost</button>','<button id="tBoost">Nitro</button><button id="tFire">Fire</button><button id="tBack">Behind</button>')
sub('title="Boost"','title="Nitro"')
a=s.index('<p class="lead">One island'); b=s.index('</p>',a)
s=s[:a]+'<p class="lead">Capture five flags, wreck your friends, then be the last car standing. Grab power-ups, and fill your nitro with hits, dodges, drifts and stunts. Anyone who opens this link is on the same island.'+s[b:]
a=s.index('  <dl class="keys">'); b=s.index('</dl>',a)
s=s[:a]+'''  <dl class="keys">
    <dt><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dt><dd>Drive. In the air: spin</dd>
    <dt><kbd>←</kbd><kbd>→</kbd></dt><dd>Switch power-up</dd>
    <dt><kbd>Shift</kbd></dt><dd>Nitro</dd>
    <dt><kbd>↑</kbd><kbd>↓</kbd></dt><dd>Fire ahead, fire behind</dd>
    <dt><kbd>Space</kbd></dt><dd>Drift. In the air: flip</dd>
    <dt><kbd>Tab</kbd><kbd>T</kbd></dt><dd>Map, jump to a friend</dd>
    <dt><kbd>Space</kbd><kbd>A</kbd><kbd>D</kbd></dt><dd>In the air: barrel roll</dd>
    <dt><kbd>R</kbd><kbd>C</kbd></dt><dd>Reset, camera</dd>
  '''+s[b:]
sub('<dd>Gas, brake, boost. Drift also flips in the air</dd>','<dd>Gas, brake, nitro, fire. Drift also flips in the air</dd>')
sub('Click a friend or a camp to go there','Between flags, click a car or a camp to go there')
# ---- css
sub("  /* ---------- Touch controls ---------- */","""  /* ---------- Battle ---------- */
  #sand, #hurt { position: fixed; inset: 0; pointer-events: none; opacity: 0; } #sand { background: radial-gradient(ellipse at 50% 55%, rgba(214,168,108,.80), #c9985c 62%); } #hurt { background: radial-gradient(ellipse at 50% 50%, rgba(200,40,20,0) 52%, rgba(200,40,20,.75)); }
  #match { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); display: flex; align-items: center; gap: 12px; background: var(--panel); border-radius: 12px; padding: 8px 16px; font-size: 17px; font-weight: 700; white-space: nowrap; text-shadow: none; } #match b { font-size: 22px; font-weight: 800; min-width: 2.4em; text-align: right; } #match.hot { background: rgba(190,62,30,.88); }
  #combo { top: 74px; } #combo .mult { font-size: 38px; } #notices { top: 172px; } #notices div { font-size: 16px; padding: 9px 15px; }
  #mine { position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%); width: 236px; text-align: center; } #pName { font-size: 16px; font-weight: 700; margin-bottom: 7px; }
  #slots { display: flex; justify-content: center; align-items: center; gap: 10px; pointer-events: auto; } #slots button { position: relative; width: 54px; height: 54px; padding: 0; border-radius: 50%; background: rgba(44,36,48,.5); overflow: hidden; transition: transform .12s; touch-action: none; } #slots img { width: 100%; height: 100%; display: block; } #slots .sel { transform: scale(1.28); box-shadow: 0 0 0 3px var(--cream); margin: 0 7px; } #slots s { position: absolute; inset: 0; background: rgba(44,36,48,.72); transform-origin: bottom; transform: scaleY(0); }
  .still #mine, .still #match, .still #warn, .still #dead { display: none; }
  #hpbar { position: relative; height: 20px; border-radius: 10px; background: rgba(44,36,48,.6); overflow: hidden; margin-top: 14px; } #hp { display: block; height: 100%; background: #57b66b; transform-origin: left; transition: transform .15s; } #hpn { position: absolute; inset: 0; font-size: 13px; font-weight: 800; line-height: 20px; }
  #dead { position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%); text-align: center; display: grid; gap: 6px; } #dead b { font-size: clamp(44px, 8vw, 84px); font-weight: 800; font-style: italic; line-height: 1; letter-spacing: -.03em; } #dead span { font-size: 24px; font-weight: 700; }
  #warn { position: absolute; left: 50%; bottom: 190px; transform: translateX(-50%); background: #b3301f; border-radius: 10px; padding: 9px 18px; font-size: 20px; font-weight: 800; text-shadow: none; white-space: nowrap; } #warn.now { background: #ffd23e; color: var(--ink); font-size: 28px; }
  #labels div { display: grid; grid-template-columns: auto auto; justify-content: center; justify-items: center; gap: 3px 6px; } #labels u { grid-column: 1 / 3; width: 100%; min-width: 92px; height: 6px; border-radius: 3px; background: rgba(0,0,0,.45); overflow: hidden; text-decoration: none; } #labels u s { display: block; height: 100%; background: #7fdc90; transform-origin: left; }
  #labels em { grid-column: 1 / 3; display: flex; gap: 4px; align-items: center; height: 34px; } #labels img { width: 21px; height: 21px; border-radius: 50%; background: rgba(0,0,0,.3); opacity: .85; } #labels img.sel { width: 32px; height: 32px; opacity: 1; box-shadow: 0 0 0 2px var(--cream); }
  #labels q { position: absolute; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%); quotes: none; background: var(--cream); color: var(--ink); border-radius: 12px; padding: 8px 13px; font-size: 16px; font-weight: 800; animation: rise .18s ease-out; } #labels .mine { background: none; } #labels .mine > :not(q) { display: none; } #labels .edge u, #labels .edge em, #labels .edge q { display: none; } #labels .edge { display: flex; } #goal i { background: var(--cream); } #goal { z-index: 1; }

  /* ---------- Touch controls ---------- */""")
sub("  .keys.fingers { display: none; } body.touch .keys","""  #touch #tFire { right: calc(max(18px, env(safe-area-inset-right)) + 172px); bottom: 100px; width: 66px; height: 66px; background: rgba(216,65,47,.7); } #touch #tBack { right: calc(max(18px, env(safe-area-inset-right)) + 188px); bottom: 30px; width: 58px; height: 58px; font-size: 12px; background: rgba(216,65,47,.5); }
  body.touch #mine { bottom: 8px; width: 176px; } body.touch #slots button { width: 44px; height: 44px; } body.touch #hpbar { margin-top: 10px; height: 16px; } body.touch #hpn { line-height: 16px; } body.touch #pName { font-size: 13px; }
  .keys.fingers { display: none; } body.touch .keys""")
sub("  body.touch #speedo { right: auto; left: 50%; transform: translateX(-50%); width: 124px; bottom: 10px; }","  body.touch #speedo { right: auto; left: var(--pad); top: 118px; bottom: auto; width: 96px; }")
sub("body.touch #speedo .val { font-size: 36px; top: 30px; } body.touch #speedo .unit { top: 66px; font-size: 11px; }","body.touch #speedo .val { font-size: 29px; top: 22px; } body.touch #speedo .unit { top: 50px; font-size: 10px; }")
sub(" body.touch #speedo { left: var(--pad); top: 112px; bottom: auto; transform: none; }"," #match { top: 218px; font-size: 14px; } #match b { font-size: 17px; } body.touch #list { display: none; } #combo { top: 268px; } #toast { top: 345px; } #notices { top: 390px; } #pops { top: 268px; } body.touch #mine { bottom: 292px; } #warn { bottom: 410px; } #touch #tFire { right: 18px; bottom: 214px; } #touch #tBack { right: 98px; bottom: 206px; }")
open('index.html','w').write(s)
