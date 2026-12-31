import {open} from '/tmp/w/v23/t.mjs';const [b,p]=await open({viewport:{width:1440,height:810}});
const st=()=>p.evaluate(()=>{const G=GAME;return JSON.stringify({ph:G.M.ph,bots:[...G.Battle.bots.values()].map(b=>b.name+' '+Math.hypot(b.T.x-G.truck.x,b.T.z-G.truck.z).toFixed(0)),kind:G.Me.kind,mode:G.game.mode,rel:G.two(G.Me).out})});
const run=s=>p.evaluate(s=>{for(let i=0;i<s*60;i++)GAME.advance(1/60);window.__f(performance.now())},s);
await run(2);console.log(await st());await p.mouse.move(760,330);await run(1);await p.shot('lab_a');
await p.mouse.down({button:'left'});await run(1);await p.mouse.down({button:'right'});await run(.3);await p.shot('lab_b');await p.mouse.up({button:'left'});await p.mouse.up({button:'right'});await run(2);console.log(await p.evaluate(()=>document.getElementById('labRead').innerText));await b.close();
