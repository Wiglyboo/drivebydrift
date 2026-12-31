import re
s=open('base.html').read()
def sub(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:110])
    s=s.replace(a,b)
def cut(a,z,b,keep=True):
    """replace from a up to z (z kept)"""
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); i=s.index(a); j=s.index(z,i+len(a)); s=s[:i]+b+s[j if keep else j+len(z):]
def line(p,b):
    global s
    L=s.split('\n'); k=[i for i,l in enumerate(L) if l.startswith(p)]
    assert len(k)==1,(len(k),p[:90]); L[k[0]:k[0]+1]=[b] if b is not None else []; s='\n'.join(L)

# ---------- commentator out ----------
i=s.index('const CUES = '); j=s.index('/* ---- fighters: you, the other players'); print('caster block', j-i)
k=s.rfind('/*',0,i); k=max(k, s.rfind('\n};\n',0,i)+4); print(repr(s[k:i][:300]))
s=s[:k]+s[j:]
def uncast():
    global s
    while 'Caster.say(' in s:
        a=s.index('Caster.say('); q=a+10; d=0; st=None
        while True:
            c=s[q]
            if st:
                if c==st: st=None
            elif c in "'\"`": st=c
            elif c=='(': d+=1
            elif c==')':
                d-=1
                if d==0: break
            q+=1
        q+=1
        if s[q]==';': q+=1
        s=s[:a]+'{}'+s[q:]

# ---------- config ----------
cut("    flags: 5,               // flag rounds","    respawnSeconds: 10,","""    zones: 5,               // zones in a match
    startSeconds: 8,        // countdown on the starting grid
    raceSeconds: 40, fightSeconds: 80, endSeconds: 16,   // time to reach a zone, time to fight in it, final standings
    zoneRadius: 80, zoneNear: 420, zoneFar: 640,         // metres; the next zone lies this far from the last one
    arrive: [100, 60, 40, 25, 15],                       // points for the 1st, 2nd, 3rd... car in the zone
    killZone: 50, killRoad: 20,                          // points for wrecking a car: in the zone, on the way there
    drain: 2,               // points lost per second outside the zone
    outGrace: 1.5, spawnGrace: 12,                       // seconds before that starts: after sliding out, after coming back from a wreck
""")
line("    carrierSpeed: 0.84,",None); line("    commentator: 0,",None)
line("  guns: {  ","  guns: {                   // left mouse button: minigun, right button: missiles. shots = how many until it overheats")
sub("const PROTOCOL = 8","const PROTOCOL = 9")
sub("DUNE & TIDE - a car battle with flags and power-ups on a breakable desert island.","DUNE & TIDE - race to five zones and fight in them, on a breakable desert island.")
sub("health, power-ups, commentator, flags, Last Stand, computer drivers","health, power-ups, zones, spectating, computer drivers")
sub("   Flags, health, power-ups, computer drivers.","   Zones, health, power-ups, computer drivers.")

# ---------- page ----------
cut('  <p class="lead">Hold the flag','</p>','  <p class="lead">Race to the marked zone, then wreck everyone in it. Five zones, two minutes each. Being first pays most, wrecks pay every time, and staying outside costs you points. Anyone who opens this link is on the same island.')
sub("<dt><kbd>Mouse</kbd><kbd>Click</kbd></dt><dd>Aim and shoot</dd>","<dt><kbd>Left click</kbd></dt><dd>Minigun. The mouse aims</dd>\n    <dt><kbd>Right click</kbd></dt><dd>Missiles</dd>")
sub("    <dt><kbd>Scroll</kbd><kbd>Q</kbd></dt><dd>Switch gun</dd>\n","")
sub("<dt><kbd>Tab</kbd><kbd>T</kbd></dt><dd>Map, jump to a friend</dd>\n","<dt><kbd>Tab</kbd></dt><dd>Map</dd>")
sub("Gas, brake, nitro, shoot (aims by itself)","Gas, brake, nitro, guns (they aim by themselves)")
sub('<button id="tFire">Shoot</button><button id="tBack">Switch</button>','<button id="tFire">Gun</button><button id="tBack">Missile</button>')
sub("<p>Between flags, click a car or a camp to go there</p>","<p>The orange circle is the zone</p>")
sub('<button aria-label="Minigun"><img alt=""><b></b><i></i></button><button aria-label="Missile launcher"><img alt=""><b></b><i></i></button>','<div title="Minigun, left click"><img alt=""><b></b><i></i></div><div title="Missiles, right click"><img alt=""><b></b><i></i></div>')
s=s.replace('#guns button','#guns div')
sub("#guns { display: flex; gap: 8px; pointer-events: auto; }","#guns { display: flex; gap: 8px; }")
sub('    <div id="gbar" hidden><em id="gd"></em><span id="gdn"></span></div><div id="hpbar">','    <div id="hpbar">')
sub('<div id="warn" hidden></div><div id="say"></div>','<div id="warn" hidden></div><div id="board" hidden><b></b><ol></ol></div>')
sub('<button class="alt cast"></button>','')
s=re.sub(r"  #gd \{.*?\}\n","\n",s); 
sub('</style>','''  #guns div { opacity: .85; overflow: visible; } #guns div::after { position: absolute; left: 50%; top: -11px; transform: translateX(-50%); padding: 1px 7px; border-radius: 6px; background: var(--cream); color: #2c2430; font-size: 11px; font-weight: 800; line-height: 15px; white-space: nowrap; text-shadow: none; } #guns div:first-child::after { content: 'Left'; } #guns div:last-child::after { content: 'Right'; } body.touch #guns div::after { display: none; } #guns i { border-radius: 0 0 12px 12px; }
  #dead.tv { top: auto; bottom: 34px; transform: translateX(-50%); background: var(--panel); border-radius: 14px; padding: 12px 26px 14px; gap: 3px; text-shadow: none; white-space: nowrap; } #dead.tv b { font-size: 26px; font-style: normal; letter-spacing: 0; line-height: 1.2; } #dead.tv span { font-size: 15px; font-weight: 600; } body.touch #dead.tv { bottom: 12px; padding: 7px 16px 9px; } body.touch #dead.tv b { font-size: 18px; } body.touch #dead.tv span { font-size: 13px; }
  body.over #notices, body.over #toast, body.over #combo, body.over #pops { visibility: hidden; } body.dead #touch, body.over #touch { display: none !important; }
  #match.lose { background: #b3301f; } #score.lose { color: #ff8a72; }
  #board { position: absolute; left: 50%; top: 46%; transform: translate(-50%, -50%); width: min(440px, 86vw); background: rgba(44,36,48,.9); border-radius: 18px; padding: 22px 26px; text-shadow: none; } #board > b { display: block; font-size: 30px; font-weight: 800; line-height: 1.15; margin-bottom: 14px; } #board ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; } #board li { display: grid; grid-template-columns: 40px 14px 1fr auto; gap: 8px; align-items: center; padding: 6px 10px; border-radius: 9px; font-size: 17px; font-weight: 600; } #board li.me { background: rgba(255,245,225,.16); } #board i { width: 12px; height: 12px; border-radius: 50%; } #board em { font-style: normal; font-weight: 800; font-variant-numeric: tabular-nums; } .still #board { display: none; } @media (max-height: 480px) { #board { padding: 10px 16px; } #board > b { font-size: 20px; margin-bottom: 6px; } #board li { padding: 2px 8px; font-size: 14px; } #board ol { gap: 1px; } }
</style>''')

