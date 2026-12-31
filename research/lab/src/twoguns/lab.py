s=open('/tmp/w/lab2/guns2.html').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
i=s.index('</style>'); s=s[:i]+open('lab.css').read()+s[i:]
i=s.index('<div id="cross"'); j=s.rindex('\n',0,i); s=s.replace('<section class="menu" id="pause" hidden>','<aside id="lab"></aside>\n<section class="menu" id="pause" hidden>',1)
sub("$('bPublic').disabled = false; Menu.start(); Lobby.bind();","$('bPublic').disabled = false; Menu.start(); Lobby.bind(); setTimeout(() => Lab.init());")
sub("window.GAME = { two,",open('lab.js').read()+"window.GAME = { Lab, two,")
# what you did, per gun
sub("h[0] += d * (F.bot >= 0 ? G$.botDamage : 1);","h[0] += d * (F.bot >= 0 ? G$.botDamage : 1); if (F.me) Lab.add(q.G === F.V.gun2 ? 1 : 0, d);")
sub("Guns.take(O, c.F, G.damage * k * this.share(c.F),","if (c.F.me) Lab.add(1, G.damage * k); Guns.take(O, c.F, G.damage * k * this.share(c.F),")
sub("O.burnNext += .5; Battle.hurt(","O.burnNext += .5; if (O.burnBy.me) Lab.add(1, G.burn * .5); Battle.hurt(")
sub("  if (game.mode === 'title') { input.throttle" if False else "Guns.update(dt);\n    const flying","Guns.update(dt); Lab.update(dt);\n    const flying")
sub("Pit.on ? 'cameraArena' : 'camera', Pit.on ? 1 : 0)","Pit.on ? 'cameraArena' : 'camera', 0)")
import re
assert "load('cameraArena', 1)" in s
s=re.sub(r"load\('cameraArena', 1\)","load('cameraArena', 0)",s).replace("load('cameraArena', P$.view","load('cameraArena', 0")
s=re.sub(r'<title>.*?</title>','<title>Rust in Pieces: gun test</title>',s,count=1)
s=s.replace("'dune-tide:'","'rust-lab:'")
open('/tmp/w/lab2/gun-test.html','w').write(s); print(len(s), s.count('rust-lab:'))
