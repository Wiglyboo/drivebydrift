import json,re
s=open('base.html').read()
def sub(a,b,n=1):
    global s
    assert a in s,('missing',a[:120]); s=s.replace(a,b,n) if n else s.replace(a,b)
def cut(a,b,new=''):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
# ---- vehicles
sub("    Buggy:       { type:","""    Rally:       { type: 'Car',   note: 'Sticks to the sand, turns fast',  top: 146, boost: 194, engine: 17, weight: 1.4, grip: 1.32, turn: 1.14, air: 1.10, wb: 1.35, tw: 0.90, wr: 0.47, tyre: 0.32, hull: [1.2, -1.2], rad: 1.04, pitch: 1.25, view: 0.93 },
    Hotrod:      { type: 'Car',   note: 'Rockets off the line, slippery',  top: 150, boost: 206, engine: 22, weight: 1.3, grip: 0.78, turn: 1.00, air: 1.10, wb: 1.65, tw: 0.95, wr: 0.58, wrF: 0.42, tyre: 0.52, hull: [1.4, -1.3], rad: 1.02, pitch: 0.8, view: 0.96 },
    Hearse:      { type: 'Car',   note: 'Long, calm, carries a coffin',    top: 136, boost: 190, engine: 12, weight: 2.6, grip: 0.98, turn: 0.90, air: 0.90, wb: 1.78, tw: 0.90, wr: 0.46, tyre: 0.34, hull: [1.9, 0, -1.9], rad: 1.06, pitch: 0.75, view: 1.05 },
    Camper:      { type: 'Truck', note: 'Tall holiday van, soft and bouncy', top: 124, boost: 168, engine: 12, weight: 2.8, grip: 0.95, turn: 1.04, air: 1.15, wb: 1.35, tw: 0.90, wr: 0.48, tyre: 0.34, hull: [1.25, -1.25], rad: 1.12, pitch: 1.4, view: 1.04 },
    Bus:         { type: 'Truck', note: 'Huge and tough, corners like a house', top: 112, boost: 150, engine: 9, weight: 9.5, grip: 1.00, turn: 0.66, air: 0.60, wb: 2.45, tw: 1.06, wr: 0.60, tyre: 0.42, hull: [3.1, 1.0, -1.0, -3.1], rad: 1.38, pitch: 0.55, view: 1.42 },
    Buggy:       { type:""")
