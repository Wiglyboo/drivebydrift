import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1280,height:800}});await p.click('#bAi');await p.click('#oMode button:nth-child(1)');await p.click('#bGo');
const names=await p.evaluate(()=>{const G=GAME;for(let i=0;i<60*9;i++)G.advance(1/60);G.Bot.step=()=>{};G.Guns.bot=(b)=>{b.trigger=null};G.Battle.crew=()=>{};G.Guns.aimMe=function(){const o=[...G.Battle.bots.values()][0];this.lockOn=o;this.point(G.Me,o.T.x,o.T.z)};return Object.keys(G.VEH)});
for(const k of names)console.log(k,await p.evaluate(k=>{const G=GAME,B=G.Battle,res=[];G.Net.setKind(k);
 for(const dist of [20,45]){const bots=[...B.bots.values()],o=bots[0];G.Guns.wipe();const g=G.VEH[k].gun,d=Math.min(dist,g.range*.8);
 let dealt=0;const ow=B.hurt;B.hurt=function(F,n,by,kind){if(F===o)dealt+=n;if(F!==G.Me&&F!==o)return;if(F===o)return};
 bots.forEach((q,i)=>{const T=q.T;T.x=G.PIT.X+(i?-60+i*8:40-d*0);T.z=G.PIT.Z+(i?-70:60);T.y=T.fly=G.groundAt(T.x,T.z);T.vx=T.vz=0;q.fx.safe=0;q.dead=false});
 const T=G.truck,h=o.T;G.Me.dead=false;let mx=0;
 for(let i=0;i<360;i++){T.x=h.x-d;T.z=h.z;T.yaw=Math.PI/2;T.vx=T.vz=0;T.y=G.groundAt(T.x,T.z);h.vx=h.vz=0;h.x=G.PIT.X+40;h.z=G.PIT.Z+60;G.Me.fx.safe=0;G.M.t=99;G.keys.add('Mouse0');G.advance(1/60);mx=Math.max(mx,G.Guns.shots.length);if(i===70&&dist===45)window.__s=1}
 G.keys.clear();B.hurt=ow;res.push(d.toFixed(0)+'m '+dealt.toFixed(0)+' maxshots '+mx)}return res.join(' | ')+' heat '+G.Me.heat[0].toFixed(2)},k));
await b.close();
