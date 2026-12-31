/* The garage: one card per vehicle on the start and pause screens. Pictures are taken once at start-up */
const SHOTS = {};
function thumbs() {
  const S = new THREE.Scene(), cam2 = new THREE.PerspectiveCamera(26, 1.6, .1, 60), L = new THREE.DirectionalLight('#ffe0b0', 3.6), rt = new THREE.WebGLRenderTarget(244, 152, { samples: 4, colorSpace: THREE.SRGBColorSpace }), px = new Uint8Array(244 * 152 * 4), old = renderer.shadowMap.autoUpdate; S.fog = new THREE.Fog('#fff', 500, 900); L.position.set(-3, 6, 6); S.add(L, new THREE.HemisphereLight('#e8e0d6', '#d79a5c', 1.7)); renderer.shadowMap.autoUpdate = false;
  for (const k of VEH_NAMES) {
    const r = makeRig(k, k === 'Interceptor' ? 'Black' : k === 'Scrapper' ? 'Rust' : k === 'Buggy' ? 'Mustard' : k === 'Brute' ? 'Teal' : k === 'Rig' ? 'Olive' : 'White'), v = VEH[k]; S.add(r.root); r.root.rotation.y = .75; const d = 5.2 + v.wb * 2.9 + v.wr * 2.4; cam2.position.set(0, d * .42, d); cam2.lookAt(0, .75 + v.wr * .5, 0);
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(S, cam2); renderer.readRenderTargetPixels(rt, 0, 0, 244, 152, px); renderer.setRenderTarget(null); S.remove(r.root); dropRig(r);
    const c = document.createElement('canvas'); c.width = 244; c.height = 152; const g = c.getContext('2d'), I = g.createImageData(244, 152); for (let y = 0; y < 152; y++) for (let x = 0; x < 244; x++) { const a = ((151 - y) * 244 + x) * 4, b = (y * 244 + x) * 4; for (let q = 0; q < 3; q++) I.data[b + q] = px[a + q]; I.data[b + 3] = px[a + 3]; } g.putImageData(I, 0, 0); SHOTS[k] = c.toDataURL();
  }
  rt.dispose(); renderer.shadowMap.autoUpdate = old; renderer.shadowMap.needsUpdate = true;
  for (const box of document.querySelectorAll('.garage')) for (const k of VEH_NAMES) {
    const v = VEH[k], b = document.createElement('button'), bar = (n, x) => `<span>${n}</span><u style="--v:${Math.round(clamp(x, .08, 1) * 100)}%"></u>`; b.dataset.k = k; b.setAttribute('role', 'radio'); b.innerHTML = `<img alt="" src="${SHOTS[k]}"><b>${k === 'Rig' ? 'War Rig' : k}</b><small>${v.type}. ${v.note}</small><i>${bar('Speed', (v.boost - 120) / 95)}${bar('Weight', Math.sqrt(v.weight / 8))}${bar('Tricks', (v.air - .45) / .95)}</i>`; b.onclick = () => { Net.setKind(k); b.blur(); }; box.append(b);
  }
  drawGarage();
}
function drawGarage() { for (const b of document.querySelectorAll('.garage button')) b.setAttribute('aria-checked', b.dataset.k === Net.kind); }

