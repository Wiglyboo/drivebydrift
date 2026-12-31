// a pretend Mac: Cmd to look back, other keys never report being let go while it is down
import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:860}});p.setDefaultTimeout(4000);
await p.addInitScript(()=>Object.defineProperty(navigator,'platform',{get:()=>'MacIntel'}));await p.reload();await p.waitForFunction(()=>window.GAME,null,{polling:50,timeout:20000});
const adv=s=>p.evaluate(s=>{const G=GAME;for(let i=0;i<Math.round(s*60);i++)G.advance(1/60);return JSON.stringify({look:G.input.look,thr:G.input.throttle,steer:G.input.steer,keys:[...G.keys],kmh:G.truck.speed*3.6|0})},s);
console.log(await p.evaluate(()=>[GAME.MAC,GAME.Full.on,GAME.Full.can,JSON.stringify(GAME.BINDS.look)].join()));
await p.click('#bAi');await p.click('#bGo');await p.waitForTimeout(400);console.log('fullscreen',await p.evaluate(()=>!!document.fullscreenElement),await p.evaluate(()=>GAME.game.mode));
await adv(8.5);const d=(t,c,o={})=>p.evaluate(([t,c,o])=>dispatchEvent(new KeyboardEvent(t,{code:c,bubbles:true,cancelable:true,...o})),[t,c,o]);
await d('keydown','KeyW');console.log(await adv(1));await d('keydown','MetaLeft',{metaKey:true});console.log('cmd',await adv(.3));console.log('prevented',!(await d('keydown','KeyA',{metaKey:true})),await adv(.2));await p.waitForTimeout(800);console.log('A dropped',await adv(.1));
console.log('leave asks',await p.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});dispatchEvent(e);return e.defaultPrevented}));
await d('keyup','MetaLeft');console.log('cmd up, W kept',await adv(.2));await d('keydown','ShiftLeft');console.log('brake clears',await adv(.3));await d('keyup','ShiftLeft');console.log(await adv(.1));
await p.evaluate(()=>document.exitFullscreen?.().catch(()=>{}));await p.waitForTimeout(400);console.log('after exit',await p.evaluate(()=>GAME.game.mode));await b.close();
