KIT = r'''
/* Life after the end: every vehicle wears scrap somebody found. Measurements per body, in metres:
   w, y, z, d  half width, height, middle and length of the doors      r  height, middle and half width of the roof
   h  height, middle and half width of the bonnet                      e  end of the car: z, height      n  nose: z, height
   g  side windows: half width, height, middle, length                 */
const KIT = {
  Pickup:      { w: 1.0,  y: .98,  z: .28,  d: 1.2, r: [1.97, .07, .72],  h: [1.41, 1.72, .64], e: [-2.5, 1.0],  n: [2.6, .72],  g: [.86, 1.56, .15, 1.3] },
  Rig:         { w: 1.2,  y: 1.62, z: .55,  d: 1.3, r: [3.14, .5, .9],    h: [2.06, 2.5, .5],   e: [-4.42, .95], n: [4.0, .7],   g: [1.02, 2.6, .55, 1.2] },
  Brute:       { w: 1.05, y: 1.8,  z: -.1,  d: 1.3, r: [2.86, -.12, .72], h: [2.33, 1.45, .7],  e: [-2.24, 1.8], n: [2.45, 1.6], g: [.86, 2.42, -.05, 1.2] },
  Interceptor: { w: .98,  y: .74,  z: -.3,  d: 1.3, r: [1.5, -.42, .56],  h: [1.08, 1.4, .68],  e: [-2.4, .7],   n: [2.44, .5],  g: [.76, 1.2, -.35, 1.3] },
  Scrapper:    { w: 1.02, y: .86,  z: -1.5, d: .8,  r: [1.75, -.4, .66],  h: [1.21, 1.6, .7],   e: [-2.4, .8],   n: [2.5, .7],   g: [.82, 1.38, -.35, 1.7] },
  Buggy:       { w: .74,  y: .74,  z: .05,  d: 1.3, r: [1.97, -.2, .55],  h: [1.0, 1.45, .3],   e: [-1.95, .85], n: [2.0, .75],  g: null },
  Rally:       { w: .97,  y: .84,  z: .55,  d: .6,  r: [1.72, -.52, .66], h: [1.23, 1.35, .7],  e: [-2.08, .8],  n: [2.1, .56],  g: [.8, 1.36, -.45, 1.6] },
  Hotrod:      { w: .8,   y: .98,  z: -.5,  d: 1,   r: [1.79, -.5, .55],  h: null,              e: [-2.44, .8],  n: [2.2, .6],   g: [.66, 1.48, -.45, .9] },
  Hearse:      { w: .98,  y: .82,  z: .2,   d: 1.4, r: [1.8, -.85, .72],  h: [1.2, 1.85, .7],   e: [-2.82, .8],  n: [2.84, .56], g: [.84, 1.4, -.85, 2.8] },
  Camper:      { w: .99,  y: .96,  z: -.1,  d: 1.3, r: [2.26, -.04, .74], h: null,              e: [-2.18, 1.1], n: [2.2, .62],  g: null },
  Bus:         { w: 1.18, y: 1.36, z: .8,   d: 1.7, r: [3.05, -.55, 1.0], h: [1.84, 3.3, .7],   e: [-4.02, 1.4], n: [4.1, .8],   g: [1.14, 2.4, -1.2, 1.5] },
};
const LOOSE = [.3, .48, .66, .82];             // damage (0 to 1) at which the loose parts fall off, one group after the other
const PLATES = [RUSTED, '#8b8176', '#b06a3c', '#6f7f78', '#a3452c'];
function wasteland(b, kind, W) {
  const K = KIT[kind], R = rng(VEH_NAMES.indexOf(kind) * 53 + 11), col = () => PLATES[Math.floor(R() * PLATES.length)], big = Math.max(1, K.w), light = '#efe2c6', war = W === PAINTS.Rust ? light : '#a3281c';
  const rivets = (x, y, z, h, d, k) => { for (const a of [1, -1]) for (const c of [1, -1]) b.box(.04, .06, .06, '#d8c8ae', { p: [x + .035 * k, y + a * h * .38, z + c * d * .4], ink: false }); };
  const scrap = (k, y, z, h, d, c, tilt) => { const x = (K.w + .045) * k; b.box(.05, h, d, c, { p: [x, y, z], r: [tilt, 0, .03 * k] }); rivets(x, y, z, h, d, k); };
  // doors: plates that do not match, bolted on crooked
  b.loose = LOOSE[0]; scrap(1, K.y + .06, K.z + K.d * .12, .5 * big, K.d * .72, col(), .07); b.loose = LOOSE[2]; scrap(-1, K.y + .02, K.z - K.d * .1, .46 * big, K.d * .8, col(), -.06); b.loose = 0; scrap(1, K.y - .1, K.z - K.d * .5, .3 * big, K.d * .4, '#8b8176', -.1);
  // spikes along the sills
  both(k => { for (let i = 0; i < 4; i++) b.add(new THREE.ConeGeometry(.06, .34, 5), '#c9bfb0', { p: [(K.w + .17) * k, K.y - .26 * big, K.z + (i / 3 - .5) * K.d], r: [0, 0, -Math.PI / 2 * k] }); });
  // window bars
  if (K.g) both(k => { const [x, y, z, d] = K.g, n = Math.max(3, Math.round(d / .34)); for (let i = 0; i < n; i++) { const q = z + ((i + .5) / n - .5) * d; b.beam([(x + .05) * k, y - .28 * big, q - .08], [(x - .06) * k, y + .28 * big, q + .08], .045, IRON, { ink: false }); } b.beam([(x + .04) * k, y, z - d / 2], [(x + .04) * k, y, z + d / 2], .05, RUSTED); });
  // roof: a patch of sheet iron, and what the driver counts in paint
  const [ry, rz, rw] = K.r; b.loose = LOOSE[3]; b.box(rw * .85, .04, .62, col(), { p: [-rw * .52, ry + .02, rz - .3], r: [.02, .22, .03] }); b.loose = 0; for (let i = 0; i < 4; i++) b.box(.06, .025, .42, war, { p: [rw * .4 + i * .13, ry + .012, rz + .34], r: [0, .1 * (i - 1), 0], ink: false }); b.box(.62, .025, .06, war, { p: [rw * .4 + .2, ry + .02, rz + .34], r: [0, .6, 0], ink: false });
  // bonnet: war paint, a bolted plate
  if (K.h) { const [y, z, w] = K.h; for (const k of [1, -1]) for (let i = 0; i < 3; i++) b.box(.09, .025, .46, i % 2 ? light : war, { p: [(w * .55 + i * .13) * k, y + .006, z - .1 - i * .1], r: [0, .5 * k, 0], ink: false }); b.loose = LOOSE[1]; b.box(w * .8, .045, .55, '#8b8176', { p: [w * .42, y + .03, z + .3], r: [.02, -.2, .02] }); b.loose = 0; }
  // back: fuel cans and a rolled tarp, tied on
  const [ez, ey] = K.e; b.loose = LOOSE[1]; b.box(.34, .44, .2, '#a3281c', { p: [.5, ey + .16, ez - .1], r: [0, 0, .05] }).box(.12, .06, .08, DARK, { p: [.5, ey + .41, ez - .1] }).box(.22, .22, .02, light, { p: [.5, ey + .15, ez - .21], r: [0, 0, .78], ink: false }); b.loose = LOOSE[2]; b.box(.34, .44, .2, '#6f7748', { p: [.12, ey + .15, ez - .1], r: [0, 0, -.04] }).box(.12, .06, .08, DARK, { p: [.12, ey + .4, ez - .1] }); b.loose = 0; b.cyl(.13, .13, .72, 8, '#a08a62', { p: [-.48, ey + .1, ez - .06], r: [0, 0, Math.PI / 2] }).box(.05, .3, .3, DARK, { p: [-.3, ey + .1, ez - .06], ink: false }).box(.05, .3, .3, DARK, { p: [-.66, ey + .1, ez - .06], ink: false });
  // a whip aerial with rags
  const ax = -(K.w - .16), az = Math.max(ez + .35, -3.6), top = ry + 1.05; b.beam([ax, ey + .1, az], [ax - .08, top, az - .3], .045, DARK, { ink: false }); for (let i = 0; i < 4; i++) b.box(.03, .3 - i * .05, .3, i % 2 ? light : '#a3281c', { p: [ax - .08 + (i % 2) * .05, top - .16 - (i % 2) * .05, az - .44 - i * .24], r: [.12 * i, .25 * (i % 2 ? 1 : -1), 0], ink: i < 3 });
  // nose: a slack chain and hazard stripes that have seen better days
  const [nz, ny] = K.n; for (let i = 0; i < 15; i++) { const t = i / 14 - .5; b.add(new THREE.TorusGeometry(.075, .026, 4, 8), '#8f8478', { p: [t * K.w * 1.5, ny + .02 - (.25 - t * t) * .75, nz + .1], r: [i % 2 ? 1.35 : 0, 0, t * 1.1], s: [1.25, .8, 1], ink: false }); } b.loose = LOOSE[0]; for (let i = 0; i < 5; i++) b.box(.15, .15, .04, i % 2 ? DARK : '#e0a238', { p: [-K.w * .7 + i * .15, ny + .06, nz + .03], r: [0, 0, -.06], ink: i === 2 }); b.loose = 0;
}
'''
SHADE = r'''
/* Damage: one number per car, 0 = fine and 1 = about to blow. The shader buckles the body, drops the loose parts, and adds rust, soot, bullet holes and cracked glass */
const GLSL_DENT = `attribute float aLoose; uniform float uDmg;
  vec3 wreckage(vec3 p){ float a = uDmg*uDmg*.45 + uDmg*.55; if (aLoose > 0.) { if (uDmg > aLoose) return vec3(0., .9, 0.); p.y -= .22*smoothstep(aLoose - .16, aLoose, uDmg); }
    return p + a*vec3(.10*sin(p.y*3.7 + p.z*2.3 + 1.), .09*sin(p.x*2.9 + p.z*2.6 + 2.) - .05*smoothstep(1., 2.6, abs(p.z)), .08*sin(p.x*3.3 + p.y*2.7)); }`;
const wreckMat = dmg => { const m = grime(new THREE.MeshToonMaterial({ vertexColors: true })), base = m.onBeforeCompile; m.customProgramCacheKey = () => 'car'; m.onBeforeCompile = sh => { base(sh); sh.uniforms.uDmg = dmg;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_DENT).replace('vOb = position;', 'vOb = position; transformed = wreckage(transformed);');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDmg;').replace('#include <color_fragment>', `#include <color_fragment>
    { vec3 q = vOb, N = abs(normalize(cross(dFdx(q), dFdy(q)))); vec2 u = N.y > .6 ? q.xz : N.x > .6 ? q.zy : q.xy; float soft = clamp(1.4 - fwidth(u.x)*9. - fwidth(u.y)*9., 0., 1.);
      float a = vn(u*1.35 + q.y*.7 + 3.), c = vn(u*6.3 + 11.), n = a*.68 + c*.32, glass = 1. - step(.035, distance(vColor.rgb, vec3(.0331,.0561,.0685))), paint = 1. - glass;
      float rust = smoothstep(.665 - .20*uDmg, .69 - .20*uDmg, n)*paint; diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.30,.115,.045), vec3(.16,.06,.03), step(.5, c)), rust*.86);
      float soot = smoothstep(.60, .44, vn(u*.8 + 19.)*.7 + vn(u*2.7)*.3 + (1. - uDmg)*.46 - .07*smoothstep(.3, 2.2, q.z)); diffuseColor.rgb *= 1. - .74*soot;
      vec2 g = u*2.1, i = floor(g), f = fract(g) - .5; vec2 h = fract(sin(vec2(dot(i, vec2(127.1,311.7)), dot(i, vec2(269.5,183.3))))*43758.5453); float hole = length(f - (h - .5)*.55)/2.1, on = step(h.x*1.5 + .10 + .5*step(.52, a), uDmg)*soft; hole += (c - .5)*.05;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50,.44,.37), on*step(hole, .072)*paint); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012), on*step(hole, .050));
      float w = min(abs(vn(u*2.3 + 5.) - .5), abs(vn(u*3.1 + 40.) - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.70,.70), glass*step(w, .004 + .009*uDmg)*soft*smoothstep(.22, .3, uDmg)); }`);
  }; return m; };
const wreckInk = dmg => { const m = inkMat.clone(); m.uniforms.width = inkMat.uniforms.width; m.uniforms.uDmg = dmg; m.vertexShader = GLSL_DENT + inkMat.vertexShader.replace('vec4(position, 1.)', 'vec4(wreckage(position), 1.)'); return m; };
function batter(F, dt) {                       // called every frame for every car near you
  const r = F.rig; if (!r || F.dead) return; const want = clamp(1 - F.hp / F.max, 0, 1), was = r.dmg.value, T = F.T; r.dmg.value = Math.abs(want - was) < .002 ? want : was + (want - was) * damp(want > was ? 9 : 4, dt); const d = r.dmg.value; r.lamps.visible = d < .72 || (d < .9 && Math.sin(now() * 31) + Math.sin(now() * 17) > -.4);
  if (Math.hypot(T.x - truck.x, T.z - truck.z) > 160 || (on(F, 'invis') && !F.me)) return;
  LOOSE.forEach((k, i) => { if (was <= k && d > k) { for (let n = 0; n < 5; n++) Smash.piece(T.x, T.y + 1 + Math.random(), T.z, T.vx * .5 + (Math.random() - .5) * 9, 3 + Math.random() * 4, T.vz * .5 + (Math.random() - .5) * 9, .45, n % 2 ? PAINTS[F.paint] : PLATES[(i + n) % PLATES.length]); Sound.crash(.4, null, clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 90, 0, 1) * .6); } });
  const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), z = F.V.wb * (F.kind === 'Buggy' || F.kind === 'Camper' ? -.9 : .75), x = T.x + sn * z, q = T.z + cs * z, y = T.y + r.turretY * .72;   // smoke from the engine, then fire
  if (d > .38 && Math.random() < dt * (d > .6 ? 20 : 9)) { const c = d > .6 ? .17 : .5; Dust.emit(x, y, q, T.vx * .3, 2.6, T.vz * .3, { life: d > .6 ? 1.5 : 1, size: .8, grow: 1.6, alpha: d > .6 ? .6 : .4, gravity: 0, drag: .8, color: [c, c * .93, c * .9] }); }
  if (d > .74 && Math.random() < dt * 45) { const k = Math.random(); Dust.emit(x + (Math.random() - .5) * .8, y - .1, q + (Math.random() - .5) * .8, T.vx * .75, 2.4 + k * 2, T.vz * .75, { life: .22 + k * .2, size: .75, grow: -.9, alpha: 1, gravity: 0, drag: .6, color: k > .5 ? [1, .72, .2] : [1, .36, .08] }); }
}
'''
def cars(sub):
    sub("constructor() { this.pos = []; this.col = []; this.ipos = []; this.iout = []; }","constructor() { this.pos = []; this.col = []; this.ipos = []; this.iout = []; this.lo = []; this.ilo = []; this.loose = 0; }")
    sub("this.col.push(c.r * k, c.g * k, c.b * k);   //","this.col.push(c.r * k, c.g * k, c.b * k); this.lo.push(this.loose);   //")
    sub("this.iout.push(n.x, n.y, n.z); }\n","this.iout.push(n.x, n.y, n.z); this.ilo.push(this.loose); }\n")
    sub("move(o.pos, this.pos); this.col.push(...o.col);","move(o.pos, this.pos); this.col.push(...o.col); this.lo.push(...o.lo); this.ilo.push(...o.ilo);")
    sub("const LAMPS = {",KIT.strip('\n')+"\nconst LAMPS = {")
    sub("function mountGuns(rig,",SHADE.strip('\n')+"\nfunction mountGuns(rig,")
    # rig
    sub("wheels: [], brakeMat: null, paint, kind, V }, b = new Builder(); BODIES[kind](b, PAINTS[paint] || PAINTS.White);","wheels: [], brakeMat: null, paint, kind, V, dmg: { value: 0 } }, b = new Builder(), W = PAINTS[paint] || PAINTS.White; BODIES[kind](b, W); wasteland(b, kind, W); rig.mat = wreckMat(rig.dmg); rig.ink = wreckInk(rig.dmg);")
    sub("if (mat === propMat && q.ipos.length) { const i = new THREE.Mesh(q.edge || (q.edge = q.hull()), inkMat);","if ((mat === propMat || mat === rig.mat) && q.ipos.length) { const i = new THREE.Mesh(q.edge || (q.edge = q.hull()), mat === propMat ? inkMat : rig.ink);")
    sub("  add(b, propMat); const [lx, ly, lz, by, bz] = LAMPS[kind];\n  add(new Builder()","  b.geo = b.build(); b.geo.setAttribute('aLoose', new THREE.Float32BufferAttribute(b.lo, 1)); b.edge = b.hull(); b.edge.setAttribute('aLoose', new THREE.Float32BufferAttribute(b.ilo, 1)); add(b, rig.mat); const [lx, ly, lz, by, bz] = LAMPS[kind];\n  rig.lamps = add(new Builder()")
    sub("PAINTS[rig.paint] || PAINTS.White); add(B[0], propMat, t); add(B[1], propMat, a); add(B[2], propMat, c);","PAINTS[rig.paint] || PAINTS.White); add(B[0], rig.mat, t); add(B[1], rig.mat, a); add(B[2], rig.mat, c);")
    sub("rig.brakeMat.dispose(); }","rig.brakeMat.dispose(); rig.mat.dispose(); rig.ink.dispose(); }")
    sub("    if (F.hp < F.max * .35 && Math.random() < dt * 14) Dust.puff(T.x + Math.sin(T.yaw) * 1.3, T.y + 1.3, T.z + Math.cos(T.yaw) * 1.3, 0, 3, 0, .9, [.25, .22, .22]);\n","    batter(F, dt);\n")
    sub("    Fx.boom(V.T.x, V.T.y, V.T.z, 7); const nm","    Fx.boom(V.T.x, V.T.y, V.T.z, 7); if (Math.hypot(V.T.x - truck.x, V.T.z - truck.z) < 200) for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = 4 + Math.random() * 9; Smash.piece(V.T.x, V.T.y + 1, V.T.z, Math.sin(a) * v + V.T.vx * .3, 5 + Math.random() * 8, Math.cos(a) * v + V.T.vz * .3, i < 4 ? .95 : .6, i < 4 ? '#343034' : [PAINTS[V.paint], '#3a302c', RUSTED, IRON][i % 4]); } const nm")
    # picker pictures: camera backs off until the whole vehicle fits
    sub("rt = new THREE.WebGLRenderTarget(244, 152,","TW = 384, TH = 240, rt = new THREE.WebGLRenderTarget(TW, TH,"); sub("px = new Uint8Array(244 * 152 * 4)","px = new Uint8Array(TW * TH * 4)")
    sub("new THREE.DirectionalLight('#ffe0b0', 3.6)","new THREE.DirectionalLight('#ffe6c0', 4.2)"); sub("new THREE.HemisphereLight('#e8e0d6', '#d79a5c', 1.7)","new THREE.HemisphereLight('#f4eee6', '#e2b07a', 2.5)")
    sub("r.root.rotation.y = .75; const d = 5.2 + v.wb * 2.9 + v.wr * 2.4; cam2.position.set(0, d * .42, d); cam2.lookAt(0, .75 + v.wr * .5, 0);",
     "r.root.rotation.y = .75; r.root.updateMatrixWorld(true); const P = [], q = new V3(), dir = new V3(0, .40, 1).normalize(), mid = new V3(0, v.wr + .6, 0); r.root.traverse(o => { if (!o.isMesh || o.name === 'ink') return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) P.push(q.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).clone()); }); let d = 16;\n    for (let n = 0; n < 5; n++) { cam2.position.copy(mid).addScaledVector(dir, d); cam2.lookAt(mid); cam2.updateMatrixWorld(); const lo = [9, 9], hi = [-9, -9]; for (const p of P) { q.copy(p).project(cam2); lo[0] = Math.min(lo[0], q.x); hi[0] = Math.max(hi[0], q.x); lo[1] = Math.min(lo[1], q.y); hi[1] = Math.max(hi[1], q.y); } const s = d * Math.tan(cam2.fov / 2 * Math.PI / 180); mid.x += (lo[0] + hi[0]) / 2 * s * cam2.aspect; mid.y += (lo[1] + hi[1]) / 2 * s * 1.05; d *= Math.max((hi[0] - lo[0]) / 1.9, (hi[1] - lo[1]) / 1.86); } cam2.position.copy(mid).addScaledVector(dir, d); cam2.lookAt(mid);")
    sub("renderer.readRenderTargetPixels(rt, 0, 0, 244, 152, px)","renderer.readRenderTargetPixels(rt, 0, 0, TW, TH, px)")
    sub("c.width = 244; c.height = 152; const g = c.getContext('2d'), I = g.createImageData(244, 152); for (let y = 0; y < 152; y++) for (let x = 0; x < 244; x++) { const a = ((151 - y) * 244 + x) * 4, b = (y * 244 + x) * 4;","c.width = TW; c.height = TH; const g = c.getContext('2d'), I = g.createImageData(TW, TH); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const a = ((TH - 1 - y) * TW + x) * 4, b = (y * TW + x) * 4;")
    sub("k === 'Interceptor' ? 'Black' :","k === 'Interceptor' ? 'Blue' :"); sub("k === 'Hearse' ? 'Black' :","k === 'Hearse' ? 'Bone' :")
    sub(".garage button { flex: 0 1 118px; min-width: 84px; padding: 2px 0 5px; background: rgba(28,21,18,.72);",".garage button { flex: 0 1 136px; min-width: 92px; padding: 0 0 5px; background: rgba(28,21,18,.82);")
    sub(".garage img { width: 100%; aspect-ratio: 1.6; display: block; }",".garage img { width: 100%; aspect-ratio: 1.6; display: block; margin-bottom: 4px; background: radial-gradient(ellipse at 50% 78%, #f3dcae 0, #dcae74 58%, #b98250 100%); }")
