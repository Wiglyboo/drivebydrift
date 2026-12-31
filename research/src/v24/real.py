import re
s=open('base.html').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
def cut(a,z,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); i=s.index(a); j=s.index(z,i); s=s[:i]+b+s[j:]
R=open('real.js').read(); F=open('fx.js').read()
# --- numbers in one place
sub("  world: {\n    size: 800,","""  look: {                   // the realistic look
    sun: 5.6, sky: 1.35,    // strength of the sun and of the soft light from the sky
    mirror: .38,            // how strongly metal, glass and paint mirror the sky
    haze: .0032,            // dust hanging in the air, more = hazier in the distance
    texture: 512,           // size of the two textures drawn at the start
    markSeconds: 45,        // how long craters stay in the sand
  },
  world: {
    size: 800,""")
s=s.replace("range: 5, ink: true","range: 5, ink: false").replace("range: 4, ink: true","range: 4, ink: false")
# --- light, sky and air
sub("const FOG = '#f1dcbb';","""const FOG = '#c8a07c';
// Dust in the air: thicker far away, golden toward the sun. Replaces the plain fog of every material
const HAZE = `const vec3 SUND = vec3(-.9344, .2781, .2225);`;
THREE.ShaderChunk.fog_pars_vertex = THREE.ShaderChunk.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth; varying vec3 vFogW;');
THREE.ShaderChunk.fog_vertex = THREE.ShaderChunk.fog_vertex.replace('vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z; vFogW = (vec4(mvPosition.xyz, 0.)*viewMatrix).xyz;');
THREE.ShaderChunk.fog_pars_fragment = THREE.ShaderChunk.fog_pars_fragment.replace('varying float vFogDepth;', 'varying float vFogDepth; varying vec3 vFogW; ' + HAZE);
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  { float fs = max(dot(normalize(vFogW), SUND), 0.); fs = fs*fs*fs; float ff = max(smoothstep(fogNear, fogFar, vFogDepth), (1. - exp(-vFogDepth*${CONFIG.look.haze}))*.62); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, vec3(1., .70, .40), fs*.8), ff); }
#endif`;""")
sub("const SUN = new THREE.Vector3(-0.84, 0.46, 0.20).normalize();","const SUN = new THREE.Vector3(-0.84, 0.25, 0.20).normalize();")
sub("new THREE.DirectionalLight('#ffd29a', 3.7)","new THREE.DirectionalLight('#ffb67a', CONFIG.look.sun)")
sub("new THREE.HemisphereLight('#dcd6d0', '#d9a066', 1.5)","new THREE.HemisphereLight('#a9b2cc', '#9a6a48', CONFIG.look.sky)")
cut("  fragmentShader: `varying vec3 vDir; uniform vec3 sunDir, haze;","}));\nsky.renderOrder","""  fragmentShader: `varying vec3 vDir; uniform vec3 sunDir, haze; uniform sampler2D uNoise;
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return texture2D(uNoise, (i+f+.5)/256.).r; }
    void main(){
      vec3 d = normalize(vDir); float h = max(d.y, 0.), s = max(dot(d, sunDir), 0.), s3 = s*s*s;
      vec3 c = mix(mix(haze, vec3(1.,.70,.40), s3*.8), mix(vec3(.66,.62,.64), vec3(.98,.80,.60), s3), smoothstep(.0,.22,h));
      c = mix(c, vec3(.36,.43,.56), smoothstep(.12,.80,h));
      if (h > .02) { vec2 p = d.xz/(h + .16)*vec2(1.1, 2.3); float n = n2(p*1.3)*.5 + n2(p*2.9 + 7.)*.27 + n2(p*6.1)*.15 + n2(p*13.)*.08;   // thin torn clouds
        c = mix(c, mix(vec3(.80,.66,.62), vec3(1.,.84,.62), s3), smoothstep(.50,.80,n)*.62*smoothstep(.02,.22,h)); }
      c += vec3(1.,.66,.34)*(pow(s, 1800.)*2.2 + pow(s, 90.)*.22 + pow(s, 8.)*.16);
      gl_FragColor = vec4(c, 1.);
    }`,
""")
sub("const uTime = { value: 0 };\n","const uTime = { value: 0 };\n")
# --- materials
sub("const sandMat = new THREE.MeshToonMaterial({ vertexColors: true });","sky.material.uniforms.uNoise = uNoise;\n"+R+"\nconst sandMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96, metalness: 0 });")
sub("  sh.uniforms.uTime = uTime; sh.uniforms.uNoise = uNoise;\n","  sh.uniforms.uTime = uTime; sh.uniforms.uNoise = uNoise; sh.uniforms.uDetail = uDetail; sh.uniforms.uDune = uDune;\n")
sub(".replace('#include <gradientmap_pars_fragment>', cel('.028')).replace('#include <common>', `#include <common>\n    uniform float uTime;",""".replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix*vec4(gS.x, 0., gS.y, 0.)).xyz);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRo;').replace('#include <common>', `#include <common>
    uniform sampler2D uDetail, uDune; vec2 gS = vec2(0.); float gRo = .96; uniform float uTime;""")
