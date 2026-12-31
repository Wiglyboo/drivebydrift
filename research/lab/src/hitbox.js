/* Key H: the hit box of every car. Shots and rams test these circles, not the model. The gun on the roof is not part of it */
const HB = { on: false, sets: new Map(), side: new THREE.MeshBasicMaterial({ color: '#19c3ff', transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide }), edge: new THREE.MeshBasicMaterial({ color: '#00a2e8', depthTest: false, transparent: true }), geo: new THREE.CylinderGeometry(1, 1, 1, 32, 1, true), ring: new THREE.RingGeometry(.92, 1, 48) };
addEventListener('keydown', e => { if (e.code === 'KeyH' && !e.repeat && !e.metaKey && !e.ctrlKey) HB.on = !HB.on; });
function hitBoxes() {
  const L = [[Me, car, truck, !!HB.on], ...DUMMIES.map(D => [D, D.V, D.T, HB.on && targetsOn && !D.dead])];
  for (const [id, V, T, show] of L) {
    let S = HB.sets.get(id); if (!show) { if (S) S.g.visible = false; continue; }
    if (!S || S.V !== V) { if (S) scene.remove(S.g); const g = new THREE.Group(); for (const o of V.hull) { const c = new THREE.Mesh(HB.geo, HB.side), r = new THREE.Mesh(HB.ring, HB.edge); c.position.set(0, 2.1, o); c.scale.set(V.rad, 4.2, V.rad); r.rotation.x = -Math.PI / 2; r.position.set(0, .12, o); r.scale.setScalar(V.rad); r.renderOrder = 9; g.add(c, r); } scene.add(g); HB.sets.set(id, S = { g, V }); }
    S.g.visible = true; S.g.position.set(T.x, T.y, T.z); S.g.rotation.y = T.yaw;
  }
}
