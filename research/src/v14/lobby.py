LOBBY = r'''
/* ===== 14b. LOBBIES =====================================================================
   Every match starts from a lobby: a public one that starts by itself, a room for friends that
   starts when its leader says so, or your own against computer drivers. While you are in one,
   game.mode stays 'title'. The host (see Battle.elect) runs the countdown and the match.     */
const LEVELS = [['Easy', { botSkill: .3, botDamage: .3, botRam: .35 }], ['Normal', { botSkill: .6, botDamage: .5, botRam: .6 }], ['Hard', { botSkill: .95, botDamage: .85, botRam: .9 }]];
const roomName = s => String(s ?? '').toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '').slice(0, 24);
const Lobby = {
  kind: '', bots: 1, level: load('level', 1), count: load('drivers', 5), since: 0, t: 0, late: false, note: '',
  get on() { return !!this.kind; },
  get ai() { return this.kind === 'ai'; },
  // --- in and out ---
  open(kind, code = '') {
    Net.saveName(); this.kind = kind; this.note = ''; this.late = false; this.bots = 1; this.seen = 0; this.upAt = 0; Net.n = 1; Net.solo = kind === 'ai'; Net.code = kind === 'private' ? code : ''; Net.room = kind === 'private' ? 'room-' + code : kind === 'public' ? 'public' : '';
    Net.maker = kind === 'private' && load('made', '') === code; Object.assign(M, { ph: 'lobby', t: kind === 'public' ? CONFIG.lobby.publicSeconds : 0, i: 0, f: null, d: null, s: {}, r: {}, a: [], w: '', b: [], k: {}, q: {}, x: {}, h: '' }); Battle.host = ''; Battle.heard = -1e9;
    try { history.replaceState(null, '', location.pathname + location.search + (kind === 'private' ? '#' + code : '')); } catch {} Net.connect(); this.show();
  },
  make() { const A = ['rusty', 'dusty', 'angry', 'lucky', 'mad', 'greasy', 'sandy', 'burnt', 'wild', 'loud', 'toxic', 'crooked', 'hungry', 'stray', 'bent', 'savage'], B = ['camel', 'piston', 'vulture', 'cactus', 'skull', 'bandit', 'gasket', 'scorpion', 'diesel', 'coyote', 'wrench', 'mirage', 'lizard', 'convoy', 'hubcap', 'bucket'], r = crypto.getRandomValues(new Uint16Array(3)), c = `${A[r[0] % 16]}-${B[r[1] % 16]}-${100 + r[2] % 900}`; store('made', c); this.open('private', c); },
  join(text) { const m = String(text).match(/#([^#\s]+)\s*$/), c = roomName(m ? m[1] : text); if (c.length < 3) { this.say('A room name has at least 3 letters or numbers'); return; } this.open('private', c); },
  leave(note = '') { this.kind = ''; this.friends = false; Net.solo = false; Net.room = Net.code = ''; Net.connect(); Battle.host = ''; this.garage(); try { history.replaceState(null, '', location.pathname + location.search); } catch {} this.note = note; this.show(); },
  say(s) { this.note = s; this.draw(); },
  garage() {                                   // park in the garage again and clear the battlefield away
    saveBest(); game.mode = 'title'; Battle.clear(); Guns.rockets.length = 0; for (const b of [...Battle.bots.values()]) Battle.dropBot(b); for (const o of [Battle.wall, Battle.poles, Battle.beam, Battle.gold]) o.visible = false; for (const m of Battle.patchG) m.visible = false; for (const g of Pick.pool) g.visible = false; if (Me.bubble) Me.bubble.visible = false; for (const p of Net.players.values()) { if (p.bubble) p.bubble.visible = false; if (p.live && M.ph === 'lobby') Net.unlive(p); }
    keys.clear(); held.clear(); Guns.down = [false, false]; Guns.grab = false; Guns.live = false; fresh(Me); Me.wait = false; Me.fell = null; Me.losing = false; Battle.watching = ''; document.body.classList.remove('dead', 'over', 'aiming'); $('board').hidden = $('dead').hidden = $('cross').hidden = true; for (const id of ['speedo', 'mine']) $(id).style.visibility = ''; $('hurt').style.opacity = $('sand').style.opacity = 0;
    travelTo(...HOME); rig.dmg.value = 0; rig.root.visible = true; Menu.open(''); this.show(); Net.beat(true);
  },
  // --- who is here ---
  people() { return [...Net.players.values()].filter(p => p.met && p.mode !== 'title'); },
  roster() { return [...this.people().map(p => [p.born, p.id, p]), [Net.born, Me.id, Me]].sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).map(q => q[2]); },
  get leader() { return this.roster()[0]; },
  get leads() { return this.ai || this.leader === Me; },
  get settled() { return this.ai || Net.status === 'off' || this.people().length > 0 || !!this.upAt && performance.now() - this.upAt > (Net.maker ? 600 : CONFIG.lobby.listenSeconds * 1000); },   // have we listened long enough to know who is here?
  get full() { return this.ai ? this.count : this.bots ? B$.fillTo - 1 : 0; },   // computer drivers make up this many cars besides you
  rules(o) { if (Array.isArray(o)) { this.bots = o[0] ? 1 : 0; if (LEVELS[o[1]]) this.now = o[1]; } Object.assign(B$, { botSkill: LEVELS[this.now ?? 1][1].botSkill, botRam: LEVELS[this.now ?? 1][1].botRam }); G$.botDamage = LEVELS[this.now ?? 1][1].botDamage; },
  // --- the match ---
  start() {                                    // the leader's button, or the end of the countdown
    if (M.ph !== 'lobby' || !this.settled) return; const L = this.roster().length; if (!this.ai && !this.bots && L < 2) { this.say('Turn on the AI drivers or wait for a friend'); return; } this.now = this.ai ? this.level : 1; this.rules(); Battle.host = Me.id; this.enter(true); Battle.crew(); Battle.begin();
  },
  soon() { return M.ph === 'start' || (M.ph === 'race' && M.t > B$.raceSeconds - CONFIG.lobby.joinSeconds); },   // the moments when you can still get in
  enter(first) { saveBest(); Object.assign(game, { mode: 'play', score: 0, combo: 1, chain: 0, grace: 0, drift: 0, told: false, smashed: 0, hadBest: game.best.score > 0 }); Menu.open(''); this.note = ''; if (!first) Battle.enter(); showUI(); Guns.live = false; Net.beat(true); },
  watch() { if (M.ph === 'lobby' || M.ph === 'end' || !Net.friends().length) return; this.enter(true); Me.wait = true; Me.dead = true; Me.deadAt = now() - 9; Me.wake = 1e12; Me.killer = ''; Battle.watching = ''; rig.root.visible = false; Hud.t = 0; },
  when() { return M.ph === 'race' || M.ph === 'fight' ? (M.i + 1 >= B$.zones && M.ph === 'fight' ? 'after this match, in ' : `at zone ${M.i + 2}, in `) + mmss((M.ph === 'race' ? B$.fightSeconds : 0) + Math.max(0, M.t) + (M.i + 1 >= B$.zones ? B$.endSeconds : 0) + .99) : 'after this match'; },
  update(dt) {                                 // while you are in the lobby
    if (!this.on) return; if (Net.status === 'on') this.upAt ||= performance.now(); else if (Net.status !== 'on') this.upAt = 0;
    if (M.ph !== 'lobby') {                    // a match is on: get in as soon as that is fair
      const live = Net.friends().length; if (live) this.quietAt = 0; else this.quietAt ||= performance.now(); if (live && this.soon() && !document.hidden) { this.enter(); return; }
      if (!live && performance.now() - this.quietAt > 6000 && performance.now() - Battle.heard > 6000) { M.ph = 'lobby'; M.t = this.kind === 'public' ? CONFIG.lobby.publicSeconds : 0; this.quietAt = 0; }
    } else if (!this.settled) M.t = this.kind === 'public' ? CONFIG.lobby.publicSeconds : 0;
    else if (Battle.isHost() || this.ai) {
      if (this.kind !== 'public') M.t = 0; else if (M.t <= 0) { this.start(); return; } if (performance.now() - Battle.sent > 1000) Battle.tell();
    } else M.t = Math.max(M.t, 0);
    if ((this.t -= dt) < 0) { this.t = .2; this.draw(); }
  },
  // --- the screen ---
  show() { showUI(); this.draw(); },
  draw() {
    const S = $('start'), k = this.kind, panel = k || (this.friends ? 'friends' : 'home'), run = M.ph !== 'lobby', L = this.on ? this.roster() : [], lead = this.leader, st = this.settled; if (S.dataset.panel !== panel) S.dataset.panel = panel;
    for (const e of S.querySelectorAll('[data-in]')) { const h = !e.dataset.in.split(' ').includes(panel); if (e.hidden !== h) e.hidden = h; }
    for (const e of S.querySelectorAll('.note')) { setText(e, this.note); e.hidden = !this.note; } if (!this.on) return;
    setText($('lobbyName'), k === 'public' ? 'Public match' : k === 'ai' ? 'Against AI' : Net.code); $('lobbyName').classList.toggle('room', k === 'private');
    let big = '', small = '';
    if (Net.status === 'off' && !this.ai) small = 'Can’t reach the meeting servers. ' + (k === 'public' ? 'You’ll race AI drivers instead.' : 'Friends can’t join right now.'); else if (!st) small = k === 'public' ? 'Looking for other drivers…' : 'Looking for the room…';
    if (st && run) { big = mmss(Math.max(0, M.t) + (M.ph === 'race' ? B$.fightSeconds : 0) + .99); small = `A match is on: zone ${M.i + 1} of ${B$.zones}. You join ${this.when()}.`; if (M.ph === 'start') small = 'Starting…'; }
    else if (st && k === 'public') { big = String(Math.ceil(Math.max(0, M.t))); small ||= L.length >= CONFIG.net.maxPlayers ? 'The lobby is full. Get ready.' : 'Starts by itself. AI drivers take the empty places.'; }
    else if (st && k === 'private') small = small || (this.note || (lead === Me ? L.length > 1 ? 'Everyone here? Press Start.' : 'Send your friends the link, or tell them the room name.' : `${lead.name} starts the match.`)); else if (this.ai) small = this.note || 'Pick your vehicle and how hard it should be.';
    setText($('lobbyBig'), big); $('lobbyBig').hidden = !big; setText($('lobbySmall'), small); const go = $('bGo'); go.hidden = k === 'public' || run || !st || !this.leads; $('bWatch').hidden = !(run && M.ph !== 'end' && Net.friends().length); $('bCopy').hidden = k !== 'private';
    $('optAi').hidden = k !== 'private' || run || !st; if (!$('optAi').hidden) Menu.pick('oAi', [['On', 1], ['Off', 0]], this.bots, v => { if (this.leads) { this.bots = v; this.note = ''; Battle.host = Me.id; Battle.tell(); this.draw(); } }); for (const b of $('oAi').children) b.disabled = !this.leads;
    $('optLevel').hidden = $('optCount').hidden = !this.ai; if (this.ai) { Menu.pick('oLevel', LEVELS.map((q, i) => [q[0], i]), this.level, v => { this.level = v; store('level', v); this.draw(); }); Menu.pick('oCount', [1, 3, 5, 7].map(v => [String(v), v]), this.count, v => { this.count = v; store('drivers', v); this.draw(); }); }
    const R = $('roster'), rows = this.ai ? [] : [...L, ...Array(Math.max(0, CONFIG.net.maxPlayers - L.length)).fill(null)]; $('rosterBox').hidden = this.ai; setText($('rosterHead'), `Drivers ${L.length} of ${CONFIG.net.maxPlayers}`); while (R.children.length > rows.length) R.lastChild.remove();
    rows.forEach((F, i) => { let r = R.children[i]; if (!r) { r = document.createElement('li'); for (const t of ['i', 'b', 'span']) r.append(document.createElement(t)); R.append(r); } const c = F ? (F === Me ? 'me' : '') : 'empty'; if (r.className !== c) r.className = c; r.children[0].style.background = F ? PAINTS[F.paint] : 'transparent'; setText(r.children[1], F ? F === Me ? `${F.name} (you)` : F.name : 'Open'); setText(r.children[2], !F ? '' : (F !== Me && F.mode !== 'lobby' ? 'Racing' : VEH_LABEL(F.kind)) + (k === 'private' && F === lead ? ', leader' : '')); });
    if (L.length !== this.seen) { if (this.seen && L.length > this.seen) Sound.chime(3); this.seen = L.length; }
  },
  bind() {
    $('bPublic').onclick = () => { Sound.start(); this.open('public'); }; $('bFriends').onclick = () => { this.friends = true; this.note = ''; this.draw(); }; $('bAi').onclick = () => { Sound.start(); this.open('ai'); }; $('bBack').onclick = () => { this.friends = false; this.note = ''; this.draw(); };
    $('bMake').onclick = () => { Sound.start(); this.make(); }; $('bJoin').onclick = () => { Sound.start(); this.join($('code').value); }; $('code').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') $('bJoin').click(); }; $('code').oninput = () => { if (this.note) this.say(''); };
    $('bGo').onclick = () => { Sound.start(); Net.saveName(); this.start(); }; $('bWatch').onclick = () => this.watch(); $('bCopy').onclick = e => Net.invite(e.currentTarget); $('bLeave').onclick = () => this.leave();
    addEventListener('hashchange', () => { const c = roomName(location.hash.slice(1)); if (c.length >= 3 && c !== Net.code) { if (game.mode !== 'title') { M.ph = 'lobby'; this.garage(); } this.open('private', c); } });
    const c = roomName((() => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } })()); if (c.length >= 3) this.open('private', c); else this.show();
  },
};
'''
HTML = '''<section class="menu" id="start">
  <h1 class="head logo" data-in="home friends">Dune <br><em>&amp;</em> Tide</h1>
  <div class="head room" data-in="public private ai"><h2 id="lobbyName"></h2></div>
  <div class="info" data-in="home friends"><p id="bestStart"></p></div>
  <nav class="nav" data-in="home"><button class="go" id="bPublic" disabled>Public match</button><button id="bFriends">Play with friends</button><button id="bAi">Play against AI</button><button data-open="help">How to play</button><button data-open="settings">Settings</button><p class="note" role="status" hidden></p></nav>
  <nav class="nav" data-in="friends" hidden><button class="go" id="bMake">Make a room</button><form class="join" onsubmit="return false"><label for="code">or join one by its name or link</label><input id="code" maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="rusty-camel-123"><button id="bJoin" type="button">Join</button></form><p class="note" role="status" hidden></p><button id="bBack">Back</button></nav>
  <nav class="nav lobby" data-in="public private ai" hidden><b id="lobbyBig" hidden></b><p id="lobbySmall" role="status"></p><button class="go" id="bGo">Start</button><button id="bWatch" hidden>Watch the match</button><button id="bCopy">Copy invite link</button>
    <div class="set" id="optAi"><span>AI drivers</span><div id="oAi"></div></div><div class="set" id="optLevel"><span>Difficulty</span><div id="oLevel"></div></div><div class="set" id="optCount"><span>Opponents</span><div id="oCount"></div></div>
    <button data-open="help">How to play</button><button id="bLeave">Leave</button></nav>
  <div class="side"><div id="rosterBox" data-in="public private ai" hidden><h4 id="rosterHead"></h4><ul id="roster"></ul></div><div class="spec"></div></div>'''
