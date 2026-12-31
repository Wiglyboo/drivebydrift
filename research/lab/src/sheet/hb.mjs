import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:860}});
await p.evaluate(()=>{const G=GAME;G.pickCar('Rig');dispatchEvent(new KeyboardEvent('keydown',{code:'KeyH'}));G.truck.x=-20;G.truck.z=35;for(let i=0;i<60;i++)G.advance(1/60);G.renderer.render(G.scene,G.camera)});await p.screenshot({path:'hb.png'});await b.close();
