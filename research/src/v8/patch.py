s=open('base.html').read()
def sub(a,b):
    global s
    assert a in s,('missing',a[:120]); s=s.replace(a,b,1)
def cut(a,b,new):
    global s
    assert a in s,('missing',a[:120]); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
sub("const PROTOCOL = 6","const PROTOCOL = 7")
sub("breakSeconds: 60, warning: 20,","breakSeconds: 35, warning: 20,")
sub("flagSeconds: 120, carryDistance: 420, dropRadius: 13,","flagSeconds: 90,        // how long a flag round lasts. Whoever holds the flag drives through arches, one point each\n    archGap: 110, archWidth: 13,                         // the next arch is at least this many metres away; metres between its posts")
sub("flagHealth: 0.15,       // extra Last Stand health per captured flag","flagHealth: 0.01, flagHealthMax: 0.6,                // extra Last Stand health per arch, and the most it can add")
sub("damage the flag carrier's shield takes before the flag drops","second layer of health for whoever holds the flag; when it is gone the flag drops\n    shieldRepair: 2, shieldWait: 3,                      // it repairs itself by this much per second, this many seconds after the last hit")
sub("Capture five flags, wreck your friends, then be the last car standing.","Hold the flag and drive through the arches to score, wreck your friends, then be the last car standing.")
# ---- arches
sub("t2: false };","t2: false, r: {} };"); sub("t2: M.t2 ? 1 : 0 }); },","t2: M.t2 ? 1 : 0, r: M.r }); },")
cut("    let d = null, ds = 1e9; for (let i = 0; i < 60; i++) { const p = any()","\n  },","    M.f = [Math.round(best.x), Math.round(best.z)]; M.d = null; M.r = {};")
sub("equally far from everyone, with the drop point across the map","equally far from everyone")
sub("  freeFlag(T) {","""  // The next arch: the closest stretch of trail that is far enough away, rather ahead of the car than behind it
  nextArch(C) {
    const T = C.T, sin = Math.sin(T.yaw), cos = Math.cos(T.yaw); let best = null, bs = 1e9;
    for (const R of ROADS) for (let i = 0; i + 1 < R.pts.length; i++) {
      const a = R.pts[i], b = R.pts[i + 1], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, dx = x - T.x, dz = z - T.z, d = Math.hypot(dx, dz); if (d < B$.archGap || inland(x, z) < 50 || campAt(x, z, 2) || (M.d && Math.hypot(x - M.d[0], z - M.d[1]) < 60) || RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < 16)) continue;
      const s = d * (1.5 - .5 * (dx * sin + dz * cos) / d); if (s < bs) { bs = s; best = [Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(Math.atan2(b.x - a.x, b.z - a.z) * 100) / 100]; }
    }
    M.d = best; this.archWas = null;
  },
  throughArch(C) {                             // did the car cross the line between the posts since the last frame?
    if (!M.d) return false; const [x, z, w] = M.d, dx = C.T.x - x, dz = C.T.z - z, sn = Math.sin(w), cs = Math.cos(w), f = dx * sn + dz * cs, l = dx * cs - dz * sn, p = this.archWas; this.archWas = [f, l]; if (!p || Math.abs(f - p[0]) > 40 || (f > 0) === (p[0] > 0)) return false;
    return Math.abs(lerp(p[1], l, p[0] / (p[0] - f || 1))) < B$.archWidth / 2 + 1;
  },
  onArch(id, n) {                              // runs in every browser
    const F = this.byId(id); if (!F) return; const T = F.T; Fx.ring(T.x, T.y, T.z, 16, '#57e08a', .7); if (F.local) nitro(F, .08);
    if (F === Me && game.mode === 'play') { Stunts.add(`Arch ${n}`, 150, .5); Sound.chime(3 + n % 4); } else Sound.blip('triangle', 700, 1050, .12, .1 * clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 200, 0, 1));
  },
  freeFlag(T) {""")
