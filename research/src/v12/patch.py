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


GJ=open('ground.js').read(); SY=open('synth.js').read()
# ---------- island ----------
sub("size: 300, ","size: 800, "); sub("camps: 1.0, ","camps: 1.0, ")
sub("const PROTOCOL = 9","const PROTOCOL = 10")
i=s.index("// Camps: a few leaning sheds"); j=s.index("const campGrid = new Map()"); s=s[:i]+"""// The seven battlegrounds where fights happen: one in the middle and six around it, so that every one is the same distance from its neighbours.
// Many small camps of a few leaning sheds are added further down.
const TRAVEL = CONFIG.battle.travel, SITE_R = CONFIG.battle.zoneRadius, CAMPS = [{ name: 'Scrap Arena', X: 0, Z: 0, r: SITE_R, yaw: 0, kind: 'arena', site: true, sheds: 9 }];
['Gull Shack', 'Crow’s Rest', 'Last Fuel', 'Dry Dock', 'Windbreak', 'Rust Hollow'].forEach((name, i) => CAMPS.push({ name, X: Math.cos(i * TAU / 6) * TRAVEL, Z: Math.sin(i * TAU / 6) * TRAVEL, r: SITE_R, yaw: i * 1.3, site: true, sheds: 9 }));
const SITES = CAMPS.slice();
"""+s[j:]
sub("  c.X ??= c.x * HALF; c.Z ??= c.z * HALF; c.cos","  c.cos")
sub("h = lerp(lerp(c.H, h, 0.06), h, smooth(0, 55, e)); }","h = lerp(lerp(c.H, h, c.site ? (c.kind ? .14 : .3) : .06), h, smooth(0, 55, e)); }")
sub("plus tracks between the named camps","through six battlegrounds, plus a track from each to the middle one")
line("  const ring = []; for (let i = 0; i < 14; i++)","  const ring = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, k = i % 4, r = TRAVEL * (k === 0 ? 1 : Math.cos(TAU / 12) / Math.cos((k - 2) * TAU / 24)) + (k === 2 ? 26 : k ? -14 : 0) * (i % 8 < 4 ? 1 : -1); ring.push([Math.cos(a) * r, Math.sin(a) * r]); }")
line("  link(0, 1, 0.12);","  for (let i = 1; i < 7; i++) link(0, i, i % 2 ? .03 : -.03);")
sub("want = 24 * CONFIG.world.camps; for (let i = 0, made = 0; i < 4000","want = 105 * CONFIG.world.camps; for (let i = 0, made = 0; i < 12000")
sub("  const R = rng(4242);\n  for (let i = 0, made = 0; i < 2600 && made < 26 *","""  const R = rng(4242), rise = (x, z, yaw, l) => { const sn = Math.sin(yaw) * l / 2, cs = Math.cos(yaw) * l / 2; return [Math.abs(heightFn(x - sn, z - cs) - heightFn(x + sn, z + cs)), Math.abs(heightFn(x + cs, z - sn) - heightFn(x - cs, z + sn))]; };
  for (const c of SITES) { const L = [], n = c.kind ? 5 : 7; for (let k = 0; k < n; k++) for (let t = 0; t < 30; t++) {   // in every battleground: spread all round, some facing in, some across
    const a = (k + (R() - .5) * .9) / n * TAU, r = c.kind ? lerp(100, 138, R()) : lerp(35, 132, R()), x = c.X + Math.sin(a) * r, z = c.Z + Math.cos(a) * r, yaw = a + [Math.PI, Math.PI / 2, -Math.PI / 2][k % 3] + (R() - .5) * .5, hump = k % 4 === 3, l = hump ? 22 : 11 + R() * 5, [u, v] = rise(x, z, yaw, l);
    if (roadNear(x, z).dist < 15 || u > 1.5 || v > 1.5 || L.some(q => Math.hypot(q[0] - x, q[1] - z) < 48)) continue; L.push([x, z]); addRamp(hump ? 'hump' : 'kick', x, z, yaw, hump ? 11 : 8.5, l, hump ? 2.4 : l * .22); break;
  } }
  for (let i = 0, made = 0; i < 9000 && made < 90 *""")
sub("put(1, 'windpump', -86, -38, .4, 2); junk(26, 50, 98); return;","put(1, 'windpump', -86, -38, .4, 2); junk(26, 50, 98); ground(100); return;")
sub("  if (c.kind === 'arena') {\n",GJ+"  if (c.kind === 'arena') {\n")
sub("  const n = c.sheds, big = n >= 5,","  if (c.site) { ground(14); return; }\n  const n = c.sheds, big = n >= 5,")
sub("c.arc(x, y, R * .8, 0, TAU); c.lineWidth = 3;","c.arc(x, y, 62 / SPAN * MAPN, 0, TAU); c.lineWidth = 3;")
sub("S = 312, view = 600,","S = 312, view = 760,")

