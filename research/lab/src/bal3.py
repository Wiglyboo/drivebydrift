import json,subprocess,os,sys
C=json.load(open('cars.json')); f0=sys.argv[1]; n=int(sys.argv[2]); seed=int(sys.argv[3])
cur=json.load(open(f0)) if os.path.exists(f0) else {k:{'ram':C[k]['ram'],'gun':{'damage':C[k]['gun']['damage'],**({'burn':C[k]['gun']['burn']} if k=='Hotrod' else {})}} for k in C}
if not os.path.exists(f0): cur['Hotrod']['gun'].update(damage=1.6,burn=8); cur['Brute']['gun']['damage']=95; cur['Bus']['gun']['damage']=34
for it in range(n):
    env={**os.environ,'O':'{"points":{}}','T':json.dumps(cur)}
    P=[subprocess.Popen(['node','s1.mjs',str(seed+it*1000+i*100),'7',f'z{i}.json'],env=env,stdout=subprocess.DEVNULL) for i in range(4)]
    [p.wait() for p in P]; R=[r for i in range(4) for r in json.load(open(f'z{i}.json'))]
    s={k:sum(r['cars'][k]['score'] for r in R)/len(R) for k in cur}; mean=sum(s.values())/11
    print(it,{k:round(v/mean,2) for k,v in s.items()},flush=True)
    for k in cur:
        f=(mean/s[k])**(.9 if it<3 else .6); g=cur[k]; g['gun']['damage']*=f
        if 'burn' in g['gun']: g['gun']['burn']*=f
        g['ram']=max(.4,min(2.6,g['ram']*f**.35))
    json.dump(cur,open(f0,'w'))
print({k:(round(v['ram'],2),{a:round(b,2) for a,b in v['gun'].items()}) for k,v in cur.items()})
