import re,sys
sys.path.insert(0,'/tmp/w/v13')
s=open('base.html').read()
def sub(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!! count',c,a[:90]); sys.exit(1)
    s=s.replace(a,b)
from perf import perf; perf(sub)
try:
    from ui import apply; s=apply(s)
except ModuleNotFoundError: pass
open('index.html','w').write(s)
