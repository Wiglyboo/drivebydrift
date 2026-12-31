import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1280,height:800}});
await p.sim(3);await p.shot('v0');
console.log(await p.evaluate(()=>JSON.stringify({camps:GAME.CAMPS.length,ramps:GAME.RAMPS.length,tris:GAME.renderer.info.render.triangles,calls:GAME.renderer.info.render.calls,props:Object.entries(GAME.PROPS).map(([k,q])=>k+':'+q.mesh.geometry.attributes.position.count/3+'x'+q.items.length).join(' ')})));
await p.click('#bStart');await p.sim(1);await p.shot('v1');
const near=async(n,type,view=0,dist=22)=>{const r=await p.evaluate(([type,view,dist])=>{const G=GAME;G.cam.view=view;for(const c of G.CAMPS.slice(1)){G.travelTo(c.X,c.Z,0);for(let i=0;i<60;i++)G.advance(1/60);for(const q of G.loaded.values())for(const s of q.solids)if(s.it&&s.it.p.name===type){const a=s.yaw+.5;G.travelTo(s.x+Math.sin(a)*dist,s.z+Math.cos(a)*dist,a+Math.PI);for(let i=0;i<70;i++)G.advance(1/60);return c.name||'small'}}},[type,view,dist]);await p.shot(n);console.log(n,r)};
await near('v2','shed');await near('v3','barn',1);await near('v4','bus',1);await near('v5','watch',0,20);
await b.close();
