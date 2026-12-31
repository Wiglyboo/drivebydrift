import sys
sys.path.insert(0,'/tmp/w/v14')
s=open('base.html').read()
def sub(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!! count',c,a[:90]); sys.exit(1)
    s=s.replace(a,b)
from cars import cars; cars(sub)
try:
    from lobby import lobby; lobby(sub)
except ModuleNotFoundError: pass
from calm import calm; calm(sub)
sub("window.GAME = {","window.GAME = { lineup(D) { const V = VEH_NAMES.map((k, i) => { const r = makeRig(k, PAINT_NAMES[(i * 3) % 8]); r.dmg.value = D; const x = truck.x + (i % 6 - 2.5) * 6.2 + (i > 5 ? 3 : 0), z = truck.z + 40 + (i > 5 ? -6 : 5); r.root.position.set(x, groundAt(x, z), z); r.root.rotation.y = .5; return r; }); updateChunks(true); return V; },") if '--test' in sys.argv else None
open('test.html' if '--test' in sys.argv else 'index.html','w').write(s)
