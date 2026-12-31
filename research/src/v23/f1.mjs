import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:850}});
console.log(await p.evaluate(()=>JSON.stringify({mode:GAME.Lobby.mode,b:GAME.BINDS})));await p.shot('v23_home');
await p.click('#bAi');await p.shot('v23_ai');await p.click('#bGo');
console.log('t+4s',await p.evaluate(()=>{const G=GAME;for(let i=0;i<240;i++)G.advance(1/60);window.prep=()=>{G.Bot.step=()=>{};G.Guns.bot=b=>{b.trigger=null};G.Battle.crew=()=>{};};return G.M.ph+' '+G.M.t.toFixed(1)}));
console.log(await p.evaluate(()=>{const G=GAME,B=G.Battle,M=G.M,out=[];prep();const X=G.PIT.X,Z=G.PIT.Z;const bots=[...B.bots.values()],O=bots.find(b=>b.kind==='Interceptor');
 const put=(F,x,z,yaw)=>{const T=F.T;Object.assign(T,{x:X+x,z:Z+z,yaw,vx:0,vz:0,vy:0,yawRate:0,flip:0,barrel:0,hop:null,hopNext:0});T.y=T.fly=T.groundY=G.groundAt(T.x,T.z);T.grounded=true;F.fx={...F.fx,safe:0,burn:0,shield:0,guard:0};F.hp=F.max;F.dead=false;F.shv=null;F.sh=0};
 const adv=(s,f)=>{for(let i=0;i<s*60;i++){M.t=200;f?.(i);G.advance(1/60)}};
 bots.forEach((q,i)=>{if(q!==O)put(q,-80+i*9,-60,0)});G.Guns.aimMe=function(){this.lockOn=O;this.point(G.Me,O.T.x,O.T.z)};
 for(const k of Object.keys(G.VEH)){G.Net.setKind(k);G.Me.max=G.Me.hp=G.VEH[k].hp;const g=G.VEH[k].gun,row=[];for(const d of [8,20,40]){if(d>g.range*.9)continue;G.Guns.wipe();put(G.Me,30-d,60,Math.PI/2);put(O,30,60,0);G.Me.heat=[0,0];G.Me.lock=[0,0];let dealt=0;const oh=B.hurt;B.hurt=function(F,n,by,kk){if(F===O){dealt+=n;return}return oh.call(this,F,n,by,kk)};
  adv(5,i=>{G.truck.x=X+30-d;G.truck.z=Z+60;G.truck.vx=G.truck.vz=0;O.T.x=X+30;O.T.z=Z+60;O.T.vx=O.T.vz=0;G.Me.fx.safe=0;G.keys.add("Mouse0")});G.keys.clear();adv(2.5);B.hurt=oh;row.push(d+'m '+dealt.toFixed(0))}out.push(k+': '+row.join(', ')+' heat '+G.Me.heat[0].toFixed(2)+(G.Me.lock[0]?' locked':''))}
 G.Guns.wipe();
 // shield
 put(O,30,60,0);B.cast(O,8,1);const s0=O.sh;B.hurt(O,100,'solo','gun');const a=[s0,O.hp,O.sh];B.hurt(O,30,'solo','ram');a.push(O.hp,O.sh);B.hurt(O,100,'solo','gun');a.push(O.hp,O.sh,G.on(O,'shield'));out.push('shield '+a.join(' '));
 put(O,30,60,0);B.cast(O,8,1);let n=0;while(G.on(O,'shield')&&n<900){G.advance(1/60);M.t=200;n++}out.push('shield lasts '+(n/60).toFixed(2)+' s, hp '+O.hp+' sh '+O.sh);
 return out.join('\n')}));
