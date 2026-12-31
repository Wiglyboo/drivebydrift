import {open} from '../v23/t.mjs';const [b,p]=await open();await p.click('#bAi');await p.click('#bGo');const st=()=>p.evaluate(()=>{const G=GAME;for(let i=0;i<150;i++)G.advance(1/60);const c=G.camera.position,t=G.truck;return [Math.round(Math.hypot(c.x-t.x,c.z-t.z)),Math.round(c.y-t.y)]});
console.log('default',await st());await p.keyboard.press('KeyC');console.log('after C',await st());
for(const i of [1,3,2]){await p.keyboard.press('KeyP');await p.click('#pause [data-open=settings], nav [data-open=settings]:visible');await p.click(`#oView button:nth-child(${i})`);await p.click('#settings [data-close]');await p.click('#bResume');console.log('view',i,await st())}
console.log(await p.evaluate(()=>Object.entries(localStorage).filter(e=>/camera/.test(e[0])).join(' | ')));await b.close()
