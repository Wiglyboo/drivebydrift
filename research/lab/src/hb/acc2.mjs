// real shape (ray against the model) against the hit box, level shots at firing height and shots from above, 24 directions
import {open} from './t.mjs';const [b,p]=await open();
await p.evaluate(()=>{window.__x=1});
console.log(await p.evaluate(()=>{const G=GAME,X=G.HBX,out=[];
 for(const k of ['Buggy','Rig','Interceptor']){G.pickCar(k);for(let i=0;i<30;i++)G.advance(1/60);const R=X.rig(),V=X.V(k),T={x:0,y:0,z:0,yaw:0};
  R.root.position.set(0,0,0);R.root.rotation.set(0,0,0);R.body.position.set(0,0,0);R.body.rotation.set(0,0,0);R.turret.rotation.y=.6;R.gun3.position.z=0;R.root.updateMatrixWorld(true);const M=[];R.root.traverse(o=>{if(o.isMesh&&o.name!=='ink'&&o.material.side!==1&&!X.isInk(o))M.push(o)});
  const O={T,V,rig:R},rc=new X.THREE.Raycaster(),v=(x,y,z)=>new X.THREE.Vector3(x,y,z);const res=[],P=[];
  for(const el of [0,.35]){let both=0,miss=0,extra=0,none=0,mis=[0,0];for(let a=0;a<24;a++){const w=a/24*Math.PI*2+.07;for(let l=-5.2;l<=5.2;l+=.1){const dx=Math.sin(w),dz=Math.cos(w),A=[-dx*15+dz*l,1.04+15*el,-dz*15-dx*l],B=[dx*15+dz*l,el?1.04-3*0-15*el:1.04,dz*15-dx*l];
    const d=v(B[0]-A[0],B[1]-A[1],B[2]-A[2]),n=d.length();rc.set(v(...A),d.normalize());rc.far=n;const hitM=rc.intersectObjects(M,false).length>0,hitB=X.hitCar(O,A,B,0)<=1;if(hitM&&hitB)both++;else if(hitM){miss++;if(!el){const q=rc.intersectObjects(M,false);P.push('m'+q[0].point.x.toFixed(1)+','+q[0].point.z.toFixed(1))}}else if(hitB){extra++;if(!el){const t=X.hitCar(O,A,B,0);P.push('x'+(A[0]+(B[0]-A[0])*t).toFixed(1)+','+(A[2]+(B[2]-A[2])*t).toFixed(1))}}}}
   res.push(`${el?'from above':'level'}: ${(both/(both+miss)*100).toFixed(1)}% of real hits count, ${(extra/(both+miss)*100).toFixed(1)}% extra`)}
  const c={};for(const q of P)c[q]=(c[q]||0)+1;out.push(k+' '+Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,22).map(x=>x.join(':')).join('  '))}return out.join('\n')}));await b.close();