sub("\n};\nconst LAMPS = {","""
  Rally(b, W) {                                // small hatchback with a big wing and a row of lamps
    b.box(1.72, .2, 3.9, DARK, { p: [0, .5, 0] }).box(1.86, .5, 3.95, W, { p: [0, .84, 0] }).taper(1.78, .14, 1.15, .94, .92, W, { p: [0, 1.15, 1.35] }, -.04).taper(1.74, .56, 2.35, .84, .72, GLASS, { p: [0, 1.36, -.45] }, -.06).box(1.48, .08, 1.68, W, { p: [0, 1.67, -.52] });
    b.box(.34, .03, 1.1, '#a33a24', { p: [0, 1.235, 1.33], ink: false }).box(.34, .03, 1.6, '#a33a24', { p: [0, 1.72, -.52], ink: false }).box(.5, .12, .5, DARK, { p: [0, 1.76, -.3] }).box(1.7, .07, .42, DARK, { p: [0, 1.98, -1.72], r: [-.14, 0, 0] }).box(1.95, .2, .2, TRIM, { p: [0, .56, 2.02] }).box(1.9, .2, .2, TRIM, { p: [0, .58, -2] }).beam([-.75, 1.12, 2.12], [.75, 1.12, 2.12], .08, IRON);
    for (const x of [-.54, -.18, .18, .54]) b.cyl(.15, .15, .12, 9, '#ffe9b8', { p: [x, 1.22, 2.16], r: [Math.PI / 2, 0, 0] });
    both(k => { b.box(.07, .36, .3, DARK, { p: [.72 * k, 1.78, -1.7] }).box(.05, .34, .9, '#fff1c8', { p: [.945 * k, .88, -.1], ink: false }).box(.05, .16, 2.2, RUSTED, { p: [.95 * k, .62, 0] }); for (const z of [1.35, -1.35]) b.taper(.26, .3, 1.16, .7, .74, W, { p: [.92 * k, .96, z] }); }); b.cyl(.09, .09, .4, 8, '#b5aa9b', { p: [.55, .5, -2.05], r: [Math.PI / 2, 0, 0] });
  },
  Hotrod(b, W) {                               // chopped cab, bare engine, fat back wheels
    b.box(.9, .2, 4.3, DARK, { p: [0, .55, .1] }).taper(.95, .8, .3, .82, .8, W, { p: [0, 1, 2.05] }).box(.6, .6, .06, IRON, { p: [0, .98, 2.22] }).box(.62, .5, 1.15, IRON, { p: [0, .92, 1.15] }).box(.5, .22, .6, '#cfc4b4', { p: [0, 1.28, 1.15] }).box(.56, .22, .34, '#a33a24', { p: [0, 1.5, 1.2] });
    b.taper(1.5, .62, 1.75, 1.04, 1, W, { p: [0, .96, -.4] }).taper(1.42, .46, 1.35, .84, .76, GLASS, { p: [0, 1.48, -.45] }, -.05).box(1.22, .09, 1.06, W, { p: [0, 1.73, -.5] }).taper(1.4, .5, 1.15, .8, .7, W, { p: [0, .96, -1.75] }, .08).box(1.1, .1, .1, IRON, { p: [0, .62, -2.42] });
    both(k => { for (let i = 0; i < 4; i++) b.beam([.32 * k, 1.05, 1.55 - i * .26], [.72 * k, .72, 1.4 - i * .26], .09, '#cfc4b4'); b.cyl(.1, .1, 1.9, 8, '#cfc4b4', { p: [.78 * k, .62, .1], r: [Math.PI / 2, 0, 0] }).beam([.3 * k, .55, 1.65], [.95 * k, .45, 1.65], .09, IRON).beam([.4 * k, .6, -1.65], [.95 * k, .58, -1.65], .12, IRON).box(.04, .2, 1.1, '#d8a23c', { p: [.79 * k, 1.02, -.4], ink: false }); }); b.skull(0, 1.5, 2.12, .55);
  },
  Hearse(b, W) {                               // long and low, with somebody's last ride on the roof
    b.box(1.74, .2, 5.3, DARK, { p: [0, .46, 0] }).box(1.9, .5, 5.4, W, { p: [0, .82, 0] }).taper(1.8, .14, 1.55, .95, .94, W, { p: [0, 1.12, 1.85] }, -.03).taper(1.74, .66, 3.55, .86, .9, GLASS, { p: [0, 1.38, -.85] }, .02).box(1.52, .1, 3.15, W, { p: [0, 1.74, -.85] }).box(1.3, .32, .1, IRON, { p: [0, .92, 2.72] });
    for (const z of [.55, -.6, -1.75, -2.5]) both(k => b.beam([.87 * k, 1.05, z], [.76 * k, 1.72, z * .95], .11, W)); b.taper(.75, .34, 2.1, .8, .94, '#6b4a38', { p: [0, 1.98, -.9] }).box(.1, .04, 1.1, '#d8a23c', { p: [0, 2.17, -.9], ink: false }).box(.42, .04, .1, '#d8a23c', { p: [0, 2.17, -.6], ink: false }); both(k => { b.beam([.6 * k, 1.8, -1.95], [.6 * k, 2.05, -1.95], .06, IRON).beam([.6 * k, 1.8, .1], [.6 * k, 2.05, .1], .06, IRON).beam([.6 * k, 2.05, -2], [.6 * k, 2.05, .15], .07, IRON).box(.05, .12, 4.6, '#cfc4b4', { p: [.97 * k, .86, 0] }); for (const z of [1.78, -1.78]) b.taper(.2, .28, 1.15, .7, .75, W, { p: [.92 * k, .94, z] }); });
    b.box(1.95, .18, .2, '#cfc4b4', { p: [0, .56, 2.76] }).box(1.9, .18, .2, '#cfc4b4', { p: [0, .58, -2.76] }); b.skull(0, 1.32, 2.6, .75);
  },
  Camper(b, W) {                               // two-tone van with luggage and a surfboard
    b.box(1.7, .2, 4, DARK, { p: [0, .55, 0] }).box(1.92, .72, 4.15, W, { p: [0, .98, 0] }).taper(1.9, .84, 4.05, .9, .92, '#efe2c6', { p: [0, 1.74, 0] }, -.04).box(1.62, .1, 3.5, '#efe2c6', { p: [0, 2.2, -.04] }).box(1.5, .5, .06, GLASS, { p: [0, 1.76, 1.98], r: [-.12, 0, 0] }).box(1.4, .44, .06, GLASS, { p: [0, 1.76, -1.99], r: [.08, 0, 0] });
    both(k => { for (const z of [1.1, .1, -.95]) b.box(.06, .44, .82, GLASS, { p: [.93 * k, 1.76, z], r: [0, 0, .11 * k] }); b.box(.04, .1, 4, '#cfc4b4', { p: [.98 * k, 1.34, 0] }).beam([.72 * k, 2.4, 1.2], [.72 * k, 2.4, -1.6], .06, IRON); for (const z of [1.2, -.2, -1.6]) b.beam([.72 * k, 2.22, z], [.72 * k, 2.42, z], .06, IRON); for (const z of [1.35, -1.35]) b.taper(.2, .28, 1.15, .7, .75, W, { p: [.94 * k, .96, z] }); });
    b.box(.62, .42, .8, '#8b6850', { p: [-.32, 2.46, .5] }).box(.7, .34, .6, '#a33a24', { p: [.3, 2.42, -.2] }).box(.5, .5, .5, WOOD, { p: [-.35, 2.5, -.7] }).taper(.5, .08, 2.6, .9, .8, '#e0a238', { p: [.35, 2.7, -.3], r: [.03, .08, 0] }).cyl(.42, .42, .16, 12, DARK, { p: [0, 1.05, 2.14], r: [Math.PI / 2, 0, 0] }).box(1.95, .2, .18, TRIM, { p: [0, .62, 2.12] }).box(1.95, .2, .18, TRIM, { p: [0, .62, -2.12] });
  },
  Bus(b, W) {                                  // school bus after the end of the world
    b.box(1.8, .3, 7.8, DARK, { p: [0, .78, 0] }).box(2.3, 1.05, 6.5, W, { p: [0, 1.4, -.55] }).taper(2.3, 1, 6.5, .92, .98, GLASS, { p: [0, 2.4, -.55] }).box(2.14, .18, 6.4, W, { p: [0, 2.95, -.55] }).taper(1.9, .85, 1.35, .84, .92, W, { p: [0, 1.4, 3.3] }, -.05).box(1.4, .6, .1, IRON, { p: [0, 1.35, 4] });
    both(k => { for (let i = 0; i < 7; i++) b.box(.12, 1, .16, W, { p: [1.11 * k, 2.4, 2.6 - i * 1.04], r: [0, 0, .09 * k] }); b.box(.05, .12, 6.4, DARK, { p: [1.17 * k, 1.62, -.55], ink: false }).box(.08, .75, 1.6, RUSTED, { p: [1.16 * k, 2.35, .1], r: [0, 0, .08 * k] }).box(.08, .7, 1.2, '#8b8176', { p: [1.15 * k, 2.35, -2.5], r: [0, 0, .08 * k] }); for (let i = 0; i < 9; i++) b.beam([1.15 * k, 1, 2.2 - i * .62], [1.5 * k, 1.05, 2.2 - i * .62], .07, '#c9bfb0'); for (const z of [2.45, -2.45]) b.taper(.3, .34, 1.5, .8, .8, DARK, { p: [1.05 * k, 1.2, z] }); b.beam([.8 * k, 3.05, 1.8], [.8 * k, 3.5, 1.8], .08, IRON).beam([.8 * k, 3.05, -3], [.8 * k, 3.5, -3], .08, IRON).beam([.8 * k, 3.5, 1.8], [.8 * k, 3.5, -3], .08, IRON); });
    b.box(1.1, .5, 1.2, '#8b6850', { p: [-.15, 3.3, .6] }).cyl(.36, .36, 1, 10, RUSTED, { p: [.35, 3.54, -.9] }).cyl(.36, .36, 1, 10, '#a33a24', { p: [-.4, 3.54, -1.2] }).add(new THREE.TorusGeometry(.42, .17, 6, 12), DARK, { p: [0, 3.2, -2.3], r: [Math.PI / 2, 0, 0] }).taper(2.6, .8, .28, .9, .4, RUSTED, { p: [0, .85, 4.2], r: [-.25, 0, 0] }).box(2.3, .3, .2, TRIM, { p: [0, .8, -3.95] }); spikesOn(b, 6, 2.2, .95, 4.28, .5); b.skull(0, 2, 4.02, 1);
  },
};
const LAMPS = { Rally: [.7, .92, 1.99, .95, -1.99], Hotrod: [.62, 1.05, 2.1, .9, -2.35], Hearse: [.78, .95, 2.72, .95, -2.72], Camper: [.7, 1.05, 2.1, 1.05, -2.09], Bus: [.72, 1.4, 4.0, 1.3, -3.82],""")
sub("kind === 'Buggy' ? .35 : .8; add","kind === 'Buggy' ? .35 : kind === 'Hotrod' ? .5 : .8; add")
sub("k === 'Rig' ? 'Olive' : 'White'),","k === 'Rig' ? 'Olive' : k === 'Rally' ? 'Blue' : k === 'Hotrod' ? 'Rust' : k === 'Hearse' ? 'Black' : k === 'Camper' ? 'Teal' : k === 'Bus' ? 'Mustard' : 'White'),")
# the order in the garage: trucks, then cars
sub("const VEH = CONFIG.vehicles, VEH_NAMES = Object.keys(VEH),","const VEH = CONFIG.vehicles, VEH_NAMES = Object.keys(VEH).sort((a, b) => (VEH[a].type === 'Car') - (VEH[b].type === 'Car')),")
cut("b.innerHTML = `<img","b.onclick = () => { Net.setKind(k)","b.innerHTML = `<img alt=\"\" src=\"${SHOTS[k]}\"><b>${k === 'Rig' ? 'War Rig' : k === 'Hotrod' ? 'Hot Rod' : k}</b>`; ")
sub("const v = VEH[k], b = document.createElement('button'), bar = (n, x) => `<span>${n}</span><u style=\"--v:${Math.round(clamp(x, .08, 1) * 100)}%\"></u>`; b.dataset.k","const b = document.createElement('button'); b.dataset.k")
sub("function drawGarage() { ","""function drawGarage() {
  const v = VEH[Net.kind], bar = (n, x) => `<span>${n}</span><u style="--v:${Math.round(clamp(x, .08, 1) * 100)}%"></u>`; if (v) for (const e of document.querySelectorAll('.spec')) e.innerHTML = `<b>${v.type}. ${v.note}</b><i>${bar('Speed', (v.boost - 120) / 95)}${bar('Health', B$.health[Net.kind] / 180)}${bar('Weight', Math.sqrt(v.weight / 9.5))}${bar('Grip', (v.grip * v.turn - .5) / 1.1)}${bar('Tricks', (v.air - .45) / .95)}</i>`;
  """)
