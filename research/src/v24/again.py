# end of a match: Restart or Main menu with a countdown, see-through leaderboard. final.html (camera + arena) -> final2.html
s=open('/tmp/w/v24/prev.html').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub('<span>Points</span></p><ol></ol></div>','<span>Points</span></p><ol></ol><nav id="after"><button id="bAgain">Restart</button><button id="bMenu">Main menu</button><small></small></nav></div>')
sub("endSeconds: 16,","endSeconds: 15,",3)
# --- look
sub("  #board.live { width: min(560px, 80vw);","""  #board { background: rgba(28,21,18,.34); text-shadow: 0 1px 3px rgba(20,14,11,.9); } #board li { background: rgba(28,21,18,.36); } #board li:first-child { background: rgba(255,194,31,.82); text-shadow: none; } #board li.me:not(:first-child) { background: rgba(246,233,207,.80); text-shadow: none; } #board p { opacity: 1; } #board small { opacity: .9; }
  #after { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; padding: 0 20px 18px; margin-top: -8px; pointer-events: auto; } #board.live #after { display: none; } #after button { padding: 11px 16px 12px; font: 800 34px/.95 var(--big); text-transform: uppercase; background: rgba(28,21,18,.62); color: var(--bone); } #after #bAgain { background: var(--flame); color: var(--soot); text-shadow: none; } #after button:hover, #after #bAgain:hover { background: var(--hazard); color: var(--soot); text-shadow: none; } #after #bAgain:disabled { background: var(--moss); cursor: default; } #board #after small { grid-column: 1 / 3; text-align: center; font-size: 20px; opacity: 1; }
  #board.live { width: min(560px, 80vw);""")
sub("z-index: 7; background: rgba(28,21,18,.88); }","z-index: 7; background: rgba(28,21,18,.34); }")
sub("#board.live li:first-child:not(.me) { background: rgba(246,233,207,.07); color: var(--bone); } #board.live li.me { background: var(--bone); color: var(--soot); }","#board.live li:first-child:not(.me) { background: rgba(28,21,18,.36); color: var(--bone); text-shadow: 0 1px 3px rgba(20,14,11,.9); } #board.live li.me { background: rgba(246,233,207,.80); color: var(--soot); text-shadow: none; }")
sub(".slice(0, 8), ol = e.lastChild,",".slice(0, 8), ol = e.children[2],")
sub("setText(e.firstChild, !over ? 'Standings'","if (over) this.after(); setText(e.firstChild, !over ? 'Standings'")
sub("  board() {                                    // final standings\n","""  after() {                                    // under the final standings: drive again, or back to the menu when the time is up
    const b = $('bAgain'), left = Math.max(0, Math.ceil(M.t)), L = [Me, ...Net.friends()], yes = L.filter(p => p.again).length; if (b.disabled !== !!Me.again) b.disabled = !!Me.again;
    setText(b, Me.again ? 'Ready' : 'Restart'); setText($('after').lastChild, Me.again ? `Restarting in ${left}. ${yes} of ${L.length} drivers ready` : `Back to the main menu in ${left}` + (yes ? `. ${yes} of ${L.length} want to restart` : ''));
  },
  board() {                                    // final standings\n""")
sub("const show = game.mode === 'play' && Guns.seen && !BigMap.open && !Me.dead, e = $('cross')","const show = game.mode === 'play' && Guns.seen && !BigMap.open && !Me.dead && M.ph !== 'end', e = $('cross')")
# --- rules
sub("$('bQuit').onclick = () => Lobby.leave();","$('bQuit').onclick = $('bMenu').onclick = () => Lobby.leave(); $('bAgain').onclick = () => Lobby.again();")
sub("  leave(note = '') { this.kind = '';","""  again() { if (M.ph !== 'end' || Me.again) return; Me.again = true; Sound.start(); Sound.chime(3); Hud.t = 0; Net.beat(true); },   // Restart. It goes at once when everybody wants it, otherwise when the countdown ends
  leave(note = '') { Me.again = false; this.kind = '';""")
sub("h: document.hidden ? 1 : 0, sc: score() }","h: document.hidden ? 1 : 0, r: Me.again ? 1 : 0, sc: score() }")
sub("p.hidden = !!d.h;","p.hidden = !!d.h; p.again = !!d.r;")
sub("  run(dt) {\n    if (Race.on) { Race.run(dt); return; }","  run(dt) {\n    if (M.ph === 'end' && Me.again && Net.friends().every(p => p.again)) M.t = 0;\n    if (Race.on) { Race.run(dt); return; }")
sub("Race.prep(); this.changed(was); this.tell(); },","Race.prep(); if (ph === 'lobby') this.tell(); this.changed(was); if (ph !== 'lobby') this.tell(); },")   # the last word goes out before the host leaves
sub("    if (M.ph === 'lobby') { if (game.mode !== 'title') Lobby.garage(); return; }","    if (M.ph !== 'lobby') Me.again = false; else Lobby.backAt = performance.now();\n    if (M.ph === 'lobby') { if (game.mode === 'title') return; if (!Me.again) Lobby.leave(); else if (Lobby.ai) Lobby.start(); else Lobby.garage(); return; }")
sub("    else if (Battle.isHost() || this.ai) {\n","""    else if (Battle.isHost() && !this.ai && performance.now() - this.backAt > 1200 && [Me, ...this.people()].some(p => p.again)) {   // the ones who pressed Restart go again, the others have left by now
      for (const p of [Me, ...this.people()]) p.again = false; if (this.kind === 'private') M.t = 0; this.start(); return;
    } else if (Battle.isHost() || this.ai) {\n""")
sub("since: 0, t: 0, late: false,","since: 0, t: 0, backAt: 0, late: false,")
sub("    setText($('lobbyBig'), big);","    if (Me.again && !run) { big = ''; small = 'Starting again…'; }\n    setText($('lobbyBig'), big);")
sub("  keys.add(c); if (cmd.gas","  if (c === 'Enter' && M.ph === 'end') { Lobby.again(); return; }\n  keys.add(c); if (cmd.gas")
sub("PROTOCOL = 22","PROTOCOL = 23")
open('/tmp/w/v24/final.html','w').write(s); print(len(s))
