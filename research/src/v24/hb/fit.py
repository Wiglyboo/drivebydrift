# fits boxes to the real shape of a car. x is mirrored, so every box sits on the middle line: [z0, z1, half width, y0, y1]
import json,sys,numpy as np
S=.06; k=sys.argv[1]; NB=int(sys.argv[2]); NG=int(sys.argv[3]); rng=np.random.default_rng(4)
def vox(t,thin):
    t=np.array(t).reshape(-1,3,3); lo=np.floor(t.min((0,1))/S).astype(int)-3; hi=np.ceil(t.max((0,1))/S).astype(int)+4; m=max(-lo[0],hi[0]); lo[0]=-m; hi[0]=m
    A=np.zeros(hi-lo,bool); e=np.maximum(np.linalg.norm(t[:,1]-t[:,0],axis=1),np.maximum(np.linalg.norm(t[:,2]-t[:,0],axis=1),np.linalg.norm(t[:,2]-t[:,1],axis=1)))
    for q,l in zip(t,e):
        n=max(1,int(np.ceil(l/(S*.6)))); i,j=np.meshgrid(np.arange(n+1),np.arange(n+1)); s=i+j<=n; u=i[s]/n; v=j[s]/n; p=q[0]+u[:,None]*(q[1]-q[0])+v[:,None]*(q[2]-q[0]); c=np.floor(p/S).astype(int)-lo; A[c[:,0],c[:,1],c[:,2]]=1
    up=np.maximum.accumulate(A,1); dn=np.maximum.accumulate(A[:,::-1],1)[:,::-1]; F=up&dn; F=np.maximum.accumulate(F,0)&np.maximum.accumulate(F[::-1],0)[::-1]; F=np.maximum.accumulate(F,1)&np.maximum.accumulate(F[:,::-1],1)[:,::-1]        # solid between the lowest and the highest point
    sh=lambda M,a,d:np.roll(M,d,a)
    if thin:                                                                                         # drop what is thinner than about 20 cm: aerial, rags, spikes
        E=F.copy()
        for a in (0,2): E=E&sh(E,a,1)&sh(E,a,-1)
        lab=np.zeros_like(E); c=np.argwhere(E); mid=c[np.argmin(np.abs(c-np.array(E.shape)/2).sum(1))]; lab[tuple(mid)]=1
        while 1:
            n=lab.copy()
            for a in (0,1,2): n|=sh(n,a,1)|sh(n,a,-1)
            n&=E
            if n.sum()==lab.sum(): break
            lab=n
        D=lab
        for a in (0,2): D=D|sh(D,a,1)|sh(D,a,-1)
        F=F&D
    return F,lo
def fit(F,lo,n):
    X=F.shape[0]//2; f=(F[X:].astype(float)+F[:X][::-1])/2; W=float(sys.argv[4])*f-1; C=np.zeros(f.shape,bool); B=[]
    I=lambda R:np.pad(R,((1,0),)*3).cumsum(0).cumsum(1).cumsum(2)
    def best(R,b0=None):
        G=I(R); sc=lambda w,y0,y1,z0,z1:G[w,y1,z1]-G[w,y0,z1]-G[w,y1,z0]+G[w,y0,z0]; top=(-1e9,None)
        for s in range(1 if b0 else 60):
            if b0: w,y0,y1,z0,z1=b0
            else:
                w=rng.integers(3,f.shape[0]); y0,y1=sorted(rng.choice(f.shape[1]+1,2,0)); z0,z1=sorted(rng.choice(f.shape[2]+1,2,0))
            old=None
            while old!=(w,y0,y1,z0,z1):
                old=(w,y0,y1,z0,z1); w=1+int(np.argmax([sc(a,y0,y1,z0,z1) for a in range(1,f.shape[0]+1)])); y0=int(np.argmax(sc(w,np.arange(0,y1),y1,z0,z1))); y1=y0+1+int(np.argmax(sc(w,y0,np.arange(y0+1,f.shape[1]+1),z0,z1))); z0=int(np.argmax(sc(w,y0,y1,np.arange(0,z1),z1))); z1=z0+1+int(np.argmax(sc(w,y0,y1,z0,np.arange(z0+1,f.shape[2]+1))))
            v=sc(w,y0,y1,z0,z1)
            if v>top[0]: top=(v,(w,y0,y1,z0,z1))
        return top[1]
    cov=lambda L:[C.__setitem__(Ellipsis,False)]+[C.__setitem__((slice(0,w),slice(a,b),slice(c,d)),True) for w,a,b,c,d in L]
    def val(L): cov(L); return W[C].sum()
    top=None
    for trial in range(3):
        B=[]
        for i in range(n): cov(B); B.append(best(np.where(C,0,W)))
        for r in range(25):
            o=list(B)
            for i in range(n):
                cov(B[:i]+B[i+1:]); R=np.where(C,0,W); q=best(R,B[i]); z=best(R) if r%5==0 else q; B[i]=max((B[i],q,z),key=lambda b:val(B[:i]+B[i+1:]+[b]))
            if B==o and r%5==1: break
        if top is None or val(B)>val(top): top=B
    B=top; cov(B); full=np.concatenate([C[::-1],C]); st=[]
    for a in (None,1,0,2):
        p,q=(F,full) if a is None else (F.any(a),full.any(a)); st.append((round((p&q).sum()/p.sum(),3),round((q&~p).sum()/p.sum(),3)))
    return [[round((c+lo[2])*S,2),round((d+lo[2])*S,2),round(w*S,2),round((a+lo[1])*S,2),round((b+lo[1])*S,2)] for w,a,b,c,d in B],st,F
o=json.load(open(k+'.json')); F,lo=vox(o['car'],1); b,st,F2=fit(F,lo,NB); ty,tz,sc=o['t']; g=np.array(o['gun']).reshape(-1,3); g[:,1]-=ty; g[:,2]-=tz; G,gl=vox(g,0); gb,gs,_=fit(G,gl,NG)
v=np.argwhere(F); ex=[round((v[:,i].max()-v[:,i].min()+1)*S,2) for i in (2,0,1)]
json.dump(dict(body=sorted(b),gun=sorted(gb),t=o['t'],size=ex,st=st,gs=gs),open(k+'_fit.json','w')); np.savez_compressed(k+'_vox',F=F,lo=lo)
print(k,'size',ex,'body 3D/top/side/front hit,extra',st,'gun',gs)
