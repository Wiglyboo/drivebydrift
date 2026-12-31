/* ===== 13. STUNTS, SCORE AND HUD ==================================================== */
const load = (k, d) => { try { const v = localStorage.getItem('dune-tide:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem('dune-tide:' + k, JSON.stringify(v)); } catch {} };
const game = { mode: 'title', score: 0, combo: 1, chain: 0, grace: 0, drift: 0, drifting: false, best: { score: 0, chain: 0, ...load('stunts', {}) }, hadBest: false, told: false, smashed: 0 };
const score = () => Math.floor(game.score);
const fmt = n => Math.floor(n).toLocaleString('en-US');
const fmtD = m => m < 1000 ? `${Math.floor(m)} m` : `${(m / 1000).toFixed(1)} km`;
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

const NAMES = { rock: 'Rock', crag: 'Boulder', cactus: 'Cactus', deadtree: 'Dead tree', post: 'Fence', pole: 'Pole', wreck: 'Car wreck', bus: 'Bus wreck', tanker: 'Tanker', shed: 'Shed', shedB: 'Shed', barn: 'Barn', ruin: 'Ruin', outhouse: 'Outhouse', tank: 'Water tower', windpump: 'Wind pump', watch: 'Watchtower', ribs: 'Bones', scrap: 'Scrap heap', sheet: 'Sheet iron', spikes: 'Barricade', flag: 'Flag', boat: 'Boat', crate: 'Crate', barrel: 'Barrel', tyres: 'Tyre stack', sign: 'Sign', driftwood: 'Driftwood' };
const Stunts = {                               // every trick pays points x multiplier, and raises the multiplier
  add(name, pts, gain = .5) {
    const G = game; if (pts < 1) return; const p = Math.round(pts * G.combo); G.score += p; G.chain += p; G.combo = Math.min(CONFIG.stunts.comboMax, G.combo + gain); G.grace = CONFIG.stunts.comboSeconds;
    truck.boost = clamp(truck.boost + pts / CONFIG.stunts.boostPoints, 0, 1); pop(`${name}`, `+${fmt(p)}`);
    if (G.chain > G.best.chain) G.best.chain = Math.floor(G.chain);
  },
  land(T, ok) {                                // called when the wheels come back down
    const P = CONFIG.stunts, flips = Math.floor(Math.abs(T.flip) / TAU + .3), rolls = Math.floor(Math.abs(T.barrel) / TAU + .3), spins = Math.floor(Math.abs(T.spun) / Math.PI + .25), air = T.airTime;
    if (!ok) { if (game.combo > 1 || flips || rolls || air > .7) { toast('Wipeout'); game.combo = 1; game.chain = 0; } return; }
    const parts = []; let pts = 0, times = n => n > 1 ? ['', '', 'Double ', 'Triple ', 'Quad '][Math.min(n, 4)] : '';
    if (spins) { parts.push(`${spins * 180} spin`); pts += P.spin * spins; } if (flips) { parts.push(`${times(flips)}${T.flip > 0 ? 'front' : 'back'} flip`); pts += P.flip * flips * (1 + (flips - 1) * .5); } if (rolls) { parts.push(`${times(rolls)}barrel roll`); pts += P.roll * rolls * (1 + (rolls - 1) * .5); }
    if (air > P.minAir) { pts += P.air * air; if (!parts.length) parts.push(air > 1.8 ? 'Huge air' : air > 1.2 ? 'Big air' : 'Jump'); }
    if (pts) { const s = parts.join(' + '); this.add(s[0].toUpperCase() + s.slice(1), pts, .5 * parts.length); if (parts.length > 1 || flips || rolls || air > 1.4) Sound.chime(Math.min(5, Math.round(game.combo))); }
  },
  smash(s, v) { const P = CONFIG.stunts, n = s.it.p.name; game.smashed++; const pts = P.smash * (1 + Math.sqrt(s.t) * 6); if (s.t < .035) { game.score += 2; return; } this.add(`${NAMES[n] || 'Smash'} smashed`, pts, s.t > 5 ? .5 : .15); },
  bump(p, v) { this.add(`Bumped ${p.name}`, CONFIG.stunts.bump * v, .5); },
};
const pops = []; function pop(a, b) {          // short list of the latest tricks, newest on top
  const L = $('pops'); let e = pops.length < 4 ? document.createElement('div') : pops.pop(); if (!e.children.length) e.append(document.createElement('span'), document.createElement('b')); e.children[0].textContent = a; e.children[1].textContent = b; e.className = ''; L.prepend(e); void e.offsetWidth; e.className = 'on'; pops.unshift(e);
}
let toastTimer; function toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 1700); }
function notice(text, colour) {                // card for people arriving and leaving; stays a few seconds
  const e = document.createElement('div'), i = document.createElement('i'), s = document.createElement('span'); i.style.background = colour; s.textContent = text; e.append(i, s); $('notices').append(e); while ($('notices').children.length > 4) $('notices').firstChild.remove(); setTimeout(() => { e.classList.add('off'); setTimeout(() => e.remove(), 400); }, 5500);
}
function saveBest() { if (game.mode === 'title') return; const b = game.best, s = score(); if (s > b.score) b.score = s; store('stunts', b); }
const SPAWNS = [[0, 62, Math.PI], [0, -62, 0], [62, 0, -Math.PI / 2], [-62, 0, Math.PI / 2]];
function spawn() {                             // everyone starts at the Scrap Arena, facing the middle
  const [lx, lz, yaw] = SPAWNS[Math.floor(Math.random() * 4)], o = (Math.random() - .5) * 5, [x, z] = fromCamp(CAMPS[0], lx + (lx ? 0 : o), lz + (lz ? 0 : o)); setTruck(x, z, yaw + CAMPS[0].yaw); cam.init = false; updateChunks(true);
}
function newRun() {
  saveBest(); Object.assign(game, { mode: 'play', score: 0, combo: 1, chain: 0, grace: 0, drift: 0, told: false, smashed: 0, hadBest: game.best.score > 0 }); truck.boost = 1; spawn(); showUI(); Net.beat(true);
}
function travelTo(x, z, yaw = truck.yaw) { setTruck(x, z, yaw); cam.init = false; updateChunks(true); setTruck(x, z, yaw); }
function showUI() {
  $('start').hidden = game.mode !== 'title'; $('pause').hidden = game.mode !== 'pause'; $('hud').hidden = game.mode === 'title'; $('touch').classList.toggle('live', game.mode === 'play'); if (game.mode !== 'play') BigMap.show(false);
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
}
function pause() {
  saveBest(); game.mode = 'pause'; keys.clear(); held.clear();
  $('pauseInfo').textContent = `This run: ${fmt(score())} points, ${game.smashed} things smashed. Best run: ${fmt(game.best.score)}. Best combo: ${fmt(game.best.chain)}.`; showUI(); Sound.update(.1, false); Net.beat(true);
}
function resume() { game.mode = 'play'; showUI(); Sound.start(); last = performance.now(); Net.beat(true); }

const QUALS = Object.keys(CONFIG.quality); let quality = load('quality', 'High'), resScale = 1;
if (!QUALS.includes(quality)) quality = 'High';
function setQuality(q) {
  quality = q; store('quality', q); const Q = CONFIG.quality[q]; resScale = 1; perf.n = perf.sum = 0;
  sun.castShadow = Q.shadows > 0; if (Q.shadows) { sun.shadow.mapSize.set(Q.shadows, Q.shadows); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  Dust.limit = Math.min(Q.particles, Dust.MAX); Dust.head = 0; setRange(Q.range); INK = Q.ink; for (const p of Object.values(PROPS)) if (p.ink) p.ink.visible = INK; scene.traverse(o => { if (o.name === 'ink') o.visible = INK; });
  $('bQual').textContent = q === 'Medium' ? 'Med' : q; $('bQual2').textContent = $('bQual3').textContent = 'Quality: ' + q; resize();
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, CONFIG.quality[quality].pixelRatio) * resScale);
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
const nextQuality = () => setQuality(QUALS[(QUALS.indexOf(quality) + 1) % QUALS.length]);

function updateScore(dt) {
  const G = game, D = CONFIG.drift, T = truck;
  const was = G.drifting; G.drifting = T.grounded && T.vF > 6 && Math.abs(T.slip) > D.minAngle;
  if (G.drifting) { G.drift += D.points * T.speed * Math.min(Math.abs(T.slip), 1.2) * dt; G.grace = Math.max(G.grace, 1); }
  else if (was || G.drift) { G.idle = (G.idle || 0) + dt; if (G.idle > .35) { if (G.drift > 25) Stunts.add(G.drift > 300 ? 'Monster drift' : G.drift > 120 ? 'Long drift' : 'Drift', G.drift, .3); G.drift = 0; G.idle = 0; } }
  if (G.drifting) G.idle = 0;
  if (T.grounded && !G.drifting) { G.grace -= dt; if (G.grace < 0) { G.combo = 1; G.chain = 0; } }
  if (G.hadBest && !G.told && score() > G.best.score) { G.told = true; toast('New personal best'); }
}

/* The island map is painted once, a few rows at a time, then reused by the minimap and the big map */
const MAPN = 1500, ROWS = 420, mapImg = document.createElement('canvas'), small = document.createElement('canvas'); mapImg.width = mapImg.height = MAPN; small.width = small.height = ROWS; const SPAN = HALF * 2.2;   // metres covered by the map
const mapPos = (x, z, S) => [(.5 - x / SPAN) * S, (.5 - z / SPAN) * S];   // north (+z) is up, +x is left, as seen from the drone
(function paint(row = 0) {
  let c = small.getContext('2d'); const t0 = performance.now(), tint = BIOMES.map(b => b.low.clone().lerp(b.high, .4).getStyle().match(/\d+/g).map(Number)); let img = null;
  while (row < ROWS && performance.now() - t0 < 7) {
    img = c.createImageData(ROWS, 1); const z = (.5 - (row + .5) / ROWS) * SPAN;
    for (let i = 0; i < ROWS; i++) { const x = (.5 - (i + .5) / ROWS) * SPAN, d = inland(x, z); let r, g, b; if (d < 0) { const k = smooth(0, 260, -d); r = lerp(150, 74, k); g = lerp(196, 121, k); b = lerp(172, 138, k); } else { const s = clamp(1 + (coastHeight(x + 9, z, d + 1) - coastHeight(x - 9, z, d - 1)) * -.026, .72, 1.16); weigh(x, z); r = g = b = 0; for (let q = 0; q < W.length; q++) { r += W[q] * tint[q][0] * s; g += W[q] * tint[q][1] * s; b += W[q] * tint[q][2] * s; } const k = 1 - smooth(25, 70, d); r = lerp(r, 240, k); g = lerp(g, 214, k); b = lerp(b, 165, k); } img.data.set([r, g, b, 255], i * 4); }
    c.putImageData(img, 0, row++);
  }
  if (row < ROWS) { setTimeout(paint, 8, row); return; }
  c = mapImg.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(small, 0, 0, MAPN, MAPN);
  c.lineJoin = c.lineCap = 'round'; for (const [w, s] of [[6, 'rgba(120,78,50,.55)'], [2.6, 'rgba(255,240,210,.9)']]) for (const R of ROADS) { c.beginPath(); for (const p of R.pts) c.lineTo(...mapPos(p.x, p.z, MAPN)); if (R.closed) c.closePath(); c.lineWidth = w; c.strokeStyle = s; c.stroke(); }
  for (const t of CAMPS) { const [x, y] = mapPos(t.X, t.Z, MAPN), q = rng(t.X | 0), n = t.sheds || 9, R = t.r / SPAN * MAPN; c.fillStyle = '#5d3f30'; for (let i = 0; i < n; i++) { const a = q() * TAU, r = n > 1 ? R * .6 * q() + 1 : 0, s = 3.4; c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a); c.fillRect(-s / 2, -s / 2, s * 1.3, s); c.restore(); } if (t.kind) { c.beginPath(); c.arc(x, y, R * .8, 0, TAU); c.lineWidth = 3; c.strokeStyle = '#8e3a22'; c.stroke(); } }
})();
function marker(c, x, y, yaw, colour, size, me) { c.save(); c.translate(x, y); c.rotate(-yaw); c.fillStyle = colour; c.strokeStyle = '#2c2430'; c.lineWidth = size * .28; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, -size); c.lineTo(size * .75, size * .8); c.lineTo(0, size * .4); c.lineTo(-size * .75, size * .8); c.closePath(); c.stroke(); c.fill(); c.restore(); }
function ring(c, x, y, colour, r) { const t = (performance.now() / 1300) % 1; c.beginPath(); c.arc(x, y, r * (.7 + t * 1.3), 0, TAU); c.strokeStyle = colour; c.globalAlpha = 1 - t; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; }