# ---------- small places that knew about the flag ----------
sub("return T.fighter && M.c === T.fighter.id ? 0 : T.mom * H * CONFIG.truck.momentum / 3.6;   // the flag costs you your momentum","return T.mom * H * CONFIG.truck.momentum / 3.6;")
sub(" * (F.inMush ? .38 : 1) * (M.c === F.id ? B$.carrierSpeed : 1) : 1;"," * (F.inMush ? .38 : 1) : 1;")
sub("flagged = M.c === p.id, show = p.live","show = M.ph !== 'end' && p.live"); sub("(flagged || d < 190 || p.bot === undefined)","(d < 190 || p.bot === undefined)"); sub("hush = edge && (flagged || p.bot >= 0)","hush = edge && p.bot >= 0"); sub("(flagged ? '⚑ ' : '') + p.name","p.name")
sub("wake: 0, out: false, lay: 0, guard: 0, armed: false, gun: F.gun || 0, heat: [0, 0], lock: [0, 0], firedAt: [], firing: false,","wake: 0, lay: 0, gun: F.gun || 0, heat: [0, 0], lock: [0, 0], next: [0, 0], shot: [0, 0], firedAt: [], firing: false,")
# points on the screen are match points; stunts fill the nitro and have their own record
sub("if (name) pop(name, `+${fmt(p)}`);","if (name) pop(name, '');")
sub("setText($('score'), fmt(score())); ","setText($('score'), fmt(Battle.points(Me.id))); ")
sub("toast('New personal best')","toast('New stunt record')")
sub("`This run: ${fmt(score())} points, ${game.smashed} things smashed. Best run: ${fmt(game.best.score)}. Best combo: ${fmt(game.best.chain)}.`","`${fmt(Battle.points(Me.id))} points, ${ord(Battle.rank(Me.id))} place. Stunt score ${fmt(score())}, best ${fmt(game.best.score)}. ${game.smashed} things smashed.`")
sub("`Your best run: ${fmt(game.best.score)} points. Best combo: ${fmt(game.best.chain)}`","`Your best stunt score: ${fmt(game.best.score)}`")
sub("Battle.enter(); Battle.place(Me); if (Me.out) { Me.dead = true; rig.root.visible = false; } showUI();","Battle.enter(); showUI();")
# no jumping around: it would spoil the race
line("  goTo(p) {",None); line("  joinNearest() {",None); line("  if (e.code === 'KeyT') Net.joinNearest();",None); line("  if (e.code === 'KeyQ') Guns.swap();","  if (Me.dead && /^(KeyA|ArrowLeft)$/.test(e.code)) Battle.follow(-1); if (Me.dead && /^(KeyD|ArrowRight)$/.test(e.code)) Battle.follow(1);")
sub("b.title = 'Jump to this driver'; b.onclick = () => { this.goTo(Battle.byId(b.dataset.id)); b.blur(); };","b.onclick = () => { Battle.follow(0, b.dataset.id); b.blur(); };")
sub("  // --- joining friends ---\n",""); cut("  click(e) {\n    const r = $('island')","\n};\n\n/* The garage","",True); s=s.replace("$('island').onclick = e => BigMap.click(e);","")
s=s.replace("Tab, or tap the minimap. Click a friend or a camp to go there","Tab, or tap the minimap")
i=s.index("function arrive(t) {"); j=s.index("const BigMap = {"); s=s[:i]+s[j:]
sub("fl = p => M.s[p.id] || 0, f = ","fl = p => Battle.points(p.id), f = "); sub("p.live ? '⚑ ' + fl(p) : ''","p.live ? String(fl(p)) : ''")
sub(": a < 25 ? 'Beside you' : `${fmtD(a)} away`",": Battle.inZone(p) ? 'In the zone' : a < 25 ? 'Beside you' : `${fmtD(a)} away`")

