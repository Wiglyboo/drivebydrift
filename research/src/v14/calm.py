CSS='''
  /* A calm screen: nothing in the middle while you drive */
  #toast { left: 50%; right: auto; top: 100px; transform: translateX(-50%); padding: 4px 18px 5px; font: 600 21px/1.2 var(--text); text-transform: none; white-space: nowrap; background: var(--plate); transition: opacity .25s; } #toast.on { transform: translateX(-50%); } #hud:has(#bty:not([hidden])) #toast { top: 130px; }
  #toast.count { top: 30%; padding: 0; font: 800 clamp(70px, 12vh, 130px)/1 var(--big); background: none; text-shadow: 0 4px 0 rgba(28,21,18,.55); }
  #gain { position: absolute; left: calc(100% + 10px); top: 8px; font: 800 30px/1 var(--big); color: var(--hazard); white-space: nowrap; opacity: 0; text-shadow: 0 2px 0 rgba(28,21,18,.6); } #gain.on { animation: gain 1.8s ease-out; } @keyframes gain { 0% { opacity: 0; transform: translateX(-8px); } 12%, 70% { opacity: 1; transform: none; } 100% { opacity: 0; } } #stats { clip-path: none; background: none; } #rank { clip-path: polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px); } #stats > #rank + div { background: var(--plate); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%); }
  #slots .got { animation: got .45s ease-out; } @keyframes got { 40% { transform: scale(1.18); } }
  #dead:not(.tv) { top: 24%; padding: 9px 0 11px; } #dead:not(.tv) b { font-size: clamp(38px, 5vw, 62px); }
  /* Health above, nitro below: two bars with a sign each. The dial only shows speed */
  .meter { position: relative; margin-top: 7px; padding: 4px 4px 4px 34px; height: 24px; background: var(--plate); clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); } .meter svg { position: absolute; left: 13px; top: 50%; width: 16px; height: 16px; transform: translateY(-50%); } .meter > div { height: 100%; background: rgba(246,233,207,.13); overflow: hidden; }
  #hpbar.meter::after { left: 34px; } #hpbar #hpn { left: calc(50% + 15px); } #nitro { height: 21px; margin-top: 4px; } #nitro svg { color: #5fc8ff; } #nitroBar { display: block; height: 100%; background: #35aef0; transform-origin: left; transform: scaleX(0); } #nitro.on { background: #14506f; } #nitro.on #nitroBar { background: #a8e6ff; } #nitro span { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); font-size: 14px; line-height: 1; } #nitro.low span { opacity: .6; }
  body.touch .meter { padding-left: 24px; height: 18px; margin-top: 4px; } body.touch .meter svg { left: 8px; width: 12px; height: 12px; } body.touch #hpbar.meter::after { left: 24px; } body.touch #nitro { height: 14px; margin-top: 3px; } body.touch #nitro span { display: none; }
  @media (max-width: 1020px), (max-height: 480px) { #toast, #hud:has(#bty:not([hidden])) #toast { top: 88px; font-size: 17px; padding: 2px 13px 3px; } #toast.count, #hud:has(#bty:not([hidden])) #toast.count { top: 30%; padding: 0; font-size: 70px; } #gain { font-size: 22px; } }
  @media (max-width: 640px) { #toast, #hud:has(#bty:not([hidden])) #toast { top: 160px; left: 16px; transform: none; } #toast.on { transform: none; } #toast.count, #hud:has(#bty:not([hidden])) #toast.count { left: 50%; transform: translateX(-50%); } #gain { left: 0; top: calc(100% + 118px); } body.touch #speedo { top: 200px; } body.touch #notices { top: 336px; } body.touch #mine { bottom: 310px; } }
'''
def calm(sub):
    sub("</style>",CSS+"</style>")
    # trick log and combo display
    sub('  <div id="combo"><div class="mult" id="mult">x1.0</div><div class="pts" id="pts"></div><div class="bar"><i id="comboBar"></i></div></div>\n  <div id="pops" aria-hidden="true"></div>\n','')
    sub('<p id="place">Scrap Arena</p></div></div>','<p id="place">Scrap Arena</p></div><b id="gain" aria-hidden="true"></b></div>')
    import re
    global S
    a="const pops = []; function pop(a, b) {"
    sub("const pops = []; function pop(a, b) {          // short list of the latest tricks, newest on top\n  const L = $('pops'); let e = pops.length < 4 ? document.createElement('div') : pops.pop(); if (!e.children.length) e.append(document.createElement('span'), document.createElement('b')); e.children[0].textContent = a; e.children[1].textContent = b; e.className = ''; L.prepend(e); void e.offsetWidth; e.className = 'on'; pops.unshift(e);\n}",
        "let gained = 0, gainAt = -9; function gain(n) { const e = $('gain'), t = now(); gained = t - gainAt < 1 ? gained + n : n; gainAt = t; e.textContent = '+' + gained; e.className = ''; void e.offsetWidth; e.className = 'on'; }   // match points you just won, beside your score\nfunction tip(s) { Hud.tip = s; Hud.tipTo = now() + 1.6; Hud.t = 0; }   // a few words above your weapons")
    sub("function toast(s) { const e = $('toast'); e.textContent = s;","function toast(s, big) { const e = $('toast'); e.textContent = s; e.classList.toggle('count', !!big);")
    sub("; if (name) pop(name, '');\n",";\n")
    sub("if (n < LATE) pop(`${ord(n)} in the zone`, '+' + this.prize(n)); toast(n === 1 ? 'You’re first! Wreck whoever comes' : 'You’re in. Wreck them');","if (n < LATE) gain(this.prize(n));")
    sub("if (prize) pop('Bounty', '+' + prize); pop(`Wrecked ${V.name}`, pay ? '+' + pay : '');","if (pay) gain(pay + prize);")
    sub("{ toast('Wipeout'); game.combo = 1; game.chain = 0; }","{ game.combo = 1; game.chain = 0; }")
    sub("G.told = true; toast('New stunt record');","G.told = true;")
    # messages that go beside the weapons, or away
    sub("toast('Your health is full')","tip('Your health is full')"); sub("toast('Both slots are full')","tip('Both slots are full')")
    sub("if (!F.slots[F.sel]) F.sel = free; } if (F.me) { Sound.chime(2); toast(POWERS[k].name); Hud.t = 0; }","if (!F.slots[F.sel]) F.sel = free; } if (F.me) { Sound.chime(2); if (INSTANT.has(k)) tip(POWERS[k].name); else { const e = $('slots').children[free]; e.classList.remove('got'); void e.offsetWidth; e.classList.add('got'); } Hud.t = 0; }")
    sub("toast('There’s a bounty on you'); Sound.chime(4); } else notice(`Bounty on ${F.name}: ${this.bounty()} extra points`, '#ffc928');","Sound.chime(4); }")
    sub("else if (n === 1) notice(`${F.name} got there first`, PAINTS[F.paint]);","")
    sub("if (was === 'fight' && lead) notice(lead, PAINTS[w.paint]); ","")
    sub("if (playing) toast(this.inZone(Me) ? 'Race over. Wreck them all' : 'Too late for the bonus. Get in the zone'); ","")
    sub("toast(was === 'start' ? 'Go!' : `Zone ${M.i + 1} is marked. Get there first`)","{ if (was === 'start') toast('Go!', 1); else toast(`Zone ${M.i + 1} is marked`); }")
    sub("toast(String(left))","toast(String(left), 1)")
    sub(" toast('Dodged');"," tip('Dodged');"); sub("toast(s); Sound.blip('square', 160","tip(s); Sound.blip('square', 160"); sub(" toast('Lights out!');",""); sub(" toast('No, you!');","")
    sub("toast('Nothing on ' + 'QE'[i])","tip('Nothing on ' + 'QE'[i])"); sub("toast(i ? 'Reloading missiles' : 'Minigun overheated')","0")
    sub("'Reloading missiles' : '');","'Reloading missiles' : t < this.tipTo ? this.tip : '');")
    sub("notice(A ? `${nm(A)} wrecked","if (A === Me || V === Me) notice(A ? `${nm(A)} wrecked"); sub("else if (prize) notice(`${A.name} took the bounty: ${prize} points`, '#ffc928');","")
    sub("while ($('notices').children.length > 4)","while ($('notices').children.length > 2)"); sub("setTimeout(() => e.remove(), 400); }, 5500)","setTimeout(() => e.remove(), 400); }, 3500)")
    # your own car stays visible when a power goes off
    sub("if (near > 0) { Fx.badge(F, e.k);","if (near > 0 && !F.me) { Fx.badge(F, e.k);")
    # gauge = speed. nitro = its own bar
    sub('''      <path d="M68 145A54.500 54.500 0 1 1 152 145" stroke="#000" stroke-opacity=".5" stroke-width="8" pathLength="100"/>
      <path id="boostBar" d="M68 145A54.500 54.500 0 1 1 152 145" stroke="#ff6a2b" stroke-width="8" pathLength="100" stroke-dasharray="0 200"/>\n''','')
    sub('<div id="hpbar"><i id="hp"></i><span id="hpn">100</span></div>','<div id="hpbar" class="meter" title="Health"><svg viewBox="0 0 24 24"><path d="M12 21 3 12.500a5.700 5.700 0 0 1 9-7 5.700 5.700 0 0 1 9 7z"/></svg><div><i id="hp"></i></div><span id="hpn">100</span></div>\n    <div id="nitro" class="meter" title="Nitro"><svg viewBox="0 0 24 24"><path d="M14 1 4 14h6l-2 9 12-14h-7z"/></svg><div><i id="nitroBar"></i></div><span>Nitro (Shift)</span></div>')
    sub("$('arc').setAttribute('stroke', T.boosting ? '#ff6a2b' : '#f6e9cf'); ","")
    sub("Math.round(share * 200) / 2 + (T.boosting ? 1000 : 0);","Math.round(share * 200) / 2;")
    sub("$('boostBar').setAttribute('stroke-dasharray', `${nitro} 200`); }","$('nitroBar').style.transform = `scaleX(${nitro / 100})`; $('nitro').classList.toggle('low', nitro < 3); } if (gauge.on !== T.boosting) { gauge.on = T.boosting; $('nitro').classList.toggle('on', T.boosting); }")
    sub("  const on = G.combo > 1.01 || G.drift > 20; $('combo').classList.toggle('on', on); $('comboBar').style.transform = `scaleX(${clamp(G.grace / CONFIG.stunts.comboSeconds, 0, 1).toFixed(3)})`;\n","")
    sub("  if (on) { setText($('mult'), 'x' + G.combo.toFixed(1)); setText($('pts'), G.drift > 20 ? `Drifting ${fmt(G.drift * G.combo)}` : `Combo ${fmt(G.chain)}`); }\n","")
    # come back where it happened, or on the track beside it, facing the zone
    sub("  spawnPoint(F) {  ","""  comeBack(F) {                                // wrecked in the zone: the same spot. Wrecked on the way, or the battle moved on meanwhile: the nearest bit of track, pointing at the zone
    const Z = M.f, [wx, wz] = F.fell, L = this.fighters().filter(o => o !== F && !o.dead), gap = (x, z) => Math.min(99, ...L.map(o => Math.hypot(o.T.x - x, o.T.z - z))), away = Math.hypot(wx - Z[0], wz - Z[1]);
    const free = (x, z, r) => { if (inland(x, z) < 45 || RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < q.R + 3) || OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < Math.min(o[2], 9) + 2)) return false; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = loaded.get(ckey(Math.floor(x / CHUNK) + i, Math.floor(z / CHUNK) + j)); if (c && c.solids.some(s => s.t > .3 && Math.hypot(s.x - x, s.z - z) < s.r + 4)) return false; } return gap(x, z) > r; };
    if (away >= B$.zoneRadius) { let best = null, bd = 1e9; for (const R of ROADS) for (let j = 0; j + 1 < R.pts.length; j++) { const p = R.pts[j], q = R.pts[j + 1], d = Math.hypot(p.x - wx, p.z - wz) + (Math.hypot(p.x - Z[0], p.z - Z[1]) > away + 60 ? 300 : 0) + (gap(p.x, p.z) < 9 ? 40 : 0) + (1 - Math.abs((q.x - p.x) * (Z[0] - p.x) + (q.z - p.z) * (Z[1] - p.z)) / (Math.hypot(q.x - p.x, q.z - p.z) * Math.hypot(Z[0] - p.x, Z[1] - p.z) || 1)) * 90; if (d < bd && inland(p.x, p.z) > 45) { bd = d; const w = Math.atan2(q.x - p.x, q.z - p.z); best = [p.x, p.z, (Z[0] - p.x) * Math.sin(w) + (Z[1] - p.z) * Math.cos(w) < 0 ? w + Math.PI : w]; } } if (best && bd < 90) return best; }
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = i ? 5 + i * 1.4 : 0, x = wx + Math.sin(a) * r, z = wz + Math.cos(a) * r; if (free(x, z, 9)) return [x, z, Math.atan2(Z[0] - x, Z[1] - z)]; } return null;
  },
  spawnPoint(F) {  """)
    sub("let best = null, bd = -1e9; const L = this.fighters().filter(o => o !== F && !o.dead), Z = M.f,","if (F.fell && M.f) { const p = this.comeBack(F); if (p) return p; } let best = null, bd = -1e9; const L = this.fighters().filter(o => o !== F && !o.dead), Z = M.f,")
