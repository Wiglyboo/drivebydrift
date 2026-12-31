
s=open('index.html').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
C=open('car.js').read(); P=open('people.js').read()
sub("(/^(Sphere|Torus)/.test(geo.type)","(/^(Sphere|Torus|Tube|Lathe)/.test(geo.type)")
a=s.index("  Pickup(b, W) {\n    b.box(1.72"); z=s.index("  Rig(b, W) {   ",a); s=s[:a]+"  Pickup: pickupBody,\n"+s[z:]
sub("const BODIES = {",C+"const BODIES = {")
sub("Pickup:      { w: 1.0,  y: .98,  z: .28,  d: 1.2, r: [1.97, .07, .72],  h: [1.41, 1.72, .64], e: [-2.5, 1.0],  n: [2.6, .72],  g: [.86, 1.56, .15, 1.3] }","Pickup:      { w: .93,  y: .98,  z: .28,  d: 1.1, r: [1.95, .02, .60],  h: [1.36, 2.0, .60],  e: [-2.5, 1.0],  n: [2.66, .74], g: null, clean: true }")
sub("  // nose: a slack chain","  if (K.clean) return;\n  // nose: a slack chain")
sub("  // back: fuel cans and a rolled tarp, tied on\n  const [ez, ey] = K.e;","  const [ez, ey] = K.e; if (!K.clean) {   // back: fuel cans and a rolled tarp, tied on\n ")
sub("  // a whip aerial with rags\n","  }\n  // a whip aerial with rags\n")
sub("  rig.lamps = add(new Builder().box(.34","  rig.lamps = add(kind === 'Pickup' ? new Builder().cyl(.14, .14, .03, 20, '#ffe2a8', { p: [.70, 1.0, 2.52], r: FWD }).cyl(.14, .14, .03, 20, '#ffe2a8', { p: [-.70, 1.0, 2.52], r: FWD }) : new Builder().box(.34")
sub("Pickup: [.72, 1.06, 2.54, 1.05, -2.44]","Pickup: [.72, 1.06, 2.54, 1.03, -2.42]")
sub("  const F = wheel(V.wrF || V.wr,","  const F = kind === 'Pickup' ? pickupWheel(V.wr, V.tyre) : wheel(V.wrF || V.wr,")
# people
sub("  cheer: 0, crowd: [],","  cheer: 0, near: [], crowd: [],")
sub("const Pit = {  ","const UP_ = new V3(0, 1, 0), uCheer = { value: 0 };\n"+P+"const Pit = {  ")
a=s.index("    const p = new Builder().taper(.52, 1.05"); z=s.index("cols = ['#6b3a2c'",a); s=s[:a]+"    const "+s[z:]
a=s.index("      const m = new THREE.InstancedMesh(geo, propMat, L.length);"); z=s.index("\n",a)
s=s[:a]+"""      for (let v = 0; v < 3; v++) { const A = L.filter((q, i) => (i * 7 + k + (i >> 3)) % 3 === v), m = new THREE.InstancedMesh(PEOPLE[v][2], crowdMat, A.length); A.forEach(([w, r, y, s, col], i) => { m.setMatrixAt(i, new M4().compose(new V3(Math.sin(w) * r, y, Math.cos(w) * r), up.setFromEuler(yaw.set(0, w + Math.PI + (Q() - .5) * .7, 0)), new V3(s, s, s))); m.setColorAt(i, col); }); m.computeBoundingSphere(); m.userData.v = v; m.userData.a = (k + .5) * TAU / 16; m.receiveShadow = true; G.add(m); this.crowd.push(m); } }"""+s[z:]
sub("this.crowd.forEach((m, k) => { m.position.y = Math.abs(Math.sin(t * (3 + this.cheer * 3) + k * 2.1)) * e; });","uCheer.value = Math.min(1, this.cheer); this.crowd.forEach(m => { const h = TAU / 32, a = clamp(wrapPi(Math.atan2(camera.position.x - PIT.X, camera.position.z - PIT.Z) - m.userData.a), -h, h) + m.userData.a, q = Math.hypot(PIT.X + Math.sin(a) * (PIT.R + 3) - camera.position.x, PIT.Z + Math.cos(a) * (PIT.R + 3) - camera.position.z), g = PEOPLE[m.userData.v][q < 9 ? 0 : q < 42 ? 1 : 2]; if (m.geometry !== g) m.geometry = g; });")
sub("'#94826a', '#454a3c', '#35302f'].map","'#94826a', '#454a3c', '#4a4440'].map")
open('sample.html','w').write(s); print(len(s))
s=open('sample.html').read()
a=s.index("  Pickup(b, W) {",s.index("GUNSTYLE = {")); z=s.index("\n  },",a)+5 if s.index("\n",a)<s.index("},",a) else s.index("\n",a)
print(s[a:z])
s=s[:a]+"""  Pickup(b, W) {                              // a turning ring on the roof, a bent post and two struts
    b.add(new THREE.TorusGeometry(.40, .045, 8, 28), '#554d49', { p: [0, .05, 0], r: [Math.PI / 2, 0, 0] }).cyl(.34, .36, .05, 24, DARK, { p: [0, .04, 0] }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.cyl(.022, .022, .03, 6, '#8b8176', { p: [Math.cos(a) * .40, .10, Math.sin(a) * .40] }); }
    b.cyl(.085, .13, .34, 14, '#554d49', { p: [0, .22, 0] }).cyl(.12, .12, .06, 14, IRON, { p: [0, .40, 0] }); both(k => b.pipe([[.30 * k, .06, -.12], [.26 * k, .26, -.05], [.21 * k, .46, 0]], .028, '#554d49', { n: 7 }).box(.035, .34, .20, '#554d49', { p: [.21 * k, .56, 0] }).cyl(.05, .05, .05, 12, '#8b8176', { p: [.235 * k, .66, 0], r: [0, 0, Math.PI / 2] }));
  },"""+s[z:]