# ---------- match rules ----------
sub("raceSeconds: 40, fightSeconds: 80,","raceSeconds: RACE, fightSeconds: FIGHT,".replace('RACE','75').replace('FIGHT','90'))
line("    zoneRadius: 80, zoneNear","    zoneRadius: 160, travel: 1500,                       // metres; how far one battleground is from the next")
sub("    drain: 2, ","    bounty: 50, bountyStep: 25, bountyMax: 200, bountyFrom: 2,   // extra points for wrecking the driver with the most wrecks: to start with, more for each wreck since they were last wrecked, at most; wrecks needed to get one\n    drain: 2, ")
sub("superSeconds: 3,","fixShare: .4, superSeconds: 3,"); sub("shieldSeconds: 3,","shieldSeconds: 6,"); sub("pickupGap: 62, ","pickupGap: 62, ")
sub("fillTo: 5, ","fillTo: 6, ")
sub("a grid order, w winner, b computer drivers","a grid order, w winner, b computer drivers\n// k wrecks per driver, q wrecks since their own last one, h who has the bounty")
sub("a: [], w: '', b: [] };","a: [], w: '', b: [], k: {}, q: {}, h: '' };")
sub("a: M.a, w: M.w, b: M.b });","a: M.a, w: M.w, b: M.b, k: M.k, q: M.q, h: M.h });")
i=s.index("    const L = []; for (const R of ROADS) for (let i = 2;"); j=s.index("    M.n++; M.i = 0; M.s = {};"); s=s[:i]+"""    this.past = []; M.f = this.pickZone(null); const [zx, zz] = M.f; let d = [0, 60, 0], top = 1e9;
    for (const R of ROADS) for (let i = 2; i + 1 < R.pts.length; i++) {   // on a trail, as far from the zone as the zones are from each other, and pointing at it
      const p = R.pts[i], q = R.pts[i + 1], far = Math.hypot(p.x - zx, p.z - zz); if (Math.abs(far - TRAVEL) > 90 || inland(p.x, p.z) < 110 || campAt(p.x, p.z, 25) || RAMPS.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 40)) continue;
      const w = Math.atan2(q.x - p.x, q.z - p.z), a = ((zx - p.x) * Math.sin(w) + (zz - p.z) * Math.cos(w)) / far, k = (1 - Math.abs(a)) * 6 + Math.random(); if (k < top) { top = k; d = [p.x, p.z, a < 0 ? wrapPi(w + Math.PI) : w]; }
    }
    M.d = d.map(v => Math.round(v * 100) / 100); M.k = {}; M.q = {}; M.h = '';
"""+s[j:]
i=s.index("  pickZone([x, z]) {"); j=s.index("  add(F, n) { M.s[F.id]"); s=s[:i]+"""  pickZone(from) {                             // a neighbour of the last battleground that has not been used, and that does not lead into a dead end
    const used = c => this.past.some(q => Math.hypot(q[0] - c.X, q[1] - c.Z) < 200), next = (x, z, gone) => SITES.filter(c => !gone.includes(c) && Math.abs(Math.hypot(c.X - x, c.Z - z) - TRAVEL) < 50), room = (c, gone, n) => n <= 0 || next(c.X, c.Z, gone).some(o => room(o, [...gone, o], n - 1));
    const gone = SITES.filter(used), left = B$.zones - gone.length - 1, L = from ? next(from[0], from[1], gone) : SITES, good = L.filter(c => room(c, [...gone, c], left)), K = good.length ? good : L.length ? L : SITES, c = K[Math.floor(Math.random() * K.length)], f = [Math.round(c.X), Math.round(c.Z)]; this.past.push(f); return f;
  },
  // --- bounty: the driver with the most wrecks is worth extra. The host decides who that is ---
  kills(id) { return M.k[id] || 0; },
  bounty() { return M.h ? Math.min(B$.bountyMax, B$.bounty + B$.bountyStep * (M.q[M.h] || 0)) : 0; },
  hunt() {
    const L = this.fighters(), top = Math.max(0, ...L.map(F => this.kills(F.id))), was = M.h; if (top < B$.bountyFrom) M.h = ''; else if (!L.some(F => F.id === M.h) || this.kills(M.h) < top) M.h = L.find(F => this.kills(F.id) === top).id; if (was !== M.h) { this.hunted(); this.tell(); }
  },
  hunted() { const F = M.h && this.byId(M.h); Hud.t = 0; if (!F || game.mode !== 'play') return; if (F === Me) { toast('There’s a bounty on you'); Sound.chime(4); } else notice(`Bounty on ${F.name}: ${this.bounty()} extra points`, '#ffc928'); },
"""+s[j:]
sub("    this.crew(); if (performance.now() - this.sent > 1000) this.tell();\n  },\n  // --- zones","    this.crew(); if (M.h && !this.byId(M.h)?.live) this.hunt(); if (performance.now() - this.sent > 1000) this.tell();\n  },\n  // --- zones")
sub("Z(V) || Z(A) ? B$.killZone : B$.killRoad; V.dead = true; if (pay && this.isHost()) { this.add(A, pay); this.tell(); }","Z(V) || Z(A) ? B$.killZone : B$.killRoad, prize = pay && v === M.h ? this.bounty() : 0; V.dead = true;\n    if (this.isHost() && M.ph !== 'end') { if (pay) { this.add(A, pay + prize); M.k[A.id] = this.kills(A.id) + 1; M.q[A.id] = (M.q[A.id] || 0) + 1; } M.q[v] = 0; this.hunt(); this.tell(); }")
sub("this.stats.wrecks++; Stunts.add('', 150, 1); pop(`Wrecked ${V.name}`, pay ? '+' + pay : ''); Sound.chime(3); }","Stunts.add('', 150, 1); if (prize) pop('Bounty', '+' + prize); pop(`Wrecked ${V.name}`, pay ? '+' + pay : ''); Sound.chime(prize ? 5 : 3); } else if (prize) notice(`${A.name} took the bounty: ${prize} points`, '#ffc928');")
s=s.replace(" this.stats.wrecks = 0;",""); s=s.replace("if (playing) { toast('Get ready to race'); }","if (playing) toast('Get ready to race');"); sub(", stats: { wrecks: 0 }, watching",", watching"); sub("${Battle.stats.wrecks} wreck${Battle.stats.wrecks === 1 ? '' : 's'}`","${Battle.kills(Me.id)} wreck${Battle.kills(Me.id) === 1 ? '' : 's'}`")
sub("this.heard = performance.now(); if (f.join() !== M.f?.join()) this.past.push(f);","this.heard = performance.now(); if (n !== M.n) this.past = []; if (f.join() !== M.f?.join() || !this.past.length) this.past.push(f); const hunted = typeof d.h === 'string' ? d.h : '', fresh1 = hunted !== M.h;")
sub("a: ids(d.a), w: typeof d.w === 'string' ? d.w : '' });","a: ids(d.a), w: typeof d.w === 'string' ? d.w : '', k: nums(d.k, 9999), q: nums(d.q, 9999), h: hunted }); if (fresh1) this.hunted();")
# back near where they were
i=s.index("    for (let i = 0; i < 90; i++) { const R = ROADS[Math.floor"); j=s.index("    return best || [0, 60, Math.PI];"); s=s[:i]+"""    for (const R of ROADS) for (let j = 0; j + 1 < R.pts.length; j++) { const p = R.pts[j], q = R.pts[j + 1], far = Z ? Math.hypot(Z[0] - p.x, Z[1] - p.z) : want; if (Math.abs(far - want) > 160 || inland(p.x, p.z) < 60) continue; const near = Math.min(120, ...L.map(o => Math.hypot(o.T.x - p.x, o.T.z - p.z))), d = near * .5 + Math.random() * 40 - Math.abs(far - want) - (far < close - 20 ? 200 : 0) - (was && !M.r[F.id] ? Math.hypot(was[0] - p.x, was[1] - p.z) * .3 : 0); if (d > bd) { bd = d; const w = Math.atan2(q.x - p.x, q.z - p.z); best = [p.x, p.z, Z && (Z[0] - p.x) * Math.sin(w) + (Z[1] - p.z) * Math.cos(w) < 0 ? w + Math.PI : w]; } }
"""+s[j:]
sub("Z && !was && M.ph === 'race' ? 330 : close","Z && !was && M.ph === 'race' ? TRAVEL * .6 : close")
# scenery: beam that shows from far away, gold ring under the bounty
sub("    this.beam.material.opacity = .34","    { const d = Math.hypot(x - truck.x, z - truck.z), k = Math.min(1, 520 / (d || 1)); this.beam.position.set(truck.x + (x - truck.x) * k, 190, truck.z + (z - truck.z) * k); }   // far zones: shown closer, in the same direction\n    this.beam.material.opacity = .34"); sub(" this.beam.position.set(x, groundAt(x, z) + 205, z); }"," }")
sub("    const show = !!M.f && M.ph !== 'end' && game.mode === 'play'; this.wall","    const H = M.h && this.byId(M.h), gold = !!H && !H.dead && !on(H, 'invis') && M.ph !== 'end' && game.mode === 'play'; this.gold.visible = gold; if (gold) { this.gold.position.set(H.T.x, H.T.y + .5, H.T.z); this.gold.scale.setScalar(2.6 + H.V.wb * .7 + Math.sin(now() * 5) * .15); this.gold.scale.y = 5; }\n    const show = !!M.f && M.ph !== 'end' && game.mode === 'play'; this.wall")
sub("    for (const o of [this.beam, this.wall, this.poles])","    this.gold = new THREE.Mesh(G_RING, flash('#ffc928', { opacity: .95 })); this.gold.frustumCulled = false;\n    for (const o of [this.beam, this.wall, this.poles, this.gold])")
sub("n = this.wallN = 180,","n = this.wallN = 260,"); sub("i < 12; i++) { const p = new THREE.Group()","i < 18; i++) { const p = new THREE.Group()"); sub("const w = i / 12 * TAU, px","const w = i / 18 * TAU, px")
sub("a = fract(v.x * 60. +","a = fract(v.x * 110. +")
sub("    if (big || Math.max(Math.abs(zx - S / 2)","    { const H = M.h && this.byId(M.h); if (H && !H.dead && !on(H, 'invis')) dot(H.T.x, H.T.z, '#ffc928', SKULL_D); }\n    if (big || Math.max(Math.abs(zx - S / 2)")
sub("c.fill(new Path2D(d)); c.restore(); };","c.fill(new Path2D(d), 'evenodd'); c.restore(); };")
sub("const FLAG_D = ","const SKULL_D = 'M12 2a8 8 0 0 0-8 8c0 3 1.500 5 3.500 6v4h9v-4c2-1 3.500-3 3.500-6a8 8 0 0 0-8-8zM9 8.500a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600zm6 0a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z';\nconst FLAG_D = ")
sub("(d < 190 || p.bot === undefined)","(d < 190 || p.bot === undefined || p.id === M.h)"); sub("hush = edge && p.bot >= 0","hush = edge && p.bot >= 0 && p.id !== M.h"); sub("if (!p.me) setText(text, p.name + ","p.label.classList.toggle('wanted', p.id === M.h); if (!p.me) setText(text, p.name + (p.id === M.h ? ` +${Battle.bounty()}` : '') + ")

