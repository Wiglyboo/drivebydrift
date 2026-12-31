import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1400,height:800}});
await p.screenshot({path:'/tmp/w/o0.png'});await p.click('#bAi');await p.evaluate(()=>{for(let i=0;i<20;i++)GAME.advance(1/60)});await p.shot('o1');await p.click('#bGo');
const run=(s,f)=>p.evaluate(([s,f])=>{const G=GAME;for(let i=0;i<s*60;i++)G.advance(1/60);G.Net.placeLabels();G.Hud.cross();return JSON.stringify({ph:G.M.ph,off:G.Me.off,hp:G.Me.hp,dead:G.Me.dead,prog:G.Me.prog|0,mis:G.Battle.missiles.length,warn:document.getElementById('warn').hidden?'':document.getElementById('warn').textContent,title:document.getElementById('mTitle').textContent,time:document.getElementById('mTime').textContent})},[s,f]);
console.log(await run(4));await p.waitForTimeout(1800);await p.shot('o2');console.log(await run(5));
await p.evaluate(()=>{const G=GAME,q=G.lapAt(0.31*G.LAP.len,26);G.Me.prog=.31*G.LAP.len;G.travelTo(q[0],q[1],q[2]);G.Me.fx.safe=0});
console.log('off',await run(2.2));await p.shot('o3');console.log(await run(1.9));console.log(await run(1.8));await p.shot('o4');for(let i=0;i<8;i++)console.log(await run(1));await run(1);await p.waitForTimeout(300);
for(let i=0;i<5;i++)console.log('later',await run(1.2),await p.evaluate(()=>{const T=GAME.truck,q=GAME.lapNear(T.x,T.z);return q.dist.toFixed(1)+' s '+(q.s/GAME.LAP.len).toFixed(3)}));
// cut across: 0.31 -> jump to .5
await p.evaluate(()=>{const G=GAME,q=G.lapAt(0.5*G.LAP.len,0);G.travelTo(q[0],q[1],q[2])});console.log('cut',await run(3));await p.shot('o5');
// wrong way
await p.evaluate(()=>{const G=GAME,M=G.M;G.Me.off=0;G.Me.prog=.2*G.LAP.len;const q=G.lapAt(0.2*G.LAP.len,0);G.travelTo(q[0],q[1],q[2]+3.14);G.keys.add('KeyW')});console.log('wrong',await run(3.2));G0:{await p.evaluate(()=>GAME.keys.clear())}
await p.keyboard.press('Tab');await run(.3);await p.shot('o6');await p.keyboard.press('Tab');
await p.evaluate(()=>{const G=GAME,q=G.lapAt(.985*G.LAP.len,0);G.Me.prog=2.985*G.LAP.len;G.travelTo(q[0],q[1],q[2]);G.M.u=1;G.keys.add('KeyW')});await run(1.5);await p.shot('o7');console.log(await run(5));await p.evaluate(()=>GAME.keys.clear());console.log(await run(4));await p.waitForTimeout(300);await p.shot('o8');
await b.close();
