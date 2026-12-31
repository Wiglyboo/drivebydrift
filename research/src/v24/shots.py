S=open('shots.js').read()
sub("const SHOT_MAT = {}, shotMat",S+"const SHOT_MAT = {}, shotMat")
# materials with other amounts of dust need their own program
sub("metalness: 0, ...o }); m.envMapIntensity","metalness: 0, ...o }); m.customProgramCacheKey = () => 'real' + dusty; m.envMapIntensity")
a=s.index("    if (G.kind === 'oil') return; const big = G.kind === 'shell' ? 1.3"); z=s.index("\n",a); s=s[:a]+"    muzzleFire(F, x, y, z, w);"+s[z:]
a=s.index("m = q.mesh = new THREE.Mesh(G.kind === 'bullet'"); z=s.index("scene.add(m);",a)
s=s[:a]+"m = q.mesh = shotModel(F, G, c); q.color = tmpC.set(c).toArray(); m.position.set(x, y, z); m.rotation.y = w; if (G.kind === 'bullet') m.children[0].scale.z = .5; "+s[z:]
a=s.index("    q.mesh.position.set(nx, q.y, nz); q.mesh.rotation.y = G.kind"); z=s.index("    if (!D && !end) return true;",a)
s=s[:a]+"""    { const m = q.mesh, u = m.userData, go = Math.hypot(nx - A[0], nz - A[2]), dy = q.y - y0; m.position.set(nx, q.y, nz); m.rotation.y = q.w; if (go > .01) { const p = -Math.atan2(dy, go); m.rotation.x = q.age < dt * 1.5 ? p : lerp(m.rotation.x, p, .5); }
      if (u.long) { const far = Math.hypot(nx - camera.position.x, nz - camera.position.z), t = m.children[0]; t.scale.z = Math.min(u.long, q.run + .4); t.scale.x = t.scale.y = u.wide ??= t.scale.x; m.scale.x = m.scale.y = 1 + far / 70; }   // far tracers are drawn wider, so that they stay visible
      if (u.spin) { u.spin.rotation.y = q.age * 38; m.rotation.x = 0; } if (u.tumble) { m.rotation.x = 0; u.tumble.rotation.set(q.age * 9.5, 0, q.age * 2.3 + q.ph); u.lamp.visible = Math.sin(q.age * 34) > 0; }
      if (near) shotTrail(q, A[0], A[1], A[2], nx, q.y, nz); }
"""+s[z:]
# canisters that lie on the ground or stick to a car
sub("m = new THREE.Mesh(G_CAN, shotMat(G.color)), q = { F, G, O,","m = shotModel(F, G, G.color), q = { F, G, O,"); sub("m.scale.setScalar(G.size); scene.add(m); this.cans.push(q);","m.userData.tumble.rotation.set(1.25, Math.random() * TAU, .25); q.turn = Math.random() * TAU - (O ? O.T.yaw : 0); scene.add(m); this.cans.push(q); Sparks.emit(q.x, q.y, q.z, 10, 5); if (!O) Dust.puff(q.x, q.y, q.z, 0, 1, 0, .6);")
sub("c.m.material = shotMat(blink ? '#fff3c4' : c.G.color);","c.m.rotation.y = c.turn + (c.O ? c.O.T.yaw : 0); { const u = c.m.userData; u.lamp.visible = blink; u.lamp.scale.setScalar(left < .5 ? 2 : 1.3); if (Math.random() < dt * (left < .7 ? 60 : 26)) { Sparks.emit(c.x, c.y + .4, c.z, 1, 3); Dust.emit(c.x, c.y + .5, c.z, (Math.random() - .5) * 2, 2.2, (Math.random() - .5) * 2, { life: .6, size: .22, grow: .9, alpha: .45, gravity: -.2, drag: 1.5, color: [.70, .66, .62] }); } }")
# burning oil
sub("f.oil.material = M_OIL;","f.oil.material = M_POOL;"); sub("M_FIRE = flash('#ff7a1c', { opacity: .9 })","M_FIRE = flash('#ff7a1c', { opacity: .5 })")
sub("spark(x, groundAt(x, z) + .3, z, 1.5 + Math.random()); }","spark(x, groundAt(x, z) + .3, z, 1.3 + Math.random() * .9); if (Math.random() < .16) Dust.emit(x, groundAt(x, z) + 1.4, z, 0, 2.4, 0, { life: 1.5, size: .8, grow: 1.8, alpha: .5, gravity: -.3, drag: .8, color: [.14, .12, .11] }); }")
sub("color: c < .3 ? [1, .9, .45] : c < .7 ? [1, .6, .15] : [.95, .3, .08] });","color: c < .25 ? [1, .72, .30] : c < .7 ? [1, .48, .12] : [.88, .26, .06] });")
# round things are shaded round: barrels, tanks, wheels, bombs
sub("this.loc = []; this.dim = []; }","this.loc = []; this.dim = []; this.nor = []; }")
sub("    { // aLoc: the place on the piece","    { const N = g.attributes.normal, round = N && !jitter && (/^(Sphere|Torus)/.test(geo.type) || /^(Cylinder|Cone)/.test(geo.type) && (geo.parameters.radialSegments || 0) >= 7), nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < a.count; i++) { if (round) { v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.nor.push(v.x, v.y, v.z); } else this.nor.push(0, 0, 0); } }\n    { // aLoc: the place on the piece")
sub("this.dim.push(...o.dim);","this.dim.push(...o.dim); { const nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < o.nor.length; i += 3) { v.set(o.nor[i], o.nor[i + 1], o.nor[i + 2]); if (v.lengthSq()) v.applyMatrix3(nm).normalize(); this.nor.push(v.x, v.y, v.z); } }")
sub("    g.computeVertexNormals(); return g;\n","    g.computeVertexNormals(); { const N = g.attributes.normal.array; for (let i = 0; i < N.length; i += 3) if (this.nor[i] || this.nor[i + 1] || this.nor[i + 2]) { N[i] = this.nor[i]; N[i + 1] = this.nor[i + 1]; N[i + 2] = this.nor[i + 2]; } } return g;\n")
