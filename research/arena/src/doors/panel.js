/* ===== DOORWAY TEST: local page, no network ===== */
const Lab = {
  want: -1, off: load('labOff', 1),
  init() {
    Lobby.count = 5; Lobby.level = 1; Lobby.open('ai'); this.build(); Lobby.start(); const pick = Pit.pick; Pit.pick = (F, i = -1) => { if (F.me && this.want >= 0) { const w = this.want; this.want = -1; if (!Pit.taken(w, F)) return w; } return pick.call(Pit, F, i); };
    addEventListener('keydown', e => { if (e.code === 'KeyL') $('lab').classList.toggle('shut'); });
  },
  go(i) { if (M.ph !== 'fight' || Me.dead) return; this.want = i; Battle.revive(Me); },
  build() {
    const L = $('lab'); L.innerHTML = `<h2>Doorway test</h2><p>Accelerate to jump in. Key L hides this panel.</p>
      <h3>Vehicle</h3><div id="labCars">${VEH_NAMES.map(k => `<button data-k="${k}">${VEH_LABEL(k)}</button>`).join('')}</div>
      <h3>Come in through</h3><div id="labDoors" class="row">${[1, 2, 3, 4, 5, 6].map(i => `<button data-i="${i - 1}">${i}</button>`).join('')}</div>
      <div class="row"><button id="labWreck">Wreck me</button></div>
      <h3>Camera</h3><div class="row" id="labCam"><button data-v="0">3rd person</button><button data-v="1">Drone</button><button data-v="2">Top</button></div>
      <h3>More arena near the wall</h3><div class="row" id="labOff"><button data-v="0">Off</button><button data-v="1">Normal</button><button data-v="1.5">Strong</button></div>`;
    const paint = () => { for (const b of $('labCars').children) b.setAttribute('aria-pressed', b.dataset.k === Net.kind); for (const b of $('labCam').children) b.setAttribute('aria-pressed', +b.dataset.v === cam.view); for (const b of $('labOff').children) b.setAttribute('aria-pressed', +b.dataset.v === this.off); };
    for (const b of $('labCars').children) b.onclick = () => { Net.setKind(b.dataset.k); Me.heat = [0, 0]; Me.lock = [0, 0]; Me.next = [0, 0]; Me.hp = Me.max; paint(); };
    for (const b of $('labCam').children) b.onclick = () => { cam.view = +b.dataset.v; store('cameraArena', cam.view); paint(); };
    for (const b of $('labOff').children) b.onclick = () => { this.off = +b.dataset.v; store('labOff', this.off); paint(); };
    for (const b of $('labDoors').children) b.onclick = () => this.go(+b.dataset.i); $('labWreck').onclick = () => { if (M.ph === 'fight' && !Me.dead && !on(Me, 'safe')) Battle.wreck(Me, ''); };
    L.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') e.target.blur(); Sound.start(); }); L.addEventListener('contextmenu', e => e.preventDefault()); setTimeout(paint, 300);
  },
};
