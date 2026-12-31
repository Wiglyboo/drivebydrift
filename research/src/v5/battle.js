/* ===== 14. BATTLE ========================================================================
   Flags, health, power-ups, computer drivers. Nobody is in charge of everything:
     - every browser owns its own car, and decides itself when that car is hit
     - the player who has been here longest also runs the match clock, the flag and the
       computer drivers. If they leave or pause, the next one carries on from the same state
   Attacks are sent as events, and every browser plays them out on its own screen.          */
const now = () => uTime.value, B$ = CONFIG.battle;
// ids are used in messages: only add new ones at the end
const POWERS = [null,
  { name: 'See ya later Bich',  c: '#7d6bc9', d: 'M12 2a8 8 0 0 0-8 8v12l3-2.500 2.500 2.500L12 19.500l2.500 2.500L17 19.500l3 2.500V10a8 8 0 0 0-8-8zM9 8.500a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400zm6 0a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z' },
  { name: 'You shall not pass', c: '#2f86c9', d: 'M12 1l4 5h-2.500v4h-3V6H8zM12 23l-4-5h2.500v-4h3v4H16zM1 12l5-4v2.500h4v3H6V16zM23 12l-5 4v-2.500h-4v-3h4V8z' },
  { name: 'Fixing up',          c: '#3f9a58', d: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z' },
  { name: 'Suck it up',         c: '#7a4a2a', d: 'M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z' },
  { name: 'Special delivery',   c: '#d8412f', d: 'M21 3c-6 0-10 2-13 6l-4 1-2 3 4 .5 4.500 4.500.5 4 3-2 1-4c4-3 6-7 6-13z' },
  { name: 'Mind the gap',       c: '#e08a1e', d: 'M5 2h14v3l-1.500 1v4.500H6.500V6L5 5zM6.500 12h11v5.500L19 19v3H5v-3l1.500-1.500z' },
  { name: 'Get over here',      c: '#5b6470', d: 'M9.500 1h4v12a2.200 2.200 0 1 0 4.400 0H15l4.500-6L24 13h-2.600a5.900 5.900 0 0 1-11.900 0z' },
  { name: 'No, you',            c: '#14868c', d: 'M12 2l9 3v7c0 5-4 8.500-9 10-5-1.500-9-5-9-10V5z' },
  { name: 'Lights out',         c: '#c9a21a', d: 'M14 1L4 14h6l-2 9 11-14h-6z' },
  { name: 'Eat my dust',        c: '#b98a4e', d: 'M7 19a5 5 0 0 1-.5-10A6 6 0 0 1 18 8a5.500 5.500 0 0 1-.5 11z' },
];
const [GHOST, PUSH, FIX, MUSH, MISSILE, DRUM, HOOK, SHIELD, JAM, CLOUD] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
for (const p of POWERS) if (p) {               // one picture per power, used in the HUD, over cars and in the world
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.fillStyle = p.c; g.fill(); g.lineWidth = 9; g.strokeStyle = '#2c2430'; g.stroke(); g.translate(28, 28); g.scale(3, 3); g.fillStyle = '#fff5e1'; g.fill(new Path2D(p.d), 'evenodd');
  p.url = c.toDataURL(); p.tex = new THREE.CanvasTexture(c); p.tex.colorSpace = THREE.SRGBColorSpace;
}
const icon = k => k ? POWERS[k].url : 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/* Voices come from the speech engine built into the browser, so they differ a little between devices */
const CAST = {                                 // sex, pitch 0..2, speed, then one line per power, in the order above
  Pickup:      ['m', 1.0, 1.05, ['Now you see me, now you don’t, partner!', 'Personal space, y’all!', 'Duct tape fixes everything!', 'Mind your boots, it’s sticky!', 'Yeehaw! Sign here please!', 'Oops. Dropped my lunch.', 'Come here, little doggy!', 'Return to sender!', 'Who paid the electric bill?', 'Taste the desert, cowboy!']],
  Rig:         ['m', .35, .88, ['Nobody ever suspects the truck.', 'Big truck. Coming through.', 'Mmm. Fresh oil.', 'Enjoy my leftovers.', 'Express shipping.', 'Heavy load. Very heavy load.', 'Get in my belly.', 'Is that all you have?', 'Bedtime, tiny cars.', 'I had beans for lunch.']],
  Brute:       ['f', .55, .95, ['You can’t hit what you can’t see, sweetie!', 'Back off, buttercup!', 'I’m not dying in this outfit!', 'Get stuck in, darling!', 'Hug this!', 'I baked you something!', 'Come to mama!', 'Bounce off, loser!', 'Lights out, sugar!', 'Oh no, was that me?']],
  Interceptor: ['f', 1.2, 1.15, ['Ta ta, darling!', 'Ew. Do not touch the paint.', 'Beauty takes repairs.', 'Oh dear, your shoes!', 'Kisses! Mwah!', 'A little gift, no refunds!', 'We need to talk!', 'I’m rubber, you’re glue!', 'Oops, wrong switch!', 'You look better blurry!']],
  Scrapper:    ['m', 1.6, 1.25, ['Hee hee! Where did I go?', 'Boing! Boing! Boing!', 'Found a spare part in my sock!', 'Who ordered soup?', 'Fetch, missile, fetch!', 'That’s not a barrel, that’s art!', 'Yoink!', 'Nuh uh! Nuh uh!', 'I licked the battery!', 'Achoo! Sorry!']],
  Buggy:       ['f', 1.95, 1.3, ['Peekaboo! No boo!', 'Shoo! Shoo! Shoo!', 'All better! Yay!', 'Eww, squishy!', 'Pew pew pew!', 'Surprise! It’s a boom!', 'Tag! You’re mine!', 'No, you! No, you!', 'Zappy zap zap!', 'Pocket sand!']],
};
const Voice = {
  list: null, last: 0,
  pick(sex, n) {
    const S = globalThis.speechSynthesis; if (!S) return null; if (!this.list?.length) this.list = S.getVoices().filter(v => /^en/i.test(v.lang)); const L = this.list; if (!L.length) return null;
    const F = /female|samantha|karen|moira|tessa|victoria|fiona|zira|susan|hazel|jenny|aria|kathy|serena|allison|ava|veena|catherine|heera|sonia|libby|natasha/i, G = /\bmale|daniel|alex|fred|david|mark|george|rishi|oliver|tom|ralph|james|guy|ryan|albert|junior|aaron|arthur|gordon|ravi|william|eddy|reed|rocko|grandpa/i, ok = L.filter(v => sex === 'f' ? F.test(v.name) : G.test(v.name) && !/female/i.test(v.name)), Q = ok.length ? ok : L; return Q[n % Q.length];
  },
  say(text, kind, vol, mine) {                 // your own lines interrupt others; distant or crowded ones are skipped
    const S = globalThis.speechSynthesis; if (!S || !B$.voices || Sound.muted || vol < .08 || game.mode !== 'play') return; const busy = S.speaking || S.pending; if (busy && !mine) return; if (busy) S.cancel();
    try { const c = CAST[kind], u = new SpeechSynthesisUtterance(text), v = this.pick(c[0], VEH_NAMES.indexOf(kind)); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.pitch = c[1]; u.rate = c[2]; u.volume = clamp(vol * B$.voices, 0, 1); this.hold = u; if (busy) setTimeout(() => S.speak(u), 60); else S.speak(u); } catch {}
  },
};

/* ---- fighters: you, the other players and the computer drivers all carry the same fields ---- */
const EFFECTS = ['invis', 'shield', 'slow', 'jam', 'mush', 'safe'], VOID = { invis: 0, shield: 0, slow: 0, jam: 0, mush: 0, safe: 0 };
const fresh = F => Object.assign(F, { max: B$.health[F.kind], hp: B$.health[F.kind], slots: [0, 0, 0], sel: 0, cool: 0, fx: { ...VOID }, dead: false, wake: 0, out: false, lay: 0 });
const Me = { me: true, local: true, T: truck, get id() { return Net.id || 'solo'; }, get name() { return Net.name; }, get kind() { return Net.kind; }, get paint() { return Net.paint; }, get V() { return car; }, get live() { return game.mode === 'play'; }, get rig() { return rig; }, paused: false };
const on = (F, k) => F.fx[k] > now();
const isBot = id => /^bot\d$/.test(id);
const DRIVERS = [['Rustbeard', 'Rig', 'Olive'], ['Mama Diesel', 'Brute', 'Teal'], ['Sir Skids', 'Interceptor', 'Black'], ['Granny Torque', 'Buggy', 'Mustard'], ['Captain Clunk', 'Scrapper', 'Rust']];
const nitro = (F, v) => { F.T.boost = clamp((F.T.boost || 0) + v * B$.nitroGain, 0, 1); };
const slowed = T => { const F = T.fighter; return F ? (on(F, 'slow') ? .5 : 1) * (F.inMush ? .38 : 1) * (M.c === F.id ? B$.carrierSpeed : 1) : 1; };

/* ---- short-lived shapes: rings, beams, flashes ---- */
const flash = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o });
const G_BALL = new THREE.IcosahedronGeometry(1, 2), G_RING = new THREE.TorusGeometry(1, .035, 6, 48).rotateX(Math.PI / 2), G_WALL = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true), G_LINE = new THREE.CylinderGeometry(.09, .09, 1, 6).translate(0, .5, 0).rotateX(Math.PI / 2);
const Fx = {
  list: [],
  add(mesh, life, step) { scene.add(mesh); this.list.push({ mesh, life, age: 0, step }); step(mesh, 0, 0); return mesh; },
  update(dt) { this.list = this.list.filter(f => { f.age += dt; const k = f.age / f.life; if (k >= 1) { scene.remove(f.mesh); f.mesh.material.dispose(); return false; } f.step(f.mesh, k, f.age); return true; }); },
  ring(x, y, z, R, c, life = .6) { for (const [h, q] of [[.6, 1], [1.6, .85]]) this.add(new THREE.Mesh(G_RING, flash(c)), life, (m, k) => { const e = 1 - (1 - k) ** 3; m.position.set(x, y + h, z); m.scale.setScalar(Math.max(.1, R * e * q)); m.scale.y *= 3; m.material.opacity = 1 - k * k; }); },
  boom(x, y, z, R) {                           // cartoon fireball, smoke and scraps
    const near = clamp(1 - Math.hypot(x - truck.x, z - truck.z) / 260, 0, 1); for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, r = Math.random() * R * .45, s = R * (.22 + Math.random() * .3), d = i * .02, c = ['#fff1b8', '#ffb23e', '#f0653a', '#c23a22', '#3a2f33'][Math.min(4, i >> 1)]; this.add(new THREE.Mesh(G_BALL, flash(c)), .55 + d * 2, (m, k) => { m.position.set(x + Math.sin(a) * r * (1 + k), y + .8 + s * .5 + k * R * .35, z + Math.cos(a) * r * (1 + k)); m.scale.setScalar(Math.max(.01, s * Math.sin(Math.min(1, k * 1.25 + .12) * Math.PI * .82))); m.material.opacity = 1 - k ** 4; }); }
    this.ring(x, y, z, R, '#ffe2a0', .45); if (!near) return; for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, v = 5 + Math.random() * 9; Smash.piece(x, y + 1, z, Math.sin(a) * v, 5 + Math.random() * 9, Math.cos(a) * v, .3, ['#3a2f33', '#8e3a22', '#c9b8a0'][i % 3]); Dust.puff(x, y + 1, z, Math.sin(a) * v, 2 + Math.random() * 4, Math.cos(a) * v, 1.9, i % 2 ? [.45, .38, .34] : DUST); }
    Sound.crash(14, null, near); Sound.blip('sine', 90, 24, .7, .6 * near); cam.shake = Math.max(cam.shake, near * near * .8);
  },
  badge(F, k) {                                // the power's picture jumps out of the roof
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: POWERS[k].tex, transparent: true, depthTest: false })); s.renderOrder = 9; this.add(s, 1.5, (m, q, t) => { const T = F.T, grow = t < .22 ? 1.35 * Math.sin(t / .22 * 1.75) : 1.05 + Math.sin(t * 9) * .06; m.position.set(T.x, T.y + 3.2 + Math.min(1, t * 5) * 1.5 + q * .8, T.z); m.scale.setScalar(Math.max(.01, 2.7 * grow)); m.material.rotation = t < .4 ? (1 - t / .4) * 5 : 0; m.material.opacity = 1 - smooth(.75, 1, q); });
    this.ring(F.T.x, F.T.y, F.T.z, 4.5, POWERS[k].c, .5);
  },
};
function drape(R, seg, rings) {                // a flat disc that follows the ground; shape(x, z) places it
  const g = new THREE.CircleGeometry(1, seg); g.dispose(); const n = 1 + seg * rings, pos = new Float32Array(n * 3), ix = []; for (let r = 0; r < rings; r++) for (let i = 0; i < seg; i++) { const a = 1 + r * seg + i, b = 1 + r * seg + (i + 1) % seg; if (!r) ix.push(0, a, b); else { const c = a - seg, d = b - seg; ix.push(c, a, b, c, b, d); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(pos, 3)); q.setIndex(ix); q.shape = (x, z, lift = .14) => { for (let i = 0; i < n; i++) { const r = i ? (Math.floor((i - 1) / seg) + 1) / rings * R : 0, a = i ? (i - 1) % seg / seg * TAU : 0, px = Math.sin(a) * r, pz = Math.cos(a) * r; pos[i * 3] = px; pos[i * 3 + 1] = groundAt(x + px, z + pz) + lift; pos[i * 3 + 2] = pz; } q.attributes.position.needsUpdate = true; }; return q;
}

/* ---- pickups: fixed places along the trails and beside the camps. What lies there changes each time ---- */
const SPOTS = [];
{
  const put = (x, z) => { if (inland(x, z) > 50 && !SPOTS.some(s => Math.hypot(s.x - x, s.z - z) < B$.pickupGap)) SPOTS.push({ x, z, y: groundAt(x, z), n: 0, back: 0 }); };
  for (const R of ROADS) R.pts.forEach(p => put(p.x, p.z)); for (const c of CAMPS) if (!c.kind) put(...fromCamp(c, 0, c.r + 4)); for (let i = 0; i < 4; i++) put(...fromCamp(CAMPS[0], [30, -30, 0, 0][i], [0, 0, 30, -30][i]));
}
const lying = i => 1 + Math.floor(hash(i * 7 + 3, SPOTS[i].n * 13 + 5) * 9.999);
const Pick = {
  pool: [], t: 0,
  init() { for (let i = 0; i < 12; i++) { const g = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true })), r = new THREE.Mesh(G_RING, flash('#fff1b8')), b = new THREE.Mesh(G_WALL, flash('#fff1b8', { opacity: .16, blending: THREE.AdditiveBlending })); r.scale.set(1.5, 2, 1.5); r.position.y = .25; b.scale.set(.9, 9, .9); b.position.y = 4.5; s.scale.setScalar(2.1); g.add(s, r, b); g.visible = false; scene.add(g); this.pool.push(g); } },
  update(dt) {
    const t = now(); if ((this.t -= dt) < 0) { this.t = .25; const L = SPOTS.map((s, i) => [Math.hypot(s.x - truck.x, s.z - truck.z), i]).filter(q => q[0] < 330 && SPOTS[q[1]].back <= t).sort((a, b) => a[0] - b[0]); this.pool.forEach((g, i) => { g.visible = i < L.length; if (!g.visible) return; const s = SPOTS[L[i][1]], k = POWERS[lying(L[i][1])]; g.position.set(s.x, s.y, s.z); g.children[0].material.map !== k.tex && (g.children[0].material.map = k.tex, g.children[0].material.needsUpdate = true); }); }
    for (const g of this.pool) g.children[0].position.y = 1.9 + Math.sin(t * 2.6 + g.position.x) * .25;
    for (const F of Battle.locals()) { const free = F.slots.indexOf(0); if (free < 0) continue; for (let i = 0; i < SPOTS.length; i++) { const s = SPOTS[i]; if (s.back > t || Math.abs(s.x - F.T.x) > 4.2 || Math.abs(s.z - F.T.z) > 4.2 || Math.abs(F.T.y - s.y) > 5) continue; const k = lying(i); F.slots[free] = k; if (!F.slots[F.sel]) F.sel = free; Net.cast('g', i); this.take(i); if (F.me) { Sound.chime(2); toast(POWERS[k].name); Hud.t = 0; } break; } }
  },
  take(i) { const s = SPOTS[i]; s.n++; s.back = now() + B$.pickupSeconds; this.t = 0; },
};

