// Old wood and rusty iron: streaks and blotches drawn in each object's own space, plus stepped light
const grime = m => { m.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.02')).replace('#include <common>', `#include <common>
    varying vec3 vOb; ${GLSL_NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
    { float far = smoothstep(.02, .12, fwidth(vOb.y)), g = vn(vec2(dot(vOb.xz, vec2(9.,11.)), vOb.y*.9)), k = vn(vec2(dot(vOb.xz, vec2(1.1,-.9)), vOb.y*1.3)+7.);
      diffuseColor.rgb *= mix(.90 + .16*g - .16*smoothstep(.70,.76,g), .97, far); diffuseColor.rgb *= 1. - .13*smoothstep(.60,.64,k); }`);
}; return m; };
const propMat = grime(new THREE.MeshToonMaterial({ vertexColors: true })), leafMat = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide }); leafMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.02')); };
/* INK: outlines are a second copy of each model, pushed outward and drawn inside out, so only its rim shows */
const inkMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { width: { value: CONFIG.effects.ink } }]),
  vertexShader: `attribute vec3 aOut; uniform float width;
    #include <fog_pars_vertex>
    void main(){ mat4 m = modelViewMatrix;
      #ifdef USE_INSTANCING
        m = m*instanceMatrix;
      #endif
      vec4 mvPosition = m*vec4(position, 1.); mvPosition.xyz += normalize(mat3(m)*aOut)*clamp(-mvPosition.z*.0013, .012, .10)*width; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `
    #include <fog_pars_fragment>
    void main(){ gl_FragColor = vec4(.16,.10,.08, 1.);
      #include <fog_fragment>
    }`,
});
const WHITE = new THREE.Color(1, 1, 1), tmpC = new THREE.Color();
for (const [name, p] of Object.entries(PROPS)) {
  const b = new Builder(); p.make(b); p.name = name; p.items = [];
  p.mesh = new THREE.InstancedMesh(b.build(), p.leaf ? leafMat : propMat, p.max); p.mesh.count = 0; p.mesh.castShadow = p.mesh.receiveShadow = true; p.mesh.frustumCulled = false;
  if (p.tint) for (let i = 0; i < p.max; i++) p.mesh.setColorAt(i, WHITE);
  scene.add(p.mesh); if (b.ipos.length) { p.ink = new THREE.InstancedMesh(b.hull(), inkMat, 1); p.ink.instanceMatrix = p.mesh.instanceMatrix; p.ink.count = 0; p.ink.frustumCulled = false; scene.add(p.ink); }
}
function addItem(type, matrix, tint) {         // returns a handle; its slot can move as others are removed
  const p = PROPS[type], i = p.items.length; if (i >= p.max) return null;
  const it = { p, i, tint }; p.items.push(it); p.mesh.setMatrixAt(i, matrix); if (p.tint) { p.mesh.setColorAt(i, tint || WHITE); p.mesh.instanceColor.needsUpdate = true; }
  p.mesh.count = i + 1; if (p.ink) p.ink.count = i + 1; p.mesh.instanceMatrix.needsUpdate = true; return it;
}
function removeItem(it) {
  const p = it.p, last = p.items.pop(); if (last !== it) { p.items[it.i] = last; const A = p.mesh.instanceMatrix.array; A.copyWithin(it.i * 16, last.i * 16, last.i * 16 + 16); if (p.tint) { const C = p.mesh.instanceColor.array; C.copyWithin(it.i * 3, last.i * 3, last.i * 3 + 3); p.mesh.instanceColor.needsUpdate = true; } last.i = it.i; }
  p.mesh.count = p.items.length; if (p.ink) p.ink.count = p.items.length; p.mesh.instanceMatrix.needsUpdate = true; it.i = -1;
}
