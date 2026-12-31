import {open} from './t.mjs';
const [b,p]=await open({viewport:{width:1440,height:900},deviceScaleFactor:2});
const run=(hz)=>p.evaluate(hz=>{const G=GAME;const R=G.renderer;let n=0;const o=R.render;R.render=()=>{n++};let t=performance.now()+1e5+(window.off=(window.off||0)+1e5);for(let i=0;i<hz*3;i++)G.frame(t+=1000/hz+(Math.random()-.5)*.6);R.render=o;return hz+'Hz->'+(n/3).toFixed(0)},hz);
const all=async n=>{const o=[];for(const h of [60,75,90,120,144])o.push(await run(h));console.log(n,o.join(' '))};
await all('menu');await p.evaluate(()=>{document.getElementById('bAi').click();document.getElementById('bGo').click()});await all('drive');await p.evaluate(()=>dispatchEvent(new Event('blur')));await all('other window in front');await p.evaluate(()=>{dispatchEvent(new Event('focus'));document.getElementById('bPause').click()});await all('paused');
console.log('pixels',await p.evaluate(()=>[GAME.renderer.domElement.width,GAME.renderer.domElement.height].join('x')));await b.close();
