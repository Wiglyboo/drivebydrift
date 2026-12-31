import {open} from './t.mjs';const [b,p]=await open({viewport:{width:1440,height:860}});p.setDefaultTimeout(4000);
const adv=(s)=>p.evaluate(s=>{const G=GAME;for(let i=0;i<Math.round(s*60);i++)G.advance(1/60);G.Net.placeLabels();G.Hud.cross();G.Hud.labels?.()},s);
const st=()=>p.evaluate(()=>{const G=GAME,m=G.Me;return JSON.stringify({ph:G.M.ph,hp:+m.hp.toFixed(0),dead:m.dead,safe:+(m.fx.safe-G.now()).toFixed(1),slots:m.slots,hold:+G.Guns.hold.toFixed(2),lock:+G.Guns.lockK.toFixed(2),mark:G.Guns.mark?.name,kmh:G.truck.speed*3.6|0,v:G.truck.vF.toFixed(1),shots:m.firedAt.map(x=>+x?.toFixed(1)),mis:G.Battle.missiles.map(q=>q.to),rockets:G.Guns.rockets.length,keys:[...G.keys],boost:+G.truck.boost.toFixed(2),name:document.getElementById('pName').textContent})});
await p.click('[data-open=settings] >> nth=0');await p.screenshot({path:'/tmp/w/g0.png'});await p.click('#settings [data-open=controls]');await p.screenshot({path:'/tmp/w/g1.png'});
await p.click('[data-key=look1]');await p.keyboard.press('KeyV');console.log('note',await p.textContent('#keyNote'),await p.textContent('[data-key=look1]'));
await p.click('[data-key=nitro1]');await p.keyboard.press('KeyW');console.log('note',await p.textContent('#keyNote'));
await p.click('[data-key=gun1]');await p.mouse.click(600,300,{button:'middle'});console.log('note',await p.textContent('[data-key=gun1]'));
await p.click('[data-key=mute1]');await p.keyboard.press('Control');console.log('note',await p.textContent('#keyNote'));
await p.click('[data-key=mute1]');await p.keyboard.press('Escape');console.log('open?',await p.isVisible('#controls'),await p.evaluate(()=>localStorage.getItem('dune-tide:keys')));
await p.screenshot({path:'/tmp/w/g2.png'});await p.click('#keyReset');console.log(await p.evaluate(()=>JSON.stringify(GAME.BINDS)));
await p.click('#controls .done');await p.click('[data-open=help] >> nth=0');await p.screenshot({path:'/tmp/w/g3.png'});await p.click('#help .done');
await p.click('#bAi');await p.click('#bGo');await adv(9);
await p.keyboard.down('KeyW');await adv(3);console.log('gas',await st());await p.keyboard.down('Space');await adv(.7);console.log('nitro',await st());await p.keyboard.up('Space');await p.keyboard.up('KeyW');await p.keyboard.down('Shift');await adv(.8);console.log('brake',await st());await p.keyboard.up('Shift');
await p.keyboard.down('KeyW');await adv(1);await p.keyboard.down('KeyF');await adv(.2);await p.mouse.move(720,300);await p.shot('g4');console.log('aim back',await p.evaluate(()=>(Math.cos(GAME.Me.aimYaw-GAME.truck.yaw)).toFixed(2)));await adv(.1);console.log('aim back',await p.evaluate(()=>(Math.cos(GAME.Me.aimYaw-GAME.truck.yaw)).toFixed(2)));await p.keyboard.up('KeyF');await p.keyboard.up('KeyW');
// put me behind bots with a homing missile, guns on
await p.evaluate(()=>{const G=GAME;G.M.u=1;G.Battle.crew=()=>{};const q=G.lapAt(300,0);G.travelTo(q[0],q[1],q[2]);G.Me.prog=300;G.Me.slots=[5,0];G.Me.hp=G.Me.max;G.Battle.bots.forEach(b=>{const r=G.lapAt(345+b.bot*14,b.bot*4-12);Object.assign(b.T,{x:r[0],z:r[1],yaw:r[2],vx:0,vz:0,y:G.groundAt(r[0],r[1]),fly:G.groundAt(r[0],r[1])});b.prog=345;b.fx.safe=0;b.mind.fire=99});G.Me.fx.safe=0});
await p.evaluate(()=>{GAME.Bot.step=()=>{};GAME.Guns.bot=()=>{}});await adv(.3);
await p.mouse.move(720,330);await p.mouse.down({button:'right'});await adv(.1);await p.mouse.up({button:'right'});await adv(.1);console.log('tap',await st());
await p.mouse.down({button:'right'});await adv(.5);console.log('holding',await st());await p.shot('g5');await adv(.9);console.log('locked',await st());await p.shot('g6');await p.mouse.up({button:'right'});await adv(.1);console.log('fired',await st());await adv(.4);await p.shot('g7');
await p.mouse.down({button:'left'});await adv(.5);console.log('gun',await st());await p.mouse.up({button:'left'});await adv(1);
// wreck -> ghost
const pos=()=>p.evaluate(()=>[GAME.truck.x|0,GAME.truck.z|0]);console.log(await pos());await p.evaluate(()=>{const G=GAME;G.Battle.hurt(G.Me,500,'bot1','gun')});await adv(1);console.log('dead',await st());await p.shot('g8');await adv(.8);console.log('ghost',await st(),await pos());await p.mouse.down({button:'left'});await p.keyboard.down('KeyW');await adv(1);console.log('ghost shoot',await st());await p.shot('g9');await adv(2.2);console.log('solid',await st());await p.mouse.up({button:'left'});await p.keyboard.up('KeyW');
await b.close();
