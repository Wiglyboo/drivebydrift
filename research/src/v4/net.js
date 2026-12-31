/* ===== 14. MULTIPLAYER =================================================================
   There is no game server of our own. Two routes run side by side:
     1. relay    small encrypted messages through free public MQTT brokers (CONFIG.net.brokers).
                 Works on any network that can open a secure WebSocket, so friends always see
                 each other within a few seconds.
     2. direct   a WebRTC connection between the two browsers, set up through the relay. Smoother
                 when the networks allow it; if it can't be made, the relay simply carries on.
   Everybody generates the same island from CONFIG.world.seed, simulates only their own truck
   and sends its state. Other trucks are drawn slightly in the past, blended between updates.
   Everything received comes from another person's browser, so it is checked before use.
   Changing the terrain or message layout? Raise PROTOCOL so old and new versions don't mix.  */
const PROTOCOL = 3, APP_ID = 'dune-and-tide-q7m2x9';
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : null;
const cleanName = s => String(s ?? '').replace(/[^\p{L}\p{N}\p{Emoji_Presentation} _.'-]/gu, '').trim().slice(0, 14);
const utf = new TextEncoder(), unutf = new TextDecoder(), hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');

class Broker {                                 // the small part of MQTT 3.1.1 the game needs (QoS 0 only)
  constructor(url, topics, onMessage, onChange) { Object.assign(this, { url, topics, onMessage, onChange, up: false, closed: false, tries: 0, buf: new Uint8Array(0) }); this.open(); }
  static str(s) { const b = utf.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  packet(type, body) { const len = []; let n = body.length; do { let d = n % 128; n = n >> 7; if (n) d |= 128; len.push(d); } while (n); const p = new Uint8Array(1 + len.length + body.length); p[0] = type; p.set(len, 1); p.set(body, 1 + len.length); try { if (this.ws.readyState === 1) this.ws.send(p); } catch {} }
  open() {
    const u = new URL(this.url), user = decodeURIComponent(u.username), pass = decodeURIComponent(u.password); u.username = u.password = ''; let ws; try { ws = this.ws = new WebSocket(u.href, 'mqtt'); } catch { return; }
    ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0); const S = Broker.str, stuck = setTimeout(() => ws.close(), 9000);
    ws.onopen = () => this.packet(0x10, [...S('MQTT'), 4, 2 | (user ? 0xC0 : 0), 0, 45, ...S('dt' + hex(crypto.getRandomValues(new Uint8Array(9)))), ...(user ? [...S(user), ...S(pass)] : [])]);
    ws.onmessage = e => { if (e.data instanceof ArrayBuffer && ws === this.ws) this.read(new Uint8Array(e.data), stuck); };
    ws.onclose = () => { clearTimeout(stuck); clearInterval(this.ping); const was = this.up; this.up = false; if (was) this.onChange(); if (!this.closed) { this.timer = setTimeout(() => this.open(), Math.min(30000, 1500 * 2 ** this.tries++) * (.7 + Math.random() * .6)); } };
  }
  read(d, stuck) {
    let b = this.buf; if (b.length) { const j = new Uint8Array(b.length + d.length); j.set(b); j.set(d, b.length); b = j; } else b = d;
    for (;;) {
      if (b.length < 2) break; let n = 0, m = 1, i = 1, c; do { if (i >= b.length || i > 4) { this.buf = b; return; } c = b[i++]; n += (c & 127) * m; m *= 128; } while (c & 128);
      if (n > 65536) { this.ws.close(); return; } if (b.length < i + n) break; const body = b.subarray(i, i + n), type = b[0] >> 4;
      if (type === 2) { if (body[1] === 0) this.packet(0x82, [0, 1, ...this.topics.flatMap(t => [...Broker.str(t), 0])]); else this.ws.close(); }
      else if (type === 9) { clearTimeout(stuck); this.up = true; this.tries = 0; clearInterval(this.ping); this.ping = setInterval(() => this.packet(0xC0, []), 20000); this.onChange(); }
      else if (type === 3) { const tl = body[0] << 8 | body[1], q = b[0] >> 1 & 3; this.onMessage(body.slice(2 + tl + (q ? 2 : 0)), this); }
      b = b.subarray(i + n);
    }
    this.buf = b.slice();
  }
  publish(topic, bytes) { if (!this.up || this.ws.bufferedAmount > 60000) return; const t = Broker.str(topic), p = new Uint8Array(t.length + bytes.length); p.set(t); p.set(bytes, t.length); this.packet(0x30, p); }
  close() { this.closed = true; clearTimeout(this.timer); clearInterval(this.ping); if (this.up) this.packet(0xE0, []); this.up = false; this.ws?.close(); }
}

const Net = {
  players: new Map(), brokers: [], status: 'connecting', solo: !!load('solo', 0), n: 1, session: 0, id: '', seq: 0, born: 0, recent: [], gone: new Set(),
  name: cleanName(load('name', '')) || 'Driver ' + (10 + Math.floor(Math.random() * 90)), paint: load('paint', 'White'), kind: load('vehicle', VEH_NAMES[0]),
  code() { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); } catch {} return /^[a-z0-9-]{3,24}$/.test(h) ? h : ''; },
  trucks() { return this.friends().map(p => p.T); },
  friends() { return [...this.players.values()].filter(p => p.live); },

  // --- connection ---
  start() { this.connect(); setInterval(() => this.send(), 1000 / CONFIG.net.sendRate); setInterval(() => this.beat(), 2500); },
  async connect() {
    const me = ++this.session; this.leave(); this.setStatus('off'); if (this.solo) return;
    if (!globalThis.crypto?.subtle || !globalThis.WebSocket) return; this.setStatus('connecting');
    const N = CONFIG.net, room = `${APP_ID}-v${PROTOCOL}-${CONFIG.world.seed}-${CONFIG.world.size}-${this.code() || N.room}-${this.n}`, dig = async s => crypto.subtle.digest('SHA-256', utf.encode(s));
    const key = await crypto.subtle.importKey('raw', await dig('key:' + room), 'AES-GCM', false, ['encrypt', 'decrypt']), base = 'dunetide/' + hex(await dig('room:' + room)).slice(0, 24); if (me !== this.session) return;
    this.key = key; this.base = base; this.id = hex(crypto.getRandomValues(new Uint8Array(8))); this.born = Date.now(); this.seq = 0;
    this.brokers = N.brokers.map(u => { try { return new Broker(u, [base + '/all', base + '/' + this.id], (b, k) => { if (me === this.session) this.receive(b, k); }, () => { if (me === this.session) this.brokerChange(); }); } catch (e) { console.warn('Bad relay address', u); return null; } }).filter(Boolean);
    this.slow = setTimeout(() => { if (me === this.session && this.status === 'connecting') this.setStatus('off'); }, 14000);
  },
  brokerChange() { const up = this.brokers.some(b => b.up); if (up) this.beat(true); this.setStatus(up || this.friends().some(p => p.direct) ? 'on' : 'connecting'); },
  leave() { this.post('bye', 0); clearTimeout(this.slow); for (const id of [...this.players.keys()]) this.drop(id, true); const old = this.brokers; this.brokers = []; setTimeout(() => old.forEach(b => b.close()), 250); },
  setStatus(s) { if (this.status !== s) { this.status = s; this.drawStatus(); } },

  // --- relay messages: [sender, sequence, kind, data], encrypted with a key made from the room name ---
  async post(kind, data, to, brokers = this.brokers) {
    const key = this.key; if (!key || !brokers.some(b => b.up)) return; const iv = crypto.getRandomValues(new Uint8Array(12)), topic = this.base + '/' + (to || 'all'), msg = utf.encode(JSON.stringify([this.id, ++this.seq, kind, data]));
    try { const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, msg)), out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); for (const b of brokers) b.publish(topic, out); } catch (e) { console.warn('Relay send failed', e); }
  },
  async receive(bytes, broker) {
    if (bytes.length < 30 || bytes.length > 40000) return; const me = this.session; let m; try { m = JSON.parse(unutf.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(0, 12) }, this.key, bytes.subarray(12)))); } catch { return; }
    if (me !== this.session || !Array.isArray(m)) return; const [id, seq, kind, d] = m; if (typeof id !== 'string' || !/^[0-9a-f]{16}$/.test(id) || id === this.id || !Number.isInteger(seq)) return;
    if (this.gone.has(id)) return; if (kind === 'bye') { this.gone.add(id); this.drop(id); return; } const p = this.player(id); if (!p) return; p.heard.set(broker, performance.now());
    if (p.seen.has(seq)) return; p.seen.add(seq); if (p.seen.size > 300) p.seen = new Set([...p.seen].slice(-120));   // the same message also arrives through the other brokers
    this.handle(p, kind, d, false);
  },
  handle(p, kind, d, direct) {
    p.alive = performance.now();
    if (kind === 'hi') this.onHello(p, d); else if (kind === 's') this.onState(p, d, direct); else if (kind === 'x') this.onBreak(d); else if (kind === 'rtc' && !direct) this.onSignal(p, d);
  },
  // --- direct links. Of each pair, the lower id makes the offer ---
  dial(p) {
    if (!CONFIG.net.direct || !globalThis.RTCPeerConnection || p.direct || this.id > p.id || p.tries >= 4 || performance.now() < p.dialAt) return;
    p.dialAt = performance.now() + 12000 * ++p.tries; this.offer(p).catch(e => console.warn('Direct link', e.message));
  },
  peer(p) {
    p.pc?.close(); p.direct = false; const N = CONFIG.net, pc = p.pc = new RTCPeerConnection({ iceServers: [...N.stun.map(urls => ({ urls })), ...N.turn] });
    p.fast = pc.createDataChannel('s', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }); p.sure = pc.createDataChannel('e', { negotiated: true, id: 1 });
    p.fast.onopen = () => { if (p.pc === pc) { p.direct = true; p.tries = 0; this.setStatus('on'); this.drawList(); } };
    for (const c of [p.fast, p.sure]) c.onmessage = e => { if (p.pc !== pc || typeof e.data !== 'string' || e.data.length > 40000) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (Array.isArray(m) && this.players.get(p.id) === p) this.handle(p, m[0], m[1], true); };
    pc.onconnectionstatechange = () => { if (p.pc !== pc) return; if (pc.connectionState === 'connected' && p.fast.readyState === 'open') p.direct = true; else if (/disconnected|failed|closed/.test(pc.connectionState)) { p.direct = false; if (pc.connectionState === 'failed') p.dialAt = performance.now() + 3000; } };
    return pc;
  },
  gathered(pc) { return new Promise(ok => { const t = setTimeout(ok, 1800); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); },
  async offer(p) { const pc = this.peer(p), call = p.call = (p.call || 0) + 1; await pc.setLocalDescription(); await this.gathered(pc); if (p.pc === pc) this.post('rtc', { t: 'offer', c: call, s: pc.localDescription.sdp }, p.id); },
  async onSignal(p, d) {
    if (!d || typeof d.s !== 'string' || d.s.length > 30000 || !CONFIG.net.direct || !globalThis.RTCPeerConnection) return;
    try {
      if (d.t === 'offer' && this.id > p.id) { const pc = this.peer(p); await pc.setRemoteDescription({ type: 'offer', sdp: d.s }); await pc.setLocalDescription(); await this.gathered(pc); if (p.pc === pc) this.post('rtc', { t: 'answer', c: d.c, s: pc.localDescription.sdp }, p.id); }
      else if (d.t === 'answer' && d.c === p.call && p.pc?.signalingState === 'have-local-offer') await p.pc.setRemoteDescription({ type: 'answer', sdp: d.s });
    } catch (e) { console.warn('Direct link', e.message); }
  },

  // --- sending ---
  beat(now) {                                  // "I am here", every 2.5 seconds and whenever something changes
    if (!this.key || this.solo) return; if (now && performance.now() - (this.beatAt || 0) < 250) { this.again ||= setTimeout(() => { this.again = 0; this.beat(true); }, 260); return; } this.beatAt = performance.now();
    this.post('hi', { n: this.name, p: this.paint, v: this.kind, m: game.mode, b: this.born, h: document.hidden ? 1 : 0, sc: score() });
  },
  send() {
    if (!this.players.size || game.mode === 'title') return;
    const now = performance.now(), slow = game.mode === 'pause' || document.hidden; if (slow && now - (this.sent || 0) < 900) return; this.sent = now;
    const T = truck, q = (v, k) => Math.round(v * k) / k, f = (T.grounded ? 1 : 0) | (T.braking ? 2 : 0) | (T.hand ? 4 : 0) | (T.gas ? 8 : 0) | (game.mode === 'pause' ? 16 : 0);
    const d = [Math.round(now), q(T.x, 100), q(T.y, 100), q(T.z, 100), q(wrapPi(T.yaw), 1000), q(T.pitch, 1000), q(T.roll, 1000), q(T.vx, 100), q(T.vz, 100), q(T.steer, 50), q(T.lean, 1000), f, score(), q(wrapPi(T.flip), 1000), q(wrapPi(T.barrel), 1000)];
    let direct = null; const via = new Set();
    for (const p of this.players.values()) {
      if (p.direct && p.fast.readyState === 'open') { direct ||= JSON.stringify(['s', d]); try { if (p.fast.bufferedAmount < 20000) p.fast.send(direct); continue; } catch {} }
      const b = this.brokers.find(b => b.up && now - (p.heard.get(b) ?? -1e9) < 7000) || this.brokers.find(b => b.up); if (b) via.add(b);   // one broker both of us are on
    }
    if (via.size && now - (this.relayed || 0) > 1000 / CONFIG.net.relayRate - 4) { this.relayed = now; this.post('s', d, null, [...via]); }
  },
  broke(id, dx, dz, v) {                       // tell the others what was smashed; bundled to keep the message count low
    if (id < 0) return; this.recent.push([id, performance.now()]); if (this.recent.length > 400) this.recent.shift(); if (!this.players.size) return;
    (this.queue ||= []).push([id, Math.round(dx * 100) / 100, Math.round(dz * 100) / 100, Math.round(v * 10) / 10]); this.flush ||= setTimeout(() => { this.flush = 0; const q = this.queue; this.queue = []; this.tell(q); }, 120);
  },
  tell(list, only) { const m = JSON.stringify(['x', list]); let relay = false; for (const p of only ? [only] : this.players.values()) { if (p.direct && p.sure.readyState === 'open') { try { p.sure.send(m); continue; } catch {} } relay = true; } if (relay) this.post('x', list, only?.id); },

  // --- receiving ---
  player(id) {
    let p = this.players.get(id);
    if (!p) {
      if (this.players.size >= CONFIG.net.maxPlayers * 2) return null;
      const label = document.createElement('div'); label.append(document.createElement('i'), document.createElement('span')); label.hidden = true; $('labels').append(label);
      p = { id, name: 'Driver', paint: 'White', kind: VEH_NAMES[0], mode: '', live: false, buf: [], offset: null, play: null, at: 0, alive: performance.now(), score: 0, paused: false, rig: null, label, heard: new Map(), seen: new Set(), direct: false, tries: 0, dialAt: 0, delay: CONFIG.net.relayDelay,
        T: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, flip: 0, barrel: 0, vx: 0, vz: 0, vF: 0, vL: 0, speed: 0, steer: 0, lean: 0, dive: 0, heave: 0, wheelH: [0, 0, 0, 0], grounded: true, surface: CONFIG.surfaces.sand, depth: 0, carry: [0, 0], trail: [null, null, null, null] } };
      this.players.set(id, p);
    }
    return p;
  },
  onHello(p, d) {
    if (!d || typeof d !== 'object') return; const first = !p.met, was = p.mode;
    p.name = cleanName(d.n) || 'Driver'; const paint = PAINT_NAMES.includes(d.p) ? d.p : 'White'; const kind = VEH_NAMES.includes(d.v) ? d.v : VEH_NAMES[0]; if (p.rig && (p.paint !== paint || p.kind !== kind)) { dropRig(p.rig); p.rig = null; } p.paint = paint; p.kind = kind; p.label.firstChild.style.background = PAINTS[paint];
    p.mode = ['title', 'play', 'pause'].includes(d.m) ? d.m : 'title'; p.hidden = !!d.h; p.born = num(d.b, 0, 1e14) ?? 0; p.score = num(d.sc, 0, 1e12) ?? 0;
    if (first) { p.met = true; this.beat(true); this.makeRoom(); if (!this.players.has(p.id)) return; const now = performance.now(), keep = this.recent.filter(r => now - r[1] < RESPAWN()).slice(-120).map(r => [r[0], 0, 0, 0]); if (keep.length) this.tell(keep, p); }
    if (p.mode !== 'title' && (first || was === 'title')) { notice(`${p.name} joined the island`, PAINTS[paint]); Sound.chime(3); } else if (first && game.mode !== 'title') notice('Someone just opened the game', PAINTS[paint]);
    if (p.mode === 'title' && p.live) this.unlive(p);
    this.dial(p); this.drawList(); this.drawStatus();
  },
  makeRoom() {                                 // world full: whoever came last moves on to the next world
    const ahead = [...this.players.values()].filter(q => q.met && (q.born < this.born || (q.born === this.born && q.id < this.id))).length; if (ahead >= CONFIG.net.maxPlayers && this.n < 20) { this.n++; this.connect(); }
  },
  onBreak(d) { if (!Array.isArray(d)) return; for (const e of d.slice(0, 160)) { if (!Array.isArray(e)) continue; const id = num(e[0], 0, 512 ** 3); if (id === null || !Number.isInteger(id)) continue; const v = num(e[3], 0, 60) ?? 5; Smash.remote(id, num(e[1], -1, 1) ?? 0, num(e[2], -1, 1) ?? 0, v); } },
  onState(p, d, direct) {
    if (!Array.isArray(d) || d.length < 15) return; const R = HALF * 2;
    const s = [num(d[0], 0, 1e12), num(d[1], -R, R), num(d[2], -50, 200), num(d[3], -R, R), num(d[4], -7, 7), num(d[5], -2, 2), num(d[6], -2, 2), num(d[7], -90, 90), num(d[8], -90, 90), num(d[9], -1, 1), num(d[10], -1, 1), num(d[11], 0, 255), num(d[13], -4, 4), num(d[14], -4, 4)];
    if (s.includes(null)) return;
    const now = performance.now(), off = now - s[0];
    // the smallest gap between their clock and ours is the least delayed message; creep upward to follow drift
    if (p.viaDirect !== direct) { p.viaDirect = direct; p.offset = null; }
    p.offset = p.offset === null || Math.abs(off - p.offset) > 3000 ? off : Math.min(off, p.offset + 0.4);
    const last = p.buf[p.buf.length - 1]; if (last && s[0] <= last[0]) { if (last[0] - s[0] > 3000) p.buf.length = 0; else return; }
    if (last && Math.hypot(s[1] - last[1], s[3] - last[3]) > 90) { p.buf.length = 0; Tracks.lift(p.T); }  // they jumped: don't slide across the map
    p.buf.push(s); if (p.buf.length > 30) p.buf.shift(); p.at = now; p.paused = !!(s[11] & 16); p.score = num(d[12], 0, 1e12) ?? 0;
    if (!p.live && p.met) { p.live = true; p.T.x = s[1]; p.T.z = s[3]; this.drawList(); this.drawStatus(); }
  },
  unlive(p) { p.live = false; p.buf.length = 0; if (p.rig) p.rig.root.visible = false; Tracks.lift(p.T); this.drawList(); },
  drop(id, quiet) {
    const p = this.players.get(id); if (!p) return; this.players.delete(id); p.label.remove(); if (p.rig) dropRig(p.rig); const pc = p.pc; p.pc = null; pc?.close();
    if (!quiet && p.met && p.mode !== 'title') notice(`${p.name} left`, '#9a8f8a'); this.drawList(); this.drawStatus();
  },

  // --- drawing other trucks ---
  update(dt) {
    const now = performance.now();
    for (const p of [...this.players.values()]) {
      if (now - p.alive > (p.hidden ? 75000 : 11000)) { this.drop(p.id); continue; }
      if (!p.live || !p.buf.length) continue;
      const want = p.viaDirect ? CONFIG.net.delay : CONFIG.net.relayDelay; p.delay += (want - p.delay) * damp(1, dt);
      const T = p.T, B = p.buf, t = now - (p.play = p.play === null || Math.abs(p.offset - p.play) > 400 ? p.offset : p.play + (p.offset - p.play) * damp(1.5, dt)) - p.delay * 1000; let i = B.length - 1; while (i > 0 && B[i][0] > t) i--;
      const a = B[i], b = B[i + 1]; let x, y, z, yaw, pitch, roll, vx, vz, steer, lean, flip = a[12], barrel = a[13];
@@INTERP@@
      const f = a[11]; T.x = x; T.z = z; T.yaw = yaw; T.steer = steer; T.lean = lean; T.pitch = pitch; T.roll = roll; T.vx = vx; T.vz = vz; T.flip = flip; T.barrel = barrel;
      T.grounded = !!(f & 1); T.braking = !!(f & 2); T.hand = !!(f & 4); T.gas = !!(f & 8);
      const sin = Math.sin(yaw), cos = Math.cos(yaw); T.vF = vx * sin + vz * cos; T.vL = vx * cos - vz * sin; T.speed = Math.hypot(vx, vz);
      const dist = Math.hypot(T.x - truck.x, T.z - truck.z), near = dist < scene.fog.far; if (near && !p.rig) p.rig = makeRig(p.kind, p.paint);
      if (p.rig) p.rig.root.visible = near; if (!near) { T.y = y; Tracks.lift(T); continue; }
      let g = 0; for (let w = 0; w < 4; w++) { const q = p.rig.wheels[w]; g += (T.wheelH[w] = supportAt(T.x + sin * q.z + cos * q.x, T.z + cos * q.z - sin * q.x, y)) / 4; }
      T.y = T.grounded ? g : Math.max(y, g); T.surface = surfaceAt(T, T.x, T.z, g); poseTruck(T, p.rig, dt);
      if (dist < 150 && !p.paused && game.mode !== 'pause') { Dust.fromTruck(T, dt); Tracks.update(T); } else Tracks.lift(T);
    }
  },
  bump(T) {                                    // bumper cars: everyone resolves their own side of the hit. The faster truck scores
    if (game.mode !== 'play' || !CONFIG.net.bump) return;
    for (const p of this.players.values()) {
      const O = p.T; if (!p.live || p.paused || !p.rig || Math.abs(O.x - T.x) > 11 || Math.abs(O.z - T.z) > 11 || Math.abs(O.y - T.y) > 2) continue;
      const V = p.rig.V, reach = car.rad + V.rad; for (const o of car.hull) for (const q of V.hull) {
        const dx = T.x + Math.sin(T.yaw) * o - O.x - Math.sin(O.yaw) * q, dz = T.z + Math.cos(T.yaw) * o - O.z - Math.cos(O.yaw) * q, dist = Math.hypot(dx, dz) || .01, pen = reach - dist; if (pen <= 0) continue;
        const nx = dx / dist, nz = dz / dist, vn = -((T.vx - O.vx) * nx + (T.vz - O.vz) * nz); T.x += nx * pen * .12; T.z += nz * pen * .12; if (vn <= 0 || T.bumpCool > uTime.value) continue;
        const mine = -(T.vx * nx + T.vz * nz), theirs = O.vx * nx + O.vz * nz, hitter = mine > theirs, k = vn * CONFIG.net.bump * (hitter ? .6 : 1.15) * 2 * V.weight / (V.weight + car.weight); T.vx += nx * k; T.vz += nz * k;
        if (vn > 2.5) { T.bumpCool = uTime.value + .35; T.heaveV += 1; T.yawRate += clamp((nx * Math.cos(T.yaw) - nz * Math.sin(T.yaw)) * o * vn * .07, -2.4, 2.4); if (vn > 9 && !hitter) { T.vy = Math.max(T.vy, Math.min(vn * .32, 6)); T.fly += .15; }
          cam.shake = Math.max(cam.shake, clamp(vn * .03, .08, .6)); Sound.crash(clamp(vn / 9, .3, 2), null, 1); for (let i = 0; i < Math.min(14, vn); i++) Smash.piece(T.x - nx, T.y + .9, T.z - nz, nx * 3 + (Math.random() - .5) * 8, 2 + Math.random() * 4, nz * 3 + (Math.random() - .5) * 8, .2, Math.random() < .5 ? PAINTS[p.paint] : PAINTS[this.paint]);
          if (hitter) Stunts.bump(p, vn); else toast(`${p.name} bumped you`); }
      }
    }
  },
  placeLabels() {                              // names float over trucks on screen; off screen they sit at the edge with an arrow
    for (const p of this.players.values()) {
      const T = p.T, show = p.live && game.mode === 'play' && !BigMap.open; if (p.label.hidden === show) p.label.hidden = !show; if (!show) continue;
      const w = innerWidth, h = innerHeight, d = Math.hypot(T.x - truck.x, T.z - truck.z); tmpP.set(T.x, T.y + 3.1, T.z); tmpS.copy(tmpP).applyMatrix4(camera.matrixWorldInverse); const behind = tmpS.z > -1; tmpP.project(camera);
      let sx = tmpP.x, sy = tmpP.y; if (behind) { sx = -sx * 5; sy = -Math.abs(sy) * 5 - 2; } const mx = 1 - Math.min(480 / w, .55), my = 1 - Math.min(230 / h, .5), m = Math.max(Math.abs(sx) / mx, Math.abs(sy) / my), edge = behind || m > 1 || d > scene.fog.far * .8, k = m > 1 ? 1 / m : 1; sx *= k; sy *= k;
      const [arrow, text] = p.label.children; p.label.classList.toggle('edge', edge); setText(text, p.name + (p.paused ? ' (paused)' : edge ? '  ' + fmtD(d) : '')); arrow.style.transform = edge ? `rotate(${Math.atan2(sx * w, sy * h).toFixed(2)}rad)` : '';
      p.label.style.transform = `translate(${((sx + 1) / 2 * w).toFixed(1)}px, ${((1 - sy) / 2 * h).toFixed(1)}px) translate(-50%, ${edge ? -50 : -100}%)`;
    }
  },

  // --- joining friends ---
  goTo(p) { if (!p || !p.live || game.mode !== 'play') return; const T = p.T, s = Math.sin(T.yaw), c = Math.cos(T.yaw), side = Math.random() < .5 ? 3.5 : -3.5; travelTo(T.x - s * 13 + c * side, T.z - c * 13 - s * side, T.yaw); const v = Math.min(T.speed, 25); truck.vx = s * v; truck.vz = c * v; toast(`With ${p.name}`); },
  joinNearest() { const d = p => Math.hypot(p.T.x - truck.x, p.T.z - truck.z), f = this.friends().sort((a, b) => d(a) - d(b)); if (f.length) this.goTo(f[(this.pick = ((this.pick ?? -1) + 1)) % f.length]); else toast('Nobody else is driving yet'); },

  // --- menus and player list ---
