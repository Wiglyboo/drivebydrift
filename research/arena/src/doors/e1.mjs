import {open} from '/tmp/w/v23/t.mjs';const [b,p]=await open({viewport:{width:1280,height:720}});await p.waitForTimeout(400);
const run=(s,k=[])=>p.evaluate(([s,k])=>{const G=GAME;G.keys.clear();k.forEach(x=>G.keys.add(x));for(let i=0;i<s*60;i++)G.advance(1/60);window.__f(performance.now());const T=G.truck,[a,l,d]=G.lane(T.x+690,T.z-400);return `door ${T.door} out ${a.toFixed(1)} y ${(T.y-12.4).toFixed(1)} kmh ${(T.speed*3.6).toFixed(0)} ground ${T.grounded}`},[s,k]);
console.log(await run(3.3));await p.shot('e0');for(let i=1;i<9;i++){console.log(await run(.5,['KeyW']));await p.shot('e'+i)}
await b.close();
