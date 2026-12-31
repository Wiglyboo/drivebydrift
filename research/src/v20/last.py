import re
def strip(s):
    """takes the colosseum out again and hands its places in the match code to Last"""
    def cut(a, z, b=''):
        nonlocal s
        assert s.count(a) == 1, (s.count(a), a); i = s.find(a); j = s.find(z, i); assert j > 0, z; s = s[:i] + b + s[j:]
    def sub(a, b):
        nonlocal s
        assert s.count(a) == 1, (s.count(a), a); s = s.replace(a, b)
    cut("  arena: {                  // Arena", "  race: {                   // Death race", LAST_CONFIG)
    cut("const P$ = CONFIG.arena, PIT", "const campGrid")
    sub("c.kind === 'pit' ? 0 : c.site ? (c.kind ? .14 : .3)", "c.site ? (c.kind ? .14 : .2)"); sub(" PIT.H = PIT.camp.H;", "")
    cut("  if (Math.abs(x - PIT.X) < PIT.R + 6", "  return h;")
    cut("  // the colosseum: kickers", "  // Scrap Arena: four kickers"); cut("  if (c.kind === 'pit') {", "  const n = c.sheds, big"); cut("  pillar: { max:", "  spikes: { max:")
    cut("// the colosseum has its own:", "const LANES = "); sub("s.lap || s.pit ?", "s.lap ?"); sub(" || Pit.on && !s.pit ? 1e9", " ? 1e9")
    cut("const MODES = ['lap'", "const Race = {   ", LAST)
    sub("  Pit.wall(T, V); if (!Race.on)", "  if (!Race.on)"); sub("const close = Pit.view(cam.pos); ", ""); sub("Math.max(cam.lift * .75, close * .9)", "cam.lift * .75")
    sub(" if (!hit && Pit.hits(r.x, r.y, r.z)) hit = true;", ""); sub(" || Pit.column(m.x, m.y, m.z)", ""); sub("if (Pit.on) Pit.cheer = 1; ", ""); sub(" Pit.init();", ""); sub(" Pit.update(dt, uTime.value);", "")
    sub(" if (Pit.on) Pit.chart(c, X, Y, k);", ""); sub("    if (Race.on || Pit.on) { const H = M.h", "    if (Race.on) { const H = M.h"); sub(" if (Pit.on) return Pit.goal(b);", "")
    sub("Pit, PIT, P$, SPOTS, ", "Last, L$, SPOTS, HOP, "); sub("this.game === 'pit' ? P$.cars", "this.game === 'last' ? L$.cars"); sub("M.g === 'pit'", "M.g === 'last'")
    sub("M.ph === 'fight' && M.t > P$.lateSeconds", "M.ph === 'fight' && M.t > L$.seconds - L$.lateSeconds")
    sub("Pit.slot(i % P$.cars)", "Last.slot(i, F)")
    s = s.replace("Pit.", "Last."); left = re.findall(r".{40}\b(?:PIT|P\$)(?![\w]).{20}", s); assert not left, left[:3]
    return s
