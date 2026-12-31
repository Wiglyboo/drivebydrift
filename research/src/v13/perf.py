import re
def perf(sub):
    # 1. noise from a small texture instead of being worked out for every pixel
    sub("""  float h21(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x), f.y); }`;""",
"""  uniform sampler2D uNoise;
  float h21(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return texture2D(uNoise, (i+f+.5)/256.).r; }`;
const uNoise = { value: (() => {                // random values, blended by the graphics chip: one look-up instead of four sums per pixel
  const n = 256, d = new Uint16Array(n * n); let s = 7; for (let i = 0; i < d.length; i++) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; const r = Math.imul(s ^ s >>> 13, 0x297a2d39) >>> 0; d[i] = THREE.DataUtils.toHalfFloat(r / 4294967296); }
  const t = new THREE.DataTexture(d, n, n, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})() };""")
    sub("sandMat.onBeforeCompile = sh => {\n  sh.uniforms.uTime = uTime;","sandMat.onBeforeCompile = sh => {\n  sh.uniforms.uTime = uTime; sh.uniforms.uNoise = uNoise;")
    sub("waterMat.uniforms.uTime = uTime;","waterMat.uniforms.uTime = uTime; waterMat.uniforms.uNoise = uNoise;")
    sub("const grime = m => { m.onBeforeCompile = sh => {","const grime = m => { m.onBeforeCompile = sh => { sh.uniforms.uNoise = uNoise;")
    # 5. scenery outside the picture is skipped: visible items are kept at the front of each pool
    a="  p.mesh.count = i + 1; if (p.ink) p.ink.count = i + 1; p.mesh.instanceMatrix.needsUpdate = true; return it;\n}"
    sub(a,"""  p.mesh.instanceMatrix.needsUpdate = true; showItem(it, true); return it;
}
const swapM = new Float32Array(16);
function swapItems(p, a, b) {                  // trade places in the pool
  if (a === b) return; const A = p.mesh.instanceMatrix.array, x = p.items[a], y = p.items[b]; swapM.set(A.subarray(a * 16, a * 16 + 16)); A.copyWithin(a * 16, b * 16, b * 16 + 16); A.set(swapM, b * 16); p.items[a] = y; p.items[b] = x; y.i = a; x.i = b; p.mesh.instanceMatrix.needsUpdate = true;
  if (p.tint) { const C = p.mesh.instanceColor.array; for (let k = 0; k < 3; k++) { const t = C[a * 3 + k]; C[a * 3 + k] = C[b * 3 + k]; C[b * 3 + k] = t; } p.mesh.instanceColor.needsUpdate = true; }
}
function showItem(it, on) { const p = it.p, n = p.mesh.count; if (on === it.i < n) return; swapItems(p, it.i, on ? n : n - 1); p.mesh.count = on ? n + 1 : n - 1; if (p.ink) p.ink.count = p.mesh.count; }
let cullAt = 0; const cullAll = () => { cullAt = 0; };
function cullItems() {                         // a few times a second, with a wide margin so nothing pops in at the edge and shadows from outside still fall into view
  if (--cullAt > 0) return; cullAt = 4; camera.updateMatrixWorld(); const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, fx = -e[8] / l, fz = -e[10] / l, q = camera.position, half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.max(camera.aspect, 1)), wide = Math.tan(Math.min(1.4, half * (1 + Math.min(.5, Math.abs(e[9]) * .6)) + (camera.view?.enabled ? .3 : 0) + .2));
  for (const k in PROPS) {
    const p = PROPS[k], A = p.mesh.instanceMatrix.array, seen = i => { if (p.items[i].flying) return true; const x = A[i * 16 + 12] - q.x, z = A[i * 16 + 14] - q.z, f = x * fx + z * fz; return f > -40 && Math.abs(x * fz - z * fx) < (f + 40) * wide + 34; };
    let i = 0, j = p.items.length - 1; for (;;) { while (i <= j && seen(i)) i++; while (j > i && !seen(j)) j--; if (i >= j) break; swapItems(p, i++, j--); } p.mesh.count = i; if (p.ink) p.ink.count = i;
  }
}""")
    sub("""  const p = it.p, last = p.items.pop(); if""","""  showItem(it, false); const p = it.p, last = p.items.pop(); if""")
    sub("  p.mesh.count = p.items.length; if (p.ink) p.ink.count = p.items.length; p.mesh.instanceMatrix.needsUpdate = true; it.i = -1;","  p.mesh.instanceMatrix.needsUpdate = true; it.i = -1;")
    sub("function travelTo(x, z, yaw = truck.yaw) {","function travelTo(x, z, yaw = truck.yaw) { cullAll();")
    # 6. frame rate: a limit while driving, and far less work in menus, while paused and when another window is in front
    sub("""function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now;""","""let fps = load('fps', CONFIG.frameRate), idle = false; if (![30, 60, 0].includes(fps)) fps = CONFIG.frameRate;   // 0 = as fast as the screen
addEventListener('blur', () => { idle = true; }); addEventListener('focus', () => { idle = false; });
function frame(now) {
  requestAnimationFrame(frame);
  const cap = game.mode === 'pause' ? 12 : game.mode === 'title' || idle ? 30 : fps; if (cap && now - last < 1000 / cap - 5.7) return;   // skip screen refreshes that aren't needed. The margin copes with uneven timing and 75 and 90 Hz screens
  const raw = (now - last) / 1000; last = now;""")
    sub("if (CONFIG.autoResolution && raw < .25 && ++perf.n > 60) {","if (CONFIG.autoResolution && game.mode === 'play' && !idle && raw < .25 && ++perf.n > 60) {")
    sub("if (perf.sum / 90 > 1 / 42 && resScale > .55)","if (perf.sum / 90 > (cap === 30 ? 1 / 24 : 1 / 42) && resScale > .55)")
    sub("Net.placeLabels(); Hud.cross(); renderer.render(scene, camera);","Net.placeLabels(); Hud.cross(); cullItems(); renderer.render(scene, camera);")
    sub("  autoResolution: true, ","  frameRate: 60,            // most frames per second while driving: 30, 60 or 0 for no limit. Players can change it in the settings\n  autoResolution: true, ")
    sub("    this.points.frustumCulled = false; this.points.renderOrder = 3;","    this.points.material.uniforms.uNoise = uNoise; this.points.frustumCulled = false; this.points.renderOrder = 3;")
    sub("window.GAME = { Guns,","window.GAME = { cull: () => { cullAll(); cullItems(); }, frame, Guns,")
    # 7. the sand: skip the sums for tyre marks, trail, grit and wet shore wherever they would draw nothing. Same picture
    sub("float line(float x, float w){ float f = fwidth(x); return","float line(float x, float w, float f){ return")
    sub("""+ 11.*sin(l*.014 + s) + s*31.;
""","""+ 11.*sin(l*.014 + s) + s*31., fu = fwidth(u);
""")
    sub("+ s*17.)), id = floor(u/1.55), q","+ s*17.)); if (here <= 0.) return 0.; float id = floor(u/1.55), q")
    sub("here*broken*line(q*1.55, .028 + .03*h21(vec2(id, s)));","here*broken*line(q*1.55, .028 + .03*h21(vec2(id, s)), fu);")
    sub("      float e = vInfo.z + (n-.5)*2.2,","      float fy = fwidth(vInfo.y), fg = fwidth(P.x*1.3); if (vInfo.z < 7.) {\n      float e = vInfo.z + (n-.5)*2.2,")
    sub("max(max(line(y-.95, .16), line(y+.95, .16)), max(line(y-2.3, .09), line(y+.35, .07))*.7)","max(max(line(y-.95, .16, fy), line(y+.95, .16, fy)), max(line(y-2.3, .09, fy), line(y+.35, .07, fy))*.7)")
    sub("rut = max(rut, max(line(y+2.75, .08), line(y-3.6,.07))*.7); c *= mix(vec3(1.), ink, rut*wear*(1.-smoothstep(4.,6.5,vInfo.z))*.6);","rut = max(rut, max(line(y+2.75, .08, fy), line(y-3.6,.07, fy))*.7); c *= mix(vec3(1.), ink, rut*wear*(1.-smoothstep(4.,6.5,vInfo.z))*.6); }")
    sub("float gh = h21(gi+3.7), gr = length(fract(gp)-.5-(vec2(h21(gi+1.),h21(gi+2.))-.5)*.6);","float gh = h21(gi+3.7); if (gh >= .93 && fg < .14) { float gr = length(fract(gp)-.5-(vec2(h21(gi+1.),h21(gi+2.))-.5)*.6);")
    sub("c *= 1. - .30*step(.93, gh)*(1.-smoothstep(.05,.09, gr))*(1.-smoothstep(.05,.14,fwidth(gp.x)))*dry;","c *= 1. - .30*(1.-smoothstep(.05,.09, gr))*(1.-smoothstep(.05,.14,fg))*dry; }")
    sub("      float lvl = swash((P.x+P.y)*.7, uTime), sea","      if (vInfo.x < 90.) { float lvl = swash((P.x+P.y)*.7, uTime), sea")
    sub("c = mix(c, c*.72 + vec3(.05,.08,.09), soaked*.8);","c = mix(c, c*.72 + vec3(.05,.08,.09), soaked*.8); }")
    # 8. the sky is drawn last among solid things, so only where it shows
    sub("sky.renderOrder = -10;","sky.renderOrder = 10;")
    sub("c.water.renderOrder = 1;","c.water.renderOrder = 1; c.sand.renderOrder = 5;")   # sand after the things standing on it, so covered sand costs nothing