# ---------- power-ups ----------
sub("const [GHOST, PUSH, FIX, MUSH,","const [GHOST, PUSH, FIX, MUSH,")
sub("const icon = k => k ?","const INSTANT = new Set([FIX, SUPER, SHIELD]);   // work the moment you drive over them; the others wait in a slot\nconst icon = k => k ?")
s=s.replace("slots: [0, 0, 0]","slots: [0, 0]").replace("F.slots = [0, 0, 0]","F.slots = [0, 0]")
sub("F.slots[0] + F.slots[1] * 12 + F.slots[2] * 144 + F.sel * 1728","F.slots[0] + F.slots[1] * 12 + F.sel * 144"); sub("s = num(s, 0, 5183);","s = num(s, 0, 287);")
cut("p.slots = [s % 12,"," },\n","p.slots = [s % 12, Math.floor(s / 12) % 12]; p.sel = Math.min(1, Math.floor(s / 144));\n ") if False else None
i=s.index("p.slots = [s % 12"); j=s.index("\n",i); print(s[i:j]); s=s[:i]+"p.slots = [s % 12, Math.floor(s / 12) % 12]; p.sel = Math.floor(s / 144);"+s[j:]
line("const lying = i =>","const LIE = [MISSILE, PUSH, HOOK, DRUM, JAM, MUSH, CLOUD, GHOST, FIX, FIX, SHIELD, SUPER], lying = i => LIE[Math.floor(hash(i * 7 + 3, SPOTS[i].n * 13 + 5) * LIE.length * .9999)];")
sub("for (let i = 0; i < 4; i++) put(...fromCamp(CAMPS[0], [30, -30, 0, 0][i], [0, 0, 30, -30][i]));","\n  for (const c of SITES) for (let i = 0; i < 13; i++) { const a = i * 2.4 + c.yaw, r = 34 + i * 8.6, x = Math.sin(a) * r, z = Math.cos(a) * r; for (let k = 0; k < 6; k++) { const [px, pz] = fromCamp(c, x + k * 5, z); if (!OBST.some(o => Math.hypot(o[0] - px, o[1] - pz) < o[2]) && !RAMPS.some(q => Math.hypot(q.x - px, q.z - pz) < q.R + 3)) { put(px, pz); break; } } }   // more of them in the battlegrounds")
sub("CAMPS.forEach((c, ci) => {\n  const R = rng(5000 + ci), taken = [],","const OBST = [];                               // what stands in the battlegrounds: x, z, radius\nCAMPS.forEach((c, ci) => {\n  const R = rng(5000 + ci), taken = c.site ? OBST : [],")
sub("b.scale.set(.9, 9, .9);","b.scale.set(.9, 9, .9); r.material.color.set('#fff1b8');")
sub("g.children[0].material.map !== k.tex &&","const now1 = INSTANT.has(lying(L[i][1])) ? '#6dff9a' : '#fff1b8'; g.children[1].material.color.set(now1); g.children[2].material.color.set(now1); g.children[1].scale.setScalar(now1 === '#fff1b8' ? 1.5 : 2.1); g.children[2].material.opacity = now1 === '#fff1b8' ? .16 : .3; g.children[0].material.map !== k.tex &&")
i=s.index("    for (const F of Battle.locals()) { const free = F.slots.indexOf(0);"); j=s.index("  take(i) { const s = SPOTS[i];"); s=s[:i]+"""    if (!Battle.held() && M.ph !== 'end') for (const F of Battle.locals()) for (let i = 0; i < SPOTS.length; i++) {
      const s = SPOTS[i]; if (s.back > t || Math.abs(s.x - F.T.x) > 4.2 || Math.abs(s.z - F.T.z) > 4.2 || Math.abs(F.T.y - s.y) > 5) continue; const k = lying(i), free = F.slots.indexOf(0);
      if (INSTANT.has(k)) { if (k === FIX && F.hp >= F.max) { if (F.me && !(F.told > t)) { F.told = t + 4; toast('Your health is full'); } continue; } } else if (free < 0) { if (F.me && !(F.told > t)) { F.told = t + 4; toast('Both slots are full'); } continue; }
      Net.cast('g', i); this.take(i); if (INSTANT.has(k)) Battle.cast(F, k, 1); else { F.slots[free] = k; if (!F.slots[F.sel]) F.sel = free; } if (F.me) { Sound.chime(2); toast(POWERS[k].name); Hud.t = 0; } break;
    }
  },
"""+s[j:]
sub("    F.slots[F.sel] = 0; F.cool = t + B$.cooldown; F.fx.invis = 0; const O =","    F.slots[F.sel] = 0; F.cool = t + B$.cooldown; F.fx.invis = 0; this.cast(F, k, dir);\n  },\n  cast(F, k, dir) {                            // set a power off, here and in every other browser\n    const T = F.T, O =")
sub("F.hp + F.max * .4)","F.hp + F.max * B$.fixShare)")
sub("if (/^(Digit|Numpad)[123]$/.test(e.code)) Guns.power(+e.code.slice(-1) - 1);","if (e.code === 'KeyQ' || e.code === 'KeyE') Guns.power(e.code === 'KeyE' ? 1 : 0);")
sub("<dt><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd></dt><dd>Use a power-up</dd>","<dt><kbd>Q</kbd><kbd>E</kbd></dt><dd>Use a power-up. Green ones work at once</dd>")
s=re.sub(r'<button aria-label="Power 3">.*?</button>','',s); sub("toast('Nothing in slot ' + (i + 1))","toast('Nothing on ' + 'QE'[i])"); sub("for (let i = 0; i < 3; i++) { const e = S[i], k = Me.slots[i];","for (let i = 0; i < 2; i++) { const e = S[i], k = Me.slots[i];")
i=s.index("#slots button::after { position: absolute;"); print(re.findall(r"#slots [^{}]*::after \{ content[^}]*\}",s))
s=re.sub(r"#slots button:nth-child\(1\)::after \{ content: '1'; \}","#slots button:nth-child(1)::after { content: 'Q'; }",s); s=s.replace("content: '2'","content: 'E'").replace("content: '1'","content: 'Q'")
sub("if (inc && has(SHIELD) >= 0) return go(SHIELD, 1); ",""); sub("if (b.hp < b.max * .55 && has(FIX) >= 0) return go(FIX, 1); ",""); sub("if (has(SUPER) >= 0 && (inc || (far > 140 && T.speed > 15))) return go(SUPER, 1); ","")
sub("const far = m.goal ? Math.hypot(m.goal[0] - T.x, m.goal[1] - T.z) : 0, has =","const has =")
sub("b.slots.filter(k => !k).length > 1 ||","b.slots.includes(0) ||")