sub('<div class="garage" role="radiogroup" aria-label="Vehicle"></div>','<div class="garage" role="radiogroup" aria-label="Vehicle"></div><div class="spec"></div>',0)
sub('</style>','''  .garage { flex-wrap: wrap; width: min(100%, 690px); gap: 7px; margin-bottom: 8px; } .garage button { width: 106px; padding-bottom: 6px; } .garage img { width: 106px; height: 66px; } .garage b { font-size: 13px; }
  .spec { flex: none; margin-bottom: 16px; font-size: 14px; } .spec i { display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: center; font: 600 12px var(--sans); margin-top: 6px; } .spec u { width: 62px; height: 6px; border-radius: 3px; margin-right: 8px; background: linear-gradient(to right, var(--coral) var(--v), rgba(255,245,225,.28) var(--v)); }
  @media (max-height: 860px) { .garage button { width: 92px; padding-bottom: 4px; } .garage img { width: 92px; height: 57px; } .garage { width: min(100%, 610px); } .spec { margin-bottom: 11px; } }
  @media (max-height: 700px) { .garage { flex-wrap: nowrap; width: 100%; } .spec i { display: none; } }
  @media (max-width: 560px) { .garage { flex-wrap: nowrap; width: 100%; } }
  #say { position: absolute; left: 50%; bottom: 168px; transform: translateX(-50%); font-size: 18px; font-weight: 700; font-style: italic; white-space: nowrap; opacity: 0; transition: opacity .2s; } #say.on { opacity: 1; } body.touch #say { bottom: 128px; font-size: 14px; }
  #labels img { width: 32px; height: 32px; opacity: 1; box-shadow: 0 0 0 2px var(--cream); } #labels img:not(:first-child) { display: none; } #labels em.none { display: none; } #labels .guarded u { height: 9px; box-shadow: 0 0 0 2px #ffd23e; }
  #gd { position: absolute; inset: 0; background: #ffc928; transform-origin: left; transform: scaleX(0); transition: transform .15s; }
</style>''')
# ---- map 1.5 km
sub("size: 500,              // the island","size: 300,              // the island")
sub("want = 46 * CONFIG","want = 24 * CONFIG"); sub("made < 60 * CONFIG","made < 26 * CONFIG")
sub("carryDistance: 620, dropRadius","carryDistance: 420, dropRadius"); sub("pickupGap: 85,","pickupGap: 62,")
cut("  for (let i = 0; i < 5; i++) { addRamp('kick', sx - 120","  // and on open ground","""  for (let i = 0; i < 4; i++) { addRamp('kick', sx - 75 + i * 50, sz - 35, 0, 10, 13 + i * 2.2, 2.4 + i * 0.8); addRamp('hump', sx - 75 + i * 50, sz + 45, 0, 12, 26, 2.4 + (i % 3) * 0.7); }
  for (let i = 0; i < 5; i++) { const a = (i / 5 - .3) * Math.PI * 1.1; addRamp('kick', sx + Math.sin(a) * 125, sz + Math.cos(a) * 125, a + Math.PI, 12, 18, 4.2); }
""")
sub("< 170 || CAMPS.some","< 150 || CAMPS.some"); sub("S = 312, view = 760","S = 312, view = 600")
sub("- 420) * .6; if (s < bs)","- 280) * .6; if (s < bs)"); sub("Math.abs(goal - 380) * .25","Math.abs(goal - 270) * .25"); sub(": 400, d = Math.min(near, 160)",": 270, d = Math.min(near, 160)")
sub("< HALF * .72), L = this.fighters()","< HALF * .74), L = this.fighters()")
# ---- battle settings
sub("respawnSeconds: 10, cooldown: 4,","respawnSeconds: 10,     // wrecked cars come back after this\n    cooldown: 0,            // seconds between two powers")
sub("stormStart: 420, stormDamage: 9,                     // metres, health per second outside","stormStart: 0, stormDamage: 9,                       // closing circle: starting radius in metres (0 = off), health per second outside\n    flagShield: 80,         // damage the flag carrier's shield takes before the flag drops")
sub("standSeconds: 150, endSeconds: 14, // Last Stand: the storm closes in over standSeconds","standSeconds: 180, endSeconds: 14, // Last Stand: when time runs out, the healthiest car wins")
sub("    voices: 1.0,            // loudness of the voice lines, 0 = off\n","    commentator: 1.0,       // loudness of the commentator\n    superSeconds: 3, superSpeed: 1.4,                    // Super nitro: this many times the normal nitro speed\n")
sub("Scrapper: 125, Buggy: 80 }","Scrapper: 125, Buggy: 80, Rally: 90, Hotrod: 85, Hearse: 115, Camper: 115, Bus: 180 }")
sub("const PROTOCOL = 4","const PROTOCOL = 5")
# ---- voices out, commentator in
cut("/* Voices come from the speech engine","/* ---- fighters: you","""/* The commentator: recorded lines in commentary.mp3, [start, length, words] for each. The words also show on screen */
const CUES = @@CUES@@;
const Caster = {
  on: load('caster', 1), buf: null, src: null, busy: 0, rank: 0, last: {}, wait: 0,
  fetch() { if (this.asked || !Sound.ctx) return; this.asked = true; fetch('commentary.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => Sound.ctx.decodeAudioData(b)).then(b => { this.buf = b; }).catch(e => console.warn('No commentary sound:', e.message)); },
  say(k, rank = 1, pick) {                     // a more important line cuts off a lesser one; otherwise it is skipped
    if (!this.on || game.mode !== 'play' || !CUES[k]) return; const t = performance.now() / 1000; if (t < this.busy && rank <= this.rank) return; if (t < this.wait && rank < 2) return;
    let i = pick; if (i === undefined) { i = Math.floor(Math.random() * CUES[k].length); if (i === this.last[k]) i = (i + 1) % CUES[k].length; } const c = CUES[k][i]; if (!c) return; this.last[k] = i; this.busy = t + c[1]; this.wait = this.busy + 1.6; this.rank = rank; this.said = k;
    const e = $('say'); e.textContent = c[2]; e.classList.add('on'); clearTimeout(this.timer); this.timer = setTimeout(() => e.classList.remove('on'), c[1] * 1000 + 700);
    const x = Sound.ctx; if (!x || !this.buf) return; try { this.src?.stop(); } catch {} const s = this.src = x.createBufferSource(), g = x.createGain(); s.buffer = this.buf; g.gain.value = 1.5 * B$.commentator; s.connect(g); g.connect(Sound.master); s.start(x.currentTime + .02, c[0], c[1]);
  },
  toggle() { this.on = this.on ? 0 : 1; store('caster', this.on); if (!this.on) { try { this.src?.stop(); } catch {} $('say').classList.remove('on'); } this.draw(); },
  draw() { for (const b of document.querySelectorAll('.cast')) b.textContent = 'Commentator: ' + (this.on ? 'On' : 'Off'); },
  watch() {                                    // things that are easiest to notice by comparing with a moment ago
    const c = M.c; if (c !== this.c) { const was = this.c; this.c = c; if (M.ph === 'flag') { if (c === Me.id) this.say('take_me', 3); else if (isBot(c)) this.say('bot_flag', 2, +c.slice(3)); else if (c) this.say('take', 2); else if (was) this.say(was === Me.id ? 'break_me' : 'break', 3); } }
    const f = M.ph === 'break' && !!M.f; if (f && !this.f) this.say('soon', 2); this.f = f; const low = !Me.dead && Me.hp < Me.max * .3; if (low && !this.low) this.say('low', 1); this.low = low;
    if (M.ph === 'stand') { if (M.a.length === 2 && this.n > 2) this.say('two', 3); this.n = M.a.length; if (M.t < 30 && !this.h) { this.h = true; this.say('hurry', 2); } } else { this.h = false; this.n = 0; }
  },
};

""")
sub("  start() {\n    if (this.ctx) {","  start() {\n    queueMicrotask(() => Caster.fetch()); if (this.ctx) {")
sub("const line = e.l ? CAST[F.kind][3][e.k - 1] : POWERS[e.k].name;","const line = POWERS[e.k].name;"); sub("Voice.say(line, F.kind, F.me ? 1 : near, F.me); ",""); sub("globalThis.speechSynthesis?.getVoices(); ",""); sub("Voice, Pick, SPOTS, POWERS, CAST, on,","Caster, CUES, Pick, SPOTS, POWERS, on,")
sub("health, power-ups, voices, flags","health, power-ups, commentator, flags")
sub("<button class=\"alt\" id=\"bMute2\">","<button class=\"alt cast\"></button><button class=\"alt\" id=\"bMute2\">")
sub("Smash.init(); Battle.init();","Smash.init(); Battle.init(); Caster.draw(); for (const b of document.querySelectorAll('.cast')) b.onclick = () => Caster.toggle();")
sub('  <div id="warn" hidden></div>','  <div id="warn" hidden></div><div id="say"></div>')
sub("else Me.fx.safe = now() + 3; },","else Me.fx.safe = now() + 3; if (!this.hello) { this.hello = true; setTimeout(() => Caster.say('welcome', 1), 1500); } },")
sub("Sound.chime(5); } else notice('Nobody captured the flag', '#9a8f8a'); }","Sound.chime(5); Caster.say(M.w === Me.id ? 'cap_me' : 'cap', 4); } else { notice('Nobody captured the flag', '#9a8f8a'); Caster.say('none', 3); } }")
sub("if (M.ph === 'flag') { Sound.chime(4);","if (M.ph === 'flag') { Caster.say('flag', 3); Sound.chime(4);")
sub("if (M.ph === 'ready' && playing) toast('Last Stand is next. No respawns');","if (M.ph === 'ready') { setTimeout(() => Caster.say('ready', 3), 3500); if (playing) toast('Last Stand is next. No respawns'); }")
sub("if (M.ph === 'stand') { this.clear();","if (M.ph === 'stand') { Caster.say('stand', 4); this.clear();")
sub("if (M.ph === 'end') { if (M.w","if (M.ph === 'end') { Caster.say(M.w === Me.id ? 'win_me' : 'win', 5, M.w === Me.id ? undefined : M.t2 ? 2 : Math.floor(Math.random() * 2)); if (M.w")
sub("if (V.rig) V.rig.root.visible = false; if (V === Me) {","if (V === Me) Caster.say(M.ph === 'stand' ? 'out_me' : 'wreck_me', 4); else if (A === Me) { Caster.say(now() - (this.killAt ?? -99) < 9 ? 'double' : 'kill_me', 3); this.killAt = now(); } else if (V.bot >= 0) Caster.say('bot_wreck', 1, V.bot); else Caster.say('wreck', 1);\n    if (V.rig) V.rig.root.visible = false; if (V === Me) {")
sub("toast('Dodged'); }","toast('Dodged'); Caster.say('dodge', 2); }"); sub("toast('No, you!'); }","toast('No, you!'); Caster.say('back', 2); }")
sub("if (parts.length > 1 || flips || rolls || air > 1.4) Sound","if (flips + rolls > 1 || parts.length > 1 || air > 1.9) Caster.say('stunt', 1); if (parts.length > 1 || flips || rolls || air > 1.4) Sound")
sub("this.scenery(dt); Hud.update(dt);","this.scenery(dt); Hud.update(dt); Caster.watch();")
# ---- shield on the flag carrier
sub("F.hp -= dmg; if (by) F.lastBy = by; if (k !== 'storm') {","if (M.c === F.id && M.ph === 'flag' && k !== 'storm') { this.arm(F); if (F.guard > 0 && dmg > 0) { F.guard = Math.max(0, F.guard - dmg); drop = !F.guard; if (by) F.lastBy = by; const e = [F.id, by || '', k, Math.round(dmg), drop ? 1 : 0]; Net.cast('h', e); this.onHit(...e); if (drop) Fx.ring(F.T.x, F.T.y, F.T.z, 9, '#ffd23e', .6); return; } }\n    drop = false; F.hp -= dmg; if (by) F.lastBy = by; if (k !== 'storm') {")
sub("  // --- damage. Only","  arm(F) { if (M.c === F.id) { if (!F.armed) { F.armed = true; F.guard = B$.flagShield; } } else { F.armed = false; F.guard = 0; } },\n  // --- damage. Only")
sub("if (M.c === F.id) F.fx.invis = 0;","this.arm(F); if (M.c === F.id) F.fx.invis = 0;")
sub("out: false, lay: 0 });","out: false, lay: 0, guard: 0, armed: false });")
sub("this.hurt(O, 8, F.id, 'hook', true);","this.hurt(O, 15, F.id, 'hook');")
sub("const T = F.T, t = now(), sh = on(F, 'shield') || on(F, 'safe');","const T = F.T, t = now(), gold = F.guard > 0, sh = gold || on(F, 'shield') || on(F, 'safe');")
sub("F.bubble.material.color.set(on(F, 'shield') ? '#6fe3e6' : '#fff5e1'); F.bubble.material.opacity = on(F, 'shield') ? .34 : .16;","F.bubble.material.color.set(on(F, 'shield') ? '#6fe3e6' : gold ? '#ffc928' : '#fff5e1'); F.bubble.material.opacity = on(F, 'shield') ? .34 : gold ? .14 + .26 * F.guard / B$.flagShield : .16;")
sub("if (F.dead) b |= 64; return [","if (F.dead) b |= 1024; return [")
sub("F.slots[0] + F.slots[1] * 11 + F.slots[2] * 121 + F.sel * 1331];","F.slots[0] + F.slots[1] * 12 + F.slots[2] * 144 + F.sel * 1728, Math.round(F.guard || 0)];")
sub("unpack(p, hp, bits, s) {","unpack(p, hp, bits, s, g) {"); sub("bits = num(bits, 0, 127); s = num(s, 0, 3992);","bits = num(bits, 0, 2047); s = num(s, 0, 5183); p.guard = num(g, 0, 999) ?? 0;")
sub("p.dead = !!(bits & 64); s |= 0; p.slots = [s % 11, Math.floor(s / 11) % 11, Math.floor(s / 121) % 11]; p.sel = Math.min(2, Math.floor(s / 1331));","p.dead = !!(bits & 1024); s |= 0; p.slots = [s % 12, Math.floor(s / 12) % 12, Math.floor(s / 144) % 12]; p.sel = Math.min(2, Math.floor(s / 1728));")
sub("if (Array.isArray(d[18])) Battle.onBots(p, d[18], d[0], direct); Battle.unpack(p, d[15], d[16], d[17]);","if (Array.isArray(d[19])) Battle.onBots(p, d[19], d[0], direct); Battle.unpack(p, d[15], d[16], d[17], d[18]);")
sub("d.length < 18) return;","d.length < 19) return;")
sub('<i id="hp"></i>','<i id="hp"></i><em id="gd"></em>'); sub("setText($('hpn'),","$('gd').style.transform = `scaleX(${(Me.guard / B$.flagShield).toFixed(3)})`; setText($('hpn'), Me.guard > 0 ? `Flag shield ${Math.ceil(Me.guard)}` :")
# ---- only the loaded power over a car; its shield shows on the bar
cut("const w = `scaleX(${clamp(F.hp / F.max","  },\n};","const q2 = F.guard > 0, w = `scaleX(${clamp(q2 ? F.guard / B$.flagShield : F.hp / F.max, 0, 1).toFixed(2)})`, col = q2 ? '#ffd23e' : F.hp < F.max * .3 ? '#ff5a45' : '#7fdc90'; if (hp.w !== w + col) { hp.w = w + col; hp.firstChild.style.transform = w; hp.firstChild.style.background = col; L.classList.toggle('guarded', q2); } const k = F.slots[F.sel]; if (sl.k !== k) { sl.k = k; sl.className = k ? '' : 'none'; sl.firstChild.src = icon(k); } }\n")
sub("the sign over a car: name, health, three powers, speech","the sign over a car: name, health, loaded power, speech"); sub("el('em', el('img'), el('img'), el('img'))","el('em', el('img'))")
# ---- no cooldown, no circle
sub("cd = clamp((Me.cool - t) / B$.cooldown, 0, 1);","cd = B$.cooldown ? clamp((Me.cool - t) / B$.cooldown, 0, 1) : 0;"); sub("m.fire = B$.cooldown + 1 + Math","m.fire = 4 + Math")
sub("radius() { return M.ph === 'stand' ?","radius() { return !B$.stormStart ? 1e6 : M.ph === 'stand' ?")
sub("if (M.ph === 'stand') { c.beginPath();","if (M.ph === 'stand' && B$.stormStart) { c.beginPath();"); sub("this.storm.visible = M.ph === 'stand'; if (R) {","this.storm.visible = M.ph === 'stand' && B$.stormStart > 0; if (this.storm.visible) {")
sub("if (d(...M.f) > Battle.radius() * .72) return M.f;","if (d(...M.f) > Math.min(330, Battle.radius() * .72)) return M.f;")
sub("if (M.a.length <= 1) {","const best = M.t <= 0 && M.a.map(id => this.byId(id)).sort((a, b) => b.hp / B$.health[b.kind] - a.hp / B$.health[a.kind])[0]; M.t2 = !!best && M.a.length > 1; if (best) M.a = [best.id]; if (M.a.length <= 1) {")
sub("c: '', s: {}, a: [], w: '', b: [] };","c: '', s: {}, a: [], w: '', b: [], t2: false };"); sub("w: M.w, b: M.b }); },","w: M.w, b: M.b, t2: M.t2 ? 1 : 0 }); },"); sub("w: typeof d.w === 'string' ? d.w : '' });","w: typeof d.w === 'string' ? d.w : '', t2: !!d.t2 });")
# ---- Super nitro
sub("""5.500 5.500 0 0 1-.5 11z' },
];""","""5.500 5.500 0 0 1-.5 11z' },
  { name: 'Super nitro',        c: '#e0357a', d: 'M3 3h5l6 9-6 9H3l6-9zM12 3h4l6 9-6 9h-4l6-9z' },
];""") if "5.500 5.500 0 0 1-.5 11z' },\n];" in s else sub("name: 'Eat my dust',","name: 'Eat my dust',")
if 'Super nitro\',' not in s:
    i=s.index("name: 'Eat my dust'"); j=s.index("\n];",i); s=s[:j]+"\n  { name: 'Super nitro',        c: '#e0357a', d: 'M3 3h5l6 9-6 9H3l6-9zM12 3h4l6 9-6 9h-4l6-9z' },"+s[j:]
