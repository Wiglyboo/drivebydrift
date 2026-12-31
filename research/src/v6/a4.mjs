import {open} from './t.mjs';
const [b,p]=await open({viewport:{width:1280,height:800}});await p.click('#bStart');
const r=await p.evaluate(()=>{const G=GAME,o={},L=G.Battle,Me=G.Me,M=G.M,T=G.truck,go=s=>{for(let i=0;i<s*60;i++)G.advance(1/60)};const say=[];{const c=G.Caster,w=c.say.bind(c);c.say=(...a)=>{const t=c.said;c.said=0;w(...a);if(c.said)say.push(a[0]);else c.said=t}}go(.1);const st=G.Bot.step;G.Bot.step=()=>{};M.t=999;const bots=[...L.bots.values()],B=bots[0];
const set=(dx,dz)=>{const c=G.CAMPS[0];G.travelTo(c.X-20,c.Z-110,0);Object.assign(Me.fx,{safe:0,slow:0,jam:0,shield:0});T.boost=1;bots.slice(1).forEach((q,i)=>L.place(q,[900,-200+i*90,0]));L.place(B,[T.x+dx,T.z+dz,0]);B.fx.safe=0;B.fx.shield=0;B.hp=B.max;Me.hp=100;Me.cool=B.cool=0};
// hook on me: pulled to the bot
set(0,45);L.use(Object.assign(B,{slots:[7,0,0],sel:0}),-1);const z0=T.z;go(1.2);o.hook=['moved',(T.z-z0).toFixed(1),'hp',Me.hp,'gap',(B.T.z-T.z).toFixed(1)];
// push on me
set(0,12);const d0=12;L.use(Object.assign(B,{slots:[2,0,0],sel:0}),1);go(1.4);o.push=['gap',Math.hypot(B.T.x-T.x,B.T.z-T.z).toFixed(1),'hp',Me.hp,'slowleft',(Me.fx.slow-G.uT).toFixed?.(1)];
// missile straight, then dodged late, then nitro too early
for(const [n,f] of [['hit',null],['late nitro',m=>m.d<34],['early nitro',m=>m.d<999]]){set(0,-140);G.keys.clear();G.keys.add('KeyW');L.use(Object.assign(B,{slots:[5,0,0],sel:0}),1);let t=0;while(L.missiles.length&&t<7){const m=L.missiles[0];if(f&&f(m))G.keys.add('ShiftLeft');G.advance(1/60);t+=1/60}o['missile '+n]=['hp',Me.hp|0,'after',t.toFixed(1)];G.keys.clear()}
// mush
set(6,-30);B.lay=1e9;go(.1);L.patches.push({x:T.x,z:T.z+30,to:1e9,by:'bot0',at:0});B.lay=0;G.keys.add('KeyW');let mn=1e9,mx=0;for(let i=0;i<200;i++){G.advance(1/60);if(Me.inMush)mn=Math.min(mn,T.speed*3.6);else mx=Math.max(mx,T.speed*3.6)}o.mush=['max',mx|0,'in mud',mn|0];G.keys.clear();
// fix clears
set(50,0);Me.hp=30;Me.fx.slow=1e9;Me.fx.jam=0;Me.slots=[3,0,0];Me.sel=0;L.use(Me,1);o.fix=[Me.hp,G.on(Me,'slow')];
// shield bounce of missile
set(0,-90);Me.slots=[8,0,0];Me.sel=0;L.use(Object.assign(B,{slots:[5,0,0],sel:0}),1);go(.6);L.use(Me,1);go(4);o.shield=['me',Me.hp,'bot',B.hp|0,'of',B.max];
// ram: me into bot at speed
G.Bot.step=(b,dt)=>{for(let i=0;i<1;i++)G.Bot.move(b,dt)};set(0,40);B.mind.goal=[B.T.x,B.T.z+500];T.vz=38;G.keys.add('KeyW');go(1.6);G.keys.clear();o.ram=['me',Me.hp|0,'bot',B.hp|0];G.Bot.step=()=>{};
// cooldown
set(80,80);Me.slots=[10,6,0];Me.sel=0;L.use(Me,1);L.use(Me,1);o.cool=Me.slots.join();go(4.1);L.use(Me,-1);o.cool2=Me.slots.join();
// carrier shield: three drops of 38, flag stays until the shield is gone
set(300,300);M.f=[T.x,T.z];M.d=[T.x+300,T.z];L.phase('flag',99);go(.2);Me.fx.safe=0;o.carry=[M.c===Me.id,Me.guard];o.hits=[];for(let i=0;i<4;i++){L.hurt(Me,38,'bot0','blast',true);go(.1);o.hits.push([Me.guard,Me.hp,M.c===Me.id])}L.phase('break',99);
// super nitro against nitro
for(const n of ['none','nitro','super']){set(300,300);T.vx=T.vz=0;G.keys.add('KeyW');go(2.5);if(n==='nitro')G.keys.add('ShiftLeft');if(n==='super'){Me.slots=[11,0,0];Me.sel=0;L.use(Me,1)}let mx=0,t0=T.boost;for(let i=0;i<170;i++){G.advance(1/60);mx=Math.max(mx,T.speed*3.6)}G.keys.clear();o['speed '+n]=[mx|0,'bar used',(t0-T.boost).toFixed(2)]}
// land under camps, ramps
o.world=[G.CAMPS.length,G.RAMPS.length,G.SPOTS.length,'wet camps',G.CAMPS.filter(c=>G.groundHeight?G.groundHeight(c.X,c.Z)<.5:0).length,'wet ramps',G.RAMPS.filter(r=>G.groundHeight?G.groundHeight(r.x,r.z)<.5:0).length,typeof G.groundHeight];
// time out: healthiest wins
G.Bot.step=()=>{};L.phase('stand',3);go(.3);for(const q of L.fighters())q.fx.safe=0;L.fighters().forEach((q,i)=>q.hp=q.max*(.3+.1*i));Me.hp=5;const exp=[...L.fighters()].sort((a,b)=>b.hp/b.max-a.hp/a.max)[0].name;go(3.2);o.timeout=[M.ph,M.t2,'winner',L.byId(M.w)?.name,'expected',exp,document.getElementById('say').textContent];L.phase('break',99);go(.2);
// death and respawn time
set(300,300);L.hurt(Me,999,'bot0','x');let t=0;while(Me.dead&&t<20){G.advance(1/60);t+=1/60}o.respawn=t.toFixed(1);
// last stand: I die, watch, new match revives
G.Bot.step=st;M.s[Me.id]=2;L.phase('stand',150);go(3);o.standhp=[Me.hp,Me.max];L.hurt(Me,999,'bot0','x');go(5);const w=L.byId(L.watching);o.watch=[w?.name,Math.hypot(w.T.x-T.x,w.T.z-T.z)|0,Me.out];let k=0;while(M.ph!=='break'&&k<200){G.advance(1/30);k+=1/30}go(.2);o.after=[k|0,M.ph,Me.dead,Me.hp,M.n,JSON.stringify(M.s)];o.nitroIdle=(()=>{T.boost=.2;G.keys.clear();G.Bot.step=()=>{};go(5);return T.boost.toFixed(2)})();o.say=say.join();return o});
for(const [k,v] of Object.entries(r))console.log(k,JSON.stringify(v));await b.close();