# ---------- computer drivers ----------
sub("      const a = b.bot * 1.3; return [M.f[0]","""      if (out > 110) { const r = roadNear(T.x, T.z), g = r.seg, P = g && r.dist < 75 && ROADS[g.ri]; if (P) { const n = P.pts.length, here = d(...M.f); let q = null, qd = here - 15; for (const s of [4, -3]) { let i = g.i + s; if (P.closed) i = (i + n) % n; else i = clamp(i, 0, n - 1); const p = P.pts[i], e = Math.hypot(p.x - M.f[0], p.z - M.f[1]); if (e < qd) { qd = e; q = p; } } if (q) return [q.x + (b.bot - 2) * 1.8, q.z + (b.bot - 2) * 1.8]; } }   // trails are faster than sand
      const a = b.bot * 1.3; return [M.f[0]""")
sub("    if (fight && M.f) {                        // in the zone:","    if (fight && M.f && b.hp < b.max * .5) { let q = null, qd = 110; SPOTS.forEach((s, i) => { const e = d(s.x, s.z); if (e < qd && s.back <= now() && lying(i) === FIX && Math.hypot(s.x - M.f[0], s.z - M.f[1]) < R * .9) { qd = e; q = s; } }); if (q) return [q.x, q.z]; }   // hurt: look for a spanner\n    if (fight && M.f) {                        // in the zone:")
sub("[d(F.T.x, F.T.z) * (F.id === b.mind.last ? 1.5 : 1), F]","[d(F.T.x, F.T.z) * (F.id === b.mind.last ? 1.5 : 1) * (F.id === M.h ? .6 : 1), F]")

