import re
s=open('doors2.py').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
s,n=re.subn(r"curve: \[14, 8\], +// the floor bends up into the wall: how many metres wide, how high","curve: [16, 68],                                     // the floor bends up into the wall: radius of the bend in metres, how steep it ends in degrees",s); assert n==1
r("floor: 9, lip: 2,","floor: 10.6, lip: 2,")
r('s=s[:i]+"""const D$ = P$.doors,','s=s[:i]+"""const BOWL = { r: P$.curve[0], w: P$.curve[0] * Math.sin(P$.curve[1] * Math.PI / 180), h: P$.curve[0] * (1 - Math.cos(P$.curve[1] * Math.PI / 180)) };   // the curved wall: radius, width, height\nconst D$ = P$.doors,')
r("x -= PIT.X; z -= PIT.Z; const [w, h] = P$.curve, d2","x -= PIT.X; z -= PIT.Z; const { w, h, r } = BOWL, d2")
r("if (d < PIT.R) return h * (1 - Math.sqrt(Math.max(0, 1 - ((d - PIT.R + w) / w) ** 2)));","if (d < PIT.R) return r - Math.sqrt(r * r - (d - PIT.R + w) ** 2);")
r("P$.curve[0] - 2;","BOWL.w - 1;"); r("P$.curve[0] + .5 ||","BOWL.w + .5 ||")
r("> PIT.R - 15 ||","> PIT.R - 17 ||"); r("< PIT.R - 15; m.cap","< PIT.R - 16; m.cap"); r("r = R - 15 -","r = R - 15.5 -")
r("# the pointer on the curved wall","""# on the curve: speed counts along the surface, the car leans with it and so fits closer to the edge, outside wheels never touch a doorway floor
sub("  T.x += T.vx * h; T.z += T.vz * h;\\n  collide(T);","  T.x += T.vx * h; T.z += T.vz * h; if (Pit.on) Pit.climb(T, h);\\n  collide(T);")
sub("T.x += T.vx * h; T.z += T.vz * h;\\n    { const c = car","T.x += T.vx * h; T.z += T.vz * h; if (Pit.on) Pit.climb(T, h);\\n    { const c = car")
sub("  door(F, dt, t) {","  climb(T, h) { PIT.via = T.door >= 0; T.fit = 1; if (!this.bank(T)) return; const x = T.x - PIT.X, z = T.z - PIT.Z, d = Math.hypot(x, z), u = clamp((d - PIT.R + BOWL.w) / BOWL.r, 0, 1), c = Math.sqrt(1 - u * u), gap = T.fly - (T.groundY ?? T.fly), on_ = 1 - smooth(.8, 3, gap), v = (T.vx * x + T.vz * z) / d * (1 - c) * on_; T.x -= x / d * v * h; T.z -= z / d * v * h; T.fit = lerp(1, c, on_); },\\n  door(F, dt, t) {")
sub("for (const o of V.hull) { const x = dx + Math.sin(T.yaw) * o, z = dz + Math.cos(T.yaw) * o, d = Math.hypot(x, z) || 1, p = inside ? d - (PIT.R - V.rad)","const fit = inside ? T.fit ?? 1 : 1; for (const e of V.hull) { const o = e * fit, x = dx + Math.sin(T.yaw) * o, z = dz + Math.cos(T.yaw) * o, d = Math.hypot(x, z) || 1, p = inside ? d - (PIT.R - V.rad * fit)")
sub("  let h = groundAt(x, z);\\n  for (const r of nearRamps)","  let h = Pit.on && !PIT.via && y < 900 && Math.hypot(x - PIT.X, z - PIT.Z) >= PIT.R ? PIT.H + BOWL.h : groundAt(x, z);\\n  for (const r of nearRamps)")
sub("vF -= 9.8 * gF * (gF > 0.35 ? 1.2 : 0.6) * h;","vF -= 9.8 * gF * (Pit.bank(T) ? 1.9 / Math.hypot(1, gF) : gF > 0.35 ? 1.2 : 0.6) * h;")
# the pointer on the curved wall""")
r("lerp(2.6, .15, smooth(5, 14, Math.abs(vF)))","lerp(2.6, .1, smooth(5, 14, Math.abs(vF))) / Math.hypot(1, gL)")
r("Math.max(0, Math.abs(q) - .3) * damp(14, h)","Math.max(0, Math.abs(q) - lim) * damp(14, h)")
r("const f = q =>","const lim = .02 + .3 * (1 - smooth(PIT.R - 3.5, PIT.R - .8, d)), f = q =>")
r("const [cw, ch] = P$.curve, rows = 9,","const cw = BOWL.w, rows = 10,")
a=s.index("const u0 = Math.sin(q / rows"); b=s.index("for (let k = 0; k < cols; k++)",a)
s=s[:a]+"const e0 = q / rows * P$.curve[1] * Math.PI / 180, e1 = (q + 1) / rows * P$.curve[1] * Math.PI / 180, y0 = BOWL.r * (1 - Math.cos(e0)) + .03, y1 = BOWL.r * (1 - Math.cos(e1)) + .03, R0 = R - cw + BOWL.r * Math.sin(e0), R1 = R - cw + BOWL.r * Math.sin(e1); "+s[b:]
for a,b in [("R + 1.15, 13, x)","R + 1.15, 15, x)"),("* .12, 13, x, { shade","* .12, 15, x, { shade"),("9.8 + h(k + 3) * .5","12 + h(k + 3) * .5"),
("12.6, 0, 18); brace(R + .36, e0 + .3, 18, 0, 12.6); brace(R + .42, .2, 12.6, -e0 - .3, 18); brace(R + .36, .2, 18, -e0 - .3, 12.6); box(.42, 10.8, .42, '#5f4433', R + .4, 13.2); box(W, .26, .3, '#7a5641', R + .3, 12.4);","14.6, 0, 20); brace(R + .36, e0 + .3, 20, 0, 14.6); brace(R + .42, .2, 14.6, -e0 - .3, 20); brace(R + .36, .2, 20, -e0 - .3, 14.6); box(.42, 10.8, .42, '#5f4433', R + .4, 15.4); box(W, .26, .3, '#7a5641', R + .3, 14.4); "),
("R + .3, 13, e0); box(W, .5, .6, '#6b4a38', R + .3, 18.6);","R + .3, 15.6, e0); box(W, .5, .6, '#6b4a38', R + .3, 20.6); box(W, .4, .5, '#5d4334', R + .25, BOWL.h + .1);"),
("top = 17.3, mid","top = 19.3, mid"),("R + .35, 13.2,","R + .35, 15.4,"),("R - .13, 12.2,","R - .13, 14,"),("R + .3, 17.7);","R + .3, 19.7);"),
("3.1, .3, k % 2","2.7, .3, k % 2"),("F0 + D$.lip - 1.58,","F0 + D$.lip - 1.37,"),("at(R - .35, 18.7, 0)","at(R - .35, 20.7, 0)"),("PIT.H + 14.6,","PIT.H + 16.4,"),("UP = 13.5, tier","UP = 15.5, tier"),
("open(i) ? 11.2 : 12.75);","open(i) ? 12.2 : 13.75);"),("R - .02, 16.4 - h","R - .02, 18.4 - h"),("R, 18.4, 1.2)","R, 20.4, 1.2)"),("R - .2, 14.2, 0","R - .2, 16.2, 0"),("at(R - .5, 14.65, 0)","at(R - .5, 16.65, 0)"),("PIT.H + 14.95,","PIT.H + 16.95,"),
("* o, 14.6, Math.cos(a)","* o, 16.4, Math.cos(a)"),("PIT.H + 16.2 : 99","PIT.H + 18.2 : 99"),("y < PIT.H + 38;","y < PIT.H + 40;")]: r(a,b)
open('doors.py','w').write(s)
