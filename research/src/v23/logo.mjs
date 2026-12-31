import {open} from './t.mjs';for(const [w,h] of [[1280,720],[1440,850],[1920,1080]]){const [b,p]=await open({viewport:{width:w,height:h}});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.shot('v23_l'+h);
if(h===850){console.log(await p.title());await p.click('#bFriends');await p.waitForTimeout(200);await p.shot('v23_lf')}
if(h===720){await p.evaluate(()=>{const b=document.getElementById('boot');console.log(!!b);if(b){b.style.cssText='opacity:1;visibility:visible;';b.hidden=false}else document.body.insertAdjacentHTML('beforeend','')});await p.screenshot({path:'/tmp/w/v23_x.png'})}
await b.close()}
