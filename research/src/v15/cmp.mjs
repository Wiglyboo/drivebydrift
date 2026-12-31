import {open} from './t.mjs';const n=process.argv[2];
const [b,p]=await open({viewport:{width:1200,height:750},deviceScaleFactor:2});(await p.click('#bAi'),await p.click('#bGo'));
await p.evaluate(()=>{let s=9;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const G=GAME,c=G.SITES[3];document.getElementById('hud').hidden=true;document.getElementById('labels').hidden=true;G.travelTo(c.X+20,c.Z-60,.4);for(let i=0;i<200;i++)G.advance(1/60);G.travelTo(c.X+20,c.Z-60,.4);for(let i=0;i<30;i++)G.advance(1/60)});await p.shot('cmp'+n);await b.close();
