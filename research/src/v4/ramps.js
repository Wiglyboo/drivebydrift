{
  // Scrap Arena: four kickers facing the middle and a big table
  const M = CAMPS[0], at = (c, lx, lz, yaw, ...a) => { const [x, z] = fromCamp(c, lx, lz); addRamp(a[0], x, z, yaw + c.yaw, a[1], a[2], a[3]); };
  at(M, 0, 0, 0, 'hump', 12, 26, 2.8);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; at(M, Math.sin(a) * 40, Math.cos(a) * 40, a + Math.PI, 'kick', 8, 10, 2.3); }
  // Bone Flats stunt park
  const sx = BIOMES[BONE].X, sz = BIOMES[BONE].Z;
  for (let i = 0; i < 5; i++) { addRamp('kick', sx - 120 + i * 60, sz - 60, 0, 10, 13 + i * 2.2, 2.4 + i * 0.8); addRamp('hump', sx - 120 + i * 60, sz + 70, 0, 12, 30, 2.4 + (i % 3) * 0.8); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; addRamp('kick', sx + Math.sin(a) * 210, sz + Math.cos(a) * 210, a + Math.PI, 12, 18, 4.2); }
  // and on open ground wherever it is level enough
  const R = rng(4242);
  for (let i = 0, made = 0; i < 2600 && made < 120 * CONFIG.world.ramps; i++) {
    const x = (R() * 2 - 1) * HALF * 0.9, z = (R() * 2 - 1) * HALF * 0.9, yaw = R() * TAU; if (inland(x, z) < 60 || campAt(x, z, 14)) continue;
    const l = 10 + R() * 8, sn = Math.sin(yaw) * l / 2, cs = Math.cos(yaw) * l / 2, a = heightFn(x - sn, z - cs), b = heightFn(x + sn, z + cs), c = heightFn(x + cs, z - sn), d = heightFn(x - cs, z + sn);
    const rd = roadNear(x, z).dist; if (rd < 12 || Math.abs(a - b) > 1.1 || Math.abs(c - d) > 1.4) continue; addRamp('kick', x, z, yaw, 8, l, l * 0.23); made++;
  }
}