# ---------- mouse: left = minigun, right = missiles ----------
line("addEventListener('pointermove', e => { if (e.pointerType === 'touch') return;","""const trigger = e => { if (Guns.grab) Guns.down = [!!(e.buttons & 1) && !Guns.ctrl, !!(e.buttons & 2) || !!(e.buttons & 1) && Guns.ctrl]; };   // both buttons can be held at once. Control + click counts as a right click
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; Guns.mouse = [e.clientX, e.clientY]; Guns.seen = true; if (game.mode === 'play') Guns.live = true; trigger(e); });""")
line("canvas.addEventListener('pointerdown', e =>","canvas.addEventListener('pointerdown', e => { if (game.mode !== 'play') return; if (Me.dead) { Battle.follow(e.button === 2 ? -1 : 1); return; } if (e.pointerType === 'touch') return; if (e.button === 1) e.preventDefault(); Guns.mouse = [e.clientX, e.clientY]; Guns.seen = Guns.grab = true; Guns.ctrl = e.ctrlKey && e.button === 0; trigger(e); Sound.start(); try { canvas.setPointerCapture(e.pointerId); } catch {} });")
line("for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e =>","for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'touch') { Guns.down = [false, false]; Guns.grab = false; } });")
line("addEventListener('wheel',",None)
sub("addEventListener('blur', () => { keys.clear(); held.clear(); Guns.down = false; });","addEventListener('blur', () => { keys.clear(); held.clear(); Guns.down = [false, false]; Guns.grab = false; });")
sub("&& !BigMap.open && !Me.dead, mx = free","&& !BigMap.open && (!Me.dead || Battle.watching), mx = free")
sub(" b.onpointerdown = e => { e.preventDefault(); Guns.swap(i); };",""); sub(" $('tBack').onpointerdown = () => Guns.swap();","")
sub("mouse: [0, 0], seen: false, down: false,","mouse: [0, 0], seen: false, down: [false, false], grab: false, ctrl: false,")
line("  get spec() { return G$",None); line("  swap(i) {",None)
s=s.replace("this.lead(Me, O)","[O.T.x, O.T.z]"); s=s.replace("this.point(Me, ...[O.T.x, O.T.z])","this.point(Me, O.T.x, O.T.z)")
sub("  lead(F, O) { const g = G$[GUNS[F.gun]]; if (!F.gun) return [O.T.x, O.T.z];","  lead(F, O, i) { const g = G$[GUNS[i]]; if (!i) return [O.T.x, O.T.z];   // where to aim a slow missile at a moving car\n   ")
i=s.index("    const t = now(), g = G$[GUNS[F.gun]], me = F.me; F.shot"); j=s.index("    const R = me ? rig : F.rig; if (!R || !R.turret) return;")
s=s[:i]+"""    const t = now(), me = F.me, decay = Math.exp(-14 * dt); F.shot[0] *= decay; F.shot[1] *= decay;
    if (F.local) {
      const live = !F.dead && !on(F, 'jam') && M.ph !== 'end' && !Battle.held();
      for (let i = 0; i < 2; i++) {            // the two guns heat up and cool down on their own
        const g = G$[GUNS[i]], want = me ? (this.down[i] || held.has(i ? 'tBack' : 'tFire')) && !BigMap.open && game.mode === 'play' : F.trigger && F.gun === i;
        if (F.lock[i]) { if (F.lock[i] <= t) { F.lock[i] = 0; F.heat[i] = 0; if (me) { Sound.blip('triangle', 500, 900, .12, .15); Hud.t = 0; } } } else if (t - (F.firedAt[i] ?? -9) > G$.coolDelay) F.heat[i] = Math.max(0, F.heat[i] - dt / G$.coolSeconds);
        const fire = !!want && live && !F.lock[i]; if (!i) F.firing = fire;
        if (fire) {
          F.gun = i; if (F.next[i] < t - dt * 2) F.next[i] = t;
          for (let n = 0; n < 4 && F.next[i] <= t && !F.lock[i]; n++) { F.next[i] += 1 / g.rate; F.firedAt[i] = t; F.fx.safe = 0; F.fx.invis = 0; i ? this.launch(F) : this.bullet(F, true); if ((F.heat[i] += 1 / g.shots) > .9999) { F.heat[i] = 1; F.lock[i] = t + g.cooldown; if (!i) F.firing = false; if (me) { toast(i ? 'Reloading missiles' : 'Minigun overheated'); Sound.blip('sawtooth', 420, 90, .5, .14); } } }
        } else if (me && want && F.lock[i] && !(this.clicked > t)) { this.clicked = t + .3; Sound.blip('square', 170, 120, .05, .08); }
      }
      if (F.hits && t > (F.flushAt || 0)) { F.flushAt = t + .28; for (const id in F.hits) this.damage(F, this_(id), F.hits[id], 0); F.hits = null; }
    } else if (F.firing && !F.dead) { F.next[0] = Math.max(F.next[0], t - .1); while (F.next[0] <= t) { F.next[0] += 1 / G$.minigun.rate; this.bullet(F, false); } }
"""+s[j:]
sub("F.firing && !F.gun ? 34 : 0","F.firing ? 34 : 0"); sub("-.12 * (F.gun ? 0 : F.shot)","-.12 * F.shot[0]"); sub("-.45 * (F.gun ? F.shot : 0)","-.45 * F.shot[1]"); sub("if (!F.gun && F.heat[0] > .75","if (F.heat[0] > .75")
sub("if (!real && !near) return; F.shot = 1;","if (!real && !near) return; F.shot[0] = 1;"); sub("g.scale.setScalar(.8); F.shot = 1;","g.scale.setScalar(.8); F.shot[1] = 1;")
sub("  launch(F) { const m = this.muzzle(F, 1), q = v => Math.round(v * 100) / 100, e = [F.id, ...m.map(q), q(F.aimYaw),","  launch(F) { const m = this.muzzle(F, 1), q = v => Math.round(v * 100) / 100, L = F.me && this.lockOn && this.lead(F, this.lockOn, 1), e = [F.id, ...m.map(q), q(L ? Math.atan2(L[0] - m[0], L[1] - m[2]) : F.aimYaw),")
sub("this.lead(b, O), w =","this.lead(b, O, b.gun), w =")
sub(" * (O.id === M.c ? .5 : 1), O])",", O])"); sub("short bursts at whoever is near, the flag carrier first","short bursts at whoever is near")
sub("p.lock = [gun & 4 ? 1 : 0, 0];","p.lock = [gun & 4 ? 1 : 0, 0];")

