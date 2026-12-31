import {open} from './t.mjs';const [b,p]=await open({viewport:{width:900,height:640}});await p.addStyleTag({content:'body>*:not(canvas){display:none!important}'});
for(const [n,k,t] of [['Rig','Rig',.3],['Brute','Brute',.35],['Hotrod','Hotrod',1.2],['Scrapper','Scrapper',.25],['fire','Hotrod',3],['can','Pickup',0]]){
 await p.evaluate(([n,k,t])=>{const G=GAME,T=G.truck;G.pickCar(k);G.keys.clear();const go=i=>{T.x=0;T.z=0;T.vx=T.vz=0;T.yaw=.3;G.advance(1/60)};for(const D of G.DUMMIES)D.rig.root.visible=n==='fire';
  G.Guns.aimMe=function(){this.lockOn=null;G.Me.aimYaw=.7;G.Me.aimD=n==='fire'?14:40};if(t){for(let i=0;i<40;i++)go();G.keys.add('Mouse0');for(let i=0;i<t*60;i++)go()}
  if(n==='can'){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG'}));G.mine.safe=0;for(let i=0;i<60*25&&!G.stuck.some(c=>c.O===G.Me);i++){T.x=0;T.z=36;T.vx=T.vz=0;G.advance(1/60)}for(let i=0;i<20;i++)G.advance(1/60)}
  const c=G.camera,z=n==='fire'?1.7:n==='can'?1.6:k==='Rig'?1.25:.9;c.position.set(T.x+6.5*z,T.y+5*z,T.z+7.5*z);c.lookAt(T.x+(n==='fire'?4:.5),T.y+1.8,T.z+(n==='fire'?4:.8));c.updateMatrixWorld();G.renderer.render(G.scene,c)},[n,k,t]);await p.screenshot({path:`k_${n}.png`})}
await b.close();
