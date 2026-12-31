import {open} from './t.mjs';const seed=process.argv[2]||'';const [b,p]=await open({viewport:{width:1280,height:800}});(await p.click('#bAi'),await p.click('#oMode button:nth-child(2)'),await p.click('#bGo'));
console.log(seed,await p.evaluate(()=>{const G=GAME,L=G.Battle,M=G.M,log=[];const k={};let key='';const oa=L.arrived;const cl=()=>`${M.n}/${M.i+1} ${M.ph} ${M.t.toFixed(1)}`;L.arrived=function(id,n){log.push(cl()+' arrive '+L.byId(id).name+' '+n);return oa.call(this,id,n)};const w={road:0,zone:0};const ow=L.onWreck;L.onWreck=function(v,b){const V=L.byId(v),z=L.toZone(V.T)<0;w[z?'zone':'road']++;return ow.call(this,v,b)};
const bl=[];const oh=L.hunted;L.hunted=function(){bl.push(cl()+' '+(M.h?L.byId(M.h).name:'-')+' '+L.bounty());return oh.call(this)};const inT={},n0=performance.now();let n=0,worst=0,loss={},nan=0;G.keys.add('KeyW');
for(let i=0;i<30*950&&performance.now()-n0<60000;i++){const a=performance.now();
 // steer me to the zone
 if(!G.Me.dead&&M.f){G.keys.add('KeyW');const T=G.truck,want=Math.atan2(M.f[0]-T.x,M.f[1]-T.z)-T.yaw,e=Math.atan2(Math.sin(want),Math.cos(want));G.keys.delete('KeyA');G.keys.delete('KeyD');if(e>.15)G.keys.add('KeyA');else if(e<-.15)G.keys.add('KeyD');G.keys[i%200<100?"add":"delete"]("Mouse0");G.keys[i%300<60?"add":"delete"]("Mouse2")}
 G.advance(1/30);worst=Math.max(worst,performance.now()-a);n++;
 const kk=M.n+'/'+M.i+M.ph;if(kk!==key){key=kk;log.push(cl()+' zone '+M.f+' pts '+L.table().map(F=>F.name+':'+L.points(F.id)).join(' '))}
 if(M.ph==='fight')for(const F of L.fighters()){const q=inT[F.name]??=[0,0];q[L.inZone(F)?0:1]++;}
 for(const F of L.fighters())if(!Number.isFinite(F.T.x)||!Number.isFinite(M.s[F.id]||0))nan++;}
return log.join('\n')+'\n'+JSON.stringify({sec:n/30,avg:(performance.now()-n0)/n,worst,w,inT,nan,past:L.past,k:M.k,h:M.h,b:bl})}));await b.close();
