s=open('base.html').read()
def sub(a,b):
    global s
    assert a in s,('missing',a[:120]); s=s.replace(a,b,1)
sub("const PROTOCOL = 5","const PROTOCOL = 6")
# commentator off
sub("commentator: 1.0,       // loudness of the commentator","commentator: 0,         // loudness of the commentator, 0 = none. For 1 = normal, put commentary.mp3 beside this file")
sub("if (this.asked || !Sound.ctx) return;","if (this.asked || !Sound.ctx || !B$.commentator) return;")
sub("if (!this.on || game.mode !== 'play'","if (!B$.commentator || !this.on || game.mode !== 'play'")
sub("draw() { for (const b of document.querySelectorAll('.cast')) b.textContent","draw() { for (const b of document.querySelectorAll('.cast')) b.hidden = !B$.commentator, b.textContent")
# acceleration
sub("    boostEngine: 13,        // extra acceleration while boosting","    boostEngine: 13,        // extra acceleration while boosting\n    acceleration: 1.6,      // multiplies the engine of every vehicle (1 = calm, 2 = violent)\n    weightAccel: 0.38,      // how much a vehicle's weight changes its acceleration: light ones launch, heavy ones crawl (0 = all the same)")
sub("DRIVE = { ...CONFIG.truck };","DRIVE = { ...CONFIG.truck }; for (const k in VEH) VEH[k].engine = CONFIG.truck.engine * CONFIG.truck.acceleration * Math.pow(2.2 / VEH[k].weight, CONFIG.truck.weightAccel);")
# ramming
sub("ramDamage: 1.8,","ramDamage: 1.35, ramFrom: 5, ramMax: 45, botRam: 0.6, // health per m/s of impact above ramFrom, most one hit can take, share for computer drivers\n   ")
i=s.index("        if (vn > 5) Battle.hurt(F,"); j=s.index("\n",i)
s=s[:i]+"        Battle.crash(F, p, Math.max(a, 0), Math.max(b, 0), vn, V.weight / C.weight); if (F.dead) return;"+s[j:]
sub("if (vn <= 0 || T.bumpCool > now()) continue;","if (vn <= 0 || T.bumpCool > now()) continue; const reel = p.pull && p.pull.by === F.id && p.pull.to > now();")
sub("hitter = a > b, k = vn","hitter = a > b || reel, k = (reel ? .35 : 1) * vn")
sub("  // --- damage. Only","""  // --- ramming. The car that drives into the other one deals the damage and takes none; in a head-on crash both get hurt.
  // A car on a hook is the one that gets hurt, never the car that pulled it in.
  crash(F, p, a, b, vn, w) {                   // a, b: how fast F and p were closing in; w: weight of p compared with F
    const t = now(), reel = (P, Q) => P.pull && P.pull.by === Q.id && P.pull.to > t, hit = (P, Q, share, w) => {   // Q hits P
      if (share < .35 || vn <= B$.ramFrom) return; const d = Math.min(B$.ramMax, (vn - B$.ramFrom) * B$.ramDamage * Math.min(1, share * 1.25) * clamp(Math.sqrt(w), .55, 1.9) * (Q.bot >= 0 ? B$.botRam : 1)); if (d < 1) return;
      if (P.local) this.rammed(P, Q, d); else if (Q.local) { const m = Q.rams ??= {}; if (!(m[P.id] > t)) { m[P.id] = t + .8; Net.cast('r', [P.id, Q.id, Math.round(d)]); } }
    };
    if (reel(p, F)) { p.pull.to = Math.min(p.pull.to, t + 1); hit(p, F, 1, 1); } else if (reel(F, p)) { F.pull.to = Math.min(F.pull.to, t + 1); hit(F, p, 1, 1); } else { const n = a + b || 1; hit(p, F, a / n, 1 / w); hit(F, p, b / n, w); }
  },
  rammed(P, Q, d) { const m = P.ramBy ??= {}, t = now(); if (m[Q.id] > t || P.dead) return; m[Q.id] = t + .8; this.hurt(P, d, Q.id, 'ram'); },
  // --- damage. Only""")
sub("O.T.bumpCool = t + 1.2; this.hurt(O, 15, F.id, 'hook');","this.hurt(O, 12, F.id, 'hook');")
sub("      if (O && O.local && !O.dead && !on(O, 'safe')) { if (on(O, 'shield') && !e.r)","      if (O && !on(O, 'shield')) O.pull = { by: F.id, to: t + 2 }; if (O && O.local && !O.dead && !on(O, 'safe')) { if (on(O, 'shield') && !e.r)")
sub("if (kind === 'm') { this.onMatch(p, d); return; }","if (kind === 'm') { this.onMatch(p, d); return; }\n    if (kind === 'r') { if (!Array.isArray(d)) return; const P = this.byId(d[0]), Q = this.byId(d[1]), n = num(d[2], 0, B$.ramMax); if (P && P.local && Q && n && (Q === p || (isBot(d[1]) && !Q.local)) && Math.hypot(P.T.x - Q.T.x, P.T.z - Q.T.z) < 25) this.rammed(P, Q, n); return; }")
sub("Stunts.add(k === 'dodge' ? '' : `Hit ${V.name}`, 20 + dmg * 2, .5);","Stunts.add(k === 'dodge' ? '' : `Hit ${V.name}`, 20 + dmg * 2, .5); if (by === Me.id && v !== Me.id && k === 'ram' && dmg && game.mode === 'play') Stunts.add(`Rammed ${V.name}, ${dmg} damage`, 10 + dmg * 2, .3);")
# bots with nothing to fire go for a ram
sub("if (near) return [near[1].T.x + near[1].T.vx * .4, near[1].T.z + near[1].T.vz * .4]; return [0, 0];","if (near) { const O = near[1].T, l = Math.min(1.2, near[0] / 35); return [O.x + O.vx * l, O.z + O.vz * l]; } return [0, 0];")
import re
sub("/^[amghkb]$/","/^[amghkbr]$/")
s=re.sub(r"(type: '(?:Car|Truck)',.*?) engine: \d+,",r"\1",s)
sub("engine in m/s^2, weight in tonnes (heavier smashes","weight in tonnes (heavier accelerates slower, rams and smashes")
sub("${bar('Health',","${bar('Acceleration', (v.engine - 8) / 21)}${bar('Health',")
sub("${bar('Weight',","${bar('Ramming',")
sub("    if (b.slots.filter(k => !k).length > 1 || !near","    if (near && near[0] < 85 && now() > (b.mind.rest || 0)) { b.mind.charge ||= now() + 5; if (now() < b.mind.charge) { const O = near[1].T, l = Math.min(1.2, near[0] / 35); if (near[0] < 45) b.mind.push = now() + .5; return [O.x + O.vx * l, O.z + O.vz * l]; } b.mind.charge = 0; b.mind.rest = now() + 5 + Math.random() * 6; }\n    if (b.slots.filter(k => !k).length > 1 || !near")
sub("m[Q.id] = t + .8; this.hurt(P, d","m[Q.id] = t + .8; if (Q.mind) { Q.mind.charge = 0; Q.mind.rest = t + 4 + Math.random() * 5; } this.hurt(P, d")
open('index.html','w').write(s)
