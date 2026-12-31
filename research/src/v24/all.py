import re
exec(open('sample.py').read())          # Pickup, people, paint
s=open('sample.html').read()
C=open('cars.js').read(); G=open('guns.js').read()
# far versions: the same recipes with fewer sides, small parts left out
sub("Builder.prototype.surf = function (f, nu, nv, color, { flip = false, out = null, inside = false } = {}) {   // a smooth skin over f(u, v), u and v from 0 to 1\n","""let COARSE = false;                              // true while the simple version for far away is being built
{ const P = Builder.prototype, box = P.box, cyl = P.cyl; P.box = function (w, h, d, c, o) { return COARSE && Math.max(w, h, d) < .15 ? this : box.call(this, w, h, d, c, o); }; P.cyl = function (a, b, h, n, c, o) { return COARSE ? Math.max(a * 2, b * 2, h) < .17 ? this : cyl.call(this, a, b, h, Math.max(5, Math.ceil(n * .45)), c, o) : cyl.call(this, a, b, h, n, c, o); }; }
const twin = f => { const a = f(); COARSE = true; try { a.far = f(); } finally { COARSE = false; } return a; };
Builder.prototype.surf = function (f, nu, nv, color, { flip = false, out = null, inside = false } = {}) {   // a smooth skin over f(u, v), u and v from 0 to 1
  if (COARSE) { nu = nu > 20 ? Math.max(12, Math.round(nu * .4)) : Math.max(1, Math.round(nu * .45)); nv = Math.max(1, Math.round(nv * .45)); }
""")
sub("{ n = 7, seg = 5, tight = .15 } = {}) {","{ n = 7, seg = 5, tight = .15 } = {}) { if (COARSE) { if (r < .02) return this; for (let i = 0; i < pts.length - 1; i++) this.beam(pts[i], pts[i + 1], r * 1.8, color); return this; }")
sub("for (let i = 0; i <= n; i++) this.beam(L(a, b, i / n)","if (COARSE) { n = Math.ceil(n / 3); m = Math.ceil(m / 3); r *= 1.6; } for (let i = 0; i <= n; i++) this.beam(L(a, b, i / n)")
sub("const h = []; for (let i = 0; i <= 26; i++)","if (COARSE) return; const h = []; for (let i = 0; i <= 26; i++)")
sub("  for (let i = 0; i < 24; i++) for (const s of [1, -1]) { const a = (i + (s > 0 ? .5 : 0)) / 24 * TAU;","  if (!COARSE) for (let i = 0; i < 24; i++) for (const s of [1, -1]) { const a = (i + (s > 0 ? .5 : 0)) / 24 * TAU;")
sub("const lathe = (pts, n) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);","const lathe = (pts, n) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), COARSE ? Math.min(n, 12) : n);")
# cars, wheels, lamps
sub("const KIT = {","const KIT = {",1)
a=s.index("const LAMPS = {"); z=s.index("\n",a); 
s=s[:a]+s[z+1:]
sub("const GUNSTYLE = {",C+"const GUNSTYLE = {")
K=dict(Rig=(1.09,3.10),Brute=(.98,2.80),Interceptor=(.94,1.475),Scrapper=(.99,1.72),Buggy=(.70,1.945),Rally=(.92,1.675),Hotrod=(.75,1.75),Hearse=(.94,1.74),Camper=(.955,2.25),Bus=(1.15,3.035))
for k,(w,y) in K.items():
    m=re.search(r'\n  '+k+r':\s+\{ w: [\d.]+,(.*?r: \[)[\d.]+,(.*?\]),\s+h: .*?(e: \[.*?\]),(\s+n: \[.*?\]), .*?\},\n',s); assert m,k
    s=s[:m.start()]+f"\n  {k}: {{ w: {w},{m[1]}{y},{m[2]}, h: null, {m[3]},{m[4]}, g: null, clean: true }},\n"+s[m.end():]
