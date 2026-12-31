import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:800}});await p.click('#bAi');await p.click('#oMode button:nth-child(2)'),await p.click('#bGo');
console.log(await p.evaluate(()=>{const G=GAME,L=G.Battle,M=G.M,out=[];const adv=s=>{for(let i=0;i<s*30;i++)G.advance(1/30)};adv(9);const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])|0;let id=0;
const kill=(x,z,n,mid)=>{G.travelTo(x,z,0);G.Me.fx.safe=0;L.hurt(G.Me,999,'bot1','gun');adv(4);mid?.();adv(7.2);const T=G.truck,want=Math.atan2(M.f[0]-T.x,M.f[1]-T.z),e=Math.abs(Math.atan2(Math.sin(want-T.yaw),Math.cos(want-T.yaw)));out.push(n+': dead '+G.Me.dead+' moved '+D([T.x,T.z],[x,z])+' m, '+(G.roadNear(T.x,T.z).dist<8?'on track':'off track')+', off zone heading '+(e*57|0)+' deg, zone '+(D([T.x,T.z],M.f)-160))};
const f=()=>M.f,a=[...M.d];for(let i=0;i<5;i++){M.ph='race';M.t=60;const k=.2+i*.15;kill(a[0]+(f()[0]-a[0])*k+30,a[1]+(f()[1]-a[1])*k-40,'on the way '+k.toFixed(2))}
for(let i=0;i<6;i++){M.ph='fight';M.t=45;kill(f()[0]+Math.sin(i)*20*i,f()[1]+Math.cos(i)*20*i,'in zone '+20*i)}
M.ph='fight';M.t=2;kill(f()[0],f()[1],'zone moved while dead');
return out.join('\n')}));await b.close();
