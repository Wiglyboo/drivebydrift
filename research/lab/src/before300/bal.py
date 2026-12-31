import json,subprocess,os,sys
C=json.load(open('cars.json')); cur={k:{'hp':C[k]['hp'],'ram':C[k]['ram'],'gun':{'damage':C[k]['gun']['damage']}} for k in C}
cur['Hotrod']['gun'].update(range=32,speed=45)
fixed={'Hotrod':{'range':32,'speed':45}}
for it in range(9):
    env={**os.environ,'O':'{"points":{}}','T':json.dumps(cur)}
    P=[subprocess.Popen(['node','s1.mjs',str(20000+it*1000+i*100),'8',f'z{i}.json'],env=env,stdout=subprocess.DEVNULL) for i in range(4)]
    [p.wait() for p in P]; R=[r for i in range(4) for r in json.load(open(f'z{i}.json'))]
    s={k:sum(r['cars'][k]['score'] for r in R)/len(R) for k in cur}; mean=sum(s.values())/11
    json.dump(cur,open(f'cur{it}.json','w')); print(it,{k:round(v/mean,2) for k,v in s.items()},flush=True)
    for k in cur:
        f=(mean/s[k])**(.8 if it<4 else .5); g=cur[k]; o=C[k]; cl=lambda v,b,lo,hi:max(b*lo,min(b*hi,v))
        g['gun']['damage']=cl(g['gun']['damage']*f**.7,o['gun']['damage'],.4,2.2); g['hp']=cl(g['hp']*f**.3,o['hp'],.75,1.5); g['ram']=cl(g['ram']*f**.5,o['ram'],.7,1.5)
print(json.dumps(cur))
