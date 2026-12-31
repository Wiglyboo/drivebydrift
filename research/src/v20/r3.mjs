import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:810}});await p.click('#bAi');await p.shot('e_lobby');await p.click('#bGo');await p.mouse.move(760,300);
await p.evaluate(()=>{for(let i=0;i<150;i++)GAME.advance(1/30)});await p.shot('e_start');
await p.evaluate(()=>{const G=GAME;for(let i=0;i<30*12;i++){G.keys.add('KeyW');if(i%60<18)G.keys.add('KeyA');else G.keys.delete('KeyA');G.advance(1/30)}});await p.shot('e_fight');
await p.evaluate(()=>{const G=GAME;G.Battle.place(G.Me,[G.M.f[0]+20,G.M.f[1]+30,1]);G.Me.fx.safe=0;for(let i=0;i<40;i++)G.advance(1/60);G.truck.hopNext=0;G.keys.add('KeyA');G.keys.add('KeyE');for(let i=0;i<14;i++)G.advance(1/60)});await p.shot('e_dodge');
await p.evaluate(()=>{const G=GAME;G.keys.clear();G.Battle.place(G.Me,[G.M.f[0]+262,G.M.f[1],1.57]);G.Me.fx.safe=0;for(let i=0;i<140;i++)G.advance(1/60)});await p.shot('e_outside');
await p.evaluate(()=>{const G=GAME;G.Me.lost=2;G.M.x[G.Me.id]=2;G.Me.fx.safe=0;G.Battle.wreck(G.Me,'bot1');for(let i=0;i<200;i++)G.advance(1/60)});await p.shot('e_out');console.log('ph',await p.evaluate(()=>GAME.M.t.toFixed(0)+' '+document.getElementById('mTitle').textContent));await b.close();