# ---------- the match ----------
i=s.index("/* ---- the match ---- */"); j=s.index("const Battle = {"); s=s[:i]+open('zones.js').read()+s[j:]
sub("bots: new Map(), host: '', heard: -1e9, sent: 0, eid: 0, missiles: [], drums: [], clouds: [], patches: [], noTake: {}, stats: { wrecks: 0 },","bots: new Map(), host: '', heard: -1e9, sent: 0, eid: 0, missiles: [], drums: [], clouds: [], patches: [], past: [], stats: { wrecks: 0 }, watching: '',")
i=s.index("    const pole = new Builder().cyl(.09"); j=s.index("    this.patchG = []; for (let i = 0; i < 70"); s=s[:i]+"""    this.beam = new THREE.Mesh(G_WALL, flash('#ff9a3e', { opacity: .4, blending: THREE.AdditiveBlending, fog: false })); this.beam.scale.set(3, 420, 3); this.beam.frustumCulled = false;
    // the edge of the zone: a glowing fence that follows the ground, with flags on poles
    const n = this.wallN = 180, uv = new Float32Array(n * 4 + 4), ix = [], g = new THREE.BufferGeometry(); for (let i = 0; i <= n; i++) { uv.set([i / n, 0, i / n, 1], i * 4); if (i < n) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6 + 6), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.wall = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: uTime, c: { value: new THREE.Color('#ff7a2e') } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float t; uniform vec3 c; void main(){ float a = fract(v.x * 60. + abs(v.y - .45) * .8 - t * .35), k = step(.5, a), low = 1. - smoothstep(.0, .16, v.y); gl_FragColor = vec4(mix(c, vec3(1., .93, .75), k * .45 + low * .4), (.2 + k * .28) * (1. - smoothstep(.25, 1., v.y)) + low * .6); }' })); this.wall.frustumCulled = false; this.wall.renderOrder = 4;
    const pole = new Builder().cyl(.13, .18, 8, 7, '#6b5140', { p: [0, 3, 0] }).box(.1, 1.7, 2.9, '#f0653a', { p: [0, 5.9, 1.5] }).box(.12, .45, 2.9, '#fff5e1', { p: [0, 5.9, 1.5] }), pg = pole.build(), ph = pole.hull(); this.poles = new THREE.Group(); for (let i = 0; i < 12; i++) { const p = new THREE.Group(), ink = new THREE.Mesh(ph, inkMat); ink.name = 'ink'; p.add(new THREE.Mesh(pg, propMat), ink); p.children[0].castShadow = true; this.poles.add(p); }
    for (const o of [this.beam, this.wall, this.poles]) { o.visible = false; scene.add(o); }
"""+s[j:]
sub(" if (M.c === b.id) this.freeFlag(b.T); },"," },")
sub(" if (M.ph === 'stand' && this.bots.size <= want) return;","")
i=s.index("  spawnPoint(F) {"); j=s.index("  place(F, at = "); s=s[:i]+"""  spawnPoint(F) {                              // on a trail near the zone, away from other cars. Whoever has not reached the zone yet starts again about as far from it as they were
    let best = null, bd = -1e9; const L = this.fighters().filter(o => o !== F && !o.dead), Z = M.f, was = F.fell, close = B$.zoneRadius + 90, want = Z && was && !M.r[F.id] ? Math.max(close, Math.hypot(was[0] - Z[0], was[1] - Z[1])) : Z && !was && M.ph === 'race' ? 330 : close;
    for (let i = 0; i < 90; i++) { const R = ROADS[Math.floor(Math.random() * ROADS.length)], j = Math.floor(Math.random() * (R.pts.length - 1)), p = R.pts[j], q = R.pts[j + 1]; if (inland(p.x, p.z) < 60) continue; const near = Math.min(120, ...L.map(o => Math.hypot(o.T.x - p.x, o.T.z - p.z))), far = Z ? Math.hypot(Z[0] - p.x, Z[1] - p.z) : want, d = near * .5 - Math.abs(far - want) - (far < close - 20 ? 200 : 0) - (was && !M.r[F.id] ? Math.hypot(was[0] - p.x, was[1] - p.z) * .3 : 0); if (d > bd) { bd = d; const w = Math.atan2(q.x - p.x, q.z - p.z); best = [p.x, p.z, Z && (Z[0] - p.x) * Math.sin(w) + (Z[1] - p.z) * Math.cos(w) < 0 ? w + Math.PI : w]; } }
    return best || [0, 60, Math.PI];
  },
  grid(F) {                                    // rows of three behind the start line
    if (!M.d) return this.spawnPoint(F); let i = M.a.indexOf(F.id); if (i < 0) { i = M.a.length; M.a.push(F.id); } const [x, z, w] = M.d, side = (i % 3 - 1) * 6, back = Math.floor(i / 3) * 10, sn = Math.sin(w), cs = Math.cos(w); return [x - sn * back + cs * side, z - cs * back - sn * side, w];
  },
"""+s[j:]
sub("  place(F, at = this.spawnPoint(F)) {","  place(F, at = M.ph === 'start' ? this.grid(F) : this.spawnPoint(F)) {")
sub("F.dead = false; F.fx.safe = now() + 2.5;","F.dead = false; F.fx.safe = now() + 2.5; F.fell = null; if (F.me) this.watching = '';")
line("  revive(F, at) {","  revive(F, at) { fresh(F); F.T.boost = B$.nitroStart; this.place(F, at); if (F.me) Hud.t = 0; },")
line("  enter() {","""  enter() {                                    // you press Start driving or New run. With nobody else around that is a new match
    truck.boost = B$.nitroStart; this.stats.wrecks = 0; Me.fell = null; if (Net.friends().length) { this.revive(Me); if (M.ph !== 'end') toast(M.ph === 'start' ? 'Get ready' : `Race to zone ${M.i + 1}`); } else this.begin();
  },""")
