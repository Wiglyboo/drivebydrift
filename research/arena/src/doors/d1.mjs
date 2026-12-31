import {open} from '/tmp/w/v23/t.mjs';const [b,p]=await open({viewport:{width:1280,height:720}});await p.waitForTimeout(400);
const run=(s,k=[])=>p.evaluate(([s,k])=>{const G=GAME;G.keys.clear();k.forEach(x=>G.keys.add(x));for(let i=0;i<s*60;i++)G.advance(1/60);window.__f(performance.now());const T=G.truck,[a,l,d]=G.lane(T.x-(-690),T.z-400);return `door ${T.door} out ${a.toFixed(1)} side ${l.toFixed(1)} y ${(T.y).toFixed(1)} kmh ${(T.speed*3.6).toFixed(0)} ground ${T.grounded} safe ${G.on(G.Me,'safe')} ${G.M.ph}`},[s,k]);
console.log(await run(.6));await p.shot('dr0');console.log(await run(2.6));for(let i=0;i<5;i++){console.log(await run(.3,['KeyW']));await p.shot('dr'+(i+1))}
console.log(await run(1.2,['KeyW']));await p.shot('dr6');
await p.evaluate(()=>{GAME.Battle.wreck(GAME.Me,'')});console.log(await run(2));await p.shot('dr7');
await b.close();