# ---------- screen ----------
sub('<b id="mTime"></b>','<b id="mTime"></b><em id="bty" hidden></em>')
sub('</style>',"""  #bty { position: absolute; left: calc(100% + 8px); top: 50%; transform: translateY(-50%); background: #ffc928; color: #2c2430; border-radius: 10px; padding: 6px 12px; font-size: 14px; font-style: normal; font-weight: 800; white-space: nowrap; } #bty.me { background: #ff7a5c; } body.touch #bty { left: 50%; top: calc(100% + 4px); transform: translateX(-50%); padding: 2px 9px; font-size: 12px; }
  #labels .wanted > span { background: #ffc928; color: #2c2430; border-radius: 6px; padding: 0 6px; text-shadow: none; } #board li { grid-template-columns: 40px 14px 1fr auto 52px !important; } #board small { font-size: 13px; opacity: .75; } #board em { text-align: right; }
</style>""")
sub("this.board();\n","this.board(); { const H = M.h && M.ph !== 'end' && Battle.byId(M.h), e = $('bty'); e.hidden = !H; if (H) { setText(e, H === Me ? `Bounty on you: ${Battle.bounty()}` : `Bounty on ${H.name}: ${Battle.bounty()}`); e.classList.toggle('me', H === Me); } }\n")
sub("['span', 'i', 'b', 'em']","['span', 'i', 'b', 'small', 'em']"); sub("const [n, dot, nm, p] = r.children;","const [n, dot, nm, kl, p] = r.children;"); sub("setText(p, String(Battle.points(F.id)));","setText(kl, `${Battle.kills(F.id)} wreck${Battle.kills(F.id) === 1 ? '' : 's'}`); setText(p, String(Battle.points(F.id)));")

