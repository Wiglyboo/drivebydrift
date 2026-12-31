import {open} from '/tmp/w/v23/t.mjs';const [b,p]=await open({viewport:{width:1280,height:720}});await p.waitForTimeout(300);
await p.click('#labCars [data-k=Scrapper]');await p.evaluate(()=>{const G=GAME;G.Lab.home();G.Guns.aimMe=function(){this.lockOn=null;const O=[...G.Battle.bots.values()].find(b=>b.name.startsWith('15 m'));O&&this.point(G.Me,O.T.x,O.T.z)};for(let i=0;i<90;i++)G.advance(1/60);G.keys.add('Mouse2')});
for(let k=0;k<3;k++){await p.evaluate(()=>{for(let i=0;i<22;i++)GAME.advance(1/60);window.__f(performance.now())});await p.shot('saw'+k)}
// fight: cost, errors, saw damage of computer drivers
console.log(await p.evaluate(()=>{const G=GAME;G.keys.clear();document.querySelector('[data-o=mode] [data-v=fight]').click();const t=performance.now();let mx=0;for(let i=0;i<60*30;i++){G.advance(1/60);mx=Math.max(mx,G.Guns.shots.filter(q=>q.G.kind==='blade').length)}return 'fight 30 s, ms per step '+((performance.now()-t)/1800).toFixed(2)+' most blades '+mx}));await b.close();
