import {open} from './t.mjs';const [b,p]=await open();
console.log(await p.evaluate(()=>Object.entries(GAME.CONFIG.vehicles).map(([k,v])=>k+' hp '+v.hp+' ram '+v.ram+' dmg '+v.gun?.damage+' range '+v.gun?.range).join('\n')));
await p.evaluate(()=>{for(let i=0;i<120;i++)GAME.advance(1/60);window.__f&&window.__f(performance.now()+50)});await p.screenshot({path:'/tmp/w/sheet/lab.png'});await b.close();