a=s.index("      vec3 c = diffuseColor.rgb; c *= .97 + .06*vn(P*.09);"); z=s.index("      // the trail: packed",a)
s=s[:a]+f"""      vec3 c = diffuseColor.rgb; float dist = length(vViewPosition), fine = 1. - smoothstep(18., 75., dist), mid = 1. - smoothstep(60., 260., dist);
      vec4 A = texture2D(uDune, P*.155), B = texture2D(uDune, mat2(.80,.60,-.60,.80)*P*.047), Z = texture2D(uDetail, P*.0135), Y = texture2D(uDetail, P*.071);
      vec2 rad = P - vec2({{PX}}, {{PZ}}); float rd = length(rad), pit = 1. - smoothstep({{PR}} - 1., {{PR}} + 3., rd), rip = vInfo.w*dry*mix(1., .35 + .65*smoothstep(.40, .66, Z.g), pit);
      gS = ((A.rg - .502)*1.15*fine*rip + (B.rg - .502)*.95*mid*rip + (Y.rg - .5)*.16*mid);
      c = mix(c, vec3(dot(c, vec3(.30,.59,.11)))*vec3(1.10,.98,.84), .55)*vec3(.50,.44,.40);           // packed brown dirt with sand on it
      c *= .80 + .30*Z.r + .16*Y.g; c = mix(c, c*vec3(.86,.74,.62), smoothstep(.50, .78, Z.g)*.55);      // damp and darker patches
      c *= 1. + (A.b - .42)*.26*fine*rip + (B.b - .42)*.20*mid*rip; c *= .93 + .14*A.a*fine + .07*(1. - fine);
      vec3 ink = vec3(.52,.42,.32);
      // the arena floor: driven hard in a wide ring, with darkness gathering at the foot of the wall
      float ring = smoothstep(22., 48., rd)*(1. - smoothstep({{PR}} - 34., {{PR}} - 12., rd))*pit; c = mix(c, c*vec3(.88,.80,.72), ring*(.35 + .5*Y.r)); gRo = .97 - .10*ring;
      c *= 1. - .50*pit*smoothstep({{PR}} - 7., {{PR}} - .2, rd)*(.8 + .4*Y.r);
""".replace("{{","{").replace("}}","}").replace("{PX}","${PIT.X.toFixed(1)}").replace("{PZ}","${PIT.Z.toFixed(1)}").replace("{PR}","${PIT.R.toFixed(1)}")+s[z:]
a=s.index("const grime = m =>"); z=s.index("/* INK: outlines",a)
s=s[:a]+"""const propMat = realMat([.30, .45]), leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .95 });
{ // the mirror image: the sky dome and a disc of sand, blurred once at the start
  const S = new THREE.Scene(), g = new THREE.PMREMGenerator(renderer), d = new THREE.Mesh(sky.geometry, sky.material), f = new THREE.Mesh(new THREE.CylinderGeometry(900, 900, 1, 24), new THREE.MeshBasicMaterial({ color: '#a37a4c', fog: false })), w = new THREE.Mesh(new THREE.CylinderGeometry(112, 112, 24, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#8a6844', side: THREE.BackSide, fog: false }));
  f.position.y = -3; w.position.y = 8; S.add(d, f, w); const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; uSeen.value = g.fromScene(S, .01, 1, 1400).texture; renderer.toneMapping = tm; g.dispose(); }
"""+s[z:]
sub("new THREE.BoxGeometry(1, 1, 1), new THREE.MeshToonMaterial(), this.MAX","new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .78, metalness: .15 }), this.MAX")
sub("new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true","new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide, polygonOffset: true")
sub("const m = grime(new THREE.MeshToonMaterial({ vertexColors: true })), base = m.onBeforeCompile;","const m = realMat([.16, .70], { envMap: uSeen.value }), base = m.onBeforeCompile;")
# car damage tells the surface about rust, soot and glass
sub("rust*.86);\n","rust*.86); gRust = rust; gGlass = glass;\n")
sub("diffuseColor.rgb *= 1. - .74*soot;","diffuseColor.rgb *= 1. - .74*soot; gRust = max(gRust, soot*.8);")
# --- Builder: every piece remembers its size and stuff. No more ink hulls
sub("this.lo = []; this.ilo = []; this.loose = 0; }","this.lo = []; this.ilo = []; this.loose = 0; this.loc = []; this.dim = []; }")
sub("    if (ink) this.outline(from);\n    return this;","""    { // aLoc: the place on the piece in metres, aDim: half its size, and stuff * 10 + a number of its own (+ 5: edges unknown)
      const P = geo.parameters || {}, box = geo.type === 'BoxGeometry' && a.count === 36, rod = geo.type === 'CylinderGeometry' || geo.type === 'ConeGeometry', stuff = STUFF['#' + new THREE.Color(color).getHexString()] ?? 0, sd = stuff * 10 + hash(from + 7, this.pos.length % 977) * 4.9; let d;
      if (box) d = [P.width / 2 * s[0], P.height / 2 * s[1], P.depth / 2 * s[2]].map(Math.abs); else if (rod) d = [Math.max(P.radiusTop ?? 0, P.radiusBottom ?? P.radius ?? 0) * s[0], P.height / 2 * s[1], -1]; else { g.computeBoundingBox(); const q = g.boundingBox; d = [(q.max.x - q.min.x) / 2 * s[0], (q.max.y - q.min.y) / 2 * s[1], (q.max.z - q.min.z) / 2 * s[2]]; }
      for (let i = 0; i < a.count; i++) { if (box) this.loc.push(CUBE36[i * 3] * d[0], CUBE36[i * 3 + 1] * d[1], CUBE36[i * 3 + 2] * d[2]); else this.loc.push(a.getX(i) * s[0], a.getY(i) * s[1], a.getZ(i) * s[2]); this.dim.push(d[0], d[1], d[2], box || rod ? sd : sd + 5); } }
    return this;""")