i=s.index("  tell() { this.sent = performance.now();"); j=s.index("  clear() { this.missiles.length"); s=s[:i]+"""  tell() { this.sent = performance.now(); const p = {}; for (const id in M.s) p[id] = Math.round(M.s[id] * 10) / 10; Net.cast('m', { n: M.n, ph: M.ph, t: Math.round(M.t * 10) / 10, i: M.i, f: M.f, d: M.d, s: p, r: M.r, a: M.a, w: M.w, b: M.b }); },
  phase(ph, t) { const was = M.ph; M.ph = ph; M.t = t; this.changed(was); this.tell(); },
  begin() {                                    // a new match: a clear straight for the grid, then the first zone
    const L = []; for (const R of ROADS) for (let i = 2; i + 1 < R.pts.length; i++) { const p = R.pts[i], q = R.pts[i + 1]; if (inland(p.x, p.z) > 110 && !campAt(p.x, p.z, 25) && !RAMPS.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 40)) L.push([p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z)]); }
    let top = -1; for (let i = 0; i < 40 && top < .93; i++) {   // the straight should point at the zone
      const d = [...L[Math.floor(Math.random() * L.length)] || [0, 60, 0]]; this.past = []; const f = this.pickZone(d), l = Math.hypot(f[0] - d[0], f[1] - d[1]) || 1, a = ((f[0] - d[0]) * Math.sin(d[2]) + (f[1] - d[1]) * Math.cos(d[2])) / l; if (Math.abs(a) <= top) continue;
      top = Math.abs(a); if (a < 0) d[2] = wrapPi(d[2] + Math.PI); M.f = f; M.d = d.map(v => Math.round(v * 100) / 100);
    }
    this.past = [M.f];
    M.n++; M.i = 0; M.s = {}; M.r = {}; M.w = ''; M.a = this.fighters().map(F => [Math.random(), F.id]).sort((a, b) => a[0] - b[0]).map(q => q[1]); this.phase('start', B$.startSeconds);
  },
  pickZone([x, z]) {                           // well inside the island, a fair drive from the last place, and not where a zone has been
    let best = null, bs = 1e9; for (const R of ROADS) for (const p of R.pts) { if (inland(p.x, p.z) < B$.zoneRadius + 35) continue; const d = Math.hypot(p.x - x, p.z - z), s = Math.max(0, B$.zoneNear - d, d - B$.zoneFar) + (this.past.some(q => Math.hypot(q[0] - p.x, q[1] - p.z) < B$.zoneRadius * 2) ? 150 : 0) + Math.random() * 60; if (s < bs) { bs = s; best = p; } }
    best ||= { x: 0, z: 0 }; const f = [Math.round(best.x), Math.round(best.z)]; this.past.push(f); return f;
  },
  add(F, n) { M.s[F.id] = Math.max(0, (M.s[F.id] || 0) + n); },
  run(dt) {
    M.t -= dt; if (!M.f) { this.begin(); return; }
    if (M.ph === 'race' || M.ph === 'fight') for (const F of this.fighters()) {
      if (this.inZone(F) && !M.r[F.id]) { const n = M.ph === 'race' ? Object.values(M.r).filter(p => p < LATE).length + 1 : LATE; M.r[F.id] = n; if (n < LATE) this.add(F, this.prize(n)); this.arrived(F.id, n); this.tell(); }
      if (F.losing) this.add(F, -B$.drain * dt);
    }
    if (M.t <= 0) {
      if (M.ph === 'start') this.phase('race', B$.raceSeconds); else if (M.ph === 'race') this.phase('fight', B$.fightSeconds); else if (M.ph === 'end') this.begin();
      else if (M.i + 1 >= B$.zones) { M.w = this.table()[0]?.id || ''; this.phase('end', B$.endSeconds); } else { M.i++; M.r = {}; M.f = this.pickZone(M.f); this.phase('race', B$.raceSeconds); }
    }
    this.crew(); if (performance.now() - this.sent > 1000) this.tell();
  },
  // --- zones and points ---
  held() { return game.mode === 'play' && M.ph === 'start' && M.t > 0; },   // everyone waits on the grid
  prize(n) { return B$.arrive[Math.min(n, B$.arrive.length) - 1]; },
  points(id) { return Math.floor(M.s[id] || 0); },
  table() { return this.fighters().sort((a, b) => (M.s[b.id] || 0) - (M.s[a.id] || 0)); },
  rank(id) { return this.fighters().filter(F => F.id !== id && this.points(F.id) > this.points(id)).length + 1; },
  toZone(T) { return M.f ? Math.hypot(T.x - M.f[0], T.z - M.f[1]) - B$.zoneRadius : 1e9; },   // metres to its edge, negative inside
  inZone(F) { return (M.ph === 'race' || M.ph === 'fight') && !F.dead && !F.paused && this.toZone(F.T) < 0; },
  track(F, t) {                                // is this car losing points right now? Every browser works it out, the host takes the points
    if (F.dead) { F.wasDead = true; F.losing = false; return; } if (F.wasDead) { F.wasDead = false; F.graceTo = t + B$.spawnGrace; }
    if (this.inZone(F)) F.graceTo = t + B$.outGrace; F.losing = !F.paused && this.toZone(F.T) >= 0 && (M.ph === 'fight' || (M.ph === 'race' && !!M.r[F.id])) && t > (F.graceTo || 0);
  },
  arrived(id, n) {                             // runs in every browser
    const F = this.byId(id); if (!F) return; Hud.t = 0; Fx.ring(F.T.x, F.T.y, F.T.z, 16, '#ff9a3e', .7); if (F.local && n < LATE) nitro(F, .25);
    if (F === Me) { if (game.mode !== 'play') return; if (n < LATE) pop(`${ord(n)} in the zone`, '+' + this.prize(n)); toast(n === 1 ? 'You’re first! Wreck whoever comes' : 'You’re in. Wreck them'); Sound.chime(n === 1 ? 5 : 3); } else if (n === 1) notice(`${F.name} got there first`, PAINTS[F.paint]);
  },
  changed(was) {                               // runs in every browser when the match moves on
    Hud.t = 0; const playing = game.mode === 'play', w = this.table()[0], lead = w && this.points(w.id) > 0 ? `${w === Me ? 'You lead' : w.name + ' leads'} with ${this.points(w.id)} points` : '';
    if (M.ph === 'start') { this.clear(); Guns.rockets.length = 0; for (const F of [...this.bots.values(), Me]) if (F.local && F.live) { F.wasDead = false; F.graceTo = 0; this.revive(F); } if (playing) { this.stats.wrecks = 0; toast('Get ready to race'); } }
    if (M.ph === 'race') { if (was === 'fight' && lead) notice(lead, PAINTS[w.paint]); if (playing) toast(was === 'start' ? 'Go!' : `Zone ${M.i + 1} is marked. Get there first`); Sound.chime(was === 'start' ? 5 : 4); }
    if (M.ph === 'fight') { if (playing) toast(this.inZone(Me) ? 'Race over. Wreck them all' : 'Too late for the bonus. Get in the zone'); Sound.chime(2); }
    if (M.ph === 'end') { if (BigMap.open) BigMap.show(false); Sound.chime(M.w === Me.id ? 5 : 3); }
  },
"""+s[j:]
i=s.index("  radius() { return !B$.stormStart"); j=s.index("  // --- ramming. The car that drives"); s=s[:i]+s[j:]
sub("F.paused || !F.live || on(F, 'safe') || M.ph === 'end') return; if (k !== 'ram' && k !== 'storm' && on(F, 'shield')) return;","F.paused || !F.live || on(F, 'safe') || M.ph === 'end' || this.held()) return; if (k !== 'ram' && on(F, 'shield')) return;")
line("    if (M.c === F.id && M.ph === 'flag' && k !== 'storm')",None)
line("    drop = false; F.hp -= dmg;","    F.hp -= dmg; if (by) F.lastBy = by; const e = [F.id, by || '', k, Math.round(dmg)]; Net.cast('h', e); this.onHit(...e); if (F.hp <= 0) this.wreck(F, by || F.lastBy || '');")
sub("  hurt(F, dmg, by, k, drop) {","  hurt(F, dmg, by, k) {"); s=s.replace(", by, 'blast', true)",", by, 'blast')").replace("F.id, 'push', true)","F.id, 'push')")
sub("  onHit(v, by, k, dmg, drop) {","  onHit(v, by, k, dmg) {"); sub(" if (drop && this.isHost() && M.c === v) this.freeFlag(V.T);",""); sub(", num(d[3], 0, 200) ?? 0, !!d[4]);",", num(d[3], 0, 200) ?? 0);")
i=s.index("  wreck(F, by) {"); j=s.index("  fling(F, dx, dz, v, up) {"); s=s[:i]+"""  wreck(F, by) { F.hp = 0; F.dead = true; F.deadAt = now(); F.wake = now() + B$.respawnSeconds; F.slots = [0, 0, 0]; F.fx = { ...VOID }; F.fell = [F.T.x, F.T.z]; Net.cast('k', [F.id, by]); this.onWreck(F.id, by); },
  onWreck(v, by) {                             // runs in every browser; the host gives the points
    const V = this.byId(v), A = by && by !== v && this.byId(by); if (!V) return; const Z = o => this.toZone(o.T) < 0, pay = !A || M.ph === 'end' || M.ph === 'start' ? 0 : Z(V) || Z(A) ? B$.killZone : B$.killRoad; V.dead = true; if (pay && this.isHost()) { this.add(A, pay); this.tell(); }
    Fx.boom(V.T.x, V.T.y, V.T.z, 7); const nm = F => F === Me ? 'You' : F.name; notice(A ? `${nm(A)} wrecked ${V === Me ? 'you' : V.name}` : `${nm(V)} ${V === Me ? 'are' : 'is'} wrecked`, V === Me ? '#d8412f' : PAINTS[(A || V).paint]);
    if (A === Me && game.mode === 'play') { this.stats.wrecks++; Stunts.add('', 150, 1); pop(`Wrecked ${V.name}`, pay ? '+' + pay : ''); Sound.chime(3); } if (A && A.local) nitro(A, .4);
    if (V.rig) V.rig.root.visible = false; if (V === Me) { Me.killer = A ? A.id : ''; this.watching = ''; keys.clear(); held.clear(); Guns.down = [false, false]; Guns.grab = false; truck.vx = truck.vz = truck.speed = truck.vF = 0; if (BigMap.open) BigMap.show(false); } Hud.t = 0;
  },
"""+s[j:]
sub(" if (k === GHOST && M.c === F.id) return no('You can’t hide with the flag');",""); sub("if (F.dead || M.ph === 'end') return; if (!k)","if (F.dead || M.ph === 'end' || this.held()) return; if (!k)")
sub(" if (F.guard > 0) F.guard = Math.min(B$.flagShield, F.guard + B$.flagShield * .4);","")
sub("if (b.local && this.isHost()) { Bot.step(b, dt);","if (b.local && this.isHost() && !this.held()) { Bot.step(b, dt);")
sub("    const R = this.radius();\n    for (const F of this.fighters()) {\n","    for (const F of this.fighters()) {\n")
cut("      if (F.local && !F.dead) { this.arm(F);","      this.dress(F, dt);","      this.track(F, t);\n")
sub("if (Me.dead && !Me.out && t > Me.wake && M.ph !== 'end') this.revive(Me);","if (Me.dead && t > Me.wake && M.ph !== 'end') this.revive(Me);"); sub("b.dead && !b.out && t > b.wake)","b.dead && t > b.wake && M.ph !== 'end')")
sub("    if (Me.dead && (Me.out || M.ph === 'end')) this.watch(dt); Pick.update(dt); Fx.update(dt); this.scenery(dt); Hud.update(dt); Caster.watch();","    if (Me.dead) this.watch(); Pick.update(dt); Fx.update(dt); this.scenery(); Hud.update(dt);")
i=s.index("  watch(dt) {   "); j=s.index("  dress(F, dt) {"); s=s[:i]+"""  // --- while you wait to come back you ride along with another car. Click, or A and D, for the next one ---
  seats() { return this.fighters().filter(F => F !== Me && !F.dead && !F.paused && !on(F, 'invis')).sort((a, b) => a.id < b.id ? -1 : 1); },
  follow(step, id) {
    if (!Me.dead || now() - Me.deadAt < 1.2) return; const L = this.seats(); if (!L.length) { this.watching = ''; return; } let i = id ? L.findIndex(F => F.id === id) : L.findIndex(F => F.id === this.watching); if (id && i < 0) return; if (!id) i = (Math.max(i, 0) + step + L.length) % L.length;
    if (L[i].id === this.watching) return; const T = L[i].T; this.watching = L[i].id; Hud.t = 0; truck.x = T.x; truck.y = T.y; truck.z = T.z; truck.yaw = cam.yaw = T.yaw; cam.init = false; updateChunks(true);
  },
  watch() {
    if (now() - Me.deadAt < 1.8) return; let S = this.watching && this.byId(this.watching);
    if (!S || S.dead || !S.live) { const L = this.seats(), d = F => Math.hypot(F.T.x - truck.x, F.T.z - truck.z), K = L.find(F => F.id === Me.killer) || L.sort((a, b) => d(a) - d(b))[0]; if (!K) { this.watching = ''; return; } this.follow(0, K.id); S = this.byId(this.watching); if (!S) return; }
    for (const k of ['x', 'y', 'z', 'yaw', 'vx', 'vz', 'vF', 'speed']) truck[k] = S.T[k]; truck.slip = 0; truck.boosting = false;
  },
"""+s[j:]
sub("gold = F.guard > 0, sh = gold || on(F, 'shield')","sh = on(F, 'shield')"); sub("on(F, 'shield') ? '#6fe3e6' : gold ? '#ffc928' : '#fff5e1'","on(F, 'shield') ? '#6fe3e6' : '#fff5e1'"); sub("on(F, 'shield') ? .34 : gold ? .14 + .26 * F.guard / B$.flagShield : .16","on(F, 'shield') ? .34 : .16")
i=s.index("  scenery(dt) {"); j=s.index("  // --- messages ---\n  pack(F)"); s=s[:i]+"""  scenery() {
    const show = !!M.f && M.ph !== 'end' && game.mode === 'play'; this.wall.visible = this.poles.visible = show; this.beam.visible = show && this.toZone(truck) > 0; if (!show) return; const [x, z] = M.f, R = B$.zoneRadius, key = M.f.join();
    if (this.wallKey !== key) { this.wallKey = key; const a = this.wall.geometry.attributes.position, n = this.wallN; for (let i = 0; i <= n; i++) { const w = i / n * TAU, px = x + Math.sin(w) * R, pz = z + Math.cos(w) * R, y = groundAt(px, pz); a.setXYZ(i * 2, px, y - .4, pz); a.setXYZ(i * 2 + 1, px, y + 8, pz); } a.needsUpdate = true; this.poles.children.forEach((p, i) => { const w = i / 12 * TAU, px = x + Math.sin(w) * R, pz = z + Math.cos(w) * R; p.position.set(px, groundAt(px, pz), pz); p.rotation.y = w; }); this.beam.position.set(x, groundAt(x, z) + 205, z); }
    this.beam.material.opacity = .34 + .1 * Math.sin(now() * 4); this.wall.material.uniforms.c.value.set(Me.losing ? '#ff2e1e' : '#ff7a2e');
  },
"""+s[j:]
sub("Math.round(F.guard || 0), Math.round(wrapPi(F.aimYaw","0, Math.round(wrapPi(F.aimYaw"); sub("  unpack(p, hp, bits, s, g, aim, gun) {","  unpack(p, hp, bits, s, _, aim, gun) {"); sub(" p.guard = num(g, 0, 999) ?? 0;","")
i=s.index("  onMatch(p, d) {"); j=s.index("  // --- maps ---\n  chart("); s=s[:i]+"""  onMatch(p, d) {
    if (!d || typeof d !== 'object' || (Me.live && this.isHost() && (Net.born < p.born || (Net.born === p.born && Net.id < p.id)))) return;
    const pt = v => Array.isArray(v) && num(v[0], -HALF, HALF) !== null && num(v[1], -HALF, HALF) !== null ? [v[0], v[1]] : null, ids = v => Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 30) : [], nums = (v, m) => { const o = {}; if (v && typeof v === 'object') for (const k of Object.keys(v).slice(0, 40)) if (/^\\w{1,20}$/.test(k)) o[k] = num(v[k], 0, m) ?? 0; return o; };
    const t = num(d.t, -60, 600), f = pt(d.f), sp = pt(d.d), yw = sp && num(d.d[2], -7, 7); if (!['start', 'race', 'fight', 'end'].includes(d.ph) || t === null || !f) return;
    const n = num(d.n, 0, 1e6) | 0, i = num(d.i, 0, 50) | 0, was = M.ph, old = M.r, known = performance.now() - this.heard < 5000, same = known && n === M.n && i === M.i, moved = was !== d.ph || n !== M.n || i !== M.i; this.heard = performance.now(); if (f.join() !== M.f?.join()) this.past.push(f);
    Object.assign(M, { n, ph: d.ph, i, t: Math.abs(M.t - t) > .7 || moved ? t : M.t, f, d: sp && yw !== null ? [...sp, yw] : null, s: nums(d.s, 1e6), r: nums(d.r, 99), a: ids(d.a), w: typeof d.w === 'string' ? d.w : '' });
    if (same) for (const id in M.r) if (!old[id]) this.arrived(id, M.r[id]);
    const keep = Array.isArray(d.b) ? d.b : []; if (!this.isHost()) for (const b of [...this.bots.values()]) if (!keep.includes(b.bot)) this.dropBot(b); if (moved) this.changed(was);
  },
"""+s[j:]
i=s.index("    if (M.ph === 'stand' && B$.stormStart)"); j=s.index("    const S = c.canvas.width, dot = "); s=s[:i]+"""    if (!M.f || M.ph === 'end') return; const zx = X(M.f[0]), zy = Y(M.f[1]), zr = B$.zoneRadius * k; c.beginPath(); c.arc(zx, zy, zr, 0, TAU); c.fillStyle = 'rgba(255,122,46,.3)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#d9480f'; c.stroke();
"""+s[j:]
line("    if (M.ph === 'flag' && M.d) dot(","    if (big || Math.max(Math.abs(zx - S / 2), Math.abs(zy - S / 2)) > S / 2) dot(M.f[0], M.f[1], '#ff9a3e', FLAG_D);")

