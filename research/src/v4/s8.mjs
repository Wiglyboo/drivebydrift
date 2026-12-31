import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1280,height:800}});await p.click('#bStart');
await p.evaluate(()=>{const c=GAME.CAMPS[14];GAME.travelTo(c.X,c.Z,0);});
for(const [i,s] of [[0,1],[1,4],[2,10]]){await p.sim(s);await p.shot('mn'+i)}
await b.close();