const mapCtx = $('map').getContext('2d'); let hudTick = 0;
function updateHUD() {
  const T = truck, G = game, kmh = T.speed * 3.6;
  setText($('kmh'), String(Math.round(kmh))); $('arc').setAttribute('stroke-dasharray', `${clamp(kmh / DRIVE.boostSpeed, 0, 1) * 100} 200`); $('arc').setAttribute('stroke', T.boosting ? '#ff8a5c' : '#fff5e1');
  $('boostBar').style.transform = `scaleX(${T.boost.toFixed(3)})`;
  const on = G.combo > 1.01 || G.drift > 20; $('combo').classList.toggle('on', on); $('comboBar').style.transform = `scaleX(${clamp(G.grace / CONFIG.stunts.comboSeconds, 0, 1).toFixed(3)})`;
  if (hudTick++ % 4) return;
  setText($('surface'), T.grounded ? T.surface.name : 'Airborne'); setText($('score'), fmt(score())); setText($('best'), `Best ${fmt(Math.max(G.best.score, score()))}`);
  if (on) { setText($('mult'), 'x' + G.combo.toFixed(1)); setText($('pts'), G.drift > 20 ? `Drifting ${fmt(G.drift * G.combo)}` : `Combo ${fmt(G.chain)}`); }
  if (hudTick % 24 === 1) { Net.drawList(); setText($('place'), placeName(T.x, T.z)); }
  if (hudTick % 480 === 1) saveBest();
  drawMap(); if (BigMap.open) BigMap.draw();
}
function drawMap() {
  const c = mapCtx, S = 312, view = 760, k = S / view, X = x => S / 2 - (x - truck.x) * k, Y = z => S / 2 - (z - truck.z) * k, [mx, my] = mapPos(truck.x, truck.z, MAPN), w = view / SPAN * MAPN;
  c.fillStyle = '#4a798a'; c.fillRect(0, 0, S, S); c.imageSmoothingEnabled = true; c.drawImage(mapImg, mx - w / 2, my - w / 2, w, w, 0, 0, S, S);
  c.fillStyle = '#f0653a'; for (const r of RAMPS) { const x = X(r.x), y = Y(r.z); if (x < 0 || x > S || y < 0 || y > S) continue; c.save(); c.translate(x, y); c.rotate(-r.yaw); c.beginPath(); c.moveTo(0, -7); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore(); }
  for (const p of Net.friends()) {             // friends are always on the map; far ones sit on the edge, pointing the way
    const dx = X(p.T.x) - S / 2, dy = Y(p.T.z) - S / 2, m = Math.max(Math.abs(dx), Math.abs(dy)) / (S / 2 - 20), far = m > 1, x = S / 2 + dx / Math.max(m, 1), y = S / 2 + dy / Math.max(m, 1), col = PAINTS[p.paint];
    ring(c, x, y, col, 15); marker(c, x, y, far ? Math.atan2(-dx, -dy) : p.T.yaw, col, 14); if (far) { c.font = '700 19px system-ui, sans-serif'; c.textAlign = x > S * .75 ? 'right' : x < S * .25 ? 'left' : 'center'; c.lineWidth = 4; c.strokeStyle = '#2c2430'; c.fillStyle = '#fff'; const s = fmtD(Math.hypot(p.T.x - truck.x, p.T.z - truck.z)), ty = clamp(y + (y > S / 2 ? -22 : 34), 20, S - 8); c.strokeText(s, clamp(x, 8, S - 8), ty); c.fillText(s, clamp(x, 8, S - 8), ty); }
  }
  marker(c, S / 2, S / 2, truck.yaw, '#fff', 16);
}
function arrive(t) {                            // a clear spot on the nearest trail, looking at the camp
  if (t.kind) { const [a, b] = fromCamp(t, 0, -62); return [a, b, t.yaw]; } let best = null, bd = 1e9; for (const R of ROADS) for (const p of R.pts) { const d = Math.hypot(p.x - t.X, p.z - t.Z); if (d > t.r * .5 && d < bd) { bd = d; best = p; } } return [best.x, best.z, Math.atan2(t.X - best.x, t.Z - best.z)];
}
const BigMap = {                               // Tab, or tap the minimap. Click a friend or a camp to go there
  open: false, S: 1000,
  show(on) { this.open = on; $('bigmap').hidden = !on; if (on) this.draw(); },
  draw() {
    const c = $('island').getContext('2d'), S = this.S; c.imageSmoothingEnabled = true; c.drawImage(mapImg, 0, 0, S, S); c.textAlign = 'center'; c.lineJoin = 'round';
    const text = (s, x, y, f, fill = '#fff') => { c.font = f; c.lineWidth = 7; c.strokeStyle = 'rgba(44,36,48,.8)'; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); };
    for (const b of BIOMES) { if (b.name === 'Scrub Flats') continue; const [x, y] = mapPos(b.X, b.Z, S); text(b.name, x, y, 'italic 600 22px system-ui, sans-serif', '#ffe9c4'); }
    for (const t of CAMPS) { if (!t.name) continue; const [x, y] = mapPos(t.X, t.Z, S); text(t.name, x, y - t.r / SPAN * S - 10, '700 27px system-ui, sans-serif'); }
    for (const p of Net.friends()) { const [x, y] = mapPos(p.T.x, p.T.z, S); ring(c, x, y, PAINTS[p.paint], 24); marker(c, x, y, p.T.yaw, PAINTS[p.paint], 20); text(p.name, x, y + 48, '700 25px system-ui, sans-serif'); }
    const [x, y] = mapPos(truck.x, truck.z, S); ring(c, x, y, '#fff', 24); marker(c, x, y, truck.yaw, '#fff', 22); text('You', x, y + 50, '700 25px system-ui, sans-serif');
  },
  click(e) {
    const r = $('island').getBoundingClientRect(), S = this.S, px = (e.clientX - r.left) / r.width * S, py = (e.clientY - r.top) / r.height * S; let best = null, bd = 60;
    for (const p of Net.friends()) { const [x, y] = mapPos(p.T.x, p.T.z, S), d = Math.hypot(x - px, y - py) * .6; if (d < bd) { bd = d; best = () => Net.goTo(p); } }
    for (const t of CAMPS) { if (!t.name) continue; const [x, y] = mapPos(t.X, t.Z, S), d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; best = () => { const [a, b, w] = arrive(t); travelTo(a, b, w); toast(t.name); }; } }
    if (best) { this.show(false); best(); }
  },
};
