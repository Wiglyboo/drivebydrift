import re,json,subprocess
s=open('control-lab.html').read(); a=s.index("const CONFIG = {"); z=s.index("\n};",a)+3
open('cfg.mjs','w').write(s[a:z]+"\nconst V=CONFIG.vehicles;console.log(JSON.stringify({v:V,o:Object.keys(V).sort((a,b)=>(V[a].type==='Car')-(V[b].type==='Car')),t:CONFIG.truck,s:CONFIG.steering,h:CONFIG.battle.health,hop:CONFIG.hop}))")
