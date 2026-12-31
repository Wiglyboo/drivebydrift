// room-full overflow: 3 players, cap 2
import {chromium} from 'playwright';import {relay} from './relay.mjs';import http from 'http';import fs from 'fs';
const R=relay(7821);const html=fs.readFileSync('mp.html','utf8').replace('relays: [], ',"relays: ['ws://127.0.0.1:7821'], ").replace('maxPlayers: 8','maxPlayers: 2');
http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(html)}).listen(7822);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns']});
const ps=[];for(let i=0;i<4;i++){const c=await b.newContext({viewport:{width:200,height:150}}),p=await c.newPage();p.on('console',m=>/Multi/.test(m.text())&&console.log(i,m.text()));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));await p.route(/jsdelivr/,r=>r.fulfill({path:'node_modules/three/build/three.module.min.js',contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));await p.goto('http://localhost:7822/');await p.waitForTimeout(6000);ps.push(p)}
await ps[0].waitForTimeout(25000);for(const p of ps)console.log(await p.evaluate(()=>['world',GAME.Net.n,'others',GAME.Net.players.size]));process.exit();
