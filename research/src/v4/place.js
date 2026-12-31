for (const [k, v] of Object.entries(TINTS)) TINTS[k] = Array.isArray(v) ? v.map(c => new THREE.Color(c)) : Object.fromEntries(Object.entries(v).map(([a, b]) => [a, b.map(c => new THREE.Color(c))]));
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];

// Places one prop and, if it is solid, registers it for collisions. Ids are the same for every player.
function place(c, R, big, type, x, z, s = 1, yaw = 0, { sink = 0, tilt = 0, tint = null, sy = s, y = null } = {}) {
  const id = c.key * 512 + (big ? 0 : 256) + (big ? c.nBig++ : c.nSmall++), p = PROPS[type];
  const t = broken.get(id); if (t !== undefined) { if (performance.now() - t < RESPAWN()) return null; broken.delete(id); }
  const gy = y ?? groundAt(x, z) - sink; tmpM.compose(tmpP.set(x, gy, z), tmpQ.setFromEuler(tmpE.set(tilt, yaw, tilt * .6)), tmpS.set(s, sy, s));
  const it = addItem(type, tmpM, tint); if (!it) return null; it.id = id; c[big ? 'big' : 'small'].push(it);
  if (p.r || p.box) { const o = { id, it, x, z, y: gy, top: gy + p.top * sy, yaw, big, t: p.t * s * s * sy, hurt: 0, s }; if (p.box) { o.hx = p.box[0] * s; o.hz = p.box[1] * s; o.r = Math.hypot(o.hx, o.hz); } else o.r = p.r * s; c.solids.push(o); }
  return it;
}
