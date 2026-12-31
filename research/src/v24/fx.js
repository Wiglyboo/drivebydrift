/* ---- realistic effects: glows, sparks that fly on the graphics chip, marks that stay in the sand, and the soft dark patch under each car ---- */
const GLOW_TEX = (() => { const n = 64, d = new Uint8Array(n * n * 4); for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) { const r = Math.hypot(x - 31.5, y - 31.5) / 31.5, v = Math.max(0, 1 - r); d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = 255 * Math.min(1, v * v * .75 + Math.max(0, 1 - r * 3.2) * .9); } const t = new THREE.DataTexture(d, n, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const glow = (c, opacity = 1) => new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, fog: false }));
const Sparks = {                               // thin hot streaks. Only their start is sent to the graphics chip, it works out the flight
  N: 512, head: 0,
  init() {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = this.N; for (const k of ['aFrom', 'aGo']) { this[k] = new THREE.InstancedBufferAttribute(new Float32Array(this.N * 4), 4); g.setAttribute(k, this[k]); } this.aFrom.array.fill(-1e4);
    const m = this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime },
      vertexShader: `attribute vec4 aFrom, aGo; uniform float uTime; varying float vK; varying vec2 vQ; void main(){ float t = uTime - aFrom.w, k = t/aGo.w; vK = k; vQ = position.xy; if (k < 0. || k >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
        vec3 v = aGo.xyz*exp(-t*1.2) - vec3(0., 15.*t, 0.), p = aFrom.xyz + aGo.xyz*(1. - exp(-t*1.2))/1.2 - vec3(0., 7.5*t*t, 0.), d = normalize(v), s = normalize(cross(d, cameraPosition - p)); float far = distance(cameraPosition, p);
        gl_Position = projectionMatrix*viewMatrix*vec4(p + d*position.y*(.10 + length(v)*.034) + s*position.x*(.045 + far*.0016), 1.); }`,
      fragmentShader: `varying float vK; varying vec2 vQ; void main(){ float a = (1. - abs(vQ.x)*2.)*(1. - vK*vK)*smoothstep(-.5, .3, vQ.y); gl_FragColor = vec4(mix(vec3(1.,.86,.55), vec3(1.,.36,.08), vK), a); }` }));
    m.frustumCulled = false; m.renderOrder = 4; scene.add(m);
  },
  emit(x, y, z, n, v = 9, dx = 0, dz = 0) { if (!this.mesh) return; n = Math.ceil(n * (Dust.limit / Dust.MAX * .7 + .3)); for (let i = 0; i < n; i++) { const h = this.head; this.head = (h + 1) % this.N; const a = Math.random() * TAU, s = v * (.3 + Math.random() * .9); this.aFrom.setXYZW(h, x, y, z, uTime.value); this.aGo.setXYZW(h, Math.sin(a) * s + dx, 1.5 + Math.random() * v * .75, Math.cos(a) * s + dz, .25 + Math.random() * .5); for (const q of [this.aFrom, this.aGo]) { q.addUpdateRange(h * 4, 4); q.needsUpdate = true; } } },
};
const Marks = {                                // scorched craters, bullet pocks and scars in the sand. Each lies on the ground and fades slowly
  N: 72, S: 6, head: 0,
  init() {
    const V = (this.S + 1) ** 2, g = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < this.N; i++) for (let r = 0; r < this.S; r++) for (let c = 0; c < this.S; c++) { const a = i * V + r * (this.S + 1) + c, b = a + this.S + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(ix);
    this.V = V; this.aP = buf(this.N * V, 3); this.aQ = buf(this.N * V, 4); this.aQ.array.fill(-1e6); g.setAttribute('position', this.aP); g.setAttribute('aQ', this.aQ);
    const m = this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { life: { value: CONFIG.look.markSeconds } }]),
      vertexShader: `attribute vec4 aQ; uniform float uTime, life; varying vec3 vQ; varying float vA;
        #include <fog_pars_vertex>
        void main(){ vQ = vec3(aQ.xy, aQ.z); float t = (uTime - aQ.w)/life; vA = t < 0. || t > 1. ? 0. : 1. - smoothstep(.5, 1., t); vec4 mvPosition = modelViewMatrix*vec4(position, 1.); gl_Position = vA > 0. ? projectionMatrix*mvPosition : vec4(2., 2., 2., 1.);
          #include <fog_vertex>
        }`,
      fragmentShader: `varying vec3 vQ; varying float vA; uniform sampler2D uDetail;
        #include <fog_pars_fragment>
        void main(){ vec2 q = vQ.xy; float r = length(q), an = atan(q.y, q.x), n = texture2D(uDetail, q*.23 + vQ.z*.37).r, ray = texture2D(uDetail, vec2(an*.95 + vQ.z, r*.07)).r; float e = r + (n - .5)*.55 + (ray - .5)*.5*r;
          float core = 1. - smoothstep(.12, .62, e), halo = 1. - smoothstep(.35, .98, e), rim = smoothstep(.40, .52, e)*(1. - smoothstep(.55, .75, e)), lit = clamp(dot(normalize(q + 1e-4), vec2(-.97, .23)), -1., 1.);
          vec3 c = mix(vec3(.30,.20,.13), vec3(.075,.060,.055), core); c = mix(c, vec3(.86,.68,.46), rim*max(lit, 0.)*.55); float a = (halo*.42 + core*.34)*vA*(1. - smoothstep(.85, 1., r)); if (a < .01) discard; gl_FragColor = vec4(c, a);
          #include <fog_fragment>
        }` })); m.material.uniforms.uTime = uTime; m.material.uniforms.uDetail = uDetail; m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
  },
  add(x, z, R) { if (!this.mesh || Math.hypot(x - truck.x, z - truck.z) > 220) return; const i = this.head, n = this.S + 1, s = Math.random() * 9, w = Math.random() * TAU, sn = Math.sin(w), cs = Math.cos(w); this.head = (i + 1) % this.N; for (let r = 0, k = i * this.V; r < n; r++) for (let c = 0; c < n; c++, k++) { const a = c / this.S * 2 - 1, b = r / this.S * 2 - 1, px = x + a * R, pz = z + b * R; this.aP.setXYZ(k, px, groundAt(px, pz) + .045, pz); this.aQ.setXYZW(k, a, b, s, uTime.value); } this.aP.addUpdateRange(i * this.V * 3, this.V * 3); this.aQ.addUpdateRange(i * this.V * 4, this.V * 4); this.aP.needsUpdate = this.aQ.needsUpdate = true; },
};
const BLOB_GEO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), BLOB_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, vertexShader: 'varying vec2 q; void main(){ q = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec2 q; void main(){ vec2 d = smoothstep(vec2(1.), vec2(.42), abs(q)); float a = d.x*d.y; gl_FragColor = vec4(.10,.065,.045, a*.66); }' });
