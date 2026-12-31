import {open} from './t.mjs';const [b,p]=await open();
await p.click('#bStart');await p.evaluate(()=>GAME.cam.view=1);
const hit=(name,v,max=10)=>p.evaluate(([name,v,max])=>{const G=GAME,T=G.truck,log=[];const find=()=>{for(const c of G.loaded.values())for(const q of c.solids)if(q.it&&q.it.p.name===name)return q};
 for(const C of [...G.CITIES])  {G.travelTo(C.X,C.Z,0);for(let i=0;i<40;i++)G.advance(1/60);const s=find();if(!s)continue;const id=s.id,yaw=s.yaw,d=s.hz+9,x=s.x-Math.sin(yaw+Math.PI)*0+Math.sin(yaw)*d,z=s.z+Math.cos(yaw)*d;let cur;
  for(let k=0;k<max;k++){G.travelTo(x,z,yaw+Math.PI);cur=null;for(const c of G.loaded.values())for(const q of c.solids)if(q.id===id)cur=q;if(!cur)break;T.vx=-Math.sin(yaw)*v;T.vz=-Math.cos(yaw)*v;let m=v,hurt=cur.hurt;for(let t=0;t<40&&!cur.gone&&cur.hurt===hurt;t++)G.advance(1/60);for(let t=0;t<6;t++)G.advance(1/60);log.push(cur.gone?'broke, '+Math.round(T.speed*3.6)+' km/h after':'damage '+cur.hurt.toFixed(2));if(cur.gone)break}
  return name+' at '+Math.round(v*3.6)+': '+log.join(' | ')}},[name,v,max]);
for(const [n,v] of [['house',10],['house',28],['shop',28],['flats',28],['tower',28],['tower',45],['cabin',20],['car',20]]){console.log(await hit(n,v));}
await p.sim(.05);await hit('tower',45);await p.sim(.4);await p.shot('h1');await p.sim(.6);await p.shot('h2');await hit('house',33);await p.sim(.25);await p.shot('h3');await hit('car',30);await p.sim(.15);await p.shot('h4');
// flip picture
await p.evaluate(()=>{const G=GAME,R=G.RAMPS.filter(r=>r.type==='kick'&&Math.abs(r.z-(G.BIOMES[5].Z-60))<1)[4];G.travelTo(R.x,R.z-R.l/2-25,0);G.truck.vz=45;G.keys.add('KeyW');while(G.truck.airTime<.45){G.advance(1/60);if(G.truck.airTime>.1)G.keys.add('Space')}});await p.shot('h5');
const S=await p.evaluate(()=>[GAME.BIOMES[4].X,GAME.BIOMES[4].Z]);await p.evaluate(s=>GAME.travelTo(s[0]+200,s[1]-300,2),S);await p.sim(1.5,['KeyW']);await p.shot('h6');
// edge of the map
console.log('sea',await p.evaluate(()=>{const G=GAME,T=G.truck;G.travelTo(0,2100,0);G.keys.clear();G.keys.add('KeyW');let m=0;for(let i=0;i<60*40;i++){G.advance(1/60);m=Math.min(m,G.inland(T.x,T.z))}return {furthestOut:Math.round(m),depth:T.depth}}));
// long drive around with timings
console.log(await p.evaluate(()=>{const G=GAME,T=G.truck,t=[];let i=0,bad=0,miss=0,maxG=0;G.travelTo(0,0,0);G.keys.clear();G.keys.add('KeyW');G.keys.add('ShiftLeft');
 for(let k=0;k<60*150;k++){if(k%90===0){G.keys.delete('KeyA');G.keys.delete('KeyD');const a=Math.random();if(a<.3)G.keys.add('KeyA');else if(a<.6)G.keys.add('KeyD')}if(k%1500===0){const a=Math.random()*6.28,r=Math.random()*2000;G.travelTo(Math.cos(a)*r,Math.sin(a)*r,a)}
  const s=performance.now();G.advance(1/60);t.push(performance.now()-s);if(!isFinite(T.x+T.y+T.z+T.yaw+G.cam.pos.x))bad++;if(!G.loaded.has((Math.floor(T.x/80)+256)*512+Math.floor(T.z/80)+256))miss++}
 t.sort((a,b)=>a-b);const pools=Object.fromEntries(Object.entries(G.PROPS).filter(([k,q])=>q.items.length>q.max*.6).map(([k,q])=>[k,q.items.length+'/'+q.max]));
 return {bad,miss,median:t[t.length>>1],p99:t[t.length*.99|0],max:t.at(-1),geos:G.renderer.info.memory.geometries,loaded:G.loaded.size,pools,score:G.game.score|0,smashed:G.game.smashed}}));
await b.close();
