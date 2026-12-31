import {open} from './t.mjs';
await Promise.all([['q0',{width:1280,height:800}],['q1',{width:1440,height:680}],['q2',{width:1920,height:1000}]].map(async([n,v])=>{const [b,p]=await open({viewport:v});await p.sim(2);await p.shot(n);await b.close()}));
