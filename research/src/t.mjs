import {chromium} from 'playwright'; import fs from 'fs';
const html='/mnt/project-files/game/dune-and-tide-online.html';
export async function open(opt={}){
 const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1200,height:700},...opt});
 p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader/i.test(m.text()))console.log('['+m.type()+']',m.text().slice(0,900))});p.on('pageerror',e=>console.log('PAGEERR',e.stack));
 await p.route(/jsdelivr/,r=>r.fulfill({path:'/tmp/w/node_modules/three/build/three.module.min.js',contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.__f=f;return 1}});
 const t=Date.now(); await p.goto('file://'+html); await p.waitForFunction(()=>window.GAME,null,{timeout:15000,polling:50}); console.log('load ms',Date.now()-t);
 // sim(seconds, keys): run fixed 60fps frames w/o rendering
 p.sim=(s,k=[])=>p.evaluate(([s,k])=>{const G=GAME;G.keys.clear();k.forEach(x=>G.keys.add(x));for(let i=0;i<s*60;i++)G.advance(1/60);const T=G.truck;return {kmh:+(T.speed*3.6).toFixed(0),slip:+T.slip.toFixed(2),surf:T.surface.name,x:+T.x.toFixed(1),z:+(T.z+G.originZ).toFixed(0),y:+T.y.toFixed(2),g:T.grounded,dist:G.game.dist|0,drift:G.game.drift|0,combo:+G.game.combo.toFixed(1),bonus:G.game.bonus}},[s,k]);
 p.shot=async n=>{await p.evaluate(()=>GAME.renderer.render(GAME.scene,GAME.camera));await p.screenshot({path:'/tmp/w/'+n+'.png'})};
 return [b,p];
}