# ---------- computer drivers ----------
i=s.index("    if (M.ph === 'flag') { if (M.c === b.id && M.d)"); j=s.index("    if (near && near[0] < 85 && now() > (b.mind.rest || 0))"); s=s[:i]+"""    const m = b.mind, R = B$.zoneRadius, out = Battle.toZone(T), fight = M.ph === 'race' || M.ph === 'fight';
    if (fight && M.f && out > -R * .15) {      // not in the zone, or about to leave it. On the way: grab what lies near, ram whoever is right there
      if (out > 60) { if (near && near[0] < 22 && b.bot % 2) { const O = near[1].T; return [O.x + O.vx * .4, O.z + O.vz * .4]; } if (b.slots.includes(0)) for (const s of SPOTS) if (s.back <= now() && d(s.x, s.z) < 45 && d(s.x, s.z) > 6 && Math.hypot(s.x - M.f[0], s.z - M.f[1]) < out + R - 15) return [s.x, s.z]; }
      const a = b.bot * 1.3; return [M.f[0] + Math.sin(a) * R * .3, M.f[1] + Math.cos(a) * R * .3];
    }
    if (fight && M.f) {                        // in the zone: charge, then drive around collecting and shooting, then charge again
      const inside = (x, z) => Math.hypot(x - M.f[0], z - M.f[1]) < R * .85; if (near && inside(near[1].T.x, near[1].T.z) && now() > (m.rest || 0)) { m.charge ||= now() + 5; if (now() < m.charge) { const O = near[1].T, l = Math.min(1.2, near[0] / 35); if (near[0] < 45) m.push = now() + .5; return [O.x + O.vx * l, O.z + O.vz * l]; } m.charge = 0; m.rest = now() + 4 + Math.random() * 5; }
      if (b.slots.includes(0)) { let q = null, qd = 1e9; for (const s of SPOTS) if (s.back <= now() && inside(s.x, s.z) && d(s.x, s.z) < qd && d(s.x, s.z) > 6) { qd = d(s.x, s.z); q = s; } if (q) return [q.x, q.z]; }
      if (!m.roam || now() > m.roamTo || d(...m.roam) < 12 || !inside(...m.roam)) { const a = Math.random() * TAU, r = R * (.25 + Math.random() * .5); m.roam = [M.f[0] + Math.sin(a) * r, M.f[1] + Math.cos(a) * r]; m.roamTo = now() + 5; } return m.roam;
    }
"""+s[j:]
sub("if ((b.hp < b.max * .55 || (b.guard > 0 && b.guard < B$.flagShield * .5)) && has(FIX) >= 0)","if (b.hp < b.max * .55 && has(FIX) >= 0)"); sub("if (inc && has(GHOST) >= 0 && M.c !== b.id)","if (inc && has(GHOST) >= 0)"); sub("if ((b.hp < b.max * .3 || (M.c && M.c !== b.id)) && has(GHOST) >= 0 && close(60) && M.c !== b.id)","if (b.hp < b.max * .3 && has(GHOST) >= 0 && close(60))")