CSS = '''
  /* ---------- Lobbies ---------- */
  .side { grid-area: 2 / 3; align-self: center; display: grid; gap: 10px; min-width: 0; } .side .spec { grid-area: auto; align-self: auto; }
  .nav .go { white-space: nowrap; font-size: 44px; } .room h2 { font: 800 clamp(44px, 7vh, 70px)/.9 var(--big); text-transform: uppercase; } .room h2.room { text-transform: none; }
  #start:not([data-panel=home]):not([data-panel=friends]) { grid-template-rows: auto 1fr auto; } #start[data-panel=public] .spec p, #start[data-panel=private] .spec p { display: none; } #start[data-panel=public] .spec h3, #start[data-panel=private] .spec h3 { font-size: 34px; margin-bottom: 8px; } #start[data-panel=public] .spec, #start[data-panel=private] .spec { padding: 12px 18px 14px; } #start[data-panel=public] .side, #start[data-panel=private] .side { grid-row: 1 / 3; align-self: start; }
  #lobbyBig { font: 800 110px/.8 var(--big); color: var(--hazard); font-variant-numeric: tabular-nums; } #lobbySmall, .nav .note { font-size: 21px; line-height: 1.25; background: var(--plate); padding: 8px 14px 9px; border-left: 5px solid var(--hazard); margin-bottom: 6px; } .nav .note { margin: 6px 0 0; }
  .join { width: 100%; display: grid; grid-template-columns: 1fr auto; gap: 5px 0; padding: 10px 14px 13px; background: rgba(28,21,18,.72); } .join label { grid-column: 1 / 3; font-size: 19px; } .join input { min-width: 0; padding: 7px 11px; border: 0; border-radius: 0; background: var(--bone); color: var(--soot); font: 600 21px var(--text); -webkit-user-select: text; user-select: text; touch-action: auto; } .join input::placeholder { color: #8d7c66; } .nav .join button { width: auto; border: 0; background: var(--rust); padding: 5px 20px; } .nav .join button:hover { transform: none; background: var(--flame); }
  .set { width: 100%; display: grid; grid-template-columns: 88px 1fr; align-items: center; gap: 8px; padding: 6px 8px 6px 18px; font-size: 19px; background: rgba(28,21,18,.72); } .set div { display: flex; gap: 3px; } .nav .set button { flex: 1; width: auto; padding: 4px 4px; border: 0; text-align: center; font-size: 19px; background: rgba(246,233,207,.14); transform: none; } .nav .set button[aria-pressed=true] { background: var(--bone); color: var(--soot); } .nav .set button:not([aria-pressed=true]):hover { background: rgba(246,233,207,.3); color: var(--bone); } .nav .set button:disabled { cursor: default; opacity: .75; }
  #rosterBox { background: var(--plate); padding: 12px 14px 14px; clip-path: var(--cut); } #rosterBox h4 { font-size: 20px; font-weight: 600; margin-bottom: 7px; } #roster { display: grid; gap: 3px; } #roster li { display: grid; grid-template-columns: 7px 1fr auto; gap: 10px; align-items: center; height: 29px; padding-right: 10px; font-size: 19px; background: rgba(246,233,207,.10); white-space: nowrap; } #roster i { height: 100%; } #roster b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; } #roster span { font-size: 16px; opacity: .8; } #roster .me { background: var(--bone); color: var(--soot); } #roster .empty { opacity: .45; height: 21px; font-size: 15px; }
  /* Tab: the map on the left, the standings on the right */
  #bigmap { background: rgba(28,21,18,.93); }
  #bigmap > div { grid-template-columns: auto auto; justify-items: start; align-items: start; gap: 18px 24px; } #island { width: min(56vw, calc(100vh - 60px)); } #standings { width: min(520px, 36vw); display: grid; gap: 12px; background: none; } #bigmap #standings { display: grid; justify-items: stretch; } #standings h2 { font: 800 44px/.9 var(--big); text-transform: uppercase; } #standings h2 + p { margin-top: -4px; }
  #table { width: 100%; border-collapse: separate; border-spacing: 0 3px; font-size: 21px; font-variant-numeric: tabular-nums; } #table th { font-size: 17px; font-weight: 600; opacity: .75; text-align: right; padding: 0 9px 2px; } #table th:nth-child(2) { text-align: left; } #table td { height: 38px; padding: 0 9px; text-align: right; background: var(--plate); white-space: nowrap; } #table td:first-child { font: 800 24px/1 var(--big); width: 46px; } #table td:nth-child(2) { text-align: left; width: 99%; max-width: 0; overflow: hidden; text-overflow: ellipsis; border-left: 6px solid var(--c); } #table td:nth-child(3) { font: 800 25px/1 var(--big); } #table .me td { background: var(--bone); color: var(--soot); } #table .out { opacity: .55; } #table mark { background: var(--hazard); color: var(--soot); font-size: 16px; padding: 1px 7px; margin-left: 8px; }
  #bMapClose { justify-self: start; } #list .out small { display: none; }
  @media (max-height: 760px) { #lobbyBig { font-size: 78px; } .nav .go { font-size: 38px; } #lobbySmall, .nav .note { font-size: 18px; } #roster li { height: 25px; font-size: 17px; } #roster .empty { height: 18px; } #rosterBox { padding: 9px 12px 11px; } #table td { height: 31px; } }
  @media (max-height: 480px) { .nav .go { font-size: 28px; } .room h2 { font-size: 30px; } #lobbyBig { font-size: 42px; } #lobbySmall, .nav .note { font-size: 15px; line-height: 1.15; padding: 4px 9px 5px; margin-bottom: 2px; } .set { font-size: 15px; padding: 2px 6px 2px 12px; grid-template-columns: 68px 1fr; } .nav .set button { font-size: 15px; padding: 2px; } .join { padding: 5px 10px 7px; } .join label { font-size: 15px; } .join input { font-size: 16px; padding: 3px 8px; } #start[data-panel=public] .spec, #start[data-panel=private] .spec, .lobby [data-open=help] { display: none; } #roster .empty { display: none; } #roster li { height: 20px; font-size: 15px; } #roster span { font-size: 13px; } #rosterBox { padding: 6px 10px 8px; } #rosterBox h4 { font-size: 15px; margin-bottom: 3px; }
    #standings { gap: 5px; } #standings h2 { font-size: 26px; } #standings p { font-size: 14px !important; } #table { font-size: 15px; border-spacing: 0 2px; } #table td { height: 22px; } #table td:first-child, #table td:nth-child(3) { font-size: 17px; } #table th { font-size: 12px; } #island { width: calc(100vh - 24px); } #bMapClose { padding: 3px 18px; font-size: 16px; } }
  @media (max-width: 640px) { .room h2 { font-size: 38px; } .side { grid-area: 3 / 1; } #start[data-panel=public] .side, #start[data-panel=private] .side { grid-row: 3; } #start[data-panel=public] .spec, #start[data-panel=private] .spec { display: none; } #roster .empty { display: none; } #roster { grid-template-columns: 1fr 1fr; } #roster li { font-size: 16px; padding-right: 6px; gap: 6px; } #roster span { display: none; } .nav .go { font-size: 36px; } .nav.lobby > p, .nav.lobby > b, .join, .set, .nav .note { grid-column: 1 / 3; } #lobbyBig { font-size: 64px; } .join { padding: 8px 10px 10px; }
    #bigmap > div { grid-template-columns: 1fr; justify-items: center; gap: 12px; } #island { width: min(92vw, 46vh); } #standings { width: 92vw; gap: 6px; } #standings h2 { font-size: 30px; } #table td { height: 27px; } #table { font-size: 17px; } }
'''
STAND = r'''  stand() {                                    // everyone in the match, best first
    const L = [...Net.seenAll()].sort((a, b) => Battle.points(b.id) - Battle.points(a.id) || Battle.kills(b.id) - Battle.kills(a.id)), T = $('rows'); while (T.children.length > L.length) T.lastChild.remove(); setText($('stHead'), M.ph === 'start' ? 'Get ready' : `Zone ${M.i + 1} of ${B$.zones}`); setText($('stSub'), M.ph === 'race' ? `Race: ${mmss(M.t + .99)} left` : M.ph === 'fight' ? `Fight: ${mmss(M.t + .99)} left` : '');
    L.forEach((F, i) => { let r = T.children[i]; if (!r) { r = document.createElement('tr'); for (let n = 0; n < 5; n++) r.append(document.createElement('td')); r.children[1].append(document.createElement('span'), document.createElement('mark')); T.append(r); } const c = r.children, gold = F.id === M.h; r.style.setProperty('--c', PAINTS[F.paint]); r.className = (F === Me ? 'me ' : '') + (F.dead ? 'out' : ''); setText(c[0], String(i + 1)); setText(c[1].firstChild, F === Me ? 'You' : F.name); c[1].lastChild.hidden = !gold; if (gold) setText(c[1].lastChild, `Bounty +${Battle.bounty()}`); setText(c[2], String(Battle.points(F.id))); setText(c[3], String(Battle.kills(F.id))); setText(c[4], String(M.x[F.id] || 0)); });
  },
'''
def lobby(sub):
    import re
    sub("const PROTOCOL = 10","const PROTOCOL = 11")
    sub("  net: {\n    room: 'island',         // everyone who opens the plain link shares this world\n    maxPlayers: 8,          // per world; when one is full, the next player starts a new one\n",
        "  lobby: {\n    publicSeconds: 20,      // countdown in a public lobby\n    listenSeconds: 4,       // how long to listen for others before deciding that nobody is there\n    joinSeconds: 12,        // you can still drop into a zone this many seconds after its race began\n  },\n  net: {\n    maxPlayers: 8,          // per lobby; when a public one is full, the next player opens another\n")
    # html
    global H
    sub("<style>","<style>") if False else None
    sub("  body.touch #hud:has(#toast.on)",CSS.strip('\n')+"\n  body.touch #hud:has(#toast.on)")
    sub('''<section class="menu" id="start">
  <h1 class="head logo">Dune <br><em>&amp;</em> Tide</h1>
  <div class="info"><p class="netline"><span id="netDot"></span><span id="netText">Connecting…</span></p><p id="bestStart"></p></div>
  <nav class="nav"><button class="go" id="bStart" disabled>Loading</button><button id="bPrivate">Make a private world</button><button id="bSolo">Drive alone</button><button data-open="help">How to play</button><button data-open="settings">Settings</button></nav>
  <div class="spec"></div>''',HTML)
    sub('<div><p>The orange circle is the zone</p><button id="bMapClose">Close map</button></div>','<div id="standings"><h2 id="stHead"></h2><p id="stSub"></p><table id="table"><thead><tr><th></th><th>Driver</th><th>Points</th><th>Kills</th><th>Deaths</th></tr></thead><tbody id="rows"></tbody></table><button id="bMapClose">Close</button></div>')
    sub("<dd>Island map</dd>","<dd>Map and leaderboard</dd>")
    # keys
    sub("if (e.code === 'Enter' && document.activeElement === document.body) $('bStart').click(); }","if (e.code === 'Enter' && document.activeElement === document.body) { const b = $('start').querySelector('.nav:not([hidden]) .go:not([hidden])'); if (b) b.click(); } }")
    # ui
    sub("function newRun() {\n  saveBest(); Object.assign(game, { mode: 'play', score: 0, combo: 1, chain: 0, grace: 0, drift: 0, told: false, smashed: 0, hadBest: game.best.score > 0 }); Battle.enter(); showUI(); Net.beat(true);\n}\n","")
    sub("if (on) this.draw(); },\n  draw() {\n    const c = $('island')","if (on) this.draw(); },\n"+STAND+"  draw() {\n    this.stand(); const c = $('island')")
    # net
    sub("solo: !!load('solo', 0), n: 1,","solo: false, room: '', code: '', maker: false, n: 1,")
    sub("  code() { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); } catch {} return /^[a-z0-9-]{3,24}$/.test(h) ? h : ''; },\n","  seenAll() { return [...this.friends(), ...[...Battle.bots.values()].filter(b => b.live), ...(Me.wait ? [] : [Me])]; },\n")
    sub("start() { this.connect(); setInterval","start() { setInterval")
    sub("this.setStatus('off'); if (this.solo) return;","this.key = null; this.id = ''; this.born = 0; this.setStatus('off'); if (this.solo || !this.room) return;")
    sub("${this.code() || N.room}-${this.n}","${this.room}-${this.n}")
    sub("this.born = Date.now(); this.seq = 0;","this.born = Date.now() - (this.maker ? 1e10 : 0); this.seq = 0;   // whoever made the room stays its leader, also when the clocks of two computers differ")
    sub("m: game.mode, b: this.born","m: Lobby.on && game.mode === 'title' ? 'lobby' : game.mode, b: this.born")
    sub("['title', 'play', 'pause'].includes(d.m)","['title', 'lobby', 'play', 'pause'].includes(d.m)")
    sub("if (p.mode !== 'title' && (first || was === 'title')) { notice(`${p.name} joined the island`, PAINTS[paint]); Sound.chime(3); } else if (first && game.mode !== 'title') notice('Someone just opened the game', PAINTS[paint]);\n    if (p.mode === 'title' && p.live) this.unlive(p);",
        "if (game.mode !== 'title') { if (p.mode === 'lobby' && first) notice(`${p.name} is here and joins at the next zone`, PAINTS[paint]); else if (/play|pause/.test(p.mode) && !/play|pause/.test(was || '')) { notice(`${p.name} joined the match`, PAINTS[paint]); Sound.chime(3); } }\n    if (/title|lobby/.test(p.mode) && p.live) this.unlive(p); if (Lobby.on) Lobby.t = 0;")
    sub("makeRoom() {                                 // world full: whoever came last moves on to the next world","makeRoom() {                                 // lobby full: whoever came last moves on to the next one. A friends' room just says so")
    sub("if (ahead >= CONFIG.net.maxPlayers && this.n < 20) { this.n++; this.connect(); }","if (ahead < CONFIG.net.maxPlayers || game.mode !== 'title') return; if (Lobby.kind === 'public') { if (this.n < 40) { this.n++; Lobby.upAt = 0; Object.assign(M, { ph: 'lobby', t: CONFIG.lobby.publicSeconds }); this.connect(); } } else setTimeout(() => Lobby.leave(`The room “${Net.code}” is full. ${CONFIG.net.maxPlayers} is the most.`));")
    sub("location.search + (this.code() ? '#' + this.code() : ''); }","location.search + (this.code ? '#' + this.code : ''); }")
    # status + list
    sub("""    const n = [...this.players.values()].filter(p => p.met).length, live = this.friends().length, where = this.code() ? `Private world “${this.code()}”` : 'Open world';
    $('netDot').className = this.status === 'on' ? 'on' : this.status === 'off' ? 'off' : '';
    const s = this.status === 'off' ? (this.solo ? 'Driving alone.' : 'Can’t reach the meeting servers. You can still drive alone.') : this.status === 'connecting' && !n ? `${where}: connecting…` : `${where}: ` + (live ? `${live} ${live === 1 ? 'driver is' : 'drivers are'} on the island.` : n ? `${n} waiting to start.` : 'connected, nobody else here yet.');
    setText($('netText'), s); setText($('hudNet'), this.status === 'on' ? (n ? '' : 'Connected. Nobody else here yet') : this.status === 'off' ? 'Not connected' : 'Connecting…'); $('hudNet').hidden = !$('hudNet').textContent;
    setText($('bSolo'), this.solo ? 'Go online' : 'Drive alone'); setText($('bPrivate'), this.code() ? 'Back to the open world' : 'Make a private world'); $('players').hidden = false; $('bInvite').hidden = this.solo;""",
"""    setText($('hudNet'), this.solo || this.status === 'on' ? '' : this.status === 'off' ? 'Not connected' : 'Connecting…'); $('hudNet').hidden = !$('hudNet').textContent; $('players').hidden = false; $('bInvite').hidden = $('bInvite2').hidden = !this.code; if (Lobby.on) Lobby.t = 0;""")
    sub(", Me].filter(p => p.met || p.me).sort(",", Me].filter(p => p.me ? !Me.wait : p.met && p.live).sort(")
    sub("p.live ? String(fl(p)) : 'In the menu'","String(fl(p))"); sub("!p.live ? 'In the menu' : p.paused","p.paused")
    sub("$('name').onkeydown = e => { if (e.key === 'Enter') $('bStart').click(); };","$('name').onkeydown = e => { if (e.key === 'Enter') $('name').blur(); };")
    s1="    $('bSolo').onclick = () => { this.solo = !this.solo; store('solo', this.solo ? 1 : 0); this.connect(); };\n    $('bPrivate').onclick = () => { if (this.code()) location.hash = ''; else { const a = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(8)); location.hash = [...r].map(v => a[v % a.length]).join(''); } };\n    addEventListener('hashchange', () => { this.n = 1; if (this.solo) { this.solo = false; store('solo', 0); } this.connect(); });\n"
    sub(s1,"")
    sub("/* ===== 15. BATTLE =====",LOBBY.strip('\n')+"\n\n/* ===== 15. BATTLE =====")
    sub("['Captain Clunk', 'Bus', 'Mustard']]","['Captain Clunk', 'Bus', 'Mustard'], ['Lady Piston', 'Hotrod', 'Bone'], ['Dusty Bin', 'Scrapper', 'Rust']]")
    # match state
    sub("const M = { n: 0, ph: 'start', t: 0, i: 0, f: null, d: null, s: {}, r: {}, a: [], w: '', b: [], k: {}, q: {}, h: '' };","const M = { n: 0, ph: 'lobby', t: 0, i: 0, f: null, d: null, s: {}, r: {}, a: [], w: '', b: [], k: {}, q: {}, x: {}, h: '' };")
    sub("// ph: start (everyone on the grid)","// ph: lobby (nobody is driving), start (everyone on the grid)"); sub("// k wrecks per driver, q wrecks since their own last one,","// k wrecks per driver, x how often each was wrecked, q wrecks since their own last one,")
    sub("L = Net.friends().filter(p => !p.paused && !p.hidden).map(p => [p.born, p.id]); if (Me.live && !document.hidden) L.push([Net.born, Me.id]);",
        "wait = M.ph === 'lobby', L = (wait ? Lobby.people() : Net.friends().filter(p => !p.paused)).filter(p => !p.hidden).map(p => [p.born, p.id]); if ((wait ? Lobby.on && Lobby.settled : Me.live) && !document.hidden) L.push([Net.born, Me.id]);")
    sub("const people = Net.friends().length + 1, want = this.quiet ? 0 : clamp(B$.fillTo - people, 0, DRIVERS.length);","const want = this.quiet ? 0 : Lobby.ai ? Lobby.count : clamp(Lobby.full - Lobby.people().length, 0, DRIVERS.length);")
    sub("  enter() {                                    // you press Start driving or New run. With nobody else around that is a new match\n    truck.boost = B$.nitroStart; Me.fell = null; if (Net.friends().length) { this.revive(Me); if (M.ph !== 'end') toast(M.ph === 'start' ? 'Get ready' : `Race to zone ${M.i + 1}`); } else this.begin();\n  },",
        "  enter() { truck.boost = B$.nitroStart; Me.fell = null; Me.wait = false; this.revive(Me); toast(M.ph === 'start' ? 'Get ready' : `Race to zone ${M.i + 1}`); },   // from the lobby into a match that others are in")
    sub("k: M.k, q: M.q, h: M.h }); },","k: M.k, q: M.q, x: M.x, h: M.h, o: [Lobby.bots, Lobby.now ?? 1] }); },")
    sub("M.k = {}; M.q = {}; M.h = '';","M.k = {}; M.q = {}; M.x = {}; M.h = '';")
    sub("M.a = this.fighters().map(F => [Math.random(), F.id])","M.a = [Me, ...Lobby.people().filter(p => !p.hidden), ...this.bots.values()].map(F => [Math.random(), F.id])")
    sub("M.t -= dt; if (!M.f) { this.begin(); return; }","M.t -= dt; if (!M.f) return;")
    sub("else if (M.ph === 'end') this.begin();","else if (M.ph === 'end') { M.f = M.d = null; M.b = []; this.phase('lobby', Lobby.kind === 'public' ? CONFIG.lobby.publicSeconds : 0); return; }")
    sub("  changed(was) {                               // runs in every browser when the match moves on\n    Hud.t = 0;","  changed(was) {                               // runs in every browser when the match moves on\n    if (M.ph === 'lobby') { if (game.mode !== 'title') Lobby.garage(); return; } if (game.mode === 'title') return; Hud.t = 0;")
    sub("if (F.local && F.live) { F.wasDead = false;","if (F.local && F.live) { F.wait = false; F.wasDead = false;")
    sub("M.q[v] = 0; this.hunt(); this.tell(); }","M.q[v] = 0; if (M.ph !== 'start') M.x[v] = (M.x[v] || 0) + 1; this.hunt(); this.tell(); }")
    sub("if (Me.dead && t > Me.wake && M.ph !== 'end') this.revive(Me);","if (Me.dead && (Me.wait ? Lobby.soon() : t > Me.wake) && M.ph !== 'end') { if (Me.wait) this.enter(); else this.revive(Me); }")
    sub("n = `Back in ${Math.max(0, Math.ceil(Me.wake - t))}`","n = Me.wait ? `You join ${Lobby.when()}` : `Back in ${Math.max(0, Math.ceil(Me.wake - t))}`"); sub(": 'Wrecked'); setText($('deadB')",": Me.wait ? 'Waiting' : 'Wrecked'); setText($('deadB')")
    sub("const L = Battle.table().slice(0, 8), ol","const L = Battle.table().filter(F => !(F === Me && Me.wait)).slice(0, 8), ol")
    # incoming match
    sub("(Me.live && this.isHost() && (Net.born < p.born || (Net.born === p.born && Net.id < p.id)))) return;","(this.isHost() && (Me.live || d.ph === 'lobby') && (Net.born < p.born || (Net.born === p.born && Net.id < p.id))) || (d.ph === 'lobby' && M.ph !== 'lobby' && Me.live && p.id !== this.host)) return; if (Array.isArray(d.o)) Lobby.rules(d.o);")
    sub("if (!['start', 'race', 'fight', 'end'].includes(d.ph) || t === null || !f) return;","if (!['lobby', 'start', 'race', 'fight', 'end'].includes(d.ph) || t === null || (!f && d.ph !== 'lobby')) return;")
    sub("if (f.join() !== M.f?.join() || !this.past.length) this.past.push(f);","if (f && (f.join() !== M.f?.join() || !this.past.length)) this.past.push(f);")
    sub("q: nums(d.q, 9999), h: hunted","q: nums(d.q, 9999), x: nums(d.x, 9999), h: hunted")
    # loop + boot
    sub("else { M.t -= dt; Fx.update(dt); }","else { M.t -= dt; Fx.update(dt); Lobby.update(dt); }")
    sub("{ const c = SITES[0], [x, z] = fromCamp(c, ...CONFIG.world.titleSpot); Object.assign(truck, { x, z, yaw: c.yaw + .6 }); }","const HOME = (c => [...fromCamp(c, ...CONFIG.world.titleSpot), c.yaw + .6])(SITES[0]); Object.assign(truck, { x: HOME[0], z: HOME[1], yaw: HOME[2] });")
    sub("$('bStart').onclick = () => { Sound.start(); Net.saveName(); newRun(); if (Net.friends().length) notice(`Also here: ${Net.friends().map(p => p.name).join(', ')}`, '#7fd08a'); };\n","")
    sub("$('bQuit').onclick = () => { saveBest(); location.reload(); };","$('bQuit').onclick = () => Lobby.leave();")
    sub("$('bStart').textContent = 'Race'; $('bStart').disabled = false; Menu.start();","$('bPublic').disabled = false; Menu.start(); Lobby.bind();")
    sub("window.GAME = {","window.GAME = { Lobby,")