sub("M.c = ''; M.f = [Math.round(T.x * k), Math.round(T.z * k)];","M.c = ''; M.d = null; M.f = [Math.round(T.x * k), Math.round(T.z * k)];")
cut("if (Math.hypot(C.T.x - M.d[0], C.T.z - M.d[1]) < B$.dropRadius)"," }\n      else for (const F of L)","if (!M.d) { this.nextArch(C); this.tell(); } if (this.throughArch(C)) { M.s[C.id] = (M.s[C.id] || 0) + 1; M.r[C.id] = (M.r[C.id] || 0) + 1; this.nextArch(C); this.tell(); Hud.t = 0; }")
sub("{ M.c = F.id; this.tell(); Hud.t = 0; break; }","{ M.c = F.id; this.nextArch(F); this.tell(); Hud.t = 0; break; }")
sub("      if (M.t <= 0 && !M.c) { M.w = ''; this.next(); } else if (M.t < -45) { M.w = ''; this.next(); }","      if (M.t <= 0) { M.w = Object.keys(M.r).filter(id => this.byId(id)).sort((a, b) => M.r[b] - M.r[a])[0] || ''; this.next(); }")
sub("(1 + B$.flagHealth * (M.s[F.id] || 0))","(1 + Math.min(B$.flagHealthMax, B$.flagHealth * (M.s[F.id] || 0)))")
cut("if (M.w) { notice(`${name} captured the flag`","if (w && w.local && !w.me)","if (M.w) { const n = M.r[M.w] || 0; notice(`${name} won the round with ${n} arch${n === 1 ? '' : 'es'}`, '#57e08a'); if (M.w === Me.id && playing) { Stunts.add('Flag round won', 500, 1); truck.boost = 1; } ")
sub("{ w.T.boost = 1; w.hp = Math.min(w.max, w.hp + w.max * .25); }","w.T.boost = 1;"); sub("'Nobody captured the flag'","'Nobody reached an arch'")
sub("d.ph === 'flag' && !pt(d.d)) return;",") return;"); s=s.replace("&& !f || ) return;","&& !f) return;")
sub("this.heard = performance.now(); const was = M.ph,","this.heard = performance.now(); const pd = pt(d.d), yw = pd && num(d.d[2], -7, 7), oldS = M.s, oldC = M.c, r = {}; if (d.r && typeof d.r === 'object') for (const [k, v] of Object.entries(d.r).slice(0, 30)) r[k] = num(v, 0, 999) | 0; const was = M.ph,")
sub("s[k] = num(v, 0, 99) | 0;","s[k] = num(v, 0, 999) | 0;"); sub("d: pt(d.d), c:","d: pd && yw !== null ? [...pd, yw] : null, r, c:")
sub("t2: !!d.t2 });","t2: !!d.t2 }); if (d.ph === 'flag' && was === 'flag' && oldC && M.c === oldC && s[oldC] === (oldS[oldC] || 0) + 1) this.onArch(oldC, r[oldC] || 1);")
sub("this.nextArch(C); this.tell(); Hud.t = 0; }","this.onArch(C.id, M.r[C.id]); this.nextArch(C); this.tell(); Hud.t = 0; }")
# the arch itself, two scrap towers and a beam
sub("    this.zoneG = drape(","""    { const W2 = B$.archWidth / 2 + .7, b = new Builder(); both(k => { b.box(1.1, 11, 1.1, '#6b5140', { p: [W2 * k, 2.5, 0] }).box(1.7, 1.2, 1.7, '#5b6470', { p: [W2 * k, .5, 0] }).box(1.4, .5, 1.4, '#57e08a', { p: [W2 * k, 4.2, 0] }).beam([W2 * k, 5.2, 0], [(W2 - 2.4) * k, 7.8, 0], .35, '#5b6470').cyl(.75, .75, .5, 10, '#2c2430', { p: [W2 * k, 1.9, .75], r: [Math.PI / 2, 0, 0] }); });
      b.box(B$.archWidth + 3.4, 1.7, .7, '#57e08a', { p: [0, 8.3, 0] }).box(B$.archWidth + 4, .35, 1.1, '#5b6470', { p: [0, 9.3, 0] }).box(B$.archWidth + 4, .35, 1.1, '#5b6470', { p: [0, 7.3, 0] }); for (let i = -2; i <= 2; i++) b.box(.5, 1.5, .8, '#fff5e1', { p: [i * 2.7 - .35, 8.3, 0], r: [0, 0, .5], ink: false }); b.skull(0, 9.6, .3, 1.5);
      this.arch = new THREE.Group(); this.arch.add(new THREE.Mesh(b.build(), propMat), new THREE.Mesh(b.hull(), inkMat)); this.arch.children[1].name = 'ink'; this.arch.children[0].castShadow = true; this.arch.visible = false; scene.add(this.arch); }
    this.zoneG = drape(""")
