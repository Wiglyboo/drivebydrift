import sys
sys.path.insert(0,'/tmp/w/v15')
s=open('base.html').read()
def sub(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!! count',c,a[:110]); sys.exit(1)
    s=s.replace(a,b)
from track import track; track(sub)
try:
    from race import race
except ModuleNotFoundError: race=None
if race: race(sub)
sub("window.GAME = {","window.GAME = { LAP, lapAt, lapNear,")
open('index.html','w').write(s)