sub("SHIELD, JAM, CLOUD] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];","SHIELD, JAM, CLOUD, SUPER] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];"); sub("* 13 + 5) * 9.999);","* 13 + 5) * 10.999);")
sub("'mush', 'safe'], VOID = { invis: 0,","'mush', 'safe', 'super'], VOID = { super: 0, invis: 0,")
sub("T.boosting = !!input.boost && T.boost > 0 && input.throttle > 0 && !on(Me, 'jam');","const sup = on(Me, 'super') && game.mode !== 'title'; T.boosting = ((!!input.boost && T.boost > 0) || sup) && input.throttle > 0 && !on(Me, 'jam');")
sub("if (T.boosting && game.mode !== 'title') T.boost","if (T.boosting && !sup && game.mode !== 'title') T.boost"); sub("(T.boosting ? C.boostSpeed : C.topSpeed) / 3.6 *","(T.boosting ? C.boostSpeed * (sup ? B$.superSpeed : 1) : C.topSpeed) / 3.6 *"); sub("(T.boosting ? C.boostEngine : 0)","(T.boosting ? C.boostEngine * (sup ? 3 : 1) : 0)")
sub("  if (h('tBoost')) input.throttle = 1;","  if (h('tBoost') || on(Me, 'super')) input.throttle = 1;")
sub("const was = T.boosting; const sup","const was = T.boosting, sup") if "const was = T.boosting; const sup" in s else None
sub("if (T.boosting && t - (T.boostAt ?? -9) < B$.dodgeWindow)","if (T.boosting && (on(O, 'super') || t - (T.boostAt ?? -9) < B$.dodgeWindow))")
sub("    else if (e.k === CLOUD) this.clouds","    else if (e.k === SUPER) { if (F.local) { F.fx.super = t + B$.superSeconds; F.T.boostAt = t; const T = F.T; T.vx += Math.sin(T.yaw) * 12; T.vz += Math.cos(T.yaw) * 12; } if (F.me) { cam.shake = .5; Caster.say('super', 2); } Sound.blip('sawtooth', 70, 420, .9, .35 * near); }\n    else if (e.k === CLOUD) this.clouds")
sub("want = !on(b, 'jam') && T.boost > 0 &&","sup = on(b, 'super'), want = sup || !on(b, 'jam') && T.boost > 0 &&"); sub("T.boost = Math.max(0, T.boost - h / CONFIG.boost.seconds); } const top = (T.boosting ? V.boost : V.top)","if (!sup) T.boost = Math.max(0, T.boost - h / CONFIG.boost.seconds); } const top = (T.boosting ? V.boost * (sup ? B$.superSpeed : 1) : V.top)"); sub("(T.boosting ? 1.8 : 1) * thr","(sup ? 3.5 : T.boosting ? 1.8 : 1) * thr")
sub("const has = k => b.slots.indexOf(k),","const far = m.goal ? Math.hypot(m.goal[0] - T.x, m.goal[1] - T.z) : 0, has = k => b.slots.indexOf(k),"); sub("if (has(PUSH) >= 0 && close(22))","if (has(SUPER) >= 0 && (inc || (far > 140 && T.speed > 15))) return go(SUPER, 1); if (has(PUSH) >= 0 && close(22))")
sub("    if (F.hp < F.max * .35 && Math","    if (T.boosting && F.V) { const s2 = on(F, 'super'), z = -(F.V.wb + 1.1); for (let i = Math.random() < dt * (s2 ? 150 : 70) ? 2 : 0; i > 0; i--) for (const k of [.45, -.45]) { const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw); Dust.emit(T.x + sn * z + cs * k, T.y + .75, T.z + cs * z - sn * k, T.vx * .6 - sn * 9, .4, T.vz * .6 - cs * 9, { life: s2 ? .34 : .2, size: s2 ? .95 : .6, grow: -.6, alpha: 1, gravity: 0, drag: 1, color: s2 ? (i % 2 ? [.95, .35, .75] : [.55, .85, 1]) : (i % 2 ? [1, .55, .15] : [1, .85, .4]) }); } }\n    if (F.hp < F.max * .35 && Math")
sub("['Granny Torque', 'Buggy', 'Mustard'], ['Captain Clunk', 'Scrapper', 'Rust']","['Granny Torque', 'Hearse', 'Black'], ['Captain Clunk', 'Bus', 'Mustard']"); sub("['Sir Skids', 'Interceptor', 'Black']","['Sir Skids', 'Interceptor', 'Blue']")
sub("Grab power-ups, and fill","Grab power-ups, and fill")
s=s.replace('@@CUES@@',open('/tmp/w/tts/cues.json').read())
open('index.html','w').write(s)
sub("return M.f; if (near) return [near[1].T.x, near[1].T.z]; }","return M.f; }")
s=s.replace('</style>','''  @media (max-width: 720px), (max-height: 480px) { .spec i { display: none; } }
  @media (min-height: 481px) and (max-height: 790px) { .menu .lead { font-size: 14px; line-height: 1.4; margin: 6px 0 10px; } .menu h1 { font-size: 46px; } .keys { font-size: 12.5px; gap: 4px 12px; margin-bottom: 10px; } .you { margin-bottom: 9px; } .netline { margin-top: 10px; } }
</style>''',1)
open('index.html','w').write(s)
s=s.replace('</style>','''  body.still #say, .still #say { display: none; } @media (max-width: 560px) { body.touch #say { bottom: auto; top: 252px; width: 88%; text-align: center; white-space: normal; } }
</style>''',1)
open('index.html','w').write(s)
