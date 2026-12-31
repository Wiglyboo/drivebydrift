const TINTS = { rock: ['#b0895f', '#a57b52', '#c39a72', '#94704e'], rust: ['#b06a3c', '#8f5030', '#c4804e', '#a35a34', '#7d6a58', '#8b8f86', '#c9a05a'], bus: ['#c9953a', '#b9572f', '#8f8a78'], barrel: ['#b5532c', '#8f4a2c', '#a39a86', '#4f6a68', '#c08a3a'] };
for (const [k, v] of Object.entries(TINTS)) TINTS[k] = v.map(c => new THREE.Color(c));
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];
@@PLACE@@
const clearAt = (x, z, pad) => { if (inland(x, z) < 14 || campAt(x, z, pad) || roadNear(x, z).dist < ROAD + pad) return false; for (const r of RAMPS) if (Math.abs(r.x - x) < r.R + pad + 9 && Math.abs(r.z - z) < r.R + pad + 9) return false; return true; };

/* Camps are laid out once, at start-up, and handed to the chunks that contain them */
const LAID = new Map(), laid = (x, z) => { const k = ckey(Math.floor(x / CHUNK), Math.floor(z / CHUNK)); if (!LAID.has(k)) LAID.set(k, { big: [], small: [], fence: [] }); return LAID.get(k); };
CAMPS.forEach((c, ci) => {
  const R = rng(5000 + ci), taken = [], sheds = ['shed', 'shed', 'shedB', 'shedB', 'barn', 'ruin'];
  const free = (x, z, r) => roadNear(x, z).dist > ROAD + r * .8 && inland(x, z) > 10 && !RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + r + 3) && !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + r);
  const put = (big, type, lx, lz, yaw, r, o = {}, s = 1) => { const [x, z] = fromCamp(c, lx, lz); if (r && !free(x, z, r)) return false; if (r) taken.push([x, z, r]); laid(x, z)[big ? 'big' : 'small'].push([type, x, z, s, yaw + c.yaw, o]); return true; };
  const junk = (n, r0, r1) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = lerp(r0, r1, R()), x = Math.sin(a) * r, z = Math.cos(a) * r, q = R(), yaw = R() * TAU; if (q < .2) { const k = 1 + Math.floor(R() * 3); for (let j = 0; j < k; j++) put(0, 'barrel', x + (j % 2) * .95, z + Math.floor(j / 2) * .95 + j * .2, yaw, .4, { tint: pick(TINTS.barrel, R()) }); } else if (q < .34) put(0, 'tyres', x, z, yaw, .7); else if (q < .46) put(0, 'crate', x, z, yaw, .8); else if (q < .58) put(0, 'scrap', x, z, yaw, 1.4, {}, .7 + R() * .6); else if (q < .7) put(0, 'sheet', x, z, yaw, .7); else if (q < .9) put(0, 'bush', x, z, yaw, .7, {}, .7 + R() * .8); else put(0, 'spikes', x, z, yaw, 1.3); } };
  const fence = (pts, gap) => { let prev = null; pts.forEach(([lx, lz]) => { const [x, z] = fromCamp(c, lx, lz); if (R() < gap || !free(x, z, .4)) { prev = null; return; } const p = { x, z, yaw: R() * TAU, to: null }; laid(x, z).fence.push(p); if (prev) prev.to = p; prev = p; }); };
  if (c.kind === 'arena') {
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, r = 61; if (k % 10 === 0 || k % 10 === 1 || k % 10 === 9) continue; const t = k % 5; put(t === 0, t === 0 ? 'wreck' : t === 2 ? 'spikes' : t === 3 ? 'scrap' : 'tyres', Math.sin(a) * r, Math.cos(a) * r, a + (t === 0 ? Math.PI / 2 : 0), 1.2, t === 0 ? { tint: pick(TINTS.rust, R()) } : {}); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; put(1, k % 2 ? 'bus' : 'watch', Math.sin(a) * 72, Math.cos(a) * 72, a + Math.PI / 2 * (k % 2), 4, k % 2 ? { tint: pick(TINTS.bus, R()) } : {}); for (const s of [-.2, .2]) put(0, 'flag', Math.sin(a + s) * 66, Math.cos(a + s) * 66, a, .4); for (const [u, v] of [[0, 0], [1.4, 0], [.7, 1.25]]) put(0, 'crate', Math.sin(a + .75) * 24 + u, Math.cos(a + .75) * 24 + v, 0, 0); }
    put(1, 'shed', -92, 26, Math.PI / 2, 4); put(1, 'shedB', 90, -30, -Math.PI / 2, 4); put(1, 'tank', 86, 34, 0, 3); put(1, 'windpump', -86, -38, .4, 2); junk(26, 50, 98); return;
  }
  const n = c.sheds, big = n >= 5, ring = big ? c.r * .55 : n > 1 ? c.r * .42 : 0; let a0 = R() * TAU;
  for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU + (R() - .5) * .5, r = ring * (.85 + R() * .4), kind = big && i === 0 ? 'barn' : n === 1 ? pick(['shed', 'shed', 'shedB', 'barn', 'ruin'], R()) : pick(sheds, R()), size = kind === 'barn' ? 6 : 4.4;
    const lx = Math.sin(a) * r, lz = Math.cos(a) * r, face = a + Math.PI + (R() - .5) * .6; if (!put(1, kind, lx, lz, face, size, { sink: .05, tilt: (R() - .5) * .035 }, .95 + R() * .2)) continue;
    for (let k = 0; k < 4; k++) { const w = R() * TAU, q = size + .4 + R() * 1.5; put(0, k < 2 ? 'bush' : k === 2 ? 'barrel' : 'crate', lx + Math.sin(w) * q, lz + Math.cos(w) * q, w, .6, k === 2 ? { tint: pick(TINTS.barrel, R()) } : {}, k < 2 ? .8 + R() * .7 : 1); } }
  const extra = (type, r, o) => { for (let t = 0; t < 6; t++) { const a = R() * TAU, q = lerp(c.r * .35, c.r * .95, R()); if (put(1, type, Math.sin(a) * q, Math.cos(a) * q, R() * TAU, r, o)) return; } };
  if (big || R() < .4) extra(R() < .5 ? 'tank' : 'windpump', 2.4); if (big || R() < .3) extra('outhouse', 1.3); if (big) { extra('watch', 2.4); extra('bus', 5, { tint: pick(TINTS.bus, R()), sink: .25, tilt: .04 }); } if (R() < (big ? .8 : .25)) extra('tanker', 4.4, { sink: .3, tilt: .05 });
  for (let i = 0; i < (big ? 4 : 1 + R() * 1.6); i++) extra('wreck', 2.4, { tint: pick(TINTS.rust, R()), sink: R() * .25, tilt: (R() - .5) * .1 });
  junk(big ? 24 : 4 + n * 3, 3, c.r); if (big) for (let i = 0; i < 3; i++) put(0, 'flag', (R() - .5) * c.r * 1.6, (R() - .5) * c.r * 1.6, 0, .4);
  const m = Math.floor(c.r * .92 * TAU / 4.2), skew = R() * TAU, pts = Array.from({ length: m }, (_, i) => { const a = skew + i / m * TAU, sq = c.r * .92 * (1 + .12 * Math.cos(4 * (a - skew)) + (R() - .5) * .03); return [Math.sin(a) * sq, Math.cos(a) * sq]; }); fence(big ? pts : pts.slice(0, Math.floor(m * (.4 + R() * .4))), .05);
  if (R() < .6) put(0, 'sign', Math.sin(skew) * c.r, Math.cos(skew) * c.r, skew, .4);
});