@@INVITE@@
  drawStatus() {
    const n = [...this.players.values()].filter(p => p.met).length, live = this.friends().length, where = this.code() ? `Private world “${this.code()}”` : 'Open world';
    $('netDot').className = this.status === 'on' ? 'on' : this.status === 'off' ? 'off' : '';
    const s = this.status === 'off' ? (this.solo ? 'Driving alone.' : 'Can’t reach the meeting servers. You can still drive alone.') : this.status === 'connecting' && !n ? `${where}: connecting…` : `${where}: ` + (live ? `${live} ${live === 1 ? 'driver is' : 'drivers are'} on the island.` : n ? `${n} waiting to start.` : 'connected, nobody else here yet.');
    setText($('netText'), s); setText($('hudNet'), this.status === 'on' ? (n ? '' : 'Connected. Nobody else here yet') : this.status === 'off' ? 'Not connected' : 'Connecting…'); $('hudNet').hidden = !$('hudNet').textContent;
    setText($('bSolo'), this.solo ? 'Go online' : 'Drive alone'); setText($('bPrivate'), this.code() ? 'Back to the open world' : 'Make a private world'); $('players').hidden = this.solo;
  },
  drawList() {                                 // rows are reused so a click never lands on a rebuilt button
    const L = $('list'), f = [...this.players.values()].filter(p => p.met).sort((a, b) => b.live - a.live || b.score - a.score);
    while (L.children.length > f.length) L.lastChild.remove();
    f.forEach((p, i) => {
      let b = L.children[i]; if (!b) { b = document.createElement('button'); b.append(document.createElement('i'), document.createElement('b'), document.createElement('span'), document.createElement('small')); b.title = 'Jump to this driver'; b.onclick = () => { this.goTo(this.players.get(b.dataset.id)); b.blur(); }; L.append(b); }
      b.dataset.id = p.id; const [dot, nm, sc, sub] = b.children, a = Math.hypot(p.T.x - truck.x, p.T.z - truck.z); dot.style.background = PAINTS[p.paint];
      setText(nm, p.name); setText(sc, p.live ? fmt(p.score) : ''); setText(sub, !p.live ? 'In the menu' : p.paused ? 'Paused' : a < 25 ? 'Beside you' : `${fmtD(a)} away, ${placeName(p.T.x, p.T.z)}`);
    });
  },
  saveName() { const n = cleanName($('name').value); if (n) this.name = n; $('name').value = this.name; store('name', this.name); this.beat(true); },
  setKind(k) { this.kind = k; store('vehicle', k); setVehicle(k, this.paint); drawGarage(); this.beat(true); },
  setPaint(c) { this.paint = c; store('paint', c); setVehicle(this.kind, c); drawGarage(); for (const b of $('paints').children) b.setAttribute('aria-checked', b.dataset.c === c); this.beat(true); },
@@BINDUI@@
