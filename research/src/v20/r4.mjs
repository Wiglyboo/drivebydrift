import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:810}});await p.click('#bAi');await p.click('#bGo');
console.log(await p.evaluate(()=>{const G=GAME,T=G.truck,out=[];for(let i=0;i<500;i++)G.advance(1/60);const F=G.M.f;let near=0;G.Battle.hurt=()=>{};
for(const v of Object.keys(G.VEH||{Pickup:1,'War Rig':1,Brute:1,Camper:1,Bus:1,Interceptor:1,Scrapper:1,Rally:1,'Hot Rod':1,Hearse:1,Buggy:1})){try{G.Net.setKind(v)}catch(e){out.push(v+' '+e.message);continue}
 for(const d of ['KeyA','KeyD','KeyW','KeyS']){G.keys.clear();G.Battle.place(G.Me,[F[0],F[1],1]);T.vx=T.vz=0;for(let i=0;i<40;i++){G.M.t=300;G.advance(1/60)}T.hopNext=0;G.keys.add('KeyW');for(let i=0;i<50;i++)G.advance(1/60);G.keys.clear();G.keys.add(d);G.keys.add('KeyE');G.advance(1/60);G.advance(1/60);G.keys.clear();let mx=0;for(let i=0;i<90;i++){G.advance(1/60);mx=Math.max(mx,Math.abs(T.flip),Math.abs(T.barrel))}
 out.push(`${v} ${d} spun ${mx.toFixed(1)} left ${(Math.abs(T.flip)+Math.abs(T.barrel)).toFixed(2)} ground ${T.grounded} ok ${isFinite(T.x+T.y+T.vF)}`)}}
return out.join('\n')}));
await p.evaluate(()=>{const G=GAME;G.keys.clear();for(let i=0;i<30;i++)G.advance(1/60);const c=G.camera,F=G.M.f,y=G.truck.y;window.C0=c});
await p.shot('e_mid');await b.close();
