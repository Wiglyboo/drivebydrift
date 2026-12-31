// what a frame costs: draw calls, triangles, per pass, by quality and for the start and pause screens
import {open} from './t.mjs';
const [b,p]=await open({viewport:{width:1440,height:900},deviceScaleFactor:2});
const M=n=>p.evaluate(n=>{const G=GAME,R=G.renderer;R.info.autoReset=false;const m=()=>{R.info.reset();R.render(G.scene,G.camera);return [R.info.render.calls,R.info.render.triangles]};const all=m();const s=R.shadowMap.enabled;let c=[];G.scene.traverse(o=>{if(o.isLight&&o.castShadow){o.castShadow=false;c.push(o)}});const no=m();c.forEach(o=>o.castShadow=true);const by={};const go=(o)=>{for(const q of o.children){}};const kids=G.scene.children.map((o,i)=>{const v=o.visible;if(!v)return null;o.visible=false;const x=m();o.visible=true;return [o.type+':'+(o.name||o.geometry?.type||'')+(o.isInstancedMesh?' inst'+o.count:''),all[0]-x[0],all[1]-x[1]]}).filter(Boolean).sort((a,b)=>b[2]-a[2]).slice(0,14);return n+' '+JSON.stringify({all,noShadow:no,px:R.getPixelRatio(),size:[R.domElement.width,R.domElement.height],kids,shader:R.info.programs.length,geo:R.info.memory})},n);
console.log(await M('start'));await p.click('#bStart');await p.evaluate(()=>{for(let i=0;i<900;i++)GAME.advance(1/60)});console.log(await M('race'));
await p.evaluate(()=>{const G=GAME;G.travelTo(G.M.f[0],G.M.f[1],0);for(let i=0;i<240;i++)G.advance(1/60)});console.log(await M('zone'));
await b.close();