# ---------- sound ----------
sub("const Sound = {\n",SY+"const Sound = {\n  waves: {},\n"); sub("   Everything is synthesised.","   Everything is synthesised, nothing is downloaded.")
sub("this.master = gain(this.muted ? 0 : CONFIG.volume, x.destination);","const squeeze = x.createDynamicsCompressor(); squeeze.threshold.value = -14; squeeze.ratio.value = 5; squeeze.attack.value = .004; squeeze.release.value = .16; squeeze.connect(x.destination); this.master = gain(this.muted ? 0 : CONFIG.volume, squeeze);   // keeps a big fight from distorting\n    [['shot', 5], ['launch', 3], ['boom', 4], ['clank', 3], ['hiss', 1]].forEach(([k, n], q) => { this.waves[k] = []; for (let v = 0; v < n; v++) setTimeout(() => { const w = Waves[k](x.sampleRate, v), b = x.createBuffer(1, w.length, x.sampleRate); b.copyToChannel(w, 0); this.waves[k].push(b); }, q * 40 + v * 15); });\n    this.motor = ['sawtooth', 'triangle'].map((type, i) => { const o = x.createOscillator(), f = x.createBiquadFilter(), g = gain(0, this.master); o.type = type; f.type = 'bandpass'; f.frequency.value = i ? 1500 : 620; f.Q.value = 1.2; o.connect(f); f.connect(g); o.start(); return { o, g, k: i ? 5.02 : 1 }; });")
sub("  blip(type, f0, f1, dur, vol, delay = 0) {","""  // one of the drawn sounds at a place in the world: quieter and duller with distance, left or right of the camera
  play(name, vol, X, Z, { rate = 1, reach = 200, delay = 0 } = {}) {
    const L = this.waves[name]; if (!this.ctx || !L?.length || this.muted) return; const dx = X === undefined ? 0 : X - truck.x, dz = X === undefined ? 0 : Z - truck.z, d = Math.hypot(dx, dz), near = clamp(1 - d / reach, 0, 1); if (near < .03) return;
    const x = this.ctx, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(), w = cam.yaw + cam.turn, side = d ? -(dx * Math.cos(w) - dz * Math.sin(w)) / Math.max(d, 14) : 0; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === L.last) i = (i + 1) % L.length; L.last = i;
    s.buffer = L[i]; s.playbackRate.value = rate * (.96 + Math.random() * .08); f.type = 'lowpass'; f.frequency.value = 700 + 17000 * near ** 3; g.gain.value = vol * near ** 1.6; s.connect(f); f.connect(g); if (x.createStereoPanner) { const p = x.createStereoPanner(); p.pan.value = clamp(side * .7, -.8, .8); g.connect(p); p.connect(this.master); } else g.connect(this.master); s.start(x.currentTime + delay);
  },
  blip(type, f0, f1, dur, vol, delay = 0) {""")