# ---------- screen ----------
sub("hot = Me.lock[Me.gun] > t, k = hot ? (Me.lock[Me.gun] - t) / Guns.spec.cooldown : Me.heat[Me.gun];","hot = Me.lock[0] > t, k = hot ? (Me.lock[0] - t) / G$.minigun.cooldown : Me.heat[0];")
sub("(((Me.blind || (M.ph === 'stand' && !Me.dead && Math.hypot(truck.x - M.f[0], truck.z - M.f[1]) > Battle.radius())) ? 1 : 0)","((Me.blind && !Me.dead ? 1 : 0)"); sub("(this.sand * (Me.blind ? .96 : .6))","(this.sand * .96)")
i=s.index("this.t = .1; const C = M.c &&"); j=s.index("$('hp').style.transform = `scaleX(${clamp(Me.hp"); s=s[:i]+"""this.t = .1; const inside = Battle.inZone(Me), z = `Zone ${M.i + 1} of ${B$.zones}`, left = Math.ceil(M.t); let a = '', hot = inside;
    if (M.ph === 'start') { a = 'Race to zone 1 starts in'; if (left !== this.count && left <= 3 && left > 0) { this.count = left; toast(String(left)); Sound.blip('square', 520, 500, .12, .14); } } else if (M.ph === 'end') { const w = Battle.byId(M.w); a = M.w === Me.id ? 'You win the match!' : w ? `${w.name} wins the match` : 'Match over'; } else a = Me.dead ? z : z + ': ' + (Me.losing ? 'losing points, get back in' : inside ? 'wreck them' : M.ph === 'race' && !M.r[Me.id] ? 'get there first' : 'get in the zone');
    setText($('mTitle'), a); setText($('mTime'), mmss(M.t + .99)); $('match').classList.toggle('hot', hot); $('match').classList.toggle('lose', !!Me.losing); $('score').classList.toggle('lose', !!Me.losing); this.board();
    setText($('best'), `${ord(Battle.rank(Me.id))} of ${Battle.fighters().length}, ${Battle.stats.wrecks} wreck${Battle.stats.wrecks === 1 ? '' : 's'}`); """+s[j:]