function fillBig(c) {                          // sheds, wrecks, large rocks, poles, ramps
  const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, R = rng(c.key * 7 + 1), dens = CONFIG.world.scenery, midx = x0 + CHUNK / 2, midz = z0 + CHUNK / 2; c.nBig = 0;
  const inChunk = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK;
  for (const r of RAMPS) if (inChunk(r.x, r.z)) { tmpM.compose(tmpP.set(r.x, r.y, r.z), tmpQ.setFromEuler(tmpE.set(0, r.yaw, 0)), tmpS.set(r.w, r.h, r.l)); const it = addItem(r.type, tmpM); if (it) c.big.push(it); }
  const A = c.wire.geometry.attributes.position; A.array.fill(0); c.q = 0; A.needsUpdate = true; if (Math.hypot(midx, midz) > HALF * 1.12) return;
  for (const [type, x, z, s, yaw, o] of LAID.get(c.key)?.big || NONE) place(c, R, true, type, x, z, s, yaw, o);
  // open desert
  const bio = weigh(midx, midz), n = k => Math.floor(k * dens + R()), of = (...v) => v[bio];                 // scrub, dunes, rust, long, high, bone
  const scatter = (count, type, pad, f) => { for (let i = n(count); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = R(), a = R() * TAU; if (clearAt(x, z, pad)) f(x, z, q, a); } };
  scatter(of(.5, .15, .7, .2, .25, .1), 'crag', 4, (x, z, q, a) => place(c, R, true, 'crag', x, z, .8 + q * q * 1.8, a, { sink: .25, tint: pick(TINTS.rock, a / TAU) }));
  scatter(of(.5, .15, .4, .3, .15, .15), 'cactus', 4, (x, z, q, a) => place(c, R, true, 'cactus', x, z, .8 + q * .7, a, { sink: .15 }));
  scatter(of(.45, .15, .4, .4, .15, .1), 'deadtree', 4, (x, z, q, a) => place(c, R, true, 'deadtree', x, z, .75 + q * .7, a));
  scatter(of(.35, .12, 1.5, .2, .1, .25), 'wreck', 4, (x, z, q, a) => place(c, R, true, 'wreck', x, z, 1, a, { sink: q * .5, tilt: (q - .5) * .35, tint: pick(TINTS.rust, a / TAU) }));
  scatter(of(.03, .02, .16, .03, .02, .03), 'bus', 8, (x, z, q, a) => place(c, R, true, q < .7 ? 'bus' : 'tanker', x, z, 1, a, { sink: .3 + q * .8, tilt: (q - .35) * .25, tint: pick(TINTS.bus, a / TAU) }));
  scatter(of(.05, .06, .08, .04, .05, .35), 'ribs', 5, (x, z, q, a) => place(c, R, true, 'ribs', x, z, .8 + q * .9, a, { sink: .2 }));
  scatter(of(.12, .03, .12, .08, .03, .02), 'ruin', 7, (x, z, q, a) => place(c, R, true, q < .55 ? 'ruin' : 'shed', x, z, 1, a, { sink: .1, tilt: (q - .3) * .06 }));
  // utility poles along the trails, with sagging wires to the next pole
  const segs = new Set(); for (const [ox, oz] of [[0, 0], [CHUNK, 0], [0, CHUNK], [CHUNK, CHUNK], [CHUNK / 2, CHUNK / 2]]) for (const s of roadGrid.get(rkey(Math.floor((x0 + ox) / RCELL), Math.floor((z0 + oz) / RCELL))) || []) segs.add(s);
  const poleAt = (ri, i) => { const road = ROADS[ri], P = road.pts, m = P.length; if (road.closed) i = (i + m) % m; if (i < 0 || i >= m || hash(ri * 50 + Math.floor(i / 14), 77) > .62) return null; const p = P[i], q = P[road.closed ? (i + 1) % m : Math.min(i + 1, m - 1)], o = P[road.closed ? (i + m - 1) % m : Math.max(i - 1, 0)], yaw = Math.atan2(q.x - o.x, q.z - o.z), x = p.x + Math.cos(yaw) * 9.5, z = p.z - Math.sin(yaw) * 9.5; return campAt(x, z, 2) || inland(x, z) < 12 ? null : { x, z, yaw, y: groundAt(x, z) + 7.25 }; };
  for (const s of [...segs].sort((a, b) => a.ri - b.ri || a.i - b.i)) if (s.i % 2 === 0) { const a = poleAt(s.ri, s.i); if (!a || !inChunk(a.x, a.z)) continue; if (!place(c, R, true, 'pole', a.x, a.z, 1, a.yaw, { tilt: (hash(s.i, s.ri) - .5) * .09 })) continue; const b = poleAt(s.ri, s.i + 2); if (b) for (const o of [-1.1, 0, 1.1]) addWire(c, a.x + Math.cos(a.yaw) * o, a.y, a.z - Math.sin(a.yaw) * o, b.x + Math.cos(b.yaw) * o, b.y, b.z - Math.sin(b.yaw) * o, 1.5, 10); }
}
@@WIRE@@

