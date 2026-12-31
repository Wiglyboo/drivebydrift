import {open} from './t.mjs';
// synthetic friend with network jitter: check smoothing, garbage input, bump, jump-to-friend, touch layout
const run=async()=>{const [b,p]=await open();await p.click('#bStart');
console.log(await p.evaluate(()=>{const G=GAME,N=G.Net,T=G.truck;let now=1e5;performance.now=()=>now;const q=[];let ln=0,maxJump=0,maxErr=0,prev=null,seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 N.onHello('f',{n:'<img src=x onerror=alert(1)>Zed',p:'Teal'});const z0=T.z+30,x0=T.x;const path=t=>({x:x0+4*Math.sin(t),z:z0+25*t,vx:4*Math.cos(t),vz:25});
 for(let i=0;i<600;i++){now+=1000/60;const t=(now-1e5)/1000;if(now-ln>=49){ln=now;const s=path(t);q.push([now+40+rnd()*50,[now+7777,s.x,3,s.z,Math.atan2(s.vx,s.vz),0,0,s.vx,s.vz,0,0,9,100,50]])}
  q.sort((a,b)=>a[0]-b[0]);while(q.length&&q[0][0]<=now)N.onState('f',q.shift()[1]);N.update(1/60);const f=N.players.get('f');if(i>60){const P=f.T;if(prev){const v=Math.hypot(P.x-prev[0],P.z-prev[1])*60;maxJump=Math.max(maxJump,Math.abs(v-25.2))}prev=[P.x,P.z];const e=path(t-.16-.045);maxErr=Math.max(maxErr,Math.hypot(P.x-e.x,P.z-e.z))}}
 const before=JSON.stringify(N.players.get('f').buf.at(-1));for(const bad of [null,[],['a'],Array(14).fill(NaN),Array(14).fill('x'),{},Array(14).fill(1e99)])N.onState('f',bad);N.onHello('f',null);
 return {name:N.players.get('f').name,speedWobble:maxJump.toFixed(2),posErr:maxErr.toFixed(2),badIgnored:isFinite(N.players.get('f').T.x)}}));
// jump then drive into a parked friend
console.log(await p.evaluate(()=>{const G=GAME,N=G.Net,T=G.truck,f=N.players.get('f');const before=G.game.dist;let now=performance.now();const far=20000;const feed=(x,z)=>N.onState('f',[now+7777,x,3,z,0,0,0,0,0,0,0,1,1234,50]);const step=(n,x,z)=>{for(let i=0;i<n;i++){now+=16.7;performance.now=()=>now;if(i%4==0)feed(x,z);G.advance(1/60)}};
 const cx=z=>170*Math.sin(z/1100)+108*Math.sin(z/330)+40*Math.sin(z/131+1.3)+8*Math.sin(z/53);const X=cx(far)+16*1.2;step(40,X,far);G.keys.clear();N.joinNearest();const gap=far-(T.z+G.originZ),d=G.game.dist-before;T.x=X;T.yaw=0;T.vx=0;T.vz=15;let min=99;for(let k=0;k<60;k++){step(2,X,far);min=Math.min(min,Math.hypot(T.x-f.T.x,T.z-f.T.z))}
 return {gap:gap.toFixed(0),freeDistance:d.toFixed(1),closest:min.toFixed(2),speedAfter:T.speed.toFixed(1),chunks:G.chunks.every(c=>c.index>=310),oz:G.originZ}}));
await p.evaluate(()=>{const N=GAME.Net;N.status='on';N.onHello('g',{n:'Mira',p:'Sun'});const T=GAME.truck,n=performance.now();for(const k of [0,60])N.onState('g',[n+k+5,T.x-5,3,T.z+GAME.originZ+9,.4,0,0,3,20,0,0,9,5321,900]);N.setStatus('on');N.update(1/60);N.placeLabels();N.drawList()});
await p.sim(.05);await p.evaluate(()=>GAME.Net.placeLabels());await p.shot('n3');await b.close()};
const touch=async()=>{const [b,p]=await open({viewport:{width:390,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:2});await p.sim(2);await p.evaluate(()=>GAME.Net.setStatus('on'));await p.shot('m1');await p.tap('#bStart');
await p.evaluate(()=>{const N=GAME.Net;N.onHello('g',{n:'Mira',p:'Sun'});const T=GAME.truck,n=performance.now();N.onState('g',[n,T.x-3,3,T.z+9,.2,0,0,0,0,0,0,9,5321,900]);N.setStatus('on');N.update(1/60);N.drawList();N.placeLabels()});await p.shot('m2');await p.setViewportSize({width:800,height:380});await p.sim(.05);await p.shot('m3');await b.close()};
await Promise.all([run(),touch()]);
