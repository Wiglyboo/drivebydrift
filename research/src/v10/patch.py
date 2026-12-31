s=open('base.html').read()
def sub(a,b):
    global s
    assert a in s,('missing',a[:120]); s=s.replace(a,b,1)
def cut(a,b,new):
    global s
    assert a in s,('missing',a[:120]); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
cut("const MOUNT = {","function makeRig(kind, paint) {",open('gunstyle.js').read())
# ---- camera follows the mouse
sub("    turnLag: 2.6,","    mouseTurn: 75,          // degrees the camera turns when the pointer is at the left or right edge (0 = never)\n    mouseShift: 9,          // metres it slides toward the pointer\n    mouseLag: 5,            // lower = lazier\n    turnLag: 2.6,")
sub("slide: 1, fov: CONFIG","slide: 1, turn: 0, px: 0, py: 0, fov: CONFIG")
sub("  const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), narrow","""  // the pointer turns and shifts the view. Only its place on the screen counts, so a still mouse gives a still camera
  const free = game.mode === 'play' && Guns.live && cam.mouse && !BigMap.open && !Me.dead, mx = free ? clamp(Guns.mouse[0] / innerWidth * 2 - 1, -1, 1) : 0, my = free ? clamp(1 - Guns.mouse[1] / innerHeight * 2, -1, 1) : 0, soft = damp(C.mouseLag, dt), curve = v => Math.sign(v) * Math.max(0, Math.abs(v) - .06) ** 1.35 * 1.09;
  cam.turn += (-curve(mx) * C.mouseTurn * Math.PI / 180 - cam.turn) * soft; cam.px += (curve(mx) * C.mouseShift - cam.px) * soft; cam.py += (curve(my) * C.mouseShift - cam.py) * soft;
  const s = Math.sin(cam.yaw + cam.turn), c = Math.cos(cam.yaw + cam.turn), sx = s * cam.py - c * cam.px, sz = c * cam.py + s * cam.px, narrow""")
sub("  cam.pos.set(cam.look.x - s * back, cam.look.y + high, cam.look.z - c * back);","  cam.pos.set(cam.look.x - s * back + sx, cam.look.y + high, cam.look.z - c * back + sz);")
sub("camera.lookAt(T.x * .5 + cam.look.x * .5 + s * a, cam.look.y + 1, T.z * .5 + cam.look.z * .5 + c * a);","camera.lookAt(T.x * .5 + cam.look.x * .5 + s * a + sx, cam.look.y + 1, T.z * .5 + cam.look.z * .5 + c * a + sz);")
sub("Guns.seen = true; });\ncanvas","Guns.seen = true; if (game.mode === 'play') Guns.live = true; });\ncanvas") if "Guns.seen = true; });\ncanvas" in s else sub("Guns.mouse = [e.clientX, e.clientY]; Guns.seen = true; });","Guns.mouse = [e.clientX, e.clientY]; Guns.seen = true; if (game.mode === 'play') Guns.live = true; });")
sub("function resume() { game.mode = 'play';","function resume() { game.mode = 'play'; Guns.live = false;")
sub("Guns.live = false;","Guns.live = false;")
sub('<button class="alt cast"></button>','<button class="alt cast"></button><button class="alt" id="bCam"></button>')
sub("$('bPause').onclick = pause;","{ const draw = () => { $('bCam').textContent = 'Mouse camera: ' + (cam.mouse ? 'On' : 'Off'); }; cam.mouse = load('mousecam', 1); draw(); $('bCam').onclick = e => { cam.mouse = cam.mouse ? 0 : 1; store('mousecam', cam.mouse); draw(); e.currentTarget.blur(); }; }\n$('bPause').onclick = pause;")
sub('</style>','''  body.aiming #right #bPause { pointer-events: auto; } body.aiming #right, body.aiming #right *:not(#bPause), body.aiming #slots, body.aiming #guns, body.aiming #slots *, body.aiming #guns * { pointer-events: none; }   /* a shot near the edge must not press a button */
</style>''')
open('index.html','w').write(s)
