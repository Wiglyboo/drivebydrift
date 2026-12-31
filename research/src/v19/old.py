def old(sub, cut):
    # the Arena drives and looks like the version before the Race view (v16). A race keeps the new controls
    sub("    pillars: 8, lateSeconds: 20,", "    old: { fastTurn: 1.02, trail: 5.6, turn: 75, shift: 9 },   // the earlier controls, used here only: turn rate at top speed (rad/s), grip, how far the pointer turns (degrees) and slides (metres) the drone view\n    pillars: 8, lateSeconds: 20,")
    sub("  { const back = input.steer * T.steer < 0 || !input.steer, k = h * (back", "  const was_ = Pit.on && P$.old;               // the earlier controls\n  if (was_) { const k = h * (input.steer ? 5.5 : 8); T.steer += clamp(input.steer - T.steer, -k, k); } else { const back = input.steer * T.steer < 0 || !input.steer, k = h * (back")
    sub("const k = 1 - .86 * Math.min(1,", "const k = 1 - (was_ ? .72 : .86) * Math.min(1,")
    sub("lerp(surf.grip * car.grip,", "lerp((was_ && surf === CONFIG.surfaces.trail ? was_.trail : surf.grip) * car.grip,")
    sub("turn = Math.min(S.slowTurn, S.sideForce / Math.max(sp, 5));", "turn = was_ ? lerp(S.slowTurn, was_.fastTurn, clamp(sp / (C.topSpeed / 3.6), 0, 1)) : Math.min(S.slowTurn, S.sideForce / Math.max(sp, 5));")
    sub("((trick ? 0 : input.steer * .7 +", "((trick ? 0 : was_ ? input.steer * A.spin * car.air : input.steer * .7 +")
    sub("  const C = CONFIG.camera, T = truck, title = game.mode === 'title';\n", "  const C = CONFIG.camera, T = truck, title = game.mode === 'title', was_ = Pit.on && P$.old; if (cam.pit !== Pit.on) { cam.pit = Pit.on; cam.view = viewOf(); }   // the arena starts in the drone view and remembers its own choice\n")
    sub("(v.turn ?? C.mouseTurn)", "(v.turn ?? (was_ ? was_.turn : C.mouseTurn))")
    sub("(v.shift ?? C.mouseShift)", "(v.shift ?? (was_ ? was_.shift : C.mouseShift))", 2)
    sub("store('camera', cam.view); }", "store(Pit.on ? 'cameraArena' : 'camera', cam.view); }")
    sub("cam.view = clamp(load('camera', 0) | 0, 0, CONFIG.camera.views.length - 1);", "cam.view = viewOf();")
    sub("function updateCamera(dt, t) {", "function viewOf() { return clamp(load(Pit.on ? 'cameraArena' : 'camera', Pit.on ? 1 : 0) | 0, 0, CONFIG.camera.views.length - 1); }\nfunction updateCamera(dt, t) {")
    # level on wrecks and deaths: the same order in every browser, and the winner on top
    sub("this.fighters().sort((a, b) => this.kills(b.id) - this.kills(a.id) || (M.x[a.id] || 0) - (M.x[b.id] || 0))", "this.fighters().sort((a, b) => (M.ph === 'end' ? (b.id === M.w) - (a.id === M.w) : 0) || this.kills(b.id) - this.kills(a.id) || (M.x[a.id] || 0) - (M.x[b.id] || 0) || (a.id < b.id ? -1 : 1))")