sub("    set(this.surf.g.gain, on ?","    const spin = on && Me.spin > 1 ? Me.spin / 34 : 0; for (const m of this.motor) { set(m.o.frequency, (40 + spin * 105) * m.k, .03); set(m.g.gain, spin * (m.k > 1 ? .05 : .16), .03); }   // the barrels turning\n    set(this.surf.g.gain, on ?")
i=s.index("    if (t_(this, near)) Sound.blip('square', 190"); j=s.index("\n",i); s=s[:i]+"    Sound.play('shot', F.me ? .5 : .42, m[0], m[2], { reach: 230 }); if (F.me && hit) Sound.play('clank', .16, undefined, 0, { rate: 1.25, delay: .03 });"+s[j:]
sub(", t_ = (o, near) => { const t = performance.now(); if (near < .1 || t - (o.beep || 0) < 38) return false; o.beep = t; return true; };",";")
sub("Sound.blip('sawtooth', 620, 90, .32, .2 * near); }","Sound.play('launch', F.me ? .75 : .65, x, z, { reach: 240 }); }")
sub("Sound.blip('sawtooth', 900, 120, .5, .16 * near); }","Sound.play('launch', .75, e.x, e.z, { reach: 240, rate: .82 }); }")
sub("Sound.crash(14, null, near); Sound.blip('sine', 90, 24, .7, .6 * near);","Sound.play('boom', R > 6.5 ? 1 : .8, x, z, { reach: 420, rate: R > 6.5 ? .88 : 1.08 });")
sub("Sound.blip('sawtooth', 420, 90, .5, .14); } } }","Sound.play('hiss', i ? .2 : .45); if (i) Sound.play('clank', .4, undefined, 0, { rate: .6, delay: .1 }); } } }")
sub("if (me) { Sound.blip('triangle', 500, 900, .12, .15); Hud.t = 0; }","if (me) { Sound.play('clank', .4, undefined, 0, { rate: .7 }); Sound.play('clank', .3, undefined, 0, { rate: .95, delay: .11 }); Hud.t = 0; }")
s=s.replace("Hud, Pick, SPOTS,","Hud, Pick, SPOTS, SITES, OBST, lying, Sound, Waves, now,")
for w in ['stats\\b','zoneNear','zoneFar','t_\\(','slots\\[2','CAMPS\\[','near \\*= ']:
    for m in re.finditer(w,s): print('LEFT',w,s[max(0,m.start()-50):m.end()+50].replace('\n','⏎'))
open('index.html','w').write(s)
# ---------- parachute boxes ----------
D=open('drops.js').read()
i=s.index("const Pick = {\n"); j=s.index("\n};\n",i)+4; s=s[:i]+D+s[j:]
sub("n: 0, back: 0 });","n: 0, down: 0 });"); s=s.replace("s.back <= now()","s.down <= now()").replace("p.back <= now()","p.down <= now()")
sub("pickupSeconds: 14, pickupGap: 62, ","pickupSeconds: 8, dropSeconds: 11, dropSpeed: 3.2, boxBullets: 10, dropWindow: [28, 125], pickupGap: 62, ")
sub("// seconds until a pickup returns, metres between them","// seconds until a new box drops, seconds it falls, metres per second; bullets to break one (a missile counts as half); a new zone's boxes land between these seconds after it is marked; metres between boxes")
sub("if (kind === 'g') { if (Number.isInteger(d) && SPOTS[d]) Pick.take(d); return; }","if (kind === 'g') { if (Array.isArray(d) && Number.isInteger(d[0]) && SPOTS[d[0]] && Number.isInteger(d[1])) Pick.take(d[0], d[1]); return; } if (kind === 'd') { if (Array.isArray(d) && Number.isInteger(d[0]) && SPOTS[d[0]] && num(d[1], 0, 10)) Pick.damage(d[0], num(d[1], 0, 10)); return; }")
sub("/^[amghkbrfq]$/","/^[amghkbrfqd]$/")
sub("    if (M.ph === 'race') { if (was === 'fight' && lead)","    if (M.ph === 'race') { Pick.waves(M.f, now() - (B$.raceSeconds - M.t)); if (was === 'fight' && lead)")
# the pointer can also lock on to a box
sub("if (d < 46 && d < bd) { bd = d; O = F; } } this.lockOn = O; if (O) {","if (d < 46 && d < bd) { bd = d; O = F; } } this.lockOn = O; this.box = -1; if (!O) for (const i of Pick.down) { const p = Pick.at(SPOTS[i]); if (!p || Math.hypot(p[0] - T.x, p[2] - T.z) > G$.minigun.range) continue; V.set(p[0], p[1] + 1, p[2]).project(camera); if (V.z > 1) continue; const d = Math.hypot((V.x + 1) / 2 * w - mx, (1 - V.y) / 2 * h - my); if (d < 40 && d < bd) { bd = d; this.box = i; } } if (this.box >= 0) { const s = SPOTS[this.box]; this.point(Me, s.x, s.z); return; } if (O) {")
sub("mouse: [0, 0], seen: false,","mouse: [0, 0], seen: false, box: -1,")
sub("this.lockOn = O; const [x, z] = O ?","this.lockOn = O; this.box = -1; const [x, z] = O ?")
# bullets
sub("    const ty = hit ? hit.T.y + 1 : null;","""    let crate = -1; if (F.me) {                // boxes: the one under the pointer, also in the air, or one on the ground that is in the way
      const aim = this.box >= 0 && Pick.at(SPOTS[this.box]); if (aim) { crate = this.box; end = Math.max(1, Math.hypot(aim[0] - m[0], aim[2] - m[2])); hit = null; }
      else for (const i of Pick.down) { const s = SPOTS[i], dx = s.x - m[0], dz = s.z - m[2], l = dx * sn + dz * cs; if (s.down <= now() && l > 1 && l < end && Math.abs(dx * cs - dz * sn) < 1.2) { crate = i; end = l; hit = null; } }
    }
    const high = crate >= 0 ? Pick.at(SPOTS[crate])[1] + .8 : null, ty = high ?? (hit ? hit.T.y + 1 : null);""")
