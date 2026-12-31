import {open} from './t.mjs';const [b,p]=await open();
await p.click('#bStart');
// hit each prop at 100 km/h: drive straight at it
const res=await p.evaluate(()=>{const G=GAME,out={};G.keys.clear();
 const need=['bush','post','cone','barrel','lamp','cactus','car','rock','pine','crag','tree','palm','shack','house','adobe','cabin','shop','flats','tower','tank','hydrant','stall'];
 for(const [cx,cz] of [...G.CITIES.map(c=>[c.X,c.Z]),...G.BIOMES.map(c=>[c.X,c.Z])]){G.travelTo(cx,cz,0);for(let i=0;i<40;i++)G.advance(1/60);
  for(const n of need){if(out[n])continue;let s=null;for(const c of G.loaded.values())for(const q of c.solids)if(q.it&&q.it.p.name===n){s=q;break}
   if(!s)continue;let x=s.x,z=s.z-s.r-3.2;G.travelTo(x,z,0);if(!GAME.loaded.size)continue;let cur=null;for(const c of G.loaded.values())for(const q of c.solids)if(q.id===s.id)cur=q;if(!cur)continue;
   const T=G.truck,v=28;let hits=0,first=null;
   for(let k=0;k<8&&!cur.gone;k++){Object.assign(T,{x,z,yaw:0,vx:0,vz:v,yawRate:0,hitCool:0});const base=G.groundAt(x,z);T.y=T.fly=T.groundY=base;T.vy=0;let t=0;while(t++<30&&T.vz>v*.985&&!cur.gone)G.advance(1/60);hits++;first??=Math.round(T.vz*3.6)}
   out[n]=[cur.t.toFixed(2)+'t','hits '+hits,'100-> first '+first+' last '+Math.round(T.vz*3.6)]}}
 return out});
console.log(res);
// ramp tests at salt flats
const ramp=async(i,v,keys,name)=>{const r=await p.evaluate(([i,v,keys])=>{const G=GAME,R=G.RAMPS.filter(r=>r.type==='kick'&&Math.abs(r.z-(G.BIOMES[5].Z-60))<1)[i],T=G.truck;G.travelTo(R.x,R.z-R.l/2-25,0);T.vz=v;G.keys.clear();G.keys.add('KeyW');let air=0,maxY=0,s0=G.game.score;for(let t=0;t<60*6;t++){if(!T.grounded&&T.airTime>.1){keys.forEach(k=>G.keys.add(k));}
  if(T.airTime>keys.rel)keys.forEach(k=>G.keys.delete(k));G.advance(1/60);if(T.airTime>air)air=T.airTime;maxY=Math.max(maxY,T.y-R.y);if(air>.3&&T.grounded)break}
  return {h:R.h,l:R.l,air:+air.toFixed(2),maxY:+maxY.toFixed(1),pts:G.game.score-s0|0,kmh:Math.round(T.speed*3.6),pops:document.getElementById('pops').textContent.slice(0,90),toast:document.getElementById('toast').className+document.getElementById('toast').textContent}},[i,v,keys]);console.log(name,JSON.stringify(r))};
await ramp(0,20,[],'small slow');await ramp(2,35,[],'mid');await ramp(4,45,[],'mega');await ramp(4,45,['Space'],'mega flip');await ramp(4,45,['Space','KeyA'],'mega roll');await ramp(2,35,['KeyA'],'mid spin');await ramp(2,30,['Space','KeyS'],'backflip');await ramp(1,25,['Space'],'small flip');
await b.close();
