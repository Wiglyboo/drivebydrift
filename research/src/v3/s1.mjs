import {open} from './t.mjs';const [b,p]=await open();
await p.sim(3);await p.shot('v0');
console.log(await p.evaluate(()=>{const G=GAME,r=[];for(const c of G.CITIES){let m=1e9;for(const q of G.ROADS[0].pts)m=Math.min(m,Math.hypot(q.x-c.X,q.z-c.Z));r.push([c.name,Math.round(m-c.S),+c.H.toFixed(1),Math.round(G.inland(c.X,c.Z))])}
 return JSON.stringify({r,ramps:G.RAMPS.length,ringLen:G.ROADS.map(R=>R.pts.length*24),minInland:Math.min(...G.ROADS[0].pts.map(q=>Math.round(G.inland(q.x,q.z)))),tris:G.renderer.info.render.triangles,calls:G.renderer.info.render.calls})}));
await p.click('#bStart');console.log(await p.sim(1));await p.shot('v1');
console.log('drive',await p.sim(2,['KeyW']));await p.shot('v2');console.log(await p.sim(4,['KeyW']));await p.shot('v3');
await b.close();
