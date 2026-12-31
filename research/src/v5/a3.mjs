import {open} from './t.mjs';
const V={d:{viewport:{width:1280,height:800}},l:{viewport:{width:844,height:390},hasTouch:true,isMobile:true},p:{viewport:{width:390,height:844},hasTouch:true,isMobile:true}};
const run=async(n,o,f)=>{const [b,p]=await open(o);await p.click('#bStart');await p.waitForTimeout(2500);await p.evaluate(f);await p.evaluate(()=>GAME.Net.placeLabels());await p.shot(n);await b.close()};
const fl=()=>{const G=GAME,M=G.M;G.advance(1/60);const c=G.CAMPS[9];M.f=[c.X,c.Z];const L=G.Battle;L.chooseFlag();G.travelTo(M.f[0]-14,M.f[1]-26,.45);M.t=.01;G.Bot.step=()=>{};const b=L.bots.get('bot0');L.place(b,[M.f[0]+10,M.f[1]+16,1]);b.slots=[5,2,1];b.fx.safe=0;G.Me.slots=[5,7,0];for(let i=0;i<20;i++)G.advance(1/60)};
await Promise.all([run('f1',V.d,fl),run('f2',V.l,fl),run('f3',V.p,fl),
run('f4',V.d,()=>{const G=GAME,M=G.M,L=G.Battle;G.advance(1/60);L.chooseFlag();M.d=[M.f[0]+30,M.f[1]+60];G.travelTo(M.f[0],M.f[1]-9,.45);G.Bot.step=()=>{};L.phase('flag',90);M.c=G.Me.id;for(let i=0;i<30;i++)G.advance(1/60)}),
run('f5',V.d,()=>{const G=GAME,M=G.M,L=G.Battle;G.advance(1/60);L.phase('stand',150);M.t=70;G.Bot.step=()=>{};for(let i=0;i<30;i++)G.advance(1/60);const a=G.Me.T;G.travelTo(M.f[0]+165,M.f[1],Math.PI/2);for(let i=0;i<30;i++)G.advance(1/60)}),
run('f6',V.d,()=>{const G=GAME,M=G.M,L=G.Battle;G.advance(1/60);G.Me.fx.safe=0;for(let i=0;i<30;i++)G.advance(1/60);G.Me.fx.safe=0;L.hurt(G.Me,500,'bot1','ram');for(let i=0;i<14;i++)G.advance(1/60)}),
run('f7',V.l,()=>{const G=GAME,L=G.Battle;G.advance(1/60);G.Me.fx.safe=0;L.missiles.push({x:G.truck.x-40,z:G.truck.z,y:5,yaw:1.5,by:'bot0',to:G.Me.id,life:5,v:40,d:40,g:L.model('rocket')});for(let i=0;i<18;i++)G.advance(1/60)})]);
