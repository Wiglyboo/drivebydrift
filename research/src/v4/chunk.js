
/* ===== 6. CHUNKS ========================================================================
   A disc of chunks follows the truck. Buffers are reused as chunks move from one side to the
   other. Big things (sheds, wrecks) appear at full range, small things only nearby.        */
const buf = (n, k) => new THREE.BufferAttribute(new Float32Array(n * k), k);
const gridIx = []; for (let r = 0; r < CELLS; r++) for (let c = 0; c < CELLS; c++) { const a = r * NV + c, b = a + NV; gridIx.push(a, b, a + 1, a + 1, b, b + 1); }
const gridIndex = new THREE.BufferAttribute(new Uint16Array(gridIx), 1);
const wireMat = new THREE.LineBasicMaterial({ color: '#4a3a35' });
const WIRE_MAX = 620, DETAIL = 2;               // wire segments per chunk; chunks around the truck with small props
const SAND = Object.fromEntries(Object.entries({ beach: '#ecc98e', bed: '#d6bd86' }).map(([k, v]) => [k, new THREE.Color(v)]));
const RESPAWN = () => CONFIG.breakables.respawnSeconds * 1000;
const broken = new Map();                      // id -> time it was smashed

function makeSlot() {
  const g = new THREE.BufferGeometry(); g.setIndex(gridIndex);
  for (const [n, k] of [['position', 3], ['color', 3], ['normal', 3], ['aInfo', 4]]) g.setAttribute(n, buf(NV * NV, k));
  const w = new THREE.BufferGeometry(); w.setIndex(gridIndex); w.setAttribute('position', g.attributes.position.clone()); w.setAttribute('aInfo', buf(NV * NV, 2));
  const P = g.attributes.position, Q = w.attributes.position; for (let r = 0, i = 0; r < NV; r++) for (let c = 0; c < NV; c++, i++) { P.setXYZ(i, c * DC, 0, r * DC); Q.setXYZ(i, c * DC, 0, r * DC); }
  w.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 62); g.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 90);
  const l = new THREE.BufferGeometry(); l.setAttribute('position', buf(WIRE_MAX * 2, 3)); l.boundingSphere = new THREE.Sphere(new V3(CHUNK / 2, 0, CHUNK / 2), 110);
  const c = { key: null, cx: 0, cz: 0, H: new Float32Array(NV * NV), sand: new THREE.Mesh(g, sandMat), water: new THREE.Mesh(w, waterMat), wire: new THREE.LineSegments(l, wireMat), big: [], small: [], solids: [], wires: [], detail: false, seen: 0 };
  c.sand.receiveShadow = c.sand.castShadow = true; c.water.renderOrder = 1; c.wire.castShadow = true;
  for (const m of [c.sand, c.water, c.wire]) { m.visible = false; scene.add(m); } return c;
}

const tmpM = new M4(), tmpQ = new THREE.Quaternion(), tmpP = new V3(), tmpS = new V3(), tmpE = new THREE.Euler();
const EH = new Float32Array((NV + 2) * (NV + 2));
function freeProps(c, which) { for (const it of c[which]) if (it.i >= 0 && !it.flying) removeItem(it); c[which].length = 0; c.solids = c.solids.filter(s => s.big !== (which === 'big')); }
function buildChunk(c, cx, cz) {
  if (c.key !== null) { loaded.delete(c.key); freeProps(c, 'big'); freeProps(c, 'small'); }
  c.key = ckey(cx, cz); c.cx = cx; c.cz = cz; c.detail = false; c.solids = []; c.wires = [];
  const x0 = cx * CHUNK, z0 = cz * CHUNK, G = c.sand.geometry.attributes, E = NV + 2;
  for (const m of [c.sand, c.water, c.wire]) { m.position.set(x0, 0, z0); m.visible = true; }
  for (let r = 0, i = 0; r < E; r++) for (let q = 0; q < E; q++) EH[i++] = heightFn(x0 + (q - 1) * DC, z0 + (r - 1) * DC);
  const P = G.position.array, C = G.color.array, N = G.normal.array, I = G.aInfo.array, WI = c.water.geometry.attributes.aInfo.array; let low = 1e9;
  for (let r = 0, i = 0; r < NV; r++) for (let q = 0; q < NV; q++, i++) {
    const x = x0 + q * DC, z = z0 + r * DC, o = (r + 1) * E + q + 1, h = EH[o], hx = (EH[o + 1] - EH[o - 1]) / (2 * DC), hz = (EH[o + E] - EH[o - E]) / (2 * DC), nl = 1 / Math.hypot(hx, 1, hz), d = inland(x, z);
    c.H[i] = P[i * 3 + 1] = h; low = Math.min(low, h); N[i * 3] = -hx * nl; N[i * 3 + 1] = nl; N[i * 3 + 2] = -hz * nl;
    weigh(x, z); const steep = smooth(0.35, 0.75, Math.hypot(hx, hz)), n = noise(x / 23 + 40, z / 23), k = smooth(24, 120, d), hi = clamp((h - 6) / 22 + (n - .5) * .5, 0, 1); let R = 0, Gr = 0, B = 0;
    for (let b = 0; b < W.length; b++) { const w = W[b]; if (w < .01) continue; const Q = BIOMES[b], H1 = hi; R += w * lerp(lerp(Q.low.r, Q.high.r, H1), Q.steep.r, steep); Gr += w * lerp(lerp(Q.low.g, Q.high.g, H1), Q.steep.g, steep); B += w * lerp(lerp(Q.low.b, Q.high.b, H1), Q.steep.b, steep);  }
    const S = SAND.beach, D = SAND.bed, u = smooth(0, 20, -d);
    C[i * 3] = lerp(lerp(S.r, D.r, u), R, k); C[i * 3 + 1] = lerp(lerp(S.g, D.g, u), Gr, k); C[i * 3 + 2] = lerp(lerp(S.b, D.b, u), B, k);
    const rd = roadNear(x, z); I[i * 4] = d; I[i * 4 + 1] = rd.side; I[i * 4 + 2] = rd.dist; I[i * 4 + 3] = 1 - steep;
    WI[i * 2] = d; WI[i * 2 + 1] = h;
  }
  for (const a of Object.values(G)) a.needsUpdate = true; c.water.geometry.attributes.aInfo.needsUpdate = true; c.water.visible = low < 0.35 && inland(x0 + CHUNK / 2, z0 + CHUNK / 2) < 200;
  c.sand.geometry.boundingSphere.center.y = c.H[NV * 8 + 8]; c.wire.geometry.boundingSphere.center.y = c.H[NV * 8 + 8];
  loaded.set(c.key, c); fillBig(c);
}