cut(" $('gd').style.transform"," setText($('hpn')","")
sub("e.classList.toggle('on', i === Me.gun);","e.classList.toggle('on', t - (Me.firedAt[i] ?? -9) < .25);")
sub(": Me.lock[Me.gun] > t ? (Me.gun ? 'Reloading' : 'Overheated') : Me.gun ? 'Missile launcher' : 'Minigun');",": Me.lock[0] > t ? 'Minigun overheated' : Me.lock[1] > t ? 'Reloading missiles' : '');")
i=s.index("    $('dead').hidden = !Me.dead; if (Me.dead)"); j=s.index("    for (const id of ['speedo', 'mine'])"); s=s[:i]+"""    document.body.classList.toggle('dead', Me.dead); document.body.classList.toggle('over', M.ph === 'end'); const e = $('dead'); e.hidden = !Me.dead || M.ph === 'end'; if (Me.dead) { const S = Battle.watching && Battle.byId(Battle.watching), n = `Back in ${Math.max(0, Math.ceil(Me.wake - t))}`; e.classList.toggle('tv', !!S); setText($('deadA'), S ? `Watching ${S.name}` : 'Wrecked'); setText($('deadB'), S ? `${n}. ${document.body.classList.contains('touch') ? 'Tap' : 'Click'} for the next driver` : n); }
"""+s[j:]
i=s.index("  pointer() {   "); j=s.index("  labels() {   this.pointer();"); s=s[:i]+"""  board() {                                    // final standings
    const e = $('board'), show = M.ph === 'end'; if (e.hidden === show) e.hidden = !show; if (!show) return; const L = Battle.table().slice(0, 8), ol = e.lastChild, w = Battle.byId(M.w); setText(e.firstChild, M.w === Me.id ? 'You win!' : w ? `${w.name} wins` : 'Match over'); while (ol.children.length > L.length) ol.lastChild.remove();
    L.forEach((F, i) => { let r = ol.children[i]; if (!r) { r = document.createElement('li'); for (const t of ['span', 'i', 'b', 'em']) r.append(document.createElement(t)); ol.append(r); } const [n, dot, nm, p] = r.children; setText(n, ord(i + 1)); dot.style.background = PAINTS[F.paint]; setText(nm, F === Me ? 'You' : F.name); setText(p, String(Battle.points(F.id))); r.className = F === Me ? 'me' : ''; });
  },
  pointer() {                                  // the way to the zone while you are outside it
    const e = $('goal'), far = Battle.toZone(truck), show = game.mode === 'play' && !BigMap.open && !Me.dead && !!M.f && M.ph !== 'end' && far > 0; e.hidden = !show; if (!show) return;
    const [x, z] = M.f, w = innerWidth, h = innerHeight; tmpP.set(x, groundAt(x, z) + 7, z); tmpS.copy(tmpP).applyMatrix4(camera.matrixWorldInverse); const back = tmpS.z > -1; tmpP.project(camera); let a = tmpP.x, b = tmpP.y; if (back) { a = -a * 5; b = -Math.abs(b) * 5 - 2; }
    const m = Math.max(Math.abs(a) / (1 - Math.min(440 / w, .5)), Math.abs(b) / (1 - Math.min(330 / h, .62))), off = m > 1; if (off) { a /= m; b /= m; } e.firstChild.style.transform = `rotate(${(off ? Math.atan2(a * w, b * h) : Math.PI).toFixed(2)}rad)`; e.style.background = Me.losing ? '#b3301f' : '#d9791a'; setText(e.lastChild, `Zone ${M.i + 1}, ${fmtD(far)}`); e.style.transform = `translate(${((a + 1) / 2 * w).toFixed(1)}px, ${((1 - b) / 2 * h).toFixed(1)}px) translate(-50%, -50%)`;
  },
"""+s[j:]
sub("const q2 = F.guard > 0, g2 = q2 ? Math.round(F.guard / B$.flagShield * 100) + '%' : '', w = ","const w = "); sub("if (hp.w !== w + col + g2) { hp.w = w + col + g2;","if (hp.w !== w + col) { hp.w = w + col;"); sub(" hp.style.setProperty('--g', g2 || '0%'); L.classList.toggle('guarded', q2);","")
sub("while (acc >= STEP) { if (!Me.dead) stepTruck(STEP, input);","while (acc >= STEP) { if (!Me.dead && !Battle.held()) stepTruck(STEP, input);")
sub(" Caster.draw(); for (const b of document.querySelectorAll('.cast')) b.onclick = () => Caster.toggle();","")
sub("Hud, Caster, CUES, Pick,","Hud, Pick,"); uncast(); sub('    queueMicrotask(() => Caster.fetch()); ','    ')
s=s.replace(" #labels .guarded u { height: 9px; box-shadow: 0 0 0 2px #ffd23e; }",""); s=re.sub(r"  #labels \.guarded u \{ position.*\n","",s); s=re.sub(r"  #gbar \{ position.*\n","",s); s=s.replace("#hpbar, #gbar {","#hpbar {").replace("body.touch #hpbar, body.touch #gbar {","body.touch #hpbar {"); s=re.sub(r"  #say \{ position.*\n","",s); s=re.sub(r"  body\.still #say.*\n","",s)
for w in ['Caster','CUES','M\\.c\\b','freeFlag','flagShield','guard\\b','stormStart','Me\\.out','F\\.out','canTravel','goTo\\(','swap\\(','carrierSpeed',"'stand'","'flag'","'break'",'gbar','#say','radius\\(\\)','commentat','archW','lastOut','Guns\\.spec','\\bdrop\\b']:
    for m in re.finditer(w,s): print('LEFT',w,s.count('\n',0,m.start())+1,s[max(0,m.start()-50):m.end()+40].replace('\n','⏎'))
open('index.html','w').write(s)