/* ---- the match ---- */
// ph: break (free fighting), flag, ready (short pause), stand (last car standing), end
const M = { n: 1, ph: 'break', t: B$.firstBreak, i: 0, f: null, d: null, c: '', s: {}, a: [], w: '', b: [] };
const Battle = {
  bots: new Map(), host: '', heard: -1e9, sent: 0, eid: 0, missiles: [], drums: [], clouds: [], patches: [], noTake: {}, stats: { wrecks: 0 },
  init() {
    globalThis.speechSynthesis?.getVoices(); this.pics = POWERS.map(p => { const i = new Image(); if (p) i.src = p.url; return i; });
    truck.fighter = Me; fresh(Me); truck.boost = B$.nitroStart; Pick.init(); const L = Net.tag(); Me.label = L; L.className = 'mine';
    const pole = new Builder().cyl(.09, .12, 6.4, 7, '#6b5140', { p: [0, 3.2, 0] }).box(.08, 1.7, 2.7, '#d8412f', { p: [0, 5.3, 1.4] }).box(.1, .5, .5, '#fff5e1', { p: [0, 5.3, 1.3] }); this.flag = new THREE.Group(); this.flag.add(new THREE.Mesh(pole.build(), propMat), new THREE.Mesh(pole.hull(), inkMat)); this.flag.children[1].name = 'ink'; this.flag.children[0].castShadow = true;
    const beam = c => { const m = new THREE.Mesh(G_WALL, flash(c, { opacity: .42, blending: THREE.AdditiveBlending, fog: false })); m.scale.set(2.6, 420, 2.6); m.frustumCulled = false; return m; }; this.beamF = beam('#ffb23e'); this.beamD = beam('#57e08a');
    this.zoneG = drape(B$.dropRadius, 36, 5); this.zone = new THREE.Mesh(this.zoneG, flash('#57e08a', { opacity: .4, polygonOffset: true, polygonOffsetFactor: -4 })); this.zone.frustumCulled = false;
    this.storm = new THREE.Mesh(G_WALL, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: uTime, r: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform float t, r; ${GLSL_NOISE} void main(){ float a = v.x * r * .09, n = vn(vec2(a - t * .9, v.y * 7. - t * .5)) * .6 + vn(vec2(a * 2.3 - t * 2., v.y * 15.)) * .4; gl_FragColor = vec4(mix(vec3(.72, .47, .26), vec3(.95, .76, .50), n), (.45 + n * .55) * (1. - smoothstep(.55, 1., v.y + n * .2))); }` })); this.storm.frustumCulled = false; this.storm.renderOrder = 4;
    for (const o of [this.flag, this.beamF, this.beamD, this.zone, this.storm]) { o.visible = false; scene.add(o); }
    this.patchG = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(drape(B$.mushRadius, 20, 2), flash('#4a2c18', { opacity: .8, polygonOffset: true, polygonOffsetFactor: -3 })); m.visible = false; m.frustumCulled = false; scene.add(m); this.patchG.push(m); }
    this.ghost = new THREE.MeshBasicMaterial({ color: '#cfc4ff', transparent: true, opacity: .26, depthWrite: false });
  },
  // --- who is who ---
  fighters() { const L = Net.friends(); for (const b of this.bots.values()) if (b.live) L.push(b); if (Me.live) L.push(Me); return L; },
  locals() { const L = []; if (Me.live && !Me.dead) L.push(Me); if (this.host === Me.id) for (const b of this.bots.values()) if (b.local && !b.dead) L.push(b); return L; },
  byId(id) { return id === Me.id ? Me : this.bots.get(id) || Net.players.get(id); },
  isHost() { return this.host === Me.id; },
  elect() {                                    // the longest present driver who is not paused
    let best = null; const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), L = Net.friends().filter(p => !p.paused && !p.hidden).map(p => [p.born, p.id]); if (Me.live && !document.hidden) L.push([Net.born, Me.id]); for (const q of L) if (!best || less(q, best)) best = q; if (!best) return;
    if (best[1] === Me.id && this.host !== Me.id && L.length > 1 && performance.now() - this.heard < 2600) return;   // the old host may just be slow
    if (this.host !== best[1]) { this.host = best[1]; const mine = this.isHost(); for (const b of this.bots.values()) { b.local = mine; b.buf.length = 0; b.alive = performance.now(); if (mine) { b.T.fly = b.T.y; b.T.vy = 0; b.fx = { ...VOID, ...b.fx }; if (b.dead) b.wake = now() + 5; } } }
  },
  bot(i) { const id = 'bot' + i; let b = this.bots.get(id); if (!b) { b = Net.blank(id); [b.name, b.kind, b.paint] = DRIVERS[i]; b.bot = i; b.met = true; b.mode = 'play'; b.label.firstChild.style.background = PAINTS[b.paint]; fresh(b); b.mind = { t: 0, stuck: 0, back: 0, goal: null, fire: 2 + Math.random() * 4 }; this.bots.set(id, b); } return b; },
  dropBot(b) { this.bots.delete(b.id); b.label.remove(); if (b.rig) dropRig(b.rig); if (b.bubble) scene.remove(b.bubble); if (M.c === b.id) this.freeFlag(b.T); },
  crew() {                                     // host: keep the island busy, but make room for people
    const people = Net.friends().length + 1, want = this.quiet ? 0 : clamp(B$.fillTo - people, 0, DRIVERS.length); if (M.ph === 'stand' && this.bots.size <= want) return;
    for (let i = DRIVERS.length - 1; i >= 0 && this.bots.size > want; i--) { const b = this.bots.get('bot' + i); if (b) this.dropBot(b); }
    for (let i = 0; i < DRIVERS.length && this.bots.size < want; i++) if (!this.bots.has('bot' + i)) { const b = this.bot(i); b.local = b.live = true; this.place(b); }
    M.b = [...this.bots.values()].map(b => b.bot);
  },
  // --- getting on the island ---
  spawnPoint(F) {                              // on a trail, some way from everyone else
    let best = null, bd = -1; const L = this.fighters().filter(o => o !== F && !o.dead); for (let i = 0; i < 14; i++) { const R = ROADS[Math.floor(Math.random() * ROADS.length)], j = Math.floor(Math.random() * (R.pts.length - 1)), p = R.pts[j], q = R.pts[j + 1]; if (inland(p.x, p.z) < 60) continue; const near = Math.min(400, ...L.map(o => Math.hypot(o.T.x - p.x, o.T.z - p.z))), goal = M.f && M.ph === 'flag' ? Math.hypot(M.f[0] - p.x, M.f[1] - p.z) : 400, d = Math.min(near, 160) - Math.abs(goal - 380) * .25; if (!best || d > bd) { bd = d; best = [p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z)]; } } return best || [0, 60, Math.PI];
  },
  place(F, at = this.spawnPoint(F)) {
    const [x, z, yaw] = at, T = F.T; if (F.me) { setTruck(x, z, yaw); cam.init = false; updateChunks(true); setTruck(x, z, yaw); rig.root.visible = true; } else Object.assign(T, { x, z, yaw, vx: 0, vz: 0, vy: 0, yawRate: 0, pitch: 0, roll: 0, flip: 0, barrel: 0, grounded: true, y: groundAt(x, z), fly: groundAt(x, z) });
    F.dead = false; F.fx.safe = now() + 2.5;
  },
  revive(F, at) { const keep = M.ph === 'stand' ? F.slots : [0, 0, 0]; fresh(F); F.slots = keep; F.T.boost = B$.nitroStart; if (M.ph === 'stand') { F.max = Math.round(F.max * (1 + B$.flagHealth * (M.s[F.id] || 0))); F.hp = F.max; } this.place(F, at); if (F.me) Hud.t = 0; },
  enter() { fresh(Me); truck.boost = B$.nitroStart; this.stats.wrecks = 0; Me.out = M.ph === 'stand' && performance.now() - this.heard < 4000; if (Me.out) { Me.dead = true; Me.deadAt = now() - 9; toast('Last Stand is running. You join the next match'); } else Me.fx.safe = now() + 3; },
  // --- the clock (host only) ---
  tell() { this.sent = performance.now(); Net.cast('m', { n: M.n, ph: M.ph, t: Math.round(M.t * 10) / 10, i: M.i, f: M.f, d: M.d, c: M.c, s: M.s, a: M.a, w: M.w, b: M.b }); },
  phase(ph, t) { const was = M.ph; M.ph = ph; M.t = t; if (ph === 'stand') { M.a = this.fighters().map(F => F.id); M.f = [CAMPS[0].X, CAMPS[0].Z]; M.d = null; } this.changed(was); this.tell(); },
  chooseFlag() {                               // somewhere about equally far from everyone, with the drop point across the map
    const all = ROADS.flatMap(R => R.pts).filter(p => inland(p.x, p.z) > 90 && Math.hypot(p.x, p.z) < HALF * .72), L = this.fighters(), any = () => all[Math.floor(Math.random() * all.length)]; let best = null, bs = 1e9; for (let i = 0; i < 40; i++) { const p = any(), D = L.map(F => Math.hypot(F.T.x - p.x, F.T.z - p.z)), s = Math.max(...D) - Math.min(...D) + Math.abs(D.reduce((a, b) => a + b, 0) / D.length - 420) * .6; if (s < bs) { bs = s; best = p; } }
    let d = null, ds = 1e9; for (let i = 0; i < 60; i++) { const p = any(), s = Math.abs(Math.hypot(p.x - best.x, p.z - best.z) - B$.carryDistance); if (s < ds) { ds = s; d = p; } } M.f = [Math.round(best.x), Math.round(best.z)]; M.d = [Math.round(d.x), Math.round(d.z)];
  },
  freeFlag(T) { const d = inland(T.x, T.z), k = d < 40 ? .8 : 1; this.noTake[M.c] = now() + 2.5; M.c = ''; M.f = [Math.round(T.x * k), Math.round(T.z * k)]; this.tell(); Hud.t = 0; },
  run(dt) {
    M.t -= dt; const L = this.fighters();
    if (M.ph === 'break') { if (!M.f && M.t <= B$.warning) { this.chooseFlag(); this.tell(); } if (M.t <= 0) this.phase('flag', B$.flagSeconds); }
    else if (M.ph === 'flag') {
      const C = M.c && this.byId(M.c); if (M.c && (!C || C.dead || C.paused || !C.live)) this.freeFlag(C ? C.T : { x: M.f[0], z: M.f[1] });
      else if (C) { M.f = [Math.round(C.T.x), Math.round(C.T.z)]; if (Math.hypot(C.T.x - M.d[0], C.T.z - M.d[1]) < B$.dropRadius) { M.s[C.id] = (M.s[C.id] || 0) + 1; M.w = C.id; this.next(); return; } }
      else for (const F of L) if (!F.dead && !F.paused && Math.hypot(F.T.x - M.f[0], F.T.z - M.f[1]) < 6 && !(this.noTake[F.id] > now())) { M.c = F.id; this.tell(); Hud.t = 0; break; }
      if (M.t <= 0 && !M.c) { M.w = ''; this.next(); } else if (M.t < -45) { M.w = ''; this.next(); }
    } else if (M.ph === 'ready') { if (M.t <= 0) this.phase('stand', B$.standSeconds); }
    else if (M.ph === 'stand') {
      const was = M.a.length; M.a = M.a.filter(id => { const F = this.byId(id); if (!F || !F.live && !F.paused) return false; if (F.paused) { F.idle = (F.idle || 0) + dt; return F.idle < 8; } F.idle = 0; return !F.dead || M.t > B$.standSeconds - 2; });
      if (M.a.length && M.a.every(isBot)) M.t = Math.min(M.t, 25); if (M.a.length <= 1) { M.w = M.a[0] || this.lastOut || ''; this.phase('end', B$.endSeconds); } else if (M.a.length !== was) this.tell();
    } else if (M.t <= 0) { M.n++; M.i = 0; M.s = {}; M.a = []; M.w = ''; M.f = M.d = null; M.c = ''; this.phase('break', B$.breakSeconds); }
    this.crew(); if (performance.now() - this.sent > 1000) this.tell();
  },
  next() { M.c = ''; M.i++; M.f = M.d = null; if (M.i >= B$.flags) this.phase('ready', B$.readySeconds); else this.phase('break', B$.breakSeconds); },
  changed(was) {                               // runs in every browser when the match moves on
    Hud.t = 0; const w = M.w && this.byId(M.w), name = M.w === Me.id ? 'You' : w ? w.name : '', playing = game.mode === 'play';
    if (was === 'flag' && (M.ph === 'break' || M.ph === 'ready')) { if (M.w) { notice(`${name} captured the flag`, '#57e08a'); if (M.w === Me.id && playing) { Stunts.add('Flag captured', 500, 1); truck.boost = 1; Me.hp = Math.min(Me.max, Me.hp + Me.max * .25); } if (w && w.local && !w.me) { w.T.boost = 1; w.hp = Math.min(w.max, w.hp + w.max * .25); } Sound.chime(5); } else notice('Nobody captured the flag', '#9a8f8a'); }
    if (M.ph === 'flag') { Sound.chime(4); if (playing) toast('The flag is up. Go and get it'); }
    if (M.ph === 'ready' && playing) toast('Last Stand is next. No respawns');
    if (M.ph === 'stand') { this.clear(); const mine = [...this.bots.values()].filter(b => b.local); if (Me.live) mine.push(Me); for (const F of mine) { const i = M.a.indexOf(F.id); if (i < 0) continue; const a = i / M.a.length * TAU, r = 130, x = M.f[0] + Math.sin(a) * r, z = M.f[1] + Math.cos(a) * r; this.revive(F, [x, z, a + Math.PI]); } if (playing) toast('Last car standing wins'); Sound.chime(5); }
    if (M.ph === 'end') { if (M.w === Me.id && playing) { Stunts.add('Last car standing', 1000, 1); Sound.chime(5); } }
    if (was === 'end' && M.ph === 'break') { for (const F of [Me, ...this.bots.values()]) if (F.local && (F !== Me || Me.live)) { if (F.dead || F.out) this.revive(F); else { F.max = B$.health[F.kind]; F.hp = F.max; } F.out = false; } }
  },
  clear() { this.missiles.length = this.drums.length = this.clouds.length = this.patches.length = 0; for (const o of this.bits || []) scene.remove(o); this.bits = []; },
  radius() { return M.ph === 'stand' ? B$.stormStart * clamp(M.t / B$.standSeconds, 0, 1) : 0; },

  // --- damage. Only ever applied by the browser that owns the car ---
  hurt(F, dmg, by, k, drop) {
    if (!F.local || F.dead || F.paused || !F.live || on(F, 'safe') || M.ph === 'end') return; if (k !== 'ram' && k !== 'storm' && on(F, 'shield')) return;
    F.hp -= dmg; if (by) F.lastBy = by; if (k !== 'storm') { const e = [F.id, by || '', k, Math.round(dmg), drop ? 1 : 0]; Net.cast('h', e); this.onHit(...e); } else if (F.me) Hud.hit = 1; if (F.hp <= 0) this.wreck(F, by || F.lastBy || '');
  },
  onHit(v, by, k, dmg, drop) {
    const V = this.byId(v), A = this.byId(by); if (!V) return; if (v === Me.id) { Hud.hit = 1; if (k !== 'ram') cam.shake = Math.max(cam.shake, .4); }
    if (by === Me.id && v !== Me.id && game.mode === 'play' && k !== 'ram') Stunts.add(k === 'dodge' ? '' : `Hit ${V.name}`, 20 + dmg * 2, .5); if (A && A.local && k !== 'dodge') nitro(A, k === 'ram' ? .12 : .2); if (drop && this.isHost() && M.c === v) this.freeFlag(V.T);
  },
  dodged(F) { nitro(F, .35); if (F.me) { Stunts.add('Dodged', 80, 1); toast('Dodged'); } },
  wreck(F, by) { F.hp = 0; F.dead = true; F.deadAt = now(); F.wake = now() + B$.respawnSeconds; F.slots = [0, 0, 0]; F.fx = { ...VOID }; if (M.ph === 'stand') F.out = true; Net.cast('k', [F.id, by]); this.onWreck(F.id, by); },
  onWreck(v, by) {
    const V = this.byId(v), A = by && by !== v && this.byId(by); if (!V) return; V.dead = true; if (M.ph === 'stand') this.lastOut = v; Fx.boom(V.T.x, V.T.y, V.T.z, 7); const nm = F => F === Me ? 'You' : F.name; notice(A ? `${nm(A)} wrecked ${V === Me ? 'you' : V.name}` : `${nm(V)} ${V === Me ? 'are' : 'is'} wrecked`, V === Me ? '#d8412f' : PAINTS[(A || V).paint]);
    if (A === Me && game.mode === 'play') { this.stats.wrecks++; Stunts.add(`Wrecked ${V.name}`, 150, 1); } if (A && A.local) nitro(A, .4); if (V.rig) V.rig.root.visible = false; if (V === Me) { keys.clear(); held.clear(); truck.vx = truck.vz = truck.speed = truck.vF = 0; if (BigMap.open) BigMap.show(false); } if (this.isHost() && M.c === v) this.freeFlag(V.T); Hud.t = 0;
  },
  fling(F, dx, dz, v, up) { const T = F.T; T.vx += dx * v; T.vz += dz * v; T.vy = Math.max(T.vy || 0, up); T.fly = Math.max(T.fly, T.y) + .2; T.grounded = false; if (F.me) cam.shake = Math.max(cam.shake, .35); },
  blast(x, z, R, dmg, by, skip, y = groundAt(x, z)) {   // everything breaks, cars in range fly
    Fx.boom(x, y, z, R); const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = loaded.get(ckey(cx + i, cz + j)); if (c) for (const s of [...c.solids]) { const d = Math.hypot(s.x - x, s.z - z); if (s.it && d < R * .75 + Math.min(s.r, 3) && s.t < 12) Smash.burst(s, (s.x - x) / (d || 1), (s.z - z) / (d || 1), 14); } }
    for (const F of this.locals()) { if (F.id === by || F.id === skip) continue; const dx = F.T.x - x, dz = F.T.z - z, d = Math.hypot(dx, dz) || .1; if (d > R + 1) continue; if (!on(F, 'shield') && !on(F, 'safe')) this.fling(F, dx / d, dz / d, 9 * (1 - d / R * .5), 6); this.hurt(F, dmg * (1 - .5 * clamp(d / R, 0, 1)), by, 'blast', true); }
  },
  // --- using a power ---
  aim(F, dir, range, wide) { let best = null, bd = 1e9; const T = F.T, h = T.yaw + (dir < 0 ? Math.PI : 0); for (const O of this.fighters()) { if (O === F || O.dead || O.paused || on(O, 'invis') || on(O, 'safe')) continue; const dx = O.T.x - T.x, dz = O.T.z - T.z, d = Math.hypot(dx, dz), a = Math.abs(wrapPi(Math.atan2(dx, dz) - h)); if (d > range || a > wide) continue; const s = d * (1 + a * 1.6); if (s < bd) { bd = s; best = O; } } return best; },
  cycle(F, d) { for (let i = 1; i < 3; i++) { const j = (F.sel + d * i + 6) % 3; if (F.slots[j]) { F.sel = j; if (F.me) { Sound.blip('square', 500, 700, .05, .08); Hud.t = 0; } return; } } },
  use(F, dir) {
    const k = F.slots[F.sel], t = now(), T = F.T, no = s => { if (F.me) { toast(s); Sound.blip('square', 160, 110, .12, .12); } }; if (F.dead || M.ph === 'end') return; if (!k) return no('No power-up loaded'); if (on(F, 'jam')) return no('Lights out! Nothing works'); if (F.cool > t) return no('Still cooling down'); if (k === GHOST && M.c === F.id) return no('You can’t hide with the flag');
    F.slots[F.sel] = 0; F.cool = t + B$.cooldown; F.fx.invis = 0; this.cycle(F, 1); const O = k === MISSILE ? this.aim(F, dir, 260, 1.1) : k === HOOK ? this.aim(F, dir, B$.hookRange, .8) : null;
    const q = v => Math.round(v * 100) / 100, e = { k, f: F.id, e: ++this.eid % 1e6, x: q(T.x), z: q(T.z), y: q(T.y), w: q(wrapPi(T.yaw)), v: q(T.vF || 0), t: O ? O.id : '', d: dir, l: Math.random() < .35 ? 0 : 1 }; Net.cast('a', e); this.perform(e, F); if (F.me) Hud.t = 0;
  },
  perform(e, F) {
    const near = clamp(1 - Math.hypot(e.x - truck.x, e.z - truck.z) / 190, 0, 1), dx = Math.sin(e.w) * e.d, dz = Math.cos(e.w) * e.d, t = now();
    if (!e.r) { const line = e.l ? CAST[F.kind][3][e.k - 1] : POWERS[e.k].name; if (near > 0) { Fx.badge(F, e.k); F.line = line; F.lineTo = t + 2.6; F.shownTo = t + 1.5; } Voice.say(line, F.kind, F.me ? 1 : near, F.me); Sound.blip('triangle', 330, 880, .16, .16 * near); }
    const others = r => this.locals().filter(G => G !== F && Math.hypot(G.T.x - e.x, G.T.z - e.z) < r);
    if (e.k === GHOST) { if (F.local) F.fx.invis = t + B$.ghostSeconds; for (const m of this.missiles) if (m.to === F.id) m.to = ''; for (let i = 0; i < 12; i++) Dust.puff(e.x, e.y + 1, e.z, (Math.random() - .5) * 9, 3, (Math.random() - .5) * 9, 1.6, [.8, .76, .95]); }
    else if (e.k === PUSH) { Fx.ring(e.x, e.y, e.z, B$.pushTo, '#8fd0ff', .8); this.dome(e, '#8fd0ff', B$.pushRadius); Sound.blip('sine', 60, 320, .4, .5 * near); for (const G of others(B$.pushRadius)) { if (on(G, 'safe')) continue; const x = G.T.x - e.x, z = G.T.z - e.z, d = Math.hypot(x, z) || 1, air = .85, v = Math.min(46, (B$.pushTo - d) / air) * .62, n = G.T.vx * x / d + G.T.vz * z / d; this.fling(G, x / d, z / d, v - Math.min(n, 0), CONFIG.truck.gravity * air / 2); G.fx.slow = t + air + B$.pushSlow; this.hurt(G, 6, F.id, 'push', true); } }
    else if (e.k === FIX) { if (F.local) { F.hp = Math.min(F.max, F.hp + F.max * .4); F.fx.slow = F.fx.jam = F.fx.mush = 0; F.clean = t + 1; } for (let i = 0; i < 16; i++) { const a = Math.random() * TAU; Dust.emit(e.x + Math.sin(a) * 2, e.y + .5, e.z + Math.cos(a) * 2, 0, 4 + Math.random() * 3, 0, { life: 1, size: .35, grow: .1, alpha: 1, gravity: 0, drag: .6, color: [.35, .9, .5] }); } }
    else if (e.k === MUSH) F.lay = t + B$.mushSeconds;
    else if (e.k === MISSILE) { const g = this.model('rocket'); this.missiles.push({ x: e.x + dx * 3, z: e.z + dz * 3, y: e.y + 1.4, yaw: e.w + (e.d < 0 ? Math.PI : 0), by: F.id, to: e.t, life: 5.5, v: Math.max(38, Math.abs(e.v) + 14), g }); Sound.blip('sawtooth', 900, 120, .5, .16 * near); }
    else if (e.k === DRUM) { const s = e.d > 0 ? Math.max(0, e.v) + 24 : -3; this.drums.push({ id: F.id + ':' + e.e, by: F.id, x: e.x + dx * 3, y: e.y + 1.5, z: e.z + dz * 3, vx: Math.sin(e.w) * s, vz: Math.cos(e.w) * s, vy: e.d > 0 ? 9 : 2, age: 0, spin: 0, g: this.model('drum') }); }
    else if (e.k === HOOK) {
      const O = e.t && this.byId(e.t), end = () => O && !O.dead ? O.T : { x: e.x + dx * 45, y: e.y, z: e.z + dz * 45 }; Fx.add(new THREE.Mesh(G_LINE, flash('#3a3036')), .75, (m, k) => { const a = F.T, b = end(), q = Math.min(1, k * 5); m.position.set(a.x, a.y + 1.4, a.z); tmpP.set(b.x, b.y + 1, b.z); m.lookAt(tmpP); m.scale.set(1, 1, Math.max(.1, m.position.distanceTo(tmpP) * q)); }); Sound.blip('square', 240, 1200, .18, .14 * near);
      if (O && O.local && !O.dead && !on(O, 'safe')) { if (on(O, 'shield') && !e.r) { this.reflect(O, F, HOOK); return; } const x = F.T.x - O.T.x, z = F.T.z - O.T.z, d = Math.hypot(x, z) || 1; if (d < B$.hookRange * 1.5) { const v = Math.min(40, d / .8); O.T.vx *= .2; O.T.vz *= .2; this.fling(O, x / d, z / d, v, 7.5); O.T.bumpCool = t + 1.2; this.hurt(O, 8, F.id, 'hook', true); } }
    } else if (e.k === SHIELD) { if (F.local) F.fx.shield = t + B$.shieldSeconds; }
    else if (e.k === JAM) { Fx.ring(e.x, e.y, e.z, B$.jamRadius, '#ffe14a', .7); this.dome(e, '#ffe14a', B$.jamRadius); Sound.blip('sawtooth', 1400, 60, .5, .2 * near); for (const G of others(B$.jamRadius)) { if (on(G, 'safe') || on(G, 'shield')) continue; G.fx.jam = t + B$.jamSeconds; if (G.me) toast('Lights out!'); this.hurt(G, 0, F.id, 'jam'); } }
    else if (e.k === CLOUD) this.clouds.push({ x: e.x + dx * (e.d > 0 ? 26 : 12), z: e.z + dz * (e.d > 0 ? 26 : 12), by: F.id, to: t + B$.cloudSeconds, c: 0 });
  },
  reflect(O, F, k) { const T = O.T, e = { k, f: O.id, e: ++this.eid % 1e6, x: T.x, z: T.z, y: T.y, w: wrapPi(Math.atan2(F.T.x - T.x, F.T.z - T.z)), v: 0, t: F.id, d: 1, l: 0, r: 1 }; Net.cast('a', e); this.perform(e, O); if (O.me) { Stunts.add('Sent it back', 80, 1); toast('No, you!'); } },
  dome(e, c, R) { Fx.add(new THREE.Mesh(G_BALL, flash(c)), .5, (m, k) => { m.position.set(e.x, e.y, e.z); m.scale.setScalar(Math.max(.1, R * (1 - (1 - k) ** 2))); m.scale.y *= .5; m.material.opacity = .34 * (1 - k); }); },
  model(n) {
    const b = this.geo ||= {}, q = b[n] ||= (() => { const m = new Builder(), S = [Math.PI / 2, 0, 0]; if (n === 'rocket') { m.cyl(.3, .3, 1.7, 8, '#fff5e1', { r: S }).cyl(.02, .3, .7, 8, '#d8412f', { r: S, p: [0, 0, 1.2] }).box(1.3, .06, .5, '#d8412f', { p: [0, 0, -.7] }).box(.06, 1.3, .5, '#d8412f', { p: [0, 0, -.7] }); } else m.cyl(.62, .62, 1.5, 12, '#d8412f', {}).cyl(.65, .65, .16, 12, '#3a3036', { p: [0, .4, 0] }).cyl(.65, .65, .16, 12, '#3a3036', { p: [0, -.4, 0] }); return [m.build(), m.hull()]; })();
    const g = new THREE.Group(); g.add(new THREE.Mesh(q[0], propMat), new THREE.Mesh(q[1], inkMat)); g.children[0].castShadow = true; g.scale.setScalar(n === 'rocket' ? 1.35 : 1.15); scene.add(g); (this.bits ||= []).push(g); return g;
  },
  gone(o) { scene.remove(o.g); this.bits = this.bits.filter(g => g !== o.g); },
  // --- everything in flight ---
  update(dt) {
    const t = now(); if (this.isHost()) this.run(dt); else M.t -= dt;
    for (const b of this.bots.values()) if (b.local && this.isHost()) Bot.step(b, dt);
    const flying = this.missiles; this.missiles = [];   // one that is sent back joins the new list
    const still = flying.filter(m => {
      const O = m.to && this.byId(m.to); if (O && (O.dead || on(O, 'invis'))) m.to = ''; m.life -= dt; m.v = Math.min(m.v + 45 * dt, B$.missileSpeed); let d = 1e9;
      if (O && m.to) { const dx = O.T.x - m.x, dz = O.T.z - m.z; d = Math.hypot(dx, dz); m.yaw += clamp(wrapPi(Math.atan2(dx, dz) - m.yaw), -B$.missileTurn * dt, B$.missileTurn * dt); m.y += (O.T.y + 1.2 - m.y) * damp(d < 25 ? 7 : 2, dt); m.d = d; }
      m.x += Math.sin(m.yaw) * m.v * dt; m.z += Math.cos(m.yaw) * m.v * dt; m.y = Math.max(m.y, groundAt(m.x, m.z) + .9); m.g.position.set(m.x, m.y, m.z); m.g.rotation.y = m.yaw; if (Math.random() < dt * 45) Dust.puff(m.x, m.y, m.z, 0, .5, 0, .75, [.75, .7, .68]);
      if (d < 3.4) {
        if (O.local) { const T = O.T; if (T.boosting && t - (T.boostAt ?? -9) < B$.dodgeWindow) { m.to = ''; m.skip = O.id; m.life = Math.min(m.life, .3); m.v = B$.missileSpeed; this.dodged(O); return true; } if (on(O, 'shield')) { this.gone(m); const F = this.byId(m.by); Fx.ring(m.x, m.y, m.z, 5, '#6fe3e6', .4); if (F) this.reflect(O, F, MISSILE); return false; } }
        this.gone(m); this.blast(O.T.x, O.T.z, B$.missileRadius, B$.missileDamage, m.by, '', O.T.y); return false;
      }
      if (m.life <= 0) { this.gone(m); this.blast(m.x, m.z, B$.missileRadius, B$.missileDamage, m.by, m.skip, m.y); return false; } return true;
    });
    this.missiles.unshift(...still);
    for (const q of [...this.drums]) {
      q.age += dt; const g = groundAt(q.x, q.z) + .75; q.vy -= 19 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < g) { q.y = g; q.vy = Math.abs(q.vy) * .3; const k = Math.exp(-7 * dt - .12); q.vx *= k; q.vz *= k; } q.g.position.set(q.x, q.y, q.z); q.g.rotation.set(q.age * 2 * Math.min(1, Math.hypot(q.vx, q.vz) / 4), 0, 0); q.g.scale.setScalar(1.15 + (Math.sin(t * 9) > .6 ? .1 : 0));
      if (q.age > B$.drumSeconds) { this.popDrum(q.id); continue; } if (q.age < .6) continue; for (const F of this.locals()) if ((F.id !== q.by || q.age > 2) && !on(F, 'safe') && Math.hypot(F.T.x - q.x, F.T.z - q.z) < 3.6 && Math.abs(F.T.y - q.y) < 4) { Net.cast('b', q.id); this.popDrum(q.id, F.id === q.by); break; }
    }
    // mushy sand
    for (const F of this.fighters()) if (F.lay > t && !F.dead) { const p = F.lastPatch, T = F.T; if (!p || t - p.at > 1 || Math.hypot(p.x - T.x, p.z - T.z) > B$.mushRadius * .8) { F.lastPatch = { x: T.x, z: T.z, at: t, to: t + B$.mushSeconds, by: F.id }; this.patches.push(F.lastPatch); if (this.patches.length > this.patchG.length) this.patches.shift(); } }
    this.patches = this.patches.filter(p => p.to > t); this.patchG.forEach((m, i) => { const p = this.patches[i]; m.visible = !!p; if (!p) { m.p = null; return; } if (m.p !== p) { m.p = p; m.geometry.shape(p.x, p.z, .16); m.position.set(p.x, 0, p.z); } m.material.opacity = .78 * smooth(0, 1, p.to - t); if (Math.random() < dt * 1.5) Dust.puff(p.x + (Math.random() - .5) * 6, groundAt(p.x, p.z) + .1, p.z + (Math.random() - .5) * 6, 0, 1.4, 0, .5, [.4, .26, .16]); });
    // clouds
    this.clouds = this.clouds.filter(c => c.to > t); for (const c of this.clouds) { if (Math.hypot(c.x - truck.x, c.z - truck.z) > 260) continue; c.c += dt * 60; const y = groundAt(c.x, c.z); for (; c.c > 1; c.c--) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * B$.cloudRadius; Dust.emit(c.x + Math.sin(a) * r, y + 1 + Math.random() * 5, c.z + Math.cos(a) * r, Math.cos(a) * 3, .5, -Math.sin(a) * 3, { life: 1.6, size: 6, grow: 4, alpha: .75, gravity: 0, drag: .4, color: [.86, .68, .45] }); } }
    const R = this.radius();
    for (const F of this.fighters()) {
      const T = F.T; F.inMush = !F.dead && !(F.clean > t) && this.patches.some(p => p.by !== F.id && Math.abs(p.x - T.x) < B$.mushRadius && Math.hypot(p.x - T.x, p.z - T.z) < B$.mushRadius); F.blind = this.clouds.some(c => c.by !== F.id && Math.hypot(c.x - T.x, c.z - T.z) < B$.cloudRadius + 1);
      if (F.local && !F.dead) { if (M.c === F.id) F.fx.invis = 0; if (M.ph === 'stand' && Math.hypot(T.x - M.f[0], T.z - M.f[1]) > R) this.hurt(F, B$.stormDamage * dt, '', 'storm'); }
      this.dress(F, dt);
    }
    if (Me.dead && !Me.out && t > Me.wake && M.ph !== 'end') this.revive(Me); for (const b of this.bots.values()) if (b.local && b.dead && !b.out && t > b.wake) this.revive(b);
    if (Me.dead && (Me.out || M.ph === 'end')) this.watch(dt); Pick.update(dt); Fx.update(dt); this.scenery(dt); Hud.update(dt);
  },
  popDrum(id, own) { const i = this.drums.findIndex(q => q.id === id); if (i < 0) return; const q = this.drums[i]; this.drums.splice(i, 1); this.gone(q); this.blast(q.x, q.z, B$.missileRadius, B$.drumDamage, own ? '' : q.by, '', q.y - .7); },
  watch(dt) {                                  // out of the Last Stand: ride along with someone still in it
    if (now() - Me.deadAt < 3) return; let S = this.watching && this.byId(this.watching); if (!S || S.dead || !S.live) { S = this.fighters().find(F => F !== Me && !F.dead && !F.paused); this.watching = S?.id; if (S) { truck.x = S.T.x; truck.z = S.T.z; cam.init = false; updateChunks(true); } } if (!S) return; const T = S.T; for (const k of ['x', 'y', 'z', 'yaw', 'vx', 'vz', 'vF', 'speed']) truck[k] = T[k]; truck.slip = 0; truck.boosting = false;
  },
  dress(F, dt) {                               // shield bubble, sparks, see-through body
    const T = F.T, t = now(), sh = on(F, 'shield') || on(F, 'safe'); if (sh && !F.bubble) { F.bubble = new THREE.Mesh(G_BALL, flash('#6fe3e6', { opacity: .3 })); scene.add(F.bubble); } if (F.bubble) { F.bubble.visible = sh && !F.dead; F.bubble.position.set(T.x, T.y + 1.1, T.z); F.bubble.scale.setScalar(2.2 + F.V.wb * .75 + Math.sin(t * 8) * .08); F.bubble.material.color.set(on(F, 'shield') ? '#6fe3e6' : '#fff5e1'); F.bubble.material.opacity = on(F, 'shield') ? .34 : .16; }
    if (F.dead) return; if (on(F, 'jam') && Math.random() < dt * 40) Dust.emit(T.x + (Math.random() - .5) * 3, T.y + 1 + Math.random() * 1.5, T.z + (Math.random() - .5) * 3, 0, 3, 0, { life: .35, size: .3, grow: 0, alpha: 1, gravity: 0, drag: 0, color: [1, .9, .3] }); if ((on(F, 'slow') || F.inMush) && Math.random() < dt * 25) Dust.puff(T.x, T.y + .3, T.z, (Math.random() - .5) * 4, 1, (Math.random() - .5) * 4, 1, F.inMush ? [.42, .28, .17] : DUST);
    if (F.hp < F.max * .35 && Math.random() < dt * 14) Dust.puff(T.x + Math.sin(T.yaw) * 1.3, T.y + 1.3, T.z + Math.cos(T.yaw) * 1.3, 0, 3, 0, .9, [.25, .22, .22]);
    if (F.me) { const g = on(F, 'invis'); if (g !== !!rig.faded) { rig.faded = g; rig.root.traverse(o => { if (!o.isMesh) return; if (g) { o.solid = o.material; o.material = this.ghost; o.castShadow = false; } else if (o.solid) { o.material = o.solid; o.castShadow = o.name !== 'ink'; } }); } }
  },
  scenery(dt) {
    const show = M.ph === 'flag' || M.ph === 'break', C = M.c && this.byId(M.c), F = show && M.f; this.flag.visible = this.beamF.visible = !!F && (M.ph === 'flag' || M.t < B$.warning); if (F) { const x = C ? C.T.x : M.f[0], z = C ? C.T.z : M.f[1], y = C ? C.T.y + 1.3 : groundAt(x, z); this.flag.position.set(x, y, z); this.flag.rotation.y = C ? C.T.yaw + Math.PI / 2 * 0 + Math.PI : now(); this.flag.scale.setScalar(C ? .62 : 1.15); this.beamF.visible = this.beamF.visible && C !== Me; this.beamF.position.set(x, y + 205, z); this.beamF.material.opacity = M.ph === 'flag' ? .42 : .2 + .15 * Math.sin(now() * 5); }
    const D = M.ph === 'flag' && M.d; this.zone.visible = this.beamD.visible = !!D; if (D) { if (this.zoneAt !== M.d.join()) { this.zoneAt = M.d.join(); this.zoneG.shape(M.d[0], M.d[1], .2); } this.zone.position.set(M.d[0], 0, M.d[1]); this.zone.material.opacity = .32 + .12 * Math.sin(now() * 4); this.beamD.position.set(M.d[0], groundAt(...M.d) + 205, M.d[1]); }
    const R = this.radius(); this.storm.visible = M.ph === 'stand'; if (R) { this.storm.position.set(M.f[0], 24, M.f[1]); this.storm.scale.set(R, 60, R); this.storm.material.uniforms.r.value = R; }
  },
  // --- messages ---
  pack(F) { let b = 0; EFFECTS.forEach((k, i) => { if (on(F, k)) b |= 1 << i; }); if (F.dead) b |= 64; return [Math.round(Math.max(0, F.hp) / B$.health[F.kind] * 100), b, F.slots[0] + F.slots[1] * 11 + F.slots[2] * 121 + F.sel * 1331]; },
  unpack(p, hp, bits, s) {
    hp = num(hp, 0, 400); bits = num(bits, 0, 127); s = num(s, 0, 3992); if (hp === null || bits === null || s === null) return; const t = now(); p.max = Math.max(B$.health[p.kind], hp / 100 * B$.health[p.kind]); p.hp = hp / 100 * B$.health[p.kind]; EFFECTS.forEach((k, i) => { p.fx[k] = bits >> i & 1 ? t + .6 : 0; }); p.dead = !!(bits & 64); s |= 0; p.slots = [s % 11, Math.floor(s / 11) % 11, Math.floor(s / 121) % 11]; p.sel = Math.min(2, Math.floor(s / 1331));
  },
  onBots(p, L, time, direct) { if (p.id !== this.host || this.isHost() || !Array.isArray(L)) return; for (const d of L.slice(0, DRIVERS.length)) { if (!Array.isArray(d) || !DRIVERS[d[0]]) continue; const b = this.bot(d[0]); b.local = false; b.alive = performance.now(); Net.onState(b, [time, ...d.slice(1)], direct); } },
  onEvent(p, kind, d) {
    const speaks = id => id === p.id || (isBot(id) && p.id === this.host);
    if (kind === 'm') { this.onMatch(p, d); return; } if (kind === 'g') { if (Number.isInteger(d) && SPOTS[d]) Pick.take(d); return; } if (kind === 'b') { if (typeof d === 'string') this.popDrum(d); return; }
    if (kind === 'a') { if (!d || !speaks(d.f) || !POWERS[d.k]) return; const F = this.byId(d.f), R = HALF * 2, e = { k: d.k, f: d.f, e: num(d.e, 0, 1e6), x: num(d.x, -R, R), y: num(d.y, -50, 200), z: num(d.z, -R, R), w: num(d.w, -7, 7), v: num(d.v, -90, 90), d: d.d === -1 ? -1 : 1, l: d.l ? 1 : 0, r: d.r ? 1 : 0, t: typeof d.t === 'string' ? d.t.slice(0, 16) : '' }; if (F && !Object.values(e).includes(null) && game.mode === 'play') this.perform(e, F); return; }
    if (!Array.isArray(d) || !speaks(d[0])) return; const by = typeof d[1] === 'string' ? d[1] : ''; if (kind === 'k') this.onWreck(d[0], by); else if (kind === 'h') this.onHit(d[0], by, typeof d[2] === 'string' ? d[2] : '', num(d[3], 0, 200) ?? 0, !!d[4]);
  },
  onMatch(p, d) {
    if (!d || typeof d !== 'object' || (Me.live && this.isHost() && (Net.born < p.born || (Net.born === p.born && Net.id < p.id)))) return; const P = ['break', 'flag', 'ready', 'stand', 'end'], pt = v => Array.isArray(v) && num(v[0], -HALF, HALF) !== null && num(v[1], -HALF, HALF) !== null ? [num(v[0], -HALF, HALF), num(v[1], -HALF, HALF)] : null, ids = v => Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 30) : [], t = num(d.t, -60, 600); if (!P.includes(d.ph) || t === null) return; const f = pt(d.f); if ((d.ph === 'flag' || d.ph === 'stand') && !f || d.ph === 'flag' && !pt(d.d)) return;
    this.heard = performance.now(); const was = M.ph, wasC = M.c, s = {}; if (d.s && typeof d.s === 'object') for (const [k, v] of Object.entries(d.s).slice(0, 30)) s[k] = num(v, 0, 99) | 0; Object.assign(M, { n: num(d.n, 0, 1e6) | 0, ph: d.ph, t: Math.abs(M.t - t) > .7 || was !== d.ph ? t : M.t, i: num(d.i, 0, 50) | 0, f, d: pt(d.d), c: typeof d.c === 'string' ? d.c : '', s, a: ids(d.a), w: typeof d.w === 'string' ? d.w : '' });
    const keep = Array.isArray(d.b) ? d.b : []; if (!this.isHost()) for (const b of [...this.bots.values()]) if (!keep.includes(b.bot)) this.dropBot(b); if (was !== M.ph) this.changed(was); if (wasC !== M.c) Hud.t = 0;
  },
  canTravel() { if (M.ph === 'break' && M.t > B$.warning && !Me.dead) return true; toast('You can only jump around between flags'); return false; },
  // --- maps ---
  chart(c, X, Y, k, big) {
    const s = big ? 1.5 : 1; if (!big) for (const p of SPOTS) if (p.back <= now()) { c.beginPath(); c.arc(X(p.x), Y(p.z), 3.4, 0, TAU); c.fillStyle = '#6a4fc4'; c.fill(); }
    if (M.ph === 'stand') { c.beginPath(); c.arc(X(M.f[0]), Y(M.f[1]), Math.max(1, this.radius() * k), 0, TAU); c.lineWidth = 5; c.strokeStyle = '#d8412f'; c.stroke(); }
    const S = c.canvas.width, dot = (x, z, col, d) => { let px = X(x), py = Y(z); const m = Math.max(Math.abs(px - S / 2), Math.abs(py - S / 2)) / (S / 2 - 20); if (m > 1) { px = S / 2 + (px - S / 2) / m; py = S / 2 + (py - S / 2) / m; } ring(c, px, py, col, 17 * s); c.beginPath(); c.arc(px, py, 13 * s, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = '#2c2430'; c.stroke(); c.save(); c.translate(px - 9 * s, py - 9 * s); c.scale(.75 * s, .75 * s); c.fillStyle = '#2c2430'; c.fill(new Path2D(d)); c.restore(); };
    if (M.ph === 'flag') dot(M.d[0], M.d[1], '#57e08a', 'M12 21L3 10h5V3h8v7h5z'); if (this.flag.visible) dot(this.flag.position.x, this.flag.position.z, '#ffb23e', FLAG_D);
  },
};
const FLAG_D = 'M5 2h2.500v1h12l-3 4.500 3 4.500h-12v10H5z';

/* ---- contact between cars. Each browser works out its own side of the hit ---- */
function ram(F) {
  const T = F.T, C = F.V, mine = F.me; if (game.mode !== 'play' || !CONFIG.net.bump || F.dead) return;
  for (const p of Battle.fighters()) {
    if (p === F || p.dead || p.paused) continue; const O = p.T, ax = O.x - T.x, az = O.z - T.z; if (Math.abs(ax) > 12 || Math.abs(az) > 12 || Math.abs(O.y - T.y) > 2) { if (p.shave) p.shave = 0; continue; }
    const V = p.V, reach = C.rad + V.rad; let touch = false; for (const o of C.hull) for (const q of V.hull) {
      const dx = T.x + Math.sin(T.yaw) * o - O.x - Math.sin(O.yaw) * q, dz = T.z + Math.cos(T.yaw) * o - O.z - Math.cos(O.yaw) * q, dist = Math.hypot(dx, dz) || .01, pen = reach - dist; if (pen <= 0) continue; touch = true;
      const nx = dx / dist, nz = dz / dist, vn = -((T.vx - O.vx) * nx + (T.vz - O.vz) * nz); T.x += nx * pen * .12; T.z += nz * pen * .12; if (vn <= 0 || T.bumpCool > now()) continue;
      const a = -(T.vx * nx + T.vz * nz), b = O.vx * nx + O.vz * nz, hitter = a > b, k = vn * CONFIG.net.bump * (hitter ? .6 : 1.15) * 2 * V.weight / (V.weight + C.weight); T.vx += nx * k; T.vz += nz * k;
      if (vn > 2.5) {
        T.bumpCool = now() + .35; T.heaveV = (T.heaveV || 0) + 1; T.yawRate += clamp((nx * Math.cos(T.yaw) - nz * Math.sin(T.yaw)) * o * vn * .07, -2.4, 2.4); if (vn > 9 && !hitter) { T.vy = Math.max(T.vy, Math.min(vn * .32, 6)); T.fly += .15; }
        const near = mine ? 1 : clamp(1 - Math.hypot(T.x - truck.x, T.z - truck.z) / 120, 0, 1); if (mine) { cam.shake = Math.max(cam.shake, clamp(vn * .03, .08, .6)); if (hitter) Stunts.bump(p, vn); } if (near && (mine || !p.me)) { Sound.crash(clamp(vn / 9, .3, 2), null, near); for (let i = 0; i < Math.min(14, vn); i++) Smash.piece(T.x - nx, T.y + .9, T.z - nz, nx * 3 + (Math.random() - .5) * 8, 2 + Math.random() * 4, nz * 3 + (Math.random() - .5) * 8, .2, PAINTS[Math.random() < .5 ? p.paint : F.paint]); }
        if (vn > 5) Battle.hurt(F, (vn - 3) * B$.ramDamage * (hitter ? .3 : 1) * 2 * V.weight / (V.weight + C.weight), p.id, 'ram', vn > 9 && !hitter); if (F.dead) return;
      }
    }
    if (mine) { const d = Math.hypot(ax, az), rel = Math.hypot(T.vx - O.vx, T.vz - O.vz); if (touch) p.shave = -1; else if (d < 4.8 && rel > 15 && p.shave !== -1) p.shave = 1; else if (d > 8) { if (p.shave === 1 && !(F.shaved > now())) { F.shaved = now() + 2; Stunts.add('Close shave', 45, .3); nitro(F, .1); } p.shave = 0; } }
  }
}

/* ---- computer drivers ---- */
const Bot = {
  step(b, dt) {
    if (b.dead) return; const n = Math.max(1, Math.ceil(dt * 60 - .01)), h = dt / n; this.think(b, dt); for (let i = 0; i < n; i++) this.move(b, h); b.T.score = 0;
  },
  goal(b) {
    const T = b.T, d = (x, z) => Math.hypot(x - T.x, z - T.z), foes = Battle.fighters().filter(F => F !== b && !F.dead && !F.paused && !on(F, 'invis')), near = foes.map(F => [d(F.T.x, F.T.z) * (F.id === b.mind.last ? 1.5 : 1), F]).sort((p, q) => p[0] - q[0])[0];
    if (M.ph === 'flag') { if (M.c === b.id) return M.d; if (M.c) { const C = Battle.byId(M.c); if (C && (b.bot % 3 || d(C.T.x, C.T.z) < 260)) return [C.T.x + C.T.vx * .6, C.T.z + C.T.vz * .6]; } else if (b.bot % 4 !== 3) return M.f; }
    if (M.ph === 'stand') { if (d(...M.f) > Battle.radius() * .72) return M.f; if (near) return [near[1].T.x, near[1].T.z]; }
    if (b.slots.filter(k => !k).length > 1 || !near || near[0] > 260) { let best = null, bd = 420; SPOTS.forEach((s, i) => { const q = d(s.x, s.z) + hash(i, b.bot) * 90; if (s.back <= now() && q < bd && q > 6) { bd = q; best = s; } }); if (best && (b.slots.indexOf(0) >= 0)) return [best.x, best.z]; } if (near) return [near[1].T.x + near[1].T.vx * .4, near[1].T.z + near[1].T.vz * .4]; return [0, 0];
  },
  think(b, dt) {
    const m = b.mind, T = b.T, t = now(); if ((m.t -= dt) < 0) { m.t = .35 + Math.random() * .3; m.goal = this.goal(b); if (inland(T.x, T.z) < 45) m.goal = [0, 0]; }
    if (T.speed < 1.6 && t > m.back && !on(b, 'slow')) { m.stuck += dt; if (m.stuck > 1) { m.stuck = 0; m.back = t + 1.1; m.side = Math.random() < .5 ? 1 : -1; } } else m.stuck = 0;
    const inc = Battle.missiles.find(q => q.to === b.id); T.boost = clamp(T.boost + dt * .02, 0, 1); if (inc && inc.d < 26 && m.saw !== inc) { m.saw = inc; if (Math.random() < B$.botSkill * .7 && T.boost > .1) m.push = t + .9; }
    if ((m.fire -= dt) > 0 || on(b, 'jam') || b.cool > t) return; m.fire = .5 + Math.random() * .6; const has = k => b.slots.indexOf(k), go = (k, d) => { b.sel = has(k); Battle.use(b, d); m.fire = B$.cooldown + 1 + Math.random() * (4 - 3 * B$.botSkill); }, A = (d, r, w) => Battle.aim(b, d, r, w), close = r => Battle.fighters().filter(F => F !== b && !F.dead && Math.hypot(F.T.x - T.x, F.T.z - T.z) < r).length;
    if (inc && has(SHIELD) >= 0) return go(SHIELD, 1); if (b.hp < b.max * .55 && has(FIX) >= 0) return go(FIX, 1); if (inc && has(GHOST) >= 0 && M.c !== b.id) return go(GHOST, 1); let O;
    if (has(PUSH) >= 0 && close(22)) return go(PUSH, 1); if (has(JAM) >= 0 && close(26)) return go(JAM, 1); if (has(HOOK) >= 0 && (O = A(1, B$.hookRange, .7))) { m.last = O.id; return go(HOOK, 1); } if (has(MISSILE) >= 0 && (O = A(1, 150, .6))) { m.last = O.id; return go(MISSILE, 1); } for (const k of [MUSH, DRUM, CLOUD]) if (has(k) >= 0 && A(-1, 40, .7)) return go(k, -1); if (b.hp < b.max * .3 && has(GHOST) >= 0 && close(60) && M.c !== b.id) return go(GHOST, 1);
  },
  move(b, h) {
    const T = b.T, V = b.V, m = b.mind, t = now(), g = m.goal || [0, 0], sin = Math.sin(T.yaw), cos = Math.cos(T.yaw), far = Math.hypot(g[0] - T.x, g[1] - T.z), a = wrapPi(Math.atan2(g[0] - T.x, g[1] - T.z) - T.yaw), rev = t < m.back; let steer = clamp(a * 2.4, -1, 1), thr = Math.abs(a) > 1.2 ? .45 : 1; if (b.blind) steer = Math.sin(t * 2.3 + b.bot) * .8; if (rev) { steer = m.side; thr = -1; }
    let vF = T.vx * sin + T.vz * cos, vL = T.vx * cos - T.vz * sin; const s = T.surface = surfaceAt(T, T.x, T.z, T.y), want = !on(b, 'jam') && T.boost > 0 && (t < (m.push || 0) || (T.boost > .5 && far > 120 && Math.abs(a) < .25)), was = T.boosting;
    T.steer += clamp(steer - T.steer, -h * 5, h * 5); T.throttle = Math.max(thr, 0); T.gas = thr > 0; T.braking = T.hand = false;
    if (T.grounded) { T.boosting = !!want; if (T.boosting) { if (!was) T.boostAt = t; T.boost = Math.max(0, T.boost - h / CONFIG.boost.seconds); } const top = (T.boosting ? V.boost : V.top) / 3.6 * s.speed * lerp(.78, .96, B$.botSkill) * slowed(T); if (thr > 0) { if (vF < top) vF += V.engine * (T.boosting ? 1.8 : 1) * thr * (1 - Math.pow(Math.max(vF, 0) / top, 2.2)) * h; else vF += (top - vF) * damp(1.6, h); } else if (vF > -8) vF -= V.engine * h; vF *= Math.exp(-(s.drag + T.depth * 1.1) * h); vL -= vL * damp(s.grip * V.grip, h); T.yawRate += (T.steer * lerp(2, 1.1, clamp(Math.abs(vF) / 36, 0, 1)) * V.turn * clamp(vF / 7, -1, 1) - T.yawRate) * damp(6, h); } else T.boosting = false;
    T.yaw += T.yawRate * h; T.vx = vF * sin + vL * cos; T.vz = vF * cos - vL * sin; const out = smooth(1, 2.6, T.depth) * 26; if (out) { const r = Math.hypot(T.x, T.z) || 1; T.vx -= T.x / r * out * h; T.vz -= T.z / r * out * h; } T.x += T.vx * h; T.z += T.vz * h;
    { const c = car, k = cam.shake; car = V; collide(T); car = c; cam.shake = k; } ram(b); if (b.dead) return;
    const S = (o, q) => supportAt(T.x + sin * o + cos * q, T.z + cos * o - sin * q, T.y), f = S(V.wb, 0), r = S(-V.wb, 0), l = S(0, V.tw), q = S(0, -V.tw), gy = (f + r) / 2, gv = clamp((gy - (T.groundY ?? gy)) / h, -30, Math.min(19, 1 + T.speed * .75)); T.groundY = gy; T.vy -= CONFIG.truck.gravity * h; T.fly += T.vy * h; if (T.fly <= gy) { T.fly = gy; T.vy = gv; } T.grounded = T.fly - gy <= .12; T.y = T.grounded ? gy : T.fly - .12;
    const k = damp(T.grounded ? 12 : 1.2, h); T.pitch += (Math.atan((f - r) / (2 * V.wb)) * (T.grounded ? 1 : .3) - T.pitch) * k; T.roll += (Math.atan((l - q) / (2 * V.tw)) * (T.grounded ? 1 : 0) - T.roll) * k; T.lean += (clamp(T.yawRate * T.speed * .0035, -.12, .12) - T.lean) * damp(5, h); T.vF = vF; T.vL = vL; T.speed = Math.hypot(T.vx, T.vz); if (!Number.isFinite(T.x + T.y + T.z)) Battle.place(b);
  },
};

/* ---- what you see: match banner, health, slots, warnings ---- */
const mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
const Hud = {
  t: 0, hit: 0, beep: 0,
  update(dt) {
    if (game.mode !== 'play') return; const t = now(); this.hit *= Math.exp(-5 * dt); $('hurt').style.opacity = (Math.max(this.hit * .8, Me.hp < Me.max * .3 && !Me.dead ? .22 + .12 * Math.sin(t * 6) : 0)).toFixed(2); this.sand = (this.sand || 0) + (((Me.blind || (M.ph === 'stand' && !Me.dead && Math.hypot(truck.x - M.f[0], truck.z - M.f[1]) > Battle.radius())) ? 1 : 0) - (this.sand || 0)) * damp(6, dt); $('sand').style.opacity = (this.sand * (Me.blind ? .96 : .6)).toFixed(2);
    const inc = Me.dead ? null : Battle.missiles.filter(m => m.to === Me.id).sort((a, b) => a.d - b.d)[0]; $('warn').hidden = !inc; if (inc) { const close = inc.d < B$.missileSpeed * .8; setText($('warn'), close ? 'Nitro now!' : 'Missile incoming'); $('warn').classList.toggle('now', close); if ((this.beep -= dt) < 0) { this.beep = clamp(inc.d / 170, .07, .6); Sound.blip('square', close ? 1500 : 1050, 1000, .05, .13); } }
    if ((this.t -= dt) > 0) return; this.t = .1; const C = M.c && Battle.byId(M.c), left = M.t; let a = '', b = mmss(left), hot = false;
    if (M.ph === 'break') { a = M.f && left < B$.warning ? 'Flag appears in' : `Flag ${M.i + 1} of ${B$.flags} in`; hot = left < B$.warning; } else if (M.ph === 'flag') { hot = true; a = M.c === Me.id ? 'Take it to the green beam' : C ? `${C.name} has the flag` : 'Grab the flag'; } else if (M.ph === 'ready') a = 'Last Stand in'; else if (M.ph === 'stand') { hot = true; a = `Last Stand: ${M.a.length} cars left`; } else { const w = Battle.byId(M.w); a = M.w === Me.id ? 'You win the match!' : w ? `${w.name} wins the match` : 'Match over'; }
    setText($('mTitle'), a); setText($('mTime'), left > -1 || M.ph !== 'flag' ? b : 'Overtime'); $('match').classList.toggle('hot', hot);
    setText($('best'), `${M.s[Me.id] || 0} flags, ${Battle.stats.wrecks} wrecks`); $('hp').style.transform = `scaleX(${clamp(Me.hp / Me.max, 0, 1).toFixed(3)})`; $('hp').style.background = Me.hp < Me.max * .3 ? '#d8412f' : Me.hp < Me.max * .6 ? '#e0a01e' : '#57b66b'; setText($('hpn'), String(Math.ceil(Math.max(0, Me.hp))));
    const S = $('slots').children, cd = clamp((Me.cool - t) / B$.cooldown, 0, 1); for (let i = 0; i < 3; i++) { const e = S[i], k = Me.slots[i]; if (e.k !== k) { e.k = k; e.firstChild.src = icon(k); } e.classList.toggle('sel', i === Me.sel && !!k); e.lastChild.style.transform = `scaleY(${k ? cd.toFixed(2) : 0})`; } const k = Me.slots[Me.sel]; setText($('pName'), Me.dead ? '' : on(Me, 'jam') ? 'Lights out!' : k ? POWERS[k].name : 'Drive through a pickup');
    $('dead').hidden = !Me.dead; if (Me.dead) { const S = Battle.watching && Battle.byId(Battle.watching); setText($('deadA'), Me.out ? 'You’re out' : 'Wrecked'); setText($('deadB'), Me.out ? (S && !S.dead ? `Watching ${S.name}` : 'Next match soon') : `Back in ${Math.max(0, Math.ceil(Me.wake - t))}`); }
    for (const id of ['speedo', 'mine']) $(id).style.visibility = Me.dead ? 'hidden' : '';
  },
  pointer() {                                  // the way to the flag, or to the drop point when you carry it
    const e = $('goal'), F = Battle.flag, mine = M.c === Me.id, show = game.mode === 'play' && !BigMap.open && !Me.dead && F.visible && (mine || !M.c || Battle.byId(M.c)); e.hidden = !show; if (!show) return;
    const [x, z] = mine ? M.d : [F.position.x, F.position.z], w = innerWidth, h = innerHeight, d = Math.hypot(x - truck.x, z - truck.z); tmpP.set(x, groundAt(x, z) + 7, z); tmpS.copy(tmpP).applyMatrix4(camera.matrixWorldInverse); const back = tmpS.z > -1; tmpP.project(camera); let a = tmpP.x, b = tmpP.y; if (back) { a = -a * 5; b = -Math.abs(b) * 5 - 2; }
    const m = Math.max(Math.abs(a) / (1 - Math.min(440 / w, .5)), Math.abs(b) / (1 - Math.min(330 / h, .62))), off = m > 1; if (off) { a /= m; b /= m; } e.firstChild.style.transform = `rotate(${(off ? Math.atan2(a * w, b * h) : Math.PI).toFixed(2)}rad)`; e.style.background = mine ? '#2f9a5c' : '#d9791a'; setText(e.lastChild, `${mine ? 'Drop point' : 'Flag'} ${fmtD(d)}`); e.style.transform = `translate(${((a + 1) / 2 * w).toFixed(1)}px, ${((1 - b) / 2 * h).toFixed(1)}px) translate(-50%, -50%)`;
  },
  labels() {   this.pointer();                                  // carried and loaded powers, health and speech over every car
    for (const F of [...Net.players.values(), ...Battle.bots.values(), Me]) { const L = F.label, q = L?.children; if (!q || L.hidden) continue; const [, , hp, sl, say] = q, talk = F.lineTo > now() ? F.line : ''; if (say.textContent !== talk) say.textContent = talk; say.hidden = !talk; if (F.me) continue; L.classList.toggle('mine', F.shownTo > now()); const w = `scaleX(${clamp(F.hp / F.max, 0, 1).toFixed(2)})`; if (hp.w !== w) { hp.w = w; hp.firstChild.style.transform = w; hp.firstChild.style.background = F.hp < F.max * .3 ? '#ff5a45' : '#7fdc90'; } for (let i = 0; i < 3; i++) { const e = sl.children[i], k = F.slots[i]; if (e.k !== k) { e.k = k; e.src = icon(k); } e.className = i === F.sel && k ? 'sel' : ''; } }
  },
};
