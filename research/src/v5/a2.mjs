import {open} from './t.mjs';
const S=process.argv[2].split(',').map(Number);
await Promise.all(S.map(async k=>{const [b,p]=await open({viewport:{width:1200,height:700}});await p.click('#bStart');
await p.evaluate(k=>{const G=GAME;G.M.t=400;G.advance(1/60);const c=G.CAMPS[0];G.Pick.update=()=>{};G.travelTo(c.X-20,c.Z-100,0);G.Bot.step=()=>{};let i=0;for(const q of G.Battle.bots.values()){G.Battle.place(q,[G.truck.x+[6,-7,3,-9][i],G.truck.z+[17,24,-14,34][i],[.3,2.5,0,1][i]]);q.fx.safe=0;q.slots=[[4,7,2],[5,0,0],[9,10,3],[1,6,8]][i];q.sel=i%3?0:1;i++}G.Me.fx.safe=0;G.Me.slots=[k,3,8];G.Me.hp=60;for(let i=0;i<30;i++)G.advance(1/60);window.sp=[];G.Voice.say=(...a)=>sp.push(a[0]);G.Battle.use(G.Me,[4,10].includes(k)&&0?-1:1);if(k==4)G.keys.add('KeyW')},k);
const t=[.12,.35,.6,1.2];let n=0;const at={1:[.6],2:[.3,.5],3:[.4],4:[2.2],5:[.35,.15],6:[.5,1.2],7:[.25,.4],8:[.5],9:[.2],10:[1.5]}[k];
for(const d of at){await p.evaluate(d=>{for(let i=0;i<d*60;i++)GAME.advance(1/60);GAME.Net.placeLabels()},d);await p.shot(`p${k}_${n++}`)}
console.log(k,await p.evaluate(()=>JSON.stringify([sp,[...GAME.Battle.bots.values()].map(b=>[b.hp|0,b.dead,b.T.x-GAME.truck.x|0,b.T.z-GAME.truck.z|0,Object.entries(b.fx).filter(e=>e[1]>0).map(e=>e[0])])])));await b.close()}));
