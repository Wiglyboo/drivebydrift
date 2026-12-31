import {open} from './t.mjs';
const [b,p]=await open({viewport:{width:1280,height:800}});await p.click('#bStart');
const r=await p.evaluate(()=>{const G=GAME,L=G.Battle,T=G.truck,Me=G.Me,o={};G.advance(1/60);G.M.t=9999;G.Bot.think=()=>{};L.crew=()=>{};const bots=[...L.bots.values()],B=bots[0],c=G.CAMPS[0];
const set=(dx,dz,yaw,kind)=>{G.keys.clear();if(kind){B.kind=kind;B.rig=null}G.travelTo(c.X-20,c.Z-110,0);bots.slice(1).forEach((q,i)=>{L.place(q,[500+i*50,300,0]);q.mind.goal=[q.T.x,q.T.z+1];});L.place(B,[T.x+dx,T.z+dz,yaw]);for(const F of [Me,B]){F.fx.safe=0;F.fx.slow=0;F.ramBy={};F.pull=null;F.T.bumpCool=0;F.T.vx=F.T.vz=0;F.T.boost=0}Me.hp=Me.max=100;B.hp=B.max=G.Battle.byId(B.id)&&200;};
const run=(n,me,bot,s=1.6)=>{B.mind.goal=[T.x,T.z+(bot<0?-900:900)];for(let k=0;k<s*60;k++){if(k<60&&!o['_'+n]&&Math.hypot(B.T.x-T.x,B.T.z-T.z)>6){if(me)T.vz=me;B.T.vz=bot;B.T.vx=0}else o['_'+n]=1;G.advance(1/60)}delete o['_'+n];o[n]='me -'+(100-Me.hp|0)+', bot -'+(200-B.hp|0)};
for(const v of [12,20,28,38,47]){set(0,30,0);run('I ram standing car at '+(v*3.6|0),v,0)}
set(0,-30,0);run('bot rams me standing 100',0,28);set(0,60,Math.PI);run('head-on 72 each',20,-20);set(0,30,0,'Bus');run('I ram bus 100',28,0);
for(const k of ['Pickup','Bus']){set(0,45,0,k);Me.slots=[7,0,0];Me.sel=0;L.use(Me,1);run('I hook '+k,0,0,2.5);set(0,45,0,k);B.slots=[7,0,0];B.sel=0;L.use(B,-1);run('hooked by '+k,0,0,2.5)}
set(0,30,0,'Pickup');G.keys.add('KeyW');T.vz=20;for(let i=0;i<360;i++)G.advance(1/60);o['keep pushing 6 s']='me -'+(100-Me.hp|0)+', bot -'+(200-B.hp|0);
bots.forEach((q,i)=>{L.place(q,[500+i*50,300,0])});G.travelTo(c.X-20,c.Z-110,0);T.vx=T.vz=0;G.keys.clear();G.keys.add('KeyW');const ac=[];for(let i=1;i<=360;i++){G.advance(1/60);if(i%60==0)ac.push(T.speed*3.6|0)}o.speedEachSecond=ac.join();return o});for(const k in r)console.log(k+':',r[k]);await b.close();