sub("this.lo.push(...o.lo); this.ilo.push(...o.ilo);","this.lo.push(...o.lo); this.ilo.push(...o.ilo); this.loc.push(...o.loc); this.dim.push(...o.dim);")
sub("    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));\n    g.computeVertexNormals(); return g;","    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setAttribute('aLoc', new THREE.Float32BufferAttribute(this.loc, 3)); g.setAttribute('aDim', new THREE.Float32BufferAttribute(this.dim, 4));\n    g.computeVertexNormals(); return g;")
# --- cars: contact shadow
sub("  mountGuns(rig, kind, add); rig.root.add(rig.body);","  { const B = V.box?.rect || [-V.wb - 1, V.wb + 1, V.tw + .3], q = rig.blob = new THREE.Mesh(BLOB_GEO, BLOB_MAT); q.name = 'blob'; q.scale.set(B[2] * 2 + 1.5, 1, B[1] - B[0] + 1.5); q.position.set(0, .07, (B[0] + B[1]) / 2); q.renderOrder = 6; rig.root.add(q); }\n  mountGuns(rig, kind, add); rig.root.add(rig.body);")
sub("o.name === 'ink') return; const a = o.geometry","o.name === 'ink' || o.name === 'blob') return; const a = o.geometry")
sub("  rig.body.position.y = T.heave;","  rig.blob.visible = !T.flip && !T.barrel && T.grounded; rig.body.position.y = T.heave;")
# --- dust, smoke and fire
sub("const DUST = [.94, .84, .68];","const DUST = [.88, .68, .49];")
for a,b in [("color: [.97, .85, .65]","color: [.84, .65, .47]"),("color: [.98, .88, .69]","color: [.88, .68, .49]"),("color: [.99, .91, .75]","color: [.90, .71, .52]")]: sub(a,b)
sub("    p.seed = o.grow > .5 ? Math.random() : -1;","    p.seed = o.grow > .5 || o.size > .4 && c[2] < .55 && c[0] > .8 ? Math.random() : -1;   // clouds and flames are ragged, sparks are round")
sub("gl_FragColor = vec4(vC.rgb*(1. - big*(.13*q.y + .16*n + .05)), a);","float hot = step(.45, vC.r - vC.b), gray = 1. - smoothstep(.0, .14, vC.r - vC.b); gl_FragColor = vec4(vC.rgb*mix(vec3(1.), vec3(.86,.68,.53), gray)*(1. - big*(1. - hot)*(.20*q.y + .10*q.x + .24*n + .04)) + hot*big*vec3(.16,.05,.0)*(1. - r), a);")
sub("  sparks(x, y, z, n) { for (let i = 0; i < n; i++) Dust.emit(x, y, z, (Math.random() - .5) * 10, 2 + Math.random() * 5, (Math.random() - .5) * 10, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] }); },","  sparks(x, y, z, n) { Sparks.emit(x, y, z, n * 2, 8); if (n > 4) { Fx.add(glow('#ffb35a', .8), .09, m => { m.position.set(x, y, z); m.scale.setScalar(1.6); }); for (let i = 0; i < 2; i++) Dust.puff(x, y, z, (Math.random() - .5) * 3, 1, (Math.random() - .5) * 3, .35, [.45, .41, .37]); } },")
sub("for (let i = 0; i < 6; i++) Dust.emit(T.x + nx * V.rad, T.y + .8, T.z + nz * V.rad, T.vx * .6 + (Math.random() - .5) * 5, 2 + Math.random() * 4, T.vz * .6 + (Math.random() - .5) * 5, { life: .3, size: .3, grow: -.4, alpha: 1, gravity: 9, drag: 0, color: [1, .8, .35] });","{ const x = T.x + nx * V.rad, z = T.z + nz * V.rad; Sparks.emit(x, T.y + .8, z, 14, 5, T.vx * .6, T.vz * .6); for (let i = 0; i < 5; i++) Dust.puff(x, T.y + .6 + Math.random(), z, T.vx * .3 - nx * 2, 1, T.vz * .3 - nz * 2, .6, [.66, .48, .33]); }")
sub("Smash.piece(T.x - nx, T.y + .9, T.z - nz, nx * 3 +","if (!i) Sparks.emit((T.x + O.x) / 2, T.y + 1, (T.z + O.z) / 2, 8 + vn * 1.5, 7, T.vx * .3, T.vz * .3); else Smash.piece(T.x - nx, T.y + .9, T.z - nz, nx * 3 +")
sub("Fx.add(new THREE.Mesh(G_BALL, flash('#ffe08a')), .05 + big * .04, m => { m.position.set(...this.muzzle(F)); m.scale.setScalar(big * (.8 + Math.random() * .4)); });","Fx.add(glow('#ffb04a'), .05 + big * .04, m => { m.position.set(...this.muzzle(F)); m.scale.setScalar((.8 + big * 3.4) * (.8 + Math.random() * .4)); });")
# where shots end: chips from walls, pocks in the sand
sub("    else if (near && (!out || Math.random() < .5)) Dust.puff(nx, q.y, nz, 0, 2, 0, .45); return false;","""    else if (near && !out) { const hard = wall || S && S.t > 1; if (hard) { Sparks.emit(nx, q.y, nz, 3, 5); if (Math.random() < .4) Smash.piece(nx, q.y, nz, (Math.random() - .5) * 5, 2 + Math.random() * 2, (Math.random() - .5) * 5, .13, wall ? '#b98f5c' : '#6b5a4c'); } for (let i = 0; i < 2; i++) Dust.puff(nx, q.y, nz, (Math.random() - .5) * 2, 1.4, (Math.random() - .5) * 2, .5, wall ? [.60, .45, .33] : DUST); }
    else if (near && Math.random() < .5) { Dust.puff(nx, floor + .2, nz, 0, 2.4, 0, .45); if (Math.random() < .5) Marks.add(nx, nz, .45); } return false;""")
