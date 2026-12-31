import {open} from '/tmp/w/v23/t.mjs';const [b,p]=await open({viewport:{width:1280,height:720}});await p.waitForTimeout(400);
const view=async(n,ang,r,y,la,lr,ly)=>{await p.evaluate(([ang,r,y,la,lr,ly])=>{const G=GAME,c=G.camera,P=(a,r)=>[-690+Math.sin(a)*r,400+Math.cos(a)*r],H=12.4;window.__f(performance.now());const [x,z]=P(ang,r),[u,w]=P(la,lr);c.position.set(x,H+y,z);c.lookAt(u,H+ly,w);c.updateMatrixWorld()},[ang,r,y,la,lr,ly]);await p.shot(n)};
await p.evaluate(()=>{for(let i=0;i<60*3.6;i++)GAME.advance(1/60)});const D=Math.PI/3;
await view('v0',D*1,100,6,D*1,138,11);await view('v1',D*2.0+.12,92,10,D*2,138,10);await view('v2',D*3,60,34,D*3,138,6);await view('v3',D*1.25,131,3,D*1.6,134,3);await b.close();
