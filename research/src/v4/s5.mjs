import {open} from './t.mjs';
const one=async(n,vp,play)=>{const [b,p]=await open({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});await p.evaluate(()=>document.body.classList.add('touch'));await p.sim(.5);await p.shot(n+'a');
 await p.evaluate(()=>{document.getElementById('bStart').click();const N=GAME.Net,q=N.player('00000000000000ff');N.handle(q,'hi',{n:'Bruno',p:'Rust',v:'Rig',m:'play',b:1,sc:900},false);
 const now=performance.now();N.handle(q,'s',[now,900,8,900,0,0,0,0,0,0,0,1,900,0,0],false);
 // garbage must be ignored
 for(const d of [null,5,[],{},'x',[NaN],[now+1,'a'],[now+1,1e99,0,0,0,0,0,0,0,0,0,1,1,1/0,0],Array(15).fill(null)]){N.handle(q,'s',d);N.handle(q,'x',d);N.handle(q,'rtc',d)}N.handle(q,'x',[[1e30,0,0,0],['a'],[-5]]);N.handle(q,'hi',{n:'<img src=x onerror=alert(1)>Bruno',p:'zzz',m:{},sc:'a'});N.handle(q,'hi',{n:'Bruno',p:'Rust',v:'Rig',m:'play',b:1,sc:900})});
 await p.waitForTimeout(3500);const r=await p.sim(2,['KeyW']);await p.evaluate(()=>GAME.Stunts.add('Front flip',220));await p.sim(.1);await p.shot(n+'b');console.log(n,r.kmh,await p.evaluate(()=>[GAME.Net.friends().length,document.getElementById('list').textContent,Math.round(GAME.Net.friends()[0]?.T.x)]));await b.close()};
await Promise.all([one('ph',{width:844,height:390}),one('pv',{width:390,height:844}),one('pd',{width:1366,height:700})]);