sub("""  Pickup(g, W) { g.box(.34, .34, .8, DARK, { p: [0, .66, -.1] }).box(.36, .3, .4, '#6d7a45', { p: [.38, .6, -.14] }).taper(1, .62, .07, .82, 1, W, { p: [0, .76, .34], r: [-.14, 0, 0] });""","""  Pickup(g, W) {                              // six barrels, motor, ammunition case with a hanging belt, grips, a bent shield with a slit
    g.cyl(.155, .165, .50, 18, DARK, { p: [0, .66, .02], r: FWD }).cyl(.185, .185, .06, 18, IRON, { p: [0, .66, .26], r: FWD }).cyl(.175, .175, .05, 18, IRON, { p: [0, .66, -.22], r: FWD }).cyl(.10, .12, .20, 14, '#554d49', { p: [0, .66, -.34], r: FWD }).cyl(.07, .07, .30, 12, '#554d49', { p: [0, .86, -.02], r: FWD }).cyl(.05, .05, .06, 10, '#8b8176', { p: [0, .86, .15], r: FWD }).box(.10, .10, .20, DARK, { p: [0, .79, -.02] });
    both(k => g.pipe([[.05 * k, .70, -.42], [.17 * k, .72, -.50], [.18 * k, .60, -.56]], .020, '#554d49', { n: 6 }).cyl(.032, .032, .15, 9, '#2b2320', { p: [.18 * k, .60, -.56], r: [.3, 0, 0] })); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.cyl(.014, .014, .02, 6, '#8b8176', { p: [Math.cos(a) * .165, .66 + Math.sin(a) * .165, .295], r: FWD, ink: false }); }
    g.box(.26, .30, .42, '#6f7748', { p: [.44, .52, -.12] }).box(.28, .035, .44, '#6f7748', { p: [.44, .68, -.12] }).box(.27, .03, .03, '#8b8176', { p: [.44, .60, .095] }).pipe([[.44, .70, .02], [.44, .76, .02], [.44, .76, -.24], [.44, .70, -.24]], .012, '#554d49', { n: 5 }).box(.18, .035, .10, '#554d49', { p: [.27, .40, -.1] });
    for (let i = 0; i < 11; i++) { const q = i / 10, x = lerp(.34, .13, q), y = .71 + Math.sin(q * Math.PI) * .085 - q * .02; g.cyl(.017, .017, .15, 7, '#b98a3c', { p: [x, y, .06], r: FWD, ink: false }).cyl(.006, .015, .05, 7, '#a0714f', { p: [x, y, .16], r: FWD, ink: false }); }
    both(k => g.surf((u, v) => [k * lerp(.17, .55, u), .44 + v * lerp(.62, .50, u), .42 - u * u * .16 - v * .07], 8, 5, W, { out: [0, .7, -.6] }).surf((u, v) => [k * lerp(.17, .55, u), .44 + v * lerp(.62, .50, u), .405 - u * u * .16 - v * .07], 4, 2, '#554d49', { out: [0, .7, -.6], inside: true }).pipe([[.17 * k, .44, .42], [.36 * k, .44, .38], [.55 * k, .44, .26], [.55 * k, .94, .19], [.36 * k, 1.0, .31], [.17 * k, 1.06, .35]], .014, RUSTED, { n: 5, seg: 3 }));
    g.surf((u, v) => [lerp(-.17, .17, u), .92 + v * .14, .365 - v * .015], 2, 1, W, { out: [0, .7, -.6] });""")
sub("const pickupBody","const pickupBody",0)
sub("  // spikes along the sills\n  both(","  if (!K.clean) both(")
sub("b.loose = 0; for (let i = 0; i < 4; i++) b.box(.06, .025, .42, war","b.loose = 0; if (!K.clean) for (let i = 0; i < 4; i++) b.box(.06, .025, .42, war")
sub("ink: false }); b.box(.62, .025, .06, war,","ink: false }); if (!K.clean) b.box(.62, .025, .06, war,")
sub("  if (K.h) { const [y, z, w] = K.h;","  if (K.h && !K.clean) { const [y, z, w] = K.h;")
sub("q.cyl(w, w, l, 6, metal,","q.cyl(w, w, l, 10, metal,"); sub("q.cyl(r + w * 1.4, r + w * 1.4, .09, 10, ring","q.cyl(r + w * 1.4, r + w * 1.4, .09, 18, ring")
# paint: small chips with rust bleeding out of them, streaks and grime instead of large round patches
sub("smoothstep(.83, .87, a.r*.66 + b.r*.34)*near*.9)","smoothstep(.70, .75, b.r*.72 + a.g*.28)*near*.9)")
sub("vec3 under = mix(vec3(.17,.085,.045), vec3(.33,.30,.27), step(.5, b.g));","""float bleed = smoothstep(.50, .72, b.r*.72 + a.g*.28)*(1. - gGlass), run = texture2D(uDetail, vec2((vOb.x + vOb.z)*.55, vOb.y*.045)).r, side = 1. - smoothstep(.4, .9, abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y));
        c = mix(c, c*vec3(.70,.45,.29), bleed*.62); c = mix(c, c*vec3(.60,.46,.36), smoothstep(.50, .78, run)*side*.7*(1. - gGlass)); c *= 1. - .16*(1. - gGlass); vec3 under = mix(vec3(.17,.085,.045), vec3(.24,.19,.16), step(.62, b.g));""")
sub("gR = mix(.40 + .24*fade, .62, chip);","gR = mix(.50 + .26*fade, .72, max(chip, bleed*.7));")
open('sample.html','w').write(s)
