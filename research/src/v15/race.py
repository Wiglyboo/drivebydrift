def race(sub):
    sub("const PROTOCOL = 11,","const PROTOCOL = 12,")
    # ---------- match state ----------
    sub("const M = { n: 0, ph: 'lobby',","// g: 'lap' = Death race (laps of the track, fastest and deadliest), 'zone' = Zone battle. In a Death race there are only start, race and end, r holds the finishing places and u says that the guns are unlocked\nconst M = { g: 'lap', u: 0, n: 0, ph: 'lobby',")
    sub("const Battle = {\n",r'''const Race = {                                 // Death race: progress along the track, the off-track rule, places and points
  get on() { return M.g === 'lap' && M.ph !== 'lobby'; },
  get armed() { return !this.on || !!M.u; },
  done(F) { return this.on && !!M.r[F.id]; },
  lap(F) { return clamp(Math.floor((F.prog ?? 0) / LAP.len) + 1, 1, R$.laps); },
  slot(i) { return lapAt(-9 - Math.floor(i / 3) * 10, [-6, 0, 6][i % 3]); },   // grid: rows of three behind the line
  order() { const k = F => M.r[F.id] ? 1e7 - M.r[F.id] : F.prog ?? -1e6; return Battle.fighters().filter(F => F.prog !== null || M.r[F.id] || F.bot >= 0).sort((a, b) => k(b) - k(a)); },
  back(F) {                                    // after a wreck: the place on the track where you last were, in a free lane
    const p = F.prog ?? -30, L = Battle.fighters().filter(o => o !== F && !o.dead), was = clamp(F.lane || 0, -LAP.w + 3, LAP.w - 3);
    for (let i = 0; i < 40; i++) { const s = p - Math.floor(i / 5) * 6, side = [was, -6, 6, 0, -2.5][i % 5], [x, z, w] = lapAt(s, side); if (RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 2) || L.some(o => Math.hypot(o.T.x - x, o.T.z - z) < 7) || this.blocked(x, z)) continue; return [x, z, w]; } return lapAt(p, was);
  },
  blocked(x, z) { let hit = false; Guns.solids(x, z, s => { if (s.t > .1 && Math.hypot(s.x - x, s.z - z) < s.r + 3) hit = true; }); return hit; },
  prep() {                                     // once per match, in every browser, also for people who come in later: hide or show the boxes, forget the last race
    const key = [Net.room, Net.n, M.n, M.g].join(); if (M.ph === 'lobby' || this.key === key) return; this.key = key; for (const F of [...Net.players.values(), ...Battle.bots.values(), Me]) this.reset(F); SPOTS.forEach(s => { s.n = 0; s.hurt = 0; s.down = this.on ? 1e9 : 0; }); Pick.t = 0;
  },
  reset(F) { F.prog = null; F.off = 0; F.sky = 0; F.cut = false; F.lane = 0; F.wrong = 0; },
  track(F, dt, t) {                            // your own car and, for the host, the computer drivers. Others send theirs
    if (!F.local || F.dead || F.wait) { F.off = 0; F.wrong = 0; return; } const T = F.T, q = lapNear(T.x, T.z), on_ = q.dist < LAP.w + 1.5, L = LAP.len;
    if (F.prog === null || F.prog === undefined) { if (q.dist > 60) return; F.prog = q.s > L / 2 ? q.s - L : q.s; }
    const d = ((q.s - F.prog) % L + L * 1.5) % L - L / 2, ok = q.dist < 60 && Math.abs(d) < R$.skip; if (ok && (on_ || d < 0 || q.dist < 30)) { const was = this.lap(F); F.prog += d; F.lane = q.side; if (F.me && was !== this.lap(F) && F.prog > 0 && this.lap(F) > was && M.ph === 'race') { Sound.chime(3); Hud.t = 0; } } F.cut = !ok;
    if (M.ph !== 'race' || this.done(F)) { F.off = 0; F.wrong = 0; return; }
    if (on_ && ok) { F.off = 0; F.sky = 0; } else if (T.grounded) F.off += dt;   // jumps don't count
    if (F.off >= R$.offSeconds && t > (F.sky || 0)) { F.sky = t + R$.skyEvery; Net.cast('z', F.id); this.strike(F); }
    const [, , w] = lapAt(F.prog); F.wrong = on_ && ok && T.vx * Math.sin(w) + T.vz * Math.cos(w) < -4 ? (F.wrong || 0) + dt : 0;
  },
  strike(F) {                                  // a homing missile drops out of the sky
    const a = Math.random() * TAU, g = Battle.model('rocket'); g.scale.setScalar(1.7); Battle.missiles.push({ sky: true, x: F.T.x + Math.sin(a) * 45, z: F.T.z + Math.cos(a) * 45, y: F.T.y + 120, yaw: 0, by: '', to: F.id, life: 9, v: 45, g, d: 120 }); Sound.play('launch', .8, F.T.x, F.T.z, { reach: 240, rate: .6 });
  },
  fall(m, dt) {                                // false when it is gone. Only the browser that owns the car takes health off it
    const O = this_(m.to); m.life -= dt; if (!O || O.dead || !O.live || m.life <= 0) { Battle.gone(m); Fx.boom(m.x, m.y, m.z, 4); return false; } const T = O.T, dx = T.x - m.x, dy = T.y + 1 - m.y, dz = T.z - m.z, d = Math.hypot(dx, dy, dz) || .1; m.d = d; m.v = Math.min(m.v + 60 * dt, 130); const v = Math.min(d, m.v * dt); m.x += dx / d * v; m.y += dy / d * v; m.z += dz / d * v; m.g.position.set(m.x, m.y, m.z); m.g.rotation.set(-Math.asin(clamp(dy / d, -1, 1)), Math.atan2(dx, dz), 0, 'YXZ');
    if (Math.random() < dt * 60) Dust.puff(m.x, m.y, m.z, 0, .5, 0, .9, [.7, .66, .64]); if (d > 2.6) return true; Battle.gone(m); Battle.blast(T.x, T.z, 7, 0, '', '', T.y); if (O.local && !on(O, 'shield') && !on(O, 'safe')) { Battle.fling(O, 0, 0, 0, 5); Battle.hurt(O, O.max * R$.skyDamage, '', 'sky'); } return false;
  },
  tally(F) { const k = Battle.kills(F.id), d = M.x[F.id] || 0; return `${k} kill${k === 1 ? '' : 's'}, ${d} death${d === 1 ? '' : 's'}`; },
  prize(n) { return R$.place[Math.min(n, R$.place.length) - 1]; },
  home(F) { const n = Object.keys(M.r).length + 1; M.r[F.id] = n; Battle.add(F, this.prize(n)); Battle.arrived(F.id, n); },
  run(dt) {                                    // host only
    M.t -= dt; const L = Battle.fighters();
    if (M.ph === 'race') {
      for (const F of L.filter(F => !M.r[F.id] && F.prog >= R$.laps * LAP.len).sort((a, b) => b.prog - a.prog)) { this.home(F); if (Object.keys(M.r).length === 1) M.t = Math.min(M.t, R$.lastSeconds); Battle.tell(); }
      if (!M.u && L.some(F => F.prog >= LAP.len)) { M.u = 1; this.unlock(); Battle.tell(); }
      const people = L.filter(F => !(F.bot >= 0) && F.prog !== null && !F.wait); if (people.length && people.every(F => M.r[F.id])) M.t = Math.min(M.t, 3);
    }
    if (M.t <= 0) {
      if (M.ph === 'start') Battle.phase('race', R$.maxSeconds); else if (M.ph === 'race') { for (const F of this.order()) if (!M.r[F.id] && F.prog !== null) this.home(F); M.w = Battle.table()[0]?.id || ''; Battle.phase('end', R$.endSeconds); }
      else { M.d = null; M.b = []; Battle.phase('lobby', Lobby.kind === 'public' ? CONFIG.lobby.publicSeconds : 0); return; }
    }
    if (M.ph === 'start' || M.t > R$.maxSeconds - CONFIG.lobby.joinSeconds) Battle.crew(); if (M.h && !Battle.byId(M.h)?.live) Battle.hunt(); if (performance.now() - Battle.sent > 1000) Battle.tell();
  },
  unlock(late) { SPOTS.forEach((s, i) => { if (!s.lap) return; s.n = M.n * 97; s.hurt = 0; s.down = late ? now() : now() + lerp(3, 16, hash(i * 3 + 1, s.n)); }); Pick.t = 0; if (game.mode === 'play') { tip('Guns are live'); Hud.tipTo = now() + 3; Sound.chime(4); Sound.play('clank', .5, undefined, 0, { rate: .7 }); } },   // every browser: guns on, first boxes on their way
  clock() { return M.ph === 'start' ? M.t + .99 : Object.keys(M.r).length ? M.t + .99 : R$.maxSeconds - M.t; },
  chart(c, X, Y, k) { lapPath(c, p => [X(p.x), Y(p.z)], [[LAP.w * 2 * k + 4, '#8e3a22'], [LAP.w * 2 * k, '#f3dcae']]); const [ax, az] = lapAt(0, -LAP.w), [bx, bz] = lapAt(0, LAP.w); c.beginPath(); c.moveTo(X(ax), Y(az)); c.lineTo(X(bx), Y(bz)); c.lineWidth = 5; c.strokeStyle = '#2c2430'; c.stroke(); },
};
const Battle = {
''')
    sub("const now = () => uTime.value, B$ = CONFIG.battle;","const now = () => uTime.value, B$ = CONFIG.battle, R$ = CONFIG.race;")
    sub("    cars: 8, boxEvery: 85,","    skip: 150,              // metres you can miss by driving across the sand before you have to go back\n    cars: 8, boxEvery: 85,")
    # ---------- boxes on the track ----------
    sub("  for (const R of ROADS) R.pts.forEach(p => put(p.x, p.z)); for (const c of CAMPS)",r'''  for (let i = 0, n = Math.floor(LAP.len / CONFIG.race.boxEvery); i < n; i++) for (let k = 0; k < 6; k++) { const [x, z] = lapAt((i + .7) / n * LAP.len + k * 7, [-6, 0, 6][(i + k) % 3]), was = SPOTS.length; put(x, z); if (SPOTS.length > was) { SPOTS[was].lap = true; break; } }   // the race track first
  for (const R of ROADS) R.pts.forEach(p => put(p.x, p.z)); for (const c of CAMPS)''')
    # ---------- battle hooks ----------
    sub("    if (F.fell && M.f) { const p = this.comeBack(F); if (p) return p; }","    if (Race.on) return F.fell || F.prog > 0 ? Race.back(F) : this.grid(F); if (F.fell && M.f) { const p = this.comeBack(F); if (p) return p; }")
    sub("    if (!M.d) return this.spawnPoint(F); let i = M.a.indexOf(F.id); if (i < 0) { i = M.a.length; M.a.push(F.id); }","    if (!M.d && !Race.on) return this.spawnPoint(F); let i = M.a.indexOf(F.id); if (i < 0) { i = M.a.length; M.a.push(F.id); } if (Race.on) return Race.slot(i);")
    sub("if (F.me) this.watching = '';\n  },\n  revive","F.off = 0; F.lastBy = ''; if (F.me) this.watching = '';\n  },\n  revive")
    sub("enter() { truck.boost = B$.nitroStart; Me.fell = null; Me.wait = false; this.revive(Me); toast(M.ph === 'start' ? 'Get ready' : `Race to zone ${M.i + 1}`); }","enter() { truck.boost = B$.nitroStart; Me.fell = null; Me.wait = false; if (Race.on) Race.reset(Me); this.revive(Me); toast(M.ph === 'start' || Race.on ? 'Get ready' : `Race to zone ${M.i + 1}`); }")
    sub("Net.cast('m', { n: M.n,","Net.cast('m', { g: M.g, u: M.u, n: M.n,")
    sub("o: [Lobby.bots, Lobby.now ?? 1] })","o: [Lobby.bots, Lobby.now ?? 1, Lobby.game] })")
    sub("    this.past = []; M.f = this.pickZone(null);",r'''    M.g = Lobby.game; M.u = 0; if (M.g === 'lap') { const at = lapAt(0); Object.assign(M, { f: null, d: [at[0], at[1], wrapPi(at[2])], k: {}, q: {}, x: {}, h: '', i: 0, s: {}, r: {}, w: '', a: this.shuffled() }); M.n++; this.phase('start', B$.startSeconds); return; }
    this.past = []; M.f = this.pickZone(null);''')
    sub("M.a = [Me, ...Lobby.people().filter(p => !p.hidden), ...this.bots.values()].map(F => [Math.random(), F.id]).sort((a, b) => a[0] - b[0]).map(q => q[1]); this.phase('start', B$.startSeconds);\n  },","M.a = this.shuffled(); this.phase('start', B$.startSeconds);\n  },\n  shuffled() { return [Me, ...Lobby.people().filter(p => !p.hidden), ...this.bots.values()].map(F => [Math.random(), F.id]).sort((a, b) => a[0] - b[0]).map(q => q[1]); },")
    sub("  run(dt) {\n    M.t -= dt; if (!M.f) return;","  run(dt) {\n    if (Race.on) { Race.run(dt); return; } M.t -= dt; if (!M.f) return;")
    sub("  rank(id) { return","  rank(id) { if (Race.on) { const i = Race.order().findIndex(F => F.id === id); return i < 0 ? this.fighters().length : i + 1; } return")
    sub("  track(F, t) {                                // is this car losing points right now? Every browser works it out, the host takes the points\n","  track(F, t, dt) {                            // is this car losing points right now? Every browser works it out, the host takes the points\n    if (Race.on) { F.losing = false; Race.track(F, dt, t); if (Race.done(F) && F.local) F.fx.safe = t + .5; return; }\n")
    sub("      this.track(F, t);","      this.track(F, t, dt);")
    sub("gain(this.prize(n));","gain(Race.on ? Race.prize(n) : this.prize(n));")
    # the phases, in every browser
    sub('phase(ph, t) { const was = M.ph; M.ph = ph; M.t = t;','phase(ph, t) { const was = M.ph; M.ph = ph; M.t = t; Race.prep();')
    sub("if (F.local && F.live) { F.wait = false; F.wasDead = false; F.graceTo = 0; this.revive(F); } if (playing) toast('Get ready to race'); }",r'''if (F.local && F.live) { F.wait = false; F.wasDead = false; F.graceTo = 0; F.fell = null; this.revive(F); } if (playing) toast(Race.on ? `${R$.laps} laps. Guns unlock after the first` : 'Get ready to race'); }
    if (M.ph === 'race' && Race.on) { if (playing) toast('Go!', 1); Sound.chime(5); return; }''')
    sub("M.ph === 'start' ? 0 : Z(V) || Z(A) ? B$.killZone","M.ph === 'start' ? 0 : Race.on || Z(V) || Z(A) ? B$.killZone")
    sub("F.wake = now() + B$.respawnSeconds;","F.wake = now() + (Race.on ? R$.respawnSeconds : B$.respawnSeconds);")
    # who pushed you off the track gets the wreck, for a while
    sub("F.hp -= dmg; if (by) F.lastBy = by;","F.hp -= dmg; if (by) { F.lastBy = by; F.lastAt = now(); } else if (now() - (F.lastAt ?? -99) > 12) F.lastBy = '';")
    sub("use(F, dir) {\n","use(F, dir) {\n    if (Race.done(F)) return;\n")
    # missiles from the sky
    sub("const still = flying.filter(m => {\n","const still = flying.filter(m => {\n      if (m.sky) return Race.fall(m, dt);\n")
    sub("if (kind === 'b') { if (typeof d === 'string') this.popDrum(d); return; }","if (kind === 'b') { if (typeof d === 'string') this.popDrum(d); return; } if (kind === 'z') { const F = typeof d === 'string' && speaks(d) && this.byId(d); if (F && !F.local && Race.on && game.mode === 'play' && this.missiles.length < 60) Race.strike(F); return; }")
    # progress travels with the position
    sub("F.slots[0] + F.slots[1] * 12 + F.sel * 144, 0, Math.round","F.slots[0] + F.slots[1] * 12 + F.sel * 144, F.prog === null || F.prog === undefined ? -9999 : Math.round(F.prog), Math.round")
    sub("  unpack(p, hp, bits, s, _, aim, gun) {\n","  unpack(p, hp, bits, s, far, aim, gun) {\n    far = num(far, -9999, 1e5); if (far !== null) p.prog = far === -9999 ? null : far;\n")
    # match messages
    sub("|| t === null || (!f && d.ph !== 'lobby')) return;","|| t === null || (!f && d.ph !== 'lobby' && d.g !== 'lap')) return;")
    sub("    Object.assign(M, { n, ph: d.ph, i,","    const armed = M.u, sameRace = n === M.n && M.g === 'lap'; Object.assign(M, { g: d.g === 'zone' ? 'zone' : 'lap', u: d.u ? 1 : 0, n, ph: d.ph, i,")
    sub("if (moved) this.changed(was);\n  },","Race.prep(); if (moved) this.changed(was); if (M.g === 'lap' && M.ph === 'race' && M.u && !(armed && sameRace)) Race.unlock(!sameRace);\n  },")
    sub("  chart(c, X, Y, k, big) {\n    const s = big ? 1.5 : 1;","  chart(c, X, Y, k, big) {\n    const s = big ? 1.5 : 1; if (Race.on) Race.chart(c, X, Y, k);")
    sub("    if (!M.f || M.ph === 'end') return; const zx","    if (Race.on) { const H = M.h && this.byId(M.h); if (H && !H.dead && !on(H, 'invis')) { ring(c, X(H.T.x), Y(H.T.z), '#ffc928', 20 * s); } return; } if (!M.f || M.ph === 'end') return; const zx")
    # Resetting with R stays on the track
    sub("  let best = null, bd = 1e18; for (const R of ROADS)","  if (Race.on && Me.prog !== null) { setTruck(...Race.back(Me).slice(0, 3)); cam.init = false; updateChunks(true); return; }\n  let best = null, bd = 1e18; for (const R of ROADS)")
    # ---------- guns ----------
    sub("const live = !F.dead && !on(F, 'jam') && M.ph !== 'end' && !Battle.held();","const live = !F.dead && !on(F, 'jam') && M.ph !== 'end' && !Battle.held() && Race.armed && !Race.done(F);")
    sub("const fire = !!want && live && !F.lock[i];","const fire = !!want && live && !F.lock[i]; if (me && want && !Race.armed && M.ph === 'race' && !(t < Hud.tipTo)) tip('Guns unlock after lap 1');")
    # ---------- computer drivers ----------
    sub("  goal(b) {\n","  lapGoal(b) {                                 // along the track: look ahead, cut the bends a little, go for boxes and for whoever is right in front\n    const T = b.T, m = b.mind, p = b.prog ?? 0, q = lapNear(T.x, T.z); if (Race.done(b)) { m.cap = 14; return lapAt(p + 25, (b.bot - 3) * 2); }\n    if (b.cut || q.dist > LAP.w + 4) { m.cap = 20; return lapAt(p + 14, 0); } const v = T.speed, look = 16 + v * .75; let side = (b.bot % 5 - 2) * 2.6, cap = 99;\n    for (let d = 0; d < 20 + v * v / 22; d += 8) { const k = Math.abs(lapAt(p + d)[3]); if (k > .004) cap = Math.min(cap, Math.sqrt(R$.botGrip * lerp(.8, 1.12, B$.botSkill) * b.V.grip / k + d * 16)); } m.cap = cap;\n    const bend = lapAt(p + look)[3]; if (Math.abs(bend) > .008) side = side * .5 + Math.sign(bend) * 4.5;\n    if (b.slots.includes(0)) for (const s of SPOTS) if (s.lap && s.down <= now()) { const e = lapNear(s.x, s.z), d = ((e.s - p) % LAP.len + LAP.len) % LAP.len; if (d > 8 && d < 55) return [s.x, s.z]; }\n    if (now() > (m.rest || 0)) for (const F of Battle.fighters()) if (F !== b && !F.dead && F.prog - p > 3 && F.prog - p < 22 && b.bot % 2) { m.charge ||= now() + 3; if (now() > m.charge) { m.charge = 0; m.rest = now() + 5 + Math.random() * 5; break; } if (T.boost > .3) m.push = now() + .4; return [F.T.x + F.T.vx * .3, F.T.z + F.T.vz * .3]; }\n    for (const [u, w] of R$.blocks) { const d = ((u * LAP.len - p) % LAP.len + LAP.len) % LAP.len; if (d < look + 22 && Math.abs(side - w) < 5.5) { side = w > 0 ? w - 7 : w < 0 ? w + 7 : side < 0 ? -6.5 : 6.5; break; } }\n    return lapAt(p + look, clamp(side, -LAP.w + 3, LAP.w - 3));\n  },\n  goal(b) {\n    if (Race.on) return this.lapGoal(b); b.mind.cap = 99;\n")
    sub("    skip: 150,","    botGrip: 15,            // how hard computer drivers dare to corner, m/s2\n    skip: 150,")
    sub("(m.t -= dt) < 0) { m.t = .35 + Math.random() * .3;","(m.t -= dt) < 0) { m.t = Race.on ? .1 : .35 + Math.random() * .3;")
    sub("m.side = Math.random() < .5 ? 1 : -1; } } else m.stuck = 0;","m.side = Math.random() < .5 ? 1 : -1; } } else m.stuck = 0;\n    if (Race.on && M.ph === 'race') { if (!(Math.abs((m.mark ?? -1e9) - b.prog) < 6)) { m.mark = b.prog; m.markAt = t; } else if (t - m.markAt > 6) { m.markAt = t; m.back = 0; Battle.place(b, Race.back(b)); } }")
    sub("if (rev) { steer = m.side; thr = -1; }\n    let vF = T.vx * sin + T.vz * cos,","if (rev) { steer = m.side; thr = -1; }\n    let vF = T.vx * sin + T.vz * cos; if (!rev && vF > (m.cap ?? 99)) thr = vF > m.cap * 1.12 ? -1 : 0; let ")
    sub("(T.boost > .5 && far > 120 && Math.abs(a) < .25))","(T.boost > .5 && (far > 120 || Race.on && m.cap > 60) && Math.abs(a) < .25))")
    # ---------- HUD ----------
    sub("const inc = Me.dead ? null : Battle.missiles.filter(m => m.to === Me.id)","const lost = Race.on && M.ph === 'race' && !Me.dead && !Race.done(Me), offT = lost && Me.off > .8 ? Math.max(0, R$.offSeconds - Me.off) : -1, wrong = lost && offT < 0 && Me.wrong > 1.2, inc = Me.dead || offT >= 0 || wrong ? null : Battle.missiles.filter(m => m.to === Me.id)")
    sub("$('warn').hidden = !inc; if (inc)","$('warn').hidden = !inc && offT < 0 && !wrong; if (offT >= 0 || wrong) { $('warn').classList.toggle('now', offT === 0); setText($('warn'), wrong ? 'Wrong way' : `${Me.cut ? 'You cut the track, go back' : 'Back on the track'}${offT > 0 ? ': ' + Math.ceil(offT) : '!'}`); if (offT >= 0 && (this.beep -= dt) < 0) { this.beep = offT > 0 ? .5 : .16; Sound.blip('square', offT > 0 ? 900 : 1500, 800, .05, .11); } } if (inc)")
    sub("const close = inc.d < B$.missileSpeed * .8; setText($('warn'), close ?","const close = !inc.sky && inc.d < B$.missileSpeed * .8; setText($('warn'), close ?")
    sub("else a = Me.dead ? z : z + ': ' +","else if (Race.on) { const p = M.r[Me.id], W = Me.wait && Race.order()[0] || Me; hot = false; a = p ? `Finished ${ord(p)}` : Object.keys(M.r).length ? `Lap ${Race.lap(W)} of ${R$.laps}. Race ends in` : `Lap ${Race.lap(W)} of ${R$.laps}`; } else a = Me.dead ? z : z + ': ' +")
    sub("    if (M.ph === 'start') { a = 'Race to zone 1 starts in';","    if (M.ph === 'start') { a = Race.on ? 'The race starts in' : 'Race to zone 1 starts in';")
    sub("a = M.w === Me.id ? 'You win the match!' : w ? `${w.name} wins the match` : 'Match over'; }","a = M.w === Me.id ? 'You win!' : w ? `${w.name} wins` : 'Match over'; }")
    sub("setText($('mTime'), mmss(M.t + .99));","setText($('mTime'), mmss(Race.on && M.ph === 'race' ? Race.clock() : M.t + .99)); $('guns').classList.toggle('locked', !Race.armed);")
    sub("while (P.children.length < B$.zones) P.append(document.createElement('i')); [...P.children].forEach((e, i) => { const c = M.ph === 'end' || i < M.i ? 'done' : i === M.i && M.ph !== 'start' ? 'now' : '';","const steps = Race.on ? R$.laps : B$.zones, step = Race.on ? M.r[Me.id] ? 9 : Race.lap(Me) - 1 : M.i; while (P.children.length > steps) P.lastChild.remove(); while (P.children.length < steps) P.append(document.createElement('i')); [...P.children].forEach((e, i) => { const c = M.ph === 'end' || i < step ? 'done' : i === step && M.ph !== 'start' ? 'now' : '';")
    sub("setText(kl, `${Battle.kills(F.id)} wreck${Battle.kills(F.id) === 1 ? '' : 's'}`);","setText(kl, Race.on ? `Finished ${ord(M.r[F.id])}, ${Race.tally(F)}` : `${Battle.kills(F.id)} wreck${Battle.kills(F.id) === 1 ? '' : 's'}`);")
    sub("    const e = $('goal'), far = Battle.toZone(truck), show = game.mode === 'play' && !BigMap.open && !Me.dead && !!M.f && M.ph !== 'end' && far > 0; e.hidden = !show; if (!show) return;\n    const [x, z] = M.f,","    const e = $('goal'), race = Race.on, lost = race && M.ph === 'race' && Me.off > .8 && !Race.done(Me) && Me.prog !== null, at = race ? lost ? lapAt(Me.prog + 12) : null : M.f, far = race ? lost ? Math.hypot(at[0] - truck.x, at[1] - truck.z) : 0 : Battle.toZone(truck), show = game.mode === 'play' && !BigMap.open && !Me.dead && !!at && M.ph !== 'end' && far > 0; e.hidden = !show; if (!show) return;\n    const [x, z] = at,")
    sub("e.style.background = Me.losing ? '#b3301f' : '#d9791a'; setText(e.lastChild, `Zone ${M.i + 1}, ${fmtD(far)}`);","e.style.background = Me.losing || race ? '#b3301f' : '#d9791a'; setText(e.lastChild, race ? `Track, ${fmtD(far)}` : `Zone ${M.i + 1}, ${fmtD(far)}`);")
    # the small list at the side follows the race order
    # ---------- lobby ----------
    sub("  kind: '', bots: 1, level: load('level', 1), count: load('drivers', 5),","  kind: '', bots: 1, mode: load('mode', 'lap') === 'zone' ? 'zone' : 'lap', game: 'lap', level: load('level', 1), count: load('rivals', 7),")
    sub("store('drivers', v);","store('rivals', v);")
    sub("this.kind = kind; this.note = '';","this.kind = kind; this.game = kind === 'public' ? 'lap' : this.mode; this.note = '';")
    sub("this.bots ? B$.fillTo - 1 : 0; }","this.bots ? (this.game === 'lap' ? R$.cars : B$.fillTo) - 1 : 0; }")
    sub("this.bots = o[0] ? 1 : 0;","this.bots = o[0] ? 1 : 0; this.game = o[2] === 'zone' ? 'zone' : 'lap';")
    sub("soon() { return M.ph === 'start' ||","soon() { return M.ph === 'start' || Race.on && M.ph === 'race' && M.t > R$.maxSeconds - CONFIG.lobby.joinSeconds || !Race.on &&")
    sub("  when() { return","  when() { return Race.on ? 'in the next race' :")
    sub("small = `A match is on: zone ${M.i + 1} of ${B$.zones}. You join ${this.when()}.`;","small = `A match is on: zone ${M.i + 1} of ${B$.zones}. You join ${this.when()}.`; if (Race.on) { const L = Race.order()[0]; big = L && L.prog > 0 ? `Lap ${Race.lap(L)}/${R$.laps}` : ''; small = 'A Death race is on. You join the next one.'; }")
    sub("    $('optAi').hidden = k !== 'private' || run || !st;","    $('optMode').hidden = !(this.ai || k === 'private') || run || !st; if (!$('optMode').hidden) { Menu.pick('oMode', [['Death race', 'lap'], ['Zone battle', 'zone']], this.game, v => { if (!this.leads) return; this.game = this.mode = v; store('mode', v); this.note = ''; if (!this.ai) { Battle.host = Me.id; Battle.tell(); } this.draw(); }); for (const b of $('oMode').children) b.disabled = !this.leads; }\n    $('optAi').hidden = k !== 'private' || run || !st;")
    sub('    <div class="set" id="optAi">','    <div class="set" id="optMode"><span>Mode</span><div id="oMode"></div></div><div class="set" id="optAi">')
    sub("'Starts by itself. AI drivers take the empty places.'","'Death race, 3 laps. Starts by itself, and AI drivers take the empty places.'")
    sub("is here and joins at the next zone`","is here and joins ${Race.on ? 'the next race' : 'at the next zone'}`")
    sub('<p class="rules">Race to the marked zone, then wreck everyone in it. Five zones, two minutes each. Being first pays most, and staying outside costs you points. The driver with the most wrecks carries a bounty. Power-ups come down by parachute: drive over a box to take it, or shoot it before someone else does.</p>',
        '<p class="rules"><b>Death race.</b> Three laps of the track. Guns unlock and power-ups drop once the first car finishes lap 1. Your finishing place and every wreck pay points, and the most points wins. Leave the track for more than 5 seconds and homing missiles come down on you until you are back on it.</p><p class="rules"><b>Zone battle.</b> Race to the marked zone, then wreck everyone in it. Five zones, two minutes each. Staying outside costs you points.</p><p class="rules">The driver with the most wrecks carries a bounty. Drive over a power-up box to take it, or shoot it before someone else does.</p>')
    sub("  #pips { display: flex;","  #guns.locked { opacity: .45; filter: grayscale(1); } #pips { display: flex;")
    sub("DUNE & TIDE - race to five zones and fight in them, on a breakable desert island.","DUNE & TIDE - Death race and Zone battle on a breakable desert island.")
    sub("window.GAME = {","window.GAME = { Race, R$,")
    sub("(p => p.me ? !Me.wait : p.met && p.live).sort((a, b) =>","(p => p.me ? !Me.wait : p.met && p.live).sort((a, b) => (Race.on && M.ph !== 'end' ? (ro.indexOf(a) + 1 || 99) - (ro.indexOf(b) + 1 || 99) : 0) ||")
    sub("    const L = $('list'), fl =","    const ro = Race.on ? Race.order() : [], L = $('list'), fl =")
    sub("Battle.inZone(p) ? 'In the zone' :","Battle.inZone(p) ? 'In the zone' : Race.done(p) ? 'Finished' :")
    sub("Me.wait = true; Me.dead = true;","Race.reset(Me); Me.wait = true; Me.dead = true;")
    sub("setText(R[2], '/' + Battle.fighters().length);","setText(R[2], '/' + (Race.on ? Race.order() : Battle.fighters()).length);")
    sub("Battle.table().filter(F => !(F === Me && Me.wait)).slice(0, 8)","Battle.table().filter(F => !(F === Me && Me.wait) && !(Race.on && !M.r[F.id])).slice(0, 8)")
    # everything about the drivers is in the list at the side: no Tab screen in a Death race
    sub("/^[amghkbrfqd]$/","/^[amghkbrfqdz]$/")
    sub("  show(on) { this.open = on; $('bigmap')","  show(on) { if (Race.on) on = false; this.open = on; $('bigmap')")
    sub("setText($('best'), `${k} wreck${k === 1 ? '' : 's'}`);","setText($('best'), Race.on ? Race.tally(Me) : `${k} wreck${k === 1 ? '' : 's'}`); document.body.classList.toggle('lap', Race.on);")
    sub("b.append(...['i', 'em', 'b', 'span', 'small'].map(","b.append(...['i', 'em', 'b', 'span', 'small', 'u', 'u'].map(")
    sub("const [dot, no, nm, sc, sub] = b.children,","const [dot, no, nm, sc, sub, kl, dt] = b.children,")
    sub("setText(sc, String(fl(p)));","setText(sc, String(fl(p))); setText(kl, String(Battle.kills(p.id))); setText(dt, String(M.x[p.id] || 0));")
    sub('<div id="list"></div>','<div id="listHead"><span>Kills</span><span>Deaths</span><span>Points</span></div><div id="list"></div>')
    sub("  #list .gold b {","  #listHead, #list u { display: none; } .lap #players { width: 306px; margin-left: calc(100% - 306px); } .lap #listHead { display: grid; } .lap #listHead, .lap #list button { grid-template-columns: 5px 17px 1fr 42px 52px 50px; } .lap #listHead { column-gap: 7px; padding: 0 9px 2px 0; font-size: 14px; line-height: 20px; text-align: right; background: var(--plate); margin-bottom: 2px; } #listHead span:first-child { grid-column: 4; } .lap #list u { display: block; text-decoration: none; text-align: right; } .lap #list span { order: 3; text-align: right; font-weight: 700; }\n  #list .gold b {")
    sub("<dd>Map and leaderboard</dd>","<dd>Map and leaderboard, in Zone battle</dd>")
    sub("  #bMapClose { justify-self: start; }","  @media (max-height: 480px) { .touch.lap #players { margin-top: 2px; width: 250px; margin-left: calc(100% - 250px); } .touch.lap #listHead, .touch.lap #list button { grid-template-columns: 5px 14px 1fr 32px 42px 42px; column-gap: 6px; } .touch.lap #listHead { font-size: 13px; line-height: 17px; } body.touch.lap #list button:nth-child(n+3) { display: none; } } @media (max-width: 520px) { .touch.lap #listHead { display: none; } }\n  #bMapClose { justify-self: start; }")
    sub("Race.on ? `Finished ${ord(M.r[F.id])}, ${Race.tally(F)}`","Race.on ? (innerWidth > 520 ? `Finished ${ord(M.r[F.id])}, ` : '') + Race.tally(F)")
