import base64,glob,re
def ui(s,sub):
    pass
def apply(s):
    b64=lambda p: base64.b64encode(open(glob.glob('/tmp/w/fonts/'+p)[0],'rb').read()).decode()
    css=open('ui.css').read().replace('@@STENCIL@@',b64('*big-shoulders*/package/files/*display-latin-800-normal.woff2')).replace('@@SAIRA@@',b64('*saira-extra*/package/files/saira-extra-condensed-latin-600-normal.woff2'))
    a=s.index('<style>\n')+8; b=s.index('</style>'); s=s[:a]+css+s[b:]
    a=s.index('<canvas id="view">'); b=s.index('<script type="module">'); s=s[:a]+open('ui.html').read()+s[b:]
    def sub(x,y,n=1):
        nonlocal s
        c=s.count(x)
        if c!=n: raise SystemExit(f'!! ui count {c}: {x[:100]}')
        s=s.replace(x,y)
    sub("""function fatal(msg) { $('bStart').textContent = 'Can’t start'; document.querySelector('#start .lead').textContent = msg; }""","""function fatal(msg) { $('boot').classList.add('stop'); $('bootText').textContent = msg; }""")
    # speed gauge
    a=s.index("  setText($('kmh'), String(Math.round(kmh)));"); b=s.index("  const on = G.combo > 1.01 || G.drift > 20;")
    s=s[:a]+"""  const share = clamp(kmh / (DRIVE.boostSpeed + heavy(car) * CONFIG.truck.momentum), 0, 1), nitro = Math.round(T.boost * 100), rev = Math.round(share * 200) / 2 + (T.boosting ? 1000 : 0); setText($('kmh'), String(Math.round(kmh)));
  if (gauge.rev !== rev) { gauge.rev = rev; $('arc').setAttribute('stroke-dasharray', `${rev % 1000} 200`); $('arc').setAttribute('stroke', T.boosting ? '#ff6a2b' : '#f6e9cf'); $('needle').style.transform = `rotate(${(-130 + (rev % 1000) * 2.6).toFixed(1)}deg)`; } if (gauge.nitro !== nitro) { gauge.nitro = nitro; $('boostBar').setAttribute('stroke-dasharray', `${nitro} 200`); }
"""+s[b:]
    sub("let hudTick = 0;","let hudTick = 0; const gauge = { rev: -1, nitro: -1 };")
    sub("drawMap(); if (BigMap.open) BigMap.draw();","if (hudTick % 8 === 1) { drawMap(); if (BigMap.open) BigMap.draw(); }")
    # standing, zone marks, bounty tag
    sub("""setText($('best'), `${ord(Battle.rank(Me.id))} of ${Battle.fighters().length}, ${Battle.kills(Me.id)} wreck${Battle.kills(Me.id) === 1 ? '' : 's'}`);""","""{ const o = ord(Battle.rank(Me.id)), R = $('rank').children, k = Battle.kills(Me.id), P = $('pips'); setText(R[0], o.slice(0, -2)); setText(R[1], o.slice(-2)); setText(R[2], '/' + Battle.fighters().length); setText($('best'), `${k} wreck${k === 1 ? '' : 's'}`); while (P.children.length < B$.zones) P.append(document.createElement('i')); [...P.children].forEach((e, i) => { const c = M.ph === 'end' || i < M.i ? 'done' : i === M.i && M.ph !== 'start' ? 'now' : ''; if (e.className !== c) e.className = c; }); }""")
    sub("setText(e, H === Me ? `Bounty on you: ${Battle.bounty()}` : `Bounty on ${H.name}: ${Battle.bounty()}`);","setText(e.firstChild, H === Me ? 'Bounty on you' : `Bounty on ${H.name}`); setText(e.lastChild, '+' + Battle.bounty());")
    # leaderboard with your own row
    sub("f = [...this.players.values(), ...Battle.bots.values()].filter(p => p.met).sort((a, b) =>","f = [...this.players.values(), ...Battle.bots.values(), Me].filter(p => p.met || p.me).sort((a, b) =>")
    sub("b.append(document.createElement('i'), document.createElement('b'), document.createElement('span'), document.createElement('small')); b.onclick = () => { Battle.follow(0, b.dataset.id); b.blur(); };","b.append(...['i', 'em', 'b', 'span', 'small'].map(t => document.createElement(t))); b.onclick = () => { if (b.dataset.id !== Me.id) Battle.follow(0, b.dataset.id); b.blur(); };")
    sub("const [dot, nm, sc, sub] = b.children,","const [dot, no, nm, sc, sub] = b.children,")
    sub("setText(nm, p.name); setText(sc, p.live ? String(fl(p)) : '');","setText(no, p.live ? String(i + 1) : ''); b.className = (p.me ? 'me ' : '') + (!p.live || p.dead ? 'out ' : '') + (p.id === M.h ? 'gold' : ''); b.title = p.me ? '' : 'Watch while you are wrecked'; setText(nm, p.me ? 'You' : p.name); setText(sc, p.live ? String(fl(p)) : 'In the menu');")
    # sound and settings
    sub("$('bMute').textContent = m ? 'Unmute' : 'Mute'; $('bMute2').textContent = m ? 'Unmute' : 'Mute'; },","$('bMute').classList.toggle('muted', m); Menu.draw(); },\n  volume(v) { CONFIG.volume = v; store('volume', v); if (this.ctx && !this.muted) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .03); },")
    sub("  $('bQual').textContent = q === 'Medium' ? 'Med' : q; $('bQual2').textContent = $('bQual3').textContent = 'Quality: ' + q; resize();","  Menu.draw(); resize();")
    sub("const nextQuality = () => setQuality(QUALS[(QUALS.indexOf(quality) + 1) % QUALS.length]);","""CONFIG.volume = clamp(+load('volume', CONFIG.volume) || 0, 0, 1);
const Menu = {                                 // settings and help open over the start and pause screens
  open(id) { for (const e of document.querySelectorAll('.sheet')) e.hidden = e.id !== id; if (id) { this.draw(); $(id).querySelector('.done').focus({ preventScroll: true }); $(id).querySelector('.done').blur(); } },
  get up() { return !!document.querySelector('.sheet:not([hidden])'); },
  pick(id, list, now, set) { const e = $(id); while (e.children.length < list.length) e.append(document.createElement('button')); list.forEach(([label, v], i) => { const b = e.children[i]; b.textContent = label; b.setAttribute('aria-pressed', v === now); b.onclick = () => { set(v); this.draw(); b.blur(); }; }); },
  draw() {
    if (!this.ready) return; this.pick('oQual', [['Low', 'Low'], ['Medium', 'Medium'], ['High', 'High']], quality, setQuality); this.pick('oFps', [['30', 30], ['60', 60], ['Unlimited', 0]], fps, v => { fps = v; store('fps', v); perf.n = perf.sum = 0; });
    this.pick('oMute', [['On', false], ['Off', true]], !!Sound.muted, v => Sound.mute(v)); this.pick('oCam', [['On', 1], ['Off', 0]], cam.mouse ? 1 : 0, v => { cam.mouse = v; store('mousecam', v); }); $('oVol').value = Math.round(CONFIG.volume * 100);
  },
  step(d) { const i = VEH_NAMES.indexOf(Net.kind); Net.setKind(VEH_NAMES[(i + d + VEH_NAMES.length) % VEH_NAMES.length]); for (const b of document.querySelectorAll('.garage [aria-checked=true]')) if (b.offsetParent) b.scrollIntoView({ block: 'nearest', inline: 'center' }); this.tick(1); },
  tick(n) { Sound.blip(n ? 'square' : 'triangle', n ? 190 : 420, n ? 80 : 400, n ? .07 : .03, n ? .09 : .035); },
  start() {
    this.ready = true; this.draw(); $('oVol').oninput = e => Sound.volume(e.target.value / 100); for (const b of document.querySelectorAll('[data-open]')) b.onclick = () => { this.open(b.dataset.open); b.blur(); }; for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => this.open('');
    for (const e of document.querySelectorAll('.sheet')) e.addEventListener('pointerdown', q => { if (q.target === e) this.open(''); });
    addEventListener('pointerover', e => { const b = e.target.closest?.('.menu button, .sheet button'); if (b && b !== this.on && e.pointerType === 'mouse') this.tick(0); this.on = b; }); addEventListener('click', e => { if (e.target.closest?.('.menu button, .sheet button')) { Sound.start(); this.tick(1); } });
    { const c = document.createElement('canvas'), n = c.width = c.height = 180, g = c.getContext('2d'); for (let i = 0; i < 900; i++) { const a = Math.random(); g.fillStyle = `rgba(${a > .5 ? '255,220,180' : '0,0,0'},${(.02 + Math.random() * .05).toFixed(3)})`; g.fillRect(Math.random() * n, Math.random() * n, 1 + Math.random() * (a > .9 ? 50 : 3), 1 + Math.random() * 1.5); } document.documentElement.style.setProperty('--metal', `url(${c.toDataURL()})`); }   // brushed, scratched metal for the panels
    let grab = null; canvas.addEventListener('pointerdown', e => { if (game.mode === 'title') grab = e.clientX; }); addEventListener('pointermove', e => { if (grab === null) return; cam.spin -= (e.clientX - grab) * .008; grab = e.clientX; cam.held = 3; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { grab = null; });
    $('boot').remove();
  },
};""")
    sub("if (!playing) return;\n  keys.add(e.code);","""if (!playing) { if (!Menu.up && game.mode === 'title') { if (e.code === 'ArrowLeft' || e.code === 'KeyA') Menu.step(-1); if (e.code === 'ArrowRight' || e.code === 'KeyD') Menu.step(1); if (e.code === 'Enter' && document.activeElement === document.body) $('bStart').click(); } return; }
  keys.add(e.code);""")
    sub("{ if (BigMap.open) BigMap.show(false); else if (playing)","{ if (Menu.up) Menu.open(''); else if (BigMap.open) BigMap.show(false); else if (playing)")
    # garage view on the title screen
    sub("if (game.mode === 'title') autopilot(); else readInput();","if (game.mode === 'title') { input.throttle = input.steer = 0; input.brake = 0; input.hand = true; input.boost = false; } else readInput();")
    a=s.index("let pilot = 0;"); b=s.index("}\n",s.index("function autopilot()"))+2; s=s[:a]+s[b:]
    a=s.index("{ const P = ROADS[0].pts, i = CONFIG.world.titleSpot"); b=s.index("\n",a); s=s[:a]+"{ const c = SITES[0], [x, z] = fromCamp(c, ...CONFIG.world.titleSpot); Object.assign(truck, { x, z, yaw: c.yaw + .6 }); }   // the start screen is a garage in the open"+s[b:]
    s=re.sub(r"titleSpot: 30,[^\n]*","titleSpot: [@@X@@, @@Z@@],     // where the start screen shows your vehicle, measured from the middle of the arena",s)
    a=s.index("  // Behind the title menu"); b=s.index("  Dust.points.material.uniforms.uScale.value")
    s=s[:a]+"""  // On the start screen the camera circles the parked vehicle. Dragging turns it by hand
  if (title) {
    const tall = innerWidth < innerHeight || innerWidth < 640; if ((cam.held = Math.max(0, (cam.held || 0) - dt)) <= 0) cam.spin += dt * .13; const R = (6.4 + car.wb * 3.1 + car.wr * 2) * (tall ? 1.5 : 1), a = cam.spin, x = T.x + Math.sin(a) * R, z = T.z + Math.cos(a) * R;
    camera.position.set(x, Math.max(T.y + R * .27, groundAt(x, z) + 1), z); camera.lookAt(T.x, T.y + 1 + car.wr * .5, T.z); if (camera.fov !== 34) { camera.fov = 34; camera.updateProjectionMatrix(); }
    const w = innerWidth, h = innerHeight; camera.setViewOffset(w, h, 0, h * (tall ? .17 : .07), w, h); cam.titled = true;
  } else if (cam.titled) { cam.titled = false; camera.clearViewOffset(); camera.fov = cam.fov; camera.updateProjectionMatrix(); }
"""+s[b:]
    sub("slide: 1, turn: 0,","spin: @@SPIN@@, turn: 0,")
    # vehicle card
    sub("e.innerHTML = `<b>${v.type}. ${v.note}</b><i>","e.innerHTML = `<h3>${VEH_LABEL(Net.kind)}</h3><p>${v.note}</p><i>")
    sub("const SHOTS = {};","const SHOTS = {}, VEH_LABEL = k => k === 'Rig' ? 'War Rig' : k === 'Hotrod' ? 'Hot Rod' : k;")
    sub("${k === 'Rig' ? 'War Rig' : k === 'Hotrod' ? 'Hot Rod' : k}</b>","${VEH_LABEL(k)}</b>")
    # results and pause wording
    sub("$('pauseInfo').textContent = `${fmt(Battle.points(Me.id))} points, ${ord(Battle.rank(Me.id))} place. Stunt score ${fmt(score())}, best ${fmt(game.best.score)}. ${game.smashed} things smashed.`;","$('pauseInfo').textContent = `${ord(Battle.rank(Me.id))} place with ${fmt(Battle.points(Me.id))} points. Stunt score ${fmt(score())}, best ${fmt(game.best.score)}.`;")
    sub("function resume() {","function resume() { Menu.open('');")
    # buttons
    sub("$('bNew').onclick = () => { newRun(); Sound.start(); last = performance.now(); };\n","$('bQuit').onclick = () => { saveBest(); location.reload(); };\n")
    a=s.index("{ const draw = () => { $('bCam')"); b=s.index("\n",a); s=s[:a]+"cam.mouse = load('mousecam', 1);"+s[b:]
    sub("$('bMute').onclick = $('bMute2').onclick =","$('bMute').onclick =")
    a=s.index("$('bQual').onclick ="); b=s.index("\n",a)+1; s=s[:a]+s[b:]
    sub("$('bStart').textContent = 'Start driving'; $('bStart').disabled = false;","$('bStart').textContent = 'Race'; $('bStart').disabled = false; Menu.start();")
    sub("Your best stunt score: ${","Best stunt score: ${")
    sub('mx = 1 - Math.min(480 / w, .55)','mx = 1 - Math.min(620 / w, .55)'); sub('1 - Math.min(440 / w, .5)','1 - Math.min(620 / w, .5)')
    s=s.replace("system-ui, sans-serif'","Saira, system-ui, sans-serif'")
    for k,v in dict(X='14',Z='-26',SPIN='2.4').items(): s=s.replace(f'@@{k}@@',v)
    for w in ["'bQual","'bMute2'","'bCam'","'bNew'","nextQuality","cam.slide","autopilot","pilot ="]:
        if w in s: raise SystemExit('left over '+w+' '+s[max(0,s.index(w)-80):s.index(w)+60])
    return s
