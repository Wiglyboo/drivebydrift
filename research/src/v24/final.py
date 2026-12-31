s=open('all.html').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# ---- camera: chosen in Settings, no key any more; 3rd person further back and higher ----
sub("['view', 'Change the view', 'KeyC', ''], ","")
sub("[k('reset', 'view'), 'Put the car upright, change the view']","[k('reset'), 'Put the car upright']")
a=s.index("  if (bound(c, 'view'))"); s=s[:a]+s[s.index("\n",a)+1:]
sub("views: [                // the C key steps through these (metres)","views: [                // chosen in Settings (metres)")
sub("{ name: 'Race view',     back: 10.5, height: 4.7, lookAhead: 13, fov: 60,","{ name: '3rd person',    back: 17, height: 7.6, lookAhead: 13, fov: 62,")
sub("name: 'Drone view', ","name: 'Drone', "); sub("name: 'Top-down view',","name: 'Top down',")
sub('  <div class="opt"><span>Mouse camera</span>','  <div class="opt"><span>Camera view</span><div id="oView"></div><small>3rd person sits behind the car. Drone and Top down show more of the arena.</small></div>\n  <div class="opt"><span>Mouse camera</span>')
sub("this.pick('oCam',","this.pick('oView', CONFIG.camera.views.map((v, i) => [v.name, i]), clamp(load('cameraArena', 1) | 0, 0, CONFIG.camera.views.length - 1), v => { store('cameraArena', v); store('camera', v); cam.view = v; }); this.pick('oCam',")
# ---- arena 20% wider, everything in it moves out with the wall ----
sub("radius: 115,","radius: 138,")
sub("const pitLift =","const PK = PIT.R / 115;                         // the layout was drawn for a radius of 115 m\nconst pitLift =")
sub("PIT.X + Math.sin(a) * 86, PIT.Z + Math.cos(a) * 86","PIT.X + Math.sin(a) * 86 * PK, PIT.Z + Math.cos(a) * 86 * PK"); sub("PIT.X + Math.sin(q) * 40, PIT.Z + Math.cos(q) * 40","PIT.X + Math.sin(q) * 40 * PK, PIT.Z + Math.cos(q) * 40 * PK")
sub("fn(Math.sin(a) * r, Math.cos(a) * r, a, i); } }, thing","fn(Math.sin(a) * r * PK, Math.cos(a) * r * PK, a, i); } }, thing")
sub("[4, 34, .5, 1], [4, 98, 0, 0]]","[4, 34 * PK, .5, 1], [4, 98 * PK, 0, 0]]"); sub("r = 30 + Math.random() * 68; m.roam","r = (30 + Math.random() * 68) * PK; m.roam")
sub("k === FIX, 140)","k === FIX, 140 * PK)"); sub("b.hp < b.max * .85, 70)","b.hp < b.max * .85, 70 * PK)")
sub("k < 46; k++) { let a = Q() * TAU, r = 14","k < 60; k++) { let a = Q() * TAU, r = 14")
sub("PROTOCOL = 21","PROTOCOL = 22")
open('final.html','w').write(s); print(len(s))