LAST_CONFIG = """  last: {                   // Last man standing: a few lives each in one big stretch of desert, whoever is left at the end wins
    lives: 3, cars: 8,
    seconds: 420, endSeconds: 14, lateSeconds: 15,       // longest match, final standings, how long you can still drop in
    alone: 30,              // seconds the computer drivers get to finish once every person is out
    ring: .6,               // where the cars start, share of the way from the middle to the edge
  },
"""
LAST = r"""const L$ = CONFIG.last, MODE = () => 'last';
const Last = {                                 // Last man standing. Lives are the deaths the host has counted, so nothing extra has to be sent
  get on() { return M.g === 'last' && M.ph !== 'lobby'; },
  left(F) { return Math.max(0, L$.lives - Math.max(M.x[F.id] || 0, F.local ? F.lost || 0 : 0)); },
  out(F) { return this.on && !this.left(F); },
  field() { return Battle.fighters().filter(F => M.a.includes(F.id)); },   // everyone who took part and is still here, without people who only watch
  alive() { return this.field().filter(F => !this.out(F)); },
  near(F, x, z) { const was = F.fell; F.fell = [x, z]; const p = Battle.comeBack(F); F.fell = was; return p || [x, z, Math.atan2(M.f[0] - x, M.f[1] - z)]; },
  slot(i, F) { const a = (i + .5) / L$.cars * TAU, r = B$.zoneRadius * L$.ring; return this.near(F, M.f[0] + Math.sin(a) * r, M.f[1] + Math.cos(a) * r); },
  back(F) {                                    // after a wreck: the same place, but inside the zone
    if (!F.fell) return this.slot(Math.floor(Math.random() * L$.cars), F); let [x, z] = F.fell; const dx = x - M.f[0], dz = z - M.f[1], d = Math.hypot(dx, dz), R = B$.zoneRadius - 18; if (d > R) { x = M.f[0] + dx / d * R; z = M.f[1] + dz / d * R; } return this.near(F, x, z);
  },
  begin() { const L = SITES.filter(c => !c.kind && c !== this.site), c = this.site = L[Math.floor(Math.random() * L.length)]; Object.assign(M, { f: [Math.round(c.X), Math.round(c.Z)], d: [Math.round(c.X), Math.round(c.Z), 0], k: {}, q: {}, x: {}, h: '', i: 0, s: {}, r: {}, w: '', u: 1, a: Battle.shuffled() }); M.n++; Battle.phase('start', B$.startSeconds); },
  run(dt) {                                    // host only
    M.t -= dt; const late = M.t > L$.seconds - L$.lateSeconds;
    if (M.ph === 'fight') {
      if (late) for (const F of Battle.fighters()) if (!F.dead && !F.wait && !M.a.includes(F.id)) M.a.push(F.id);
      const L = this.field(), A = L.filter(F => !this.out(F)), gone = L.filter(F => this.out(F) && !M.r[F.id]).sort((a, b) => Battle.kills(a.id) - Battle.kills(b.id)); gone.forEach((F, i) => { M.r[F.id] = A.length + gone.length - i; this.gone(F.id); }); if (gone.length) Battle.tell();
      if (A.length < 2 && M.a.length > 1) M.t = Math.min(M.t, 1.5); else if (A.length && A.every(F => F.bot >= 0)) M.t = Math.min(M.t, L$.alone);
    }
    if (M.t <= 0) {
      if (M.ph === 'start') Battle.phase('fight', L$.seconds); else if (M.ph === 'fight') { this.table().forEach((F, i) => { M.r[F.id] ||= i + 1; }); M.w = Object.keys(M.r).find(id => M.r[id] === 1) || ''; Battle.phase('end', L$.endSeconds); }
      else { M.f = M.d = null; M.b = []; Battle.phase('lobby', Lobby.kind === 'public' ? CONFIG.lobby.publicSeconds : 0); return; }
    }
    if (M.ph === 'start' || M.ph === 'fight' && late) Battle.crew(); if (performance.now() - Battle.sent > 1000) Battle.tell();
  },
  gone(id) { const F = Battle.byId(id); Hud.t = 0; if (F && F !== Me && game.mode === 'play') notice(`${F.name} is out`, PAINTS[F.paint]); },   // every browser: someone has no lives left
  table() { const o = F => M.r[F.id] || 0; return this.field().sort((a, b) => o(a) - o(b) || this.left(b) - this.left(a) || Battle.kills(b.id) - Battle.kills(a.id) || (a.id < b.id ? -1 : 1)); },
  track(F, dt, t) {                            // outside the zone: after a few seconds homing missiles come down
    const outside = M.ph === 'fight' && !F.dead && !F.paused && Battle.toZone(F.T) > 0; F.losing = outside; if (!F.local) return; if (!outside || on(F, 'safe')) { F.off = 0; F.sky = 0; return; } F.off = (F.off || 0) + dt; if (F.off >= R$.offSeconds && t > (F.sky || 0)) { F.sky = t + R$.skyEvery; Net.cast('z', F.id); Race.strike(F); }
  },
  tally(F) { const n = this.left(F), k = Battle.kills(F.id); return `${n ? `${n} ${n === 1 ? 'life' : 'lives'} left` : 'Out'}, ${k} kill${k === 1 ? '' : 's'}`; },
};
"""
def last(sub, cut):
    sub("PROTOCOL = 15", "PROTOCOL = 100")       # its own rooms, never mixed with the main game
    # ===== rules =====
    sub("this.game = kind === 'public' ? 'lap' : MODE(this.mode);", "this.game = MODE();"); sub("mode: load('mode', 'lap'), game: 'lap'", "mode: 'last', game: 'last'")
    sub("small = 'An Arena match is about to end. You join the next one.';", "small = 'A match is on. You join the next one.';")
    sub("$('optMode').hidden = !(this.ai || k === 'private') || run || !st;", "$('optMode').hidden = true;")
    sub("'Death race, 3 laps. Starts by itself, and AI drivers take the empty places.'", "`Last man standing, ${L$.lives} lives. Starts by itself, and AI drivers take the empty places.`")
    sub("    if (Last.on) { F.losing = false; return; }", "    if (Last.on) { Last.track(F, dt, t); return; }")
    sub("if (Last.on) return this.fighters().sort((a, b) => this.kills(b.id) - this.kills(a.id) || (M.x[a.id] || 0) - (M.x[b.id] || 0));", "if (Last.on) return Last.table();")
    sub("    if (Race.on) { M.h = ''; return; }", "    if (Race.on || Last.on) { M.h = ''; return; }")
    sub("F.fell = null; this.revive(F); } if (playing)", "F.fell = null; F.lost = 0; F.off = 0; this.revive(F); } if (playing)")
    sub("'Most wrecks wins'", "`${L$.lives} lives each. The last one left wins`")
    sub("truck.boost = B$.nitroStart; Me.fell = null; Me.wait = false;", "truck.boost = B$.nitroStart; Me.fell = null; Me.wait = false; Me.lost = 0;")
    sub("wreck(F, by) { F.hp = 0;", "wreck(F, by) { F.lost = (F.lost || 0) + 1; F.hp = 0;")
    sub("if (Me.dead && (Me.wait ?", "if (Me.dead && !(Last.out(Me) && !Me.wait) && (Me.wait ?"); sub("if (b.local && b.dead && t > b.wake", "if (b.local && b.dead && !Last.out(b) && t > b.wake")
    sub("    if (same) for (const id in M.r) if (!old[id]) this.arrived(id, M.r[id]);", "    if (same && M.ph === 'fight') for (const id in M.r) if (!old[id]) Last.gone(id);")
    sub("if (F && !F.local && Race.on && game.mode", "if (F && !F.local && (Race.on || Last.on) && game.mode")
    # ===== what you see =====
    sub("lost = Race.on && M.ph === 'race' && !Me.dead", "lost = (Race.on && M.ph === 'race' || Last.on && M.ph === 'fight') && !Me.dead"); sub("'You cut the track, go back' : 'Back on the track'", "'You cut the track, go back' : Last.on ? 'Back in the zone' : 'Back on the track'")
    sub("`Zone ${M.i + 1}, ${fmtD(far)}`", "`Fight zone, ${fmtD(far)}`"); sub("'The arena opens in'", "'The fight starts in'")
    cut("else if (Last.on) { const L = Battle.table()[0];", " else a = Me.dead ? z :", "else if (Last.on) { const n = Last.alive().length; hot = n < 3; a = M.t < 60 ? 'Time is running out' : Last.out(Me) ? `You finished ${ord(M.r[Me.id] || n + 1)}` : `${n} left`; }")
    sub("setText($('best'), Race.on || Last.on ? Race.tally(Me)", "setText($('best'), Last.on ? Me.wait ? 'Watching' : Last.tally(Me) : Race.on ? Race.tally(Me)"); sub("setText(kl, Race.on || Last.on ? Race.tally(F)", "setText(kl, Last.on ? `${Battle.kills(F.id)} kill${Battle.kills(F.id) === 1 ? '' : 's'}` : Race.on ? Race.tally(F)")
    sub("setText(kl, String(Battle.kills(p.id))); setText(dt, String(M.x[p.id] || 0));", "setText(kl, M.a.includes(p.id) ? String(Last.left(p)) : ''); setText(dt, String(Battle.kills(p.id)));"); sub("<span>Kills</span><span>Deaths</span>", "<span>Lives</span><span>Kills</span>")
    sub("n = Me.wait ? `You join ${Lobby.when()}` :", "n = Me.wait ? `You join ${Lobby.when()}` : Last.out(Me) ? `You finished ${ord(M.r[Me.id] || Last.alive().length + 1)}` :"); sub("Me.wait ? 'Waiting' : 'Wrecked'", "Me.wait ? 'Waiting' : Last.out(Me) ? 'You are out' : 'Wrecked'")
    sub("Last.on ? 330 : 760", "Last.on ? 640 : 760")
    cut('  <p class="rules"><b>Arena.</b>', "Drive over a power-up", '  <p class="rules"><b>Last man standing.</b> Three lives each, in one big stretch of desert. Lose them all and you are out, and the last one left wins. Leave the zone for more than 5 seconds and homing missiles come down on you.</p><p class="rules"><b>Dodge.</b> Press E with a direction: left or right rolls you sideways, W throws you forward, S backward. On its own it hops. It also shakes off a homing missile. Hold Shift in a turn to swing the back round.</p><p class="rules">')
    sub('<div class="opt"><span>Steering help</span>', '<div class="opt" style="display:none"><span>Steering help</span>')
    sub("clamp(load('camera', 0) | 0,", "clamp(load('cameraLast', 1) | 0,"); sub("store('camera', cam.view)", "store('cameraLast', cam.view)")
    # ===== a bigger zone =====
    sub("zoneRadius: 160,", "zoneRadius: 240,")
    sub("n = c.kind ? 5 : 7; for (let k = 0; k < n; k++) for (let t = 0; t < 30; t++)", "n = c.kind ? 5 : 15; for (let k = 0; k < n; k++) for (let t = 0; t < 40; t++)"); sub("lerp(35, 132, R()), x = c.X", "Math.sqrt(lerp(30 * 30, (SITE_R - 28) ** 2, R())), x = c.X")
    sub("lerp(r0 * r0, 150 * 150, R())", "lerp(r0 * r0, (inner ? 150 : SITE_R - 12) ** 2, R())"); sub("const many = (n, r, fn) => { for (let i = 0; i < n; i++) spot(r, fn); }, inner = r0 > 50;", "const inner = r0 > 50, many = (n, r, fn) => { for (let i = 0; i < n * (inner || n < 2 ? 1 : 1.8); i++) spot(r, fn); };")
    sub("for (let i = 0; i < 4; i++) { const a = R() * TAU, r = lerp(Math.max(r0, 60), 135, R())", "for (let i = 0; i < (inner ? 4 : 8); i++) { const a = R() * TAU, r = lerp(Math.max(r0, 60), inner ? 135 : SITE_R - 25, R())"); sub("for (let i = 0; i < 26; i++) { const a = R() * TAU, q = Math.sqrt(R()) * 156;", "for (let i = 0; i < (inner ? 26 : 60); i++) { const a = R() * TAU, q = Math.sqrt(R()) * (inner ? 156 : SITE_R - 4);")
    sub("for (let i = 0; i < 13; i++) { const a = i * 2.4 + c.yaw, r = 34 + i * 8.6,", "for (let i = 0; i < (c.kind ? 13 : 24); i++) { const a = i * 2.4 + c.yaw, r = c.kind ? 34 + i * 8.6 : Math.sqrt((i + .6) / 24) * (SITE_R - 20),")
    # ===== manoeuvres before speed =====
    sub("    acceleration: 1.6, ", "    pace: 0.62,             // top speeds of every vehicle times this. The table below keeps their differences\n    acceleration: 1.6, ")
    sub("    brake: 24, ", "    brake: 40, "); sub("    momentum: 55, ", "    momentum: 26, "); sub("    coastDrag: 0.22, ", "    coastDrag: 0.6, "); sub("    gravity: 19, ", "    gravity: 22, "); sub("    reverseSpeed: 32, ", "    reverseSpeed: 46, ")
    sub("    slowTurn: 1.9, ", "    slowTurn: 3.1, "); sub("    sideForce: 34, ", "    sideForce: 54, "); sub("    response: 11, ", "    response: 17, ")
    sub("    grip: 1.25, ", "    grip: 1.7, "); sub("    handbrakeTurn: 1.55, ", "    handbrakeTurn: 1.75, "); sub("    carry: 0.62, ", "    carry: 0.85, ")
    for a, b in (("'Packed trail',  grip: 7.4", "'Packed trail',  grip: 12"), ("'Ramp',          grip: 6.6", "'Ramp',          grip: 11"), ("'Loose sand',    grip: 3.1, drag: 0.06, speed: 0.90", "'Loose sand',    grip: 8.5, drag: 0.03, speed: 0.95"), ("'Hard pan',      grip: 5.2", "'Hard pan',      grip: 11")): sub(a, b)
    sub("  air: {                    // tricks while airborne", """  hop: {                    // the dodge: one key and a direction. A short hop with a roll or a flip, no flying
    up: 6.4, side: 13, ahead: 10, back: 12, straight: 7.2,   // m/s: upwards, sideways, forward, backward, upwards without a direction
    seconds: .46, rest: 1.3, // length of the roll, time after landing until the next one
    evade: .7,              // a homing missile loses you this many seconds after a dodge
  },
  air: {                    // tricks while airborne""")
    sub("for (const k in VEH) VEH[k].engine =", "for (const k in VEH) { VEH[k].top *= CONFIG.truck.pace; VEH[k].boost *= CONFIG.truck.pace; VEH[k].turn = lerp(1, VEH[k].turn, .7); } for (const k in VEH) VEH[k].engine =")
    sub("(v.top + heavy(v) * CONFIG.truck.momentum - 125) / 55)", "(v.top + heavy(v) * CONFIG.truck.momentum - 78) / 34)")
    sub("k = h * (back ? 14 : Math.abs(T.steer) < .5 ? 8 : 3);", "k = h * (back ? 22 : Math.abs(T.steer) < .5 ? 14 : 9);")
    sub("k = 1 - .86 * Math.min(1, Math.abs(input.steer) * 1.4);", "k = 1 - .98 * Math.min(1, Math.abs(input.steer) * 1.4);")
    sub("vF -= C.engine * 0.7 * input.brake * h;", "vF -= C.engine * 1.1 * input.brake * h;"); sub("vF += C.brake * 0.5 * h;", "vF += C.brake * h;")
    sub("holding ? 0.8 : 0) - T.slide) * damp(input.hand ? 9 : 2.6, h);", "holding ? 0.2 : 0) - T.slide) * damp(input.hand ? 16 : 8, h);")
    sub("clamp(vF / 7, -1, 1) * lerp(1, D.handbrakeTurn, T.slide);", "clamp(vF / 5, -1, 1) * lerp(1, D.handbrakeTurn, T.slide);")
    # the dodge
    sub("function stepTruck(h, input) {", r"""const HOP = {
  // F: you or a computer driver. side: 1 = left, -1 = right. ahead: 1, 0 or -1
  go(F, side, ahead) {
    const T = F.T, H = CONFIG.hop, t = now(), sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), w = 1 / Math.sqrt(1 + heavy(F.V) * 1.2); if (!T.grounded || t < (T.hopNext || 0) || F.dead || on(F, 'jam')) return false;
    const v = side ? [H.side * side, H.ahead * .25 * ahead] : [0, ahead > 0 ? H.ahead : ahead < 0 ? -H.back : 0]; T.vx += (sn * v[1] + cs * v[0]) * w; T.vz += (cs * v[1] - sn * v[0]) * w;
    T.vy = (side || ahead ? H.up : H.straight) * (.55 + .45 * w); T.fly = T.y + .16; T.grounded = false; T.airTime = 0; T.hopAt = t; T.hopNext = 1e9; T.hop = side || ahead ? { f: side ? 0 : ahead, b: -side, k: 0 } : null; T.yawRate *= .3;
    const near = clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 120, 0, 1); if (near) { Sound.blip('sine', 130, 360, .16, .28 * near); for (let i = 0; i < 9; i++) { const a = Math.random() * TAU; Dust.puff(T.x + Math.cos(a), T.y + .2, T.z + Math.sin(a), Math.cos(a) * 5 - T.vx * .2, 1.2, Math.sin(a) * 5 - T.vz * .2, .9, T.surface?.color || DUST); } } return true;
  },
  turn(T, h) { const H = CONFIG.hop, q = T.hop; q.k = Math.min(1, q.k + h / H.seconds); const e = q.k * q.k * (3 - 2 * q.k) * TAU; T.flip = q.f * e; T.barrel = q.b * e; if (q.k >= 1) { T.flip = T.barrel = 0; T.hop = null; } },
  land(T) { if (T.hopNext > 1e8) T.hopNext = now() + CONFIG.hop.rest; if (T.hop) { T.hop = null; T.flip = wrapPi(T.flip); T.barrel = wrapPi(T.barrel); return true; } return false; },
};
function stepTruck(h, input) {""")
    sub("  // wheels on the ground (or on a ramp)\n", "  if (input.hopAt > now() - .16 && HOP.go(Me, input.steer, input.throttle - input.brake)) { input.hopAt = 0; vF = T.vx * sin + T.vz * cos; vL = T.vx * cos - T.vz * sin; }   // pressed a little early counts too\n\n  // wheels on the ground (or on a ramp)\n")
    sub("    const trick = input.hand && T.airTime > .12,", "    const trick = input.hand && T.airTime > .12 && !T.hop,")
    sub("input.steer * .7 + (vF > 5 ?", "input.steer * 1.5 + (vF > 5 && !T.hop ?")
    sub("  if (T.grounded && (T.flip || T.barrel)) {", "  if (T.hop) { T.flipV = T.barrelV = 0; HOP.turn(T, h); }\n  if (T.grounded && (T.flip || T.barrel)) {")
    sub("ok = tilt < A.forgive; if (game.mode === 'play') Stunts.land(T, ok);", "hop = T.hopNext > 1e8, ok = HOP.land(T) || tilt < A.forgive; if (game.mode === 'play' && !hop) Stunts.land(T, ok);")
    sub("input.look = act('look');", "input.look = act('look'); { const q = act('hop'); if (q && !input.hopWas) input.hopAt = now(); input.hopWas = q; }")
    sub("['nitro', 'Nitro', 'Space', ''],", "['nitro', 'Nitro', 'Space', ''], ['hop', 'Dodge, with a direction', 'KeyE', 'KeyQ'],"); sub("[k('gun'), 'Machin", "[k('hop'), 'Dodge, together with a direction'], [k('gun'), 'Machin")
    sub("if (T.boosting && (on(O, 'super') ||", "if (t - (T.hopAt ?? -9) < CONFIG.hop.evade || T.boosting && (on(O, 'super') ||"); sub("'Nitro now!'", "`Dodge! (${keyName(BINDS.hop[0] || BINDS.hop[1])})`")
    sub("setText($('pName'), Me.dead ? '' :", "setText($('pName'), Me.dead ? '' : M.ph === 'start' ? `${keyName(BINDS.hop[0] || BINDS.hop[1])} with a direction: dodge` :")
    # ===== damage and breaking at the lower speeds =====
    sub("ramDamage: 1.35, ramFrom: 5,", "ramDamage: 2.1, ramFrom: 3.4,"); sub("easy: 1.2, tough: 3.6,", "easy: .8, tough: 2.3,"); sub("missileSpeed: 66, missileTurn: 2.6,", "missileSpeed: 50, missileTurn: 2.1,"); sub("range: 130, speed: 85,", "range: 130, speed: 72,")
    # ===== computer drivers =====
    sub("m.t = Race.on || Last.on ? .1 :", "m.t = Race.on ? .1 : Last.on ? .12 :")
    sub("if (Math.random() < B$.botSkill * .7 && T.boost > .1) m.push = t + .9; }", "if (Math.random() < B$.botSkill * .75) m.hop = t + .1 + Math.random() * .25; } if (m.hop && t > m.hop && (!inc || inc.d < 22)) { m.hop = 0; HOP.go(b, Math.random() < .5 ? 1 : -1, 1); } else if (m.foe && !m.hop && T.grounded && t > (m.hopTry || 0)) { m.hopTry = t + 1 + Math.random() * 2; const O = m.foe.T, dx = O.x - T.x, dz = O.z - T.z, d = Math.hypot(dx, dz), a = wrapPi(Math.atan2(dx, dz) - T.yaw); if (d < 11 && Math.random() < B$.botSkill * .8) { if (Math.abs(a) < .35) HOP.go(b, 0, 1); else if (Math.abs(Math.abs(a) - Math.PI / 2) < .5) HOP.go(b, Math.sign(a), 1); } }")
    sub("T.steer += clamp(steer - T.steer, -h * 5, h * 5);", "T.steer += clamp(steer - T.steer, -h * 9, h * 9); const swing = Math.abs(a) > 1 && !rev && vF > 7;"); sub("let steer = clamp(a * 2.4, -1, 1), thr = Math.abs(a) > 1.2 ? .45 : 1;", "let steer = clamp(a * 2.4, -1, 1), thr = Math.abs(a) > 1.2 ? .7 : 1;")
    sub("vL -= vL * damp(s.grip * V.grip, h);", "vL -= vL * damp(swing ? 3 : s.grip * V.grip, h);"); sub("(T.steer * lerp(2, 1.1, clamp(Math.abs(vF) / 36, 0, 1)) * V.turn * clamp(vF / 7, -1, 1) - T.yawRate) * damp(6, h);", "(T.steer * Math.min(CONFIG.steering.slowTurn, CONFIG.steering.sideForce / Math.max(Math.abs(vF), 5)) * .9 * V.turn * (swing ? 1.5 : 1) * clamp(vF / 5, -1, 1) - T.yawRate) * damp(11, h);")
    sub("T.grounded = T.fly - gy <= .12; T.y", "{ const was = T.grounded; T.grounded = T.fly - gy <= .12; if (T.hop) HOP.turn(T, h); if (T.grounded && !was) HOP.land(T); if (T.grounded && !T.hop) T.flip = T.barrel = 0; } T.y")
    # ===== no big map here, the count in the corner leaves out people who only watch =====
    sub("['map', 'Map, in Zone battle', 'Tab', ''], ", ""); sub("  if (bound(c, 'map')) BigMap.show(!BigMap.open);\n", ""); sub("[k('map', 'pause'), 'Map in Zone battle, pause']", "[k('pause'), 'Pause']")
    sub("(Race.on ? Race.order() : Battle.fighters()).length)", "Math.max(Battle.rank(Me.id), Last.field().length))")
    sub("DUNE & TIDE - Death race and Zone battle on a breakable desert island.", "DUNE & TIDE - Last man standing on a breakable desert island.")
