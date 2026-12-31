import {open} from './t.mjs';
const [b,p]=await open({viewport:{width:1280,height:800}});await p.click('#bStart');
const q=()=>p.evaluate(()=>{const B=GAME.Battle.bots.get('bot1'),I=[...B.label.querySelectorAll('img')];return JSON.stringify([B.slots,I.map(i=>[i.src.length,i.complete,i.naturalWidth,i.className]),B.label.hidden,B.label.className])});
await p.evaluate(()=>{const G=GAME,L=G.Battle;G.advance(1/60);G.Bot.step=()=>{};const q=L.bots.get('bot1');L.place(q,[G.truck.x+7,G.truck.z+16,.4]);q.slots=[2,5,9];q.sel=0;for(let i=0;i<30;i++)G.advance(1/60);G.Net.placeLabels()});console.log(await q());await p.shot('i1');console.log(await q());await p.evaluate(()=>GAME.Net.placeLabels());await p.waitForTimeout(500);await p.shot('i2');console.log(await q());await b.close();