function fillSmall(c) {                        // scrub, small rocks, fences, junk
  c.detail = true; const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, R = rng(c.key * 13 + 5), dens = CONFIG.world.scenery, midx = x0 + CHUNK / 2, midz = z0 + CHUNK / 2; c.nSmall = 0; const qBefore = c.q;
  if (Math.hypot(midx, midz) > HALF * 1.12) return;
  const inChunk = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK, bio = weigh(midx, midz), of = (...v) => v[bio];
  const strand = (a, b) => { for (const h of [.6, .95, 1.3]) addWire(c, a.x, groundAt(a.x, a.z) + h, a.z, b.x, groundAt(b.x, b.z) + h, b.z, .16 + (h * 7 % 1) * .1, 5); };
  const L = LAID.get(c.key); if (L) { for (const [type, x, z, s, yaw, o] of L.small) place(c, R, false, type, x, z, s, yaw, o); for (const p of L.fence) { const it = place(c, R, false, 'post', p.x, p.z, 1, p.yaw, { tilt: (hash(p.x | 0, p.z | 0) - .5) * .2 }); if (it && p.to) strand(p, p.to); } }
  const scatter = (count, type, pad, f) => { for (let i = Math.floor(count * dens + R()); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = R(), a = R() * TAU; if (clearAt(x, z, pad)) f(x, z, q, a); } };
  scatter(of(2.6, 1.2, 3.4, 1.6, 1.4, .5), 'rock', 2, (x, z, q, a) => place(c, R, false, 'rock', x, z, .3 + q * q * 1.2, a, { sink: .08, tint: pick(TINTS.rock, a / TAU) }));
  for (let i = Math.floor(of(1.2, .5, .8, 1, .4, .1) * dens + R()); i--;) {        // long thickets of dry scrub
    const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, a = R() * TAU, len = 5 + Math.floor(R() * 7); for (let k = 0; k < len; k++) { const px = x + Math.sin(a) * k * 1.3 + (R() - .5) * 2.2, pz = z + Math.cos(a) * k * 1.3 + (R() - .5) * 2.2, s = .8 + R() * .9, w = R() * TAU; if (inChunk(px, pz) && clearAt(px, pz, 2)) place(c, R, false, 'bush', px, pz, s, w); }
  }
  scatter(of(3, 1.2, 2.4, 2.4, 1, .4), 'bush', 2, (x, z, q, a) => place(c, R, false, 'bush', x, z, .5 + q * .9, a));
  scatter(of(.6, .5, .5, .6, .4, .8), 'tumble', 2, (x, z, q, a) => place(c, R, false, 'tumble', x, z, .7 + q * .7, a));
  scatter(of(.3, .1, 1.4, .15, .1, .6), 'junk', 3, (x, z, q, a) => place(c, R, false, q < .3 ? 'barrel' : q < .55 ? 'tyres' : q < .75 ? 'sheet' : 'scrap', x, z, 1, a, q < .3 ? { tint: pick(TINTS.barrel, a / TAU) } : {}));
  if (bio === BONE) scatter(.9, 'stack', 4, (x, z, q, a) => { const m = 2 + Math.floor(q * 4); for (let r = 0; r < 2; r++) for (let k = 0; k < m - r; k++) place(c, R, false, q < .5 ? 'crate' : 'tyres', x + Math.cos(a) * (k + r / 2) * 1.35, z - Math.sin(a) * (k + r / 2) * 1.35, 1, a, { y: groundAt(x, z) + r * 1.18 }); });
  const d = inland(midx, midz);
  if (d > -30 && d < 70) { for (let i = Math.floor(1.2 * dens + R()); i--;) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z), s = R(); if (q > 6 && q < 16) place(c, R, false, 'driftwood', x, z, .7 + s * .7, s * TAU * 3); }
    if (R() < .3) { const x = x0 + R() * CHUNK, z = z0 + R() * CHUNK, q = inland(x, z); if (q > 7 && q < 18) place(c, R, false, 'boat', x, z, 1, R() * TAU, { sink: .1, tilt: .13 }); } }
  if (R() < of(.5, .25, .45, .5, .2, .15) * dens) {                            // a run of fence crossing the sand
    let x = midx + (R() - .5) * 40, z = midz + (R() - .5) * 40, prev = null; const a = R() * TAU, m = 7 + Math.floor(R() * 9), bend = (R() - .5) * .16;
    for (let k = 0; k < m; k++) { const w = a + k * bend; x += Math.sin(w) * 4.2; z += Math.cos(w) * 4.2; if (!inChunk(x, z) || !clearAt(x, z, 3)) break; if (!place(c, R, false, 'post', x, z, 1, R() * TAU, { tilt: (R() - .5) * .22 })) { prev = null; continue; } const p = { x, z }; if (prev) strand(prev, p); prev = p; }
  }
  c.qSmall = qBefore; c.wire.geometry.attributes.position.needsUpdate = true;
  for (let i = 0; i < 6; i++) { const x = x0 + hash(c.key, i) * CHUNK, z = z0 + hash(c.key, i + 9) * CHUNK, q = inland(x, z); if (q > 2 && q < 9) { if (hash(c.key, 50) < .7) Birds.settle(x, z, c.key & 0xffff); break; } }
}
