import sys
sys.path.insert(0,'/tmp/w/v18')
s=open('base.html').read()
def sub(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!! count',c,a[:110]); sys.exit(1)
    s=s.replace(a,b)
def cut(a,z,b):
    global s
    i=s.find(a)
    if i<0 or s.count(a)!=1: print('!! cut',s.count(a),a[:90]); sys.exit(1)
    j=s.find(z,i)
    if j<0: print('!! end',z[:90]); sys.exit(1)
    s=s[:i]+b+s[j:]
from arena import arena; arena(sub,cut)
sub('window.GAME = {','window.GAME = { Pit, PIT, P$, SPOTS, ')
open('index.html','w').write(s)