sub("if (y > line + .4) { end = l; hit = null; break; }","if (y > line + .4) { end = l; hit = null; crate = -1; break; }")
sub("    if (real) this.solids(m[0]","    if (real && !(high > m[1] + 4)) this.solids(m[0]"); sub("{ end = l; prop = s; hit = null; } });\n    const ex","{ end = l; prop = s; hit = null; crate = -1; } });\n    if (crate >= 0) { this.hitAt = now(); Pick.hits(crate, 1); }\n    const ex")
sub("ey = hit ? hit.T.y + 1 :","ey = crate >= 0 ? high : hit ? hit.T.y + 1 :"); sub("if (hit || prop) { for (let i = 0; i < 2; i++) Dust","if (hit || prop || crate >= 0) { for (let i = 0; i < 2; i++) Dust")
# missiles
sub("10, G$.launcher.range))]; Net.cast('q', e);","10, G$.launcher.range)), F.me ? this.box : -1]; Net.cast('q', e);")
sub("const [, x, y, z, w, d] = e, g =","const [, x, y, z, w, d, box = -1] = e, g ="); sub("this.rockets.push({ F, x, y, z, w, left: d, g, tick: 0 });","this.rockets.push({ F, x, y, z, w, left: d, g, tick: 0, box });")
sub("n = Math.max(1, Math.ceil(v / 1.5)); let hit = r.left <= v + .01;","n = Math.max(1, Math.ceil(v / 1.5)), up = r.box >= 0 && Pick.at(SPOTS[r.box]); let hit = r.left <= v + .01; if (up) { const dx = up[0] - r.x, dy = up[1] + .8 - r.y, dz = up[2] - r.z, l = Math.hypot(dx, dy, dz) || 1, k = Math.min(1, g.speed * dt / l); r.x += dx * k; r.y += dy * k; r.z += dz * k; r.w = Math.atan2(dx, dz); r.g.position.set(r.x, r.y, r.z); r.g.rotation.set(-Math.asin(clamp(dy / l, -1, 1)), r.w, 0, 'YXZ'); if (Math.random() < dt * 50) Dust.puff(r.x, r.y, r.z, 0, .5, 0, .6, [.8, .76, .72]); if (k < 1) return true; Battle.gone(r); Fx.boom(r.x, r.y - 1, r.z, 4); if (r.F.me) { this.hitAt = now(); Pick.hits(r.box, B$.boxBullets / 2); } return false; } r.box = -1;")
sub("Battle.gone(r); Battle.blast(r.x, r.z, g.radius,","if (r.F.me) for (const i of Pick.down) { const s = SPOTS[i]; if (s.down <= now() && Math.hypot(s.x - r.x, s.z - r.z) < 4.5) Pick.hits(i, B$.boxBullets / 2); } Battle.gone(r); Battle.blast(r.x, r.z, g.radius,")
sub("for (const o of O.V.hull) if (Math.hypot(O.T.x + Math.sin(O.T.yaw) * o - r.x, O.T.z + Math.cos(O.T.yaw) * o - r.z) < O.V.rad + .7) hit = true; }","for (const o of O.V.hull) if (Math.hypot(O.T.x + Math.sin(O.T.yaw) * o - r.x, O.T.z + Math.cos(O.T.yaw) * o - r.z) < O.V.rad + .7) hit = true; if (r.F.me) for (const q of Pick.down) { const s = SPOTS[q]; if (s.down <= now() && Math.hypot(s.x - r.x, s.z - r.z) < 1.6) hit = true; } }")
i=s.index("num(d[5], 1, 300)]; if (!F || F.local"); s=s[:i]+"num(d[5], 1, 300), SPOTS[d[6]] ? d[6] : -1]; if (!F || F.local"+s[i+len("num(d[5], 1, 300)]; if (!F || F.local"):]
sub("(Guns.lockOn ? 'lock ' : '')","(Guns.lockOn || Guns.box >= 0 ? 'lock ' : '')")
sub("Being first pays most, wrecks pay every time, and staying outside costs you points.","Being first pays most, wrecks pay every time, the top wrecker carries a bounty, and staying outside costs you points. Power-ups drop in by parachute.")
for w in ['\\.back\\b','now1']:
    for m in re.finditer(w,s): print('LEFT',w,s[max(0,m.start()-50):m.end()+50].replace('\n','⏎'))
open('index.html','w').write(s)
sub("  const put = (x, z) => { if (inland(x, z) > 50 &&","  const put = (x, z) => { if (inland(x, z) > 50 && !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 2) && !OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < Math.min(o[2], 9)) &&")
open('index.html','w').write(s)
sub("raceSeconds: 75, fightSeconds: 90,","raceSeconds: 70, fightSeconds: 50,"); sub("dropWindow: [28, 125]","dropWindow: [25, 100]")
i=s.index('</style>'); s=s[:i]+"""  @media (max-width: 560px) { #pops { top: 306px !important; } #board { padding: 18px 16px; } #board li { font-size: 15px !important; grid-template-columns: 34px 12px 1fr auto 40px !important; } #board li > * { white-space: nowrap; } }
"""+s[i:]
open('index.html','w').write(s)
