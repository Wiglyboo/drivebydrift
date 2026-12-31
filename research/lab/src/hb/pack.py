import json,numpy as np
O=['Pickup','Rig','Brute','Camper','Bus','Interceptor','Scrapper','Rally','Hotrod','Hearse','Buggy'];out={}
clean=lambda B:[b for i,b in enumerate(B) if b[2]>=.12 and not any(j!=i and c[0]<=b[0]+.05 and c[1]>=b[1]-.05 and c[2]>=b[2]-.05 and c[3]<=b[3]+.05 and c[4]>=b[4]-.05 for j,c in enumerate(B))]
for k in O:
    d=json.load(open(k+'_fit.json'));B=clean(d['body'])+([[-1.2,1.2,.9,.9,1.3]] if k=='Brute' else []);  # Brute: axles and springs count, or level shots slip through under it
    Q=clean(d['gun']);z0=min(b[0] for b in B);z1=max(b[1] for b in B);w=max(b[2] for b in B);ty,tz,_=d['t']
    zs=np.arange(z0+.05,z1,.03);hit=np.mean([any(b[0]<=z<=b[1] and b[3]-.05<=1.1<=b[4]+.05 for b in B) for z in zs])
    out[k]=dict(body=B,gun=Q,ty=round(ty,3),tz=round(tz,3),rect=[z0,z1,w],top=max(b[4] for b in B)); print(k,len(B),len(Q),'rect',round(z1-z0,2),round(2*w,2),'model',d['size'],'at 1.1 m',round(hit,3))
json.dump(out,open('/tmp/w/lab/boxes.json','w'))
for y in (.9,.95,1,1.02,1.04,1.06,1.08,1.1,1.15,1.2):
    r=[]
    for k in O:
        B=out[k]['body'];zs=np.arange(out[k]['rect'][0]+.05,out[k]['rect'][1],.03);r.append(round(np.mean([any(b[0]<=z<=b[1] and b[3]-.05<=y<=b[4]+.05 for b in B) for z in zs]),2))
    print(y,min(r),[float(x) for x in r])
