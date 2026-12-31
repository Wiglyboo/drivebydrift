/* ===== REAL SURFACES ====================================================================
   Everything is still built in code, no pictures are downloaded. Two small textures are drawn once at the start:
     DETAIL  soft and hard noise, grain and cracks, used for wood, metal, stone, paint and dirt
     DUNE    wind ripples and grains of sand, stored as a slope so that light catches them
   Each piece of a model knows its own size and what it is made of (aLoc, aDim), so wear sits on edges and wood grain follows the plank. */
const makeNoise = (seed) => { const R = rng(seed), T = new Float32Array(4096); for (let i = 0; i < 4096; i++) T[i] = R(); return (u, v, f, o) => { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const i1 = (i + 1) % f, j1 = (j + 1) % f, t = (p, q) => T[(p * 73 + q * 1367 + o * 911 + (p * q) % 61 * 7) & 4095]; const A = t(i % f, j % f), B = t(i1, j % f), C = t(i % f, j1), D = t(i1, j1); return A + (B - A) * a + (C - A) * b + (A - B - C + D) * a * b; }; };
const paper = (n, fill) => { const d = new Uint8Array(n * n * 4); fill(d, n); const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return { value: t }; };
const uDetail = paper(CONFIG.look.texture, (d, n) => {
  const N = makeNoise(11), c = v => clamp(Math.round(v * 255), 0, 255); for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) { const u = x / n, v = y / n, a = N(u, v, 8, 1) * .5 + N(u, v, 16, 2) * .26 + N(u, v, 32, 3) * .15 + N(u, v, 64, 4) * .09, b = N(u, v, 4, 5) * .55 + N(u, v, 8, 6) * .28 + N(u, v, 16, 7) * .17, q = Math.abs(2 * (N(u, v, 8, 8) * .7 + N(u, v, 24, 9) * .3) - 1);
    d[k] = c((a - .5) * 1.7 + .5); d[k + 1] = c((b - .5) * 1.6 + .5); d[k + 2] = c(N(u, v, 128, 10) * .6 + N(u, v, 256, 12) * .4); d[k + 3] = c(1 - q); }
});
const uDune = paper(CONFIG.look.texture, (d, n) => {
  const N = makeNoise(29), H = new Float32Array(n * n); for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k++) { const u = x / n, v = y / n, w = N(u, v, 4, 1) * 1.5 + N(u, v, 9, 2) * .5, p = (u * 4 + v * 13 + w) % 1, q = p < .68 ? p / .68 : (1 - p) / .32; H[k] = (q * q * (3 - 2 * q)) * (.35 + .65 * N(u, v, 5, 4)) * .8 + N(u, v, 32, 5) * .3 + N(u, v, 128, 6) * .16 + N(u, v, 256, 7) * .10; }
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) { const h = (a, b) => H[(b + n) % n * n + (a + n) % n]; d[k] = clamp(128 + (h(x - 1, y) - h(x + 1, y)) * 300, 0, 255); d[k + 1] = clamp(128 + (h(x, y - 1) - h(x, y + 1)) * 300, 0, 255); d[k + 2] = clamp(h(x, y) * 190, 0, 255); d[k + 3] = N(x / n, y / n, 256, 8) * 255; }
});
/* What a colour of the palette is made of. 0 cloth and limewash, 1 wood, 2 rusty iron, 3 stone, 4 car paint, 5 rubber, 6 steel */
const STUFF = {}; { const put = (k, s) => s.split(' ').forEach(c => { STUFF['#' + c] = k; });
  put(1, '8a6242 6e4c35 a08a72 7d5c46 8b6850 6e5140 7a5641 8a6249 6b4a38 94705a 805b44 5f4433 5d4334 a5825f a57b4c 54382a 6f5140 b7a388 a8957b c9a578 2c1f19 5d4535');
  put(2, '9c5732 a5552c 8a4526 b96a3a 6f3a24 b06a3c 8d4f2b a55f38 7f4628 c08a5c 9f6b44 8f5030 a35a34 a3452c 96603c 7a3d1c 4a2412 a3582c 7a5236 7d6a58 c4804e d8c0a0 bfa382 cfb28f b3936f e0cdb0 c6ad8c');
  put(3, 'd8b680 c9a26b d2ae78 bd9460 b98f5c e8dccb e2d5c4 f2e8da e0d2c0');
  put(4, 'f7efdf c4633a 3f8f8a e0a238 5078a8 87904e d8c39c 3f3a3e ffffff f0dccb d9d2ca c9bdb2 d5b9a4 f0d8c8 e8c8b4 c9a08a f0dcc8 a3281c 6f7748 5d6b43 33434a 6d7a45');
  put(5, '343034 443e42 353135 4a4446 2b2729 38343a 4a3a34'); put(6, '2d2a2c 554d49 8a7c70 6b635d cfc4b4 8b8176 6f7f78 8f8478 8d8785 6f6a6c 5b6470 c9bfb0 8d929a 5b5456 d8a23c 2a2426 a5774f d8c8ae'); }
