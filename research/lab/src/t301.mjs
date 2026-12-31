import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:860}});
const sh=async n=>{await p.evaluate(()=>GAME.renderer.render(GAME.scene,GAME.camera));await p.screenshot({path:'/tmp/w/lab/n_'+n+'.png'})};
// targets shoot back at me: canister, then Q
console.log(await p.evaluate(()=>{const G=GAME;G.pickCar('Pickup');G.keys.clear();G.truck.x=0;G.truck.z=35;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG'}));let s=null,log=[];for(let i=0;i<60*60&&log.length<2;i++){G.advance(1/60);const c=G.stuck.find(c=>c.O===G.Me);if(c&&!s){s=c;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));for(let j=0;j<90;j++)G.advance(1/60);log.push('stuck, after Q on me: '+(c.O===G.Me)+' dist '+Math.hypot(c.x-G.truck.x,c.z-G.truck.z).toFixed(1));s=null}}return log.join(' | ')+' hp '+G.mine.hp.toFixed(0)}));
await b.close();
