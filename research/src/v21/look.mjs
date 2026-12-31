import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:860}});
for(const k of ['Rig','Camper']){await p.evaluate(k=>{GAME.Net.setKind(k);for(let i=0;i<30;i++)GAME.advance(1/60)},k);await p.shot('L_'+k)}
await p.click('#bAi');await p.click('#oMode button:nth-child(2)');await p.click('#bGo');
await p.evaluate(()=>{const G=GAME;for(let i=0;i<60*9;i++)G.advance(1/60);G.Bot.step=()=>{};G.Battle.crew=()=>{};G.Guns.bot=(b)=>{b.trigger=null};G.Guns.aimMe=function(){this.lockOn=null;this.point(G.Me,G.truck.x+Math.sin(.9)*50,G.truck.z+Math.cos(.9)*50)}});
const names=['Pickup','Rig','Brute','Camper','Bus','Interceptor','Scrapper','Rally','Hotrod','Hearse','Buggy'];
for(const k of names){await p.evaluate(k=>{const G=GAME,T=G.truck;G.Net.setKind(k);G.Guns.wipe();G.Me.heat[0]=0;G.Me.lock[0]=0;G.keys.add('Mouse0');for(let i=0;i<75;i++){T.x=G.PIT.X+72;T.z=G.PIT.Z+20;T.yaw=.3;T.vx=T.vz=0;G.Me.dead=false;G.Me.fx.safe=0;G.M.t=99;G.advance(1/60)}
const c=G.camera,z=k==='Rig'||k==='Bus'?1.5:1;c.position.set(T.x+7*z,T.y+5*z,T.z+8*z);c.lookAt(T.x+1.5,T.y+1.6,T.z+1.5);c.updateMatrixWorld();G.renderer.render(G.scene,c)},k);await p.screenshot({path:'/tmp/w/gun_'+k+'.png',clip:{x:320,y:130,width:800,height:600}})}
await b.close();
