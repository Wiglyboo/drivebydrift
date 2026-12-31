import {open} from '/tmp/w/v23/t.mjs';const [b,p]=await open({viewport:{width:1280,height:720}});await p.waitForTimeout(300);
await p.evaluate(()=>{const G=GAME;for(let i=0;i<260;i++)G.advance(1/60);window.put=(F,x,z,yaw)=>{const T=F.T;Object.assign(T,{x,z,yaw,vx:0,vz:0,vy:0,yawRate:0,door:-1,flip:0,barrel:0,pitch:0,roll:0});T.groundY=T.y=T.fly=G.gy(x,z);F.fx.safe=0};
window.scene=(view,dist,pos)=>{const q=G.Grass.list[5],B=[...G.Battle.bots.values()],R=G.renderer,r=R.render,A=G.Me.T;G.cam.view=view;put(G.Me,q.x-dist,q.z,1.57);G.cam.init=false;R.render=()=>{};const fix=()=>{pos(q,B);B.forEach((b,i)=>{b.firedAt=[-9,-9];b.lostAt=-9;b.fx.safe=0;b.heat=[0,0];if(i>2)put(b,q.x+60+i*8,q.z+30,0)})};for(let i=0;i<14;i++){fix();window.__f(performance.now()+i*17)}fix();R.render=r;window.__f(performance.now()+300);return B.slice(0,3).map(b=>b.kind+' hidden '+G.Grass.hides(b,A)+' tag '+(b.label&&!b.label.hidden))+''}});
const s=async(n,f)=>{console.log(n,await p.evaluate(f));await p.shot(n)};

const far=(q,B)=>{put(B[0],q.x,q.z-3.5,.4);put(B[2],q.x+1,q.z+4,1.2);put(B[1],q.x-4,q.z+q.rz+7,.4)};
await s('g0',"("+(()=>{const G=GAME;scene(0,30,(q,B)=>{put(B[0],q.x,q.z-3.5,.4);put(B[2],q.x+1,q.z+4,1.2);put(B[1],q.x-4,q.z+q.rz+7,.4)});return scene(0,30,(q,B)=>{put(B[0],q.x,q.z-3.5,.4);put(B[2],q.x+1,q.z+4,1.2);put(B[1],q.x-4,q.z+q.rz+7,.4)})})+")()");
await s('g1',()=>scene(1,26,(q,B)=>{put(B[1],q.x,q.z-3,.4);put(B[2],q.x+2,q.z+4,1.2);put(B[0],q.x-4,q.z+q.rz+9,.4)}));
await s('g2',()=>scene(0,0,(q,B)=>{for(let i=0;i<3;i++)put(B[i],q.x+30+i*8,q.z-9+i*9,.4)}));
await s('g3',()=>scene(2,0,(q,B)=>{for(let i=0;i<3;i++)put(B[i],q.x+30+i*8,q.z-9+i*9,.4)}));
await b.close();