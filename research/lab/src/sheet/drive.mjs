import {open} from './t.mjs'; import fs from 'fs';
const [b,p]=await open({viewport:{width:1200,height:700}});
await p.click('#bAi');await p.click('#oMode button:nth-child(1)');await p.click('#bGo');
await p.evaluate(()=>{const G=GAME;for(let i=0;i<60*10;i++)G.advance(1/60);G.Bot.step=()=>{};G.Bot.move=()=>{};G.Battle.crew=()=>{};G.Help.on=false;window.FLAT='trail'});
const names=(process.argv[2]||'Pickup,Rig,Brute,Camper,Bus,Interceptor,Scrapper,Rally,Hotrod,Hearse,Buggy').split(','),out={};
for(const k of names){out[k]=await p.evaluate(k=>{const G=GAME,T=G.truck,h=1/60;G.Net.setKind(k);
 const st=(v=0)=>{G.keys.clear();Object.assign(T,{x:1500,z:1500,y:0,fly:0,vy:0,groundY:0,yaw:0,vx:0,vz:v,yawRate:0,steer:0,slide:0,mom:0,boost:1,grounded:true,flip:0,barrel:0,pitch:0,roll:0,slip:0})};
 const go=()=>{G.Me.dead=false;for(const q in G.Me.fx)G.Me.fx[q]=0;G.Me.hp=G.Me.max;G.Me.outAt=0;G.Battle.bots.clear();G.Battle.missiles.length=0;G.advance(h)};const r={},v=()=>Math.hypot(T.vx,T.vz)*3.6;
 st();G.keys.add('KeyW');let t=0;while(t<25){T.boost=0;go();t+=h;if(!r.t60&&v()>=60)r.t60=t;if(!r.t100&&v()>=100)r.t100=t;if(Math.abs(t-3)<h/2)r.d3=Math.hypot(T.x-1500,T.z-1500);if(Math.abs(t-5)<h/2)r.v5=v()}r.top=v();
 st();G.keys.add('KeyW');G.keys.add('Space');t=0;while(t<25){T.boost=1;go();t+=h;if(!r.n100&&v()>=100)r.n100=t;if(Math.abs(t-4)<h/2)r.n4=v()}r.ntop=v();
 st(80/3.6);G.keys.add('KeyS');t=0;while(v()>3&&t<8){go();t+=h}r.stop=t;r.stopd=T.z-1500;
 for(const [n,kk,v0] of [['turn',['KeyW','KeyA'],60],['slide',['KeyW','KeyA','ShiftLeft'],60],['fast',['KeyW','KeyA'],100]]){st(v0/3.6);kk.forEach(q=>G.keys.add(q));t=0;let mx=0,mz=0,sp=0,y=0,py=T.yaw;while(Math.abs(y)<Math.PI&&t<12){T.boost=0;go();let d=T.yaw-py;d=Math.atan2(Math.sin(d),Math.cos(d));y+=d;py=T.yaw;t+=h;mx=Math.max(mx,Math.abs(T.x-1500))}r[n]=t;r[n+'W']=mx;r[n+'V']=v()}
 G.keys.clear();return r},k)}
fs.writeFileSync('drive'+(process.argv[3]||'')+'.json',JSON.stringify(out,null,1));for(const k in out)console.log(k,Object.entries(out[k]).map(([a,x])=>a+' '+(+x).toFixed(2)).join('  '));await b.close();