cut("    this.zoneG = drape(","\n","    this.beamD.scale.set(1.3, 420, 1.3);")
sub("this.beamF, this.beamD, this.zone, this.storm]","this.beamF, this.beamD, this.storm]")
cut("    const D = M.ph === 'flag' && M.d; this.zone.visible","\n","""    const D = M.ph === 'flag' && M.d; this.arch.visible = this.beamD.visible = !!D; if (D) { const k = M.d.join(), gy = groundAt(M.d[0], M.d[1]); if (this.archKey !== k) { this.archKey = k; this.archAt = now(); } const q = clamp((now() - this.archAt) / .45, 0, 1), e = 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2; this.arch.position.set(M.d[0], gy, M.d[1]); this.arch.rotation.y = M.d[2]; this.arch.scale.set(1, Math.max(.02, e), 1); this.beamD.position.set(M.d[0], gy + 218, M.d[1]); this.beamD.material.opacity = .3 + .1 * Math.sin(now() * 4); }""")
sub("if (M.ph === 'flag') dot(M.d[0], M.d[1], '#57e08a', 'M12 21L3 10h5V3h8v7h5z');","if (M.ph === 'flag' && M.d) dot(M.d[0], M.d[1], '#57e08a', 'M3 22V9a9 7 0 0 1 18 0v13h-5V10a4 4 0 0 0-8 0v12z');")
sub("if (M.c === b.id) return M.d;","if (M.c === b.id && M.d) { const [x, z, w] = M.d, f = (T.x - x) * Math.sin(w) + (T.z - z) * Math.cos(w), far = d(x, z), side = f > 0 ? 1 : -1, k = far > 45 ? 12 : -14; return [x + Math.sin(w) * side * k, z + Math.cos(w) * side * k]; }")
sub("a = M.c === Me.id ? 'Take it to the green beam'","a = M.c === Me.id ? 'Drive through the arches'")
sub("left > -1 || M.ph !== 'flag' ? b : 'Overtime'","b"); sub("`${M.s[Me.id] || 0} flags, ${Battle","`${M.s[Me.id] || 0} arches, ${Battle")
sub("mine ? 'Drop point' : 'Flag'","mine ? 'Arch' : 'Flag'"); sub("(mine || !M.c || Battle.byId(M.c));","(mine ? !!M.d : !M.c || Battle.byId(M.c));"); sub("or to the drop point when you carry it","or to the next arch when you carry it")
sub("toast('The flag is up. Go and get it')","toast('The flag is up. Hold on to it')")
sub("if (M.c) { const C = Battle.byId(M.c); if (C &&","if (M.c) { const C = Battle.byId(M.c), away = C ? d(C.T.x, C.T.z) : 0; if (!b.slots.some(k => k) && away > 45) { let q = null, qd = 130; for (const s of SPOTS) { const e = d(s.x, s.z); if (s.back <= now() && e < qd && e > 6 && Math.hypot(s.x - C.T.x, s.z - C.T.z) < away + 40) { qd = e; q = s; } } if (q) return [q.x, q.z]; } if (C && M.d && b.bot % 2 === 0 && away > 60 && d(M.d[0], M.d[1]) > 14) return M.d; if (C &&")
sub('carrierSpeed: 0.86,','carrierSpeed: 0.84,')
sub('flagShield: 80,','flagShield: 70,')
sub('if (b.hp < b.max * .3 && has(GHOST) >= 0 && close(60)','if ((b.hp < b.max * .3 || (M.c && M.c !== b.id)) && has(GHOST) >= 0 && close(60)')
sub('const T = b.T, V = b.V, m = b.mind, t = now(), g =','const T = b.T, V = b.V, m = b.mind, t = now(); T.fighter = b; const g =')
sub('return [C.T.x + C.T.vx * .6,','{ if (d(C.T.x, C.T.z) < 45) b.mind.push = now() + .5; return [C.T.x + C.T.vx * .6,')
sub('C.T.z + C.T.vz * .6]; }','C.T.z + C.T.vz * .6]; } }')
# ---- the shield is a second layer of health
sub("else { F.armed = false; F.guard = 0; } },","else { F.armed = false; F.guard = 0; } },\n  repair(F, dt) { if (F.guard > 0 && now() - (F.guardHit ?? -9) > B$.shieldWait) F.guard = Math.min(B$.flagShield, F.guard + B$.shieldRepair * dt); },")
sub("F.guard = Math.max(0, F.guard - dmg);","F.guardHit = now(); F.guard = Math.max(0, F.guard - dmg);")
sub("this.arm(F); if (M.c === F.id) F.fx.invis = 0;","this.arm(F); this.repair(F, dt); if (M.c === F.id) F.fx.invis = 0;")
sub("F.hp = Math.min(F.max, F.hp + F.max * .4);","F.hp = Math.min(F.max, F.hp + F.max * .4); if (F.guard > 0) F.guard = Math.min(B$.flagShield, F.guard + B$.flagShield * .4);")
sub("if (b.hp < b.max * .55 && has(FIX) >= 0)","if ((b.hp < b.max * .55 || (b.guard > 0 && b.guard < B$.flagShield * .5)) && has(FIX) >= 0)")
sub("M9 3h6v6h6v6h-6v6H9v-6H3V9h6z","M22.700 19l-9.100-9.100c.9-2.300.4-5-1.500-6.900-2-2-5-2.400-7.400-1.300L9 6 6 9 1.600 4.700C.4 7.100.9 10.100 2.900 12.100c1.900 1.900 4.600 2.400 6.900 1.500l9.100 9.100c.4.4 1 .4 1.400 0l2.300-2.300c.5-.4.5-1.100.1-1.400z")
sub('<div id="hpbar"><i id="hp"></i><em id="gd"></em>','<div id="gbar" hidden><em id="gd"></em><span id="gdn"></span></div><div id="hpbar"><i id="hp"></i>')
cut("setText($('hpn'), Me.guard > 0 ?","\n","$('gbar').hidden = !(Me.guard > 0); setText($('gdn'), `Shield ${Math.ceil(Me.guard)}`); setText($('hpn'), String(Math.ceil(Math.max(0, Me.hp))));")
cut("const q2 = F.guard > 0, w = `scaleX","const k = F.slots[F.sel]; if (sl.k","const q2 = F.guard > 0, g2 = q2 ? Math.round(F.guard / B$.flagShield * 100) + '%' : '', w = `scaleX(${clamp(F.hp / F.max, 0, 1).toFixed(2)})`, col = F.hp < F.max * .3 ? '#ff5a45' : '#7fdc90'; if (hp.w !== w + col + g2) { hp.w = w + col + g2; hp.firstChild.style.transform = w; hp.firstChild.style.background = col; hp.style.setProperty('--g', g2 || '0%'); L.classList.toggle('guarded', q2); } ")
sub("</style>","""  #gbar { position: relative; height: 16px; border-radius: 8px; background: rgba(44,36,48,.6); overflow: hidden; margin-top: 12px; } #gdn { position: absolute; inset: 0; font-size: 11.5px; font-weight: 800; line-height: 16px; color: #2c2430; } #gbar:not([hidden]) + #hpbar { margin-top: 4px; }
  #labels .guarded u { position: relative; overflow: visible; height: 6px; margin-top: 11px; box-shadow: none; } #labels .guarded u::after { content: ''; position: absolute; left: 0; top: -8px; height: 6px; width: var(--g); border-radius: 3px; background: #ffd23e; }
</style>""")
# ---- momentum
sub("    coastDrag: 0.22,","    momentum: 55,           // km/h that the heaviest vehicle adds to its top speed by keeping its foot down; light ones add almost nothing\n    coastDrag: 0.22,")
sub("function stepTruck(h, input) {","""/* Momentum: 0..1, fills while the throttle stays down. The heavier the vehicle, the longer that takes and the more speed it adds */
const heavy = V => clamp(Math.log(V.weight / .9) / Math.log(9.5 / .9), 0, 1);
function momentum(T, V, h, gas, vF) {          // returns the extra top speed in m/s
  const H = heavy(V), base = V.top / 3.6; let m = T.mom || 0;
  if (gas && vF > base * .45 * (1 + m * .5)) m += h / (3 + 5 * H); else if (!gas) m -= h / (1.5 + 4 * H); else m -= h * 1.2;
  T.mom = clamp(m, 0, 1); return T.fighter && M.c === T.fighter.id ? 0 : T.mom * H * CONFIG.truck.momentum / 3.6;   // the flag costs you your momentum
}
function stepTruck(h, input) {""")
sub("C.topSpeed) / 3.6 * surf.speed * slowed(T);\n","C.topSpeed) / 3.6 * surf.speed * slowed(T) + momentum(T, car, h, input.throttle > 0 && !input.brake, vF) * slowed(T);\n")
sub("(input.throttle || input.brake ? 0 : C.coastDrag)","(input.throttle || input.brake ? 0 : C.coastDrag * (1.35 - heavy(car)))")
sub("* lerp(.78, .96, B$.botSkill) * slowed(T); if (thr > 0)","* lerp(.78, .96, B$.botSkill) * slowed(T) + momentum(T, V, h, thr > .9, vF) * slowed(T); if (thr > 0)")
sub("bar('Speed', (v.boost - 120) / 95)","bar('Speed', (v.top + heavy(v) * CONFIG.truck.momentum - 125) / 55)")
sub("clamp(kmh / DRIVE.boostSpeed, 0, 1)","clamp(kmh / (DRIVE.boostSpeed + heavy(car) * CONFIG.truck.momentum), 0, 1)")
open('index.html','w').write(s)
