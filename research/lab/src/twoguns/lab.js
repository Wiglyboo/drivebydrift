/* ===== GUN TEST =========================================================================
   Local practice arena: no network, targets that stand, drive or fight back, all numbers can be changed while you play */
const Lab = {
  mode: load('labMode', 'still'), hurtMe: load('labHurt', 0), arcs: load('labArcs', 1), open: true, log: [], sum: [0, 0], shotsN: [0, 0], hits: [0, 0], last: [0, 0], kills: 0, start: {}, t: 0,
  FIELDS: [['damage', 'Damage per hit', .05, 300], ['rate', 'Shots per second', .1, 40], ['shots', 'Shots until too hot', 1, 300], ['cool', 'Cools for (s)', .2, 10], ['range', 'Reach (m)', 10, 250], ['radius', 'Blast (m)', 0, 20], ['bounce', 'Bounces', 0, 20], ['burn', 'Burning per second', 0, 60]],
  // where the targets stand: metres ahead of you, metres to the right
  SPOTS: [[15, 5, '15 m'], [30, -5, '30 m'], [50, 6, '50 m'], [75, -7, '75 m'], [108, 1, '110 m'], [-20, 0, 'Behind you'], [0, 25, 'Beside you']], AT: [-78, 55, Math.PI / 2],
  place(ahead, right) { const [x, z, w] = this.AT, s = Math.sin(w), c = Math.cos(w); return [PIT.X + x + s * ahead + c * right, PIT.Z + z + c * ahead - s * right]; },
  init() {
    for (const k in VEH) this.start[k] = JSON.stringify([VEH[k].gun, VEH[k].gun2]); const saved = load('labGuns', {}); for (const k in saved) if (VEH[k]) saved[k].forEach((o, i) => Object.assign(i ? VEH[k].gun2 : VEH[k].gun, o)); G$.arc = load('labArc', G$.arc); G$.together = load('labBoth', G$.together);
    Lobby.count = 7; Lobby.level = 1; Lobby.open('ai'); this.build(); this.begin();
    const go = Guns.fire; Guns.fire = (F, real, burst) => { if (F.me) this.shotsN[F.real ? 1 : 0]++; return go.call(Guns, F, real, burst); };
    const step = Bot.step; Bot.step = (b, dt) => this.mode === 'still' ? this.stand(b, dt) : step.call(Bot, b, dt); const aim = Guns.bot; Guns.bot = (b, dt) => { if (this.mode === 'fight') return aim.call(Guns, b, dt); b.trigger = two(b).trigger = null; b.aimYaw = two(b).aimYaw = b.T.yaw; };
    const goal = Pit.goal; Pit.goal = b => { if (this.mode === 'drive') b.mind.rest = 1e9; else if (b.mind.rest > 1e8) b.mind.rest = 0; return goal.call(Pit, b); };
    const wreck = Battle.onWreck; Battle.onWreck = (v, by) => { if (by === Me.id && v !== Me.id) this.kills++; return wreck.call(Battle, v, by); };
    addEventListener('keydown', e => { if (e.code === 'KeyL' && e.target.tagName !== 'INPUT') { this.open = !this.open; $('lab').classList.toggle('shut', !this.open); } });
  },
  begin() { Lobby.start(); M.t = .2; this.home(); },
  home() { Me.fx.safe = 0; const [x, z] = this.place(0, 0); setTruck(x, z, this.AT[2]); cam.init = false; Me.hp = Me.max; truck.boost = 1; for (const b of Battle.bots.values()) { b.home = null; b.mind.rest = 0; } Guns.wipe(); },
  stand(b, dt) {                               // a target: it can be pushed, then it goes back to its place
    const S = this.SPOTS[b.bot % 7], T = b.T, [x, z] = this.place(S[0], S[1]); if (b.dead) return; const k = Math.exp(-3 * dt), off = Math.hypot(T.x - x, T.z - z); if (!b.home || off > 25) { b.home = 1; Object.assign(T, { x, z, vx: 0, vz: 0, yaw: this.AT[2] + (S[0] < 0 ? 0 : S[1] === 25 ? 1.2 : Math.PI * .75) }); }
    T.vx *= k; T.vz *= k; T.x += T.vx * dt; T.z += T.vz * dt; if (Math.hypot(T.vx, T.vz) < .6 && off > .3) { T.x += (x - T.x) * damp(1.5, dt); T.z += (z - T.z) * damp(1.5, dt); } T.speed = Math.hypot(T.vx, T.vz); T.vF = T.vL = T.yawRate = T.pitch = T.roll = T.vy = 0; T.y = T.fly = T.groundY = groundAt(T.x, T.z); T.grounded = true; b.fx.safe = 0;
  },
  // --- what you did: slot 0 light, slot 1 heavy. dist: is the shot a hit of its own? ---
  add(slot, d) { this.sum[slot] += d; this.last[slot] = d; this.hits[slot]++; this.log.push([now(), slot, d]); },
  clear() { this.log.length = 0; this.sum = [0, 0]; this.shotsN = [0, 0]; this.hits = [0, 0]; this.last = [0, 0]; this.kills = 0; },
  update(dt) {
    if (M.ph === 'fight') M.t = 239; if (!this.hurtMe && !Me.dead) { Me.hp = Me.max; Me.fx.burn = 0; } for (const b of Battle.bots.values()) { const n = this.mode === 'still' ? this.SPOTS[b.bot % 7][2] : DRIVERS[b.bot][0]; if (b.name !== n) b.name = n; }
    this.fan(); if ((this.t -= dt) > 0) return; this.t = .15; const t = now(), W = 5; this.log = this.log.filter(q => q[0] > t - W); const per = i => this.log.filter(q => q[1] === i).reduce((s, q) => s + q[2], 0) / W, f = v => v >= 100 ? v.toFixed(0) : v.toFixed(1);
    for (const i of [0, 1]) { const c = $('labRead').rows[i + 1].cells, v = [this.shotsN[i], this.hits[i], f(this.last[i]), f(this.sum[i]), f(per(i))]; v.forEach((q, j) => setText(c[j + 1], String(q))); } setText($('labKills'), `Wrecked: ${this.kills}`);
  },
  fan() {                                      // on the ground: where the guns are blind
    const show = this.arcs && game.mode === 'play' && !Me.dead, N = 40; if (!this.mesh) { this.mesh = [0, 1].map(i => { const g = new THREE.BufferGeometry(), ix = []; for (let j = 0; j < N; j++) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i ? '#ffb02e' : '#ff3a24', transparent: true, opacity: i ? .22 : .30, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m; }); }
    this.mesh.forEach((m, i) => { const lim = G$.arc[i] / 2; m.visible = !!show && lim < 179; if (!m.visible) return; const p = m.geometry.attributes.position.array, T = truck, r0 = i ? 9.2 : 3.4, r1 = i ? 10.4 : 9; for (let j = 0; j <= N; j++) { const a = T.yaw + (lim + (360 - 2 * lim) * j / N) * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); [r0, r1].forEach((r, q) => { const x = T.x + s * r, z = T.z + c * r, n = j * 6 + q * 3; p[n] = x; p[n + 1] = groundAt(x, z) + .12; p[n + 2] = z; }); } m.geometry.attributes.position.needsUpdate = true; });
  },
  // --- the panel ---
  build() {
    const L = $('lab'), names = VEH_NAMES; L.innerHTML = `<h2>Gun test</h2><p>Left click: light gun. Right click: heavy gun. F: shield. Key L hides this panel.</p>
      <h3>Vehicle</h3><div id="labCars">${names.map(k => `<button data-k="${k}">${VEH_LABEL(k)}</button>`).join('')}</div>
      <h3>Targets</h3><div class="row" data-o="mode"><button data-v="still">Stand still</button><button data-v="drive">Drive</button><button data-v="fight">Fight back</button></div>
      <div class="row"><button id="labHome">Back to the start</button><button id="labClear">Clear the counter</button></div>
      <table id="labRead"><tr><th></th><th>Shots</th><th>Hits</th><th>Last</th><th>Damage</th><th>Per s</th></tr><tr><td>Light</td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>Heavy</td><td></td><td></td><td></td><td></td><td></td></tr></table><p id="labKills"></p>
      <h3>Camera</h3><div class="row" data-o="cam"><button data-v="0">3rd person</button><button data-v="1">Drone</button><button data-v="2">Top down</button></div>
      <h3>Rules</h3><label>Light gun turns</label><div class="row" data-o="arc0"><button data-v="360">360°</button><button data-v="270">270°</button><button data-v="180">180°</button></div><label>Heavy gun turns</label><div class="row" data-o="arc1"><button data-v="360">360°</button><button data-v="270">270°</button><button data-v="180">180°</button></div>
      <label>Both guns at once</label><div class="row" data-o="both"><button data-v="1">Yes</button><button data-v="0">No</button></div><label>You can be hurt</label><div class="row" data-o="hurt"><button data-v="1">Yes</button><button data-v="0">No</button></div><label>Show blind area</label><div class="row" data-o="fan"><button data-v="1">Yes</button><button data-v="0">No</button></div>
      <h3 id="labN"></h3><div id="labNums"></div><div class="row"><button id="labReset">Reset this vehicle</button><button id="labCopy">Copy my changes</button></div><p id="labSay"></p>`;
    const get = { cam: () => cam.view, mode: () => this.mode, arc0: () => G$.arc[0], arc1: () => G$.arc[1], both: () => +!!G$.together, hurt: () => +!!this.hurtMe, fan: () => +!!this.arcs };
    const set = { cam: v => { cam.view = +v; store('cameraArena', +v); store('camera', +v); }, mode: v => { this.mode = v; store('labMode', v); this.home(); }, arc0: v => { G$.arc = [+v, G$.arc[1]]; store('labArc', G$.arc); }, arc1: v => { G$.arc = [G$.arc[0], +v]; store('labArc', G$.arc); }, both: v => { G$.together = !!+v; store('labBoth', +v); }, hurt: v => { this.hurtMe = +v; store('labHurt', +v); }, fan: v => { this.arcs = +v; store('labArcs', +v); } };
    const paint = this.paint = () => { for (const d of L.querySelectorAll('[data-o]')) for (const b of d.children) b.setAttribute('aria-pressed', String(get[d.dataset.o]()) === b.dataset.v); for (const b of $('labCars').children) b.setAttribute('aria-pressed', b.dataset.k === Net.kind); this.numbers(); };
    for (const d of L.querySelectorAll('[data-o]')) for (const b of d.children) b.onclick = () => { set[d.dataset.o](b.dataset.v); paint(); };
    for (const b of $('labCars').children) b.onclick = () => { Net.setKind(b.dataset.k); two(Me); Me.heat = [0, 0]; Me.lock = [0, 0]; Me.next = [0, 0]; Me.firing = false; Me.two = null; Me.hp = Me.max; this.clear(); paint(); };
    $('labHome').onclick = () => this.home(); $('labClear').onclick = () => this.clear(); $('labReset').onclick = () => { const [a, b] = JSON.parse(this.start[Net.kind]); Object.assign(VEH[Net.kind].gun, a); Object.assign(VEH[Net.kind].gun2, b); this.keep(); this.numbers(); };
    $('labCopy').onclick = () => { const out = this.changes(), text = out.length ? out.join('\n') : 'No changes'; navigator.clipboard?.writeText(text).then(() => setText($('labSay'), 'Copied. Paste it in the chat.'), () => setText($('labSay'), text)); };
    L.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') e.target.blur(); Sound.start(); }); L.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); }); L.addEventListener('contextmenu', e => e.preventDefault()); paint();
  },
  numbers() {
    const k = Net.kind, A = JSON.parse(this.start[k]), box = $('labNums'); setText($('labN'), `Numbers: ${VEH_LABEL(k)}`); box.innerHTML = '';
    [VEH[k].gun, VEH[k].gun2].forEach((G, i) => { const h = document.createElement('h4'), p = document.createElement('p'); h.textContent = `${i ? 'Heavy' : 'Light'}: ${G.name}`; p.textContent = G.text; box.append(h, p); for (const [f, label, lo, hi] of this.FIELDS) { if (A[i][f] === undefined || f === 'radius' && !A[i][f]) continue; const l = document.createElement('label'), e = document.createElement('input'), b = document.createElement('b'); e.type = 'number'; e.step = 'any'; e.min = lo; e.max = hi; e.value = G[f]; b.textContent = `was ${A[i][f]}`; const mark = () => { b.style.visibility = G[f] === A[i][f] ? 'hidden' : ''; }; mark(); e.oninput = () => { const v = parseFloat(e.value); if (!(v >= lo && v <= hi)) return; G[f] = v; mark(); this.keep(); }; e.onblur = () => { e.value = G[f]; }; l.append(label, e, b); box.append(l); } });
  },
  diff(k) { const A = JSON.parse(this.start[k]); return [VEH[k].gun, VEH[k].gun2].map((G, i) => Object.fromEntries(this.FIELDS.map(q => q[0]).filter(f => A[i][f] !== undefined && G[f] !== A[i][f]).map(f => [f, G[f]]))); },
  keep() { const o = {}; for (const k in VEH) { const d = this.diff(k); if (Object.keys(d[0]).length + Object.keys(d[1]).length) o[k] = d; } store('labGuns', o); },
  changes() { const out = []; for (const k in VEH) this.diff(k).forEach((d, i) => { const A = JSON.parse(this.start[k])[i]; for (const f in d) out.push(`${VEH_LABEL(k)}, ${i ? 'heavy' : 'light'} (${A.name}): ${this.FIELDS.find(q => q[0] === f)[1]} ${A[f]} -> ${d[f]}`); }); if (G$.arc[0] !== 270 || G$.arc[1] !== 180) out.push(`Angles: light ${G$.arc[0]}, heavy ${G$.arc[1]}`); if (!G$.together) out.push('Both guns at once: no'); return out; },
};
