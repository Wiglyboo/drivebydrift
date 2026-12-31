// real cost of drawing: time per frame in the software renderer (a stand-in for graphics-chip work), at a given size
import {open} from './t.mjs';
const [b,p]=await open({viewport:{width:960,height:600}});(await p.click('#bAi'),await p.click('#oMode button:nth-child(2)'),await p.click('#bGo'));
const out=await p.evaluate(async()=>{let s0=9;Math.random=()=>(s0=(s0*16807)%2147483647)/2147483647;const G=GAME,R=G.renderer,gl=R.getContext(),buf=new Uint8Array(4);R.info.autoReset=false;for(let i=0;i<900;i++)G.advance(1/60);G.travelTo(G.SITES[3].X,G.SITES[3].Z,0);for(let i=0;i<150;i++)G.advance(1/60);
const draw=()=>{G.cull?.();R.render(G.scene,G.camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)};const T=n=>{const a=[];for(let i=0;i<n;i++){const t=performance.now();draw();a.push(performance.now()-t)}a.sort((x,y)=>x-y);return +a[n>>1].toFixed(1)};draw();draw();
const r={full:T(7)};R.info.reset();draw();r.info=[R.info.render.calls,R.info.render.triangles];let L;G.scene.traverse(o=>{if(o.isDirectionalLight)L=o});R.shadowMap.autoUpdate=false;r.shadowKept=T(7);R.shadowMap.autoUpdate=true;
const top=[];for(const [n,q] of Object.entries(G.PROPS)){top.push([n,q.mesh.count,q.mesh.geometry.attributes.position.count/3*q.mesh.count,(q.ink?.count||0)*(q.ink?q.ink.geometry.attributes.position.count/3:0)])}top.sort((a,b)=>b[2]-a[2]);r.top=top.slice(0,8);
const hide=(f,k)=>{const h=[];G.scene.traverse(o=>{if(o.visible&&f(o)){o.visible=false;h.push(o)}});r[k]=T(5);h.forEach(o=>o.visible=true)};hide(o=>G.chunks.some(c=>c.sand===o),'noSand');hide(o=>o.isInstancedMesh,'noProps');hide(o=>o.isPoints,'noDust');
const t=performance.now();for(let i=0;i<300;i++)G.advance(1/60);r.cpu=(performance.now()-t)/300;return r});
console.log(process.argv[2]||'',JSON.stringify(out));await b.close();
