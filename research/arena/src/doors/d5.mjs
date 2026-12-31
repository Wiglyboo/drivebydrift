import {open} from '/tmp/w/v23/t.mjs';const [b,p]=await open({viewport:{width:1280,height:720}});await p.waitForTimeout(400);
const run=(s,k=[])=>p.evaluate(([s,k])=>{const G=GAME;G.keys.clear();k.forEach(x=>G.keys.add(x));for(let i=0;i<s*60;i++)G.advance(1/60);window.__f(performance.now());const T=G.truck,[a,l,d]=G.lane(T.x+690,T.z-400);return `door ${T.door} out ${a.toFixed(1)} y ${(T.y-12.4).toFixed(1)} kmh ${(T.speed*3.6).toFixed(0)} hp ${Math.round(G.Me.hp)} ${G.M.ph}`},[s,k]);
await run(3.4);for(const v of [1,2]){await p.click(`#labCam [data-v="${v}"]`);await p.click('#labDoors [data-i="1"]');console.log('view',v,await run(.4));for(const t of [.9,.5,.8]){console.log(await run(t,['KeyW']));await p.shot(`cv${v}${t*10|0}`)}}
await p.click('#labCam [data-v="0"]');
// ride along the curve
await p.evaluate(()=>{const w=.5,G=GAME,T=G.truck;Object.assign(T,{x:-690+Math.sin(w)*131,z:400+Math.cos(w)*131,yaw:w+1.45,vx:Math.sin(w+1.45)*24,vz:Math.cos(w+1.45)*24,vy:0,door:-1});G.Me.fx.safe=0});console.log('ride',await run(1,['KeyW','KeyD']));await p.shot('cride');
await p.click('#labWreck');console.log('wrecked',await p.evaluate(()=>GAME.Me.dead));await run(.2);console.log(await run(2));
await p.keyboard.press('KeyP');await run(.1);console.log('pause',await p.evaluate(()=>GAME.game.mode));await p.click('#bResume');
await p.evaluate(()=>{GAME.keys.clear();GAME.M.t=.5});console.log(await run(2));await p.shot('cend');await run(1);await p.keyboard.press('Enter');console.log('restart',await run(1.5));await p.shot('cre');
await b.close();
