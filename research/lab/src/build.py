s=open('base.html').read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
a=s.index("/* ===== 16. MAIN LOOP"); z=s.index("</script>",a); s=s[:a]+open('lab.js').read().replace('/*GUNS*/',open('guns.js').read().replace('/*CARS*/',open('cars.json').read().strip()))+s[z:]
sub("<title>Dune &amp; Tide</title>","<title>Control lab</title>"); sub("Loading the island…","Loading the pad…")
sub("  collide(T); rails(T, car); ram(Me);","  padWall(T); collide(T); rails(T, car); ram(Me);")
sub("  if (hudTick++ % 4) return;","  return;")
# Cmd on a Mac: the browser does not say when other keys are let go. Keys that repeat are followed closely, the opposite direction ends a turn, W is kept
sub("if (performance.now() - t > 700) {","if (!BINDS.gas.includes(c) && performance.now() - t > (c !== cmd.last ? 700 : cmd.rep ? 180 : 560)) {")
sub("if (playing && meta) cmd.keys.set(c, performance.now());","if (playing && meta) { cmd.keys.set(c, performance.now()); cmd.last = c; cmd.rep = e.repeat; for (const q of BINDS.left.includes(c) ? BINDS.right : BINDS.right.includes(c) ? BINDS.left : []) { keys.delete(q); cmd.keys.delete(q); } }")
sub("for (const c of this.keys.keys()) keys.delete(c); this.keys.clear();","for (const c of this.keys.keys()) if (!BINDS.gas.includes(c)) keys.delete(c); this.keys.clear();")
open('control-lab.html','w').write(s)