# explosions
cut("  boom(x, y, z, R) {","    Sound.play('boom'","""  boom(x, y, z, R) {                           // a flash, rolling fire that turns to smoke, a skirt of dust, sparks, scraps, and a crater
    const near = clamp(1 - Math.hypot(x - truck.x, z - truck.z) / 260, 0, 1), rnd = (a, b) => a + Math.random() * (b - a), q = R / 7; if (y - groundAt(x, z) < 3) Marks.add(x, z, R * .62);
    this.add(glow('#ffe0a8'), .16, (m, k) => { m.position.set(x, y + 1.5, z); m.scale.setScalar(R * (1.7 + k)); m.material.opacity = 1 - k; }); this.add(glow('#ff8a30', .7), .5, (m, k) => { m.position.set(x, y + 1 + k * 2, z); m.scale.setScalar(R * (2.4 - k * .6)); m.material.opacity = .6 * (1 - k) ** 2; }); this.hoop(x, y, z, R);
    if (!near) return; const lots = Dust.limit / Dust.MAX * .75 + .25;
    for (let i = 0; i < 20 * lots; i++) { const a = rnd(0, TAU), v = rnd(1, 7) * q, h = Math.random(); Dust.emit(x + Math.sin(a) * v * .15, y + .8 + h * 1.4 * q, z + Math.cos(a) * v * .15, Math.sin(a) * v, rnd(2, 7), Math.cos(a) * v, { life: rnd(.35, .75), size: rnd(1.4, 2.6) * q, grow: rnd(.8, 1.8) * q, alpha: 1.3, gravity: -2, drag: 2.6, color: h < .35 ? [1, .80, .38] : h < .75 ? [1, .52, .14] : [.85, .27, .07] }); }
    for (let i = 0; i < 16 * lots; i++) { const a = rnd(0, TAU), v = rnd(1, 5) * q, c = rnd(.13, .30); Dust.emit(x + Math.sin(a) * v * .3, y + rnd(1, 3) * q, z + Math.cos(a) * v * .3, Math.sin(a) * v, rnd(2.5, 6), Math.cos(a) * v, { life: rnd(1.3, 2.6), size: rnd(1.3, 2.3) * q, grow: 2.6 * q, alpha: .62, gravity: -.6, drag: 1.5, color: [c, c * .92, c * .86] }); }
    for (let i = 0; i < 18 * lots; i++) { const a = i / 18 / lots * TAU, v = rnd(9, 15) * q; Dust.puff(x + Math.sin(a), y + .4, z + Math.cos(a), Math.sin(a) * v, rnd(.4, 1.6), Math.cos(a) * v, 1.3 * q); }
    Sparks.emit(x, y + 1, z, 34 * Math.min(q, 1.3), 15); for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, v = 5 + Math.random() * 9; Smash.piece(x, y + 1, z, Math.sin(a) * v, 5 + Math.random() * 9, Math.cos(a) * v, i % 3 ? .2 : .34, ['#2b2527', '#6f3a24', '#8b7a66'][i % 3]); }
""")
sub("  badge(F, k) {","  hoop(x, y, z, R) { this.add(new THREE.Mesh(G_RING, flash('#ffe9c4')), .26, (m, k) => { const e = 1 - (1 - k) ** 3; m.position.set(x, y + .5, z); m.scale.setScalar(Math.max(.1, R * e)); m.material.opacity = .5 * (1 - k); }); },   // shows how far the blast reaches\n  badge(F, k) {")
# --- tyre tracks: tread, a pushed-up edge, and every car leaves them
cut("const Tracks = {","  lift(T = truck)","""const Tracks = {                               // ring buffer of ground-hugging quads, faded by age in the shader
  N: 9000, head: 0, mesh: null,
  init() {
    const g = new THREE.BufferGeometry(), ix = new Uint32Array(this.N * 6);
    for (let i = 0; i < this.N; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    this.aP = buf(this.N * 4, 3); this.aI = buf(this.N * 4, 4); g.setAttribute('position', this.aP); g.setAttribute('aInfo', this.aI);
    for (let i = 0; i < this.N * 4; i++) this.aI.setXYZW(i, 0, -1e6, 0, 0);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { life: { value: CONFIG.effects.trackSeconds } }]),
      vertexShader: `attribute vec4 aInfo; uniform float uTime, life; varying float vA, vU, vL;
        #include <fog_pars_vertex>
        void main(){ vU = aInfo.x; vL = aInfo.w; vA = aInfo.z*(1.-smoothstep(.35,1.,(uTime-aInfo.y)/life)); vec4 mvPosition = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `varying float vA, vU, vL; uniform sampler2D uDetail;
        #include <fog_pars_fragment>
        void main(){ float u = abs(vU), n = texture2D(uDetail, vec2(vU*.12, vL*.21)).r, bed = 1.-smoothstep(.52,.70,u + (n-.5)*.25), w = fwidth(vL*2.6), bar = smoothstep(.28,.42,abs(fract(vL*2.6 + u*.55) - .5)*2.)*(1.-smoothstep(.25,.7,w)) + .55*smoothstep(.25,.7,w);
          float berm = smoothstep(.58,.76,u)*(1.-smoothstep(.80,1.,u)), a = vA*bed*(.34 + .36*bar)*(.6 + .8*n); vec3 c = vec3(.17,.105,.065);
          float b = vA*berm*.34*(.4 + n); c = mix(c, vU < 0. ? vec3(.74,.50,.31) : vec3(.27,.17,.11), b/(a + b + .001)); a += b; if (a < .01) discard; gl_FragColor = vec4(c, a);
          #include <fog_fragment>
        }`,
    }));
    this.mesh.material.uniforms.uTime = uTime; this.mesh.material.uniforms.uDetail = uDetail; this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; scene.add(this.mesh);
  },
""")
sub("  update(T) {\n    if (!T.grounded","  update(T, R = rig) {\n    if (!T.grounded")
sub("    for (let i = 0; i < 4; i++) {\n      const w = rig.wheels[i], x = T.x","    const mine = T === truck, step = mine ? .7 : 1.5; for (let i = mine ? 0 : 2; i < 4; i++) {   // your own car leaves four fine tracks, the others two\n      const w = R.wheels[i], x = T.x")
sub("if (l && len < .7) continue;","if (l && len < step) continue;"); sub("hw = .24;","hw = .30 + (w.r > .7 ? .12 : 0);")
sub("const n = { x, z, ax:","const n = { x, z, run: ((l?.run || 0) + len) % 1000, ax:")
sub("this.aI.setXYZ(v, 1, l.t ?? t, l.dark); this.aI.setXYZ(v + 1, -1, l.t ?? t, l.dark); this.aI.setXYZ(v + 2, 1, t, dark); this.aI.setXYZ(v + 3, -1, t, dark);","const r0 = n.run - len; this.aI.setXYZW(v, 1, l.t ?? t, l.dark, r0); this.aI.setXYZW(v + 1, -1, l.t ?? t, l.dark, r0); this.aI.setXYZW(v + 2, 1, t, dark, n.run); this.aI.setXYZW(v + 3, -1, t, dark, n.run);")
sub("for (const a of [this.aP, this.aI]) { a.addUpdateRange(v * 3, 12); a.needsUpdate = true; }","this.aP.addUpdateRange(v * 3, 12); this.aI.addUpdateRange(v * 4, 16); this.aP.needsUpdate = this.aI.needsUpdate = true;")
sub("Dust.fromTruck(T, dt); Tracks.update(T); }","Dust.fromTruck(T, dt); Tracks.update(T, p.rig); }")
B=F[F.index("const BLOB_GEO"):]; F=F.replace(B,"")
sub("const Tracks = {   ",F+"\nconst Tracks = {   "); sub("const LAMPS = {",B+"\nconst LAMPS = {")
sub("Tracks.init(); Smash.init();","Tracks.init(); Sparks.init(); Marks.init(); Smash.init();")
# shadows: a wider strip, because the sun is low
sub("sun.shadow.camera.left = sun.shadow.camera.bottom = -62;","sun.shadow.camera.left = -95; sun.shadow.camera.bottom = -46;"); sub("sun.shadow.camera.right = sun.shadow.camera.top = 62;","sun.shadow.camera.right = 95; sun.shadow.camera.top = 46;")
sub("const px = 124 / (sun.shadow.mapSize.x || 1024),","const px = 190 / (sun.shadow.mapSize.x || 1024), py = 92 / (sun.shadow.mapSize.y || 1024),"); sub("du = Math.round(pu / px) * px - pu;","du = Math.round(pu / py) * py - pu;")
# old tyre tracks all over the arena floor
sub("  lift(T = truck) {","  old() {                                      // tracks of earlier fights, there from the start and for good\n    const Q = rng(515), pos = [], inf = [], ix = [], R0 = PIT.R - 8; for (let k = 0; k < 46; k++) { let a = Q() * TAU, r = 14 + Math.sqrt(Q()) * (R0 - 20), x = Math.sin(a) * r, z = Math.cos(a) * r, w = a + Math.PI / 2 + (Q() - .5) * 1.4, bend = (Q() - .5) * .05, run = Q() * 50; const n = 40 + Q() * 60 | 0, dark = .30 + Q() * .45, tw = .95 + Q() * .5, hw = .28 + Q() * .16; let last = null;\n      for (let i = 0; i <= n; i++) { bend += (Q() - .5) * .012; bend = clamp(bend, -.07, .07); if (Math.hypot(x, z) > R0 - 12) bend = (x * Math.cos(w) - z * Math.sin(w) > 0 ? -1 : 1) * .075; w += bend; x += Math.sin(w) * 1.4; z += Math.cos(w) * 1.4; run += 1.4; if (Math.hypot(x, z) > R0) { last = null; continue; } const cs = Math.cos(w), sn = Math.sin(w), row = [], d = dark * Math.min(1, i / 6, (n - i) / 6) * (.7 + .3 * Math.sin(i * .4 + k));\n        for (const e of [-1, 1]) for (const f of [1, -1]) { const px = PIT.X + x + cs * (e * tw + f * hw), pz = PIT.Z + z - sn * (e * tw + f * hw); row.push(pos.length / 3); pos.push(px, groundAt(px, pz) + .03, pz); inf.push(f, 1e6, d, run); } if (last) for (const q of [0, 2]) ix.push(last[q], last[q + 1], row[q], row[q], last[q + 1], row[q + 1]); last = row; } }\n    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aInfo', new THREE.Float32BufferAttribute(inf, 4)); g.setIndex(ix); const m = new THREE.Mesh(g, this.mesh.material); m.renderOrder = 6; scene.add(m);\n  },\n  lift(T = truck) {")
sub("Pit.init();\n","Pit.init(); Tracks.old();\n")
# landing leaves a scar
sub("function landDust(hit) {","function landDust(hit) { if (hit > 5) Marks.add(truck.x, truck.z, 2.2);")
sub("window.GAME = { ","window.GAME = { Sparks, Marks, Tracks, Fx, Dust, PROPS, propMat, sandMat, sun, ")
# --- the arena in timber
a=s.index("  init() {                                     // the building, in twelve"); z=s.index("    // the crowd: sixteen blocks",a); s=s[:a]+open('stand.js').read()+s[z:]
sub("cheer: 0, crowd: [], parts: null, fires: [],","cheer: 0, crowd: [], parts: null, fires: [], lights: [],")
sub("5.2 + j * rise + .42, .9 + Q() * .3","tier(j) + .2, .95 + Q() * .25"); sub("if (Q() < (j < 2 ? .42 : .56) || seg % 4 === 3 && off < 1.5) continue;","if (Q() < .34 || j > 4 && open((seg + N) % N)) continue;")
sub("taper(.62, 1, .42, .75, .8, '#ffffff', { p: [0, .5, 0] })","taper(.52, 1.05, .34, .82, .8, '#fffffe', { p: [0, .52, 0] })"); sub("'#c98f62', { p: [0, 1.22, 0] }","'#8d6244', { p: [0, 1.24, 0], s: [.8, 1, .8] }")
s=s.replace("box(.13, .62, .13, '#c98f62', { p: [.36, 1, 0], r: [0, 0, -.4] })","box(.12, .62, .12, '#7d543a', { p: [.33, .98, 0], r: [0, 0, -.35] })").replace("box(.13, .62, .13, '#c98f62', { p: [-.36, 1, 0], r: [0, 0, .4] })","box(.12, .6, .12, '#7d543a', { p: [-.32, .5, .05], r: [0, 0, -.12] })")
sub("['#b8452b', '#3f7672', '#c08a35', '#6b5a4c', '#8d3b2a', '#d8c6a0', '#566b4c', '#4a4048']","['#6b3a2c', '#3c4446', '#7a5c3a', '#54463c', '#7a3226', '#94826a', '#454a3c', '#35302f']")
sub("Dust.emit(x + (Math.random() - .5) * .8, y, z + (Math.random() - .5) * .8, 0, 3 + Math.random() * 2, 0, { life: .6, size: 1.5,","Dust.emit(x + (Math.random() - .5) * .3, y, z + (Math.random() - .5) * .3, 0, 2 + Math.random() * 1.6, 0, { life: .5, size: 1.1,")
sub("    const e = .1 + this.cheer * .75;","    this.lights.forEach((q, i) => { q.material.opacity = .42 + .14 * Math.sin(t * 11 + i * 2.7) * Math.sin(t * 7.3 + i); });\n    const e = .1 + this.cheer * .75;")
# columns inside: bundles of timber with iron bands, same size
a=s.index("    b.box(4, .7, 4, '#b98f5c', { p: [0, .2, 0] })"); z=s.index("  spikes: {",a)
s=s[:a]+"""    b.box(4, .7, 4, '#5d4334', { p: [0, .2, 0] }); const R = rng(17); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, h = 7.6 + R() * 1.8; b.box(.66, h, .5, ['#5d4334', '#6b4a38', '#6e4c35', '#7a5641'][i % 4], { p: [Math.sin(a) * 1.18, h / 2 + .2, Math.cos(a) * 1.18], r: [0, a, (R() - .5) * .02], shade: .25 }); } b.cyl(1.1, 1.1, 7.4, 10, '#2c1f19', { p: [0, 3.9, 0] });
    for (const y of [1.5, 4.4, 7]) b.cyl(1.52, 1.52, .34, 14, '#8a4526', { p: [0, y, 0] }); b.cyl(1.55, 1.55, .9, 14, '#a3281c', { p: [0, 3, 0] }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; b.beam([Math.sin(a) * 1.9, .2, Math.cos(a) * 1.9], [Math.sin(a) * 1.3, 2.4, Math.cos(a) * 1.3], .26, '#5f4433'); } } },
"""+s[z:]
sub("vec2 P = vWp.xz; float n = vn(P*.5), dry","vec2 P = vWp.xz; vec4 Y = texture2D(uDetail, P*.071); float n = Y.g, dry"); sub(", Y = texture2D(uDetail, P*.071);",";")
a=s.index("      // grit\n"); z=s.index("      if (vInfo.x < 90.)",a); s=s[:a]+s[z:]
s=s.replace("float fy = fwidth(vInfo.y), fg = fwidth(P.x*1.3); if","float fy = fwidth(vInfo.y); if")
sub("particles: 1300, pixelRatio: 2.0","particles: 1500, pixelRatio: 1.7")
sub("(1.-smoothstep(.15,1., r + n*.55))*(1.-smoothstep(.65,1.,r))","(1.-smoothstep(.0,.95, r + n*.42))*(1.-smoothstep(.45,1.,r))*1.25")
sub("size: 1.0 * s, grow: 2.6 * s, alpha: .62,","size: 1.25 * s, grow: 3.1 * s, alpha: .66,")
sub("vC.a *= mix(.12, 1., smoothstep(5., 26., -mvPosition.z));","vC.a *= mix(.30, 1., smoothstep(4., 18., -mvPosition.z));")
sub("gl_Position = projectionMatrix*mvPosition; gl_PointSize = aInfo.x*uScale","gl_Position = projectionMatrix*mvPosition; { vec4 q = projectionMatrix*vec4(mvPosition.xyz*(1. - min(aInfo.x*.75/max(-mvPosition.z, .1), .5)), 1.); gl_Position.z = q.z/q.w*gl_Position.w; } gl_PointSize = aInfo.x*uScale")   # clouds are not cut off by the ground in front of them
exec(open('shots.py').read())
open('index.html','w').write(s); print(len(s))