const CUBE36 = (() => { const g = new THREE.BoxGeometry(2, 2, 2).toNonIndexed(); return g.attributes.position.array; })();
const uSeen = { value: null };                 // the sky and the sand around you, blurred: what metal and glass mirror
const GLSL_BUMP = `vec3 bumpy(vec3 N, float h, float side){ vec3 X = dFdx(-vViewPosition), Y = dFdy(-vViewPosition), A = cross(Y, N), B = cross(N, X); float det = dot(X, A)*side; vec3 g = sign(det)*(clamp(dFdx(h), -.02, .02)*A + clamp(dFdy(h), -.02, .02)*B); return normalize(abs(det)*N - g); }`;
// Wood, metal, stone, paint and rubber in one material. dusty: how much sand lies on top
const realMat = (dusty, o = {}) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...o }); m.envMapIntensity = CONFIG.look.mirror; m.onBeforeCompile = sh => {
  sh.uniforms.uNoise = uNoise; sh.uniforms.uDetail = uDetail;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLoc; attribute vec4 aDim; varying vec3 vOb, vLoc; flat varying vec4 vDim;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb = position; vLoc = aLoc; vDim = aDim;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vOb, vLoc; flat varying vec4 vDim; uniform sampler2D uDetail; ${GLSL_NOISE}
    float gH = 0., gR = .85, gM = 0., gRust = 0., gGlass = 0., gBump = 1.; ${GLSL_BUMP}`)
  .replace('#include <color_fragment>', `#include <color_fragment>
    { float id = floor(vDim.w*.1 + .001), sd = vDim.w - id*10., round_ = step(vDim.z, -.5), noEdge = step(5., sd); vec3 D = vDim.xyz, L = vLoc; if (round_ > .5) D.z = D.x;
      vec3 Q = abs(cross(dFdx(L), dFdy(L))); float px = max(length(fwidth(L)), 1e-4), near = 1. - smoothstep(.05, .22, px);
      // how close this spot is to an edge of its piece
      vec3 e = D - abs(L); float ed = round_ > .5 ? max(D.y - abs(L.y), D.x - length(L.xz)) : max(min(e.x, e.y), min(max(e.x, e.y), e.z)), wide = min(.055, .22*min(D.x, min(D.y, D.z)) + .006);
      if (D.x > D.y && D.x >= D.z) { L = L.yxz; Q = Q.yxz; } else if (D.z > D.y) { L = L.xzy; Q = Q.xzy; }   // y is now along the piece
      vec2 u = (Q.x > Q.y && Q.x > Q.z ? L.zy : Q.z > Q.y ? L.xy : L.xz*vec2(1., .5)) + vec2(sd*7.31, sd*3.17);
      vec4 a = texture2D(uDetail, u*.31), b = texture2D(uDetail, u*1.13 + a.g*.08); float wear = (1. - noEdge)*(1. - smoothstep(wide*.3, wide*(1.2 + a.r*1.6), ed + (b.r - .5)*wide*1.6))*near, hue = fract(sd*3.77) - .5; vec3 c = diffuseColor.rgb;
      if (id < .5) { c *= .82 + .30*a.r + .10*(b.b - .5)*near; c = mix(c, c*.55 + .02, smoothstep(.62, .8, a.g)*.5); gR = .92; gH = b.b*.003; }
      else if (id < 1.5) {                      // planks: grain along the length, splits, grey sun-bleached edges
        vec4 g = texture2D(uDetail, vec2(u.x*1.9, u.y*.10)), f = texture2D(uDetail, vec2(u.x*6.1 + a.r*.10, u.y*.22)); float grain = g.r*.55 + f.r*.45, split = smoothstep(.93, .985, g.a)*near;
        c *= (.60 + .72*grain)*(1. + hue*.22); c = mix(c, vec3(dot(c, vec3(.33)))*vec3(1.12, 1.04, .94), .30 + .25*a.g); c *= 1. - .62*split; c = mix(c, c*1.5 + .025, wear*.6); gR = .86 - .1*grain; gH = grain*.010 - split*.012; }
      else if (id < 2.5) {                      // rusty iron: flakes, dark pits, scraped to metal on the edges
        float r = smoothstep(.35, .75, a.r*.6 + b.r*.4); vec3 rust = mix(vec3(.19,.075,.032), vec3(.40,.17,.065), b.r); c = mix(c*.92, rust, .28 + .42*r); c *= .80 + .4*a.g; float bare = max(wear*.75, smoothstep(.72, .84, a.g*.6 + b.b*.4)*.4*near); c = mix(c, vec3(.36,.32,.28), bare); gM = mix(.30, .80, bare); gR = mix(.82, .42, bare); gH = (r*.5 + b.r*.5)*.006; }
      else if (id < 3.5) {                      // stone blocks: pits, cracks, chipped lighter edges, stains running down
        float crack = smoothstep(.955, .995, a.a)*near, pit = smoothstep(.66, .78, b.r)*near, stain = texture2D(uDetail, vec2((vOb.x + vOb.z)*.11, vOb.y*.02)).r; c *= (.70 + .42*a.r + .14*(b.b - .5)*near)*(1. + hue*.14); c = mix(c, c*vec3(.60,.53,.48), smoothstep(.52, .78, stain)*.55); c *= 1. - .45*crack - .20*pit; c = mix(c, c*1.28 + .02, wear*.7); gR = .93; gH = a.r*.030 + b.r*.010 - pit*.008 - crack*.02; }
      else if (id < 4.5) {                      // old paint: sun-faded, scratched, chipped through to primer and steel
        float fade = a.g, chip = max(smoothstep(.60, .68, wear*.75 + b.r*.36), smoothstep(.83, .87, a.r*.66 + b.r*.34)*near*.9), scratch = smoothstep(.975, .995, texture2D(uDetail, vec2(u.x*.7 + u.y*2.3, u.y*.33 - u.x*.1)).a)*near; float lum = dot(c, vec3(.3,.6,.1)); c = mix(c, vec3(lum), .06 + .16*fade); c *= .86 + .22*a.r; c = mix(c, c*1.35 + .03, scratch*.45*(1. - gGlass)); vec3 under = mix(vec3(.17,.085,.045), vec3(.33,.30,.27), step(.5, b.g)); c = mix(c, under, chip*(1. - gGlass)); gM = mix(.12, .55, chip); gR = mix(.40 + .24*fade, .62, chip); gH = (1. - chip)*.004*(1. - gGlass) + b.r*.0012; }
      else if (id < 5.5) { c = c*(.75 + .4*a.r) + .012*b.r; gR = .90; gH = b.r*.004; }
      else { c *= .78 + .34*a.r; float oil = smoothstep(.55, .8, a.g); c = mix(c, c*1.55 + .04, wear*.85); c = mix(c, vec3(.21,.10,.05), smoothstep(.70, .80, a.r*.6 + b.g*.4)*.6); gM = .72; gR = mix(.52, .34, oil) + .16*b.r; gH = b.r*.0016; }
      gR = mix(gR, .95, gRust); gM = mix(gM, .05, gRust); gR = mix(gR, .10, gGlass); gM = mix(gM, .0, gGlass); gBump = near;
      // sand settles on everything that faces up, and is thrown up from below
      float up = smoothstep(.45, .95, inverseTransformDirection(normalize(vNormal), viewMatrix).y), low = 1. - smoothstep(.1, 1.5, vOb.y + (a.g - .5)*.9), d = clamp(up*(.30 + .75*a.g)*${dusty[0].toFixed(2)} + low*(.35 + .6*b.r)*${dusty[1].toFixed(2)}, 0., .88)*(1. - .75*gGlass);
      c = mix(c, vec3(.30,.185,.105)*(.86 + .28*b.b), d); gR = mix(gR, .96, d); gM *= 1. - d;
      diffuseColor.rgb = c; }`)
  .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gM;')
  .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (gBump > .01) normal = bumpy(normal, gH*gBump, faceDirection);');
}; return m; };