// my shield with right click, rolls, shove, nitro through real keys
console.log(await p.evaluate(()=>{const G=GAME,B=G.Battle,M=G.M,out=[];const X=G.PIT.X,Z=G.PIT.Z,T=G.truck,key=(c,t='keydown')=>dispatchEvent(new KeyboardEvent(t,{code:c,bubbles:true}));const bots=[...B.bots.values()],R=bots.find(b=>b.kind==='Brute');
 const me=(k,x=0,z=60)=>{G.Net.setKind(k);G.Me.max=G.Me.hp=G.VEH[k].hp;G.Guns.wipe();Object.assign(T,{x:X+x,z:Z+z,yaw:Math.PI/2,vx:0,vz:0,vy:0,flip:0,barrel:0,hop:null,hopNext:0,boost:1});T.y=T.fly=T.groundY=G.groundAt(T.x,T.z);T.grounded=true;G.Me.shv=null;G.Me.dead=false;G.Me.fx={...G.Me.fx,safe:0,burn:0,shield:0,guard:0}};const adv=(s,f)=>{for(let i=0;i<s*60;i++){M.t=200;f?.(i);G.advance(1/60)}};
 me('Rally');key('ShiftLeft');adv(.3);const v1=T.speed;adv(2);out.push('nitro v .3s '+v1.toFixed(1)+' 2.3s '+T.speed.toFixed(1)+' bar '+T.boost.toFixed(2));adv(3);out.push('bar '+T.boost.toFixed(2)+' on '+G.Nitro.on);key('ShiftLeft','keyup');adv(5);out.push('refilled '+T.boost.toFixed(2));
 for(const k of ['Rally','Rig'])for(const c of ['KeyQ','KeyE']){me(k);adv(.2);G.Hazard.stick(R,G.Me,.5,1.2,0);adv(1);const l0=T.x*Math.cos(T.yaw)-T.z*Math.sin(T.yaw),hp=G.Me.hp;key(c);key(c,'keyup');let mb=0,my=0;const y0=T.y;adv(.5,()=>{mb=Math.max(mb,Math.abs(T.barrel));my=Math.max(my,T.y-y0)});const on=G.Hazard.cans.some(q=>q.O===G.Me);adv(1.2);out.push(k+' '+c+' moved left '+((T.x*Math.cos(T.yaw)-T.z*Math.sin(T.yaw))-l0).toFixed(1)+' m, roll '+mb.toFixed(1)+' up '+my.toFixed(1)+', canister still on '+on+', lost '+(hp-G.Me.hp).toFixed(0))}
 me('Rally');adv(.1);G.Hazard.stick(R,G.Me,.5,1.2,0);const h0=G.Me.hp;adv(2.2);out.push('canister not shaken: lost '+(h0-G.Me.hp).toFixed(0));
 me('Rally');G.Me.slots=[8];const cv=document.querySelector('canvas');dispatchEvent(new PointerEvent('pointermove',{clientX:600,clientY:400}));document.querySelector('canvas#c, canvas').dispatchEvent(new PointerEvent('pointerdown',{button:2,buttons:2,clientX:600,clientY:400,bubbles:true,pointerType:'mouse'}));out.push('right click: shield '+G.on(G.Me,'shield')+' '+G.Me.sh+' slot '+G.Me.slots);
 // shove into a car standing on the left
 me('Rig');const O=bots.find(b=>b.kind==='Interceptor');Object.assign(O.T,{x:T.x,z:T.z-4.2,yaw:T.yaw,vx:0,vz:0,barrel:0,flip:0});O.T.y=O.T.fly=G.groundAt(O.T.x,O.T.z);O.fx.safe=0;O.hp=O.max;O.dead=false;const side=((O.T.x-T.x)*Math.cos(T.yaw)-(O.T.z-T.z)*Math.sin(T.yaw))>0?'KeyQ':'KeyE';key(side);G.Me.lastD=0;adv(.4);out.push('shove '+side+': other lost '+(O.max-O.hp).toFixed(0)+', its speed '+Math.hypot(O.T.vx,O.T.vz).toFixed(1));B.hurt;return out.join('\n')}));
await b.close();