a=s.index("  if (K.g) both(k => { const [x, y, z, d] = K.g"); s=s[:a]+s[s.index("\n",a)+1:]; s=s.replace("  // window bars\n","",1)
sub("function mountGuns(R, kind, add) {",G+"function mountGuns(R, kind, add) {")
# makeRig with near and far geometry
a=s.index("b = new Builder(), W = PAINTS[paint] || PAINTS.White; BODIES[kind](b, W);"); z=s.index("\n",a)
s=s[:a]+"W = PAINTS[paint] || PAINTS.White, shop = SHOP.get(kind + paint) || {}, b = shop.b ||= twin(() => { const b = new Builder(); BODIES[kind](b, W); wasteland(b, kind, W); return b; }); rig.mat = wreckMat(rig.dmg); rig.parts = []; rig.shop = shop; SHOP.delete(kind + paint); SHOP.set(kind + paint, shop); if (SHOP.size > 10) { const [k, o] = SHOP.entries().next().value; SHOP.delete(k); for (const q of Object.values(o)) for (const g of [q, q.far]) g?.geo?.dispose(); }"+s[z:]
a=s.index("  const add = (q, mat, parent = rig.body) => {",a); z=s.index("  rig.brakeMat = new THREE.MeshBasicMaterial",a)
s=s[:a]+"""  const add = (q, mat, parent = rig.body) => { const m = new THREE.Mesh(q.geo || (q.geo = q.build()), mat); m.castShadow = m.receiveShadow = true; parent.add(m); if (q.far) { q.far.geo ||= q.far.build(); rig.parts.push([m, q.geo, q.far.geo]); } return m; };
  if (!b.geo) for (const q of [b, b.far]) { q.geo = q.build(); q.geo.setAttribute('aLoose', new THREE.Float32BufferAttribute(q.lo, 1)); } add(b, rig.mat); const L = LENS[kind], A = TAILS[kind];
  { const q = new Builder(); both(k => q.cyl(L[3], L[3], .025, 18, '#ffe2a8', { p: [L[0] * k, L[1], L[2]], r: FWD })); rig.lamps = add(q, glowMat); }
"""+s[z:]
a=s.index("const bx = kind === 'Buggy' ? .35"); z=s.index("\n",a); s=s[:a]+"{ const q = new Builder(); both(k => q.box(A[3], A[4], .05, '#fff', { p: [A[0] * k, A[1], A[2]] })); add(q, rig.brakeMat); }"+s[z:]
a=s.index("  const wheel = (r, w) => { const q = new Builder(), k = r / .5"); s=s[:a]+"  const wheel = (r, w) => shop['w' + r + w] ||= twin(() => kind === 'Pickup' ? pickupWheel(r, w) : roadWheel(kind, r, w));\n"+s[s.index("\n",a)+1:]
sub("kind === 'Pickup' ? pickupWheel(V.wr, V.tyre) : wheel(V.wrF || V.wr,","wheel(V.wrF || V.wr,")
sub("foot = new Builder(), g = new Builder(), k = R.gunScale","k = R.gunScale")
sub("GUNSTYLE[kind](foot, W); const [y, len, spin] = GUNS3D[kind](g, W);","const shop = R.shop, foot = shop.foot ||= twin(() => { const q = new Builder(); GUNSTYLE[kind](q, W); return q; }), g = shop.g ||= twin(() => { const q = new Builder(); q.out = GUNS3D[kind](q, W); return q; }), [y, len, spin] = g.out;")
sub("rig.root.traverse(o => { if (o.isMesh) o.geometry.dispose(); });","const kept = new Set(rig.parts.flatMap(p => [p[1], p[2]])); rig.root.traverse(o => { if (o.isMesh && !kept.has(o.geometry)) o.geometry.dispose(); });"); sub("rig.mat.dispose(); rig.ink.dispose();","rig.mat.dispose();")
sub("const twin = f =>","const SHOP = new Map();                          // built cars, kept for the next time somebody drives the same one\nconst twin = f =>")
sub("  const r = F.rig; if (!r || F.dead) return; const want","  const r = F.rig; if (!r) return; { const d = Math.hypot(F.T.x - camera.position.x, F.T.z - camera.position.z) * camera.fov / 60, far = r.isFar ? d > 21 : d > 25; if (far !== !!r.isFar) { r.isFar = far; for (const [m, a, b] of r.parts) m.geometry = far ? b : a; } }   // the simple version when it is far away\n  if (F.dead) return; const want")
sub("smoothstep(.665 - .20*uDmg, .69 - .20*uDmg, n)*paint","smoothstep(.745 - .28*uDmg, .775 - .28*uDmg, n)*paint")
a=s.index("const wreckInk = "); s=s[:a]+s[s.index("\n",a)+1:]
sub("near = dist < scene.fog.far; if (near && !p.rig) p.rig = makeRig(p.kind, p.paint);","near = dist < scene.fog.far && (!!p.rig || this.builtAt !== uTime.value); if (near && !p.rig) { this.builtAt = uTime.value; p.rig = makeRig(p.kind, p.paint); }   // one new car per frame, so that a match starts without a jolt")
a=s.index('const BOX = {"'); s=s[:a]+'const BOX = '+open('carboxes.json').read()+s[s.index('}, FLY',a)+1:] if '}, FLY' in s[a:s.index("\n",a)] else 1/0
s,n=re.subn(r'PROTOCOL = 20\b','PROTOCOL = 21',s); assert n==1,n
open('all.html','w').write(s); print(len(s))
