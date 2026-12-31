import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1900,height:1060}});
const D=+process.argv[2]||0;const K=await p.evaluate(()=>Object.keys(GAME.VEH));
// line up all vehicles near the title spot
await p.evaluate(D=>{const G=GAME,T=G.truck;document.querySelectorAll('section,#grade,#hud,#labels').forEach(e=>e.style.display='none');const V=G.lineup(D);},D);
for(const v of ['front','back','drone']){await p.evaluate(v=>{const c=GAME.camera,T=GAME.truck,y=GAME.groundAt(T.x,T.z),z=T.z+40,x=T.x;if(v==='front'){c.position.set(x+4,y+11,z+27);c.lookAt(x,y+.5,z)}else if(v==='back'){c.position.set(x-4,y+11,z-27);c.lookAt(x,y+.5,z)}else{c.position.set(x,y+27,z-16);c.lookAt(x,y,z)}c.fov=v==='drone'?40:32;c.updateProjectionMatrix();c.updateMatrixWorld()},v);await p.shot('v'+D*100+v)}
await b.close();
